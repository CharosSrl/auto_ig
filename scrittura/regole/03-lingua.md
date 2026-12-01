# 03 · Lingua

Pubblico: 13-17 anni ≈ 25%, sotto i 25 ≈ 60%. Scriviamo per un ragazzo che scrolla, non per un adulto che studia.

**TeamUp: forte ma pulito.** Niente parolacce né slang da brand che si sforza (il build si ferma sulle parolacce:
`vietate_minori`); i numeri si dicono anche nella voce. Lo slang "brainrot" e le parolacce di Cintre (branch `main`,
2026-11-24) qui non valgono.
Fonti complete: skill `linguaggio-giovani`, `marca/voice.md`.

- **Come un ragazzo di 20 anni che racconta a un amico** (Antonio, 2026-11-19: "italiano stentato, cose sconnesse").
  Italiano naturale e completo, presente indicativo, dare del tu.
- **Frasi intere da 6 a 14 parole**, una sola idea (lezione 13). Mai frammenti telegrafici ("B. Ray, raggio. Fine.").
  Si deve capire al primo ascolto: la voce va a 1.0 (Antonio, 2026-11-25: "metti la voce a 1x") e non si velocizza.
- **Collegamenti**: perché, ma, così, poi, e allora. Sono loro che fanno la storia.
- **Niente parole ripetute** nella stessa frase ("il taschino serviva per l'orologio da taschino") e niente termini che
  nessuno usa (le "ali" delle tasche).
- **Sfida, non lezione**: "Scommetto che sbagli", "Tu cosa dici?". Mai "devi", "ascolta", "oggi scopriamo".
- **Lessico sì**: il gergo dei giochi che usano davvero (rank, main, duo, clutch, ace, GG, LAN, scrim, nerf, buff,
  carry), e parole normali per un 16enne (cringe, flex, vibe, assurdo, letteralmente, "ok ma", "aspetta", "plot
  twist"). **No** a bro, fra, POV, aura, rizz e parolacce (`.claude/skills/linguaggio-giovani`).
- **Lessico no**: tono da prof o da marketing: "incredibile", "pazzesco", "devi assolutamente", "Lo sapevi che",
  "oggi parliamo di", "ragazzi", "ciao a tutti". **Mai**: bestemmie, insulti a gruppi o al corpo (il build si ferma).
- **Ironia secca, mai cattiva**: una battuta breve va bene, prendere in giro chi guarda no.
- **Numeri**: si dicono (montepremi, round, anni), uno per frase; a schermo la cifra con l'unità ("3 milioni $").
- **Nomi difficili**: si aggiunge `pronuncia` (es. {"Miuccia": "Miùccia"}).

## Scrivi come si DICE, non come si legge (Antonio, 2026-11-25: "troppo meccanico… non mette enfasi")
La voce di Google non ha un comando per l'enfasi: recita la punteggiatura. Quindi è il copione che fa l'enfasi.
- **Puntini di sospensione** prima del colpo: "E sul dodici pari… si va all'overtime."
- **Domanda, poi risposta secca**: "Sai dove li ha messi? Nel freezer."
- **Esclamazioni** sulla reazione: "Uguali!" Virgole dove si respira, non dove vuole la grammatica.
- **Interiezioni vere**, una o due per reel: "eh", "no vabbè", "cioè", "ok".
- **Frasi spezzate in due** quando c'è una sorpresa: "Uno l'ha fatto. Davvero."
- Con la riserva Chirp il copione si sintetizza **tutto in una volta** (`voce._chirp_tutto`), così l'intonazione
  scorre da una battuta all'altra: le battute devono legarsi come un discorso solo.

## Un tono per battuta (con Gemini-TTS; su Cintre Antonio l'ha trovata "molto meglio")
Con `gemini-aoede` (la voce TeamUp con Gemini-TTS) ogni battuta si recita nel tono scritto nel campo `tono`.
Con `chirp3-aoede` i toni non ci sono.
`copione controlla` avvisa se una battuta non ce l'ha (la legge piatta) e si ferma su un tono che non esiste.
- **curiosa**: le domande, il gancio a domanda, il rehook ("Ma di che colore è davvero?").
- **normale**: il racconto e la risposta ("Una mamma lo fotografa per un matrimonio.").
- **arrabbiata**: rimproveri e indignazione ("E litigano tutti, pure le star!").
- **triste**: imbarazzo e momenti giù ("Quasi tutti dicevano bianco e oro… pure tu, eh?").
- `felice` esiste, ma va usato poco.

Si alternano: due battute di fila nello stesso tono, se non è normale, perdono forza. La punteggiatura conta
ancora, perché il tono decide il colore della frase e i puntini decidono dove respira.

**Prova finale:** se il copione, letto ad alta voce, non lo racconteresti a un amico, va riscritto.
