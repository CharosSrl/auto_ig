# Studio 2026-12-02 · I ganci dei reel più virali in Italia (tutte le nicchie)

Richiesta di Antonio: "ora studiati in generale, non solo per la mia nicchia, ma gli hook in generale dei video più
virali in italia". È il terzo giro, dopo `2026-12-01-hook-moda.md` (Shorts in inglese) e
`2026-12-02-hook-moda-italia.md` (moda su Instagram italiano).

## Metodo
- **Fonte**: Instagram, letto con Chrome in sola lettura il 2/12.
- **Come ho trovato i creator**: con la ricerca per parole chiave in italiano:
  - "lo sapevi che";
  - "true crime italia";
  - "intervista per strada";
  - "palestra errori";
  - "trucchi cucina";
  - "finanza personale".

  Gli autori sono quelli dei post in cima ai risultati. In più ho guardato 5 marchi grandi per confronto: Geopop,
  Factanza, Casa Surace, GialloZafferano, l'avvocato Di Palo.
- **Come ho misurato**: uguale al giro di moda. Per ogni profilo ho preso la griglia reel (circa 35 reel), calcolato
  la mediana delle view e tenuto i reel ben sopra la mediana. Le note su like, commenti e data vengono dalla pagina
  del reel.
- **Cosa ho fatto sui 20 reel scelti**: li ho scaricati con yt-dlp, trascritti con faster-whisper e ho preso i
  fotogrammi a 0, 1,5 e 4 s. Su Telegram ne ho mandati 17: l'indice è il messaggio 79, i video sono gli 80-96.
- **Cosa ho scartato**:
  - un reel di @augmenta.it a tema sessuale (linea rossa);
  - Casa Surace, perché è solo testo e senza voce;
  - un secondo reel di @ugo.paga, doppione del primo.
- **Limiti**:
  - le view sono quelle della griglia;
  - con le ricerche "pov" e "storia vera" Instagram non ha dato risultati;
  - TikTok non è servito.

## I profili
| Profilo | Nicchia | Follower | Mediana reel | Fuori scala |
|---|---|---|---|---|
| @casalab.umiworks | casa, 3D senza volto | 3,8K | 11K | 792K (71×), 403K (36×), 304K |
| @fisica.quotidiana | fisica e palestra, grafica minimale | 2,7K | ~12K (3 reel) | 709K (59×) |
| @dataria.it | quiz di conti | 26,9K | 34K | 986K (29×), 397K, 368K |
| @whygon3d | "what if" 3D a blocchi | 732 | 4,4K | 138K (31×) |
| @eccocome_ | casa, 2D | 930 | 2,1K | 52K (25×) |
| @ugo.paga | soldi, 2D | 40,6K | 37K | 669K (18×), 613K (16×) |
| @casaspiegata_ | casa, 2D | 32,3K | 31K | 295K (9×) |
| @eposstory | storie interattive animate | 35,2K | 112K | 914K (8×), 787K (7×) |
| @spiegalo | "come fa", 3D | 68,1K | 101K | 722K (7×), 647K (6×) |
| @curiosita.lab | curiosità, 3D | 41,6K | **182K** | 803K, 759K, 647K (4×) |
| @pillole.sapere | "perché", 3D | 20,1K | **128K** | 474K, 420K (3-4×) |
| @augmenta.it | corpo e salute, 3D | 20,6K | **295K** | 819K (3×) |
| @avv_giuseppe_di_palo | legge, in camera | 436K | 196K | 618K (3×) |
| @geopop · @factanza · @giallozafferano · @casasurace | marchi grandi | 1,2-5,3M | 150-295K | massimo 3-6× |

**La scoperta più grande è sopra la mediana, non nei picchi.** Le pagine di curiosità animate senza volto, nate da
poco e con 20-40K follower, fanno **100-300K view di mediana**, cioè 5-14 volte i loro follower, a ogni reel. Su 17
reel scelti, 13 sono senza volto, in 2D o 3D: è esattamente il formato di Cintre. I marchi grandi invece sono
regolari e non esplodono mai oltre 3-6×.

## I meccanismi di gancio (per meccanismo, non per nicchia)
| # | Meccanismo | Esempi (view, × mediana) | Senza volto? | Commenti/view |
|---|---|---|---|---|
| 1 | **"Se fai [gesto quotidiano], [danno]" + "tu che fai: A, B o C?"** | detersivo 792K (71×), piatti 403K (36×), termosifone 295K (9×), frigo 52K (25×), auto in acqua 647K | sì, 3D e 2D | 0,02-0,03% |
| 2 | **"Come fa X a [cosa impossibile]?"**, con il paradosso dentro la domanda | lavastoviglie "12 persone con un secchio" 722K, Google Maps "non vede neanche una macchina" 647K | sì, 3D | 0,01% |
| 3 | **"Perché [cosa vista mille volte]?" + "Sorpresa!" a 3 s** | piccioni 420K | sì, 3D | 0,03% |
| 4 | **Il numero che ribalta**: un prezzo o un peso che non torna | pizza "7€ → 1,85€" 613K, pressa "200 kg… davvero?" 709K (59×), quiz cambio 986K (29×) | sì | **0,05-0,12%** |
| 5 | **Storia in seconda persona + scelta A/B nei commenti, a puntate** | "tu sei già a casa, solo che sei qui fuori" 914K; parte 2 "molti di voi hanno scelto la B" 787K | sì, 2D | **0,31% e 0,9%**, record |
| 6 | **Sfida sul tuo corpo** ("c'è un dito che non puoi alzare") | 759K | sì, mano 3D | 0,08% |
| 7 | **What if assurdo + risposta brutale** ("respiri con gli occhi? Giorno 1: muori") | 803K in 13 s | sì, avatar 3D | 0,09% |
| 8 | **"Se ti succede X, cosa rischi?"** | poliziotto in borghese 513K | no (esperto) | 0,03% |
| 9 | **"Cosa succederebbe se [noto a tutti] fosse in Italia"** | 138K (31×) | sì, 3D a blocchi | 0,04% |

## Cosa ho imparato
1. **Il gancio più forte in Italia è l'abitudine di tutti fatta male.** "Se metti il detersivo nella vaschetta
   sbagliata, lavi i vestiti con l'acqua e basta" ha fatto 71 volte la mediana, con un account da 3,8K follower.
   Funziona per tre cose insieme:
   - un gesto che fai anche tu;
   - un danno concreto;
   - una domanda a 3 risposte facili ("nella uno, nella due o nel fiore?").

   È la nostra regola "attacco a te" (`11-attacco-a-te.md`), ma più domestica e senza insulto: "ti sbagli",
   non "sei ridicolo". Per Cintre è il terreno naturale: lavatrice, asciugatrice, ferro, armadio, scarpe.
2. **La domanda contiene già il paradosso.** "Come fa la lavastoviglie a lavare i piatti di 12 persone con un
   secchio d'acqua?" non è "come funziona la lavastoviglie". La seconda frase raddoppia il mistero ("Non vede
   neanche una macchina"). È coerente con il nostro schema gancio → attesa → risposta per ultima.
3. **Il numero contro il numero fa commentare 3-5 volte di più** (0,12% per la pizza, 0,05% per il quiz). La gente
   commenta per correggere o per avere ragione. Per noi vale una regola: il numero vero va a schermo, mentre la voce
   resta semplice (`10-scalpore.md`). Il formato regge: "Paghi 7 euro… al pizzaiolo restano 1,85" si può dire anche
   "ne restano pochissimi".
4. **I commenti si costruiscono con una scelta, non con "scrivilo nei commenti".** Le storie A/B di @eposstory
   arrivano al 0,9% di commenti/view, 30 volte la media. La parte 2 apre con i commenti veri ("molti di voi hanno
   scelto la B"), quindi chi ha commentato torna. È la risposta al nostro problema dello studio del 25/11: zero
   commenti.
5. **Fotogramma 0: l'oggetto in 3D a tutto schermo, già in azione, con il testo una parola alla volta al centro.**
   Esempi: la lavatrice con il cassetto che si apre, il rubinetto sul piatto, il piccione che cammina, la mano sul
   tavolo. Nessun volto, nessun titolo fermo. Conferma la nostra regola del gancio vivo e gli "oggetti 3D
   dettagliati".
6. **Durata**: le pagine senza volto fuori scala durano quasi tutte 50-85 s, quasi sempre con un solo oggetto
   spiegato passo per passo. Eccezione: "respiri con gli occhi", 13 s e 803K, che gira in loop. Il nostro limite di
   25 s resta. Lo segnalo ad Antonio, perché in tre giri di studio non c'è un reel fuori scala tra 25 e 50 s: o molto
   corto in loop, o lungo e spiegato.
7. **Il 3D a blocchi funziona anche in Italia.** @whygon3d, con 732 follower, fa 138K con lo stesso stile dei nostri
   avatar, usando il gancio "cosa succederebbe se… in Italia".

## Cosa conferma e cosa smentisce le nostre regole
- **Confermati**:
  - gancio con "tu" (`11`);
  - risposta per ultima (`01`);
  - gancio vivo dal fotogramma 0;
  - oggetto dettagliato e non a cubetti;
  - frasi da bambino (le pagine virali parlano semplicissimo).
- **Da rivedere, decide Antonio**:
  - la CTA fissa "Segui la pagina e metti like!". Le pagine con più commenti chiudono con una scelta ("A o B?",
    "tu nella uno, nella due o nel fiore?"). Si possono tenere tutte e due: la domanda a scelta alla fine della
    risposta, poi la CTA fissa;
  - la durata, vedi il punto 6.
- **Lo scalpore con parolacce non compare nei virali di questo giro.** Il colpo viene dal danno concreto e dal
  paradosso, non dal turpiloquio. Non cambio niente: lo segnalo.

## Ganci pronti per Cintre (fatti da verificare con fonte prima del copione)
1. **"Se fai X" + scelta** (meccanismo 1): "Se lavi la felpa col disegno dritta, dopo tre lavaggi si crepa. Tu la giri
   o no?" Lavatrice e felpa 3D, chiusura con la domanda A/B poi la CTA.
2. **"Come fa" con il paradosso** (2): "Come fa un piumino di 300 grammi a tenerti caldo a meno 20? Non scalda per
   niente." Piumino 3D che si apre, l'aria intrappolata che si illumina.
3. **Il numero che ribalta** (4): "Paghi una maglietta 30 euro. A chi l'ha cucita restano pochi centesimi." Numeri
   veri solo a schermo, servono dati con fonte (es. Clean Clothes Campaign).
4. **Storia A/B a puntate** (5): l'avatar 3D in una situazione (colloquio, macchia sulla camicia, 5 minuti per
   uscire). "Che fai? A o B? Scrivilo." La parte 2 apre con i commenti. È un formato nuovo per la varietà.
5. **What if assurdo, corto in loop** (7): "Che succede se non lavi mai i jeans? Giorno 1…", 12-15 s.

Le regole in `scrittura/regole/` non sono cambiate. Si aggiornano quando Antonio sceglie cosa adottare.
