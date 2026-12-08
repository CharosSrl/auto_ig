"""Regia frase per frase (Antonio, 2026-11-28): ogni animazione parte sulla parola vera detta dalla voce."""
import unittest

from auto_ig import audio, regia3d, voce


def frase(testo, a, b):
    return voce.Sentence(testo, a, b, voce.word_timings(testo, a, b))


class RegiaTest(unittest.TestCase):
    def setUp(self):
        self.frasi = [frase("Il velcro delle tue scarpe.", 0.05, 2.0), frase("Pieni di palline spinose, pure il cane!", 2.3, 5.0)]

    def righe(self):
        return [
            {"testo": "x", "scheda": {"scena3d": {"oggetti": [{"tipo": "scarpaVelcro", "azioni": [
                {"parola": "velcro", "fai": "apri", "suono": "strappo"}]}]}}},
            {"testo": "y", "scheda": {"scena3d": {
                "cast": [{"chi": "inventore", "azioni": [{"parola": "Spinose,", "posa": "strappa"}, {"parola": "gatto"}]}],
                "oggetti": [{"tipo": "palline", "parola": "palline", "n": 5, "suono": "pop"}],
                "camere": [{"tipo": "figura"}, {"parola": "cane", "dopo": -0.1, "tipo": "dettaglio", "suono": "swish"}]}}},
        ]

    def test_al_dai_tempi_veri_delle_parole(self):
        r = self.righe()
        avvisi = regia3d.risolvi(r, self.frasi)
        w = {x.text.strip(".,!").lower(): x.start for x in self.frasi[0].words + self.frasi[1].words}
        apri = r[0]["scheda"]["scena3d"]["oggetti"][0]["azioni"][0]
        self.assertAlmostEqual(apri["al"], w["velcro"] - 0.0, places=2)          # la frase 0 parte da 0
        sc = r[1]["scheda"]["scena3d"]
        self.assertAlmostEqual(sc["cast"][0]["azioni"][0]["al"], w["spinose"] - 2.3, places=2)
        self.assertAlmostEqual(sc["camere"][1]["al"], w["cane"] - 2.3 - 0.1, places=2)
        self.assertTrue(any("gatto" in a for a in avvisi))                      # parola che la voce non dice

    def test_suoni_sugli_stessi_istanti(self):
        r = self.righe()
        regia3d.risolvi(r, self.frasi)
        ev = regia3d.suoni(r, self.frasi)
        nomi = [n for _, n, _ in ev]
        self.assertEqual(nomi.count("pop"), 5)                                    # un pop per ogni pallina
        self.assertIn("strappo", nomi)
        t_swish = next(t for t, n, _ in ev if n == "swish")
        self.assertAlmostEqual(t_swish, 2.3 + r[1]["scheda"]["scena3d"]["camere"][1]["al"], places=3)

    def test_suoni_nuovi_sintetici(self):
        for nome in ("strappo", "bau"):
            x = audio.campione(nome)
            self.assertGreater(len(x), 1000)
            self.assertGreater(abs(x).max(), 0.1)

    def test_suono_di_scena_di_default(self):
        """2026-12-01: un'azione senza `suono` prende il suo suono naturale; `suono: false` la lascia muta."""
        righe = [{"testo": "x", "scheda": {"scena3d": {"oggetti": [
            {"tipo": "tenda", "azioni": [{"parola": "velcro", "fai": "monta"}]},
            {"tipo": "cartellino", "entra": {"parola": "scarpe", "come": "pop"}, "azioni": [{"parola": "Il", "fai": "dondola", "suono": False}]}]}}},
            {"testo": "y", "scheda": {"scena3d": {"oggetti": [{"tipo": "piumino", "azioni": [
                {"parola": "cane", "fai": "gonfia"}, {"parola": "cane", "fai": "gira"}]}]}}}]
        regia3d.risolvi(righe, self.frasi)
        ev = regia3d.suoni(righe, self.frasi)
        nomi = [n for _, n, _ in ev]
        self.assertIn("tela", nomi)                                              # la tenda che si monta
        self.assertIn("cassa", nomi)                                             # il cartellino entra con il cha-ching
        self.assertEqual(nomi.count("gonfia") + nomi.count("whoosh_lungo"), 1)   # stesso istante: niente doppione
        self.assertTrue(all(o.get("liv") == regia3d.LIV_DEFAULT for _, _, o in ev))

    def test_libreria_suoni_veri(self):
        """I suoni della libreria CC0 esistono, hanno licenza e attaccano subito."""
        import json
        lic = json.loads((audio.SFX_DIR / "licenze.json").read_text())
        for nome in ("cassa", "zip", "tela", "stoffa", "gonfia", "impatto"):
            self.assertEqual(lic[nome]["licenza"], "CC0", nome)
            x = audio.campione(nome)
            self.assertGreater(abs(x).max(), 0.5, nome)
        for nome in set(regia3d.SUONO_FAI.values()) | set(regia3d.SUONO_ENTRA.values()):
            self.assertTrue((audio.SFX_DIR / f"{nome}.wav").exists() or nome in audio.RIPIEGO, nome)


if __name__ == "__main__":
    unittest.main()


class GraficheTest(unittest.TestCase):
    """Antonio, 2026-12-06: "ci vuole qualcosa di più dinamico, i numeroni che crescono". Le grafiche partono sulla
    parola come il resto e hanno il loro suono: salita mentre il numero sale, ding quando arriva, timbro sulla parola."""

    def test_suoni_delle_grafiche(self):
        frasi = [frase("Ne vendeva un casino, così ci stamparono il suo nome.", 0.05, 3.0),
                 frase("Ma per quel nome non prese un soldo.", 3.2, 5.5)]
        righe = [{"testo": "x", "scheda": {"scena3d": {"grafiche": [
                     {"tipo": "numero", "parola": "casino", "da": 0, "a": 600, "unita": " milioni", "durata": 1.0}]}}},
                 {"testo": "y", "scheda": {"scena3d": {"grafiche": [{"tipo": "parola", "parola": "soldo", "testo": "$ 0"}]}}}]
        self.assertEqual(regia3d.risolvi(righe, frasi), [])
        ev = regia3d.suoni(righe, frasi)
        nomi = [n for _, n, _ in ev]
        self.assertEqual(nomi, ["pozione", "ding", "timbro"])   # 2026-12-07: la salita sotto la barra è diventata pozione
        g = righe[0]["scheda"]["scena3d"]["grafiche"][0]
        t_salita, t_ding = ev[0][0], ev[1][0]
        self.assertAlmostEqual(t_ding - t_salita, 1.0, places=2)                  # il ding quando il numero arriva
        self.assertAlmostEqual(t_salita, g["al"], places=3)
        self.assertEqual(ev[0][2]["liv"], regia3d.LIV_GRAFICA)                    # la salita si deve sentire

    def test_arrivo_non_pesta_un_altro_colpo(self):
        frasi = [frase("Ne vendeva un casino, così ci stamparono il suo nome.", 0.05, 3.0)]
        righe = [{"testo": "x", "scheda": {"scena3d": {"grafiche": [{"tipo": "numero", "parola": "casino", "durata": 0.0}],
                  "oggetti": [{"tipo": "cartellino", "azioni": [{"parola": "casino", "fai": "dondola", "suono": "timbro"}]}]}}}]
        regia3d.risolvi(righe, frasi)
        nomi = [n for _, n, _ in regia3d.suoni(righe, frasi)]
        self.assertNotIn("ding", nomi)
