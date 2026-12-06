"""Suono `pozione`: sorsi gorgoglianti + scia di campanellini che sale, per i grafici che si riempiono.

Antonio, 2026-12-07: "per i grafici che si riempiono puoi mettere il suono dello shieldino di fortnite quando lo
bevi". Quell'audio è di Epic Games (protetto, Instagram silenzia il reel): questo è un suono NOSTRO, sintetizzato da
zero con la stessa idea (bevi → ti ricarichi), senza campioni di nessuno. Licenza: nostro, CC0.

    python -m auto_ig.sfx.pozione        # riscrive auto_ig/sfx/pozione.wav
"""
from __future__ import annotations

from pathlib import Path

import numpy as np
import soundfile as sf

SR = 48000
DURATA = 1.5
OUT = Path(__file__).resolve().parent / "pozione.wav"


def _t(n: int) -> np.ndarray:
    return np.arange(n) / SR


def sorso(f0: float, f1: float, dur: float = 0.11) -> np.ndarray:
    """Un 'glu': tono basso che scende, attacco morbido, coda rapida, con una bollicina sopra."""
    n = int(dur * SR); t = _t(n)
    f = f0 * (f1 / f0) ** (t / dur)
    corpo = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (dur * 0.35)) * np.minimum(1, t / 0.008)
    nb = int(0.045 * SR); tb = _t(nb)
    bolla = np.sin(2 * np.pi * np.cumsum(700 * (1.8 ** (tb / 0.045))) / SR) * np.exp(-tb / 0.012) * 0.35
    out = corpo.copy(); out[int(0.03 * SR):int(0.03 * SR) + nb] += bolla[: n - int(0.03 * SR)]
    return out


def campanellino(f: float, dur: float = 0.35) -> np.ndarray:
    """Una nota di campana chiara (fondamentale + parziale inarmonica), attacco secco."""
    n = int(dur * SR); t = _t(n)
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.05)
    return s * np.exp(-t / (dur * 0.3)) * np.minimum(1, t / 0.002)


def pozione() -> np.ndarray:
    out = np.zeros(int(DURATA * SR))

    def metti(x: np.ndarray, t0: float, g: float) -> None:
        i = int(t0 * SR); j = min(len(out), i + len(x)); out[i:j] += g * x[: j - i]

    for k, (t0, f0) in enumerate([(0.0, 330), (0.13, 300), (0.26, 360)]):     # tre sorsi
        metti(sorso(f0, f0 * 0.55), t0, 0.9 - 0.1 * k)
    # la ricarica: campanellini in pentatonica che salgono, sempre più fitti
    scala = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0]
    t0 = 0.36
    for k, f in enumerate(scala):
        metti(campanellino(f), t0, 0.32 + 0.02 * k)
        t0 += 0.085 - 0.004 * k
    # aria che sale sotto i campanellini (rumore filtrato con un passa-banda che si apre)
    n = int(0.75 * SR); rng = np.random.default_rng(7); r = rng.standard_normal(n)
    sp = np.fft.rfft(r); fr = np.fft.rfftfreq(n, 1 / SR)
    aria = np.fft.irfft(sp * np.exp(-((fr - 3500) / 2500) ** 2), n)
    aria *= np.linspace(0, 1, n) ** 2 * np.exp(-np.maximum(0, _t(n) - 0.65) / 0.03)
    metti(aria / (np.abs(aria).max() + 1e-9), 0.38, 0.12)
    # pieno: un 'ting' doppio in cima con un filo di tremolo
    tg = campanellino(2637.02, 0.45) * (1 + 0.25 * np.sin(2 * np.pi * 14 * _t(int(0.45 * SR))))
    metti(tg, t0 + 0.02, 0.45)
    metti(campanellino(3135.96, 0.4), t0 + 0.07, 0.3)
    fade = int(0.05 * SR); out[-fade:] *= np.linspace(1, 0, fade)
    return 0.9 * out / np.abs(out).max()


if __name__ == "__main__":
    sf.write(OUT, pozione(), SR, subtype="PCM_16")
    print(f"scritto {OUT}")
