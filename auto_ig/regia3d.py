"""Regia frase per frase dei reel 3D (Antonio, 2026-11-28: "ogni frase deve avere una animazione ad-hoc").

Nel copione ogni cosa della `scena3d` (azioni del cast, oggetti, stacchi di camera) può partire su una parola detta:

    {"parola": "spinose"}            -> parte quando la voce dice "spinose"
    {"parola": "cane", "dopo": 0.2}  -> 0,2 s dopo

`risolvi` mette in ogni nodo `al` = secondi dall'inizio della frase, presi dai tempi VERI delle parole (whisper),
così la scena (blocchi3d.html) non deve indovinare niente. `suoni` trasforma i nodi con `suono` in effetti sonori
nello stesso istante (skill regia-reel §2: un suono per ogni cosa che succede a schermo).
"""
from __future__ import annotations

import re
import unicodedata

PASSO_PALLINE = 0.07      # = oggetti3d.js palline: una pallina parte ogni 0,07 s e vola 0,35 s
VOLO_PALLINE = 0.35


def _norm(w: str) -> str:
    w = unicodedata.normalize("NFD", w.lower())
    return re.sub(r"[^a-z0-9']", "", "".join(c for c in w if unicodedata.category(c) != "Mn"))


def _nodi(x):
    """Tutti i dict dentro x (ricorsivo)."""
    if isinstance(x, dict):
        yield x
        for v in x.values():
            yield from _nodi(v)
    elif isinstance(x, list):
        for v in x:
            yield from _nodi(v)


def _inizi(sentences) -> list[float]:
    return [0.0] + [s.start for s in sentences[1:]]          # come blocchi3d.html: la frase 0 parte da 0


def _scena(riga) -> dict | None:
    sc = (riga.get("scheda") if isinstance(riga, dict) else None) or {}
    for k in ("scena3d", "scena2d"):              # scena2d: la scena 2D illustrata storia2d (2026-12-18), stesse regole
        if isinstance(sc.get(k), dict):
            return sc[k]
    return None


def risolvi(righe: list, sentences: list) -> list[str]:
    """Mette `al` in ogni nodo con `parola` (in place). -> avvisi per le parole che la voce non dice."""
    avvisi = []
    inizi = _inizi(sentences)
    for i, (r, s) in enumerate(zip(righe, sentences)):
        sc = _scena(r)
        if not sc:
            continue
        t0, dur = inizi[i], max(0.6, (inizi[i + 1] if i + 1 < len(inizi) else s.end) - inizi[i])
        parole = [(_norm(w.text), w.start) for w in (s.words or [])]
        for n in _nodi(sc):
            if "parola" not in n:
                continue
            cerca = _norm(str(n["parola"]))
            quale = int(n.get("volta", 1))                    # la seconda volta che la dice: "volta": 2
            # "acqua" trova anche "l'acqua", "dell'acqua", "un'amica" (elisione: whisper le dà attaccate)
            trovate = ([t for w, t in parole if cerca in (w, w.rsplit("'", 1)[-1])]
                       or [t for w, t in parole if cerca and w.rsplit("'", 1)[-1].startswith(cerca)])
            if len(trovate) >= quale:
                n["al"] = round(max(0.0, trovate[quale - 1] - t0 + float(n.get("dopo", 0))), 3)
            else:
                n["al"] = round(dur * 0.5, 3)
                avvisi.append(f"frase {i + 1}: la voce non dice '{n['parola']}', l'animazione parte a metà frase")
    return avvisi


# Suono di scena di default (2026-12-01, studio "suoni veri"): ogni azione di un oggetto o entrata che nel copione
# non ha `suono` prende il suo suono naturale dalla libreria CC0 (auto_ig/sfx). `"suono": false` la lascia muta.
SUONO_FAI = {"salta": "boing", "gira": "whoosh_lungo", "gonfia": "gonfia", "sventola": "tela", "indossa": "stoffa",
             "srotola": "stoffa", "monta": "tela", "timbro": "timbro", "acqua": "acqua", "suola": "swish", "abbaia": "bau",
             "scuoti": "stoffa", "apri": "strappo", "chiudi": "strappo", "aggancia": "strappo", "tira": "strappo",
             "accendi": "tic", "giusta": "ding", "mostra": "carta", "dondola": "tela", "trema": "swish", "sotto": "stoffa",
             "aria": "gonfia", "calpesta": "passi", "vola": "whoosh_lungo", "scivola": "neve",
             "brucia": "fuoco", "tingi": "acqua", "batte": "martelletto", "sbiadisce": "swish", "esplodi": "esplosione", "crolla": "impatto",
             "svela": "risveglio", "palleggia": "rimbalzo", "tiro": "whoosh_lungo"}
SUONO_TIPO_FAI = {("cartellino", "dondola"): "cassa", ("rivista", "trema"): "carta", ("tenda", "trema"): "tela",
                  ("saccoAPelo", "salta"): "stoffa", ("cane", "salta"): "bau",
                  ("sneaker", "scivola"): "passi", ("sneaker", "asola"): "strappo", ("sneaker", "brilla"): "ding",
                  ("sneaker", "vescica"): "pop_morbido", ("calzoni", "allunga"): "stoffa", ("calzoni", "accorcia"): "stoffa",
                  ("pantaloncini", "allunga"): "stoffa", ("pantaloncini", "accorcia"): "stoffa", ("pallone", "salta"): "rimbalzo",
                  ("tiro", "tira"): "raglio", ("tiro", "raglia"): "raglio", ("mulo", "raglia"): "raglio", ("tiro", "strappa"): "stoffa_strappo",
                  ("jeans", "strappa"): "stoffa_strappo", ("jeans", "retro"): "whoosh_lungo", ("assegno", "vola"): "carta",
                  ("lavagna", "scrivi"): "matita", ("lavagna", "cerchia"): "matita",
                  ("stendino", "gocciola"): "acqua", ("stendino", "vapore"): "vento", ("stendino", "asciuga"): "swish",
                  ("telefono", "arriva"): "ding", ("telefono", "vibra"): "tic", ("muffa", "cresce"): "gonfia", ("muffa", "condensa"): "acqua", ("muffa", "spore"): "vento"}   # 2026-12-08: gesso e pennarello
SUONO_ENTRA = {"pop": "pop", "cade": "pop_morbido", "vola": "whoosh_lungo"}
SUONO_TIPO_ENTRA = {("rivista", "cade"): "carta", ("cartellino", "pop"): "cassa"}
SUONO_POSA = {"salta": "boing", "strappa": "strappo"}
# numero e barra che si riempiono: `pozione` (Antonio 2026-12-07: la salita "dà fastidio", vuole il sorso dello
# shieldino di Fortnite; quello è protetto, `pozione` è nostro, sintetizzato in auto_ig/sfx/pozione.py)
SUONO_GRAFICA = {"numero": "pozione", "parola": "timbro", "barra": "pozione", "scelta": "swish"}   # scelta: card A/B della serie (2026-12-16)
   # grafiche3d.js (2026-12-06)
ARRIVO_NUMERO = "ding"                                     # il numero arriva: un colpo secco
LIV_GRAFICA = 2.2                                          # la salita sotto la voce a 0,8 e 1,5 non si sentiva (-17, -15 dB)
LIV_DEFAULT = 0.8                                          # i suoni scritti nel copione restano un filo davanti


def _default(riga_scena: dict) -> list[tuple[dict, str]]:
    """(nodo, suono) per le azioni senza `suono` scritto."""
    out = []
    for o in riga_scena.get("oggetti") or []:
        tipo = o.get("tipo")
        e = o.get("entra")
        if isinstance(e, dict) and "suono" not in e and "al" in e:
            if n := SUONO_TIPO_ENTRA.get((tipo, e.get("come", "pop"))) or SUONO_ENTRA.get(e.get("come", "pop")):
                out.append((e, n))
        for a in o.get("azioni") or []:
            if "suono" not in a and "al" in a and a.get("fai"):
                if n := SUONO_TIPO_FAI.get((tipo, a["fai"])) or SUONO_FAI.get(a["fai"]):
                    out.append((a, n))
    for g in riga_scena.get("grafiche") or []:
        if "suono" not in g and "al" in g and (n := SUONO_GRAFICA.get(g.get("tipo"))):
            out.append((g, n))
    for c in riga_scena.get("cast") or []:
        for a in c.get("azioni") or []:
            if "suono" not in a and "al" in a and (n := SUONO_POSA.get(a.get("posa"))):
                out.append((a, n))
    return out


def suoni(righe: list, sentences: list) -> list[tuple[float, str, dict]]:
    """Effetti sonori dei nodi con `suono` (e `al` già risolto), più il suono naturale delle azioni senza `suono`
    (SUONO_FAI…). Le palline: un 'pop' per ognuna che si attacca. Un default non si mette a meno di 0,12 s da un
    altro suono (niente doppioni)."""
    ev = []
    inizi = _inizi(sentences)
    for i, r in enumerate(righe[: len(sentences)]):
        sc = _scena(r)
        if not sc:
            continue
        for n in _nodi(sc):
            if not n.get("suono") or "al" not in n:
                continue
            t = inizi[i] + float(n["al"])
            o = {k: n[k] for k in ("liv", "semitoni") if k in n}
            if n.get("tipo") == "palline":
                passo = float(n.get("passo", PASSO_PALLINE))
                for j in range(int(n.get("n", 14))):
                    ev.append((round(t + j * passo + VOLO_PALLINE, 3), n["suono"], {"liv": 0.55, "semitoni": (j * 3) % 7}))
            else:
                ev.append((round(t, 3), n["suono"], o))
        for g in sc.get("grafiche") or []:
            if g.get("tipo") == "scelta" and g.get("vinta") is not None and g.get("suono") is not False:
                ev.append((round(inizi[i] + float(g.get("al", 0)) + float(g["vinta"]), 3), "conferma", {"liv": LIV_DEFAULT}))
            if g.get("tipo") == "numero" and "al" in g and g.get("suono") is not False:
                t = round(inizi[i] + float(g["al"]) + float(g.get("durata", 1.4)), 3)
                if all(abs(t - x[0]) >= 0.15 for x in ev):          # se c'è già un colpo lì, l'arrivo tace
                    ev.append((t, ARRIVO_NUMERO, {"liv": LIV_DEFAULT}))
        for nodo, nome in _default(sc):
            t = round(inizi[i] + float(nodo["al"]), 3)
            if all(abs(t - x[0]) >= 0.12 for x in ev):
                ev.append((t, nome, {"liv": LIV_GRAFICA if nome in SUONO_GRAFICA.values() and nodo.get("tipo") in SUONO_GRAFICA else LIV_DEFAULT}))
    return sorted(ev, key=lambda e: e[0])
