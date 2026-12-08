# Studio: lo short di Einstein, il modello di video animato (2026-12-08)

Antonio, su Telegram: "Racchiude in sé come penso debba essere un video animato… ci sono molte sequenze, ma sono tutte
sequenze chiare, posti curati al dettaglio, animazioni, scritte sulla lavagna, reaction e tutto quanto. Voglio che ti
studi quel video per bene… pure se per ogni scena devi inventarti un background nuovo, cose nuove, lo devi fare."

Video: "Quella volta che Einstein silenziò un'intera classe universitaria…" (canale Yappersally, YouTube Shorts,
2,7 milioni di visualizzazioni, 48 s). Studiato con un foglio a 1 fotogramma/s, il rilevamento degli stacchi (ffmpeg
scdet) e la trascrizione di faster-whisper.

## La storia (trascrizione)
Einstein sbaglia apposta 9 × 10 = 91 davanti alla classe; tutti ridono ("questo sarebbe il genio?"); lui non corregge,
aspetta, poi indica la lavagna: "Ne ho fatte giuste nove, nessuno ha applaudito. Ne ho sbagliata una, e adesso avete
tutti qualcosa da dire." Silenzio. Morale: "Puoi fare giusto nove volte di fila, e la gente si ricorderà di te per
l'unica volta che hai sbagliato. E l'unica persona che non sbaglia mai è quella che alla lavagna non ci sale mai."

## Cosa fa, misurato
- **23 inquadrature in 48 s** (una ogni ~2,1 s). Stacchi a: 2.7 4.0 4.9 6.3 8.2 15.2 16.5 20.8 23.2 24.7 25.7 26.6
  28.7 30.4 31.6 32.4 33.2 34.1 35.9 36.4 38.6 43.2 s. L'unico tratto lungo senza stacco (8-15 s) è la tabellina che
  si scrive: lì la camera scorre lungo la lavagna, e la scritta che cresce basta a tenere l'occhio.
- **Ogni stacco cade su una parola**: "sbagliò" → mano col gesso; "un'intera classe" → campo lungo dal fondo
  dell'aula; "salì" → di lato mentre cammina verso la lavagna; "9 per 10, 91" → dettaglio sul 91; "scoppiò a ridere"
  → la classe; "disse uno studente" → primo piano di quello studente.
- **Un solo posto, mai la stessa inquadratura**: alle spalle di Einstein sulla lavagna, frontale, dal basso, campo
  lungo dal fondo con le teste degli studenti in primo piano, dettagli della lavagna, primi piani di 5-6 studenti
  diversi. Il posto è uno, gli angoli sono tanti: sembra sempre una scena nuova.
- **La scritta si scrive in sincrono con la voce**: "9 per 1, 9. 9 per 2, 18" e la riga compare mentre la dice.
- **Il dettaglio è cerchiato e si illumina**: il 91 sbagliato viene cerchiato col gesso e brilla. È la chiave della
  storia e si vede da lontano.
- **Reazioni corali**: chi ride con gli occhi strizzati > < e le lacrime, chi si tiene la pancia, chi indica; poi, a
  "nessuno rideva più", le stesse facce serie, braccia conserte. Le reazioni raccontano la storia senza parole.
- **Posto pieno di cose vere**: orologio a muro, finestre con la luce, mappamondo, libri sulla cattedra, gradinate,
  tappeto rosso, quaderni sui banchi, luce calda da pomeriggio. Nessuna parete vuota.
- **Camera sempre in movimento**: carrellate lente lungo la lavagna, avvicinamenti, mai un'inquadratura ferma.
- **Personaggi semplici ma espressivi**: testa grande, occhi e sopracciglia che fanno tutto il lavoro.
- **Niente CTA**: il video chiude sulla morale. I commenti arrivano perché tutti si rivedono nella morale ("a me
  succede sempre"), non perché vengono chiesti.
- **Loop**: l'ultima inquadratura (campo lungo della lavagna con Einstein) richiama le prime, così il video riparte.

## Cosa ne prendiamo (regola 18-scene-curate)
1. Ogni battuta ha un posto riconoscibile e curato: un set nuovo o un angolo nuovo dello stesso set, con oggetti di
   contorno veri.
2. Almeno una scritta che si scrive sulla parola (oggetto `lavagna`: lavagna col gesso, lavagnetta bianca, post-it,
   foglio di quaderno; `fai: scrivi`).
3. Il dettaglio chiave cerchiato e illuminato (`fai: cerchia`), con la camera in `dettaglio` sopra.
4. Reazioni corali: 2-3 primi piani di persone diverse con un'espressione forte (`espr: lacrime | seria | schifata`).
5. Camera sempre in movimento dentro l'inquadratura.
6. Chiusura con una morale in cui ci si rivede, niente CTA; l'ultima battuta torna nel posto del gancio.

Differenza da tenere a mente: lo short dura 48 s, i nostri reel stanno sotto i 25 s. Quindi non 23 stacchi, ma la
stessa densità di cose curate in ogni inquadratura, con il ritmo della regola 16 (stacco ogni 2-3 s, mai sotto 1,5 s).
