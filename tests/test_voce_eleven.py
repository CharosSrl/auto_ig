"""ElevenLabs v3 (Antonio, 2026-12-01): un tag di tono per battuta, chiave solo nell'header (nessuna chiamata di rete)."""
import tempfile
import unittest
from pathlib import Path
from unittest import mock

from auto_ig import regole, voce
from tests.test_voce_chirp import audio


class TestEleven(unittest.TestCase):
    def test_toni_come_tag_e_chiave_nell_header(self):
        chiamate = []

        class R:
            status_code, text, content = 200, "", audio([(0.6, 1)])

        def finto_post(url, headers, json, timeout):
            chiamate.append((url, headers, json))
            return R()

        import requests
        with tempfile.TemporaryDirectory() as d, mock.patch.object(voce, "CACHE_DIR", Path(d)), \
                mock.patch.object(requests, "post", finto_post), \
                mock.patch.dict("os.environ", {"ELEVEN_LABS_API_KEY": "k"}), \
                mock.patch("auto_ig.config.load_dotenv", lambda: None), \
                mock.patch.object(voce, "allinea_whisper", lambda wav, frasi: frasi):
            frasi, _ = voce.speak([{"testo": "Ma davvero?", "tono": "curiosa"}, {"testo": "Uffa, basta.", "tono": "frustrata"},
                                   {"testo": "Ecco.", "tono": "normale"}], Path(d) / "v.wav", "elevenlabs-brian", 1.0)
        self.assertEqual(len(chiamate), 3)
        url, head, body = chiamate[0]
        self.assertIn(voce.ELEVEN_VOCI["brian"], url)
        self.assertNotIn("k", url.split("?")[1].replace("pcm", ""))     # mai la chiave nell'URL
        self.assertEqual(head, {"xi-api-key": "k"})
        self.assertEqual(body["model_id"], "eleven_v3")
        self.assertEqual(body["text"], "[curious] Ma davvero?")
        self.assertEqual(chiamate[1][2]["text"], "[frustrated] Uffa, basta.")
        self.assertEqual(chiamate[2][2]["text"], "Ecco.")                 # normale: nessun tag
        self.assertEqual([f.tone for f in frasi], ["curiosa", "frustrata", "normale"])

    def test_voice_id_diretto_e_regole(self):
        self.assertEqual(voce.eleven_voice_id("elevenlabs-abcDEF123"), "abcDEF123")
        self.assertTrue(regole.VOCE.startswith("elevenlabs-"))
        self.assertIn("gemini-charon", regole.VOCI)                     # riserva

    def test_senza_chiave_errore_chiaro(self):
        with tempfile.TemporaryDirectory() as d, mock.patch.object(voce, "CACHE_DIR", Path(d)), \
                mock.patch.dict("os.environ", {"ELEVEN_LABS_API_KEY": ""}), mock.patch("auto_ig.config.load_dotenv", lambda: None):
            with self.assertRaisesRegex(RuntimeError, "ELEVEN_LABS_API_KEY"):
                voce.speak([{"testo": "Ciao.", "tono": "normale"}], Path(d) / "v.wav", "elevenlabs-brian", 1.0)


if __name__ == "__main__":
    unittest.main()
