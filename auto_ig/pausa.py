"""Formato "pausa": il reel-gioco da mettere in pausa al fotogramma giusto (Antonio, 2026-12-21: "aggiungi il format
che ti ho mandato su telegram"). Studio: scrittura/studi/2026-12-21-formato-pausa.md.

Niente voce né copione: un loop di pochi secondi con `colpi` occasioni, ognuna un solo fotogramma, sempre sul colpo
di cassa. La musica è nostra (strumenti di musica/sintesi.py) e si sente attutita, "da fuori dalla festa"; nel
fotogramma giusto si apre per un istante. Il loop è perfetto: l'ultimo fotogramma si lega al primo, anche nell'audio.

    python -m auto_ig.pausa crea <cartella>      musica → video → foglio di fotogrammi (con i fotogrammi vinti)

La richiesta ha `formato: pausa` e una sezione `pausa:` (vedi PAUSA_BASE); la caption sta in pubblicazione.caption.
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import yaml
from scipy.io import wavfile

from .musica import sintesi as S

FPS = 30
PAUSA_BASE = {
    "livello": 1,
    "titolo": "Metti in pausa quando",
    "evidenzia": "la giacca entra",
    "sotto": "Salvalo al colloquio",
    "vittoria": "ASSUNTO!",
    "sotto_vittoria": "Giacca giusta, colloquio salvo",
    "no": "NON ASSUNTO",
    "si": "ASSUNTO",
    "bpm": 120,
    "colpi": 8,
    "seme": 3,
}


def impostazioni(data: dict) -> dict:
    g = {**PAUSA_BASE, **(data.get("pausa") or {})}
    g["bpm"], g["colpi"] = float(g["bpm"]), int(g["colpi"])
    if not 90 <= g["bpm"] <= 160:
        raise ValueError("pausa.bpm tra 90 e 160")
    if not 4 <= g["colpi"] <= 12 or g["colpi"] % 2:
        raise ValueError("pausa.colpi: un numero pari tra 4 e 12 (il pendolo torna al punto di partenza)")
    return g


def durata(g: dict) -> float:
    return g["colpi"] * 120 / g["bpm"]


def tempi_vinti(g: dict) -> list[float]:
    """Gli istanti dei fotogrammi giusti: a metà di ogni periodo di 2 battiti, arrotondati al fotogramma."""
    p = 120 / g["bpm"]
    return [round((k + 0.5) * p * FPS) / FPS for k in range(g["colpi"])]


def musica(g: dict) -> np.ndarray:
    """Base stereo a 48 kHz lunga esattamente durata(g), che si ripete senza stacchi."""
    d, beat = durata(g), 60 / g["bpm"]
    n = int(round(d * S.SR))
    coda = int(1.5 * S.SR)
    rng = np.random.default_rng(int(g["seme"]))
    mono = {k: np.zeros(n + coda) for k in ("cassa", "perc", "basso", "riff")}

    def metti(bus: str, x: np.ndarray, t: float, gain: float) -> None:
        i = int(round(t * S.SR)); m = min(len(x), n + coda - i)
        if m > 0:
            mono[bus][i:i + m] += x[:m] * gain

    tonica = 45 + int(rng.integers(0, 7))                     # La…Mi grave, minore
    scala = [0, 3, 5, 7, 10, 12, 15]
    riff = [int(rng.choice(scala)) if rng.random() < 0.7 else None for _ in range(8)]
    riff[0] = 12
    battiti = int(round(d / beat))
    for b in range(battiti):
        t = b * beat
        if b % 2:                                              # la cassa cade SOLO sul colpo giusto
            metti("cassa", S.cassa(1.2), t, 1.0)
            metti("basso", S.basso808(S.hz(tonica - 12), beat * 0.9, da=S.hz(tonica)), t, 0.55)
        else:
            metti("perc", S.clap(chiaro=True), t, 0.5)
        metti("perc", S.hat(seme=4 + b), t + beat / 2, 0.35)
        metti("perc", S.hat(seme=9 + b), t + beat / 4, 0.12)
        metti("perc", S.hat(seme=13 + b), t + 3 * beat / 4, 0.12)
        for j in range(2):                                     # riff a ottavi, 8 note che girano
            nota = riff[(b * 2 + j) % 8]
            if nota is not None:
                metti("riff", S.marimba(S.hz(tonica + 12 + nota), 0.35), t + j * beat / 2, 0.28)
    mix = mono["cassa"] + mono["perc"] + mono["basso"] + mono["riff"]
    mix[:coda] += mix[n:n + coda]                              # le code tornano all'inizio: loop pulito
    mix = mix[:n]
    # attutita "da dietro la porta"; nei fotogrammi giusti si apre per un istante
    chiusa = S._filtra(mix, "lowpass", 420, 4) * 1.6
    apri = np.zeros(n)
    for tv in tempi_vinti(g):
        i0, i1 = int((tv - 0.004) * S.SR), int((tv + 1 / FPS + 0.03) * S.SR)
        apri[max(0, i0):min(n, i1)] = 1.0
    apri = np.convolve(apri, np.ones(240) / 240, mode="same")  # niente click
    out = chiusa * (1 - apri) + mix * apri
    out = out / (np.max(np.abs(out)) + 1e-9) * 0.89
    return np.stack([out, out], axis=1)


def foglio(video: Path, g: dict, out: Path) -> Path:
    """Foglio di fotogrammi: 1 ogni 0,25 s più il primo fotogramma vinto e i suoi due vicini (il quasi)."""
    v = tempi_vinti(g)[0]
    tempi = sorted({round(x * 0.25, 3) for x in range(int(durata(g) * 4))} | {v - 1 / FPS, v, v + 1 / FPS})
    sel = "+".join(f"eq(n,{round(t * FPS)})" for t in tempi)
    col = 8
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-vf",
                    f"select='{sel}',scale=216:-1,tile={col}x{-(-len(tempi) // col)}", "-vsync", "0",
                    "-frames:v", "1", str(out)], check=True)
    return out


def crea(cartella: Path, log=print) -> Path:
    from .video import render
    data = yaml.safe_load((cartella / "richiesta.yaml").read_text()) or {}
    if data.get("formato") != "pausa":
        raise ValueError(f"{cartella.name}: non è un reel 'pausa'")
    g = impostazioni(data)
    out = cartella / "out"; out.mkdir(exist_ok=True)
    wav = out / "musica.wav"
    wavfile.write(wav, S.SR, (musica(g) * 32767).astype(np.int16))
    d = durata(g)
    render("pausa2d", {"gioco": json.dumps(g, ensure_ascii=False), "durata": str(d)}, seconds=d,
           out_dir=out, audio=wav, name="video", quality=data.get("qualita", "alta"), log=log)
    f = foglio(out / "video.mp4", g, out / "fotogrammi.jpg")
    vinti = ", ".join(f"{t:.2f}" for t in tempi_vinti(g))
    log(f"regole: pausa · {d:.1f} s · {g['colpi']} fotogrammi giusti ({vinti} s) · {g['bpm']:.0f} bpm · musica nostra (sintesi)")
    log(f"Video: {out / 'video.mp4'}")
    log(f"Provini: {f}")
    return out / "video.mp4"


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="python -m auto_ig.pausa", description=__doc__.split("\n")[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    c = sub.add_parser("crea"); c.add_argument("cartella")
    a = ap.parse_args(argv)
    crea(Path(a.cartella).resolve())
    return 0


if __name__ == "__main__":
    sys.exit(main())
