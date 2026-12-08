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

    def test_recenti_data_dalla_cartella(self):
        # palestra 2026-12-03: le idee fatte senza `data` erano invisibili al controllo varietà
        r = _righe()
        r[0].update(stato="fatta", cartella="richieste/2026-11-20-a")
        r[2].update(stato="fatta", cartella="richieste/2026-12-01-b")
        self.assertEqual(idee.recenti(r), ["marchi", "scarpe"])

    def test_recenti_conta_i_reel_non_le_idee(self):
        # due idee dello stesso reel occupano un posto solo tra gli ultimi 3
        r = _righe()
        r[0].update(stato="fatta", cartella="richieste/2026-11-20-a")
        r[1].update(stato="fatta", cartella="richieste/2026-12-03-c")
        r[3].update(stato="fatta", cartella="richieste/2026-12-03-c")
        r[2].update(stato="fatta", cartella="richieste/2026-12-01-b")
        r[4].update(stato="fatta", cartella="richieste/2026-11-01-d")
        self.assertEqual(idee.recenti(r), ["cura", "marchi", "scarpe"])

    def test_estrai_prima_la_prima_persona(self):
        # Antonio 2026-12-07: i temi che toccano il viewer ("cosa succede se…") vengono prima di tutto
        r = _righe() + [{"id": "9", "categoria": idee.PRIMA_PERSONA, "idea": "x", "formato": "storia", "fonte": "x",
                         "stato": "libera", "data": "", "cartella": "", "nota": ""}]
        for seme in range(10):
            x = idee.estrai([dict(y) for y in r], rng=random.Random(seme))
            self.assertEqual(x["categoria"], idee.PRIMA_PERSONA)

    def test_foglio_valido(self):
        righe = idee.leggi()
        self.assertGreaterEqual(len(righe), 700)
        self.assertTrue(all(x["stato"] in idee.STATI for x in righe))
        self.assertEqual(len({x["id"] for x in righe}), len(righe))


if __name__ == "__main__":
    unittest.main()
