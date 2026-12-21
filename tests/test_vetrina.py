import unittest

from auto_ig import vetrina, voce


def frase(testo, t0=0.05, passo=0.3):
    ws = [voce.Word(w, round(t0 + i * passo, 3), round(t0 + i * passo + 0.25, 3)) for i, w in enumerate(testo.split())]
    return voce.Sentence(testo, ws[0].start, ws[-1].end, ws, "")


class TestVetrina(unittest.TestCase):
    def test_tempi_sulle_parole(self):
        bat = [{"testo": "Provi una maglia, cambi i pantaloni, e metti sempre le stesse cose.", "tono": "arrabbiata",
                "titoli": [{"parola": "Provi", "testo": "Prova"}, {"parola": "stesse", "testo": "Sempre le stesse"}],
                "scene": [{"parola": "Provi", "tipo": "cambio", "sopra": ["a", "b"], "sotto": ["c"], "stesse": ["a", "c"],
                           "eventi": [{"tipo": "sotto_via", "parola": "pantaloni"}, {"tipo": "stesse", "parola": "sempre"}]}]}]
        f = frase(bat[0]["testo"])
        p = vetrina.piano(bat, [f], 6.0)
        self.assertEqual(p["titoli"][0]["t0"], 0.0)                     # il fotogramma 0 ha già la scritta
        self.assertAlmostEqual(p["titoli"][1]["t0"], f.words[10].start)
        ev = p["shots"][0]["eventi"]
        stesse = next(e["t"] for e in ev if e["tipo"] == "stesse")
        self.assertAlmostEqual(stesse, f.words[8].start)
        self.assertTrue(all(e["t"] < stesse for e in ev if e["tipo"] in ("sopra", "sotto")))
        self.assertTrue(all(e["t"] >= f.words[5].start for e in ev if e["tipo"] == "sotto"))
        self.assertTrue(any(n == "stoffa" for _, n, _ in vetrina.suoni(p)))

    def test_parola_mancante(self):
        bat = [{"testo": "Apri Cintre adesso.", "tono": "arrabbiata", "scene": [{"parola": "blazer", "tipo": "board"}]}]
        with self.assertRaises(ValueError):
            vetrina.piano(bat, [frase(bat[0]["testo"])], 3.0)

    def test_toni(self):
        with self.assertRaises(ValueError):
            vetrina._controlla({"vetrina": {"battute": [{"testo": "x", "tono": "felice", "scene": [{"tipo": "foto"}]}]}})


if __name__ == "__main__":
    unittest.main()
