"""Video da scene three.js: render deterministico fotogramma per fotogramma -> mp4 per Reels.

    python -m auto_ig.video particelle --testo "Ciao" --durata 8
    python -m auto_ig.video testo --testo "..." --coda "2026-12-01T18:00:00+01:00" --caption "..."

Chrome (di sistema) headless disegna la scena; i JPEG vanno in ffmpeg via pipe.
Uscita: media/reel-<scena>-<data>.mp4 (1080x1920, H.264, 30 fps, audio AAC muto) + copertina .jpg.
"""
from __future__ import annotations

import base64
import functools
import re
import http.server
import subprocess
import threading
import urllib.parse
from datetime import datetime
from pathlib import Path
from typing import Callable

from ..config import MEDIA_DIR

VIDEO_DIR = Path(__file__).resolve().parent
SCENES_DIR = VIDEO_DIR / "scenes"
W, H = 1080, 1920
FPS = 30
MAX_SECONDS = 90


def scenes() -> list[str]:
    return sorted(p.stem for p in SCENES_DIR.glob("*.html"))


def ffmpeg_cmd(out: Path, fps: int = FPS, audio: Path | None = None, ass: Path | None = None,
               seconds: float | None = None, quality: str = "alta") -> list[str]:
    """Specifiche Reels: H.264 yuv420p, 30 fps, AAC 48 kHz, moov all'inizio (faststart).
    audio: voce (wav) allungata con silenzio fino alla fine del video; senza audio traccia muta.
    ass: sottotitoli disegnati sul video (libass). ffmpeg va lanciato con cwd = ass.parent:
    nel filtro passa solo il nome del file (niente escape di percorsi).
    quality="alta": i fotogrammi arrivano a 2160x3840 e vengono ridotti a 1080x1920 (lanczos)."""
    cmd = ["ffmpeg", "-y", "-loglevel", "error",
           "-f", "image2pipe", "-framerate", str(fps), "-c:v", "mjpeg", "-i", "-"]
    if audio:
        cmd += ["-i", str(audio)]
        a_filter = "[1:a]aresample=48000,aformat=channel_layouts=stereo,apad[a]"
    else:
        cmd += ["-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo"]
        a_filter = "[1:a]anull[a]"
    if ass and not re.fullmatch(r"[A-Za-z0-9._-]+", ass.name):
        raise ValueError(f"Nome file sottotitoli non valido: {ass.name}")
    steps = [f"scale={W}:{H}:flags=lanczos"] + ([f"ass={ass.name}"] if ass else [])
    v_filter = f"[0:v]{','.join(steps)}[v]"
    crf, maxrate = ("18", "8M") if quality == "alta" else ("21", "6M")
    # -t: durata esatta (con filter_complex -shortest non ferma apad, che è infinito)
    cmd += ["-filter_complex", f"{v_filter};{a_filter}", "-map", "[v]", "-map", "[a]", "-shortest",
            *(["-t", f"{seconds:.3f}"] if seconds else []),
            "-c:v", "libx264", "-preset", "medium", "-crf", crf, "-maxrate", maxrate, "-bufsize", "16M",
            "-profile:v", "high",
            "-pix_fmt", "yuv420p", "-r", str(fps),
            "-c:a", "aac", "-b:a", "128k", "-ar", "48000",
            "-movflags", "+faststart", str(out)]
    return cmd


# Backend WebGL per Chrome headless, in ordine di preferenza. La GPU Intel (Vulkan) è ~7x più veloce
# di SwiftShader (CPU); se la GPU non c'è o non risponde si torna a SwiftShader.
BACKENDS = {
    "gpu-vulkan": ["--use-angle=vulkan", "--enable-features=Vulkan", "--enable-gpu", "--ignore-gpu-blocklist"],
    "gpu-gl": ["--use-angle=gl", "--enable-gpu", "--ignore-gpu-blocklist"],
    "cpu": ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
}
_RENDERER_JS = """() => { const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return ''; const e = gl.getExtension('WEBGL_debug_renderer_info');
  return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'sconosciuto'; }"""


def launch_browser(pw, log: Callable[[str], None] = lambda m: None):
    """Avvia Chrome headless col miglior backend disponibile. Ritorna (browser, nome backend)."""
    for name, args in BACKENDS.items():
        try:
            browser = pw.chromium.launch(channel="chrome", headless=True, args=args)
        except Exception as e:
            log(f"backend {name}: avvio fallito ({str(e)[:80]})")
            continue
        page = browser.new_page()
        gpu = page.evaluate(_RENDERER_JS)
        page.close()
        if name == "cpu" or (gpu and "SwiftShader" not in gpu):
            log(f"backend {name}: {gpu}")
            return browser, name
        log(f"backend {name}: non disponibile ({gpu or 'niente WebGL'})")
        browser.close()
    raise RuntimeError("Nessun backend WebGL disponibile")


class _QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def _serve(directory: Path) -> tuple[http.server.ThreadingHTTPServer, int]:
    """Server locale per le scene (i moduli ES non si caricano da file://)."""
    handler = functools.partial(_QuietHandler, directory=str(directory))
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, srv.server_address[1]


VUOTO_MIN_S = 1.0     # una scena vuota che dura meno di così è un passaggio, non annoia


def _avvisi_ritmo(page, log: Callable[[str], None], passo: float | None) -> None:
    """Ritmo e riempimento dei reel 3D (Antonio, 2026-12-06: "le persone non rimangono… si annoiano… se in una scena
    ci sono poche cose sullo schermo, fai vedere qualcos'altro, tipo un primo piano"). `passo` = 1/fps nel video,
    None nei provini (un fotogramma ogni mezzo secondo circa)."""
    for f in page.evaluate("window.fermi || []"):
        log(f"avviso camera ferma: frase {f['frase']}, {f['tipo']} su {f['chi'] or '?'} per {f['a'] - f['da']:.1f} s "
            f"({f['da']:.1f}–{f['a']:.1f} s): serve uno stacco ogni 2-3 s (primo piano, dettaglio, dal basso)")
    for f in page.evaluate("window.rapidi || []"):
        log(f"avviso stacco rapido: frase {f['frase']}, {f['tipo']} su {f['chi'] or '?'} dura solo {f['a'] - f['da']:.1f} s "
            f"({f['da']:.1f}–{f['a']:.1f} s): almeno 1,5 s per inquadratura, se no non si capisce (16-ritmo)")
    coperti = page.evaluate("window.coperti || []")
    for cosa in sorted({c["cosa"] for c in coperti}):
        ts = [c["t"] for c in coperti if c["cosa"] == cosa]
        if (len(ts) * (passo or 0.5)) >= 0.4:
            log(f"avviso coperto: {cosa} a {ts[0]:.1f}–{ts[-1]:.1f} s: sposta chi sta davanti o cambia angolo")
    vuoti = page.evaluate("window.vuoti || []")
    gap = (passo or 0.5) * 1.6
    gruppi: list[list[dict]] = []
    for v in vuoti:
        if gruppi and v["t"] - gruppi[-1][-1]["t"] <= gap and v["cosa"] == gruppi[-1][-1]["cosa"]:
            gruppi[-1].append(v)
        else:
            gruppi.append([v])
    for g in gruppi:
        dura = g[-1]["t"] - g[0]["t"] + (passo or 0.5)
        if (dura >= VUOTO_MIN_S) if passo else len(g) >= 2:     # nei provini (radi) almeno due fotogrammi di fila
            alto = min(x["alto"] for x in g)
            log(f"avviso scena vuota: {g[0]['cosa']} a {g[0]['t']:.1f}–{g[-1]['t']:.1f} s, il soggetto prende solo il "
                f"{alto * 100:.0f} % dell'altezza: stacca su un primo piano, un dettaglio o una grafica")


def render(scene: str, params: dict | None = None, seconds: float = 8, out_dir: Path = MEDIA_DIR,
           fps: int = FPS, progress: Callable[[int, int], None] | None = None,
           audio: Path | None = None, ass: Path | None = None, name: str | None = None,
           quality: str = "alta", log: Callable[[str], None] = lambda m: None) -> tuple[str, str]:
    """Renderizza la scena. Ritorna (nome mp4, nome copertina jpg) dentro out_dir.
    Con audio/ass aggiunge voce e sottotitoli; `name` fissa il nome dei file (senza estensione)."""
    if scene not in scenes():
        raise ValueError(f"Scena '{scene}' inesistente. Disponibili: {', '.join(scenes())}")
    if not 3 <= seconds <= MAX_SECONDS:
        raise ValueError(f"Durata tra 3 e {MAX_SECONDS} secondi")
    params = {k: v for k, v in (params or {}).items() if v not in (None, "")}
    if quality not in ("alta", "bozza"):
        raise ValueError("qualità: alta | bozza")
    params.update(render="1", durata=str(seconds), qualita=quality)
    from playwright.sync_api import sync_playwright   # import qui: serve solo per il render

    out_dir.mkdir(parents=True, exist_ok=True)
    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    base = name or f"reel-{scene}-{stamp}"
    mp4, cover = out_dir / f"{base}.mp4", out_dir / f"{base}.jpg"
    frames = int(round(seconds * fps))
    cover_frame = min(frames - 1, int(fps * min(2.5, seconds / 2)))

    srv, port = _serve(VIDEO_DIR)
    mp4, cover = mp4.resolve(), cover.resolve()
    audio = audio.resolve() if audio else None
    ff = subprocess.Popen(ffmpeg_cmd(mp4, fps, audio, ass, frames / fps, quality), stdin=subprocess.PIPE, stderr=subprocess.PIPE,
                          cwd=ass.parent if ass else None)
    try:
        with sync_playwright() as pw:
            browser, backend = launch_browser(pw, log)
            page = browser.new_page(viewport={"width": W, "height": H})
            errors: list[str] = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(f"http://127.0.0.1:{port}/scenes/{scene}.html?{urllib.parse.urlencode(params)}")
            try:
                page.wait_for_function("window.sceneReady === true", timeout=20_000)
            except Exception:
                raise RuntimeError(f"La scena non si è caricata: {'; '.join(errors) or 'timeout'}")
            for i in range(frames):
                data_url = page.evaluate("t => window.grabFrame(t)", i / fps)
                jpg = base64.b64decode(data_url.split(",", 1)[1])
                ff.stdin.write(jpg)
                if progress:
                    progress(i + 1, frames)
            # zona sicura (2026-11-30): oggetti rimasti tagliati anche dopo che la camera si è allontanata
            tagliati = page.evaluate("window.tagliati || []")
            for cosa in sorted({c for x in tagliati for c in x["cosa"]}):
                ts = [x["t"] for x in tagliati if cosa in x["cosa"]]
                log(f"avviso inquadratura: {cosa} tagliato in {len(ts)} fotogrammi ({ts[0]:.1f}–{ts[-1]:.1f} s)")
            # compenetrazioni persona↔persona/oggetto/set (preset/blocchi/collisioni.js, Antonio 2026-12-05)
            dentro = page.evaluate("window.compenetrati || []")
            for cosa in sorted({c for x in dentro for c in x["cosa"]}):
                ts = [x["t"] for x in dentro if cosa in x["cosa"]]
                log(f"avviso compenetrazione: {cosa} in {len(ts)} fotogrammi ({ts[0]:.1f}–{ts[-1]:.1f} s)")
            # scritte di cartelli ed etichette che non ci stavano (preset/blocchi/scritte.js, Antonio 2026-12-05)
            for msg in page.evaluate("window.avvisiScritte || []"):
                log(f"avviso scritta: {msg}")
            _avvisi_ritmo(page, log, 1 / fps)
            browser.close()
        ff.stdin.close()
        if ff.wait(timeout=300) != 0:
            raise RuntimeError(f"ffmpeg: {ff.stderr.read().decode()[-500:]}")
        # copertina presa dal video finale: dimensione giusta e include il testo
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{cover_frame / fps:.2f}",
                       "-i", str(mp4), "-frames:v", "1", "-q:v", "2", str(cover)], check=True)
        log(f"render: {frames} fotogrammi, backend {backend}, qualità {quality}")
    except BaseException:
        ff.kill()
        mp4.unlink(missing_ok=True)
        cover.unlink(missing_ok=True)
        raise
    finally:
        srv.shutdown()
    return mp4.name, cover.name


def probe(path: Path) -> dict:
    """Info essenziali sul video (per verifiche)."""
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries",
                          "stream=codec_name,width,height,r_frame_rate,pix_fmt:format=duration",
                          "-of", "default=nw=1", str(path)], capture_output=True, text=True).stdout
    info: dict = {}
    for line in out.splitlines():
        k, _, v = line.partition("=")
        info.setdefault(k, []).append(v)
    return {k: v if len(v) > 1 else v[0] for k, v in info.items()}


def render_fotogrammi(scene: str, params: dict, seconds: float, tempi: list[float], out_dir: Path,
                      quality: str = "bozza", log: Callable[[str], None] = lambda m: None) -> list[Path]:
    """Solo alcuni fotogrammi (palestra 2026-12-03): f000.jpg, f001.jpg… in out_dir, ai tempi dati, senza ffmpeg né
    audio. Stampa anche gli avvisi inquadratura dei fotogrammi fatti. Per controllare una regia in un minuto."""
    from playwright.sync_api import sync_playwright
    params = {k: v for k, v in (params or {}).items() if v not in (None, "")}
    params.update(render="1", durata=str(seconds), qualita=quality)
    out_dir.mkdir(parents=True, exist_ok=True)
    srv, port = _serve(VIDEO_DIR)
    file = []
    try:
        with sync_playwright() as pw:
            browser, _ = launch_browser(pw, log)
            page = browser.new_page(viewport={"width": W, "height": H})
            errors: list[str] = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(f"http://127.0.0.1:{port}/scenes/{scene}.html?{urllib.parse.urlencode(params)}")
            try:
                page.wait_for_function("window.sceneReady === true", timeout=20_000)
            except Exception:
                raise RuntimeError(f"La scena non si è caricata: {'; '.join(errors) or 'timeout'}")
            for i, t in enumerate(tempi):
                f = out_dir / f"f{i:03d}.jpg"
                f.write_bytes(base64.b64decode(page.evaluate("t => window.grabFrame(t)", t).split(",", 1)[1]))
                file.append(f)
            tagliati = page.evaluate("window.tagliati || []")
            for cosa in sorted({c for x in tagliati for c in x["cosa"]}):
                log(f"avviso inquadratura: {cosa} tagliato a " + ", ".join(f"{x['t']:.1f}" for x in tagliati if cosa in x["cosa"]) + " s")
            dentro = page.evaluate("window.compenetrati || []")
            for cosa in sorted({c for x in dentro for c in x["cosa"]}):
                log(f"avviso compenetrazione: {cosa} a " + ", ".join(f"{x['t']:.1f}" for x in dentro if cosa in x["cosa"]) + " s")
            for msg in page.evaluate("window.avvisiScritte || []"):
                log(f"avviso scritta: {msg}")
            _avvisi_ritmo(page, log, None)
            if errors:
                log("errori nella scena: " + "; ".join(errors))
            browser.close()
    finally:
        srv.shutdown()
    return file
