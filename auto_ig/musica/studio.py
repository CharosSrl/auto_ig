"""Studio delle musichine dei reel: misura cosa rende "acchiappante" una base (Antonio, 2026-11-30).

    python -m auto_ig.musica.studio <cartella o file...> [--png <cartella>]

Solo ANALISI: legge i file, stampa una tabella e (con --png) salva lo spettrogramma fatto da ffmpeg. Non copia né
salva audio. I brani protetti si analizzano fuori dal repo e poi si cancellano; nel video va solo la nostra sintesi
(auto_ig/musica/sintesi.py), costruita sui numeri trovati qui. Gli stessi numeri si misurano sulle nostre basi per
confrontarle con i riferimenti (studio.md).

Misure per brano:
  bpm, tonalità (maggiore/minore), accordi al minuto, schema della batteria su 16 sedicesimi (cassa / rullante-clap /
  charleston), ripetizione del riff (somiglianza del cromagramma a 1 e 2 battute), bilancio spettrale (sub, bassi,
  medi, alti), pompaggio (quanto scende il volume tra un colpo e l'altro), primo colpo forte, loudness (LUFS).
"""
from __future__ import annotations

import argparse
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

SR = 22050
NOTE = ["Do", "Do#", "Re", "Mib", "Mi", "Fa", "Fa#", "Sol", "Lab", "La", "Sib", "Si"]
# profili di Krumhansl-Kessler
MAGG = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])
MIN = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])


def carica(path: Path) -> np.ndarray:
    import librosa
    y, _ = librosa.load(str(path), sr=SR, mono=True)
    return y


def tonalita(chroma: np.ndarray) -> tuple[str, float]:
    m = chroma.mean(axis=1)
    best = max(((np.corrcoef(np.roll(p, k), m)[0, 1], f"{NOTE[k]} {'magg' if p is MAGG else 'min'}") for p in (MAGG, MIN) for k in range(12)))
    return best[1], float(best[0])


def accordi_al_minuto(chroma_beat: np.ndarray, bpm: float) -> float:
    """Triadi maggiori/minori sul cromagramma per battito; conta i cambi (solo se reggono almeno 2 battiti)."""
    tmpl = []
    for k in range(12):
        for terza in (4, 3):
            t = np.zeros(12); t[[k, (k + terza) % 12, (k + 7) % 12]] = 1; tmpl.append(t)
    T = np.array(tmpl)
    c = chroma_beat / (np.linalg.norm(chroma_beat, axis=0, keepdims=True) + 1e-9)
    lab = np.argmax(T @ c, axis=0)
    # liscia: un accordo vale se dura >= 2 battiti
    seq = [lab[0]]
    for i in range(1, len(lab) - 1):
        if lab[i] == lab[i + 1] and lab[i] != seq[-1]:
            seq.append(lab[i])
    minuti = len(lab) / bpm
    return (len(seq) - 1) / max(minuti, 1e-6)


def schema(y: np.ndarray, beats: np.ndarray) -> dict[str, list[float]]:
    """Forza media degli attacchi su ogni sedicesimo della battuta (16 caselle), per banda."""
    import librosa
    S = np.abs(librosa.stft(y, n_fft=2048, hop_length=256)) ** 2
    f = librosa.fft_frequencies(sr=SR, n_fft=2048)
    bande = {"cassa": (30, 120), "clap": (1200, 4000), "hat": (6000, 11000)}
    t_beat = librosa.frames_to_time(beats, sr=SR)
    if len(t_beat) < 9:
        return {k: [0.0] * 16 for k in bande}
    out = {}
    for nome, (a, b) in bande.items():
        e = S[(f >= a) & (f < b)].sum(axis=0)
        flux = np.maximum(0, np.diff(np.log1p(e), prepend=np.log1p(e[0])))
        tt = librosa.frames_to_time(np.arange(len(flux)), sr=SR, hop_length=256)
        caselle = np.zeros(16); n = 0
        for i in range(0, len(t_beat) - 4, 4):                       # una battuta = 4 battiti
            t0, t1 = t_beat[i], t_beat[i + 4]
            for s in range(16):
                ts = t0 + (t1 - t0) * s / 16
                j = np.searchsorted(tt, ts)
                caselle[s] += flux[max(0, j - 2): j + 3].max(initial=0)
            n += 1
        caselle /= max(n, 1)
        out[nome] = list(np.round(caselle / (caselle.max() + 1e-9), 2))
    return out


def griglia(v: list[float]) -> str:
    return "".join("X" if x > 0.66 else "x" if x > 0.4 else "." for x in v)


def ripetizione(chroma_beat: np.ndarray) -> tuple[float, float]:
    c = chroma_beat / (np.linalg.norm(chroma_beat, axis=0, keepdims=True) + 1e-9)
    def lag(k: int) -> float:
        if c.shape[1] <= k:
            return 0.0
        return float(np.mean(np.sum(c[:, k:] * c[:, :-k], axis=0)))
    return lag(4), lag(8)


def bilancio(y: np.ndarray) -> dict[str, float]:
    import librosa
    S = np.abs(librosa.stft(y, n_fft=4096)) ** 2
    f = librosa.fft_frequencies(sr=SR, n_fft=4096)
    tot = S.sum() + 1e-12
    return {k: round(float(S[(f >= a) & (f < b)].sum() / tot * 100), 1)
            for k, (a, b) in {"sub": (20, 80), "bassi": (80, 300), "medi": (300, 3000), "alti": (3000, 11025)}.items()}


def pompaggio(y: np.ndarray, beats: np.ndarray) -> float:
    """dB medi tra il massimo e il minimo del volume dentro ogni battito (sidechain / colpi secchi = alto)."""
    import librosa
    rms = librosa.feature.rms(y=y, frame_length=1024, hop_length=256)[0]
    fb = librosa.frames_to_samples(beats) // 256
    d = []
    for a, b in zip(fb[:-1], fb[1:]):
        w = rms[a:b]
        if len(w) > 4:
            d.append(20 * np.log10((w.max() + 1e-9) / (w.min() + 1e-9)))
    return float(np.median(d)) if d else 0.0


def primo_colpo(y: np.ndarray) -> float:
    import librosa
    o = librosa.onset.onset_strength(y=y, sr=SR)
    i = int(np.argmax(o > 0.5 * o.max()))
    return float(librosa.frames_to_time(i, sr=SR))


def lufs(path: Path) -> float:
    r = subprocess.run(["ffmpeg", "-nostats", "-i", str(path), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True)
    m = re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr)
    return float(m[-1]) if m else float("nan")


def spettrogramma(path: Path, out: Path) -> None:
    out.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(path), "-lavfi",
                    "showspectrumpic=s=1200x500:scale=log:fscale=log:legend=1", str(out)], check=True)


def analizza(path: Path) -> dict:
    import librosa
    y = carica(path)
    yh, yp = librosa.effects.hpss(y)
    tempo, beats = librosa.beat.beat_track(y=yp, sr=SR)
    bpm = float(np.atleast_1d(tempo)[0])
    chroma = librosa.feature.chroma_cqt(y=yh, sr=SR)
    cb = librosa.util.sync(chroma, beats, aggregate=np.median) if len(beats) > 2 else chroma
    key, conf = tonalita(chroma)
    r1, r2 = ripetizione(cb)
    return {
        "brano": path.stem, "bpm": round(bpm, 1), "tonalita": key, "conf": round(conf, 2),
        "accordi_min": round(accordi_al_minuto(cb, bpm), 1), "rip_1b": round(r1, 2), "rip_2b": round(r2, 2),
        "pompa_db": round(pompaggio(y, beats), 1), "primo_colpo": round(primo_colpo(y), 2), "lufs": lufs(path),
        "bilancio": bilancio(y), "schema": schema(yp, beats),
        "perc_armonico": round(float(np.sum(yp ** 2) / (np.sum(yh ** 2) + 1e-12)), 2),
    }


def tabella(righe: list[dict]) -> str:
    out = ["| brano | bpm | tonalità | accordi/min | riff 1b / 2b | pompa dB | perc/arm | LUFS | sub/bassi/medi/alti % |",
           "|---|---|---|---|---|---|---|---|---|"]
    for r in righe:
        b = r["bilancio"]
        out.append(f"| {r['brano']} | {r['bpm']} | {r['tonalita']} | {r['accordi_min']} | {r['rip_1b']} / {r['rip_2b']} | "
                   f"{r['pompa_db']} | {r['perc_armonico']} | {r['lufs']:.1f} | {b['sub']}/{b['bassi']}/{b['medi']}/{b['alti']} |")
    out += ["", "Batteria su una battuta (16 sedicesimi; X forte, x medio):", "```"]
    for r in righe:
        s = r["schema"]
        out.append(f"{r['brano']:<22} cassa {griglia(s['cassa'])}  clap {griglia(s['clap'])}  hat {griglia(s['hat'])}")
    out.append("```")
    return "\n".join(out)


def main(argv: list[str] | None = None) -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("percorsi", nargs="+")
    ap.add_argument("--png", help="cartella dove salvare gli spettrogrammi")
    a = ap.parse_args(argv)
    files = []
    for p in map(Path, a.percorsi):
        files += sorted(x for x in p.iterdir() if x.suffix in {".wav", ".ogg", ".mp3", ".m4a", ".opus"}) if p.is_dir() else [p]
    righe = []
    for f in files:
        print(f"… {f.name}", file=sys.stderr)
        righe.append(analizza(f))
        if a.png:
            spettrogramma(f, Path(a.png) / f"{f.stem}.png")
    print(tabella(righe))


if __name__ == "__main__":
    main()
