import copy
import json
import tempfile
import unittest
from pathlib import Path

import yaml

from auto_ig import copione, richieste
from auto_ig.config import ROOT

ESEMPIO = json.loads((ROOT / "scrittura" / "esempi" / "curiosita-prada-nonno.json").read_text())


def buono():
    c = copy.deepcopy(ESEMPIO)
    c.pop("_nota", None)
    # l'esempio è di novembre: dal 2027-01-02 il gancio ha la frase fissa (Antonio: "mettila in tutti i formati")
    g = c["battute"][0]["voce"] = "Dei ladri rubano scarpe Prada, vietato venderle, e il finale non te lo aspetterai."
    for x in c["ganci_valutati"]:
        if x.get("scelto"):
            x["testo"] = g
    return c


class CopioneTest(unittest.TestCase):
    """Antonio, 2026-11-21: copione in JSON, regole in scrittura/ controllate a macchina."""

    def test_esempio_prada_passa(self):
        errs, av = copione.controlla(buono())
        self.assertEqual(errs, [])
        self.assertLess(copione.stima_secondi(buono()), 25)

    def test_frase_fissa_nel_gancio(self):
        for f in ("curiosita", "quiz", "storia", "serie", "vs", "appuntamento"):
            c = buono()
            c["formato"] = f
            if f == "serie":
                c["serie"] = {"titolo": "x", "parte": 1, "scelte": {"A": "a", "B": "b"}}
            self.assertNotIn("manca la frase fissa", " | ".join(copione.controlla(c)[0]), f)
            c["battute"][0]["voce"] = "Dei ladri rubano scarpe Prada nel deserto."
            self.assertIn("manca la frase fissa", " | ".join(copione.controlla(c)[0]), f)
            errs, av = copione.controlla(c, cta_fissa=False)   # video già fatto: solo avviso
            self.assertNotIn("manca la frase fissa", " | ".join(errs), f)
            self.assertIn("manca la frase fissa", " | ".join(av), f)

    def test_gancio_per_estranei(self):
        # Antonio, 2026-12-18: la parte 2 aperta con "Ha vinto la B:" non l'ha vista nessuno
        c = buono()
        g = c["battute"][0]["voce"] = "Ha vinto la B: suo padre ti apre in giacca e cravatta."
        for x in c["ganci_valutati"]:
            if x.get("scelto"):
                x["testo"] = g
        av = " | ".join(copione.controlla(c)[1])
        self.assertIn("estraneo non capisce", av)
        self.assertIn("ganci valutati", av)
        self.assertNotIn("estraneo non capisce", " | ".join(copione.controlla(buono())[1]))

    def errori(self, c):
        return " | ".join(copione.controlla(c)[0])

    def test_niente_domande_di_due_parole(self):
        # Antonio 2026-12-03: "domande di due parole, tipo I ricchi?" → il build si ferma; la chiusura a scelta è libera
        c = buono()
        c["battute"][1]["voce"] = "I ricchi? Calzoni al ginocchio e calze di seta, sempre."
        self.assertIn("13-storytelling", self.errori(c))

    def test_chiusura_senza_domanda(self):
        # Antonio 2026-12-08: "il comment seeking deve venire dall'argomento divisivo… non chiedere esplicitamente sì o no"
        c = buono()
        c["battute"][-1]["voce"] = c["battute"][-1]["voce"].rstrip() + " Tu lo sapevi? Sì o no?"
        self.assertIn("chiude chiedendo un commento", self.errori(c))
        c = buono()
        c["battute"][-1]["voce"] = c["battute"][-1]["voce"].rstrip() + " Scrivilo nei commenti."
        self.assertIn("chiude chiedendo un commento", self.errori(c))
        self.assertNotIn("chiude chiedendo", self.errori(buono()))

    def test_gancio_che_non_spoilera(self):
        # Antonio 2026-12-03: "un hook che non ti riassume tutto all'inizio… deve mettere ansia, curiosità"
        c = buono()
        c.pop("segreto")
        self.assertIn("manca 'segreto'", self.errori(c))
        c = buono()
        c["battute"][1]["voce"] = "Lei voleva solo il nylon dei bauli, ma il padre non la ascoltava mai."
        self.assertIn("svela il segreto", self.errori(c))
        c = buono()
        c["battute"][0]["voce"] = "Il fondatore di Prada vietò alle donne di lavorare. Ecco perché."
        c["battute"][0]["tono"] = "normale"
        errs, av = copione.controlla(c)
        av = " | ".join(av)
        self.assertIn("il gancio spiega", av)
        self.assertIn("d'un fiato", av)
        self.assertIn("tono del gancio", " | ".join(errs))     # Antonio 2026-12-04: il gancio è sempre [angry]

    def test_avviso_storia_senza_svolta_e_frasi_uguali(self):
        c = buono()
        for b in c["battute"]:
            b["voce"] = "Questa frase ha proprio sette parole."
        av = " | ".join(copione.controlla(c)[1])
        self.assertIn("nessuna svolta", av)
        self.assertIn("frasi tutte corte e uguali", av)

    def test_avviso_margine_durata(self):
        # palestra 2026-12-03: sanculotti stimati 24,9 s, veri 28,9 s → sopra i 22 s stimati arriva un avviso
        c = buono()
        c["formato"] = "quiz"     # il quiz resta sotto i 25 s (la storia è lunga di base dal 2026-12-20)
        r = copione.regole()
        lunga = "e poi"
        while copione.stima_secondi(c, r) <= r["secondi"]["margine"]:
            c["battute"][1]["voce"] += " " + lunga
        self.assertLessEqual(copione.stima_secondi(c, r), r["secondi"]["max"])
        self.assertTrue(any("conviene accorciare" in a for a in copione.controlla(c)[1]))

    def test_storia_lunga_di_base(self):
        # Antonio, 2026-12-20: "storia lunga (30-40 s) come formato di base"
        c = buono()
        c["formato"] = "storia"
        corta = copione.stima_secondi(c, copione.regole())
        if corta < 34:
            self.assertTrue(any("30-40 s" in a for a in copione.controlla(c)[1]))
        while copione.stima_secondi(c, copione.regole()) <= 34:
            c["battute"][1]["voce"] += " e poi"
        self.assertFalse(any("oltre" in e for e in copione.controlla(c)[0]))

    def test_struttura(self):
        c = buono()
        c["battute"] = [b for b in c["battute"] if b["ruolo"] != "rehook"]
        self.assertIn("rehook", self.errori(c))
        c = buono()
        c["battute"].append(dict(c["battute"][1]))          # dopo la risposta: la risposta non è ultima
        self.assertIn("risposta", self.errori(c))

    def test_gancio_lingua_cta(self):
        c = buono()
        c["battute"][0]["voce"] = "Oggi parliamo di Prada e del suo fondatore che aveva vietato alle donne di lavorare lì."
        e = self.errori(c)
        self.assertIn("gancio di", e)
        self.assertIn("oggi parliamo", e.lower())
        c = buono()
        c["cta"] = "Salvalo e mandalo subito a tutti quelli che amano Prada"
        self.assertIn("CTA di", self.errori(c))
        c["cta"] = "Mandalo a chi ama Prada!"            # Antonio, 2026-12-08: niente CTA nel video
        self.assertIn("niente CTA nel video", self.errori(c))
        errs, av = copione.controlla(c, cta_fissa=False)  # video già fatto prima della regola: va bene
        self.assertFalse(any("CTA" in e for e in errs))

    def test_attenzione(self):
        """Studio 2026-11-22 (scrittura/regole/09-attenzione.md): niente aperture vaghe, gancio concreto."""
        c = buono()
        c["battute"][0]["voce"] = "Ci hai mai fatto caso a questa punta?"
        self.assertIn("apre con 'ci hai mai fatto caso'", self.errori(c))
        c["battute"][0]["voce"] = "Ladies, guardate la vostra camicia."
        self.assertIn("ladies", self.errori(c))
        c = buono()
        c["battute"][0]["voce"] = "questa storia è davvero strana. Nessuno la conosce, eppure è vera."
        self.assertTrue(any("appiglio concreto" in a for a in copione.controlla(c)[1]))
        self.assertFalse(any("appiglio concreto" in a for a in copione.controlla(buono())[1]))

    def test_fatti_e_ragionamento(self):
        c = buono()
        c["fatti"][0]["fonte"] = ""
        c["battute"][1].pop("fatto")
        c["strutture_valutate"] = c["strutture_valutate"][:2]
        c["autocontrollo"]["letto_ad_alta_voce"] = False
        e = self.errori(c)
        for pezzo in ("manca la fonte", "battuta 2", "strutture_valutate", "autocontrollo"):
            self.assertIn(pezzo, e)

    def test_scalpore_e_linee_rosse(self):
        """Antonio, 2026-11-24: scalpore, slang e parolacce sì; bestemmie e insulti a gruppi mai."""
        c = buono()
        c.pop("scalpore")
        self.assertIn("scalpore", self.errori(c))
        self.assertTrue(any("scalpore" in a for a in copione.controlla(c, cta_fissa=False)[1]))   # video vecchio
        c = buono()
        c["battute"][1]["voce"] = "Bro, il nonno di Miuccia era un genio del cazzo, ma tipo davvero."
        self.assertNotIn("vietato", self.errori(c))
        c["battute"][1]["voce"] = "Porco dio, il nonno vietava le donne."
        self.assertIn("vietato SEMPRE", self.errori(c))
        c = buono()
        c["battute"][0]["voce"] = "Prada aveva un nonno con una regola sulle donne."
        self.assertTrue(any("senza scossa" in a for a in copione.controlla(c)[1]))
        c["battute"][0]["voce"] = "Prada ti frega da cent'anni, e il nonno era peggio."
        self.assertFalse(any("senza scossa" in a for a in copione.controlla(c)[1]))

    def test_facilissimo_niente_date_e_percentuali(self):
        """Antonio, 2026-11-24: 'quando dici le date dici prima, dopo; l'80% è un botto'."""
        for frase in ("Nel 1927 i negozi lo consigliano ai maschi.", "L'80% delle vendite va alle signore.",
                      "Negli anni quaranta cambia tutto, bro.", "Le compra il cinquanta per cento delle signore."):
            c = buono()
            c["battute"][1]["voce"] = frase
            self.assertIn("brainrot", self.errori(c), frase)
        c = buono()
        c["battute"][1]["voce"] = "Prima era dei maschi, poi un botto di negozi lo cambia."
        self.assertNotIn("brainrot", self.errori(c))

    def test_tono_per_battuta(self):
        """Antonio, 2026-11-28: voce gemini-charon, ogni battuta col suo tono."""
        c = buono()
        for b in c["battute"]:
            b["tono"] = "normale"
        c["battute"][0].pop("tono")
        errs, av = copione.controlla(c)
        self.assertTrue(any("battuta 1: manca 'tono'" in x for x in av), av)
        self.assertFalse(any("battuta 2: manca 'tono'" in x for x in av))
        c["battute"][0]["tono"] = "isterica"
        self.assertIn("tono 'isterica' non valido", self.errori(c))

    def test_frasi_chiare(self):
        """Antonio, 2026-12-04: "scritto male, pensato peggio… storia lineare… niente cose strane" (15-frasi-chiare)."""
        c = buono()
        c["autocontrollo"].pop("storia_in_fila")
        self.assertIn("storia_in_fila", self.errori(c))
        c = buono()
        c["battute"][1].pop("capisce")
        self.assertIn("battuta 2: manca 'capisce'", self.errori(c))
        c = buono()
        c["battute"][1]["voce"] = "Per anni quella roba era sparita, e chi non l'aveva si disegnava una riga per fingere."
        e = self.errori(c)
        self.assertIn("'quella roba' è vago", e)
        self.assertIn("'fingere' lasciato a metà", e)
        c = buono()
        c["battute"][1]["voce"] = "Altrove, si picchiano in fila davanti al negozio del paese."
        self.assertIn("'altrove' è vago", self.errori(c))
        c = buono()
        c["battute"][1]["voce"] = "Si disegnano una riga per fingere di averle tutte addosso, ogni giorno."
        self.assertNotIn("'fingere' lasciato a metà", self.errori(c))

    def test_toni_corrado(self):
        """Antonio, 2026-12-04: [angry] gancio, [annoyed] e [sarcastic] corpo, [excited] solo in chiusura."""
        self.assertEqual(self.errori(buono()), "")
        c = buono()
        c["battute"][1]["tono"] = "felice"
        self.assertIn("battuta 2: tono 'felice' qui non va", self.errori(c))
        c = buono()
        c["battute"][2]["tono"] = "arrabbiata"
        self.assertIn("battuta 3: tono 'arrabbiata' qui non va", self.errori(c))
        c = buono()
        c["battute"][0]["tono"] = "sarcastica"
        self.assertIn("tono del gancio 'sarcastica'", self.errori(c))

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
        c["battute"][0]["schermo"] = "Donne in Prada?"
        self.assertIn("non scritta a schermo", self.errori(c))

    def test_in_richiesta_e_load(self):
        d = copione.in_richiesta(buono(), {"formato": "curiosita", "resa": "2d"})
        self.assertEqual(d["copione"][0]["scheda"]["tipo"], "gancio")
        self.assertEqual(d["copione"][2]["scheda"]["tipo"], "rehook")
        self.assertEqual(d["copione"][0]["scheda"]["titolo"], "Donne in Prada? Vietato")
        self.assertEqual(d["censura"], ["vietato"])
        self.assertEqual(d["voce"]["pronuncia"]["Miuccia"], "Miùccia")
        # load(): il JSON entra nella richiesta, e un copione sbagliato blocca
        cart = Path(tempfile.mkdtemp()) / "2026-11-30-x"
        cart.mkdir()
        (cart / "richiesta.yaml").write_text(yaml.safe_dump({
            "titolo": "x", "formato": "curiosita", "resa": "2d", "scena": "cartoon2d",
            "colori": {"sfondo": "#1d2b24", "accento": "#a8e0b8"}}))
        (cart / "copione.json").write_text(json.dumps(buono(), ensure_ascii=False))
        self.assertEqual(richieste.load(cart)["copione"][4]["testo"], ESEMPIO["battute"][4]["voce"])
        rotto = buono()
        rotto["cta"] = "uno due tre quattro cinque sei sette otto"
        (cart / "copione.json").write_text(json.dumps(rotto, ensure_ascii=False))
        with self.assertRaises(ValueError):
            richieste.load(cart)


if __name__ == "__main__":
    unittest.main()


class RitmoTest(unittest.TestCase):
    """Antonio, 2026-12-06: "le persone non rimangono… grafiche statiche… se ci sono poche cose sullo schermo, un primo
    piano". Nei reel 3D: almeno una grafica a schermo e almeno metà degli stacchi stretti."""

    def copione3d(self, camere, grafiche=None):
        c = buono()
        for b in c["battute"]:
            b.setdefault("scheda", {})["scena3d"] = {"set": "negozio", "cast": [{"chi": "tu", "azioni": [{"parola": b["voce"].split()[0]}]}],
                                                    "camere": copy.deepcopy(camere)}
        if grafiche:
            c["battute"][1]["scheda"]["scena3d"]["grafiche"] = grafiche
        return c

    def test_avvisi_ritmo(self):
        larghi = [{"tipo": "figura", "chi": "tu"}, {"tipo": "campoLargo"}]
        av = " | ".join(copione.controlla(self.copione3d(larghi))[1])
        self.assertIn("piani stretti", av)
        stretti = [{"tipo": "mezzoBusto", "chi": "tu"}, {"tipo": "primoPiano", "chi": "tu"}]
        av = " | ".join(copione.controlla(self.copione3d(stretti))[1])
        self.assertNotIn("piani stretti", av)
        # Antonio, 2026-12-15: niente scritte che escono sopra la scena; 2026-12-16: le vignette solo se funzionali
        errs = " | ".join(copione.controlla(self.copione3d(stretti, [{"tipo": "numero", "parola": "x", "a": 3}]))[0])
        self.assertIn("senza 'funzione'", errs)
        errs = " | ".join(copione.controlla(self.copione3d(stretti, [{"tipo": "numero", "parola": "x", "a": 3,
                                                                       "funzione": "senza il numero non si capisce quanto costa"}]))[0])
        self.assertNotIn("senza 'funzione'", errs)
        errs = " | ".join(copione.controlla(self.copione3d(stretti, [{"tipo": "scelta", "lettera": "A", "testo": "giacca"}]))[0])
        self.assertNotIn("senza 'funzione'", errs)

    def test_formato_vs(self):
        # Antonio, 2026-12-31: "questo format funziona… lo devi scolpire nella roccia (quello dei vs)"
        c = copione.modello_vs()
        voci = ["I poveri si vestono meglio dei ricchi, e il finale non te lo aspetterai.",
                "I ricchi pagano un maglione bucato.",
                "I poveri invece vanno al mercato.", "Poi una ragazza si copre di marche.", "Una signora la guarda male.",
                "Le bastava una maglia nera.", "Invialo a quello che fa il ricco, e vediamo se ti offre la cena."]
        for b, v in zip(c["battute"], voci):
            b["voce"] = v
        c["vs"] = {"a": "poveri", "b": "ricchi", "vince": "poveri"}
        c["commento"] = "io con l'app cintre sembro ricca"
        self.assertEqual(copione.controlla_vs(c), [])
        self.assertFalse(any("seconda persona" in a for a in copione.controlla(c)[1]))
        def errori(**kw):
            d = json.loads(json.dumps(c))
            for k, v in kw.items():
                if k[0] == "b":
                    d["battute"][int(k[1:])]["voce"] = v
                else:
                    d[k] = v
            return " | ".join(copione.controlla(d)[0])
        self.assertIn("{a, b, vince}", errori(vs={"a": "poveri", "b": "ricchi", "vince": "nessuno"}))
        self.assertIn("non nomina 'ricchi'", errori(b0="I poveri si vestono meglio di tutti."))
        self.assertIn("'poveri' non viene mai", errori(b2="Al mercato si spende poco."))
        # Antonio, 2027-01-02: "rimuovi per sempre la cta nei video vs"
        self.assertIn("niente pubblicità", errori(b1="Video sponsorizzato dall'app Cintre, che abbina meglio dei ricchi."))
        d = json.loads(json.dumps(c))
        d["battute"][1]["scheda"] = {"scena2d": {"camere": [{"tipo": "quadro", "quadro": "sponsor"}]}}
        self.assertIn("niente pubblicità", " | ".join(copione.controlla_vs(d)))
        self.assertIn("il finale non te lo aspetterai", errori(b0="I poveri si vestono meglio dei ricchi, e si vede."))
        self.assertIn("mai una domanda", errori(b0="Si vestono meglio i poveri o i ricchi?"))
        self.assertIn("Invialo a", errori(b6="Vestirsi bene si impara."))
        self.assertIn("manca 'commento'", errori(commento=""))

    def test_formato_appuntamento(self):
        # Antonio, 2026-12-31: "facciamo un nuovo format: primo appuntamento su tinder"
        c = copione.modello_appuntamento()
        for b in c["battute"]:
            b["voce"] = "Lei si prova un vestito."
        c["battute"][0]["voce"] = "Primo appuntamento su Tinder, e lui è bellissimo."
        c["battute"][5]["voce"] = "Allora apri l'app Cintre."
        c["battute"][0]["scheda"] = {"scena2d": {"camere": [{"tipo": "quadro", "quadro": q} for q in ("occhi", "foto", "app")]}}
        c["appuntamento"] = {"posto": "paracadute", "finale": "bacio"}
        c["commento"] = "raga senza l'app cintre ero persa"
        self.assertEqual(copione.controlla_appuntamento(c), [])
        c["battute"][1]["voce"] = "Apri l'app Cintre."
        self.assertIn("una volta sola", " ".join(copione.controlla_appuntamento(c)))
        c["battute"][5]["voce"] = "Ti cambi."
        self.assertIn("seconda metà", " ".join(copione.controlla_appuntamento(c)))
        c["battute"][0]["scheda"] = {}
        self.assertIn("manca il quadro 'foto'", " ".join(copione.controlla_appuntamento(c)))

    def test_serie_chiude_sul_bivio(self):
        c = buono()
        c["battute"][-1]["voce"] = c["battute"][-1]["voce"].rstrip(".!") + ". Tu cosa scegli, A o B?"
        self.assertTrue(any("chiude chiedendo" in a for a in " ".join(sum(copione.controlla(c), [])).split("|")))
        c["serie"] = {"titolo": "La cena", "parte": 1, "scelte": {"A": "giacca", "B": "jeans"}}
        self.assertFalse(any("chiude chiedendo" in a for a in sum(copione.controlla(c), [])))
        c["serie"] = {"titolo": "La cena", "parte": 2, "scelte": {"A": "x", "B": "y"}}
        self.assertTrue(any("votato" in e for e in copione.controlla(c)[0]))

    def test_grafica_sconosciuta_e_stacchi_uguali(self):
        c = self.copione3d([{"tipo": "primoPiano", "chi": "tu"}, {"tipo": "primoPiano", "chi": "tu"}], [{"tipo": "torta"}])
        errs, av = copione.controlla(c)
        self.assertTrue(any("grafica 'torta'" in e for e in errs))
        self.assertTrue(any("due stacchi uguali" in a for a in av))

    def test_prodotto_sempre_in_scena(self):
        """Antonio, 2026-12-06: "il prodotto deve essere sempre presente, sempre in massima qualità"."""
        c = self.copione3d([{"tipo": "primoPiano", "chi": "tu"}, {"tipo": "mezzoBusto", "chi": "tu"}])
        av = " | ".join(copione.controlla(c)[1])
        self.assertIn("protagonista", av)
        for i, b in enumerate(c["battute"]):
            sc = b["scheda"]["scena3d"]
            if i != 2:
                sc["oggetti"] = [{"tipo": "chuck", "id": "p", "protagonista": i == 0}]
            sc["camere"].insert(0, {"tipo": "dettaglio", "chi": "p"})
        av = " | ".join(copione.controlla(c)[1])
        self.assertNotIn("protagonista\\\": true", av)
        self.assertIn("battuta 3: il prodotto (chuck) non è in scena", av)
        self.assertNotIn("manca il dettaglio", av)

    def test_troppe_inquadrature_per_frase(self):
        """Antonio, 2026-12-06: "troppi cambi di inquadratura rapidissimi, deve essere più chiaro"."""
        quattro = [{"tipo": t, "chi": "tu"} for t in ("primoPiano", "mezzoBusto", "dettaglio", "dalBasso")]
        av = " | ".join(copione.controlla(self.copione3d(quattro))[1])
        self.assertIn("4 inquadrature, troppe", av)
        av = " | ".join(copione.controlla(self.copione3d(quattro[:3]))[1])
        self.assertNotIn("inquadrature, troppe", av)


class SceneCurateTest(unittest.TestCase):
    """Antonio, 2026-12-08 (short di Einstein): scritte che si scrivono, dettaglio cerchiato, reazioni, loop."""

    def b(self, s3):
        return {"scheda": {"scena3d": s3}}

    def test_avvisi(self):
        povera = [self.b({"set": "aula", "cast": [{"chi": "tu"}]}), self.b({"set": "aula", "cast": [{"chi": "tu"}]}),
                  self.b({"set": "parco"})]
        av = " | ".join(copione.scene_curate(povera))
        for pezzo in ("battuta 2", "nessuna scritta", "nessun dettaglio cerchiato", "nessuna reazione corale", "loop"):
            self.assertIn(pezzo, av)
        lav = {"tipo": "lavagna", "righe": ["x"], "azioni": [{"fai": "scrivi"}, {"fai": "cerchia"}]}
        ricca = [self.b({"set": "aula", "oggetti": [lav],
                         "cast": [{"chi": "a", "espr": "lacrime"}, {"chi": "b", "azioni": [{"espr": "seria"}]}],
                         "camere": [{"tipo": "primoPiano", "chi": "a"}, {"tipo": "primoPiano", "chi": "b"}]}),
                 self.b({"set": "aula", "grafiche": [{"tipo": "numero"}]})]
        self.assertEqual(copione.scene_curate(ricca), [])
