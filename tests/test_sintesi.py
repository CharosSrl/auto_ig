import unittest

import numpy as np

from auto_ig import audio
from auto_ig.musica import sintesi


def rms(x):
    return float(np.sqrt(np.mean(x ** 2)))


class SintesiTest(unittest.TestCase):
    """Antonio, 2026-11-30: "la canzoncina sotto non prende per niente". Basi sintetizzate sullo studio dei virali."""

    def test_stili_stereo_durata_senza_clipping(self):
        for st in sintesi.STILI:
            x = sintesi.base(6.0, st, seme=1)
            self.assertEqual(x.shape, (6 * sintesi.SR, 2), st)
            self.assertLessEqual(np.abs(x).max(), 1.0, st)
            self.assertGreater(rms(x[: sintesi.SR // 2]), 0.05, f"{st}: piena da subito, niente intro")

    def test_seme_uguale_stesso_brano_seme_diverso_cambia(self):
        a, b = sintesi.base(4.0, "curioso", seme=7), sintesi.base(4.0, "curioso", seme=7)
        self.assertTrue(np.allclose(a, b))
        diversi = {sintesi.descrivi("curioso", s) for s in range(12)}
        self.assertGreater(len(diversi), 4)

    def test_stop_e_drop_sulla_risposta(self):
        sr = sintesi.SR
        for st in sintesi.STILI:
            x = sintesi.base(14.0, st, {"rehook": 6.0, "risposta": 10.0}, seme=3)
            prima = x[int(9.88 * sr): int(9.99 * sr)]                   # lo stop: 0,14 s di vuoto prima del drop
            dopo = x[int(10.0 * sr): int(10.4 * sr)]
            self.assertLess(rms(prima), 0.25 * rms(dopo), st)
            self.assertGreater(rms(dopo), 0.08, st)

    def test_sezioni(self):
        self.assertEqual(sintesi.sezioni_da(20, None), [(0.0, "A")])
        self.assertEqual(sintesi.sezioni_da(20, {"rehook": 8, "risposta": 12}), [(0.0, "A"), (8.0, "break"), (12.0, "B")])
        self.assertEqual(sintesi.sezioni_da(20, {"risposta": 12}), [(0.0, "A"), (12.0, "B")])

    def test_stile_dal_catalogo_o_forzato(self):
        self.assertEqual(sintesi.STILI, ("curioso",))                     # 2026-11-30: curioso per tutto
        for formato in ("curiosita", "quiz", "storia", "sconosciuto"):
            self.assertEqual(audio.stile_sintesi({"formato": formato, "audio": {"musica": True}}), "curioso", formato)
        self.assertEqual(audio.stile_sintesi({"formato": "storia", "audio": {"musica": "trap"}}), "curioso")
        f, _ = audio.scegli_brano({"formato": "quiz", "audio": {"musica": "curioso"}})
        self.assertIsNone(f)                                             # stile forzato: sintesi, non Vivaldi


if __name__ == "__main__":
    unittest.main()
