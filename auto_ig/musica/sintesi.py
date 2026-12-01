"""Basi musicali sintetizzate a codice, costruite sullo studio delle musichine virali (studio.md, 2026-11-30).

Antonio, 2026-11-30: "la canzoncina sotto non prende per niente, è un po' noiosa". Cosa abbiamo preso dai brani che
girano nei reel (misurati con studio.py):
  1. spettro pieno: charleston e clap fino a 10 kHz e un riff melodico tra 500 Hz e 2 kHz (la vecchia base era
     tutta sotto i 600 Hz: un blocco scuro e immobile);
  2. un riff di 1-2 battute che si ripete (somiglianza 0,8 come nei virali): è quello che resta in testa;
  3. lo STOP e il DROP: sul rehook la base si svuota e sale, un attimo di silenzio, e sulla risposta riparte piena;
  4. 808 con la scivolata e il "pompaggio" (sidechain sulla cassa);
  5. un seme per reel: tonalità, riff e giro cambiano ogni volta.

    base(durata, stile, sezioni={"rehook": s, "risposta": s}, seme=int) -> np.ndarray (n, 2) stereo a 48 kHz
    STILE: curioso (marimba, oom-pah di tuba, pizzicato, legnetti), per tutti i reel. Antonio, 2026-11-30: "Curioso è
    bellissimo" e poi "metti Curioso per tutto, rimuovi il resto" (funk, trap e synthwave tolti).

Tutto nostro, niente campioni: nessun problema di diritti.
"""
from __future__ import annotations

import hashlib

import numpy as np
from scipy import signal

SR = 48000
STILI = ("curioso",)   # Antonio, 2026-11-30: "metti Curioso per tutto, rimuovi il resto"


def _t(d: float) -> np.ndarray:
    return np.arange(max(1, int(d * SR))) / SR


def hz(m: float) -> float:
    return 440.0 * 2 ** ((m - 69) / 12)


def _rng(seme: int, k: int = 0) -> np.random.Generator:
    return np.random.default_rng(abs(int(seme)) * 7919 + k)


def _filtra(x: np.ndarray, tipo: str, f, ordine: int = 2) -> np.ndarray:
    return signal.sosfilt(signal.butter(ordine, f, tipo, fs=SR, output="sos"), x, axis=0)


def seme_da(nome: str) -> int:
    return int(hashlib.sha1(nome.encode()).hexdigest()[:8], 16)


# ---------------------------------------------------------------- strumenti (mono, picco ~1)
def cassa(punch: float = 1.0) -> np.ndarray:
    t = _t(0.42)
    f = 46 + 120 * np.exp(-t / 0.032)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.17)
    click = _rng(1).standard_normal(len(t)) * np.exp(-t / 0.0025) * 0.35 * punch
    return np.tanh(1.8 * (s + click)) / np.tanh(1.8)


def clap(chiaro: bool = False) -> np.ndarray:
    t = _t(0.32)
    n = _rng(2).standard_normal(len(t))
    env = sum(np.where(t >= d, np.exp(-(t - d) / 0.005), 0) for d in (0, 0.010, 0.021)) * 0.7
    env = env + np.where(t >= 0.028, np.exp(-(t - 0.028) / (0.06 if chiaro else 0.1)), 0)
    return _filtra(n, "bandpass", [1500, 5200] if chiaro else [900, 3600]) * env * 2.2


def hat(aperto: bool = False, seme: int = 4) -> np.ndarray:
    t = _t(0.3 if aperto else 0.06)
    n = _filtra(_rng(seme).standard_normal(len(t)), "highpass", 7200, 4)
    return n * np.exp(-t / (0.11 if aperto else 0.014)) * 2.5


def shaker() -> np.ndarray:
    t = _t(0.07)
    n = _filtra(_rng(5).standard_normal(len(t)), "bandpass", [4500, 9500])
    return n * np.clip(t / 0.012, 0, 1) * np.exp(-t / 0.022) * 2


def legnetto(f: float = 1250) -> np.ndarray:
    t = _t(0.08)
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.03 * t)) * np.exp(-t / 0.018)


def crash() -> np.ndarray:
    t = _t(1.6)
    n = _filtra(_rng(6).standard_normal(len(t)), "highpass", 3800, 2)
    return n * np.exp(-t / 0.45) * np.clip(t / 0.004, 0, 1)


def pizzicato(f: float, d: float = 0.4) -> np.ndarray:
    t = _t(d)
    s = sum(np.sin(2 * np.pi * f * k * t) / k * np.exp(-t * (6 + 5 * k)) for k in range(1, 9))
    return s * np.clip(t / 0.002, 0, 1)


def marimba(f: float, d: float = 0.5) -> np.ndarray:
    t = _t(d)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.22) + 0.35 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t / 0.05)
    s += 0.12 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t / 0.012)
    return s * np.clip(t / 0.0015, 0, 1)


def tuba(f: float, d: float = 0.22) -> np.ndarray:
    t = _t(d)
    s = _filtra(signal.sawtooth(2 * np.pi * f * t), "lowpass", 520)
    return s * np.clip(t / 0.015, 0, 1) * np.clip((d - t) / 0.05, 0, 1) * 2.2


def basso808(f: float, d: float, da: float | None = None, spinta: float = 2.4) -> np.ndarray:
    t = _t(d + 0.06)
    fr = np.full(len(t), f)
    if da:
        fr = f * (da / f) ** np.exp(-t / 0.045)           # scivolata da `da` a `f`
    ph = 2 * np.pi * np.cumsum(fr) / SR
    s = np.sin(ph) + 0.18 * np.sin(2 * ph)
    env = np.clip(t / 0.003, 0, 1) * np.exp(-t / max(0.25, d * 1.6)) * np.clip((d + 0.06 - t) / 0.06, 0, 1)
    return np.tanh(spinta * s * env) / np.tanh(spinta)


def salita(d: float) -> np.ndarray:
    """Rumore che sale verso il drop (riser)."""
    t = _t(d)
    n = _rng(7).standard_normal(len(t))
    lo, hi = _filtra(n, "highpass", 400), _filtra(n, "highpass", 4000)
    k = t / d
    return ((1 - k) * lo + k * hi) * k ** 2 * 0.9 + 0.25 * np.sin(2 * np.pi * np.cumsum(200 + 900 * k ** 2) / SR) * k ** 2


# ---------------------------------------------------------------- banco di mixaggio
class Banco:
    BUS = ("cassa", "perc", "musica", "filtro", "fx")

    def __init__(self, n: int):
        self.n = n
        self.bus = {b: np.zeros((n, 2)) for b in self.BUS}
        self.mandata = np.zeros((n, 2))
        self.colpi: list[float] = []

    def metti(self, bus: str, x: np.ndarray, t: float, g: float = 1.0, pan: float = 0.0, rev: float = 0.0, fino: float | None = None) -> None:
        i = int(round(t * SR))
        if i >= self.n or i < 0:
            return
        if fino is not None:
            x = x[: max(0, int((fino - t) * SR))]
        m = min(len(x), self.n - i)
        if m <= 0:
            return
        sx, dx = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        st = np.stack([x[:m] * sx, x[:m] * dx], axis=1) * g * 1.414
        self.bus[bus][i:i + m] += st
        if rev:
            self.mandata[i:i + m] += st * rev
        if bus == "cassa":
            self.colpi.append(t)


def _riverbero(x: np.ndarray, coda: float = 1.4) -> np.ndarray:
    t = _t(coda)
    ir = np.stack([_rng(20 + c).standard_normal(len(t)) for c in (0, 1)], axis=1) * np.exp(-t / (coda / 5))[:, None]
    ir = _filtra(ir, "lowpass", 6000)
    ir[: int(0.012 * SR)] = 0                                   # pre-delay
    ir /= np.sqrt((ir ** 2).sum(axis=0, keepdims=True)) + 1e-9
    return np.stack([signal.fftconvolve(x[:, c], ir[:, c])[: len(x)] for c in (0, 1)], axis=1) * 0.5


def _sidechain(n: int, colpi: list[float], prof: float, rilascio: float = 0.13) -> np.ndarray:
    g = np.ones(n)
    for tk in colpi:
        i = int(tk * SR)
        if 0 <= i < n:
            m = min(n - i, int(rilascio * 4 * SR))
            g[i:i + m] = np.minimum(g[i:i + m], 1 - prof * np.exp(-np.arange(m) / (rilascio * SR)))
    return g[:, None]


# ---------------------------------------------------------------- riff e giri (semitoni dalla tonica)
RIFF = {   # (passo su 32 sedicesimi = 2 battute, semitono)
    "curioso": [
        [(0, 0), (2, 4), (4, 7), (6, 4), (8, 9), (10, 7), (12, 4), (14, 2), (16, 0), (18, 4), (20, 7), (22, 12), (24, 11), (26, 7), (28, 5), (30, 2)],
        [(0, 7), (1, 9), (2, 7), (4, 4), (6, 0), (8, 2), (10, 4), (11, 5), (12, 7), (14, 12), (16, 11), (18, 7), (20, 9), (22, 5), (24, 4), (26, 2), (28, 0)],
        [(0, 12), (3, 7), (4, 9), (6, 7), (8, 4), (11, 5), (12, 4), (14, 0), (16, 2), (19, 4), (20, 5), (22, 7), (24, 9), (27, 7), (28, 12)],
    ],
}
GIRI = {   # tonica di ogni battuta, in semitoni
    "curioso": [[0, 5, 0, 7], [0, 0, 5, 7], [0, 9, 5, 7]],
}
PARAM = {   # bpm, tonica midi di base, modo, profondità sidechain
    "curioso": dict(bpm=124, tonica=60, minore=False, pompa=0.25),
}


def _triade(r: int, minore: bool) -> list[int]:
    return [r, r + (3 if minore else 4), r + 7, r + 12]


# ---------------------------------------------------------------- stili: suonano una sezione [t0, t1)
def _battute(t0: float, t1: float, bpm: float):
    bar = 240 / bpm
    b = 0
    while t0 + b * bar < t1 - 1e-6:
        yield b, t0 + b * bar, bar / 16
        b += 1


def _riempi(B: Banco, t: float, st: float, fino: float, forte: float = 1.0) -> None:
    """Rullata dell'ultima battuta di 4: charleston a trentaduesimi e due clap."""
    for k in range(8):
        B.metti("perc", hat(seme=40 + k), t + 12 * st + k * st / 2, 0.22 + 0.05 * k, pan=0.3 * (-1) ** k, fino=fino)
    B.metti("perc", clap(), t + 14 * st, 0.5 * forte, rev=0.2, fino=fino)
    B.metti("perc", clap(), t + 15 * st, 0.7 * forte, rev=0.2, fino=fino)


def _curioso(B: Banco, t0: float, t1: float, tipo: str, P: dict) -> None:
    r, riff, giro = P["tonica"], P["riff"], P["giro"]
    for b, t, st in _battute(t0, t1, P["bpm"]):
        rad = r + giro[b % 4]
        meta = 16 * (b % 2)
        for s, n in riff:                                           # la marimba: il gancio
            if meta <= s < meta + 16:
                bus = "filtro" if tipo == "break" else "musica"
                B.metti(bus, marimba(hz(r + n)), t + (s - meta) * st, 0.6, pan=-0.15, rev=0.15, fino=t1)
                if tipo == "B":
                    B.metti("musica", marimba(hz(r + 12 + n), 0.3), t + (s - meta) * st, 0.25, pan=0.4, rev=0.2, fino=t1)
        for q in range(4):                                          # tic-tac della curiosità
            B.metti("perc", legnetto(1250 if q % 2 == 0 else 950), t + q * 4 * st, 0.35 if tipo != "break" else 0.45, pan=0.3, fino=t1)
        if tipo == "break":
            continue
        B.metti("musica", tuba(hz(rad - 24)), t, 0.8, fino=t1)          # oom-pah
        B.metti("musica", tuba(hz(rad - 17)), t + 8 * st, 0.7, fino=t1)
        for s in (4, 12):
            for n in _triade(rad, False)[:3]:
                B.metti("musica", pizzicato(hz(n), 0.25), t + s * st, 0.22, pan=0.4, fino=t1)
            B.metti("perc", clap(chiaro=True), t + s * st, 0.45, rev=0.1, fino=t1)
        for s in ([0, 8] if tipo == "A" else [0, 4, 8, 12]):
            B.metti("cassa", cassa(0.5), t + s * st, 0.7, fino=t1)
        for s in range(16):
            B.metti("perc", shaker(), t + s * st, 0.18 if s % 2 else 0.1, pan=-0.3, fino=t1)
        if b % 4 == 3:
            _riempi(B, t, st, t1, 0.6)


SUONA = {"curioso": _curioso}


def scelta(stile: str, seme: int) -> dict:
    """Parametri del brano per questo reel: tonalità, riff e giro scelti dal seme."""
    rng = _rng(seme, 3)
    p = dict(PARAM[stile])
    p["tonica"] += int(rng.integers(-3, 4))
    p["n_riff"] = int(rng.integers(len(RIFF[stile])))
    p["n_giro"] = int(rng.integers(len(GIRI[stile])))
    p["riff"], p["giro"] = RIFF[stile][p["n_riff"]], GIRI[stile][p["n_giro"]]
    return p


def descrivi(stile: str, seme: int) -> str:
    p = scelta(stile, seme)
    nomi = ["Do", "Do#", "Re", "Mib", "Mi", "Fa", "Fa#", "Sol", "Lab", "La", "Sib", "Si"]
    return f"{stile} {p['bpm']} bpm, {nomi[p['tonica'] % 12]} {'min' if p['minore'] else 'magg'}, riff {p['n_riff'] + 1}, giro {p['n_giro'] + 1}"


def sezioni_da(durata: float, sezioni: dict | None) -> list[tuple[float, str]]:
    """[(inizio, tipo)]: A = base piena da subito, break = si svuota e sale, B = drop sulla risposta."""
    s = sezioni or {}
    rh, ri = s.get("rehook"), s.get("risposta")
    out = [(0.0, "A")]
    if ri and 1.0 < ri < durata - 0.5:
        if rh and 0.5 < rh < ri - 0.6:
            out.append((float(rh), "break"))
        out.append((float(ri), "B"))
    return out


def base(durata: float, stile: str = "curioso", sezioni: dict | None = None, seme: int = 0) -> np.ndarray:
    if stile not in SUONA:
        raise ValueError(f"stile di sintesi sconosciuto: {stile} (stili: {', '.join(STILI)})")
    P = scelta(stile, seme)
    n = int(durata * SR)
    B = Banco(n + SR)
    sez = sezioni_da(durata, sezioni)
    for i, (a, tipo) in enumerate(sez):
        b = sez[i + 1][0] if i + 1 < len(sez) else durata + 1
        fine = b - (0.14 if i + 1 < len(sez) and sez[i + 1][1] == "B" else 0)   # lo STOP prima del drop
        SUONA[stile](B, a, fine, tipo, P)
        if tipo == "break":
            B.metti("fx", salita(min(2.2, b - a)), b - min(2.2, b - a) - 0.14, 0.5)
        if tipo == "B":
            B.metti("fx", crash(), a, 0.55, rev=0.3)
            B.metti("musica", basso808(hz(P["tonica"] - 12 if P["tonica"] > 50 else P["tonica"]), 1.2, da=hz(P["tonica"] + 7)), a, 0.7)
    pompa = _sidechain(B.n, B.colpi, P["pompa"])
    filtro = _filtra(B.bus["filtro"], "lowpass", 750)
    mus = (B.bus["musica"] + filtro) * pompa
    out = B.bus["cassa"] + 0.9 * B.bus["perc"] + mus + B.bus["fx"] + _riverbero(B.mandata)
    out = out[:n]
    out /= np.abs(out).max() + 1e-9
    out = np.tanh(1.3 * out) / np.tanh(1.3)                         # un filo di saturazione: suona più pieno
    return out
