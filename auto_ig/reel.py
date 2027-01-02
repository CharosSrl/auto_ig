"""Un reel dall'idea al Telegram con il minimo di contesto (Antonio, 2026-12-05: "quando ti chiedo di fare un video
consumi veramente tanto contesto… potresti fare un programma Python che gli dai un genere random, un indice, e fa un
video su quella cosa. Non fa niente che già è stata fatta quell'idea").

Il programma fa tutto il lavoro meccanico; Claude verifica la fonte e scrive solo copione.json, seguendo
`scrittura/BIGINO.md` (non tutta `scrittura/`).

    python -m auto_ig.reel nuovo "<tema>" [--data AAAA-MM-GG]
        il tema lo sceglie Claude ogni volta sullo scopo "impara a vestirti" (Antonio, 2026-12-09: il listone delle
        idee è stato eliminato, "lo faremo più dinamico"); crea la cartella con richiesta.yaml e lo scheletro di
        copione.json, stampa il catalogo 3D (set, oggetti, avatar, pose, suoni) e i set degli ultimi reel.
    python -m auto_ig.reel fai <cartella> [--manda] [--ogni 1.2]
        controlla il copione → build → un solo foglio di fotogrammi → (con --manda) Telegram.
        Stampa solo errori, avvisi e la riga "regole: …"; il log intero va in out/build.log.
    python -m auto_ig.reel nuovo "<tema>" --formato pausa
        il gioco da mettere in pausa al fotogramma giusto (Antonio, 2026-12-21): niente copione, le scritte stanno
        in richiesta.yaml → pausa; `fai` chiama auto_ig.pausa (musica, video, foglio) e poi Telegram.
    python -m auto_ig.reel nuovo "<X> contro <Y>" --formato vs
        le fazioni (Antonio, 2026-12-31: "scolpire nella roccia"): copione già con la scaletta, stampa le coppie già fatte.
    python -m auto_ig.reel nuovo "primo appuntamento <posto assurdo>" --formato appuntamento
        il format di Tinder con Leo (Antonio, 2026-12-31): scaletta pronta, quadri in preset/storia2d/cinema.js.
    python -m auto_ig.reel scarta <cartella>
        la fonte non regge: cancella la cartella (solo se il video non è ancora stato fatto).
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

from .copione import MODELLO, modello_appuntamento, modello_vs

ROOT = Path(__file__).resolve().parent.parent
RICHIESTE = ROOT / "richieste"
BLOCCHI = ROOT / "auto_ig" / "video" / "preset" / "blocchi"
PY = sys.executable

RICHIESTA = """\
# Richiesta creata da `python -m auto_ig.reel nuovo`.
# Tema: {idea}
titolo: "{titolo}"
stato: da_fare
richiesta: "fai un video (reel nuovo)"
formato: {formato}
argomento: []
resa: {resa}
mascotte: false
narratore: false
presentatore: false
scena: {scena}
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


def catalogo_2d() -> str:
    """Fondali, personaggi, pose, espressioni e oggetti della scena storia2d (letti dai preset)."""
    d = ROOT / "auto_ig" / "video" / "preset" / "storia2d"
    fon = re.search(r"FONDALI = \{([^}]*)\}", (d / "fondali.js").read_text()).group(1)
    ogg = re.search(r"OGGETTI = \{([^}]*)\}", (d / "fondali.js").read_text()).group(1)
    ric = re.findall(r"^  (\w+):\s+\{", (d / "ricette.js").read_text(), re.M)
    per = (d / "persona.js").read_text()
    pose = re.findall(r"^  (\w+):\s+\{ s:", per, re.M)
    espr = re.findall(r"^  (\w+):\s+\{ ciglia", per, re.M)
    return (f"fondali {fon.strip()} · personaggi {', '.join(ric)} · pose {', '.join(pose)} · espressioni {', '.join(espr)}"
            f" · oggetti {ogg.strip()} · camere largo, figura, mezzoBusto, primoPiano, gruppo, dettaglio, punto"
            " · schema in auto_ig/video/scenes/storia2d.html")


def findings() -> str:
    """Il riassunto dei report con i numeri veri (Antonio, 2026-12-28: "deve essere consultata")."""
    f = ROOT / "findings" / "LEGGIMI.md"
    if not f.exists():
        return ""
    m = re.search(r"<!-- in breve -->\n(.*?)<!-- fine -->", f.read_text(), re.S)
    return m.group(1).strip() if m else ""


def vs_fatti() -> list[str]:
    """Le coppie già usate nel formato vs: non si ripetono."""
    return [d.name[11:] for d in sorted(RICHIESTE.glob("*-contro-*")) if (d / "copione.json").exists()]


def nuovo(a) -> int:
    tema = " ".join(a.tema.split())
    giorno = a.data or (date.today() + timedelta(days=1)).isoformat()
    resa = a.resa
    if a.formato == "vs" and (resa != "2d" or "contro" not in tema.lower().split()):
        raise SystemExit('formato vs: solo 2D, e il tema si scrive "<X> contro <Y>"')
    cartella = RICHIESTE / f"{giorno}-{_slug(tema)}-{resa}"
    if cartella.exists():
        raise SystemExit(f"esiste già: {cartella.relative_to(ROOT)}")
    cartella.mkdir(parents=True)
    formato = a.formato  # il formato lo decide Antonio (07-varieta): di base la storia 3D
    if formato == "pausa":           # il gioco da mettere in pausa (Antonio, 2026-12-21): niente voce né copione
        return nuovo_pausa(tema, cartella)
    (cartella / "richiesta.yaml").write_text(RICHIESTA.format(
        idea=tema, formato=formato, titolo=tema[:90].replace('"', "'"),
        resa=resa, scena="storia2d" if resa == "2d" else "blocchi3d"))
    fatti_vs = [x for x in vs_fatti() if x != cartella.name[11:]] if formato == "vs" else []
    modello = modello_vs() if formato == "vs" else modello_appuntamento() if formato == "appuntamento" else json.loads(json.dumps(MODELLO))
    modello["formato"] = formato
    modello["idea"] = tema
    (cartella / "copione.json").write_text(json.dumps(modello, ensure_ascii=False, indent=2) + "\n")

    rel = cartella.relative_to(ROOT)
    print(f"— findings/LEGGIMI.md —\n{findings()}\n")
    if formato == "vs":
        print("— formato vs: regole in scrittura/BIGINO.md, 'Il formato vs' —\ncoppie già fatte: " + (", ".join(fatti_vs) or "nessuna"))
    print(f"tema: {tema}")
    print(f"cartella: {rel}  (scrivi {rel}/copione.json, poi `python -m auto_ig.reel fai {rel} --manda`)")
    if resa == "2d":                  # 2D illustrato (Antonio, 2026-12-18: via il Roblox)
        print("\n— catalogo 2D (storia2d): " + catalogo_2d())
        return 0
    print("\n— catalogo 3D (usa solo questi; dettagli di un oggetto: grep -n '<nome>' "
          "scrittura/regole/12-regia-frase-per-frase.md) —")
    for k, v in catalogo().items():
        print(f"{k}: {', '.join(v)}")
    print("\n— ultimi reel 3D (cambia set) —")
    for nome, sets, ogg in ultimi_3d():
        print(f"{nome}: set {', '.join(sets)} · oggetti {', '.join(ogg[:6])}")
    return 0


PAUSA = """\
# Formato "pausa" (Antonio, 2026-12-21: "aggiungi il format che ti ho mandato su telegram").
# Il gioco: un loop di pochi secondi, la giacca oscilla e cade giusta sul ragazzo per UN solo fotogramma sulla cassa;
# chi guarda mette in pausa per beccarlo. Niente voce, niente copione. Studio: scrittura/studi/2026-12-21-formato-pausa.md
# Tema: {idea}
titolo: "{titolo}"
stato: da_fare
formato: pausa
filone: pausa
resa: 2d
scena: pausa2d
qualita: alta
pausa:
{pausa}
pubblicazione:
  # prima riga = la sfida; poi il trucco (sulla cassa), la domanda sul tentativo e la regola di stile vera
  caption: |
    Metti in pausa quando la giacca entra. 8 occasioni, e ognuna dura un solo fotogramma.
    Trucco: non guardare la giacca, ascolta. Cade sempre sul colpo di cassa.
    Mandami lo screenshot: ci sei riuscito al primo tentativo, al quinto o al ventesimo?
    #cintre #outfit #stile #giochi #mettiinpausa
"""


def nuovo_pausa(tema: str, cartella: Path) -> int:
    from .pausa import PAUSA_BASE
    righe = "\n".join(f"  {k}: {json.dumps(v, ensure_ascii=False)}" for k, v in PAUSA_BASE.items())
    (cartella / "richiesta.yaml").write_text(PAUSA.format(idea=tema, titolo=tema[:90].replace('"', "'"), pausa=righe))
    rel = cartella.relative_to(ROOT)
    print(f"— findings/LEGGIMI.md —\n{findings()}\n")
    print(f"tema: {tema}")
    print(f"cartella: {rel}  (scrivi le scritte in {rel}/richiesta.yaml → pausa e la caption, "
          f"poi `python -m auto_ig.reel fai {rel} --manda`)")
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
        testo = (cartella / "richiesta.yaml").read_text()
        speciale = "pausa" if "formato: pausa" in testo else "vetrina" if "formato: vetrina" in testo else None
        if speciale:     # il gioco da mettere in pausa (2026-12-21) e i video fissati che presentano l'app (2026-12-21)
            print("build…", flush=True)
            rc, righe = _lancia([f"auto_ig.{speciale}", "crea", rel], log)
            for x in righe:
                if FILTRO.search(x):
                    print(x)
            if rc:
                print(f"build fallito: vedi {rel}/out/build.log")
                return rc
            if a.manda:
                rc, righe = _lancia(["auto_ig.telegram", "manda", rel], log)
                print("telegram: " + ("mandato" if rc == 0 else f"errore, vedi {rel}/out/build.log"))
            return rc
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
        if a.manda:
            rc, righe = _lancia(["auto_ig.telegram", "manda", rel], log)
            print("telegram: " + ("mandato" if rc == 0 else f"errore, vedi {rel}/out/build.log"))
    return rc


def scarta(a) -> int:
    cartella = Path(a.cartella).resolve()
    if (cartella / "out" / "video.mp4").exists():
        raise SystemExit("il video esiste già: non cancello la cartella")
    shutil.rmtree(cartella)
    print(f"cancellata {cartella.relative_to(ROOT)}")
    return 0


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="python -m auto_ig.reel", description=__doc__.split("\n")[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    n = sub.add_parser("nuovo")
    n.add_argument("tema", help="di cosa parla il reel, sempre sullo scopo 'impara a vestirti'")
    n.add_argument("--data", help="data di uscita, default domani")
    n.add_argument("--formato", default="curiosita", help="solo se Antonio lo chiede (vs, appuntamento, quiz, curiosita, serie, pausa…)")
    n.add_argument("--resa", default="2d", choices=["2d", "3d"],
                   help="2d = storia2d illustrata (base dal 2026-12-18: il Roblox non piace più); 3d = blocchi3d")
    f = sub.add_parser("fai"); f.add_argument("cartella")
    f.add_argument("--manda", action="store_true"); f.add_argument("--ogni", type=float, default=1.2)
    s = sub.add_parser("scarta"); s.add_argument("cartella")
    a = ap.parse_args(argv)
    return {"nuovo": nuovo, "fai": fai, "scarta": scarta}[a.cmd](a)


if __name__ == "__main__":
    sys.exit(main())
