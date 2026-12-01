import copy
import json
import tempfile
import unittest
from pathlib import Path

import yaml

from auto_ig import copione, richieste
from auto_ig.config import ROOT

# Branch teamup: l'esempio è il quiz TeamUp; le regole sono quelle di scrittura/regole.json adattate a TeamUp
# (niente parolacce, numeri ammessi nella voce, CTA per formato, scalpore facoltativo).
ESEMPIO = json.loads((ROOT / "scrittura" / "esempi" / "quiz-fortnite-sedicenne.json").read_text())


def buono():
    c = copy.deepcopy(ESEMPIO)
    c.pop("_nota", None)
    return c


class CopioneTest(unittest.TestCase):
    """Antonio, 2026-11-21: copione in JSON, regole in scrittura/ controllate a macchina."""

    def test_esempio_teamup_passa(self):
        errs, av = copione.controlla(buono())
        self.assertEqual(errs, [])
        self.assertLess(copione.stima_secondi(buono()), 25)

    def errori(self, c):
        return " | ".join(copione.controlla(c)[0])

    def test_struttura(self):
        c = buono()
        c["battute"] = [b for b in c["battute"] if b["ruolo"] != "rehook"]
        self.assertIn("rehook", self.errori(c))
        c = buono()
        c["battute"].append(dict(c["battute"][1]))          # dopo la risposta: la risposta non è ultima
        self.assertIn("risposta", self.errori(c))

    def test_gancio_lingua_cta(self):
        c = buono()
        c["battute"][0]["voce"] = "Oggi parliamo di Fortnite e del ragazzo che ha vinto la Coppa del Mondo nel 2019."
        e = self.errori(c)
        self.assertIn("gancio di", e)
        self.assertIn("oggi parliamo", e.lower())
        c = buono()
        c["cta"] = "Salvalo e mandalo subito a tutti quelli che giocano a Fortnite"
        self.assertIn("CTA di", self.errori(c))
        c["cta"] = "Mandalo al tuo duo!"                  # TeamUp: nessuna CTA fissa (regole.json → cta_obbligatoria)
        self.assertEqual(copione.controlla(c)[0], [])

    def test_attenzione(self):
        """Studio 2026-11-22 (scrittura/regole/09-attenzione.md): niente aperture vaghe, gancio concreto."""
        c = buono()
        c["battute"][0]["voce"] = "Ci hai mai fatto caso a questa mappa?"
        self.assertIn("apre con 'ci hai mai fatto caso'", self.errori(c))
        c["battute"][0]["voce"] = "Ragazzi, guardate questo torneo."
        self.assertIn("ragazzi", self.errori(c))
        c = buono()
        c["battute"][0]["voce"] = "questa storia è davvero strana. Nessuno la conosce, eppure è vera."
        self.assertTrue(any("appiglio concreto" in a for a in copione.controlla(c)[1]))
        self.assertFalse(any("appiglio concreto" in a for a in copione.controlla(buono())[1]))

    def test_fatti_e_ragionamento(self):
        c = buono()
        c["fatti"][0]["fonte"] = ""
        c["battute"][3].pop("fatto")
        c["strutture_valutate"] = c["strutture_valutate"][:2]
        c["autocontrollo"]["letto_ad_alta_voce"] = False
        e = self.errori(c)
        for pezzo in ("manca la fonte", "battuta 4", "strutture_valutate", "autocontrollo"):
            self.assertIn(pezzo, e)

    def test_pulito_per_i_minori(self):
        """TeamUp: scalpore facoltativo, parolacce vietate (vietate_minori), bestemmie e insulti mai."""
        c = buono()
        c.pop("scalpore", None)
        self.assertNotIn("scalpore", self.errori(c))
        c["battute"][1]["voce"] = "Occhio, è una cazzata pensare che trecentomila siano tanti."
        self.assertIn("vietate_minori", self.errori(c))
        c["battute"][1]["voce"] = "Porco dio, trecentomila sembra già tanto."
        self.assertIn("vietato SEMPRE", self.errori(c))
        c = buono()
        self.assertFalse(any("senza scossa" in a for a in copione.controlla(c)[1]))   # scossa non richiesta

    def test_numeri_ammessi_nella_voce(self):
        """TeamUp (regole.json → voce_senza_numeri: false): montepremi, round e anni si dicono."""
        c = buono()
        c["battute"][3]["voce"] = "È la C: 3.000.000 di dollari, alla World Cup del 2019."
        self.assertNotIn("brainrot", self.errori(c))

    def test_tono_per_battuta(self):
        """Con Gemini-TTS ogni battuta ha il suo tono."""
        c = buono()
        for b in c["battute"]:
            b["tono"] = "normale"
        c["battute"][0].pop("tono")
        errs, av = copione.controlla(c)
        self.assertTrue(any("battuta 1: manca 'tono'" in x for x in av), av)
        self.assertFalse(any("battuta 2: manca 'tono'" in x for x in av))
        c["battute"][0]["tono"] = "isterica"
        self.assertIn("tono 'isterica' non valido", self.errori(c))

    def test_regia_frase_per_frase_3d(self):
        """Antonio, 2026-11-28: nel 3D ogni frase ha la sua animazione sulle parole."""
        c = buono()
        for b in c["battute"]:
            b["scheda"] = {"scena3d": {"cast": [{"chi": "tu", "azioni": [{"parola": b["voce"].split()[0], "posa": "indica"}]}]}}
        self.assertNotIn("animazione sulle parole", self.errori(c))
        c["battute"][2]["scheda"] = {"scena3d": {"set": "parco"}}
        self.assertIn("battuta 3: nessuna animazione sulle parole", self.errori(c))

    def test_parola_forte_detta_e_scritta(self):
        c = buono()
        c["parola_forte"] = {"parola": "Coppa", "perche": "prova"}
        self.assertIn("non scritta a schermo", self.errori(c))

    def test_in_richiesta_e_load(self):
        d = copione.in_richiesta(buono(), {"formato": "quiz", "resa": "2d"})
        self.assertEqual(d["copione"][0]["scheda"]["tipo"], "gancio")
        self.assertEqual(d["copione"][0]["scheda"]["titolo"], "Ha 16 anni. Quanto ha vinto?")
        self.assertEqual(d["copione"][3]["scheda"]["giusta"], 2)
        self.assertEqual(d["cta"], "Scrivi nei commenti: A, B o C?")
        self.assertIn("parola forte", d["parola_forte_motivo"])
        # load(): il JSON entra nella richiesta, e un copione sbagliato blocca
        cart = Path(tempfile.mkdtemp()) / "2026-11-30-x"
        cart.mkdir()
        (cart / "richiesta.yaml").write_text(yaml.safe_dump({
            "titolo": "x", "formato": "quiz", "resa": "2d", "scena": "cartoon2d",
            "colori": {"sfondo": "#690aba", "accento": "#32bbf0"}}))
        (cart / "copione.json").write_text(json.dumps(buono(), ensure_ascii=False))
        self.assertEqual(richieste.load(cart)["copione"][3]["testo"], ESEMPIO["battute"][3]["voce"])
        rotto = buono()
        rotto["cta"] = "uno due tre quattro cinque sei sette otto"
        (cart / "copione.json").write_text(json.dumps(rotto, ensure_ascii=False))
        with self.assertRaises(ValueError):
            richieste.load(cart)


if __name__ == "__main__":
    unittest.main()
