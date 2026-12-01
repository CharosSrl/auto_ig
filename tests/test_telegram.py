"""Bot Telegram (Antonio, 2026-11-28): video + caption da copiare, token mai negli errori, nessuna rete nei test."""
import json
import os
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import requests

from auto_ig import richieste, telegram
from auto_ig.config import Config
from auto_ig.ui import create_app
from tests.test_richieste import Base, fake_speak

TOKEN = "123456:SEGRETO-di-prova"


class Risposta:
    def __init__(self, j, status=200):
        self.j, self.status_code = j, status

    def json(self):
        return self.j


class FintoTelegram:
    def __init__(self):
        self.chiamate = []

    def __call__(self, url, data=None, files=None, timeout=None):
        metodo = url.rsplit("/", 1)[1]
        self.chiamate.append((metodo, data, {k: v[0] for k, v in (files or {}).items()}))
        if metodo == "getUpdates":
            return Risposta({"ok": True, "result": [
                {"message": {"chat": {"id": -100, "type": "group"}}},
                {"message": {"chat": {"id": 4242, "type": "private", "first_name": "Antonio"}}}]})
        return Risposta({"ok": True, "result": {"message_id": len(self.chiamate)}})


@mock.patch.dict(os.environ, {"TELEGRAM_BOT_TOKEN": TOKEN, "TELEGRAM_CHAT_ID": "4242"})
class TestTelegram(Base):
    def test_manda_video_e_caption_copiabile(self):
        f = self.make(caption="Il tuo armadio <3 #moda")
        richieste.build(f, render_fn=self.render, speak_fn=fake_speak)
        tg = FintoTelegram()
        r = telegram.manda(f, post=tg)
        (m1, d1, files), (m2, d2, _) = tg.chiamate
        self.assertEqual((m1, m2), ("sendVideo", "sendMessage"))
        self.assertEqual(files, {"video": "video.mp4"})
        self.assertEqual(d1["chat_id"], "4242")
        self.assertIn("<pre>Il tuo armadio &lt;3 #moda</pre>", d2["text"])
        self.assertEqual(json.loads(d2["reply_parameters"])["message_id"], r["video"])
        bottoni = [b for riga in json.loads(d2["reply_markup"])["inline_keyboard"] for b in riga]
        self.assertTrue(any("Instagram" in b["text"] and b.get("url") for b in bottoni))
        self.assertTrue(any("TikTok" in b["text"] and b.get("url") for b in bottoni))

    def test_manda_audio_campioni(self):
        with tempfile.TemporaryDirectory() as d:
            fs = [Path(d) / "1_funk.mp3", Path(d) / "2_trap.mp3"]
            for f in fs:
                f.write_bytes(b"ID3finto")
            tg = FintoTelegram()
            ids = telegram.manda_audio(fs, "Quale base ti piace?", post=tg)
        self.assertEqual([c[0] for c in tg.chiamate], ["sendMessage", "sendAudio", "sendAudio"])
        self.assertEqual(tg.chiamate[1][2], {"audio": "1_funk.mp3"})
        self.assertEqual(tg.chiamate[2][1]["title"], "2_trap")
        self.assertEqual(len(ids), 2)

    def test_manda_video_di_riferimento(self):
        with tempfile.TemporaryDirectory() as d:
            f = Path(d) / "ref.mp4"
            f.write_bytes(b"finto")
            tg = FintoTelegram()
            self.assertEqual(len(telegram.manda_video(f, "Gancio corto", post=tg)), 1)
            self.assertEqual(tg.chiamate[0][1]["caption"], "Gancio corto")
            tg = FintoTelegram()
            ids = telegram.manda_video(f, "Titolo\n" + "nota " * 300, post=tg)
        (m1, d1, files), (m2, d2, _) = tg.chiamate
        self.assertEqual((m1, m2, files), ("sendVideo", "sendMessage", {"video": "ref.mp4"}))
        self.assertEqual(d1["caption"], "Titolo")
        self.assertTrue(d2["text"].startswith("Titolo\nnota"))
        self.assertEqual(json.loads(d2["reply_parameters"])["message_id"], ids[0])

    def test_tastiera_copia_solo_sotto_256(self):
        corta = telegram.tastiera("Ciao")["inline_keyboard"]
        self.assertEqual(corta[0][0]["copy_text"]["text"], "Ciao")
        lunga = telegram.tastiera("x" * 300)["inline_keyboard"]
        self.assertFalse(any("copy_text" in b for riga in lunga for b in riga))
        self.assertIn("&lt;b&gt;", telegram.testo_caption("<b>"))          # la caption non rompe l'HTML

    def test_errore_di_rete_senza_token(self):
        def rotto(url, **kw):
            raise requests.ConnectionError(f"Max retries exceeded with url: {url}")
        with self.assertRaises(telegram.TelegramError) as e:
            telegram._call("getMe", post=rotto)
        self.assertNotIn(TOKEN, str(e.exception))
        self.assertIsNone(e.exception.__cause__)
        self.assertTrue(e.exception.__suppress_context__)          # la traccia non mostra l'errore con l'URL

    def test_token_mancante_errore_chiaro(self):
        with mock.patch.dict(os.environ, {"TELEGRAM_BOT_TOKEN": ""}), \
                mock.patch.object(telegram, "load_dotenv", lambda: None):
            with self.assertRaisesRegex(telegram.TelegramError, "BotFather"):
                telegram._call("getMe", post=FintoTelegram())

    def test_collega_salva_chat_privata(self):
        env = Path(tempfile.mkdtemp()) / ".env"
        env.write_text("ALTRO=1\nTELEGRAM_CHAT_ID=1\n")
        self.assertEqual(telegram.collega(env, post=FintoTelegram()), "Antonio")
        self.assertEqual(env.read_text(), "ALTRO=1\nTELEGRAM_CHAT_ID=4242\n")

    def test_pulsante_ui(self):
        f = self.make()
        richieste.build(f, render_fn=self.render, speak_fn=fake_speak)
        mandati = []
        app = create_app(self.qf, self.md, Config("", "", "v23.0", "https://cdn/media/"), github_fn=lambda: {},
                         sync_fn=lambda: "", req_dir=self.base, telegram_fn=mandati.append)
        app.testing = True
        c = app.test_client()
        self.assertIn("Manda su Telegram", c.get("/video").data.decode())
        c.post(f"/richieste/{f.name}/telegram")
        self.assertEqual(mandati, [f])


if __name__ == "__main__":
    unittest.main()
