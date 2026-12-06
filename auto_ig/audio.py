"""Audio ad alta energia per i reel: battute (cambi visivi), effetti sonori e base musicale, tutto a codice.

Le *battute* sono gli istanti in cui la scena cambia qualcosa (stacco, zoom, rivelazione). Si calcolano qui
una volta sola e vanno sia alla scena (parametro `battute`) sia al mix (effetti sonori sugli stessi istanti):
immagine e suono restano sincronizzati.

    battute(frasi, schede)                -> [(secondi, tipo), ...]  tipo: via | boom | stacco | punch | rivela | tic  (via = inizio, senza colpo)
    mix(voce.wav, battute, durata, out)   -> wav stereo 48 kHz: voce + base (sintesi o file libero, abbassata sotto la voce) + effetti

Nessun file esterno: niente copyright. Ritmo della ricerca (formati.yaml → ritmo_alto): un cambio ogni ~1,5–3 s,
a intervalli irregolari.
"""
from __future__ import annotations

import math
import wave
from pathlib import Path

import numpy as np

SR = 48000
BPM = 116
# Livelli (ampiezza lineare, la voce va a ~0.9 di picco)
LIV_BASE = 0.16          # (vecchio) picco della base: resta per compatibilità, il mix usa REL_BASE_DB
# Base rispetto alla voce (2026-11-30, studio delle musichine virali: la vecchia base era quasi muta sotto la voce).
REL_BASE_DB = 7.5        # la base, quando la voce tace, sta 7,5 dB sotto il volume medio della voce
DUCK_MEDI = 0.72         # mentre la voce parla: i medi (300 Hz-4 kHz, dove sta la voce) scendono di ~11 dB...
DUCK = 0.35              # ...bassi e alti solo di ~4 dB: l'energia resta, la voce si capisce
LIV_SFX = {"boom": 0.55, "stacco": 0.32, "punch": 0.22, "rivela": 0.3, "tic": 0.4}
PASSO = (1.5, 2.3)       # distanza minima/massima tra due battute dentro una frase (s)


def _h(i: float) -> float:
    """Pseudo-casuale deterministico in [0,1) (uguale a quello delle scene)."""
    x = np.sin(i * 127.1 + 311.7) * 43758.5453
    return float(x - np.floor(x))


# --- Battute ------------------------------------------------------------------------------------
def battute(frasi: list, schede: list | None = None) -> list[tuple[float, str]]:
    """Istanti dei cambi visivi. `frasi` = oggetti con .start/.end (voce.Sentence) o tuple (start, end).
    Ogni frase apre con uno stacco (gancio/rehook: boom, dettaglio: rivela); dentro la frase un "punch"
    ogni 1,5–2,3 s (irregolare), mai a meno di 0,7 s dalla frase dopo.
    Quiz: la risposta apre con "rivela"; una domanda con `conto: N` (l'attesa) ha N "tic" equidistanti
    sulla frase (il conto alla rovescia, unica battuta regolare) e nessun punch."""
    tempi = [(f.start, f.end) if hasattr(f, "start") else (float(f[0]), float(f[1])) for f in frasi]
    schede = schede or [{}] * len(tempi)
    out: list[tuple[float, str]] = []
    for i, (a, b) in enumerate(tempi):
        sk = (schede[i] or {}) if i < len(schede) else {}
        tipo = sk.get("tipo", "")
        t0 = 0.0 if i == 0 else a                       # la prima battuta è al fotogramma 0
        conto = int(sk.get("conto") or 0)
        if conto > 0:                                   # conto alla rovescia: N tic sulla frase
            parole = getattr(frasi[i], "words", None) or []
            if len(parole) == conto:                    # "Tre. Due. Uno." → un tic su ogni numero detto
                out += [(round(0.0 if i == 0 and k == 0 else w.start, 2), "tic") for k, w in enumerate(parole)]
            else:
                out += [(round(t0 + (b - t0) * k / conto, 2), "tic") for k in range(conto)]
            continue
        # al fotogramma 0 niente boom (Antonio, 2026-11-23: "evita quel boom iniziale, perché non funziona"):
        # "via" = nessun colpo, nessuna esplosione, nessun impatto; si parte con la voce e la grafica già viva
        apre = "via" if i == 0 else {"gancio": "boom", "rehook": "boom", "dettaglio": "rivela", "risposta": "rivela"}.get(tipo, "stacco")
        out.append((round(t0, 2), apre))
        if tipo == "cta":
            continue
        fine = (tempi[i + 1][0] if i + 1 < len(tempi) else b + 0.6) - 0.7
        t, k = t0, 0
        while True:
            t += PASSO[0] + (PASSO[1] - PASSO[0]) * _h(i * 7 + k)
            if t > fine:
                break
            out.append((round(t, 2), "punch"))
            k += 1
    return out


def battute_param(bt: list[tuple[float, str]]) -> str:
    """Parametro URL per la scena: "0:boom,1.62:punch,..."."""
    return ",".join(f"{t:.2f}:{k}" for t, k in bt)


# --- Sintesi ------------------------------------------------------------------------------------
def _t(sec: float) -> np.ndarray:
    return np.arange(int(sec * SR)) / SR


def _env(n: int, att: float, dec: float) -> np.ndarray:
    """Inviluppo attacco lineare + decadimento esponenziale (in secondi)."""
    t = np.arange(n) / SR
    a = np.clip(t / max(att, 1e-4), 0, 1)
    return a * np.exp(-np.maximum(t - att, 0) / max(dec, 1e-4))


def _rumore(n: int, seme: int) -> np.ndarray:
    return np.random.default_rng(seme).uniform(-1, 1, n)


def _passabasso(x: np.ndarray, k: float) -> np.ndarray:
    """Filtro a un polo (k 0..1, più basso = più scuro). k può essere un array (filtro che si apre)."""
    y = np.empty_like(x)
    k = np.broadcast_to(np.asarray(k, dtype=float), x.shape)
    acc = 0.0
    for i in range(len(x)):
        acc += k[i] * (x[i] - acc)
        y[i] = acc
    return y


def whoosh(dur: float = 0.38, seme: int = 1) -> np.ndarray:
    """Soffio che sale e scende (stacchi)."""
    n = int(dur * SR)
    t = np.arange(n) / n
    forma = np.sin(np.pi * t) ** 2
    x = _passabasso(_rumore(n, seme), 0.03 + 0.25 * forma)
    return x / (np.abs(x).max() + 1e-9) * forma


def pop(seme: int = 2) -> np.ndarray:
    """"Pop" corto con glissando in su (comparsa di icone/zoom)."""
    t = _t(0.12)
    f = 420 + 900 * (t / t[-1])
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * _env(len(t), 0.002, 0.035)
    return s + 0.15 * _rumore(len(t), seme) * _env(len(t), 0.001, 0.008)


def ding() -> np.ndarray:
    """Campanello brillante (rivelazioni)."""
    t = _t(1.1)
    e = _env(len(t), 0.003, 0.32)
    return sum(a * np.sin(2 * np.pi * f * t) for f, a in ((1318.5, 0.6), (1975.5, 0.3), (2637.0, 0.18), (3951.0, 0.08))) * e


def boom(seme: int = 3) -> np.ndarray:
    """Colpo grave con coda (gancio, rehook)."""
    t = _t(0.9)
    f = 38 + 90 * np.exp(-t / 0.05)
    corpo = np.sin(2 * np.pi * np.cumsum(f) / SR) * _env(len(t), 0.002, 0.28)
    crash = _passabasso(_rumore(len(t), seme), 0.35) * _env(len(t), 0.001, 0.12)
    return corpo + 0.5 * crash


def tic() -> np.ndarray:
    """Clic secco da orologio (conto alla rovescia del quiz)."""
    t = _t(0.09)
    return np.sin(2 * np.pi * 2400 * t) * _env(len(t), 0.0005, 0.012) + 0.6 * _rumore(len(t), 7) * _env(len(t), 0.0003, 0.004)


SUONI = {"boom": lambda: boom(), "stacco": lambda: whoosh(), "punch": lambda: pop(), "rivela": lambda: ding(), "tic": lambda: tic()}


def riser(dur: float = 2.5) -> np.ndarray:
    """Tensione che sale (3-2-1): rumore che si apre + tono in glissando, crescendo fino alla fine."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    k = t / dur
    f = 180 * 2 ** (2.2 * k)                                        # sale di ~2 ottave
    tono = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.35 + 0.65 * k)
    soffio = _passabasso(_rumore(n, 11), 0.02 + 0.3 * k ** 2)
    x = (0.55 * tono + 0.8 * soffio / (np.abs(soffio).max() + 1e-9)) * k ** 1.6
    x[-int(0.01 * SR):] *= np.linspace(1, 0, int(0.01 * SR))       # stacco netto sul colpo
    return x


def _tastiera_sintetica(dur: float = 1.0) -> np.ndarray:
    out = np.zeros(int(dur * SR))
    t, k = 0.0, 0
    while t < dur - 0.05:
        s = tic() * (0.5 + 0.5 * _h(k))
        i = int(t * SR)
        out[i:i + len(s)] += s[: len(out) - i]
        t += 0.06 + 0.07 * _h(k + 50)
        k += 1
    return out


def strappo(dur: float = 0.5, seme: int = 5) -> np.ndarray:
    """Lo strappo del velcro: tanti clic fitti e ruvidi che salgono e scendono (2026-11-28)."""
    n = int(dur * SR)
    rng = np.random.default_rng(seme)
    t = np.arange(n) / n
    dens = 0.02 + 0.06 * np.sin(np.pi * t)
    x = (rng.random(n) < dens) * rng.uniform(-1, 1, n) + 0.18 * _rumore(n, seme + 1)
    x = x - _passabasso(x, 0.2)                                        # passa-alto: ruvido, non sordo
    return x / (np.abs(x).max() + 1e-9) * np.sin(np.pi * np.clip(t * 1.05, 0, 1)) ** 0.5


def bau(seme: int = 8) -> np.ndarray:
    """Due abbai corti di un cane (sintetici): tono che scende, armoniche saturate, un filo di soffio."""
    def uno(k: float) -> np.ndarray:
        t = _t(0.16)
        f = (560 - 240 * (t / t[-1])) * k
        ph = 2 * np.pi * np.cumsum(f) / SR
        s = np.tanh(2.2 * sum(a * np.sin(h * ph) for h, a in ((1, 1.0), (2, 0.6), (3, 0.45), (4, 0.25))))
        return (s + 0.35 * _passabasso(_rumore(len(t), seme), 0.3)) * _env(len(t), 0.004, 0.05)
    out = np.zeros(int(0.45 * SR))
    a, b = uno(1.0), uno(0.94)
    out[:len(a)] += a
    i = int(0.21 * SR)
    out[i:i + len(b)] += 0.85 * b
    return out


# --- Campioni CC0 (auto_ig/sfx, vedi CREDITI.md) con ripiego sintetico -----------------------------
SFX_DIR = Path(__file__).resolve().parent / "sfx"
RIPIEGO = {"scatto": lambda: np.pad(tic(), (0, int(0.2 * SR) - len(tic()))) + 0.6 * whoosh(0.2), "pop": lambda: pop(), "tic": lambda: tic(),
           "conferma": lambda: ding(), "pop_morbido": lambda: pop(), "whoosh": lambda: whoosh(),
           "swish": lambda: whoosh(0.15), "tastiera": lambda: _tastiera_sintetica(3.0),
           "impatto": lambda: boom(), "riser": lambda: riser(), "strappo": lambda: strappo(), "bau": lambda: bau()}
# livelli (ampiezza di picco) per suono: la voce resta davanti (~0.9)
LIV_SUONI = {"scatto": 0.45, "impatto": 0.5, "whoosh": 0.28, "swish": 0.3, "pop": 0.36, "tic": 0.35,   # swish 0.12→0.3 e pop 0.3→0.36: le "orecchie" (2026-12-01) dicevano che non si sentivano
             "riser": 0.22, "conferma": 0.24, "tastiera": 0.2, "pop_morbido": 0.25, "strappo": 0.42, "bau": 0.34}
# libreria di suoni VERI CC0 (2026-12-01, auto_ig/sfx/scarica.py, licenze in sfx/licenze.json)
LIV_SUONI.update({"salita": 0.24, "whoosh_lungo": 0.24, "ding": 0.26, "cassa": 0.36, "monete": 0.3, "zip": 0.36, "neve": 0.3,
                  "passi": 0.3, "stoffa": 0.4, "tela": 0.5, "carta": 0.32, "timbro": 0.42, "porta": 0.32, "boing": 0.3,
                  "scratch": 0.34, "vetro": 0.28, "acqua": 0.34, "campanello": 0.24, "gonfia": 0.3, "vento": 0.24,
                  "rullo": 0.22, "risveglio": 0.24,
                  "pozione": 0.13})   # x LIV_GRAFICA 2.2 di regia3d ≈ 0.29: sotto la voce, mai un sibilo (2026-12-07)


def campione(nome: str, cartella: Path | None = None) -> np.ndarray:
    """Suono `nome`: il campione CC0 in auto_ig/sfx se c'è, sennò la versione sintetica."""
    p = (cartella or SFX_DIR) / f"{nome}.wav"
    if p.exists() and nome != "riser":                 # il riser del conto alla rovescia resta a codice (durata variabile)
        return leggi_wav(p)
    return RIPIEGO.get(nome, RIPIEGO["whoosh"])()


def _intona(x: np.ndarray, semitoni: float) -> np.ndarray:
    """Alza/abbassa l'intonazione ricampionando (più acuto = più corto)."""
    if not semitoni:
        return x
    r = 2 ** (semitoni / 12)
    return np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)


def _parola(w: str) -> str:
    return "".join(c for c in w.lower() if c.isalnum())


# --- Suoni a eventi ---------------------------------------------------------------------------------
MAPPA_PUNTI = 8                                                          # = infografica2d.js MAPPA_PUNTI


def suoni(frasi: list, schede: list | None, bt: list[tuple[float, str]]) -> list[tuple[float, str, dict]]:
    """Un suono per ogni cosa che succede a schermo (skill regia-reel). -> [(secondi, nome, opzioni)].
    opzioni: liv (moltiplica il livello), semitoni, durata (tagli/riser), opz (indice opzione A/B/C per la scena)."""
    tempi = [(f.start, f.end) if hasattr(f, "start") else (float(f[0]), float(f[1])) for f in frasi]
    schede = schede or [{}] * len(tempi)
    sk = lambda i: (schede[i] or {}) if i < len(schede) else {}          # noqa: E731
    inizi = [0.0] + [a for a, _ in tempi[1:]]
    ev: list[tuple[float, str, dict]] = []
    # 1. le battute visive (stacchi, punch, tic, rivelazioni) con il suono giusto
    for t, k in bt:
        i = max(j for j, a in enumerate(inizi) if a <= t + 1e-6)
        tipo = sk(i).get("tipo", "")
        if t < 1e-6 and i == 0:                                           # mai boom/impatto all'inizio (Antonio, 2026-11-23)
            if sk(0).get("foto"):                                         # la foto vera entra con lo scatto
                ev.append((0.0, "scatto", {}))
        elif k == "tic":
            ev.append((t, "tic", {}))
        elif k == "punch":
            ev.append((t, "swish", {}))
        elif k == "boom":
            ev.append((t, "impatto", {}))
        elif k == "rivela":
            ev.append((t, "impatto", {"liv": 0.8} if tipo == "risposta" else {"liv": 0.5}))
            ev.append((t + 0.15, "conferma", {}))                         # la spunta / il dettaglio che compare
        elif tipo == "cta":                                               # liv 1.3: le "orecchie" (2026-12-02) non lo sentivano sotto la voce
            # nella pausa prima di "Segui", non sopra: Brian (ElevenLabs, 2026-12-01) attacca piano e il pop lo copriva
            ev.append((max(0.0, t - 0.18), "pop_morbido", {"liv": 1.3}))
        else:
            ev.append((t, "whoosh", {}))
    # 2. eventi delle schede
    for i, (a, b) in enumerate(tempi):
        s, t0 = sk(i), inizi[i]
        tipo = s.get("tipo", "")
        if i > 0 and (tipo == "foto" or (tipo == "risposta" and s.get("foto_risposta"))):
            ev.append((t0 + 0.05, "scatto", {}))
        if tipo == "domanda" and s.get("opzioni") and not s.get("conto"):
            parole = getattr(frasi[i], "words", None) or []
            lettere = [w.start for w in parole if _parola(w.text) in ("a", "b", "c")]
            ts = lettere[:3] if len(lettere) >= 3 else [t0 + 0.1 + 0.3 * n for n in range(min(3, len(s["opzioni"])))]
            ev += [(round(x, 2), "pop", {"semitoni": 2 * n, "opz": n}) for n, x in enumerate(ts)]
        if s.get("conto"):
            primo = next((t for t, k in bt if k == "tic" and t >= t0 - 1e-6), t0)
            fine = tempi[i + 1][0] if i + 1 < len(tempi) else b
            if fine - primo > 0.3:
                ev.append((primo, "riser", {"durata": fine - primo}))
        if tipo == "timeline":                                            # il nodo nuovo arriva sulla linea
            ev.append((t0 + 0.3, "pop", {"semitoni": 2 * min(int(s.get("attiva") or 0), 6)}))
        if tipo == "mappa":                                               # un pop per ogni puntino che si accende
            d = max(0.8, (b - a) - 0.6)                                   # stessa formula di infografica2d.tempiPuntini
            ev += [(round(t0 + 0.3 + d * j / (MAPPA_PUNTI - 1), 2), "pop", {"semitoni": j % 5, "liv": 0.6})
                   for j in range(MAPPA_PUNTI)]
        g = s.get("grafica") if tipo == "gancio" and isinstance(s.get("grafica"), dict) else s
        fine_i = inizi[i + 1] if i + 1 < len(inizi) else b
        ev += suoni_grafica(g, t0, fine_i, anticipo=float(g.get("anticipo", 0.25 if g.get("tipo") == "contatore" else 0.6)) if g is not s else 0.0)
        if tipo == "risposta" and s.get("testo") and len(str(s["testo"]).split()) <= 5:
            n = len(str(s["testo"]).split())
            ev.append((t0 + 0.5, "tastiera", {"durata": n * 0.05 + 0.25}))
    return sorted(ev, key=lambda e: e[0])


RADAR_PERIODO = 0.9                                                      # = infografica2d.js RADAR_PERIODO


def tempi_contatore(durata: float = 2.2, n: int = 12) -> list[float]:
    """= infografica2d.js tempiContatore: i tic rallentano come il numero (easing cubico)."""
    return [durata * (1 - (1 - (j + 1) / (n + 1)) ** (1 / 3)) for j in range(n)]


PASSO_OMINO = 150                                                        # = personaggi2d.js PASSO (px a scala 1)


def tempi_passi(a: dict) -> list[float]:
    """Istanti dei passi di un omino che cammina (= personaggi2d.js: spostamento easeInOut, un passo ogni PASSO px,
    tallone a terra a metà passo). Senza da/a cammina sul posto: fase = t·7 → un passo ogni π/7 s."""
    durata = float(a.get("durata", 2))
    if a.get("a") is None:
        return [j * math.pi / 7 for j in range(int(durata / (math.pi / 7)))]
    tot = abs(float(a["a"]) - float(a.get("da", a.get("x", 540))))
    passo = PASSO_OMINO * float(a.get("s", 1))
    out, j = [], 0
    while (d := passo * (j + 0.5)) < tot:
        e = d / tot                                                      # e = 0.5 - 0.5 cos(πk) → k
        out.append(durata * math.acos(1 - 2 * e) / math.pi)
        j += 1
    return out


def suoni_grafica(g: dict, t0: float, t1: float, anticipo: float = 0.0) -> list[tuple[float, str, dict]]:
    """Suoni delle grafiche vive (contatore, radar, scena con personaggi), scheda a sé o dentro il gancio.
    anticipo: la grafica del gancio parte già avanti (fotogramma 0 in movimento), i suoni seguono lo stesso orologio."""
    tipo, ev = g.get("tipo", ""), []
    metti = lambda u, nome, o=None: ev.append((round(t0 + u - anticipo, 2), nome, o or {})) if t0 + u - anticipo >= 0 and t0 + u - anticipo < t1 else None  # noqa: E731
    if tipo == "contatore":
        d = float(g.get("durata", 2.2))
        for j, u in enumerate(tempi_contatore(d)):
            metti(u, "tic", {"semitoni": j % 6, "liv": 0.6})
        metti(d, "conferma")
        metti(d, "impatto", {"liv": 0.4})
    elif tipo == "radar":
        k = 0
        while (u := k * RADAR_PERIODO + (anticipo % RADAR_PERIODO)) < t1 - t0 + anticipo:
            metti(u, "pop", {"semitoni": 9, "liv": 0.45})
            k += 1
        if float(g.get("esplode", -1)) >= 0:
            metti(float(g["esplode"]), "impatto", {"liv": 1.0})
    elif tipo == "chat":                                                 # ding a ogni messaggio (= CHAT_INIZIO/PASSO)
        for j, m in enumerate(g.get("messaggi") or []):
            metti(0.45 + j * 1.0, "pop", {"semitoni": 7 if (m or {}).get("da") == "a" else 3, "liv": 0.9})
    elif tipo == "lente":                                                # scorre, si ferma (= LENTE_ARRIVO), cerchio
        metti(0.05, "whoosh", {"liv": 0.6, "durata": 1.1})
        metti(1.3, "tic", {"semitoni": 4})
        metti(1.45, "conferma")
    elif tipo == "confronto":                                            # tendina (= CONFRONTO_CENTRO)
        metti(0.0, "swish", {"liv": 2.0})
        metti(0.55, "pop", {"semitoni": 2})
    elif tipo == "scena2d":
        for a in g.get("attori") or []:
            az = a.get("azione")
            if az == "cammina":
                acuto = 10 if a.get("tacchi") else 0                             # tacchi: toc-toc più secco
                for j, u in enumerate(tempi_passi(a)):
                    metti(u, "tic", {"semitoni": -5 + acuto + 2 * (j % 2), "liv": 0.5 + 0.3 * bool(acuto)})
            elif az == "sorpresa":
                q = float(a.get("quando", 0))
                metti(q, "swish", {"liv": 2.0, "semitoni": 5})
                metti(q + 0.1, "pop_morbido", {"semitoni": 7})
            elif az == "versa":
                metti(0.1, "whoosh", {"durata": 1.0, "liv": 0.8, "semitoni": -6})
            elif az == "disegna":
                metti(0.2, "tastiera", {"durata": 0.8, "liv": 0.6})
            if a.get("dice"):
                metti(float(a.get("quando", 0)) + 0.15, "pop", {"semitoni": 4})
    return ev


def pop_param(ev: list[tuple[float, str, dict]]) -> str:
    """Parametro per la scena: "1.20:0,1.45:1,1.70:2" (istante del pop -> opzione che rimbalza)."""
    return ",".join(f"{t:.2f}:{o['opz']}" for t, n, o in ev if n == "pop" and "opz" in o)


def _da_battute(bt: list[tuple[float, str]]) -> list[tuple[float, str, dict]]:
    """Compatibilità: eventi sonori dalle sole battute (scene senza schede)."""
    m = {"boom": "impatto", "stacco": "whoosh", "punch": "swish", "rivela": "conferma", "tic": "tic"}
    return [(t, m.get(k, "whoosh"), {}) for t, k in bt if k != "via"]


def _nota(f: float, dur: float, timbro: str = "pad") -> np.ndarray:
    t = _t(dur)
    if timbro == "basso":
        s = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)
        return s * _env(len(t), 0.005, dur * 0.5)
    # pad: tre sinusoidi leggermente stonate, attacco morbido
    s = sum(np.sin(2 * np.pi * f * d * t) for d in (0.997, 1.0, 1.004)) / 3
    a = np.clip(t / 0.08, 0, 1) * np.clip((dur - t) / 0.15, 0, 1)
    return s * a


def base(durata: float, bpm: int = BPM) -> np.ndarray:
    """Base pop leggera: cassa sui quarti, hi-hat in levare, basso e pad su Am–F–C–G (2 battute per accordo)."""
    n = int(durata * SR) + SR
    out = np.zeros(n)
    q = 60 / bpm                                       # durata di un quarto
    cassa = (np.sin(2 * np.pi * np.cumsum(50 + 110 * np.exp(-_t(0.3) / 0.03)) / SR) * _env(int(0.3 * SR), 0.001, 0.09))
    hat = _passabasso(_rumore(int(0.06 * SR), 9), 0.9)
    hat = (hat - _passabasso(hat, 0.2)) * _env(len(hat), 0.001, 0.015)
    accordi = [(220.0, (440.0, 523.25, 659.25)),       # Am
               (174.61, (349.23, 440.0, 523.25)),      # F
               (130.81, (392.0, 523.25, 659.25)),      # C
               (196.0, (392.0, 493.88, 587.33))]       # G

    def metti(x: np.ndarray, t: float, g: float = 1.0) -> None:
        i = int(t * SR)
        if i < n:
            m = min(len(x), n - i)
            out[i:i + m] += g * x[:m]

    k = 0
    while k * q < durata + q:
        t = k * q
        metti(cassa, t, 0.9)
        metti(hat, t + q / 2, 0.35)
        if k % 8 == 0:                                 # nuovo accordo ogni 2 battute (8 quarti)
            b, pad = accordi[(k // 8) % 4]
            metti(_nota(b / 2, q * 7.5, "basso"), t, 0.5)
            for f in pad:
                metti(_nota(f, q * 8), t, 0.12)
        k += 1
    return out[: int(durata * SR)]


# --- Brani veri (auto_ig/musica) -----------------------------------------------------------------
MUSICA = Path(__file__).parent / "musica"


def catalogo() -> dict:
    import yaml
    return yaml.safe_load((MUSICA / "catalogo.yaml").read_text()) or {}


def scegli_brano(data: dict) -> tuple[Path | None, list[dict]]:
    """(file libero da mettere sotto, canzoni di tendenza del tipo di video). `audio.musica` può essere il nome di
    un file in auto_ig/musica; se è true, il brano si sceglie dal formato (catalogo.yaml). Mai file protetti."""
    cat = catalogo()
    scelta = (data.get("audio") or {}).get("musica")
    tipo = (cat.get("formati") or {}).get(str(data.get("formato") or ""), "informativo")
    info = (cat.get("tipi") or {}).get(tipo) or {}
    from .musica import sintesi
    if isinstance(scelta, str) and scelta in sintesi.STILI:      # stile di sintesi forzato: niente file
        return None, list(info.get("tendenza") or [])
    nome = scelta if isinstance(scelta, str) else info.get("file")
    f = MUSICA / nome if nome else None
    return (f if f and f.exists() else None), list(info.get("tendenza") or [])


def stile_sintesi(data: dict) -> str:
    """Stile della base sintetizzata (auto_ig/musica/sintesi.py) quando non c'è un file libero: `audio.musica` può
    nominarlo, altrimenti lo dà il catalogo per tipo di video. Dal 2026-11-30 c'è solo "curioso", per tutto."""
    from .musica import sintesi
    scelta = (data.get("audio") or {}).get("musica")
    if isinstance(scelta, str) and scelta in sintesi.STILI:
        return scelta
    cat = catalogo()
    tipo = (cat.get("formati") or {}).get(str(data.get("formato") or ""), "informativo")
    st = ((cat.get("tipi") or {}).get(tipo) or {}).get("sintesi")
    return st if st in sintesi.STILI else "curioso"


def brano(path: Path, durata: float, inizio: float = 0.0) -> np.ndarray:
    """Un brano vero (ogg/mp3/wav) -> mono float a 48 kHz, `durata` secondi da `inizio`, con attacco morbido."""
    import subprocess
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{inizio:.2f}", "-t", f"{durata + 0.5:.2f}", "-i", str(path),
                          "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).astype(float)
    n = int(durata * SR)
    x = np.pad(x, (0, max(0, n - len(x))))[:n]
    x[: int(0.05 * SR)] *= np.linspace(0, 1, int(0.05 * SR))
    return x


# --- Mix ---------------------------------------------------------------------------------------
def leggi_wav(path: Path) -> np.ndarray:
    """Wav PCM 16 bit (mono o stereo, qualsiasi frequenza) -> mono float a 48 kHz."""
    with wave.open(str(path), "rb") as w:
        sr, ch, n = w.getframerate(), w.getnchannels(), w.getnframes()
        x = np.frombuffer(w.readframes(n), dtype=np.int16).astype(float) / 32768
    if ch > 1:
        x = x.reshape(-1, ch).mean(axis=1)
    if sr != SR and len(x):
        x = np.interp(np.arange(int(len(x) * SR / sr)) * sr / SR, np.arange(len(x)), x)
    return x


def scrivi_wav(path: Path, x: np.ndarray) -> None:
    """Mono (n,) o stereo (n, 2) -> wav stereo 16 bit a 48 kHz."""
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    if pcm.ndim == 1:
        pcm = np.repeat(pcm[:, None], 2, axis=1)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def inviluppo(x: np.ndarray, finestra: float = 0.12) -> np.ndarray:
    """Volume della voce nel tempo (0..1), lisciato: guida l'abbassamento della base."""
    k = max(1, int(finestra * SR))
    e = np.convolve(np.abs(x), np.ones(k) / k, mode="same")
    return np.clip(e / (np.percentile(e, 95) + 1e-9), 0, 1)


def _rms(x: np.ndarray) -> float:
    return float(np.sqrt(np.mean(x ** 2))) if x.size else 0.0


def orecchie(posti: list, fx: np.ndarray, sotto: np.ndarray, voce: np.ndarray) -> list[str]:
    """Le "orecchie" del mix (studio 2026-12-01, reel sui suoni di Claude Code: "ascolta ogni suono e scarta quelli
    finti o fuori posto"). Per ogni effetto, nei suoi primi 0,25 s:
      - non si sente: l'effetto sta più di 14 dB sotto voce + musica;
      - copre la voce: mentre si parla, l'effetto sta più di 2 dB sopra la voce;
      - doppione: due effetti a meno di 0,12 s (si pestano i piedi).
    -> righe "suono X a T s: …" da stampare come "avviso suono"."""
    out, w = [], int(0.25 * SR)
    db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)          # noqa: E731
    prima = None
    for t, nome, i, L in sorted(posti):
        a, b = i, min(len(fx), i + min(L, w))
        if b - a < int(0.03 * SR):
            continue
        e, f, vv = db(fx[a:b]), db(sotto[a:b]), db(voce[a:b])
        if e < f - 14:
            out.append(f"suono {nome} a {t:.2f} s non si sente ({e - f:+.0f} dB sotto voce e musica)")
        if vv > -30 and e > vv + 2:
            out.append(f"suono {nome} a {t:.2f} s copre la voce ({e - vv:+.0f} dB)")
        if prima and t - prima[0] < 0.12 and nome != prima[1]:
            out.append(f"suoni {prima[1]} e {nome} a {t:.2f} s si pestano (meno di 0,12 s)")
        prima = (t, nome)
    return out


def mix(voce_wav: Path, bt: list[tuple[float, str]], durata: float, out: Path,
        musica: bool = True, sfx: bool = True, eventi: list | None = None, file_musica: Path | None = None,
        stile: str | None = None, sezioni: dict | None = None, seme: int = 0, avvisi: list | None = None) -> Path:
    """Voce + base + effetti sonori, in stereo. Normalizzato, senza clipping.
    La base è il file libero (`file_musica`) o la sintesi (`stile`, con stop e drop su `sezioni`: rehook/risposta).
    Sotto la voce la base scende soprattutto nei medi (dove sta la voce): bassi e alti restano vivi.
    `eventi` = suoni(...) (un suono per evento a schermo); se manca, si ricavano dalle battute."""
    n = int(durata * SR)
    v = leggi_wav(voce_wav)[:n]
    v = np.pad(v, (0, n - len(v)))
    if np.abs(v).max() > 0:
        v = v / np.abs(v).max() * 0.9
    tot = np.repeat(v[:, None], 2, axis=1)
    if musica:
        if file_musica:
            m = brano(file_musica, durata)
            m = np.repeat(m[:, None], 2, axis=1)
        else:
            from .musica import sintesi
            m = sintesi.base(durata, stile or "curioso", sezioni, seme)
        m = np.pad(m, ((0, max(0, n - len(m))), (0, 0)))[:n]
        env = inviluppo(v)
        parla = env > 0.25
        rif = _rms(v[parla]) if parla.any() else 0.3
        m = m * (rif * 10 ** (-REL_BASE_DB / 20) / (_rms(m) + 1e-9))
        from scipy import signal as _sg
        medi = _sg.sosfiltfilt(_sg.butter(2, [300, 4000], "bandpass", fs=SR, output="sos"), m, axis=0)
        resto = m - medi
        e = env[:, None]
        coda = np.clip((durata - np.arange(n) / SR) / 1.2, 0, 1)[:, None]        # dissolvenza finale
        tot += (medi * (1 - DUCK_MEDI * e) + resto * (1 - DUCK * e)) * coda
    if sfx:
        cache: dict[str, np.ndarray] = {}
        fx = np.zeros(n)
        posti: list[tuple[float, str, int, int]] = []
        env_v = inviluppo(v)
        for t, nome, o in (eventi if eventi is not None else _da_battute(bt)):
            if nome == "riser":
                s = riser(max(0.3, float(o.get("durata", 2.5))))
            else:
                s = cache.setdefault(nome, campione(nome))
                if o.get("durata"):
                    s = s[: int(float(o["durata"]) * SR)].copy()
                    c = min(len(s), int(0.03 * SR))
                    s[len(s) - c:] *= np.linspace(1, 0, c)
            s = _intona(s, o.get("semitoni", 0))
            s = s / (np.abs(s).max() + 1e-9) * LIV_SUONI.get(nome, 0.25) * o.get("liv", 1.0)
            # il momento più forte cade sull'evento (fotogramma esatto), non l'inizio del file: una pagina che
            # si gira o un palloncino crescono piano (2026-12-01). Il riser, invece, finisce sull'evento per costruzione.
            picco = 0 if nome == "riser" else min(int(np.argmax(np.abs(s))), int(0.6 * SR))
            i = max(0, int(t * SR) - picco)
            # orecchie che regolano (2026-12-01): ogni effetto sta ~9 dB sotto voce + musica di QUEL momento, così
            # non sparisce dove la base è piena e non copre una parola dove è vuota. Guadagno tra 0,35 e 2,2.
            if 0 <= i < n and nome != "riser":
                w = min(len(s), int(0.25 * SR), n - i)
                if w > int(0.03 * SR):
                    e = float(np.sqrt(np.mean(s[:w] ** 2))) + 1e-9
                    letto = float(np.sqrt(np.mean(tot[i:i + w, 0] ** 2)))
                    duck = 1 - 0.5 * float(np.mean(env_v[i:i + w]))
                    obiettivo = letto * 10 ** (-9 / 20)
                    vv = float(np.sqrt(np.mean(v[i:i + w] ** 2)))
                    if vv > 0.03:                                 # mentre parla: mai sopra la voce
                        obiettivo = min(obiettivo, vv * 10 ** (-3 / 20) / duck)
                    if letto > 1e-3:
                        s = s * float(np.clip(obiettivo * o.get("liv", 1.0) / (e * duck), 0.35, 2.2))   # liv resta un ritocco relativo
            posti.append((t, nome, i, len(s)))
            if 0 <= i < n:
                m_ = min(len(s), n - i)
                fx[i:i + m_] += s[:m_]
        fx = fx * (1 - 0.5 * env_v)                        # sotto la voce gli effetti scendono di ~6 dB
        if avvisi is not None:
            avvisi += orecchie(posti, fx, tot[:, 0], v)
        tot += fx[:, None]
    picco = np.abs(tot).max()
    if picco > 0.97:
        tot *= 0.97 / picco
    out.parent.mkdir(parents=True, exist_ok=True)
    scrivi_wav(out, tot)
    return out
