"""Fotografa un laboratorio (palestra 2026-12-03: prima lo script Playwright si riscriveva ogni volta).

    python -m auto_ig.video.lab avatar "foglio=personaggi&ricette=nobile,sanculotto" out.png
    python -m auto_ig.video.lab oggetti3d "tipo=calzoni&fai=allunga&k=0.5" out.png
    python -m auto_ig.video.lab icone "icone=anfibio,crocs&s=300" out.png

Apre auto_ig/video/laboratorio/<pagina>.html?<query> col server locale, aspetta il titolo `pronto` e salva la pagina
(o il canvas #c se c'è). Gli errori JavaScript della pagina vengono stampati.
"""
from __future__ import annotations

import sys
from pathlib import Path

from . import VIDEO_DIR, _serve, launch_browser


def foto(pagina: str, query: str, out: Path, larghezza: int = 2000, altezza: int = 1400) -> list[str]:
    from playwright.sync_api import sync_playwright
    srv, port = _serve(VIDEO_DIR)
    errori: list[str] = []
    try:
        with sync_playwright() as pw:
            browser, _ = launch_browser(pw)
            page = browser.new_page(viewport={"width": larghezza, "height": altezza})
            page.on("pageerror", lambda e: errori.append(str(e)))
            page.goto(f"http://127.0.0.1:{port}/laboratorio/{pagina}.html?{query}")
            try:
                page.wait_for_function("document.title === 'pronto'", timeout=60_000)
            except Exception:
                errori.append("timeout: la pagina non ha messo il titolo 'pronto'")
            out.parent.mkdir(parents=True, exist_ok=True)
            el = page.query_selector("#c")
            (el or page).screenshot(path=str(out), **({} if el else {"full_page": True}))
            browser.close()
    finally:
        srv.shutdown()
    return errori


if __name__ == "__main__":
    if len(sys.argv) != 4:
        raise SystemExit(__doc__)
    for e in foto(sys.argv[1], sys.argv[2], Path(sys.argv[3])):
        print("errore nella pagina:", e)
    print(sys.argv[3])
