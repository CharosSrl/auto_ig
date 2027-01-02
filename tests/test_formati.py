import json
import tempfile
import unittest
from unittest import mock
from datetime import date
from pathlib import Path

import yaml

from auto_ig import formati, richieste
from auto_ig.video import SCENES_DIR

GRAFICA = SCENES_DIR.parent / "preset" / "grafica2d.js"


def curiosita(**kw):
    d = {"formato": "curiosita", "resa": "2d", "copione": [
        {"testo": "Tre curiosità.", "scheda": {"tipo": "gancio", "titolo": "3 curiosità", "icona": "lampadina"}},
        {"testo": "Uno: il tacco.", "scheda": {"tipo": "fatto", "numero": 1, "titolo": "Il tacco", "icona": "tacco"}},
    ]}
    d.update(kw)
    return d


class TestCatalogo(unittest.TestCase):
    def test_ogni_formato_ha_scaletta_cta_e_due_rese(self):
        for nome, f in formati.catalogo()["formati"].items():
            self.assertTrue(f["struttura"] and f["hashtag"], nome)
            self.assertEqual(f["cta"], "", nome)          # Antonio, 2026-12-08: niente CTA nel video
            # la serie a puntate (2026-12-15) è solo 3D
            self.assertEqual(set(f["rese"]), {"serie": {"3d"}, "pausa": {"2d"}, "vs": {"2d"}, "appuntamento": {"2d"}, "vetrina": {"2d"}}.get(nome, set(formati.RESE)), nome)
            for resa, r in f["rese"].items():
                self.assertTrue(r["ricetta"], f"{nome} {resa}")
                for s in r["scene"]:
                    self.assertTrue((SCENES_DIR / f"{s}.html").exists(), s)

    def test_icone_del_catalogo_esistono_nel_preset(self):
        js = GRAFICA.read_text()
        corpo = js[js.index("export const ICONE"):]
        for nome in formati.catalogo()["icone_2d"]:
            self.assertRegex(corpo, rf"\n  {nome}\(ctx", nome)

    def test_tipi_di_scheda_gestiti_dalla_scena(self):
        html = (SCENES_DIR / "schede2d.html").read_text()
        for tipo, desc in formati.catalogo()["schede_2d"].items():
            if str(desc).startswith("(solo cartoon2d)"):           # infografiche: solo nella scena ad alto ritmo
                self.assertIn(f"s.tipo === '{tipo}'", (SCENES_DIR / "cartoon2d.html").read_text(), tipo)
                continue
            self.assertRegex(html, rf"\n    {tipo}\(s, u", tipo)

    def test_descrivi(self):
        self.assertIn("Resa 2d", formati.descrivi("quiz", "2d"))


class TestRegole(unittest.TestCase):
    def test_cta_solo_se_scritta(self):
        self.assertEqual(len(formati.copione(curiosita())), 2)          # Antonio, 2026-12-08: niente CTA di base
        righe = formati.copione(curiosita(cta="Segui la pagina e metti like!"))   # reel vecchi: la CTA resta
        self.assertEqual(len(righe), 3)
        self.assertEqual(righe[-1]["scheda"]["tipo"], "cta")
        self.assertEqual(len(formati.copione({**curiosita(), "copione": righe})), 3)   # già presente: non raddoppia
        self.assertEqual(formati.copione(curiosita(cta="Scarica Cintre!"))[-1]["testo"], "Scarica Cintre!")

    def test_senza_formato_nulla_cambia(self):
        d = {"copione": ["a", "b"], "scena": "testo"}
        self.assertEqual(formati.copione(d), ["a", "b"])
        self.assertEqual(formati.valida(d), [])
        self.assertEqual(formati.schede(["a"]), "")

    def test_validazione(self):
        self.assertEqual(formati.valida(curiosita()), [])
        self.assertIn("inesistente", " ".join(formati.valida(curiosita(formato="ricetta"))))
        self.assertIn("resa", " ".join(formati.valida(curiosita(resa="4d"))))
        d = curiosita(); d["copione"].append("senza scheda")
        self.assertIn("serve 'scheda'", " ".join(formati.valida(d)))
        d = curiosita(); d["copione"][1]["scheda"]["icona"] = "drago"
        self.assertIn("icona 'drago'", " ".join(formati.valida(d)))
        d = curiosita(); d["copione"].reverse()
        self.assertIn("gancio", " ".join(formati.valida(d)))
        # dal 2026-11-25 le curiosità 3D hanno la scena blocchi3d (avatar a blocchi): non va più "creata"
        self.assertEqual(formati.scena(curiosita(resa="3d", copione=["x"])), "blocchi3d")
        self.assertEqual(formati.valida(curiosita(resa="3d", copione=["x"], scena="armadio_infinito")), [])

    def test_schede_e_scena(self):
        s = json.loads(formati.schede(formati.copione(curiosita())))
        self.assertEqual([x["tipo"] for x in s], ["gancio", "fatto"])
        self.assertEqual(formati.scena(curiosita()), "storia2d")      # 2D illustrato di base dal 2026-12-18


class TestRichiesta(unittest.TestCase):
    @mock.patch("auto_ig.regole.errori", return_value=[])   # qui si prova altro, non le regole di Antonio
    def test_nuova_con_formato_e_build(self, _r):
        base = Path(tempfile.mkdtemp())
        f = richieste.new("Quiz moda", base=base, day=date(2026, 11, 20), formato="quiz", resa="2d")
        data = yaml.safe_load((f / "richiesta.yaml").read_text())
        self.assertEqual((data["formato"], data["resa"], data["scena"]), ("quiz", "2d", "cartoon2d"))
        self.assertEqual([r["scheda"]["tipo"] for r in data["copione"]], ["gancio", "domanda", "domanda", "risposta", "commenta"])
        self.assertIn("#cintre", data["pubblicazione"]["caption"])
        richieste.load(f)                                     # lo scheletro è già valido

        calls = []
        def render(scene, params, seconds, out_dir, name=None, **kw):
            calls.append((scene, params, seconds)); (out_dir / f"{name}.mp4").write_bytes(b"x")
        def speak(lines, wav, *a, **kw):
            from auto_ig import voce
            wav.write_bytes(b"RIFF")
            return [voce.Sentence(t, i, i + 0.5, voce.word_timings(t, i, i + 0.5), tone)
                    for i, (t, tone) in enumerate(voce.normalize_lines(lines))], 7.0
        with self.assertRaisesRegex(ValueError, "foto"):     # quiz 2D: senza foto dal fotogramma 0 non si genera
            richieste.build(f, render_fn=render, speak_fn=speak)
        self.assertEqual(data["audio"], {"musica": True, "sfx": True})   # reel 2D: suoni accesi già nello scheletro
        data["copione"][0]["scheda"]["foto"] = "x.jpg"
        data["audio"] = {"musica": False, "sfx": False}       # il wav finto non si può mixare
        (f / "foto").mkdir(); (f / "foto" / "x.jpg").write_bytes(b"jpg")
        (f / "richiesta.yaml").write_text(yaml.safe_dump(data, allow_unicode=True))
        richieste.build(f, render_fn=render, speak_fn=speak)
        scene, params, seconds = calls[0]
        self.assertEqual(scene, "cartoon2d")
        self.assertEqual(len(params["atti"].split(",")), 5)   # 5 frasi, niente CTA (2026-12-08)
        self.assertNotEqual(json.loads(params["schede"])[-1]["tipo"], "cta")
        self.assertEqual(seconds, 7.5)                        # senza CTA: mezzo secondo di coda per il loop


if __name__ == "__main__":
    unittest.main()


class TestPresentatore(unittest.TestCase):
    """La mascotte Felpa che racconta nei reel 3D (Antonio, 2026-12-08)."""

    def test_spenta_di_base(self):
        # Antonio, 2026-12-15: "rimuoviamo anche il robot, che fa da mascotte. Per sempre"
        self.assertEqual(formati.presentatore({"scena": "blocchi3d"}), "")
        self.assertEqual(formati.presentatore({"scena": "blocchi3d", "presentatore": True}), "felpa")
        self.assertEqual(formati.presentatore({"scena": "blocchi3d", "presentatore": {"modello": "rocchetto"}}), "rocchetto")
        self.assertEqual(formati.presentatore({"scena": "blocchi3d", "presentatore": False}), "")
        self.assertEqual(formati.presentatore({"scena": "cartoon2d"}), "")

    def test_parametro_con_la_bocca(self):
        import wave
        import numpy as np
        with tempfile.TemporaryDirectory() as d:
            wav = Path(d) / "v.wav"
            x = (np.sin(np.linspace(0, 400, 44100)) * 12000 * (np.arange(44100) < 22050)).astype(np.int16)
            with wave.open(str(wav), "wb") as w:
                w.setnchannels(1); w.setsampwidth(2); w.setframerate(44100); w.writeframes(x.tobytes())
            p = json.loads(richieste._presentatore({"scena": "blocchi3d", "presentatore": True}, wav, 1.0))
        self.assertEqual(p["modello"], "felpa")
        self.assertEqual(len(p["e"]), 30)
        self.assertGreater(int(p["e"][5], 36), 20)     # parla: bocca aperta
        self.assertEqual(p["e"][25], "0")             # silenzio: bocca chiusa
        self.assertEqual(richieste._presentatore({"scena": "blocchi3d", "presentatore": False}, wav, 1.0), "")
