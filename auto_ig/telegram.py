"""Bot Telegram: manda ad Antonio un reel pronto, con la caption da copiare (Antonio, 2026-11-28).

"Con un tasto lo mando al bot così da Telegram lo scarico", più due pulsanti per pubblicare su Instagram e TikTok.

Cosa si può fare davvero (Bot API, core.telegram.org/bots/api, letto il 2026-11-28):
- `sendVideo` carica il file (massimo 50 MB per i bot): sul telefono lo tieni premuto → Condividi → Instagram o
  TikTok, e l'app si apre con il video già dentro;
- la caption arriva in un blocco di codice: Telegram ci mette sopra il tasto "Copia". Il pulsante `copy_text`
  accetta solo fino a 256 caratteri e le nostre caption sono più lunghe (500-850), quindi lo usiamo solo per
  quelle corte;
- nessun link apre Instagram o TikTok con il video già allegato: per Meta serve l'intent Android
  `com.instagram.share.ADD_TO_REEL` da un'app, per TikTok il Share Kit SDK. I pulsanti "Pubblica su…" aprono
  quindi l'app, dove incolli la caption.

Sicurezza: il token del bot sta solo nel `.env` (`TELEGRAM_BOT_TOKEN`) e non si stampa mai. Telegram lo vuole
nell'indirizzo (`/bot<token>/metodo`), quindi gli errori di rete si riscrivono senza l'indirizzo.

Uso:
    python -m auto_ig.telegram collega              # dopo aver scritto /start al bot: salva TELEGRAM_CHAT_ID
    python -m auto_ig.telegram manda <cartella>     # manda il reel di richieste/<cartella>
    python -m auto_ig.telegram audio <file...> [--testo "..."]   # manda campioni audio da ascoltare (sendAudio)
    python -m auto_ig.telegram video <file.mp4> [--testo "..."]  # manda un video qualsiasi, es. un reel di
                                                    # riferimento da tenere (Antonio, 2026-12-01); note lunghe in risposta
"""
from __future__ import annotations

import argparse
import html
import json
import os
import re
from pathlib import Path

import requests

from . import richieste
from .config import ROOT, load_dotenv

API = "https://api.telegram.org"
MAX_MB = 50                       # limite dei bot per l'upload (Bot API, "Sending files")
MAX_COPIA = 256                   # CopyTextButton.text: 1-256 caratteri
LINK = {"Instagram": "https://www.instagram.com/", "TikTok": "https://www.tiktok.com/"}


class TelegramError(RuntimeError):
    pass


def _token() -> str:
    load_dotenv()
    t = os.environ.get("TELEGRAM_BOT_TOKEN", "").strip()
    if not t:
        raise TelegramError("Manca TELEGRAM_BOT_TOKEN nel .env: crea il bot con @BotFather e incolla il token "
                            "nel .env (riga TELEGRAM_BOT_TOKEN=...), non in chat.")
    return t


def _chat() -> str:
    load_dotenv()
    c = os.environ.get("TELEGRAM_CHAT_ID", "").strip()
    if not c:
        raise TelegramError("Manca TELEGRAM_CHAT_ID: scrivi /start al bot e poi esegui "
                            "'python -m auto_ig.telegram collega'.")
    return c


def _call(metodo: str, data: dict | None = None, files: dict | None = None, token: str | None = None,
          post=requests.post) -> dict | list:
    token = token or _token()
    try:
        r = post(f"{API}/bot{token}/{metodo}", data=data, files=files, timeout=180)
    except requests.RequestException as e:
        # il messaggio di requests contiene l'indirizzo, cioè il token: non lo propaghiamo
        raise TelegramError(f"Telegram {metodo}: rete non raggiungibile ({type(e).__name__})") from None
    try:
        j = r.json()
    except ValueError:
        raise TelegramError(f"Telegram {metodo}: risposta non valida (HTTP {r.status_code})") from None
    if not j.get("ok"):
        raise TelegramError(f"Telegram {metodo}: {j.get('description', 'errore')} (HTTP {r.status_code})")
    return j["result"]


def tastiera(caption: str) -> dict:
    """Pulsanti sotto la caption: copia (se entra nei 256 caratteri) e apri Instagram / TikTok."""
    righe = []
    if 0 < len(caption) <= MAX_COPIA:
        righe.append([{"text": "📋 Copia caption", "copy_text": {"text": caption}}])
    righe.append([{"text": f"📲 Pubblica su {nome}", "url": url} for nome, url in LINK.items()])
    return {"inline_keyboard": righe}


def testo_caption(caption: str) -> str:
    """Messaggio con la caption in un blocco <pre>: un tocco su "Copia" e si incolla nell'app."""
    istruzioni = ("Tieni premuto il video → <b>Condividi</b> → Instagram o TikTok.\n"
                  "Poi copia la caption qui sotto e incollala.")
    if not caption:
        return istruzioni + "\n\n⚠ Questa richiesta non ha una caption."
    return f"{istruzioni}\n\n<pre>{html.escape(caption)}</pre>"


def _compatta(video: Path, mb: float = MAX_MB * 0.9) -> Path:
    """Copia ricompressa sotto il limite dei bot (video.telegram.mp4 accanto all'originale), bitrate dalla durata."""
    import subprocess
    out = video.with_name(video.stem + ".telegram.mp4")
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(video)],
                               capture_output=True, text=True, check=True).stdout.strip())
    kbps = int(mb * 8000 / dur) - 160                     # 160 kbps lasciati all'audio
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(video), "-c:v", "libx264", "-preset", "slow",
                    "-b:v", f"{kbps}k", "-maxrate", f"{int(kbps * 1.3)}k", "-bufsize", f"{kbps * 2}k",
                    "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", str(out)], check=True)
    if out.stat().st_size / 1e6 > MAX_MB:
        raise TelegramError(f"{video.parent.parent.name}: anche compresso il video supera {MAX_MB} MB")
    return out


def manda(cartella: Path, post=requests.post) -> dict:
    """Manda video e caption. -> {"video": message_id, "caption": message_id}."""
    data = richieste.load(cartella)
    o = richieste.outputs(cartella)
    if not o["mp4"].exists():
        raise TelegramError(f"{cartella.name}: video non ancora generato")
    video = o["mp4"]
    mb = video.stat().st_size / 1e6
    if mb > MAX_MB:
        video = _compatta(video)     # 2026-12-16: la serie da 60 s pesava 61 MB; l'originale per Instagram resta intatto
    caption = richieste.caption_pubblica(data)
    if len(caption) > 4000:          # sendMessage: 4096 caratteri, con margine per le istruzioni
        raise TelegramError(f"{cartella.name}: caption di {len(caption)} caratteri, troppo lunga per un messaggio")
    token, chat = _token(), _chat()
    titolo = data.get("titolo") or cartella.name
    with open(video, "rb") as v:      # niente thumbnail: Telegram la vuole ≤320 px e <200 kB, la fa da solo
        msg = _call("sendVideo", {"chat_id": chat, "caption": f"🎬 {titolo}"[:1024], "supports_streaming": "true",
                                  "width": 1080, "height": 1920},
                    {"video": ("video.mp4", v, "video/mp4")}, token=token, post=post)
    cap = _call("sendMessage", {"chat_id": chat, "text": testo_caption(caption), "parse_mode": "HTML",
                                "reply_parameters": json.dumps({"message_id": msg["message_id"]}),
                                "reply_markup": json.dumps(tastiera(caption))}, token=token, post=post)
    ris = {"video": msg["message_id"], "caption": cap["message_id"]}
    commento = str((data.get("pubblicazione") or {}).get("commento") or "").strip()
    if commento:                      # la frase da fissare in alto nei commenti (Antonio, 2026-12-28)
        dati = {"chat_id": chat, "text": f"📌 Commento da fissare:\n\n<pre>{html.escape(commento)}</pre>", "parse_mode": "HTML",
                "reply_parameters": json.dumps({"message_id": msg["message_id"]})}
        if len(commento) <= MAX_COPIA:
            dati["reply_markup"] = json.dumps({"inline_keyboard": [[{"text": "📋 Copia commento", "copy_text": {"text": commento}}]]})
        ris["commento"] = _call("sendMessage", dati, token=token, post=post)["message_id"]
    return ris


def manda_audio(files: list[Path], testo: str = "", post=requests.post) -> list[int]:
    """Campioni da ascoltare (per esempio le basi musicali da scegliere): un messaggio di testo e poi un audio per
    file, con il nome del file come titolo. -> message_id degli audio."""
    token, chat = _token(), _chat()
    if testo:
        _call("sendMessage", {"chat_id": chat, "text": testo[:4000]}, token=token, post=post)
    ids = []
    for f in files:
        if f.stat().st_size / 1e6 > MAX_MB:
            raise TelegramError(f"{f.name}: troppo grande per un bot ({MAX_MB} MB)")
        with open(f, "rb") as a:
            m = _call("sendAudio", {"chat_id": chat, "title": f.stem, "caption": f.stem[:1024]},
                      {"audio": (f.name, a, "audio/mpeg" if f.suffix == ".mp3" else "audio/wav")}, token=token, post=post)
        ids.append(m["message_id"])
    return ids


def manda_video(f: Path, testo: str = "", post=requests.post) -> list[int]:
    """Un video qualsiasi con le sue note (per esempio un reel di riferimento da conservare). La didascalia di un
    video tiene 1024 caratteri: se le note sono più lunghe vanno intere in un messaggio di risposta al video.
    -> message_id mandati."""
    if f.stat().st_size / 1e6 > MAX_MB:
        raise TelegramError(f"{f.name}: troppo grande per un bot ({MAX_MB} MB)")
    token, chat = _token(), _chat()
    lunga = len(testo) > 1024
    with open(f, "rb") as v:
        msg = _call("sendVideo", {"chat_id": chat, "caption": testo.split("\n")[0][:1024] if lunga else testo,
                                  "supports_streaming": "true"},
                    {"video": (f.name, v, "video/mp4")}, token=token, post=post)
    ids = [msg["message_id"]]
    if lunga:
        r = _call("sendMessage", {"chat_id": chat, "text": testo[:4096],
                                  "reply_parameters": json.dumps({"message_id": msg["message_id"]})}, token=token, post=post)
        ids.append(r["message_id"])
    return ids


def collega(env: Path = ROOT / ".env", post=requests.post) -> str:
    """Legge l'ultimo /start scritto al bot e salva TELEGRAM_CHAT_ID nel .env. -> nome della chat."""
    agg = _call("getUpdates", {"allowed_updates": json.dumps(["message"])}, post=post)
    chat = next((u["message"]["chat"] for u in reversed(agg)
                 if u.get("message", {}).get("chat", {}).get("type") == "private"), None)
    if not chat:
        raise TelegramError("Nessun messaggio trovato: apri il bot su Telegram, premi Avvia (/start) e riprova.")
    righe = env.read_text().splitlines() if env.exists() else []
    righe = [r for r in righe if not re.match(r"\s*TELEGRAM_CHAT_ID\s*=", r)] + [f"TELEGRAM_CHAT_ID={chat['id']}"]
    env.write_text("\n".join(righe) + "\n")
    os.environ["TELEGRAM_CHAT_ID"] = str(chat["id"])
    return chat.get("first_name") or chat.get("username") or "chat"


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("collega")
    m = sub.add_parser("manda")
    m.add_argument("cartella")
    au = sub.add_parser("audio")
    au.add_argument("file", nargs="+")
    au.add_argument("--testo", default="")
    vi = sub.add_parser("video")
    vi.add_argument("file")
    vi.add_argument("--testo", default="")
    a = ap.parse_args()
    if a.cmd == "collega":
        print(f"Collegato alla chat di {collega()}: TELEGRAM_CHAT_ID salvato nel .env.")
    elif a.cmd == "audio":
        ids = manda_audio([Path(f) for f in a.file], a.testo)
        print(f"Mandati {len(ids)} audio su Telegram.")
    elif a.cmd == "video":
        print(f"Mandato su Telegram (messaggi {', '.join(map(str, manda_video(Path(a.file), a.testo)))}).")
    else:
        r = manda(richieste.resolve(a.cartella))
        print(f"Mandato su Telegram (messaggi {r['video']} e {r['caption']}).")


if __name__ == "__main__":
    main()
