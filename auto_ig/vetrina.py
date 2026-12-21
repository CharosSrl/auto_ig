"""Formato "vetrina": i video da fissare in cima al profilo, che presentano l'app Cintre (Antonio, 2026-12-21:
"tre video che dovrò pinare… parlare solamente del prodotto, del problema che vai a risolvere… bello e attraente";
1 = il problema, 2 = come funziona, 3 = esempi pratici, "magari pure simulati, con un po' di video editing").

Scelte di Antonio: voce Corrado (configurazione fissa), look misto (le sue foto in strada con lo screenshot vero
incollato sullo schermo + telefono disegnato a codice dove l'app si usa davvero), 20-30 s, scritte grandi (2-4 parole
per scena: qui sono ammesse perché il video presenta l'app, non è un reel normale).

    python -m auto_ig.vetrina prepara <cartella-sorgenti>   foto e capi ritagliati in video/preset/vetrina/
    python -m auto_ig.vetrina crea <cartella>               voce → musica ed effetti → video → foglio

La richiesta ha `formato: vetrina` e `vetrina: {battute: [...]}`. Ogni battuta: `testo`, `tono` (i quattro di
sempre), `titoli` (scritte grandi, ognuna parte su una `parola`) e `scene` (inquadrature, ognuna parte su una
`parola`; i loro `eventi` partono su una `parola` o `dopo` N secondi dall'inizio dell'inquadratura).
Scena: video/scenes/vetrina2d.html. Tutti i tempi li risolve questo modulo sui tempi veri di whisper, e gli effetti
sonori nascono dagli stessi istanti: immagine e suono non si scollano.
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

import yaml

from . import audio, voce

FPS = 30
VOCE = "elevenlabs-corrado"
ASSET = Path(__file__).resolve().parent / "video" / "preset" / "vetrina"
ARRIVO = 0.42        # un capo che vola nel look atterra ARRIVO s dopo la partenza (stesso numero nella scena)
TONI = ("arrabbiata", "infastidita", "sarcastica", "felice")

# --- asset: foto con lo schermo vero e capi ritagliati dagli screenshot dell'app -----------------------------------
FOTO = [   # foto di Antonio (telefono in mano in strada) → screenshot vero da incollare sullo schermo
    ("Gemini_Generated_Image_62d66fa3fa6ee003.jpeg", "02_look_primavera.png"),
    ("Gemini_Generated_Image_62d66fa3fa6ee003 (1).jpeg", "03_look_dettaglio.png"),
    ("Gemini_Generated_Image_62d66fa3fa6ee003 (2).jpeg", "04_guardaroba.png"),
    ("Gemini_Generated_Image_62d66fa3fa6ee003 (3).jpeg", "07_consigli.png"),
]
SCHERMI = {"look": "02_look_primavera.png", "dettaglio": "03_look_dettaglio.png",
           "guardaroba": "04_guardaroba.png", "consigli": "07_consigli.png"}
SFOCA = {3: (0, 780, 300, 1310)}     # foto 3: la busta col marchio di un negozio, sfocata (niente loghi)
CAPI = {   # nome: (screenshot, riquadro in px dello screenshot a 1185 di larghezza)
    "blazer_salvia": ("03_look_dettaglio.png", (100, 590, 600, 1040)),
    "abito_bianco": ("03_look_dettaglio.png", (480, 695, 1055, 1300)),
    "decollete_bordeaux": ("03_look_dettaglio.png", (770, 1490, 1095, 1740)),
    "blusa_crema": ("02_look_primavera.png", (715, 885, 1010, 1135)),
    "pantaloni_beige": ("02_look_primavera.png", (785, 1112, 965, 1435)),
    "borsa_rosa": ("02_look_primavera.png", (650, 1315, 800, 1450)),
    "mocassini_verdi": ("02_look_primavera.png", (945, 1315, 1100, 1465)),
    "abito_fiori": ("02_look_primavera.png", (175, 1600, 440, 2040)),
    "camicia_oliva": ("02_look_primavera.png", (850, 1600, 1085, 1860)),
    "mocassini_cuoio": ("02_look_primavera.png", (390, 2045, 540, 2160)),
    "borsa_bordeaux": ("02_look_primavera.png", (105, 2010, 230, 2190)),
    "gilet_quadri": ("07_consigli.png", (275, 675, 510, 995)),
    "maglione_verde": ("07_consigli.png", (660, 690, 920, 1000)),
    "borsa_marrone": ("07_consigli.png", (175, 1165, 400, 1375)),
    "cappotto_bordeaux": ("04_guardaroba.png", (80, 800, 365, 1135)),
    "tshirt_petrolio": ("04_guardaroba.png", (810, 800, 1120, 1135)),
    "cappotto_salvia": ("04_guardaroba.png", (440, 1170, 745, 1505)),
    "abito_petrolio": ("04_guardaroba.png", (870, 1170, 1040, 1505)),
    "cappotto_nero": ("04_guardaroba.png", (455, 1540, 730, 1880)),
    "abito_velluto": ("04_guardaroba.png", (435, 1915, 750, 2255)),
    "trench_beige": ("04_guardaroba.png", (810, 1910, 1115, 2250)),
}
CAPI_CHIARI = ("abito_bianco", "gilet_quadri", "blusa_crema", "cappotto_salvia")   # fondo e capo quasi uguali
SENZA_BUCHI = ("abito_bianco", "blusa_crema")


def _schermo_nella_foto(a):
    """I 4 angoli (alto-sx, alto-dx, basso-dx, basso-sx) dello schermo bianco del telefono nella foto: rette
    stimate sui 4 lati (gli angoli veri sono arrotondati, le rette li ricostruiscono a spigolo)."""
    import numpy as np
    from scipy import ndimage as nd
    mx, mn = a.max(2), a.min(2)
    m = nd.binary_fill_holes(nd.binary_closing((mn > 222) & (mx - mn < 22), iterations=6))
    lab, k = nd.label(m)
    r = lab == int(np.argmax(nd.sum(m, lab, range(1, k + 1)))) + 1
    ys, xs = np.nonzero(r)
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    L, R, T, B = [], [], [], []
    for y in range(int(y0 + 0.15 * (y1 - y0)), int(y0 + 0.7 * (y1 - y0)), 4):
        row = np.nonzero(r[y])[0]
        if len(row):
            L.append((row.min(), y)); R.append((row.max(), y))
    for x in range(int(x0 + 0.25 * (x1 - x0)), int(x0 + 0.75 * (x1 - x0)), 4):
        col = np.nonzero(r[:, x])[0]
        if len(col):
            T.append((x, col.min())); B.append((x, col.max()))
    B = np.array(B); B = B[B[:, 1] >= np.percentile(B[:, 1], 60)]      # sotto: la barra delle schede fa buchi

    def retta(p):
        p = np.asarray(p, float); c = p.mean(0); d = np.linalg.svd(p - c)[2][0]; n = np.array([-d[1], d[0]])
        return np.array([n[0], n[1], -n @ c])

    def incrocio(a_, b_):
        x = np.cross(a_, b_); return x[:2] / x[2]
    lL, lR, lT, lB = map(retta, (L, R, T, B))
    return [incrocio(lT, lL), incrocio(lT, lR), incrocio(lB, lR), incrocio(lB, lL)]


def _prospettiva(dst, src):
    import numpy as np
    A, b = [], []
    for (x, y), (u, v) in zip(dst, src):
        A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; b += [u, v]
    return tuple(np.linalg.solve(np.array(A, float), np.array(b, float)))


def prepara(sorgenti: Path, log=print) -> None:
    """Dalle immagini di Antonio: foto0-3.jpg (screenshot vero sullo schermo, le mani davanti restano davanti),
    gli schermi puliti e i capi ritagliati (png trasparenti) in video/preset/vetrina/."""
    import numpy as np
    from PIL import Image, ImageDraw, ImageFilter
    from scipy import ndimage as nd
    (ASSET / "capi").mkdir(parents=True, exist_ok=True)
    for i, (foto, shot) in enumerate(FOTO):
        im = Image.open(sorgenti / foto).convert("RGB"); a = np.asarray(im).astype(float)
        q = _schermo_nella_foto(a.astype(int))
        sc = Image.open(sorgenti / shot).convert("RGB"); sw, sh = sc.size
        al = Image.new("L", (sw, sh), 0)
        ImageDraw.Draw(al).rounded_rectangle([0, 0, sw - 1, sh - 1], radius=int(sw * 0.14), fill=255)
        c = _prospettiva(q, [(0, 0), (sw, 0), (sw, sh), (0, sh)])
        w = np.asarray(sc.transform(im.size, Image.PERSPECTIVE, c, Image.BICUBIC)).astype(float) * 0.985
        wa = np.asarray(al.transform(im.size, Image.PERSPECTIVE, c, Image.BICUBIC)).astype(float) / 255
        R, G, B = a[..., 0], a[..., 1], a[..., 2]
        pelle = (R > 110) & (R > G + 12) & (G > B) & (R - B > 35)                 # dita davanti allo schermo
        pelle = nd.binary_dilation(nd.binary_opening(pelle, iterations=2), iterations=3)
        occ = np.asarray(Image.fromarray((pelle * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.5))) / 255
        alfa = wa * (1 - occ)
        alfa = np.asarray(Image.fromarray((alfa * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))) / 255
        out = Image.fromarray((a * (1 - alfa[..., None]) + w * alfa[..., None]).clip(0, 255).astype(np.uint8))
        if i in SFOCA:
            box = SFOCA[i]
            out.paste(out.crop(box).filter(ImageFilter.GaussianBlur(28)), box[:2])
        out.save(ASSET / f"foto{i}.jpg", quality=90)
        log(f"foto{i}: schermo {[tuple(int(v) for v in p) for p in q]}")
    for nome, file in SCHERMI.items():
        Image.open(sorgenti / file).convert("RGB").save(ASSET / f"schermo_{nome}.jpg", quality=92)
    k = 1206 / 1185
    for nome, (file, box) in CAPI.items():
        a = np.asarray(Image.open(sorgenti / file).convert("RGB").crop(tuple(int(v * k) for v in box))).astype(float)
        bordo = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
        d = np.abs(a - np.median(bordo, 0)).max(2)
        soglia = 14 if nome in CAPI_CHIARI else 34                               # ombre grigie = fondo
        fondo = (d < 10) | ((d < soglia) & (a.max(2) - a.min(2) < 14))
        lab, _ = nd.label(fondo)
        esterno = np.isin(lab, list(set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}))
        pieno = nd.binary_opening(nd.binary_fill_holes(~esterno), iterations=2)
        lab2, n2 = nd.label(pieno)
        if n2 > 1:                       # via i pezzi dei capi vicini che entrano nel riquadro
            sz = nd.sum(pieno, lab2, range(1, n2 + 1)); big = int(np.argmax(sz)) + 1
            tocca = set(np.unique(np.concatenate([lab2[0], lab2[-1], lab2[:, 0], lab2[:, -1]])))
            pieno = np.isin(lab2, [j + 1 for j, v in enumerate(sz) if v >= 0.2 * sz.max() and (j + 1 == big or j + 1 not in tocca)])
        if nome not in SENZA_BUCHI:      # manici e scolli: il fondo dentro resta trasparente
            labf, nf = nd.label(fondo & ~esterno)
            if nf:
                szf = nd.sum(fondo & ~esterno, labf, range(1, nf + 1))
                pieno &= ~nd.binary_dilation(np.isin(labf, [j + 1 for j, v in enumerate(szf) if v > 250]), iterations=1)
        pieno = nd.binary_erosion(pieno, iterations=1)
        rgba = Image.fromarray(a.astype(np.uint8)).convert("RGBA")
        rgba.putalpha(Image.fromarray((pieno * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.0)))
        rgba = rgba.crop(rgba.getbbox())
        s = 520 / max(rgba.size)
        rgba.resize((max(1, int(rgba.width * s)), max(1, int(rgba.height * s))), Image.LANCZOS).save(ASSET / "capi" / f"{nome}.png")
    (ASSET / "capi.json").write_text(json.dumps(sorted(CAPI)))
    log(f"capi ritagliati: {len(CAPI)} → {ASSET / 'capi'}")


# --- tempi sulle parole ----------------------------------------------------------------------------------------------
def _n(w: str) -> str:
    return re.sub(r"[^\wàèéìòù]", "", w.lower().split("'")[-1])


class Cursore:
    """Trova la parola `p` nella frase, andando sempre avanti (la stessa parola ripetuta = la volta dopo)."""
    def __init__(self, frase):
        self.f, self.i = frase, 0

    def t(self, p: str | None, dopo: float = 0.0, base: float | None = None) -> float:
        if not p:
            return (self.f.words[0].start if base is None else base) + dopo
        cerca = _n(p)
        for j in range(self.i, len(self.f.words)):
            if _n(self.f.words[j].text).startswith(cerca):
                self.i = j
                return self.f.words[j].start + dopo
        raise ValueError(f"parola '{p}' non trovata (dopo la posizione {self.i}) in: {self.f.text}")


def piano(battute: list[dict], frasi: list, durata: float) -> dict:
    """Inquadrature e scritte con i tempi assoluti; gli eventi dentro le inquadrature pure."""
    shots, titoli = [], []
    for b, f in zip(battute, frasi):
        for x in b.get("titoli") or []:
            titoli.append({**{k: v for k, v in x.items() if k != "parola"}, "t0": round(Cursore(f).t(x.get("parola")), 3)})
        cur = Cursore(f)
        for s in b.get("scene") or []:
            t0 = cur.t(s.get("parola"))
            sh = {k: v for k, v in s.items() if k not in ("parola", "eventi")}
            sh["t0"] = round(max(0.0, t0 - 0.06) if shots else 0.0, 3)      # lo stacco un filo prima della parola
            ev, ce = [], Cursore(f)
            ce.i = cur.i
            for e in s.get("eventi") or []:
                te = ce.t(e.get("parola"), float(e.get("dopo", 0)), base=sh["t0"]) if e.get("parola") else sh["t0"] + float(e.get("dopo", 0))
                ev.append({**{k: v for k, v in e.items() if k not in ("parola", "dopo")}, "t": round(te, 3)})
            sh["eventi"] = sorted(ev, key=lambda e: e["t"])
            shots.append(sh)
    shots.sort(key=lambda s: s["t0"])
    titoli.sort(key=lambda s: s["t0"])
    if titoli and titoli[0]["t0"] < 0.2:
        titoli[0]["t0"] = 0.0           # il fotogramma 0, muto, ha già la scritta che pone la domanda
    for a, b in zip(shots, shots[1:] + [None]):
        a["t1"] = b["t0"] if b else durata
    for a, b in zip(titoli, titoli[1:] + [None]):
        a["t1"] = b["t0"] if b else durata
    for s in shots:                     # animazioni a raffica: gli istanti li fissa qui, così suono e immagine coincidono
        ev = s["eventi"]
        if s["tipo"] == "armadio":
            ev += [{"tipo": "fuori", "capo": c, "i": i, "t": round(s["t0"] - 0.3 + i * 0.13, 3)}
                   for i, c in enumerate(s.get("capi") or [])]
        if s["tipo"] == "cambio":
            fine = next((e["t"] for e in ev if e["tipo"] == "stesse"), s["t1"])
            da_sotto = next((e["t"] for e in ev if e["tipo"] == "sotto_via"), fine)
            ogni = float(s.get("ogni", 0.55))
            for parte, t0 in (("sopra", s["t0"] + 0.05), ("sotto", da_sotto)):
                lista, k, t = s.get(parte) or [], 0, t0
                while lista and t < fine - 0.15:
                    ev.append({"tipo": parte, "capo": lista[k % len(lista)], "t": round(t, 3)}); k += 1; t += ogni
        s["eventi"] = sorted(ev, key=lambda e: e["t"])
    return {"durata": durata, "shots": shots, "titoli": titoli, "arrivo": ARRIVO}


def suoni(p: dict) -> list[tuple[float, str, dict]]:
    """Un suono per ogni cosa che succede a schermo, nello stesso istante."""
    ev: list[tuple[float, str, dict]] = []
    for i, s in enumerate(p["shots"]):
        if i:
            ev.append((s["t0"], "swish", {"liv": 0.8}))
        for e in s["eventi"]:
            tipo = e.get("tipo")
            if tipo == "tap":
                ev.append((e["t"], "tic", {"liv": 1.2}))
            elif tipo == "vai":
                ev.append((e["t"], "swish", {"liv": 0.6, "semitoni": 3}))
            elif tipo == "capo":                                   # un capo vola nel look: pop all'arrivo
                ev.append((e["t"] + ARRIVO, "pop_morbido", {"liv": 1.0, "semitoni": (len(ev) % 4) * 2}))
            elif tipo == "scatto":
                ev.append((e["t"], "scatto", {"liv": 1.3}))
            elif tipo in ("luce", "cuore", "conta"):
                ev.append((e["t"], "ding", {"liv": 0.8}))
            elif tipo == "timbro":
                ev.append((e["t"], "timbro", {"liv": 1.0}))
            elif tipo == "fuori" and e["i"] % 2 == 0:
                ev.append((e["t"] + 0.62, "pop_morbido", {"liv": 0.9, "semitoni": (e["i"] % 6) - 2}))
            elif tipo in ("sopra", "sotto"):
                ev.append((e["t"], "stoffa", {"liv": 0.7, "durata": 0.3}))
            elif tipo == "stesse":
                ev.append((e["t"], "ding", {"liv": 0.9}))
            elif tipo == "vola":
                ev.append((e["t"], "swish", {"liv": 0.7, "semitoni": 4}))
            elif tipo == "rosso":
                ev.append((e["t"], "boing", {"liv": 0.8}))
    for t in p["titoli"]:
        ev.append((t["t0"], "pop", {"liv": 0.5, "semitoni": 5}))
    ev.sort(key=lambda e: e[0])
    tenuti: list = []
    for e in ev:                       # due suoni a meno di 0,09 s si pestano: tiene il primo
        if not tenuti or e[0] - tenuti[-1][0] >= 0.09:
            tenuti.append(e)
    return tenuti


def _controlla(data: dict) -> list[dict]:
    bat = (data.get("vetrina") or {}).get("battute") or []
    if not bat:
        raise ValueError("vetrina.battute vuoto")
    for i, b in enumerate(bat, 1):
        if b.get("tono") not in TONI:
            raise ValueError(f"battuta {i}: tono {b.get('tono')!r} (solo {', '.join(TONI)})")
    if bat[0]["tono"] != "arrabbiata":
        raise ValueError("la prima battuta (gancio) ha tono arrabbiata")
    if not (bat[0].get("scene") or [{}])[0]:
        raise ValueError("la prima battuta deve aprire con una scena")
    return bat


def foglio(video: Path, durata: float, out: Path) -> Path:
    tempi = [round(x * 0.5, 2) for x in range(int(durata * 2))]
    sel = "+".join(f"eq(n,{round(t * FPS)})" for t in tempi)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-vf",
                    f"select='{sel}',scale=216:-1,tile=8x{-(-len(tempi) // 8)}", "-vsync", "0", "-frames:v", "1", str(out)],
                   check=True)
    return out


def crea(cartella: Path, log=print, solo_video: bool = False) -> Path:
    from .musica import sintesi
    from .video import render
    data = yaml.safe_load((cartella / "richiesta.yaml").read_text()) or {}
    if data.get("formato") != "vetrina":
        raise ValueError(f"{cartella.name}: non è un video 'vetrina'")
    bat = _controlla(data)
    out = cartella / "out"; out.mkdir(exist_ok=True)
    wav, tempi = out / "voce.wav", out / "tempi.json"
    if solo_video and tempi.exists():           # rifà solo immagini e mix, senza ripagare la voce
        frasi = [voce.Sentence(s["text"], s["start"], s["end"], [voce.Word(**w) for w in s["words"]], s.get("tone", ""))
                 for s in json.loads(tempi.read_text())]
        durata = round(frasi[-1].end + voce.TAIL, 2)
    else:
        frasi, durata = voce.speak([{"testo": b["testo"], "tono": b["tono"]} for b in bat], wav, VOCE)
        tempi.write_text(json.dumps(voce.timings_dict(frasi), indent=2, ensure_ascii=False))
    durata = round(durata + 0.3, 2)
    if not 15 <= durata <= 35:
        log(f"avviso durata: {durata:.1f} s (Antonio ha scelto 20-30 s)")
    p = piano(bat, frasi, durata)
    ev = suoni(p)
    seme = sintesi.seme_da(cartella.name)
    mix = audio.mix(wav, [], durata, out / "mix.wav", musica=True, sfx=True, eventi=ev, stile="curioso",
                    sezioni={"risposta": frasi[-1].start}, seme=seme)
    ass = out / "sottotitoli.ass"
    ass.write_text(voce.build_ass(frasi, highlight="#FF4F9A", blocco=True, margin_centro=True))
    (out / "piano.json").write_text(json.dumps(p, indent=1, ensure_ascii=False))
    render("vetrina2d", {"piano": json.dumps(p, ensure_ascii=False, separators=(",", ":"))}, seconds=durata,
           out_dir=out, audio=mix, ass=ass, name="video", quality=data.get("qualita", "alta"), log=log)
    f = foglio(out / "video.mp4", durata, out / "fotogrammi.jpg")
    log(f"regole: vetrina · {durata:.1f} s · voce {VOCE} (config fissa) · {len(p['shots'])} inquadrature, "
        f"{len(p['titoli'])} scritte · {len(ev)} suoni · musica sintesi curioso, drop sull'ultima frase")
    log(f"Video: {out / 'video.mp4'}")
    log(f"Provini: {f}")
    return out / "video.mp4"


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="python -m auto_ig.vetrina", description=__doc__.split("\n")[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    pr = sub.add_parser("prepara"); pr.add_argument("sorgenti")
    c = sub.add_parser("crea"); c.add_argument("cartella"); c.add_argument("--solo-video", action="store_true")
    a = ap.parse_args(argv)
    if a.cmd == "prepara":
        prepara(Path(a.sorgenti))
    else:
        crea(Path(a.cartella).resolve(), solo_video=a.solo_video)
    return 0


if __name__ == "__main__":
    sys.exit(main())
