import random
import unittest

from auto_ig import idee


def _righe():
    return [{"id": str(i), "categoria": cat, "idea": f"idea {i}", "formato": "storia", "fonte": "x",
             "stato": "libera", "data": "", "cartella": "", "nota": ""}
            for i, cat in enumerate(["scarpe", "scarpe", "marchi", "cura", "colori"], 1)]


class TestIdee(unittest.TestCase):
    def test_estrai_segna_estratta(self):
        x = idee.estrai(_righe(), rng=random.Random(1), oggi="2026-12-04")
        self.assertEqual((x["stato"], x["data"]), ("estratta", "2026-12-04"))

    def test_estrai_evita_categorie_recenti(self):
        r = _righe()
        r[0].update(stato="fatta", data="2026-12-01")
        r[2].update(stato="fatta", data="2026-12-02")
        for seme in range(20):
            x = idee.estrai([dict(y) for y in r], rng=random.Random(seme))
            self.assertNotIn(x["categoria"], ("scarpe", "marchi"))

    def test_foglio_valido(self):
        righe = idee.leggi()
        self.assertGreaterEqual(len(righe), 700)
        self.assertTrue(all(x["stato"] in idee.STATI for x in righe))
        self.assertEqual(len({x["id"] for x in righe}), len(righe))


if __name__ == "__main__":
    unittest.main()
