# 03 · Lingua

Pubblico: 13-17 anni ≈ 25%, sotto i 25 ≈ 60%. Scriviamo per un ragazzo che scrolla, non per un adulto che studia.

**Dal 2026-11-24 (Antonio): linguaggio "per persone brainrottate", slang e tante parolacce ammessi. Voce a 1.0 (2026-11-25).**
**Facilissimo, da bambino piccolo: nella voce niente date (prima/dopo) né percentuali o numeri grandi (un botto,
un casino). Il build si ferma.**
Il dettaglio è in `10-scalpore.md`. Le regole qui sotto valgono dove non le contraddice.
Fonti complete: skill `linguaggio-giovani`, `marca/voice.md`.

- **Come un ragazzo di 20 anni che racconta a un amico** (Antonio, 2026-11-19: "italiano stentato, cose sconnesse").
  Italiano naturale e completo, presente indicativo, dare del tu.
- **Frasi intere da 6 a 14 parole**, una sola idea (lezione 13). Mai frammenti telegrafici ("B. Ray, raggio. Fine.").
  Si deve capire al primo ascolto: la voce va a 1.0 (Antonio, 2026-11-25: "metti la voce a 1x") e non si velocizza.
- **Collegamenti**: perché, ma, così, poi, e allora. Sono loro che fanno la storia.
- **Niente parole ripetute** nella stessa frase ("il taschino serviva per l'orologio da taschino") e niente termini che
  nessuno usa (le "ali" delle tasche).
- **Sfida, non lezione**: "Scommetto che sbagli", "Tu cosa dici?". Mai "devi", "ascolta", "oggi scopriamo".
- **Lessico sì** (2026-11-24): outfit, crush, cringe, flex, vibe, assurdo, letteralmente, bro, fra, tipo, POV, aura,
  rizz, red flag, "no ma", "ma che cazzo", "plot twist", e le parolacce (censurate a schermo da sole).
- **Lessico no**: tono da prof o da marketing: "incredibile", "pazzesco", "devi assolutamente", "Lo sapevi che",
  "oggi parliamo di", "ragazzi", "ciao a tutti". **Mai**: bestemmie, insulti a gruppi o al corpo (il build si ferma).
- **Ironia secca, mai cattiva**: una battuta breve va bene, prendere in giro chi guarda no.
- **Numeri** (2026-11-24): nella voce solo parole ("un botto", "tantissime", "prima", "dopo"); il numero preciso e vero
  va a schermo e in caption.
- **Nomi difficili**: si aggiunge `pronuncia` (es. {"Miuccia": "Miùccia"}).

## Scrivi come si DICE, non come si legge (Antonio, 2026-11-25: "troppo meccanico… non mette enfasi")
La voce di Google non ha un comando per l'enfasi: recita la punteggiatura. Quindi è il copione che fa l'enfasi.
- **Puntini di sospensione** prima del colpo: "Cosa cazzo succede… se non li lavi per un anno?"
- **Domanda, poi risposta secca**: "Sai dove li ha messi? Nel freezer."
- **Esclamazioni** sulla reazione: "Uguali!" Virgole dove si respira, non dove vuole la grammatica.
- **Interiezioni vere**, una o due per reel: "eh", "no vabbè", "cioè", "ok", "bro".
- **Frasi spezzate in due** quando c'è una sorpresa: "Uno l'ha fatto. Davvero."
- Con la riserva Chirp il copione si sintetizza **tutto in una volta** (`voce._chirp_tutto`), così l'intonazione
  scorre da una battuta all'altra: le battute devono legarsi come un discorso solo.

## Un tono per battuta (Antonio, 2026-11-28: la voce con i toni "è molto meglio")
Dal 2026-12-01 la voce è ElevenLabs v3 (`regole.VOCE`): ogni battuta si recita nel tono scritto nel campo `tono`
del copione, che diventa un tag audio in testa alla frase ([curious], [angry], [frustrated], [sad]). Riserva:
`gemini-charon`.
`copione controlla` avvisa se una battuta non ce l'ha (la legge piatta) e si ferma su un tono che non esiste.
- **curiosa**: le domande, il gancio a domanda, il rehook ("Ma di che colore è davvero?").
- **normale**: il racconto e la risposta ("Una mamma lo fotografa per un matrimonio.").
- **arrabbiata**: rimproveri e indignazione ("E litigano tutti, pure le star!").
- **frustrata**: lamentele, sbuffi, "ogni volta la stessa storia" (Antonio, 2026-12-01).
- **triste**: imbarazzo e momenti giù ("Quasi tutti dicevano bianco e oro… pure tu, eh?").
- `felice` esiste, ma va usato poco.

Si alternano: due battute di fila nello stesso tono, se non è normale, perdono forza. La punteggiatura conta
ancora, perché il tono decide il colore della frase e i puntini decidono dove respira.

**Prova finale:** se il copione, letto ad alta voce, non lo racconteresti a un amico, va riscritto.
