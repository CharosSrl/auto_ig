# 13 · Storytelling: si racconta, non si interroga (2026-12-03)

Antonio, 2026-12-03: "ultimamente stai generando video in cui è domanda-risposta, domanda e risposta, c'è domande di
due parole, tipo 'I ricchi?'". Studio: `studi/2026-12-03-storytelling-virali.md` (57 short virali misurati: Zack D.
Films, Nova Lectio, Barbascura X, Magnates Media, MrBallen e altri).

I numeri che contano (mediane):

| | Virali | Noi, prima di questa regola |
|---|---|---|
| Frasi che sono domande | 6 % (Zack D. Films 0 %) | 36 % |
| Parole per frase | 15,6, con scarto 7,5 | 7,9, con scarto 3,1 |
| Video con una svolta "ma" | 44 su 52 | 1 su 5 |

## Le regole

1. **Una storia, non un'intervista.** Le battute sono affermazioni che si passano il testimone. Le domande sono al
   massimo due (il gancio, se è a domanda, e il rehook) più la domanda a scelta finale ("Tu lo usi? Sì o no?").
2. **Mai domande di 1-3 parole** ("I ricchi?", "Stile?", "E Nîmes?", "Gli altri?"). Il build si ferma (`regole.json →
   storytelling`). La domanda a scelta finale è libera. Una domanda, se c'è, è intera: "Ma allora perché li
   chiamavano senza calzoni?"
3. **Le frasi si legano** (ma / quindi, mai "e poi"): ogni frase nasce dalla precedente.
   - causa: "così", "e allora", "per questo";
   - svolta: "ma", "solo che", "peccato che", "invece";
   - tempo: "finché", "e da quel giorno", "a un certo punto".

   **Almeno una svolta "ma"** che ribalta la storia (avviso se manca).
4. **La lunga porta, la secca colpisce.** Alterna una frase lunga (12-20 parole, ci sta tutta la scena) e una
   cortissima che commenta ("Un applauso.", "Geniale.", "E aveva ragione."). La frase corta è un'**affermazione**,
   mai una domanda. Avviso se nessuna frase supera le 11 parole o se sono tutte lunghe uguali.
   - Eccezione: "frasi intere da 6 a 14 parole" di 03-lingua vale per la chiarezza, non è un tetto.
   - Una frase da 18 parole detta d'un fiato si capisce meglio di tre frammenti da 6.
5. **Si parte dentro la storia**, con un soggetto e un fatto strano in una frase intera:
   - "I pantaloni lunghi che hai addosso, una volta, li portavano solo i poveri.";
   - non "Hai i pantaloni lunghi? Erano roba da poveri."
6. **Il rehook è una frase che riapre**, meglio se non è una domanda:
   - "Ma poi succede una cosa che ribalta tutto.";
   - "Solo che c'era un problema.";
   - "E qui arriva la parte assurda.";
   - "Ma non è neanche la cosa più strana."
7. **Frasi sicure**: via "forse", "magari", "potrebbe" se il fatto è certo. "Quando corri", non "se corri".
8. **Si chiude appena la curiosità è soddisfatta**: risposta + domanda a scelta + CTA. Meglio se la risposta torna
   sull'immagine del gancio (i pantaloni lunghi del gancio → "li mettono pure i ricchi").

## Brainrot sì, ma nel lessico

Parolacce, slang e ironia (10-scalpore) restano. Si fanno dentro frasi intere, come Barbascura X e Nova Lectio:
"non so che dromedari frequenti", "baguette anche al sud". Lo spezzettamento in domandine non è brainrot: è
cantilena, e fa anche sbagliare l'accento a Brian, che con due parole isolate non capisce che lingua parla.

## Prima → dopo

- Prima: "Hai i pantaloni lunghi? Erano roba da poveri. / E i ricchi? Al ginocchio, e calze di seta. / Gli altri?
  Lunghi."
  Dopo: "I pantaloni lunghi che hai addosso, una volta, li portavano solo i poveri. / I ricchi giravano con i calzoni
  al ginocchio e le calze di seta, e i pantaloni lunghi erano roba da lavoratori."
- Prima: "E quel buchino in cima… a che cazzo serve?"
  Dopo: "Ma quel buchino è lì proprio per questo."
- Prima: "Corri, e il tallone ti esce a ogni passo. / Sfrega… sfrega… e ti becchi una vescica."
  Dopo: "Perché quando corri il tallone scivola su e giù a ogni passo, sfrega, e alla fine ti becchi una vescica."

## Controlli in `copione controlla`

| Controllo | Effetto |
|---|---|
| Domanda di ≤ 3 parole (esclusa la chiusura a scelta) | errore |
| Più di 2 domande oltre alla chiusura | avviso |
| Nessuna svolta (ma, però, invece, eppure, solo che, peccato che, tranne che) | avviso |
| Nessuna frase da 11+ parole, oppure scarto delle lunghezze < 2,5 | avviso |
