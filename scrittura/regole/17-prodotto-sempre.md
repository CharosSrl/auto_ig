# 17 — Il prodotto sempre in scena, sempre perfetto

Antonio, 2026-12-06, sul reel Converse: "in questo video si parla di Converse, ma in generale del prodotto. Il prodotto
deve essere sempre presente, sempre in massima qualità, con un render perfetto". Nel reel non si vedeva mai una All
Star: solo un cartellino con scritto "Chuck Taylor".

## Le regole
1. **Il prodotto di cui parla la storia è in scena in ogni battuta**: a terra, su un bancone, in vetrina, ai piedi o
   addosso ai personaggi, in dettaglio. Nel copione è l'oggetto con `"protagonista": true` (torna da solo nel finale).
2. **Gancio e risposta lo mostrano da vicino** con una camera `dettaglio` sul suo `id`: il fotogramma 0 e la
   rivelazione stanno sul prodotto (la risposta svela il nome sul prodotto, non su un cartellino).
3. **Modellato dettagliato e fedele, mai a cubetti** (regola del 2026-11-30): materiali veri (tela con la trama, gomma,
   pelle lucida, metallo), cuciture, lacci, suola, proporzioni giuste. **Niente loghi né scritte del marchio**: la
   forma sì, il logo no. Se il prodotto non esiste nel catalogo si costruisce (`preset/blocchi/oggetti3d_*.js`) e si
   guarda da tutti i lati nel laboratorio (`python -m auto_ig.video.lab oggetti3d "tipo=<tipo>&s=600" out.png`), con una
   critica onesta: se non si riconosce a colpo d'occhio, si rifà.
4. **Anche addosso**: se il prodotto si indossa, i personaggi della storia lo portano (`cast[].scarpe`,
   per esempio `{"tipo": "allstar"}`), così è in campo anche nei primi piani larghi e nelle camminate.
5. **Il prodotto non compenetra nessuno** e non è mai tagliato: si mette in un punto libero del set, non ai piedi di
   chi si muove.

## Catalogo prodotti dettagliati (2026-12-06)
crocs, anfibio, sneaker (running), wallabee, piumino, bomber, jeans, pantaloncini, giaccaPelle, maglietta,
**chuck** (tela alta col puntale di gomma, forma delle Chuck Taylor All Star: `colore`, `strisce`, `paio`; fai gira,
salta, calpesta, brilla). Scarpe degli avatar: anche `allstar`.

## Controlli automatici (`copione controlla`)
Avviso se nessun oggetto ha `protagonista: true`, se una battuta non ha il prodotto in scena, se gancio o risposta non
hanno un `dettaglio` sul prodotto.
