# 16 — Ritmo e riempimento: lo schermo non è mai vuoto, mai fermo, mai uguale

Antonio, 2026-12-06, dopo gli Insights del reel Converse: "l'hook va benissimo e perfetto… Il problema è che le persone
poi non rimangono… si annoiano. Anche perché le grafiche erano tutte statiche, bruttine. Ci vuole qualcosa di più
dinamico, in cui ci sono i numeroni che crescono… se in una scena ci sono poche cose sullo schermo da far vedere,
probabilmente dovresti far vedere qualcos'altro, tipo un primo piano su una persona… non stancarti mai: crea sempre
cose nuove, scenari, devi essere molto creativo, devi fare stare attaccato allo schermo".
Studio con le fonti: `scrittura/studi/2026-12-06-ritmo-e-ritenzione.md`.

## Le regole
1. **Uno stacco ogni 2-3 s: mai più di 3 s sulla stessa inquadratura, ma nemmeno meno di 1,5 s** (CTA esclusa).
   Antonio, 2026-12-06, sul reel di prova con 4 stacchi in una frase: "ci sono troppi cambi di inquadratura
   rapidissimi, deve essere più chiaro". Al massimo 3 inquadrature per frase; la chiarezza vince sul ritmo. Il build
   stampa "avviso stacco rapido" sotto 1,4 s. Ogni stacco cambia davvero
   qualcosa: taglio (largo → primo piano → dettaglio), soggetto o lato. Due stacchi uguali di fila non si vedono.
   Il build stampa "avviso camera ferma".
2. **Il soggetto riempie lo schermo.** Almeno **metà degli stacchi sono stretti**: `primoPiano`, `mezzoBusto`,
   `dettaglio`, `quinta`, `dalBasso`. Le facce con l'espressione giusta sono il motore emotivo: chi parla, chi si
   stupisce, chi ride si vede in primo piano. Il campo largo serve solo a dire *dove siamo*, 1,5-2 s e via.
   `primoPiano` e `mezzoBusto` si mettono da soli alla distanza giusta (testa, o testa e torso, riempiono la loro
   zona; `riempi: false` per usare `dist`). Il build stampa "avviso scena vuota" quando il soggetto prende meno del
   30 % dell'altezza per più di 1 s: si stacca su un primo piano, un dettaglio o si mette una grafica.
3. **Mai uno schermo con poco da guardare.** Prima di scrivere le camere, per ogni frase chiediti: *cosa c'è di
   interessante nell'inquadratura in questo istante?* Se la risposta è "un omino in una stanza", cambia: primo piano
   sulla faccia, dettaglio sull'oggetto, un oggetto che entra, una grafica.
4. **Almeno una grafica a schermo per reel, meglio due** (`scena3d.grafiche`, `preset/blocchi/grafiche3d.js`):
   - `numero`: il numerone che sale e arriva con un colpo ("600 milioni" di paia), sul numero vero della storia
     (fonte in `fatti`). Numeri corti: `"a": 600, "unita": " milioni"`, mai 600000000;
   - `parola`: la parola o la cifra che sbatte come un timbro ("$ 0", "GRATIS", "VIETATO") sul momento forte;
   - `barra`: due barre che crescono per un confronto (lui 1, il marchio 100).
   Stanno sotto i sottotitoli (y 73 %), non coprono le facce; hanno il loro suono da sole (pozione per numero e barra, ding, timbro).
   Il numero nella **voce** resta vietato (10-scalpore): la voce dice "un casino", lo schermo dice "600 milioni".
5. **Niente che copre il soggetto.** Un personaggio tra la camera e la faccia inquadrata = "avviso coperto": si sposta
   o si cambia `angolo`.
6. **Crea, non riciclare** (Antonio: "usa cose già usate solamente quando veramente ne hai bisogno"). Ogni reel ha
   almeno una cosa nuova: un set, un oggetto, una posa, una grafica, un movimento di camera mai visti. Se la storia
   torna in un set già usato, cambia ora del giorno, angolo o cosa succede dentro. Nel resoconto ad Antonio si dice
   cosa c'è di nuovo.
7. **Il ritmo sale verso la risposta** con le azioni e le grafiche, non con stacchi più fitti (sempre ≥ 1,5 s): la
   grafica più forte sul momento della svolta, poi la risposta torna sull'immagine del gancio.

## Controlli automatici
- `copione controlla`: avviso se più di 3 inquadrature in una frase, se nessuna grafica, se meno del 50 % di stacchi stretti, se due stacchi uguali di fila;
  errore se una grafica ha un tipo sconosciuto.
- Build e `richieste fotogrammi`: "avviso stacco rapido", "avviso camera ferma", "avviso scena vuota", "avviso coperto". Si sistemano prima
  di consegnare, come inquadratura e compenetrazioni.
