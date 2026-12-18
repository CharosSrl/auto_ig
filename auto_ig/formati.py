"""Formati dei contenuti (storia, quiz, curiosità) e rese (3d, 2d): catalogo in formati.yaml.

Una richiesta con `formato` viene controllata contro il catalogo e riceve SEMPRE la call to action
come ultima frase (scheda `cta` nella resa 2d). Senza `formato` tutto resta come prima.

    python -m auto_ig.formati            # elenco formati, scalette e ricette
    python -m auto_ig.formati quiz 2d    # una ricetta sola
"""
from __future__ import annotations

import json
import sys
from functools import lru_cache
from pathlib import Path

import yaml

CATALOGO = Path(__file__).with_name("formati.yaml")
RESE = ("3d", "2d")
# Azione della call to action (formati.yaml → cta_azione): decide il cartello finale e il suo bottone.
# Antonio, 2026-11-22: in TUTTI i video la CTA era "segui la pagina e metti like" (segui_like); dal 2026-12-08 niente
# CTA nei video nuovi (cta vuota nei formati), resta per i reel vecchi che la hanno nel copione.
CTA_FISSA = "Segui la pagina e metti like!"
AZIONI_CTA = {"segui_like": "Segui e like", "salva_condividi": "Salva e invia", "segui": "Segui @cintre_official",
              "commenta": "Scrivilo nei commenti", "app": "Link in bio"}
MAX_PAROLE_HOOK = 14     # regola: ~12 parole; oltre 14 è un errore (formati.yaml → hook_e_cta)


@lru_cache(maxsize=1)
def _catalogo(mtime: float) -> dict:
    return yaml.safe_load(CATALOGO.read_text())


def catalogo() -> dict:
    """Catalogo da formati.yaml; si ricarica da solo se il file cambia (la UI resta accesa a lungo)."""
    return _catalogo(CATALOGO.stat().st_mtime)


def formato(nome: str) -> dict:
    f = catalogo()["formati"].get(nome)
    if not f:
        raise ValueError(f"formato '{nome}' inesistente ({', '.join(catalogo()['formati'])})")
    return f


def _scheda(riga) -> dict | None:
    return riga.get("scheda") if isinstance(riga, dict) else None


def _ha_cta(copione: list) -> bool:
    return bool(copione) and (_scheda(copione[-1]) or {}).get("tipo") == "cta"


def valida(data: dict) -> list[str]:
    """Errori della richiesta rispetto al formato (lista vuota = ok). Senza formato: nessun controllo."""
    nome = data.get("formato")
    if not nome:
        return []
    try:
        f = formato(str(nome))
    except ValueError as e:
        return [str(e)]
    errs = []
    resa = str(data.get("resa") or "")
    if resa not in RESE:
        errs.append(f"resa '{resa}' non valida ({' | '.join(RESE)})")
    elif not data.get("scena") and not f["rese"][resa]["scene"]:
        errs.append(f"{nome} {resa}: nessuna scena pronta, va creata (vedi la ricetta) e indicata in 'scena'")
    if resa == "2d":
        tipi = catalogo()["schede_2d"]
        for i, riga in enumerate(data.get("copione") or [], 1):
            s = _scheda(riga)
            if not s:
                errs.append(f"frase {i}: con resa 2d serve 'scheda'")
            elif s.get("tipo") not in tipi:
                errs.append(f"frase {i}: scheda '{s.get('tipo')}' sconosciuta ({', '.join(tipi)})")
            elif s.get("icona") and s["icona"] not in catalogo()["icone_2d"]:
                errs.append(f"frase {i}: icona '{s['icona']}' inesistente ({', '.join(catalogo()['icone_2d'])})")
            elif s["tipo"] in ("domanda", "risposta"):
                op = s.get("opzioni") or []
                if len(op) != 3:
                    errs.append(f"frase {i}: il quiz vuole 3 opzioni (A, B, C), trovate {len(op)}")
                if s["tipo"] == "risposta" and s.get("giusta") not in range(len(op)):
                    errs.append(f"frase {i}: 'giusta' deve essere l'indice dell'opzione giusta (0 = A, 1 = B, 2 = C)")
        prima = _scheda((data.get("copione") or [None])[0]) or {}
        if prima and prima.get("tipo") != "gancio":
            errs.append("la prima scheda deve essere il gancio")
    if data.get("mascotte") not in (None, True, False):
        errs.append("mascotte: true | false (la mascotte si mette solo se Antonio la chiede)")
    nar = data.get("narratore")
    if not (nar in (None, True, False) or (isinstance(nar, dict) and set(nar) <= {"lato", "s"}
                                            and nar.get("lato", "destra") in ("destra", "sinistra"))):
        errs.append("narratore: true | false | {lato: destra|sinistra, s: scala} (la gruccia narratrice)")
    pr = data.get("presentatore")
    if not (pr in (None, True, False) or (isinstance(pr, dict) and set(pr) <= {"modello"}
                                           and pr.get("modello", "felpa") in MODELLI_PRESENTATORE)):
        errs.append(f"presentatore: true | false | {{modello: {'|'.join(MODELLI_PRESENTATORE)}}} (la mascotte 3D che racconta)")
    gancio = (data.get("copione") or [None])[0]
    testo = gancio.get("testo", "") if isinstance(gancio, dict) else str(gancio or "")
    # nella serie il gancio porta anche il voto ("Ha vinto la B: … e …"): 20 parole (2026-12-16, scrittura/regole.json)
    mx = 20 if data.get("formato") == "serie" else MAX_PAROLE_HOOK
    if len(testo.split()) > mx and not testo.startswith("["):     # "[gancio] ..." = segnaposto
        errs.append(f"hook troppo lungo ({len(testo.split())} parole, max {mx}): l'hook va detto in 3 s")
    try:
        azione_cta(data)
    except ValueError as e:
        errs.append(str(e))
    return errs


SCENE_NARRATORE = ("cartoon2d", "schede2d", "blocchi3d")
# scene con la regia frase per frase sulle parole vere (auto_ig/regia3d.py) e i sottotitoli al centro-basso
SCENE_REGIA = ("blocchi3d", "storia2d")


def narratore(data: dict) -> bool:
    """La gruccia narratrice (Antonio, 2026-11-21). Dal 2026-11-29 è spenta di default ("puoi rimuovere la gruccia che
    parla… metterla solamente se in modo esplicito ti chiedo di metterla"): c'è solo con `narratore: true` (o
    `{lato: …}`), nei reel 2D e nei 3D a blocchi. Il codice resta tutto (preset/narratore.js, labiale.py)."""
    nar = data.get("narratore")
    return (nar is True or isinstance(nar, dict)) and scena(data) in SCENE_NARRATORE


MODELLI_PRESENTATORE = ("felpa", "rocchetto", "cartellino")


def presentatore(data: dict) -> str:
    """Il presentatore 3D: la mascotte che racconta dall'angolo in basso a sinistra (Antonio, 2026-12-08, dopo lo studio
    di Paglietta). Dal 2026-12-15 è spenta di base, per sempre (Antonio: "rimuoviamo anche il robot, che fa da mascotte.
    Per sempre"): torna solo con `presentatore: true` nella richiesta, se Antonio la chiede. -> modello, "" se non c'è."""
    pr = data.get("presentatore", False)
    if scena(data) != "blocchi3d" or pr is False or pr is None:
        return ""
    return str(pr.get("modello") or "felpa") if isinstance(pr, dict) else "felpa"


def cta(data: dict) -> str:
    return str(data.get("cta") or formato(data["formato"]).get("cta") or "").strip()


def copione(data: dict) -> list:
    """Copione da leggere: quello della richiesta + la CTA finale (se il formato c'è e manca già)."""
    righe = list(data.get("copione") or [])
    if not data.get("formato") or _ha_cta(righe) or not cta(data):   # cta vuota = niente CTA (Antonio, 2026-12-08)
        return righe
    az = azione_cta(data)
    return righe + [{"testo": cta(data), "tono": "felice",
                     "scheda": {"tipo": "cta", "titolo": cta(data), "azione": az, "bottone": AZIONI_CTA[az]}}]


def azione_cta(data: dict) -> str:
    """Azione della CTA: dalla richiesta (cta_azione) o dal formato; predefinita segui_like."""
    az = str(data.get("cta_azione") or formato(data["formato"]).get("cta_azione") or "segui_like")
    if az not in AZIONI_CTA:
        raise ValueError(f"cta_azione '{az}' non valida ({', '.join(AZIONI_CTA)})")
    return az


CAMPI_TESTO = ("titolo", "testo", "evidenzia", "opzioni", "timbro", "credito", "bottone")


def schede(righe: list, censura=None) -> str:
    """Parametro `schede` per le scene 2d: JSON con una scheda per frase (vuoto se nessuna).
    censura(testo) -> testo: applicata ai campi scritti a schermo (le parole forti diventano m*rte)."""
    s = [json.loads(json.dumps(_scheda(r) or {})) for r in righe]   # copia profonda: le tappe non toccano la richiesta
    for r, sk in zip(righe, s):                     # il ruolo serve al presentatore 3D (gesto di base per ruolo)
        if isinstance(r, dict) and r.get("ruolo") and sk:
            sk.setdefault("ruolo", r["ruolo"])
    if censura:
        for sk in s:
            for k in CAMPI_TESTO:
                if isinstance(sk.get(k), str):
                    sk[k] = censura(sk[k])
                elif isinstance(sk.get(k), list):
                    sk[k] = [censura(x) if isinstance(x, str) else x for x in sk[k]]
            gr = sk.get("grafica") if isinstance(sk.get("grafica"), dict) else sk   # grafiche vive: scritte anche lì
            for k in ("etichetta", "unita"):
                if isinstance(gr.get(k), str):
                    gr[k] = censura(gr[k])
            for m in gr.get("messaggi") or []:                       # chat
                if isinstance(m, dict) and isinstance(m.get("testo"), str):
                    m["testo"] = censura(m["testo"])
            for lato in ("prima", "dopo"):                           # confronto
                if isinstance(gr.get(lato), dict) and isinstance(gr[lato].get("etichetta"), str):
                    gr[lato]["etichetta"] = censura(gr[lato]["etichetta"])
            for el in (gr.get("attori") or []) + (gr.get("oggetti") or []):
                for k in ("dice", "testo"):
                    if isinstance(el, dict) and isinstance(el.get(k), str):
                        el[k] = censura(el[k])
            for tp in sk.get("tappe") or []:                  # timeline: anche le tappe sono scritte a schermo
                for k in ("quando", "testo"):
                    if isinstance(tp, dict) and isinstance(tp.get(k), str):
                        tp[k] = censura(tp[k])
    return json.dumps(s, ensure_ascii=False, separators=(",", ":")) if any(s) else ""


def scena(data: dict) -> str:
    """Scena da usare: quella scritta nella richiesta, altrimenti la prima pronta per formato e resa."""
    if data.get("scena") or not data.get("formato"):
        return str(data.get("scena") or "")
    scene = formato(data["formato"])["rese"][str(data.get("resa"))]["scene"]
    return scene[0] if scene else ""


def scheletro(nome: str, resa: str) -> list:
    """Copione segnaposto che segue la scaletta del formato (da riscrivere frase per frase)."""
    f = formato(nome)
    righe = []
    for passo in f["struttura"]:
        testo = f"[{passo['ruolo']}] {passo['guida']}"
        tipo = passo["ruolo"] if passo["ruolo"] in catalogo()["schede_2d"] else {"attesa": "domanda"}.get(passo["ruolo"], "scena")
        sk = {"tipo": tipo, "titolo": ""}
        if tipo in ("domanda", "risposta"):                 # quiz: segnaposto validi (3 opzioni, conto, giusta)
            sk["opzioni"] = ["A", "B", "C"]
            sk.update({"conto": 3} if passo["ruolo"] == "attesa" else {"giusta": 0} if tipo == "risposta" else {})
        righe.append({"testo": testo, "scheda": sk} if resa == "2d" else testo)
    return righe


def descrivi(nome: str | None = None, resa: str | None = None) -> str:
    c = catalogo()
    out = [] if nome else ["Regole comuni:"] + [f"  - {r}" for r in c["regole_comuni"]] + [""]
    for k, f in c["formati"].items():
        if nome and k != nome:
            continue
        out += [f"== {k}: {f['nome']} ({f['durata'][0]}-{f['durata'][1]} s) — {f['scopo']}", "  Scaletta:"]
        out += [f"    {p['ruolo']:10} {p['guida']}" for p in f["struttura"]]
        if f.get("cta"):
            out += [f"    {'cta':10} {f['cta']} (aggiunta dal sistema)"]
        for r, v in f["rese"].items():
            if resa and r != resa:
                continue
            out += [f"  Resa {r} — scene: {', '.join(v['scene']) or '(da creare)'}"] + [f"    - {x}" for x in v["ricetta"]]
            if "cartoon2d" in v["scene"]:
                out += ["    Ritmo alto (cartoon2d):"] + [f"      · {x}" for x in c.get("ritmo_alto", [])]
        out.append("")
    return "\n".join(out)


if __name__ == "__main__":
    print(descrivi(*(sys.argv[1:3] + [None, None])[:2]))
