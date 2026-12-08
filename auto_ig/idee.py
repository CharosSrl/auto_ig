"""Il listone delle idee video (Antonio, 2026-12-03: "almeno 700 idee… te le segni su un foglio e poi per ogni
generazione ne scegli una a caso").

Il foglio è `scrittura/idee/idee.csv` (si apre con LibreOffice / Google Fogli). Colonne:
  id, categoria, idea, formato (suggerito), fonte (da VERIFICARE prima del copione), stato, data, cartella, nota
  stato: libera | estratta | fatta | scartata

    python -m auto_ig.idee estrai [--categoria X] [--formato Y]   # una idea libera a caso → stato "estratta"
    python -m auto_ig.idee fatta <id> <cartella>                   # il reel è fatto
    python -m auto_ig.idee scarta <id> "<motivo>"                  # il fatto non regge alla verifica, o è un doppione
    python -m auto_ig.idee libera <id>                             # rimettila nel mucchio
    python -m auto_ig.idee conta                                   # quante per categoria e stato

Dal 2026-12-07 si pesca prima dalla categoria `tu` (PRIMA_PERSONA): temi che toccano il viewer in prima persona,
"cosa cazzo succede se indossi la stessa scarpa tre volte di fila", "stai sprecando soldi…" (Antonio: "questi sono
i temi che devono andare forte… magari si scocciano di sentire la storia della maglietta gialla di Bruce Lee").
Finite quelle, l'estrazione evita le categorie degli ultimi 3 reel estratti o fatti (07-varieta). L'idea è solo lo spunto: il fatto
va verificato con la fonte (04-fatti-e-fonti) e il formato lo decide Antonio se lo dice; se no si alterna.
"""
from __future__ import annotations

import argparse
import csv
import random
import re
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FOGLIO = ROOT / "scrittura" / "idee" / "idee.csv"
CAMPI = ["id", "categoria", "idea", "formato", "fonte", "stato", "data", "cartella", "nota"]
STATI = ("libera", "estratta", "fatta", "scartata")
PRIMA_PERSONA = "tu"  # Antonio 2026-12-07: il viewer coinvolto in prima persona viene prima di tutto


def leggi(f: Path = FOGLIO) -> list[dict]:
    with f.open(encoding="utf-8", newline="") as h:
        return [dict(r) for r in csv.DictReader(h)]


def scrivi(righe: list[dict], f: Path = FOGLIO) -> None:
    tmp = f.with_suffix(".tmp")
    with tmp.open("w", encoding="utf-8", newline="") as h:
        w = csv.DictWriter(h, fieldnames=CAMPI)
        w.writeheader()
        for r in righe:
            w.writerow({k: r.get(k, "") for k in CAMPI})
    tmp.replace(f)


def _trova(righe: list[dict], id_: str) -> dict:
    for r in righe:
        if r["id"] == str(id_):
            return r
    raise SystemExit(f"idea {id_} non trovata")


def _data(r: dict) -> str:
    """Data dell'idea; se manca, quella nel nome della cartella del reel (richieste/AAAA-MM-GG-…)."""
    if r.get("data"):
        return r["data"]
    m = re.search(r"(\d{4}-\d{2}-\d{2})", r.get("cartella") or "")
    return m.group(1) if m else ""


def recenti(righe: list[dict], n: int = 3) -> list[str]:
    """Categorie degli ultimi n REEL (estratte o fatte, per data). Un reel che ha usato due idee (stessa cartella)
    conta una volta sola: prima due idee dello stesso reel riempivano due dei tre posti. Palestra 2026-12-03: le idee
    fatte senza data erano invisibili e la varietà vedeva solo l'ultima categoria."""
    reel: dict[str, tuple[str, int, set]] = {}
    for i, r in enumerate(righe):
        if r["stato"] not in ("estratta", "fatta") or not (d := _data(r)):
            continue
        k = r.get("cartella") or f"#{r['id']}"
        d0, i0, cat = reel.get(k, (d, i, set()))
        reel[k] = (max(d0, d), max(i0, i), cat | {r["categoria"]})
    ultimi = sorted(reel.values(), key=lambda x: (x[0], x[1]))[-n:]
    return sorted({c for _, _, cat in ultimi for c in cat})


def estrai(righe: list[dict], categoria: str | None = None, formato: str | None = None,
           rng: random.Random | None = None, oggi: str | None = None) -> dict:
    rng = rng or random.Random()
    libere = [r for r in righe if r["stato"] == "libera"
              and (not categoria or r["categoria"] == categoria) and (not formato or r["formato"] == formato)]
    if not libere:
        raise SystemExit("nessuna idea libera con questi filtri")
    if not categoria and any(r["categoria"] == PRIMA_PERSONA for r in libere):
        libere = [r for r in libere if r["categoria"] == PRIMA_PERSONA]
    elif not categoria:
        evita = set(recenti(righe))
        altre = [r for r in libere if r["categoria"] not in evita]
        libere = altre or libere
    r = rng.choice(libere)
    r["stato"], r["data"] = "estratta", oggi or date.today().isoformat()
    return r


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    e = sub.add_parser("estrai"); e.add_argument("--categoria"); e.add_argument("--formato")
    f = sub.add_parser("fatta"); f.add_argument("id"); f.add_argument("cartella")
    s = sub.add_parser("scarta"); s.add_argument("id"); s.add_argument("motivo")
    lb = sub.add_parser("libera"); lb.add_argument("id")
    sub.add_parser("conta")
    a = ap.parse_args()
    righe = leggi()
    if a.cmd == "estrai":
        r = estrai(righe, a.categoria, a.formato)
        scrivi(righe)
        print(f"idea {r['id']} [{r['categoria']} · {r['formato']}]: {r['idea']}\nfonte da verificare: {r['fonte']}")
        if r["nota"]:
            print(f"nota: {r['nota']}")
    elif a.cmd == "fatta":
        r = _trova(righe, a.id); r.update(stato="fatta", cartella=a.cartella, data=r["data"] or date.today().isoformat())
        scrivi(righe); print(f"idea {a.id} fatta → {a.cartella}")
    elif a.cmd == "scarta":
        r = _trova(righe, a.id); r.update(stato="scartata", nota=a.motivo); scrivi(righe); print(f"idea {a.id} scartata")
    elif a.cmd == "libera":
        r = _trova(righe, a.id); r.update(stato="libera", data="", cartella=""); scrivi(righe); print(f"idea {a.id} di nuovo libera")
    else:
        from collections import Counter
        cat = Counter(r["categoria"] for r in righe if r["stato"] == "libera")
        st = Counter(r["stato"] for r in righe)
        print(f"{len(righe)} idee · " + " · ".join(f"{s} {st.get(s, 0)}" for s in STATI))
        print("libere per categoria: " + ", ".join(f"{c} {n}" for c, n in cat.most_common()))


if __name__ == "__main__":
    main()
