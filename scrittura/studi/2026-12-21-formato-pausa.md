# Studio: il formato "metti in pausa al fotogramma giusto" (2026-12-21)

Antonio, 2026-12-21, su Telegram: un link a un reel con scritto "Nuovo format", e poi in chat: "aggiungi il format che
ti ho mandato su telegram".

## Il reel di partenza
- Il reel è di un produttore di musica techno, un'animazione 2D di 6,9 s a 30 fps in loop. Ha circa 2,2 milioni di like e 31 mila commenti, cioè 1 commento ogni 70 like (i nostri reel hanno quasi zero commenti).
- **La scena:** un club al buio con la folla disperata, le mani nei capelli. In basso c'è la consolle del DJ e al centro un display con scritto "NO SOUND". Un jack appeso a un cavo oscilla sopra la presa, che ha il contorno tratteggiato e luminoso.
- **La scritta in alto:** una pillola "LEVEL 1", poi il titolo "Pause on the kick" con la parola chiave in arancio, poi un sottotitolo corto, "Plug it in, save the party".
- **Il gioco:** in 6,9 s ci sono 8 occasioni, una ogni 0,86 s, cioè ogni 2 battiti a 140 bpm. Ognuna dura **un solo fotogramma**: ho misurato i fotogrammi 13, 39, 64, 90, 116, 142, 167 e 193. In quel fotogramma tutto cambia:
  - il jack è nella presa;
  - il display dice "SOUND ON";
  - la luce diventa viola e dorata;
  - piovono coriandoli e la folla esulta;
  - il titolo diventa "You saved the party".
- **I quasi:** nei fotogrammi vicini il jack è a un soffio dalla presa. Si vede che c'eri quasi, ed è questo che fa riprovare.
- **L'audio:** il brano si sente attutito, "da fuori". L'autore dice di aver fatto lui la parte attutita apposta per questo video. Il fotogramma giusto cade sempre sul colpo di cassa: "non guardare, ascolta".
- **La caption fa quattro cose:**
  - spiega il gioco ("8 occasioni in 7 secondi, ognuna dura un solo fotogramma");
  - dà un trucco ("cade sempre sulla cassa");
  - chiede lo screenshot e a quale tentativo ci sei riuscito (1°, 5° o 20°);
  - chiede di mandarlo all'amico che stacca sempre il cavo sbagliato.

## Perché funziona (per noi)
- **Watch time esagerato.** Per beccare il fotogramma lo si guarda e riguarda decine di volte. Il loop corto conta ogni giro come una visione nuova, e il tempo di visione è il primo segnale di Instagram (studio 2026-12-18).
- **Commenti facili.** "Al 12° tentativo" o lo screenshot sono commenti che nascono da soli, senza CTA nel video. È quello che chiediamo dal 2026-12-08: "il comment seeking deve venire dall'argomento".
- **Condivisioni.** È una sfida: si manda all'amico per vedere se ci riesce.
- **Funziona senza audio.** Il gioco si capisce dalla scritta e dalla sagoma tratteggiata. L'audio è il trucco in più per chi lo accende.
- **È sempre vivo dal fotogramma 0.** C'è già movimento, e la domanda ("riuscirò a beccarlo?") è posta subito.

## Come l'abbiamo fatto nostro (non una copia)
Il gioco è un genere, non un'opera: non prendiamo la loro grafica, la loro musica né il loro club. Rifacciamo il
meccanismo sul nostro tema, **imparare a vestirsi**:
- **Livello 1, "la giacca":** sul palco della giuria (il fondale `giuria` di storia2d) c'è il ragazzo in felpa al colloquio, imbarazzato. Sul busto ha la sagoma tratteggiata e dorata di una giacca. Una giacca appesa alla gruccia oscilla come un pendolo e passa dal centro una sola volta per periodo, proprio sul colpo, ogni volta nel verso opposto. L'ampiezza cambia a ogni giro, così il ritmo non si impara a memoria.
- **Il fotogramma giusto:** il ragazzo è vestito con giacca, camicia e cravatta e alza le braccia. Arrivano raggi dorati e coriandoli, i giudici alzano il 10 e sorridono, il display sul tavolo passa da "NON ASSUNTO" a "ASSUNTO" e il cartellone dice "ASSUNTO!".
- **Le scritte stanno dentro il mondo:** il cartellone luminoso appeso e il display sul tavolo, secondo la regola del 2026-12-15. Non ci sono sottotitoli, perché non c'è voce.
- **La musica è nostra,** fatta con gli strumenti di `musica/sintesi.py` a 120 bpm:
  - la cassa suona **solo** sui colpi giusti, così il trucco "ascolta la cassa" è vero;
  - tutto è attutito con un passa-basso e si apre per un istante nel fotogramma giusto;
  - le code tornano all'inizio, per un loop pulito.
- La caption ripete il meccanismo (sfida, trucco, a che tentativo ci sei riuscito) e chiude con una regola di stile vera.

## Le regole del formato
1. 6-12 s, un numero pari di occasioni (il pendolo torna al punto di partenza), una ogni 2 battiti.
2. Ogni occasione dura **un solo fotogramma**, sempre sulla cassa. I fotogrammi vicini devono essere dei quasi.
3. Dal fotogramma 0 la sfida si capisce senza audio: livello, "Metti in pausa quando…" con la parola chiave colorata e la sagoma tratteggiata del capo dove deve entrare.
4. La vittoria cambia **tutto** il fotogramma: luce, colori, facce, scritta e display. Deve leggersi come uno screenshot da mandare.
5. Il capo giusto insegna qualcosa: il livello è una regola di stile (la giacca al colloquio). I prossimi livelli possono essere un altro capo, un'altra occasione o un'altra regola: le scarpe giuste per l'abito, la cintura dello stesso colore delle scarpe.
6. Niente voce, niente CTA nel video. La caption fa la domanda sul tentativo.

## Codice
- **Scena:** `auto_ig/video/scenes/pausa2d.html`, con il parametro `gioco` preso da `richiesta.yaml → pausa`.
- **Pezzi nuovi in `preset/storia2d/persona.js`:**
  - `giaccaAppesa()`: la giacca vuota sulla gruccia, nelle stesse coordinate del corpo, così con lo stesso x, y, s cade esatta sul busto;
  - `sagomaGiacca()`: la sagoma tratteggiata che pulsa.
- **Musica, video e foglio:** `auto_ig/pausa.py`, con `python -m auto_ig.pausa crea <cartella>`.
- **Nel giro dei reel:**
  - `python -m auto_ig.reel nuovo "<tema>" --formato pausa` crea una richiesta senza copione;
  - `python -m auto_ig.reel fai <cartella> --manda` fa tutto e manda su Telegram.
- **Primo reel:** `richieste/2026-12-22-giacca-colloquio-metti-pausa-2d`.
