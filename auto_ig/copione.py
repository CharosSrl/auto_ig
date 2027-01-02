"""Copione in JSON (Antonio, 2026-11-21: "focus assoluto sullo scripting con dei file json ad-hoc").

    richieste/<cartella>/copione.json   # le parole del reel + il ragionamento (fatti, strutture, ganci)
    richieste/<cartella>/richiesta.yaml # grafica, voce, colori, audio (come prima)

Le regole stanno in scrittura/ (LEGGIMI.md, regole/, regole.json, copione.schema.json): vanno lette PRIMA di
scrivere. Qui le si controlla a macchina; `richieste crea` fonde il JSON nella richiesta e si ferma sugli errori.

    python -m auto_ig.copione controlla richieste/<cartella>   # errori e avvisi, senza render
    python -m auto_ig.copione nuovo richieste/<cartella>       # copione.json vuoto dal modello
    python -m auto_ig.copione da-yaml richieste/<cartella>     # stampa il copione di una richiesta vecchia in JSON
"""
from __future__ import annotations

import argparse
import copy
import json
import re
import statistics
import sys
from pathlib import Path

from .config import ROOT

SCRITTURA = ROOT / "scrittura"
NOME = "copione.json"



# ritmo e riempimento dei reel 3D (scrittura/regole/16-ritmo-e-riempimento.md, Antonio 2026-12-06)
GRAFICHE_3D = ("numero", "parola", "barra", "scelta")                     # = preset/blocchi/grafiche3d.js TIPI_GRAFICA
PIANI_STRETTI = ("primoPiano", "mezzoBusto", "dettaglio", "quinta", "dalBasso")
QUOTA_STRETTI = 0.5
MAX_STACCHI = 3                                                 # inquadrature per frase: oltre, cambi troppo rapidi

def regole() -> dict:
    return json.loads((SCRITTURA / "regole.json").read_text())


def carica(cartella: Path) -> dict:
    return json.loads((Path(cartella) / NOME).read_text())


def parole(t: str) -> list[str]:
    return re.findall(r"[0-9a-zà-öø-ÿ']+", str(t or "").lower())


def stima_secondi(c: dict, r: dict | None = None) -> float:
    """Durata stimata (voce Charon 1.0, Antonio 2026-11-25): parole / velocità + pause + coda. Il build misura quella vera."""
    s = (r or regole())["secondi"]
    testi = [b.get("voce", "") for b in c.get("battute") or []] + [c.get("cta", "")]
    n = sum(len(str(t).split()) for t in testi)
    # tono tesa (2026-12-04): sospiro prima delle parole e lettura più lenta, circa 1,5 s in più per battuta
    tese = sum(1 for b in c.get("battute") or [] if b.get("tono") == "tesa")
    return n / s["parole_al_secondo"] + s["pausa"] * (len(testi) - 1) + s["coda"] + s.get("tesa_extra", 0) * tese


# --- controllo dello schema (a mano: niente dipendenze) ------------------------------------------
def _schema(c: dict, r: dict) -> list[str]:
    errs = []
    richiesti = {"idea": str, "formato": str, "fatti": list, "strutture_valutate": list, "ganci_valutati": list,
                 "parola_forte": dict, "battute": list, "cta": str, "caption": str, "autocontrollo": dict}
    for k, tipo in richiesti.items():
        if k not in c:
            errs.append(f"manca '{k}' (scrittura/copione.schema.json)")
        elif not isinstance(c[k], tipo):
            errs.append(f"'{k}' deve essere {tipo.__name__}")
    if c.get("formato") not in (None, "curiosita", "quiz", "storia", "serie", "vs", "appuntamento"):
        errs.append("formato: curiosita | quiz | storia | serie | vs | appuntamento")
    if c.get("formato") == "serie" and c.get("serie") is None:
        errs.append("formato serie: manca 'serie' {titolo, parte, scelte: {A, B}} (Antonio 2026-12-15)")
    for i, b in enumerate(c.get("battute") or [], 1):
        if not isinstance(b, dict) or not str(b.get("voce") or "").strip():
            errs.append(f"battuta {i}: serve 'voce'")
        elif b.get("ruolo") not in r["ruoli"]:
            errs.append(f"battuta {i}: ruolo '{b.get('ruolo')}' non valido ({' | '.join(r['ruoli'])})")
    s = c.get("serie")
    if s is not None:
        sc = s.get("scelte") if isinstance(s, dict) else None
        if not (isinstance(s, dict) and str(s.get("titolo") or "").strip() and isinstance(s.get("parte"), int)
                and isinstance(sc, dict) and str(sc.get("A") or "").strip() and str(sc.get("B") or "").strip()):
            errs.append("serie: {titolo, parte (numero), scelte: {A, B}} (serie a puntate col voto, Antonio 2026-12-15)")
        elif s.get("parte", 1) > 1 and not str(s.get("votato") or "").strip():
            errs.append("serie: dalla parte 2 serve 'votato' (A o B, quello che ha vinto nei commenti della parte prima)")
    return errs


def _serie(c: dict) -> bool:
    """Serie a puntate (Antonio, 2026-12-15, dallo studio di @paralisisaldormir): ogni parte si ferma sul momento più
    alto con due scelte A/B da votare nei commenti, la parte dopo segue il voto."""
    s = c.get("serie")
    return isinstance(s, dict) and isinstance(s.get("scelte"), dict)


def controlla_vs(c: dict) -> list[str]:
    """Errori del formato "vs" (Antonio, 2026-12-31: "questo format funziona… lo devi scolpire nella roccia").
    La scaletta sta in formati.yaml → vs; qui le parti che non si toccano."""
    v = c.get("vs")
    if not (isinstance(v, dict) and all(str(v.get(k) or "").strip() for k in ("a", "b"))
            and v.get("vince") in (v.get("a"), v.get("b")) and v["a"] != v["b"]):
        return ["formato vs: serve 'vs' {a, b, vince}: le due fazioni con la parola detta dalla voce (es. ricchi, poveri) "
                "e quella che vince, uguale ad a o b (BIGINO, 'Il formato vs')"]
    def detta(w, t):
        return re.search(rf"(?<![\w']){re.escape(str(w).lower())}(?![\w'])", t.lower())
    errs, bt = [], c["battute"]
    g, corpo, fine = bt[0]["voce"], " ".join(b["voce"] for b in bt[1:-1]), bt[-1]["voce"].strip()
    for k in (v["a"], v["b"]):
        if not detta(k, g):
            errs.append(f"formato vs: il gancio non nomina '{k}'. Il verdetto dice tutte e due le fazioni")
        if not detta(k, corpo):
            errs.append(f"formato vs: '{k}' non viene mai preso in giro nel corpo. Le prendono tutte e due, anche chi vince")
    if g.strip().endswith("?"):
        errs.append("formato vs: il gancio è un verdetto secco che prende posizione, mai una domanda")
    if not re.match(r"invialo a\w*\b", fine.lower()):
        errs.append("formato vs: l'ultima battuta comincia con 'Invialo a…' (solo qui è ammesso)")
    # niente clip dell'app (Antonio, 2027-01-02: "rimuovi per sempre la cta nei video vs"): l'app sta solo nel commento
    if any("cintre" in b["voce"].lower() or "sponsorizzat" in b["voce"].lower() for b in bt) or any(
            n.get("quadro") == "sponsor" for b in bt for n in _nodi(b.get("scheda") or {})):
        errs.append("formato vs: niente pubblicità dell'app nel video, né voce né quadro 'sponsor': l'app sta solo nel commento da fissare")
    if "cintre" not in str(c.get("commento") or "").lower():
        errs.append("formato vs: manca 'commento', la frase da fissare che nomina l'app Cintre")
    return errs


def controlla_appuntamento(c: dict) -> list[str]:
    """Errori del formato "appuntamento" (Antonio, 2026-12-31: primo appuntamento su Tinder con Leo, il posto assurdo,
    lei che non sa cosa mettersi, l'app, la scena assurda finale). Scaletta in formati.yaml → appuntamento."""
    a, bt = c.get("appuntamento"), c["battute"]
    errs = []
    if not (isinstance(a, dict) and str(a.get("posto") or "").strip() and str(a.get("finale") or "").strip()):
        errs.append("formato appuntamento: serve 'appuntamento' {posto, finale}: il posto assurdo che propone lui e la cosa "
                    "assurda che fanno alla fine")
    g = bt[0]["voce"].lower()
    if "tinder" not in " ".join(g.split()[:5]):  # "Sei arrapata su Tinder…" (Antonio, 2026-12-31) o "Primo appuntamento su Tinder…"
        errs.append("formato appuntamento: il gancio nomina Tinder nelle prime 5 parole (la situazione subito)")
    n = sum("l'app cintre" in b["voce"].lower() for b in bt)
    if n != 1:
        errs.append(f"formato appuntamento: \"l'app Cintre\" si dice una volta sola, nella scena dell'app (ora {n})")
    elif "l'app cintre" in " ".join(b["voce"] for b in bt[:len(bt) // 2]).lower():
        errs.append("formato appuntamento: l'app arriva nella seconda metà, dopo gli outfit sbagliati, se no sembra pubblicità")
    usati = {str(n.get("quadro")) for b in bt for n in _nodi(b.get("scheda") or {}) if n.get("tipo") == "quadro"}
    for q, cosa in (("occhi", "lei con gli occhi lucidi e il telefono"), ("foto", "le foto di Leo che lei scorre"),
                    ("app", "l'app vera")):
        if q not in usati:
            errs.append(f"formato appuntamento: manca il quadro '{q}' ({cosa})")
    if "cintre" not in str(c.get("commento") or "").lower():
        errs.append("formato appuntamento: manca 'commento', la frase da fissare che nomina l'app Cintre")
    return errs


def _nodi(x):
    """Tutti i dict dentro x (ricorsivo): la regia 3D è annidata (cast, oggetti, camere, azioni)."""
    if isinstance(x, dict):
        yield x
        for v in x.values():
            yield from _nodi(v)
    elif isinstance(x, list):
        for v in x:
            yield from _nodi(v)


# Scene curate (Antonio, 2026-12-08, short di Einstein: "ci sono molte sequenze, ma sono tutte sequenze chiare, posti
# curati al dettaglio, animazioni, scritte sulla lavagna, reaction"): regola 18-scene-curate.
SCRIVE = {"scrivi", "cerchia"}
ESTRANEO = re.compile(r"\b(ha vinto|hanno vinto|avete votato|avete scelto|parte \d+|puntata|come vi (dicevo|avevo detto)|vi ricordate|riprendiamo)\b", re.I)
GANCI_CHECKLIST = 10
FRASE_INTRO = "il finale non te lo aspetterai"
REAZIONI = {"lacrime", "risata", "schifata", "sorpresa", "seria", "arrabbiata", "triste"}


def scene_curate(bt: list) -> list[str]:
    """Avvisi della regola 18: ogni battuta 3D porta almeno una cosa curata (scritta che si scrive, grafica, reazione
    in primo piano o un posto nuovo); nel reel almeno una scritta che si scrive, un dettaglio cerchiato, una reazione
    corale, e l'ultima battuta torna nel posto del gancio (loop)."""
    av, s3 = [], [(b.get("scheda") or {}).get("scena3d") for b in bt]
    if not any(isinstance(x, dict) for x in s3):
        return av
    def azioni(x):
        return [a for o in (x.get("oggetti") or []) if isinstance(o, dict) for a in (o.get("azioni") or []) if isinstance(a, dict)]
    def reazioni(x):
        cams = {c.get("chi") for c in (x.get("camere") or []) + ([x["camera"]] if isinstance(x.get("camera"), dict) else [])
                if isinstance(c, dict) and c.get("tipo") in ("primoPiano", "mezzoBusto", "quinta", "dalBasso")}
        return {p.get("chi") for p in (x.get("cast") or []) if isinstance(p, dict) and p.get("chi") in cams
                and ({p.get("espr")} | {a.get("espr") for a in (p.get("azioni") or []) if isinstance(a, dict)}) & REAZIONI}
    scritte = cerchi = corali = 0
    prima = None
    for i, x in enumerate(s3, 1):
        if not isinstance(x, dict):
            continue
        fa = {a.get("fai") for a in azioni(x)}
        scritte += bool(fa & SCRIVE); cerchi += "cerchia" in fa
        r = reazioni(x); corali += len(r) >= 2
        nuovo = x.get("set") != prima or x.get("angolo")
        if not (fa & SCRIVE or x.get("grafiche") or r or nuovo):
            av.append(f"scena povera, battuta {i}: stesso posto della battuta prima e niente di nuovo da guardare. "
                      "Metti una scritta che si scrive (lavagna, post-it, foglio, telefono), una reazione in primo "
                      "piano o cambia posto (18-scene-curate, Antonio 2026-12-08)")
        prima = x.get("set")
    if not scritte:
        av.append("scena povera: nessuna scritta che si scrive sulla parola (oggetto `lavagna`, fai: scrivi): nello short "
                  "di Einstein la lavagna si riempie mentre lui parla (18-scene-curate)")
    if not cerchi:
        av.append("scena povera: nessun dettaglio cerchiato (lavagna, fai: cerchia) sul punto in cui sta la storia "
                  "(18-scene-curate)")
    if not corali:
        av.append("scena povera: nessuna reazione corale (almeno 2 persone in primo piano con un'espressione forte, "
                  "es. lacrime, seria, schifata) (18-scene-curate)")
    xs = [x for x in s3 if isinstance(x, dict)]
    if len(xs) > 1 and xs[-1].get("set") != xs[0].get("set"):
        av.append("l'ultima battuta non torna nel posto del gancio: chiudi dove hai aperto, così il video riparte in "
                  "loop (18-scene-curate)")
    return av


def controlla(c: dict, cta_fissa: bool = True) -> tuple[list[str], list[str]]:
    """(errori, avvisi). Errori = il copione va riscritto (il build si ferma). Avvisi = da valutare e dire ad Antonio.
    cta_fissa=False: video già fatto (CTA fissa 2026-11-22, campo scalpore 2026-11-24): le regole nuove sono solo avvisi."""
    r = regole()
    # soglie diverse per formato (2026-12-16, Antonio sulla serie: "la puoi fare più lunga… puoi andare più tranquillo")
    for k, v in ((r.get("per_formato") or {}).get(c.get("formato")) or {}).items():
        r[k] = {**r[k], **v} if isinstance(v, dict) and isinstance(r.get(k), dict) else v
    if c.get("durata") == "lunga":   # Antonio 2026-12-19: "può durare anche di più" (fino a 45 s)
        for k, v in (r.get("lunga") or {}).items():
            r[k] = {**r[k], **v} if isinstance(v, dict) and isinstance(r.get(k), dict) else v
    errs = _schema(c, r)
    if errs:
        return errs, []
    av = []
    vs = c["formato"] == "vs"
    if vs and c["battute"]:
        errs += controlla_vs(c)
    if c["formato"] == "appuntamento" and c["battute"]:
        errs += controlla_appuntamento(c)
    # scalpore (10-scalpore, Antonio 2026-11-24): "senza scalpore la gente non si ferma a vedere i video"
    if not str(c.get("scalpore") or "").strip():
        (errs if cta_fissa else av).append("manca 'scalpore': in una frase, perché il gancio divide o sciocca (10-scalpore)")
    P = r["parole"]
    bt = c["battute"]
    ruoli = [b["ruolo"] for b in bt]
    # struttura a domanda aperta (01-struttura)
    if not r["battute"]["min"] <= len(bt) <= r["battute"]["max"]:
        errs.append(f"{len(bt)} battute: ne servono da {r['battute']['min']} a {r['battute']['max']} (05-ritmo)")
    if ruoli[0] != "gancio":
        errs.append("la prima battuta deve avere ruolo 'gancio' (01-struttura)")
    if ruoli[-1] != "risposta":
        errs.append("l'ultima battuta deve essere la 'risposta': la gente se ne va appena ce l'ha (01-struttura)")
    if ruoli.count("risposta") > 1:
        errs.append("una sola 'risposta', per ultima: le altre battute aumentano la voglia di sapere (01-struttura)")
    pos = [i for i, x in enumerate(ruoli) if x == "rehook"]
    if not pos:
        errs.append("manca il 'rehook' a metà video (01-struttura)")
    elif pos[0] in (0, len(bt) - 1):
        errs.append("il rehook va a metà, non in testa né in coda (01-struttura)")
    if c["formato"] == "quiz" and "conto" not in ruoli:
        av.append("quiz senza 'conto' (Tre. Due. Uno.) prima della risposta")
    # gancio (02-gancio)
    g = bt[0]
    if len(g["voce"].split()) > P["gancio_max"]:
        errs.append(f"gancio di {len(g['voce'].split())} parole (max {P['gancio_max']}): si deve dire in 3 s (02-gancio)")
    # Antonio, 2027-01-02: "nell'intro dici 'il finale non te lo aspetterai'… mettila in tutti i formati" (i video già fatti: solo avviso)
    if FRASE_INTRO not in " ".join(re.findall(r"[\w']+", g["voce"].lower())):
        (errs if cta_fissa else av).append(f"nel gancio manca la frase fissa '{FRASE_INTRO}' (02-gancio, Antonio 2027-01-02)")
    # attenzione (09-attenzione, studio 2026-11-22): prima parola = contenuto; scena concreta (numero, nome, anno)
    inizio = re.sub(r"^[\W_]+", "", g["voce"].lower())
    for a in r.get("aperture_vietate", []):
        if re.match(rf"{re.escape(a)}(?![\w'])", inizio):
            errs.append(f"il gancio apre con '{a}': troppo vago, la prima parola deve essere già contenuto (09-attenzione)")
    # Antonio, 2026-11-23: la voce parte al fotogramma 0, quindi le prime 2-3 parole sono già il colpo
    if re.match(r"(nel|nell'|negli|il|lo|la|era il|anno)?\s*\d{3,4}\b", inizio):
        av.append("il gancio apre con un anno: la voce parte al fotogramma 0 e le prime parole devono già essere il "
                  "colpo (soggetto + fatto strano); l'anno va dopo o a schermo (02-gancio, Antonio 2026-11-23)")
    concrete = set(r.get("oggetti_concreti", [])) | set(r.get("numeri_in_lettere", []))
    nome_proprio = re.search(r"(?<![.?!:])\s[A-ZÀ-Ý][\w'’-]+", g["voce"])   # maiuscola non a inizio frase
    if c["formato"] != "vs" and not (re.search(r"\d", g["voce"]) or nome_proprio or any(w in concrete or w.endswith("mila")
                                                                for w in parole(g["voce"]))):
        av.append("gancio senza appiglio concreto (numero, anno, nome, marchio, luogo, capo da indossare): concreto "
                  "sulla scena, muto sull'esito (09-attenzione)")
    scelti = [x for x in c["ganci_valutati"] if x.get("scelto")]
    if len(c["ganci_valutati"]) < r["ganci_valutati_min"]:
        errs.append(f"ganci_valutati: almeno {r['ganci_valutati_min']}, con il perché (02-gancio)")
    if len(scelti) != 1:
        errs.append("ganci_valutati: esattamente uno con scelto: true")
    elif scelti[0].get("testo", "").strip() != g["voce"].strip():
        av.append("il gancio scelto in ganci_valutati non è uguale alla voce della prima battuta")
    if any(not str(x.get("perche") or "").strip() for x in c["ganci_valutati"]):
        errs.append("ganci_valutati: ogni gancio ha il suo 'perche'")
    # Antonio, 2026-12-18 (flop della parte 2 aperta con "Ha vinto la B:"): il gancio lo deve capire un estraneo,
    # e si sceglie tra 10 (studi/2026-12-18-perche-ci-si-ferma.md, checklist in 14-gancio-ansia)
    if ESTRANEO.search(g["voce"][:40]):
        av.append("gancio che un estraneo non capisce (\"ha vinto\", \"parte 2\", \"come vi dicevo\"…): Instagram lo mostra "
                  "soprattutto a chi non segue la pagina, apri sulla botta nuova che si capisce da sola (14-gancio-ansia)")
    if len(c["ganci_valutati"]) < GANCI_CHECKLIST:
        av.append(f"solo {len(c['ganci_valutati'])} ganci valutati: scrivine {GANCI_CHECKLIST} e tieni quello che passa la "
                  "checklist (riguarda te, lo capisce un estraneo, buco piccolo, fotogramma 0 muto) (14-gancio-ansia)")
    st = c["strutture_valutate"]
    if len(st) != r["strutture_valutate"] or sum(bool(x.get("scelta")) for x in st) != 1:
        errs.append(f"strutture_valutate: esattamente {r['strutture_valutate']}, una con scelta: true (01-struttura)")
    pf = c["parola_forte"]
    if not str(pf.get("perche") or "").strip():
        errs.append("parola_forte: scrivi il perché (c'è perché è il cuore vero / non c'è perché…)")
    if pf.get("parola"):
        w = str(pf["parola"]).lower()
        if w not in g["voce"].lower():
            errs.append(f"parola forte '{pf['parola']}' non detta nel gancio (02-gancio)")
        scritto = " ".join(str(x) for x in (g.get("schermo"), (g.get("scheda") or {}).get("titolo"),
                                             (g.get("scheda") or {}).get("timbro")) if x).lower()
        if w not in scritto:
            errs.append(f"parola forte '{pf['parola']}' non scritta a schermo nel gancio ('schermo')")
    from . import censura
    scossa = set(r.get("scalpore_parole", []))
    # nel vs la scossa è il verdetto e il "tu" è la fazione di chi guarda: i due avvisi non servono
    if not vs and not (censura.compila().search(g["voce"]) or any(w in scossa for w in parole(g["voce"]))
            or re.search(r"\d+\s*(%|mila|milioni|euro|€)", g["voce"])):
        av.append("gancio senza scossa: niente parolaccia, accusa, assurdo o numero choc nelle prime parole. "
                  "Senza scalpore la gente non si ferma (10-scalpore, Antonio 2026-11-24)")
    tu = set(r.get("attacco_parole", []))
    # filone `famosi` (Antonio 2026-12-10, A/B con `errore-tu`): il protagonista è la star, il "tu" non serve
    if tu and c.get("filone") != "famosi" and not vs and not any(w in tu for w in parole(g["voce"])):
        av.append("gancio non parla a chi guarda: serve la seconda persona su una sua abitudine ('Cosa cazzo succede "
                  "se metti…', 'Perché cazzo fai ancora…') (11-attacco-a-te, Antonio 2026-11-25)")
    # gancio che non spoilera (14-gancio-ansia; Antonio 2026-12-03: "un hook che non ti riassume tutto all'inizio…
    # deve mettere ansia, curiosità"): scena senza perché, segreto taciuto fino alla risposta, detto d'un fiato
    GA = r.get("gancio_ansia")
    if GA:
        gl = g["voce"].lower()
        spiega = [w for w in GA["spiega"] if re.search(rf"(?<![\w']){re.escape(w)}(?![\w'])", gl)]
        if spiega:
            av.append(f"il gancio spiega ('{spiega[0]}'): mostra la scena e taci il perché fino alla risposta "
                      "(14-gancio-ansia)")
        if re.search(r"[.?!…]\s+\S", g["voce"].strip()):
            av.append("il gancio ha un punto o una domanda a metà: dillo d'un fiato, una frase legata da virgole e 'e' "
                      "(nei virali nessuna pausa nei primi 3 s; 14-gancio-ansia)")
        if g.get("tono") not in GA["toni_gancio"]:
            errs.append(f"tono del gancio '{g.get('tono') or 'mancante'}': il gancio è "
                        f"{' | '.join(GA['toni_gancio'])} ([angry]; Antonio 2026-12-04, 03-lingua)")
        seg = c.get("segreto")
        if not isinstance(seg, dict) or not str(seg.get("cosa") or "").strip() or not seg.get("parole"):
            (errs if cta_fissa else av).append(
                "manca 'segreto': {cosa: quello che il gancio tace, parole: [le parole che lo svelano]}; "
                "non si dicono prima della risposta (14-gancio-ansia)")
        else:
            # Antonio, 2026-12-04 sul reel ASOS: "ma chi è asos poi?" / "tu sei asos?": il segreto deve essere noto a
            # un ragazzo italiano, e chi guarda è una persona nella scena, mai l'azienda (14-gancio-ansia, 8-9)
            if not str(seg.get("chi_lo_conosce") or "").strip():
                errs.append("manca 'segreto.chi_lo_conosce': dove l'ha già visto un ragazzo italiano di 16 anni. "
                            "Se non lo conosce, la svolta vale zero (14-gancio-ansia, regola 8)")
            for i, b in enumerate(bt, 1):
                for w in seg["parole"]:
                    w = str(w).lower().strip()
                    if w and re.search(rf"(?<![\w'])(tu\s+)?sei\s+(\w+\s+){{0,2}}{re.escape(w)}", b["voce"].lower()):
                        errs.append(f"battuta {i}: 'sei … {w}': chi guarda diventa l'azienda. Il 'tu' è una persona "
                                    "nella scena, mai il marchio (14-gancio-ansia, regola 9)")
            for i, b in enumerate(bt[:-1], 1):
                bl = b["voce"].lower()
                for w in seg["parole"]:
                    w = str(w).lower().strip()
                    if w and re.search(rf"(?<![\w']){re.escape(w)}", bl):
                        errs.append(f"battuta {i}: '{w}' svela il segreto prima della risposta: la gente se ne va "
                                    "appena ce l'ha (14-gancio-ansia)")
    # lingua (03-lingua)
    vietate = [re.compile(rf"(?<![\w']){re.escape(v)}(?![\w'])", re.I) for v in r["vietate"]]
    sempre = [re.compile(rf"(?<![\w']){v}(?![\w'])", re.I) for v in r.get("vietate_sempre", [])]
    vuote = set(r["parole_vuote_ripetizione"])
    testi = [(f"battuta {i}", b["voce"]) for i, b in enumerate(bt, 1)] + \
            [(f"schermo {i}", b.get("schermo") or "") for i, b in enumerate(bt, 1)] + [("cta", c["cta"])]
    for dove, t in testi:
        for rx in vietate:
            if m := rx.search(t):
                errs.append(f"{dove}: '{m.group(0)}' è vietato (03-lingua: niente tono da prof o da marketing)")
        for rx in sempre:
            if m := rx.search(t):
                errs.append(f"{dove}: '{m.group(0)}' è vietato SEMPRE: bestemmie e insulti a gruppi o al corpo "
                            "(10-scalpore, linee rosse)")
    # facilissimo (Antonio, 2026-11-24): niente date né percentuali né numeri grandi nella voce, parole da bambino
    for i, b in enumerate(bt, 1):
        if m := re.search(r"\d{2,}|\d+\s*%|per\s?cento|anni\s*'?\s*(venti|trenta|quaranta|cinquanta|sessanta|settanta|ottanta|novanta)",
                          b["voce"], re.I):
            (errs if cta_fissa else av).append(
                f"battuta {i}: '{m.group(0)}' nella voce. Il pubblico è brainrot: niente date, percentuali o numeri "
                "grandi. Si dice 'prima / dopo / tanto tempo fa', 'un botto / un casino / quasi tutte'; il numero vero "
                "va solo a schermo (10-scalpore, Antonio 2026-11-24)")
        difficili = [w for w in parole(b["voce"]) if len(w) >= 12 and not w[0].isdigit()]
        if difficili:
            av.append(f"battuta {i}: parole lunghe ({', '.join(difficili)}): le capirebbe un bambino? (10-scalpore)")
    # regia frase per frase (Antonio, 2026-11-28: "ogni frase deve avere una animazione ad-hoc", nuovo standard 3D):
    # ogni battuta 3D ha almeno un'azione, un oggetto o uno stacco che parte su una parola detta (12-regia)
    if any(isinstance((b.get("scheda") or {}).get("scena3d"), dict) for b in bt):
        for i, b in enumerate(bt, 1):
            s3 = (b.get("scheda") or {}).get("scena3d")
            if not isinstance(s3, dict) or not any("parola" in n for n in _nodi(s3)):
                (errs if cta_fissa else av).append(
                    f"battuta {i}: nessuna animazione sulle parole. Nel 3D ogni frase ha la sua azione, oggetto o stacco "
                    "che parte su una parola detta ({\"parola\": \"...\"}) (12-regia, Antonio 2026-11-28)")
    # ritmo e riempimento (Antonio, 2026-12-06: "le persone non rimangono… le grafiche erano tutte statiche… ci vuole
    # qualcosa di più dinamico, i numeroni che crescono… se ci sono poche cose sullo schermo, un primo piano")
    s3s = [(b.get("scheda") or {}).get("scena3d") for b in bt]
    s3s = [x for x in s3s if isinstance(x, dict)]
    if s3s:
        grafiche = [gr for x in s3s for gr in (x.get("grafiche") or []) if isinstance(gr, dict)]
        for gr in grafiche:
            if gr.get("tipo") not in GRAFICHE_3D:
                errs.append(f"grafica '{gr.get('tipo')}' sconosciuta ({' | '.join(GRAFICHE_3D)}) (12-regia)")
        # Antonio, 2026-12-15: "rimuoviamo tutte le cose a schermo, le scritte che escono… per sempre"; poi, 2026-12-16,
        # sulle card A/B della serie: "non è qualcosa di superfluo ma funzionale, usiamole le vignette ma solo quando
        # sono funzionali al video". La card `scelta` (il voto) va sempre bene; le altre solo con il campo `funzione`
        # che dice perché senza quella grafica il video non si capisce. Il resto delle scritte sta dentro la scena.
        superflue = [gr for gr in grafiche if gr.get("tipo") != "scelta" and len(str(gr.get("funzione") or "").split()) < 5]
        if superflue:
            errs.append("grafica sopra il video senza 'funzione': dal 2026-12-15 le vignette a schermo si usano solo se "
                        "servono a capire il video (la card 'scelta' del voto A/B sì); scrivi nel campo 'funzione' perché "
                        "serve, oppure metti la scritta dentro il mondo 3D (lavagna, telefono, cartello) (16-ritmo)")
        camere = [c for x in s3s for c in ((x.get("camere") or []) or ([x["camera"]] if isinstance(x.get("camera"), dict) else []))
                  if isinstance(c, dict)]
        stretti = [c for c in camere if c.get("tipo") in PIANI_STRETTI]
        if camere and len(stretti) / len(camere) < QUOTA_STRETTI:
            av.append(f"solo {len(stretti)} piani stretti su {len(camere)} stacchi: almeno il {QUOTA_STRETTI:.0%} "
                      f"dev'essere {' / '.join(PIANI_STRETTI)}, se no si vedono omini piccoli in stanze vuote "
                      "(16-ritmo, Antonio 2026-12-06)")
        # il prodotto sempre in scena (Antonio, 2026-12-06: "si parla di Converse… il prodotto deve essere sempre
        # presente, sempre in massima qualità, con un render perfetto"): l'oggetto con `protagonista: true`
        prot = next((o for x in s3s for o in (x.get("oggetti") or []) if isinstance(o, dict) and o.get("protagonista")), None)
        if not prot:
            av.append("nessun oggetto con \"protagonista\": true: il prodotto di cui parla la storia (modellato dettagliato) "
                      "va in scena in ogni battuta e si segna così (17-prodotto, Antonio 2026-12-06)")
        else:
            tipo = prot.get("tipo")
            for i, b in enumerate(bt, 1):
                x = (b.get("scheda") or {}).get("scena3d")
                if isinstance(x, dict) and not any(isinstance(o, dict) and o.get("tipo") == tipo for o in (x.get("oggetti") or [])):
                    av.append(f"battuta {i}: il prodotto ({tipo}) non è in scena: mettilo sempre, in mano, a terra, "
                              "su un bancone o in dettaglio (17-prodotto)")
            for i in (1, len(bt)):
                x = (bt[i - 1].get("scheda") or {}).get("scena3d") or {}
                ids = {o.get("id") or o.get("tipo") for o in (x.get("oggetti") or []) if isinstance(o, dict) and o.get("tipo") == tipo}
                cams = (x.get("camere") or []) + ([x["camera"]] if isinstance(x.get("camera"), dict) else [])
                if not any(isinstance(c, dict) and c.get("chi") in ids and c.get("tipo") == "dettaglio" for c in cams):
                    av.append(f"battuta {i}: manca il dettaglio sul prodotto ({tipo}): gancio e risposta lo mostrano da "
                              "vicino (17-prodotto)")
        for i, b in enumerate(bt, 1):
            x = (b.get("scheda") or {}).get("scena3d")
            n = len([c for c in ((x or {}).get("camere") or []) if isinstance(c, dict)]) if isinstance(x, dict) else 0
            if n > MAX_STACCHI:
                av.append(f"battuta {i}: {n} inquadrature, troppe: al massimo {MAX_STACCHI} per frase, ognuna almeno 1,5 s. "
                          "Troppi cambi rapidissimi confondono (16-ritmo, Antonio 2026-12-06: \"deve essere più chiaro\")")
        for x in s3s:
            cs = [c for c in (x.get("camere") or []) if isinstance(c, dict)]
            for c1, c2 in zip(cs, cs[1:]):
                if c1.get("tipo") == c2.get("tipo") and c1.get("chi") == c2.get("chi"):
                    av.append(f"due stacchi uguali di fila ({c1.get('tipo')} su {c1.get('chi')}): uno stacco cambia "
                              "taglio o soggetto, se no non si vede (16-ritmo)")
        av += scene_curate(bt)
    # toni della voce (Antonio, 2026-11-28): con gemini-charon ogni battuta si recita nel suo tono
    toni = set(r.get("toni", []))
    for i, b in enumerate(bt, 1):
        if b.get("ritmo") is not None:
            continue
        if not b.get("tono"):
            av.append(f"battuta {i}: manca 'tono' ({' | '.join(sorted(toni))}): la voce la legge piatta (03-lingua)")
        elif toni and b["tono"] not in toni:
            errs.append(f"battuta {i}: tono '{b['tono']}' non valido ({' | '.join(sorted(toni))}) (03-lingua)")
        elif i > 1 and r.get("toni_corpo"):
            # Antonio, 2026-12-04: [annoyed] e [sarcastic] per il corpo, [excited] solo per la chiusura
            ok = r["toni_chiusura"] if i == len(bt) else r["toni_corpo"]
            if b["tono"] not in ok:
                errs.append(f"battuta {i}: tono '{b['tono']}' qui non va ({' | '.join(ok)}): [angry] solo nel gancio, "
                            "[excited] solo in chiusura (Antonio 2026-12-04, 03-lingua)")
    for i, b in enumerate(bt, 1):
        n = len(b["voce"].split())
        if b["ruolo"] not in ("rehook", "conto") and not P["battuta_min"] <= n <= P["battuta_max"]:
            av.append(f"battuta {i}: {n} parole (frasi intere da {P['battuta_min']} a {P['battuta_max']}, 03-lingua)")
        ripetute = sorted({w for w in parole(b["voce"]) if len(w) > 3 and w not in vuote
                           and parole(b["voce"]).count(w) > 1})
        if ripetute:
            av.append(f"battuta {i}: parola ripetuta ({', '.join(ripetute)}) (03-lingua)")
        if len(str(b.get("schermo") or "").split()) > P["schermo_max"]:
            errs.append(f"battuta {i}: 'schermo' oltre {P['schermo_max']} parole (05-ritmo)")
    # Antonio, 2026-12-08: "il comment seeking deve venire dall'argomento divisivo del video, non chiedere
    # esplicitamente sì o no" (prima, dal 2026-12-03, la risposta chiudeva con "Tu lo usi? Sì o no?"). L'ultima frase è
    # una morale vera che divide: niente domanda finale, niente richiesta di commenti (06-cta-e-caption).
    if bt:
        ultima = bt[-1].get("voce", "").strip()
        low = ultima.lower()
        vietate = [w for w in r.get("chiusura_vietata") or []
                   if re.search(rf"(?<![\w']){re.escape(w)}(?![\w'])", low)]
        if _serie(c):
            pass                    # serie a puntate: la parte chiude sul bivio A/B da votare (Antonio 2026-12-15)
        elif ultima.endswith("?") or vietate:
            (errs if cta_fissa else av).append(
                f"la risposta chiude chiedendo un commento ({', '.join(vietate) or 'domanda finale'}): niente 'Sì o no?' "
                "né domande esplicite, chiudi con una morale vera che divide, in cui chi guarda si rivede "
                "(06-cta-e-caption, Antonio 2026-12-08)")
    fissa = r.get("cta_obbligatoria")
    if cta_fissa and c["cta"].strip() and not fissa:
        errs.append(f"CTA '{c['cta']}': dal 2026-12-08 niente CTA nel video, lascia 'cta' vuota (06-cta-e-caption)")
    if fissa and c["cta"].strip() != fissa:
        (errs if cta_fissa else av).append(f"CTA '{c['cta']}': in tutti i video è '{fissa}' (Antonio, 2026-11-22; 06-cta-e-caption)")
    if len(c["cta"].split()) > P["cta_max"]:
        errs.append(f"CTA di {len(c['cta'].split())} parole (max {P['cta_max']}, 06-cta)")
    # fatti e fonti (04-fatti)
    fatti = c["fatti"]
    for j, f in enumerate(fatti):
        if not str(f.get("fonte") or "").strip():
            errs.append(f"fatto {j}: manca la fonte (04-fatti)")
    for i, b in enumerate(bt, 1):
        if b["ruolo"] in r["ruoli_senza_fatto"]:
            continue
        k = b.get("fatto")
        if not isinstance(k, int) or not 0 <= k < len(fatti):
            errs.append(f"battuta {i} ({b['ruolo']}): indica il 'fatto' su cui si basa (indice in fatti[], 04-fatti)")
    # storytelling (13-storytelling, studio 2026-12-03; Antonio: "domanda-risposta… domande di due parole, tipo I ricchi?")
    S = r.get("storytelling")
    if S:
        def frasi(t):
            return [f.strip() for f in re.findall(r"[^.?!…]+[.?!…]*", t) if parole(f)]
        tutte = [f for b in bt for f in frasi(b["voce"])]
        chiusura = []                                   # una domanda finale ha già il suo errore (06-cta-e-caption)
        for f in reversed(frasi(bt[-1]["voce"])):
            if not f.endswith("?"):
                break
            chiusura.append(f)
        domande = [f for f in tutte if f.endswith("?") and f not in chiusura]
        corte = [f for f in domande if len(parole(f)) <= S["domanda_corta_max_parole"]]
        if corte:
            (errs if cta_fissa else av).append(
                f"domande di {S['domanda_corta_max_parole']} parole o meno ({' · '.join(corte)}): è il botta e risposta "
                "che Antonio non vuole; racconta la frase intera, con un 'ma' o un 'e così' (13-storytelling)")
        if len(domande) > S["domande_max"]:
            av.append(f"{len(domande)} domande oltre alla chiusura (max {S['domande_max']}: gancio e rehook): nei virali la "
                      "storia si racconta, non si interroga (13-storytelling)")
        low = " ".join(b["voce"] for b in bt).lower()
        if not any(re.search(rf"(?<![\w']){re.escape(w)}(?![\w'])", low) for w in S["svolta"]):
            av.append("nessuna svolta ('ma', 'però', 'invece', 'solo che'): quasi tutti i virali ne hanno una che "
                      "ribalta la storia (13-storytelling)")
        lun = [len(parole(f)) for f in tutte]
        if lun and (max(lun) < S["frase_lunga_min"] or statistics.pstdev(lun) < S["scarto_min"]):
            av.append(f"frasi tutte corte e uguali (max {max(lun)} parole, scarto {statistics.pstdev(lun):.1f}): alterna una "
                      f"frase lunga ({S['frase_lunga_min']}+ parole) e una secca (13-storytelling)")
    # durata (05-ritmo)
    tot = sum(len(t.split()) for t in [b["voce"] for b in bt] + [c["cta"]])
    sec = stima_secondi(c, r)
    if sec > r["secondi"]["max"]:
        errs.append(f"durata stimata {sec:.1f} s ({tot} parole): oltre {r['secondi']['max']:.0f} s, accorcia (05-ritmo)")
    elif sec > r["secondi"].get("margine", 99):
        # palestra 2026-12-03: Brian varia da -1,8 a +4 s sulla stima (sanculotti: 24,9 stimati, 28,9 veri)
        av.append(f"durata stimata {sec:.1f} s: la voce vera può durare fino a 4 s in più, sopra i "
                  f"{r['secondi']['margine']:.0f} s conviene accorciare prima del build (05-ritmo)")
    elif tot > P["totale_max"]:
        av.append(f"{tot} parole in tutto: rischi di superare i {r['secondi']['max']:.0f} s (05-ritmo)")
    if sec < r["secondi"].get("min", 0):   # Antonio 2026-12-20: "storia lunga (30-40 s) come formato di base"
        av.append(f"durata stimata {sec:.1f} s: la storia di base dura 30-40 s veri (stima {r['secondi']['min']:.0f}-"
                  f"{r['secondi']['max']:.0f} s), aggiungi un passaggio alla storia (05-ritmo)")
    # frasi chiare (15-frasi-chiare; Antonio, 2026-12-04: "scritto male, pensato peggio… storia lineare")
    FC = r.get("frasi_chiare")
    if FC:
        a0 = c.get("autocontrollo") or {}
        if len(str(a0.get("storia_in_fila") or "").split()) < 15:
            errs.append("autocontrollo.storia_in_fila: scrivi prima la storia in ordine, in 2-4 frasi semplici come a un "
                        "amico; le battute raccontano quella linea e niente pezzi laterali (15-frasi-chiare, regola 1)")
        for i, b in enumerate(bt, 1):
            if b.get("ritmo") is not None or b["ruolo"] == "conto":
                continue
            if len(str(b.get("capisce") or "").split()) < FC["capisce_min_parole"]:
                errs.append(f"battuta {i}: manca 'capisce': cosa capisce chi sente SOLO questa frase"
                            + (" e come segue dalla precedente" if i > 1 else "")
                            + ". Se non capisce niente senza il segreto, riscrivila (15-frasi-chiare, regola 3)")
            vl = b["voce"].lower()
            for v in FC["vaghe"]:
                if re.search(rf"(?<![\w']){re.escape(v)}(?![\w'])", vl):
                    errs.append(f"battuta {i}: '{v}' è vago: di' la cosa o chi la fa (15-frasi-chiare, regola 4)")
            for v in FC["verbi_monchi"]:
                if re.search(rf"(?<![\w']){re.escape(v)}\s*[.,!?…;:]*\s*$", vl) or \
                        re.search(rf"(?<![\w']){re.escape(v)}\s*[.!?…;]", vl):
                    errs.append(f"battuta {i}: '{v}' lasciato a metà: {v} cosa? Completa la frase "
                                "(15-frasi-chiare, regola 4)")
    # commento da fissare in alto (Antonio, 2026-12-28): una frase piccolissima, da adolescente, che nomina l'app
    com = (c.get("commento") or "").strip()
    if not com:
        av.append("manca 'commento': la frase da fissare in alto, scritta come un adolescente, con l'app Cintre")
    elif len(com) > 120 or "cintre" not in com.lower():
        av.append("commento da fissare: massimo 120 caratteri e deve nominare Cintre")
    # caption (06)
    if not c["caption"].strip():
        errs.append("caption vuota (06-cta-e-caption)")
    elif g["voce"].split()[0].lower() not in c["caption"][:200].lower():
        av.append("la caption dovrebbe aprire con il gancio (06-cta-e-caption)")
    # autocontrollo
    a = c["autocontrollo"]
    if a.get("letto_ad_alta_voce") is not True or not str(a.get("lo_racconterei_a_un_amico") or "").strip():
        errs.append("autocontrollo: rileggi ad alta voce e scrivi perché lo racconteresti a un amico (03-lingua)")
    return errs, av


# --- dal JSON alla richiesta ----------------------------------------------------------------------
def _tipo(ruolo: str, formato: str) -> str:
    return {"gancio": "gancio", "rehook": "rehook", "domanda": "domanda", "conto": "domanda",
            "risposta": "risposta" if formato == "quiz" else "fatto"}.get(ruolo, "fatto")


def in_richiesta(c: dict, data: dict) -> dict:
    """La richiesta con le parole prese dal copione: copione, cta, caption, pronuncia, parola forte, formato."""
    d = copy.deepcopy(data)
    fmt = c.get("formato") or d.get("formato") or ""
    d.setdefault("formato", fmt)
    if c.get("durata"):
        d["durata"] = c["durata"]
    if c.get("richiesta_antonio") and not d.get("richiesta"):
        d["richiesta"] = c["richiesta_antonio"]
    righe = []
    for b in c.get("battute") or []:
        sc = copy.deepcopy(b.get("scheda") or {})
        sc.setdefault("tipo", _tipo(b.get("ruolo", ""), fmt))
        if b.get("schermo"):
            sc.setdefault("titolo", b["schermo"])
        if b.get("evidenzia"):
            sc.setdefault("evidenzia", b["evidenzia"])
        riga = {"testo": b.get("voce", ""), "scheda": sc}
        for k in ("ritmo", "tono", "ruolo"):          # ruolo: la base fa lo stop sul rehook e il drop sulla risposta
            if b.get(k) is not None:
                riga[k] = b[k]
        righe.append(riga)
    d["copione"] = righe
    d["cta"] = c.get("cta") or d.get("cta", "")
    pub = dict(d.get("pubblicazione") or {})
    if c.get("commento"):
        pub["commento"] = c["commento"]
    if c.get("caption"):
        pub["caption"] = c["caption"]
    d["pubblicazione"] = pub
    if c.get("pronuncia"):
        d["voce"] = {**(d.get("voce") or {}), "pronuncia": {**((d.get("voce") or {}).get("pronuncia") or {}),
                                                            **c["pronuncia"]}}
    pf = c.get("parola_forte") or {}
    if pf.get("parola"):
        if "censura" in c:
            d["censura"] = c["censura"]
        elif "censura" not in d:
            d["censura"] = [str(pf["parola"]).lower()]
    else:
        d["parola_forte_motivo"] = pf.get("perche", "")
    return d


def da_richiesta(data: dict) -> dict:
    """Copione di una richiesta YAML vecchia → scheletro JSON (ruoli dedotti; fatti e ragionamento da compilare)."""
    righe = [r if isinstance(r, dict) else {"testo": r} for r in data.get("copione") or []]
    bt = []
    for i, r in enumerate(righe):
        sc = copy.deepcopy(r.get("scheda") or {})
        t = sc.get("tipo")
        ruolo = ("gancio" if i == 0 else "rehook" if t == "rehook" else "conto" if sc.get("conto")
                 else "domanda" if t == "domanda" else "risposta" if t == "risposta" or i == len(righe) - 1 else "attesa")
        b = {"ruolo": ruolo, "voce": r.get("testo", "")}
        if sc.get("titolo"):
            b["schermo"] = sc.pop("titolo")
        if sc.get("evidenzia"):
            b["evidenzia"] = sc.pop("evidenzia")
        if ruolo not in ("rehook", "conto", "domanda"):
            b["fatto"] = 0
        for k in ("ritmo", "tono"):
            if r.get(k) is not None:
                b[k] = r[k]
        if sc.get("tipo") == {"gancio": "gancio", "rehook": "rehook"}.get(ruolo):
            sc.pop("tipo")
        if sc:
            b["scheda"] = sc
        bt.append(b)
    pf = data.get("parola_forte_motivo")
    return {"idea": str(data.get("titolo") or ""), "formato": data.get("formato") or "",
            "richiesta_antonio": data.get("richiesta") or "",
            "fatti": [{"fatto": "", "fonte": ""}], "strutture_valutate": [], "ganci_valutati": [],
            "parola_forte": {"parola": None, "perche": pf} if pf else {"parola": "", "perche": ""},
            "battute": bt, "cta": data.get("cta") or "", "caption": (data.get("pubblicazione") or {}).get("caption", ""),
            "pronuncia": (data.get("voce") or {}).get("pronuncia") or {},
            "autocontrollo": {"letto_ad_alta_voce": False, "lo_racconterei_a_un_amico": "", "storia_in_fila": ""}}


MODELLO = {
    "idea": "la storia in una riga: perché fa dire 'ma che cazzo?!'",
    "scalpore": "perché il gancio divide o sciocca (10-scalpore)",
    "segreto": {"cosa": "quello che il gancio tace fino alla risposta (14-gancio-ansia)", "parole": [], "chi_lo_conosce": "dove l'ha già visto un ragazzo italiano (regola 8)"},
    "formato": "curiosita",
    "richiesta_antonio": "",
    "fatti": [{"fatto": "", "fonte": "", "url": ""}],
    "strutture_valutate": [{"schema": "", "scelta": True, "perche": ""}, {"schema": "", "scelta": False, "perche": ""},
                           {"schema": "", "scelta": False, "perche": ""}],
    "ganci_valutati": [{"testo": "", "scelto": True, "perche": ""}, {"testo": "", "scelto": False, "perche": ""},
                       {"testo": "", "scelto": False, "perche": ""}],
    "parola_forte": {"parola": None, "perche": ""},
    "battute": [{"ruolo": "gancio", "guida": "la scena in 8 parole al massimo, poi 'e il finale non te lo aspetterai'", "voce": "", "capisce": "", "schermo": "", "evidenzia": "", "fatto": 0, "scheda": {"grafica": {}}},
                {"ruolo": "attesa", "voce": "", "capisce": "", "schermo": "", "fatto": 0, "scheda": {"tipo": "scena2d"}},
                {"ruolo": "rehook", "voce": "", "capisce": "", "schermo": ""},
                {"ruolo": "attesa", "voce": "", "capisce": "", "schermo": "", "fatto": 0, "scheda": {"tipo": "scena2d"}},
                {"ruolo": "risposta", "voce": "", "capisce": "", "schermo": "", "fatto": 0, "scheda": {"tipo": "confronto"}}],
    "cta": "",
    "caption": "",
    "commento": "",
    "pronuncia": {},
    "autocontrollo": {"letto_ad_alta_voce": False, "lo_racconterei_a_un_amico": "",
                      "storia_in_fila": "la storia in ordine, 2-4 frasi semplici, senza trucchi (15-frasi-chiare)"},
}


# Formato vs: la scaletta dei quattro reel del 28-31 dicembre 2026 ('guida' resta nel copione, la voce non la legge)
SCALETTA_VS = (
    ("gancio", "arrabbiata", "verdetto secco con le due fazioni + la frase fissa: 'I poveri si vestono meglio dei ricchi, e il finale non te lo aspetterai.'"),
    ("attesa", "infastidita", "il pregiudizio sui vestiti di chi perde"),
    ("attesa", "sarcastica", "'invece' chi vince: il suo modo di vestirsi, esagerato pure quello"),
    ("rehook", "infastidita", "la svolta ('Solo che…' o 'Poi una ragazza…'): la presa in giro si ribalta, o lei arriva vestita sbagliata"),
    ("attesa", "sarcastica", "la figuraccia o la gag più forte, con la reazione degli altri"),
    ("attesa", "infastidita", "l'abbinamento giusto, capo per capo, addosso a lei"),
    ("risposta", "felice", "un finale che sorprende davvero (il gancio l'ha promesso), poi 'Invialo a…' + la fazione presa in giro + 'e vediamo se…'"),
)


def modello_vs() -> dict:
    m = copy.deepcopy(MODELLO)
    m.update({"formato": "vs", "filone": "vs", "durata": "lunga", "vs": {"a": "", "b": "", "vince": ""}})
    m["battute"] = [{"ruolo": r, "tono": t, "guida": g, "voce": "", "capisce": "", "schermo": "",
                     **({} if r == "rehook" else {"fatto": 0}), "scheda": {"scena2d": {}}} for r, t, g in SCALETTA_VS]
    m["ganci_valutati"] = [{"testo": "", "scelto": i == 0, "perche": ""} for i in range(GANCI_CHECKLIST)]
    return m


# Formato appuntamento: la scaletta di Antonio (2026-12-31)
SCALETTA_APP = (
    ("gancio", "arrabbiata", "'Sei arrapata su Tinder, e il finale non te lo aspetterai': 1 s quadro occhi, poi quadro foto (Leo) fino al match"),
    ("attesa", "infastidita", "Leo scrive il posto assurdo: quadro chat"),
    ("attesa", "sarcastica", "lei si incazza: non sa cosa mettersi (quadro furia)"),
    ("rehook", "infastidita", "primo outfit sbagliato e cosa succede in QUEL posto"),
    ("attesa", "sarcastica", "secondo outfit sbagliato, ancora peggio"),
    ("attesa", "infastidita", "circa 3 s: 'Allora apri l\'app Cintre, e…' (quadri app e trasforma)"),
    ("attesa", "sarcastica", "arriva vestita giusta, capo per capo, vede Leo e sbava"),
    ("attesa", "infastidita", "Leo innamorato perso, occhi a cuore (quadro cuori)"),
    ("risposta", "felice", "la cosa assurda che fanno insieme, legata al posto, poi 'Invialo a qualcuno che…'"),
)


def modello_appuntamento() -> dict:
    m = copy.deepcopy(MODELLO)
    m.update({"formato": "appuntamento", "filone": "appuntamento", "durata": "lunga", "appuntamento": {"posto": "", "finale": ""}})
    m["battute"] = [{"ruolo": r, "tono": t, "guida": g, "voce": "", "capisce": "", "schermo": "",
                     **({} if r == "rehook" else {"fatto": 0}), "scheda": {"scena2d": {}}} for r, t, g in SCALETTA_APP]
    m["ganci_valutati"] = [{"testo": "", "scelto": i == 0, "perche": ""} for i in range(GANCI_CHECKLIST)]
    return m


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="python -m auto_ig.copione", description=__doc__.split("\n")[0])
    ap.add_argument("azione", choices=["controlla", "nuovo", "da-yaml"])
    ap.add_argument("cartella", type=Path)
    a = ap.parse_args(argv)
    f = a.cartella / NOME
    if a.azione == "nuovo":
        if f.exists():
            print(f"esiste già: {f}")
            return 1
        f.write_text(json.dumps(MODELLO, ensure_ascii=False, indent=2) + "\n")
        print(f"creato {f} — prima leggi scrittura/LEGGIMI.md")
        return 0
    if a.azione == "da-yaml":
        import yaml
        print(json.dumps(da_richiesta(yaml.safe_load((a.cartella / "richiesta.yaml").read_text()) or {}),
                         ensure_ascii=False, indent=2))
        return 0
    c = carica(a.cartella)
    errs, av = controlla(c)
    for e in errs:
        print(f"ERRORE: {e}")
    for x in av:
        print(f"avviso: {x}")
    print(f"durata stimata {stima_secondi(c):.1f} s · {'da riscrivere' if errs else 'ok'}")
    return 1 if errs else 0


if __name__ == "__main__":
    sys.exit(main())
