# Studio 2026-12-06: perché la gente se ne va dopo il gancio, e come tenerla

## Il problema (Antonio, dagli Insights del reel Converse)
Il gancio col doppio senso funziona ("l'hook va benissimo e perfetto… ho visto i dati, fantastico"), ma dopo la gente
non resta: "si annoiano… le grafiche erano tutte statiche, bruttine".

## Diagnosi del reel Converse (foglio dei fotogrammi del 2026-12-06)
- **0-4 s, stessa inquadratura larga**: tre omini piccoli in fondo, il 60 % dello schermo è muro e pavimento. Proprio
  dopo il gancio, quando si decide se restare, non succede niente di nuovo.
- **Nessun primo piano**: le facce (sorpresa, risata, furba) c'erano ma non si vedevano mai.
- **Nessun numero o grafica**: "ne vendeva un casino" e "non prese un soldo" erano i momenti forti, e a schermo c'era
  solo un omino in un negozio vuoto.
- Il finale tornava sulla stessa inquadratura larga dell'inizio, per 4 s.
- **Bug trovato in mezzo** (corretto): `mezzoBusto` con la `dist` dei copioni (7-11) inquadrava in realtà la figura
  intera, piccola; la scatola del busto includeva le braccia aperte e la camera andava lontanissima. E il fotogramma 0
  (e ogni provino) puntava la camera con la posizione del fotogramma prima: nel reel di prova il gancio inquadrava le
  ginocchia di un'altra persona.

## Cosa dicono le fonti (con prudenza: sono quasi tutti blog di creator e strumenti, dati non verificati)
- **Cambiare l'immagine ogni 2-4 s** è indicata come la tecnica più forte per gli short senza volto; una guida dice
  che con cambi di scena ogni 2-3 s la ritenzione media è molto più alta che con scene di 6+ s, e suggerisce 8-12
  scene in 30 s ([fluxnote](https://fluxnote.io/guides/faceless-shorts-retention-tips-2026)).
- **Pattern interrupt**: uno zoom improvviso, un cambio di colore o di scena, un suono rompono l'autopilota di chi
  scorre; ma devono servire al contenuto, se sono decorativi non tengono ([CapCut](https://www.capcut.com/create/pattern-interrupt-technique-short-form-video),
  [Skool](https://www.skool.com/lmgs-ai-academy/the-pattern-interrupt-why-your-videos-get-swiped?p=1f56ca82)).
- **Alternare largo, medio e primo piano ogni 1-2 s** ([Medium](https://medium.com/@techwithlandon/want-over-70-retention-on-your-short-form-videos-heres-how-to-do-it-5ce7bae94a43)).
- **Nel verticale si riempie l'inquadratura**: avvicinarsi al soggetto, primi piani stretti; troppa aria sopra la testa
  rende la faccia lontana; però non tutto primo piano, qualche piano medio per orientarsi
  ([Colorado State](https://social.colostate.edu/best-practices/vertical-video-and-using-composition-rules/),
  [dev.to](https://dev.to/cartney/vertical-video-composition-for-drama-4-rules-they-dont-teach-c0l)).
- **Testo animato** batte il testo fermo, se non è troppo ([fluxnote](https://fluxnote.io/guides/faceless-shorts-text-overlay-tips-2026)).
- **MrBeast**: un cambio di stimolo ogni 3-5 s; ma anche lui ha rallentato i tagli lasciando "respirare" le scene: il
  ritmo serve la storia, non il contrario ([livecounts](https://livecounts.io/blog/youtube/how-mrbeast-uses-pattern-interrupts-every-4-seconds),
  [Tubefilter](https://www.tubefilter.com/2024/03/04/mrbeast-editing-style-number-of-cuts-per-video/amp/),
  [AIR](https://air.io/en/youtube-glossary/what-is-retention-editing)).
- Gli explainer 3D senza volto tipo Zack D. Films sono il genere più vicino al nostro; non ho trovato dati affidabili
  sul perché funzionano, solo la regola generale "il movimento serve la storia"
  ([Rusnok](https://danielrusnok.substack.com/p/how-a-faceless-channel-engineered)).

## Cosa abbiamo fatto
- `preset/blocchi/grafiche3d.js`: numeroni che salgono e arrivano col colpo, parole-timbro, barre; stile fumetto
  (contorno spesso, banda di luce, ombra piena, raggi da vignetta, scintille), sotto i sottotitoli; suoni automatici.
- Camera: `primoPiano` e `mezzoBusto` riempiono la loro zona; primo piano sopra i sottotitoli; nei piani stretti gli
  altri oggetti non fanno più allontanare la camera; posizioni sempre del fotogramma giusto.
- Avvisi nuovi: camera ferma (> 3 s), scena vuota (soggetto < 30 % dell'altezza per > 1 s), soggetto coperto; nel
  copione: nessuna grafica, meno del 50 % di stacchi stretti, stacchi uguali di fila.
- Regola `regole/16-ritmo-e-riempimento.md`, riassunta nel BIGINO.
- Reel di prova: `richieste/2026-12-06-converse-ritmo-prova` (stesso copione del Converse, regia nuova: primi piani,
  "600 milioni" di paia che salgono, "$ 0" che sbatte), mandato ad Antonio per il confronto.

## Da verificare con i dati
Confrontare la ritenzione media (e il punto in cui la curva crolla) dei prossimi reel con quella del Converse. Se la
curva resta piatta dopo il gancio, il ritmo funziona; se crolla comunque a 3-5 s, il problema è la storia, non la regia.
