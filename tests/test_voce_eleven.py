"""ElevenLabs v3 (Antonio, 2026-12-01): un tag di tono per battuta, chiave solo nell'header (nessuna chiamata di rete).
Dal 2026-12-04 una sola configurazione: Corrado Noventa, stability 0, similarity 0,8, style 0,6, speaker boost, mp3."""
import tempfile
import unittest
from pathlib import Path
from unittest import mock

from auto_ig import regole, voce
from tests.test_voce_chirp import audio, wav


class TestEleven(unittest.TestCase):
    def test_toni_come_tag_e_chiave_nell_header(self):
        chiamate = []

        class R:
            status_code, text, content = 200, "", wav(audio([(0.6, 1)]))   # ffmpeg lo decodifica come l'mp3 vero

        def finto_post(url, headers, json, timeout):
            chiamate.append((url, headers, json))
            return R()

        import requests
        with tempfile.TemporaryDirectory() as d, mock.patch.object(voce, "CACHE_DIR", Path(d)), \
                mock.patch.object(requests, "post", finto_post), \
                mock.patch.dict("os.environ", {"ELEVEN_LABS_API_KEY": "k"}), \
                mock.patch("auto_ig.config.load_dotenv", lambda: None), \
                mock.patch.object(voce, "allinea_whisper", lambda wav, frasi: frasi):
            frasi, _ = voce.speak([{"testo": "Ma che fai?", "tono": "arrabbiata"}, {"testo": "Uffa, basta.", "tono": "infastidita"},
                                   {"testo": "Bravo, eh.", "tono": "sarcastica"}, {"testo": "Segui!", "tono": "felice"}],
                                  Path(d) / "v.wav", regole.VOCE, 1.0)
        self.assertEqual(len(chiamate), 4)
        url, head, body = chiamate[0]
        self.assertIn("J098KweijcPPrlgo1irz", url)                       # Corrado Noventa
        self.assertTrue(url.endswith("output_format=mp3_44100_128"))     # mai la chiave nell'URL
        self.assertEqual(head, {"xi-api-key": "k"})
        self.assertEqual(body["model_id"], "eleven_v3")
        self.assertEqual(body["language_code"], "it")
        self.assertEqual(body["voice_settings"], {"stability": 0.0, "similarity_boost": 0.8, "style": 0.6,
                                                  "use_speaker_boost": True})
        self.assertNotIn("speed", body["voice_settings"])                # velocità normale
        self.assertEqual([c[2]["text"] for c in chiamate],
                         ["[angry] Ma che fai?", "[annoyed] Uffa, basta.", "[sarcastic] Bravo, eh.", "[excited] Segui!"])
        self.assertEqual([f.tone for f in frasi], ["arrabbiata", "infastidita", "sarcastica", "felice"])

    def test_voice_id_diretto_e_regole(self):
        self.assertEqual(voce.eleven_voice_id("elevenlabs-abcDEF123"), "abcDEF123")
        self.assertEqual(voce.eleven_voice_id(regole.VOCE), "J098KweijcPPrlgo1irz")
        self.assertIn("gemini-charon", regole.VOCI)                     # riserva

    def test_senza_chiave_errore_chiaro(self):
        with tempfile.TemporaryDirectory() as d, mock.patch.object(voce, "CACHE_DIR", Path(d)), \
                mock.patch.dict("os.environ", {"ELEVEN_LABS_API_KEY": ""}), mock.patch("auto_ig.config.load_dotenv", lambda: None):
            with self.assertRaisesRegex(RuntimeError, "ELEVEN_LABS_API_KEY"):
                voce.speak([{"testo": "Ciao.", "tono": "normale"}], Path(d) / "v.wav", "elevenlabs-brian", 1.0)


if __name__ == "__main__":
    unittest.main()
