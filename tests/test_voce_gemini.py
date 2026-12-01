"""Gemini-TTS: una risposta 200 senza audio (finishReason OTHER) si riprova invece di fermare il build (2026-11-29)."""
import base64
import os
import tempfile
import unittest
from pathlib import Path
from unittest import mock

from auto_ig import voce


class R:
    def __init__(self, j, status=200):
        self.j, self.status_code, self.text = j, status, str(j)

    def json(self):
        return self.j


VUOTA = R({"candidates": [{"finishReason": "OTHER"}]})
PIENA = R({"candidates": [{"finishReason": "STOP", "content": {"parts": [
    {"inlineData": {"data": base64.b64encode(b"pcm").decode()}}]}}]})


@mock.patch.dict(os.environ, {"GEMINI_API_KEY": "k"})
@mock.patch("auto_ig.voce.time.sleep", lambda s: None)
class TestGeminiVuota(unittest.TestCase):
    def test_riprova_dopo_risposta_vuota(self):
        risposte = [VUOTA, VUOTA, PIENA]
        with mock.patch("requests.post", side_effect=lambda *a, **kw: risposte.pop(0)) as post:
            self.assertEqual(voce._gemini_post("charon", "ciao"), b"pcm")
        self.assertEqual(post.call_count, 3)
        self.assertEqual(post.call_args.kwargs["headers"], {"x-goog-api-key": "k"})   # chiave solo nell'header

    def test_sempre_vuota_errore_chiaro(self):
        with mock.patch("requests.post", return_value=VUOTA):
            with self.assertRaisesRegex(RuntimeError, "senza audio"):
                voce._gemini_post("charon", "ciao")

    def test_vuota_poi_429_poi_audio(self):
        limite = R({"error": {"details": [{"retryDelay": "3s"}]}}, status=429)
        risposte = [VUOTA, limite, VUOTA, PIENA]
        with mock.patch("requests.post", side_effect=lambda *a, **kw: risposte.pop(0)):
            self.assertEqual(voce._gemini_post("charon", "ciao"), b"pcm")


    def test_parola_corta_ripiega_su_chirp(self):
        with mock.patch("requests.post", return_value=VUOTA), \
                mock.patch.object(voce, "CACHE_DIR", Path(tempfile.mkdtemp())), \
                mock.patch.object(voce, "_chirp_synth", return_value=(b"chirp", 24000, 2, 1)) as chirp:
            self.assertEqual(voce._gemini_synth("charon", "Tre…", "normale")[0], b"chirp")
            chirp.assert_called_once_with("charon", "Tre…", 1.0)
            with self.assertRaisesRegex(RuntimeError, "senza audio"):      # una frase vera non ripiega
                voce._gemini_synth("charon", "Una frase lunga e vera.", "normale")


if __name__ == "__main__":
    unittest.main()
