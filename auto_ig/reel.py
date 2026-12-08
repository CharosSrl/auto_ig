"""Un reel dall'idea al Telegram con il minimo di contesto (Antonio, 2026-12-05: "quando ti chiedo di fare un video
consumi veramente tanto contesto… potresti fare un programma Python che gli dai un genere random, un indice, e fa un
video su quella cosa. Non fa niente che già è stata fatta quell'idea").

Il programma fa tutto il lavoro meccanico; Claude verifica la fonte e scrive solo copione.json, seguendo
`scrittura/BIGINO.md` (non tutta `scrittura/`).

    python -m auto_ig.reel nuovo [--categoria X] [--indice N] [--id N] [--data AAAA-MM-GG]
        sceglie l'idea (categoria e indice a caso se mancano; anche un'idea già fatta va bene), crea la cartella con
        richiesta.yaml e lo scheletro di copione.json, stampa idea, fonte e il catalogo 3D (set, oggetti, avatar,
        pose, suoni) e i set degli ultimi reel. Niente da leggere altrove.
    python -m auto_ig.reel fai <cartella> [--manda] [--ogni 1.2]
        controlla il copione → build → un solo foglio di fotogrammi → (con --manda) Telegram, e segna l'idea fatta.
        Stampa solo errori, avvisi e la riga "regole: …"; il log intero va in out/build.log.
    python -m auto_ig.reel scarta <cartella> "motivo"
        la fonte non regge: scarta l'idea e cancella la cartella (solo se il video non è ancora stato fatto).
"""
from __future__ import annotations

import argparse
import json
import random
import re
import shutil
import subprocess
import sys
import unicodedata
from datetime import date, timedelta
from pathlib import Path

from . import idee
from .copione import MODELLO

ROOT = Path(__file__).resolve().parent.parent
RICHIESTE = ROOT / "richieste"
BLOCCHI = ROOT / "auto_ig" / "video" / "preset" / "blocchi"
PY = sys.executable

RICHIESTA = """\
# Richiesta creata da `python -m auto_ig.reel nuovo` (idea {id} del listone, categoria {categoria}).
# idea: {id}
# Spunto: {idea}
# Fonte da verificare: {fonte}
titolo: "{titolo}"
stato: da_fare
richiesta: "fai un video (reel nuovo, idea {id})"
formato: {formato}
argomento: []
resa: 3d
mascotte: false
narratore: false
presentatore: true
scena: blocchi3d
colori:
  sfondo: "#12141c"
  accento: "#c8232c"
testo_scena: ""
qualita: alta
sottotitoli: blocco
audio: {{musica: true, sfx: true}}
voce:
  modello: elevenlabs-corrado
  velocita: 1.0
  pausa: 0.3
"""


def _slug(s: str, n: int = 5) -> str:
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    parole = [p for p in re.findall(r"[a-z0-9]+", s) if len(p) > 2][:n]
    return "-".join(parole) or "reel"


def scegli(righe: list[dict], categoria: str | None, indice: int | None, id_: str | None,
           rng: random.Random) -> dict:
    """Un'idea per id, o per categoria + indice (a caso se mancano). Vanno bene anche quelle già fatte; mai le
    scartate (il fatto non reggeva). Senza categoria si pesca prima da `tu` (prima persona) finché ce ne sono di
    libere, poi si evitano le categorie degli ultimi 3 reel."""
    if id_:
        return idee._trova(righe, id_)
    buone = [r for r in righe if r["stato"] != "scartata"]
    if not categoria and any(r["categoria"] == idee.PRIMA_PERSONA and r["stato"] == "libera" for r in buone):
        categoria = idee.PRIMA_PERSONA  # Antonio 2026-12-07: prima i temi che toccano il viewer in prima persona
    if not categoria:
        cats = sorted({r["categoria"] for r in buone})
        evita = set(idee.recenti(righe))
        categoria = rng.choice([c for c in cats if c not in evita] or cats)
    pool = [r for r in buone if r["categoria"] == categoria]
    if not pool:
        raise SystemExit(f"nessuna idea nella categoria {categoria!r}")
    # prima le libere, poi le già fatte: l'indice gira su tutte
    pool.sort(key=lambda r: (r["stato"] != "libera", int(r["id"])))
    i = rng.randrange(len(pool)) if indice is None else indice % len(pool)
    return pool[i]


def _lista_js(file: str, nome: str) -> list[str]:
    t = (BLOCCHI / file).read_text()
    m = re.search(rf"{nome}\s*=\s*\[(.*?)\]", t, re.S)
    return re.findall(r"'([^']+)'", m.group(1)) if m else []


def catalogo() -> dict[str, list[str]]:
    ric = (BLOCCHI / "ricette.js").read_text()
    blocco = ric[ric.index("RICETTE"):]
    avatar = re.findall(r"^\s{2}([A-Za-z]\w*)\s*:", blocco, re.M)
    suoni = sorted(f.stem for f in (ROOT / "auto_ig" / "sfx").glob("*.wav"))
    camere = re.findall(r"case '(\w+)'", (BLOCCHI / "camera.js").read_text())
    espr = []
    for f in BLOCCHI.glob("*.js"):
        m = re.search(r"ESPR = \{(.*?)\n\};", f.read_text(), re.S)
        if m:
            espr = re.findall(r"^\s+(\w+):", m.group(1), re.M)
    return {"set": _lista_js("ambienti.js", "AMBIENTI"), "oggetti": _lista_js("oggetti3d.js", "OGGETTI"),
            "avatar": avatar, "pose": _lista_js("pose.js", "POSE_NOMI"), "espr": espr, "camere": camere, "suoni": suoni}


def ultimi_3d(n: int = 3) -> list[tuple[str, list[str], list[str]]]:
    """(cartella, set, oggetti) degli ultimi reel 3D generati, per variare."""
    out = []
    for d in sorted(RICHIESTE.iterdir(), reverse=True):
        if not d.name[:1].isdigit():
            continue
        f = d / "copione.json"
        if not f.exists() or not (d / "out" / "video.mp4").exists():
            continue
        try:
            c = json.loads(f.read_text())
        except ValueError:
            continue
        sets, ogg = [], []
        for b in c.get("battute", []):
            s = (b.get("scheda") or {}).get("scena3d") or {}
            if s.get("set") and s["set"] not in sets:
                sets.append(s["set"])
            for o in s.get("oggetti", []):
                if o.get("tipo") and o["tipo"] not in ogg:
                    ogg.append(o["tipo"])
        if sets:
            out.append((d.name, sets, ogg))
        if len(out) >= n:
            break
    return out


def nuovo(a) -> int:
    righe = idee.leggi()
    r = scegli(righe, a.categoria, a.indice, a.id, random.Random())
    prima = r["stato"]
    if prima == "libera":
        r["stato"], r["data"] = "estratta", date.today().isoformat()
        idee.scrivi(righe)
    giorno = a.data or (date.today() + timedelta(days=1)).isoformat()
    cartella = RICHIESTE / f"{giorno}-{_slug(r['idea'])}-3d"
    if cartella.exists():
        raise SystemExit(f"esiste già: {cartella.relative_to(ROOT)}")
    cartella.mkdir(parents=True)
    formato = a.formato  # il formato lo decide Antonio (07-varieta): di base la storia 3D, mai quello suggerito dal foglio
    (cartella / "richiesta.yaml").write_text(RICHIESTA.format(
        id=r["id"], categoria=r["categoria"], idea=r["idea"], fonte=r["fonte"], formato=formato,
        titolo=r["idea"][:90].replace('"', "'")))
    modello = json.loads(json.dumps(MODELLO))
    modello["formato"] = formato
    modello["idea"] = r["idea"]
    (cartella / "copione.json").write_text(json.dumps(modello, ensure_ascii=False, indent=2) + "\n")

    rel = cartella.relative_to(ROOT)
    print(f"idea {r['id']} [{r['categoria']} · {r['formato']} · era {prima}]: {r['idea']}")
    print(f"fonte da verificare: {r['fonte']}")
    if r.get("nota"):
        print(f"nota: {r['nota']}")
    if prima == "fatta":
        print(f"già fatta in {r['cartella']}: rifalla con un'altra storia o un altro punto di vista")
    print(f"cartella: {rel}  (scrivi {rel}/copione.json, poi `python -m auto_ig.reel fai {rel} --manda`)")
    print("\n— catalogo 3D (usa solo questi; dettagli di un oggetto: grep -n '<nome>' "
          "scrittura/regole/12-regia-frase-per-frase.md) —")
    for k, v in catalogo().items():
        print(f"{k}: {', '.join(v)}")
    print("\n— ultimi reel 3D (cambia set) —")
    for nome, sets, ogg in ultimi_3d():
        print(f"{nome}: set {', '.join(sets)} · oggetti {', '.join(ogg[:6])}")
    return 0


FILTRO = re.compile(r"regole:|avviso|ERRORE|errore|Error|Traceback|durata|Video:|Provini:|canzoni|tendenza", re.I)


def _lancia(args: list[str], log) -> tuple[int, list[str]]:
    p = subprocess.run([PY, "-m", *args], cwd=ROOT, capture_output=True, text=True)
    testo = (p.stdout or "") + (p.stderr or "")
    log.write(f"\n$ {' '.join(args)}\n{testo}")
    righe = [x.strip() for x in testo.replace("\r", "\n").splitlines() if x.strip()]
    return p.returncode, righe


def fai(a) -> int:
    cartella = Path(a.cartella).resolve()
    rel = str(cartella.relative_to(ROOT))
    (cartella / "out").mkdir(exist_ok=True)
    with open(cartella / "out" / "build.log", "w") as log:
        rc, righe = _lancia(["auto_ig.copione", "controlla", rel], log)
        for x in righe:
            print(x)
        if rc:
            print("copione da riscrivere: niente build")
            return rc
        y = cartella / "richiesta.yaml"
        t = y.read_text()
        if "stato: da_fare" not in t:
            y.write_text(re.sub(r"^stato:.*$", "stato: da_fare", t, count=1, flags=re.M))
        print("build…", flush=True)
        rc, righe = _lancia(["auto_ig.richieste", "crea", rel], log)
        visti = set()
        for x in righe:
            if FILTRO.search(x) and x not in visti:
                visti.add(x)
                print(x)
        if rc:
            print(f"build fallito: vedi {rel}/out/build.log")
            return rc
        rc, righe = _lancia(["auto_ig.richieste", "fotogrammi", rel, "--ogni", str(a.ogni)], log)
        print(next((x for x in righe if x.startswith("Provini")), f"fotogrammi: codice {rc}"))
        m = re.search(r"^# idea: (\d+)", y.read_text(), re.M)
        if m:
            righe_idee = idee.leggi()
            r = idee._trova(righe_idee, m.group(1))
            if r["stato"] != "fatta":
                r.update(stato="fatta", cartella=rel, data=r["data"] or date.today().isoformat())
                idee.scrivi(righe_idee)
                print(f"idea {m.group(1)} segnata fatta")
        if a.manda:
            rc, righe = _lancia(["auto_ig.telegram", "manda", rel], log)
            print("telegram: " + ("mandato" if rc == 0 else f"errore, vedi {rel}/out/build.log"))
    return rc


def scarta(a) -> int:
    cartella = Path(a.cartella).resolve()
    if (cartella / "out" / "video.mp4").exists():
        raise SystemExit("il video esiste già: non cancello la cartella")
    m = re.search(r"^# idea: (\d+)", (cartella / "richiesta.yaml").read_text(), re.M)
    if m:
        righe = idee.leggi()
        r = idee._trova(righe, m.group(1))
        r.update(stato="scartata", nota=a.motivo)
        idee.scrivi(righe)
        print(f"idea {m.group(1)} scartata")
    shutil.rmtree(cartella)
    print(f"cancellata {cartella.relative_to(ROOT)}")
    return 0


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="python -m auto_ig.reel", description=__doc__.split("\n")[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    n = sub.add_parser("nuovo")
    n.add_argument("--categoria"); n.add_argument("--indice", type=int); n.add_argument("--id")
    n.add_argument("--data", help="data di uscita, default domani")
    n.add_argument("--formato", default="curiosita", help="solo se Antonio lo chiede (quiz, curiosita…)")
    f = sub.add_parser("fai"); f.add_argument("cartella")
    f.add_argument("--manda", action="store_true"); f.add_argument("--ogni", type=float, default=1.2)
    s = sub.add_parser("scarta"); s.add_argument("cartella"); s.add_argument("motivo")
    a = ap.parse_args(argv)
    return {"nuovo": nuovo, "fai": fai, "scarta": scarta}[a.cmd](a)


if __name__ == "__main__":
    sys.exit(main())
