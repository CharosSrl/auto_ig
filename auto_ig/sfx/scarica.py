"""Libreria di effetti sonori VERI con licenza CC0, cercati su Openverse (Antonio, 2026-12-01: studio del reel
"effetti sonori di Claude Code… erano finti e messi a caso" → scrittura/studi/2026-12-01-roblox-luce-e-suoni.md).

    python -m auto_ig.sfx.scarica              # scarica quelli che mancano
    python -m auto_ig.sfx.scarica zip neve     # solo questi (ri-scarica)
    python -m auto_ig.sfx.scarica --elenco     # mostra i candidati senza scaricare

Per ogni suono di CATALOGO: ricerca su api.openverse.org (license=cc0, durata nel range), primo risultato che passa
i controlli (durata, attacco entro 0,15 s, non silenzioso, niente clipping lungo). Il file viene convertito come i
campioni già presenti (prepara.py: WAV mono 48 kHz, silenzio tagliato, picco 0,9) e la licenza va in licenze.json;
CREDITI.md si rigenera da lì. Solo CC0: nessun obbligo di attribuzione, ma citiamo lo stesso autore e pagina.
Nessuna chiave: l'API anonima basta. Nessun dato personale nelle richieste (User-Agent generico).
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import requests

from .prepara import QUI, SR, prepara

API = "https://api.openverse.org/v1/audio/"
EVITA_SEMPRE = ("ll-q", "pronunciation", "voice", "speech")   # registrazioni di parole (Lingua Libre), non effetti
UA = {"User-Agent": "auto_ig-sfx/1.0 (CC0 sound library)"}
LICENZE = QUI / "licenze.json"

# nome -> (ricerca, durata minima e massima della fonte in secondi, secondi tenuti, parole da evitare nel titolo)
CATALOGO: dict[str, tuple[str, float, float, float, tuple[str, ...]]] = {
    "impatto":    ("cinematic impact boom", 0.4, 6, 2.5, ("loop", "music")),
    "salita":     ("riser", 1.0, 8, 3.0, ("loop", "music", "song", "down")),
    "whoosh_lungo": ("whoosh swoosh", 0.3, 3, 0.9, ("loop",)),
    "ding":       ("ding bell notification", 0.2, 3, 1.5, ("loop",)),
    "cassa":      ("cash register", 0.4, 4, 1.6, ("loop", "ambience", "store")),
    "monete":     ("coins drop", 0.2, 3, 1.2, ("loop",)),
    "zip":        ("zipper", 0.3, 3, 1.0, ("loop", "bag")),
    "neve":       ("footsteps snow", 0.5, 6, 1.6, ("loop",)),
    "passi":      ("footsteps wood", 0.5, 6, 1.6, ("loop", "snow")),
    "stoffa":     ("cloth rustle", 0.2, 3, 0.9, ("loop",)),
    "tela":       ("fabric flap", 0.2, 3, 0.9, ("loop", "flag")),
    "carta":      ("paper page flip", 0.15, 2, 0.8, ("loop", "book")),
    "timbro":     ("stamp paper", 0.05, 2, 0.6, ("loop",)),
    "porta":      ("door open", 0.4, 4, 1.6, ("loop", "creak", "car")),
    "boing":      ("boing cartoon spring", 0.15, 2, 1.0, ("loop",)),
    "scratch":    ("record scratch", 0.2, 3, 1.0, ("loop", "music")),
    "vetro":      ("glass clink", 0.1, 2, 0.9, ("loop", "break")),
    "acqua":      ("water splash", 0.2, 3, 1.2, ("loop", "rain", "stream")),
    "campanello": ("bell ring", 0.2, 3, 1.4, ("loop", "church", "door")),
    "bau":        ("dog bark", 0.15, 3, 0.8, ("loop", "many", "dogs")),
    "strappo":    ("velcro rip", 0.15, 3, 0.8, ("loop",)),
    "gonfia":     ("inflate", 0.15, 3, 0.8, ("loop", "deflate")),
    "vento":      ("wind gust", 0.8, 6, 2.0, ("loop", "ambience")),
    "rullo":      ("drum roll", 1.0, 6, 2.5, ("loop", "music")),
    "risveglio":  ("magic sparkle chime", 0.3, 4, 1.4, ("loop", "music")),
    "jet":        ("jet airplane", 1.0, 30, 2.6, ("loop", "music", "ski", "water")),
    "elicottero": ("helicopter", 1.5, 20, 2.6, ("loop", "music", "toy")),
    "forbici":    ("scissors cutting paper", 0.2, 4, 1.0, ("loop", "hair")),
    "fuoco":      ("torch fire", 0.4, 30, 2.0, ("loop", "music", "gun", "alarm")),
    "martelletto": ("gavel", 0.1, 4, 1.0, ("loop", "music")),
    "vetro_rotto": ("glass shatter", 0.3, 5, 1.8, ("loop", "music", "bottle", "clink")),
    "folla":      ("crowd shouting", 1.0, 120, 2.5, ("loop", "music", "stadium", "applause", "cheer", "countdown")),
    "pugno":      ("punch hit", 0.1, 2, 0.8, ("loop", "music", "kick", "drum")),
    "matita":     ("pencil writing paper", 0.4, 6, 1.6, ("loop", "music", "typing")),
    "esplosione": ("big explosion", 0.6, 10, 2.6, ("loop", "music", "gun", "cartoon", "laser", "rocket", "railgun")),
    # 2026-12-05, reel dei pantaloncini di Jordan: il palazzetto
    "fischietto": ("referee whistle", 0.2, 4, 1.0, ("loop", "music", "train", "kettle", "bird")),
    "rimbalzo":   ("basketball bounce", 0.2, 6, 1.0, ("loop", "music", "dribble")),
    "tifo":       ("crowd cheer", 1.0, 60, 2.5, ("loop", "music", "countdown")),
    # 2026-12-05, reel dei jeans tirati dai muli
    "raglio":     ("donkey bray", 0.6, 20, 2.0, ("loop", "music")),
    "stoffa_strappo": ("fabric tear rip", 0.2, 4, 1.0, ("loop", "velcro", "paper")),
}


def cerca(q: str, pagina: int = 1) -> list[dict]:
    r = requests.get(API, params={"q": q, "license": "cc0", "page_size": 20, "page": pagina}, headers=UA, timeout=30)
    r.raise_for_status()
    return r.json().get("results", [])


def scarica_file(url: str, dest: Path) -> None:
    r = requests.get(url, headers=UA, timeout=60)
    r.raise_for_status()
    dest.write_bytes(r.content)


def decodifica(src: Path) -> Path:
    """Qualunque formato → WAV (ffmpeg), così prepara() lo legge."""
    out = src.with_suffix(".wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-ac", "1", "-ar", str(SR), str(out)], check=True)
    return out


LENTI = {"folla", "salita", "vento", "gonfia", "rullo", "passi"}   # crescono piano: l'attacco tardi è giusto


def controlla(x: np.ndarray, lento: bool = False) -> str | None:
    """Motivo per scartare un campione, o None se va bene (le "orecchie" sul singolo file)."""
    if len(x) < int(0.05 * SR):
        return "troppo corto"
    a = np.abs(x)
    if a.max() < 1e-3:
        return "silenzioso"
    primo = int(np.argmax(a > 0.25 * a.max()))
    if primo > int(0.15 * SR) and not lento:
        return f"attacca tardi ({primo / SR:.2f} s)"
    if np.mean(a > 0.98 * a.max()) > 0.01:
        return "saturo"
    return None


def licenze() -> dict:
    return json.loads(LICENZE.read_text()) if LICENZE.exists() else {}


def procura(nome: str, solo_elenco: bool = False) -> dict | None:
    q, dmin, dmax, tieni, evita = CATALOGO[nome]
    for r in cerca(q):
        if r.get("license") != "cc0" or not r.get("url"):
            continue
        dur = (r.get("duration") or 0) / 1000
        titolo = (r.get("title") or "").lower()
        if not dmin <= dur <= dmax or any(p in titolo for p in evita + EVITA_SEMPRE):
            continue
        if solo_elenco:
            print(f"  {nome:<12} {dur:5.2f}s  {r['title'][:50]}  {r['foreign_landing_url']}")
            return r
        with tempfile.TemporaryDirectory() as td:
            f = Path(td) / ("src." + (r.get("filetype") or "mp3"))
            try:
                scarica_file(r["url"], f)
                w = decodifica(f)
            except Exception as e:                                   # file non raggiungibile: si prova il prossimo
                print(f"  {nome}: salto {r['title'][:40]} ({type(e).__name__})", file=sys.stderr)
                continue
            out = prepara(w.parent, nome, w.name, tieni)
        import soundfile as sf
        x, _ = sf.read(out)
        if motivo := controlla(x, nome in LENTI):
            print(f"  {nome}: scarto {r['title'][:40]} ({motivo})", file=sys.stderr)
            out.unlink(missing_ok=True)
            continue
        return {"titolo": r["title"], "autore": r.get("creator") or "?", "pagina": r["foreign_landing_url"],
                "fonte": r.get("source"), "licenza": "CC0", "url_file": r["url"], "durata_fonte": dur, "tenuti_s": tieni}
    return None


def scrivi_crediti(lic: dict) -> None:
    p = QUI / "CREDITI.md"
    testo = p.read_text()
    segno = "\n## Libreria Openverse"
    testo = testo.split(segno)[0].rstrip() + "\n"
    righe = [segno.strip(), "",
             "Scaricati con `python -m auto_ig.sfx.scarica` (2026-12-01): ricerca su Openverse con `license=cc0`, "
             "licenza salvata in `licenze.json`.", "",
             "| File | Origine | Autore | Licenza |", "|---|---|---|---|"]
    for nome in sorted(lic):
        x = lic[nome]
        righe.append(f"| `{nome}.wav` | [{x['titolo']}]({x['pagina']}) ({x['fonte']}) | {x['autore']} | {x['licenza']} |")
    p.write_text(testo + "\n" + "\n".join(righe) + "\n")


def main(argv: list[str] | None = None) -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("nomi", nargs="*")
    ap.add_argument("--elenco", action="store_true")
    a = ap.parse_args(argv)
    lic = licenze()
    nomi = a.nomi or [n for n in CATALOGO if a.elenco or n not in lic or not (QUI / f"{n}.wav").exists()]
    for n in nomi:
        if n not in CATALOGO:
            print(f"{n}: non è nel CATALOGO", file=sys.stderr)
            continue
        x = procura(n, a.elenco)
        if a.elenco:
            continue
        if x:
            lic[n] = x
            print(f"{n}.wav ← {x['titolo'][:50]} ({x['autore']}, CC0)")
        else:
            print(f"{n}: nessun candidato CC0 valido", file=sys.stderr)
    if not a.elenco:
        LICENZE.write_text(json.dumps(lic, indent=2, ensure_ascii=False) + "\n")
        scrivi_crediti(lic)


if __name__ == "__main__":
    main()
