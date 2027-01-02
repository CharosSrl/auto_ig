# Bigino: tutte le regole del reel in una pagina (si legge al posto di tutta `scrittura/`)

Antonio, 2026-12-05: "quando ti chiedo di fare un video consumi veramente tanto contesto… secondo me è la lettura
del file script… potresti fare un programma Python". Questo file condensa `regole/01-15`, `08-errori-di-antonio` e
`marca/lezioni.md`. Le soglie le controlla comunque il codice (`copione controlla` e `richieste crea` si fermano).
Si apre un file di `regole/` **solo** se un errore del controllo non si capisce da qui. Se una regola nuova
cambia qualcosa qui sotto, si aggiorna anche questo bigino.

## Il giro (tutto il meccanico lo fa `auto_ig/reel.py`)

0. **Leggi "In breve" in `findings/LEGGIMI.md`** (Antonio 2026-12-28): i numeri veri dei nostri reel; tema e formato partono da lì.
   **Poi si chiede ad Antonio** (2026-12-19): resa 2D/3D, formato, filone e look, con `AskUserQuestion`; solo quello che la richiesta non dice già.
1. Scegli il tema (se Antonio non lo dà) sullo scopo "impara a vestirti", diverso dagli ultimi reel, poi
   `python -m auto_ig.reel nuovo "<tema>"` → cartella con lo scheletro, catalogo 3D, set degli ultimi reel.
   Opzioni: `--formato quiz` (solo se Antonio lo chiede), `--data`. Il listone delle idee non c'è più (2026-12-09).
2. Verifica la fonte con **una** ricerca web (meglio Wikipedia inglese o il sito del marchio). Se il fatto non
   regge o il segreto non è famoso: `python -m auto_ig.reel scarta <cartella>` e di nuovo `nuovo` con un altro tema.
3. Scrivi `copione.json` (campi sotto) e in `richiesta.yaml` solo `titolo`, `argomento` e le fonti in commento.
4. `python -m auto_ig.reel fai <cartella> --manda` → controllo, build, un foglio di fotogrammi, Telegram.
   Errori del controllo = si riscrive. Avvisi = si sistemano quelli di inquadratura e suono, gli altri si dicono.
5. Resoconto ad Antonio: 3-5 righe, con la riga "regole: …" e gli avvisi rimasti.

## Risparmio di contesto (vincolante)
- **Prima il catalogo** stampato da `reel nuovo`, ma **se la storia ha davvero bisogno di un set o di un oggetto che
  manca, si costruisce senza paura** (Antonio 2026-12-05: "non avere paura di creare nuove scene e nuovi oggetti se
  proprio ti servono"; il gancio negli spogliatoi è stato girato nel palazzetto finché non è nato `spogliatoio`). Il
  posto che la voce nomina è il posto che si vede. Set nuovi in `preset/blocchi/ambienti.js` (lista `AMBIENTI`, luce in
  `UMORI`), oggetti in `preset/blocchi/oggetti3d*.js`; poi una riga in `regole/12-regia-frase-per-frase.md`.
  Che cosa sa fare un oggetto (`fai`, opzioni): `grep -n '<nome>' scrittura/regole/12-regia-frase-per-frase.md`.
- Un copione esistente come esempio di `scena3d`: leggi **una** battuta (`richieste/2026-12-06-storia-jeans-muli-3d`).
- **Un solo foglio di fotogrammi** da guardare (lo fa `reel fai`). Un secondo solo se c'è un avviso di inquadratura
  da sistemare. Niente immagini di laboratorio se non si costruisce niente.

## Lo scopo: imparare a vestirsi (Antonio 2026-12-09, vince su "tu in prima persona")
La pagina porta gente sull'app **Cintre** (guardaroba virtuale: scansioni i vestiti, lei ti fa l'abbinamento giusto per
quello che ti serve). Ogni reel ha un solo messaggio di fondo: **bisogna imparare a vestirsi**. "Lo faremo
divertente, però questo è il messaggio di fondo."
- Filoni: scena inventata di **brutta figura** perché vestito male (lavoro, colloquio, appuntamento, matrimonio,
  funerale, palestra); **caso reale** di gente vestita male e figuraccia (fonte vera); **curiosità sugli abbinamenti**
  (colori, proporzioni, cosa va con cosa e perché).
- **Regola di base della storia** (Antonio 2026-12-24: "la protagonista si deve trovare sempre in una situazione in cui
  inizialmente è vestita male per quel posto e poi ci sarebbe stato un outfit più adatto"): 1) lei arriva con l'outfit
  sbagliato per QUEL posto; 2) l'outfit le crea guai concreti; 3) si vede addosso a lei l'outfit giusto per lo stesso posto,
  capo per capo. Chi si comporta male (lui, l'amica) aggiunge indignazione, ma non sostituisce mai l'errore di outfit.
  È il ponte verso l'app: Antonio inserirà più avanti una CTA per installarla. Finché non dice di metterla, niente CTA.
- La morale che chiude divide e insegna: chi guarda capisce che vestirsi bene si impara e si chiede se lui lo sa fare.
- Niente CTA, niente nome dell'app nel video: il ponte verso Cintre è il tema.
- Le idee "tu" su scienza e soldi (sotto) valgono solo se portano a questo messaggio.
- **Il tema nasce sul momento** (Antonio 2026-12-09: "pensi a un argomento e poi dallo esplodi in una dinamica, in una
  storia… sempre storytelling"): niente listone. Si sceglie un argomento (un capo, un'occasione, un errore di
  abbinamento) e lo si fa esplodere in una storia con un protagonista, un posto, una svolta e una figuraccia o una
  rivincita; il "come ci si veste" si impara dentro la storia, mai come elenco di consigli.

## I due filoni, alternati per l'A/B test (Antonio 2026-12-10)
"I video dovrebbero andare molto più sul personale, del tipo: Stai ancora sbagliando a fare questo?" e "anche l'idea
dei famosi va bene… possiamo alternare, per fare pure A/B testing di ciò che va meglio." Si alternano reel per reel:
il prossimo è sempre dell'altro filone rispetto all'ultimo (`serie`, `vs` e `appuntamento` sono filoni a parte, fuori dall'alternanza, vedi sotto). Nel copione va `filone`: `errore-tu`, `famosi`, `serie`, `vs` o `appuntamento`, così
quando arrivano i numeri si confrontano i due.
- **A, `errore-tu`: "Stai ancora sbagliando?"** Il protagonista è chi guarda, preso in castagna su un errore nel
  vestirsi che probabilmente fa adesso. Il gancio lo accusa in seconda persona ("Stai ancora chiudendo l'ultimo bottone
  della giacca?", "Cintura nera con le scarpe marroni, davvero?"): qui la domanda d'accusa è ammessa come gancio,
  purché l'errore si capisca subito e il perché resti nel `segreto`. Poi la storia della figuraccia che quell'errore
  ti fa fare (lavoro, appuntamento, colloquio) e perché gli altri se ne accorgono subito; chiude la regola giusta
  detta come morale che divide. Chi guarda deve pensare "aspetta, ma io lo faccio".
- **B, `famosi`: l'outfit di un famoso analizzato.** Un look vero (red carpet, Sanremo, partita, prima del film)
  raccontato come storia ("Alla prima tutti in nero, lei arriva tutta rossa…") e la regola di abbinamento che c'è
  dietro, che chiunque può copiare. Si giudica **solo l'outfit, mai il corpo o la persona**; meglio "perché funziona"
  che "che schifo"; le figuracce solo se famose e documentate (fonte nel copione). Niente foto (quasi mai PD/CC0):
  l'outfit si ricostruisce su un avatar 3D senza la sua faccia, il nome si dice nella voce. Il famoso deve essere noto a
  un ragazzo italiano di 16 anni.

## La serie a puntate col voto A/B (Antonio 2026-12-15: "per me va bene la serie a puntate")
Dallo short di @paralisisaldormir (serie "El taxímetro", 8 parti, 22 milioni di views): la storia si spezza in parti,
ognuna si ferma sul momento più alto con **due scelte** (A / B) e chi guarda vota nei commenti; la parte dopo segue la
scelta che ha vinto e lì si impara la regola. Studio di come aprono e chiudono: `scrittura/studi/2026-12-16-serie-ab-come-aprono.md`.
- **Formato a parte** (Antonio: "deve essere praticamente un format a parte"): `reel nuovo "…" --formato serie`.
- **Più lunga e calma** (Antonio 2026-12-16: "la puoi fare più lunga… puoi andare più tranquillo"): 30-75 s, fino a 18
  battute, gancio fino a 20 parole. Racconto in seconda persona al presente ("suoni il campanello", "ti gira intorno"),
  frasi corte e concrete, un fatto nuovo ogni 3-5 s.
- Copione: `formato: serie`, `filone: serie`, `serie: {titolo, parte, scelte: {A, B}}`, dalla parte 2 `votato: "A"|"B"`. Solo nella
  serie l'ultima battuta può chiudere con la domanda ("E adesso che fai? La A, … O la B, …").
- **Dalla parte 2 niente riassunto**: si apre con la card del voto (la vincente si accende con la spunta), ma la
  **voce apre sulla botta nuova, comprensibile da sola**, mai su "Ha vinto la B" (2026-12-18: la parte 2 della cena,
  aperta così, è stata un flop: un estraneo non sa di che voto si parla). Esempio: "Suo padre ti apre in giacca e
  cravatta, e tu sei in sneakers." La card del voto paga chi ha votato senza parole.
- Il bivio è fatto di **due azioni tue in un momento di tensione** legate al vestirsi (metti l'abito che hai o chiedi
  aiuto al sarto), non due capi da catalogo.
- La parte 1 non mostra mai il vestito scelto prima del bivio; il `segreto` è la regola che si svela nella parte dopo.
- **Card A/B sopra il video** (Antonio 2026-12-16: "non è qualcosa di superfluo ma funzionale"): grafica
  `{"tipo": "scelta", "lettera": "A", "testo": "…", "parola": "…", "y": 0.47, "vinta": 0.7 | "persa": 0.7}`, e le
  scelte si vedono anche dentro la scena (gli avatar vestiti A e B).
- Caption: "Parte N di …", le due scelte in chiaro e "scegli tu nei commenti: la parte dopo segue la scelta che vince".

## Il formato vs: le fazioni (Antonio 2026-12-31: "questo format funziona… lo devi scolpire nella roccia")
Due fazioni e un verdetto su chi si veste meglio. Il primo ("classico contro scientifico") è il reel più visto della
pagina: chi guarda commenta per difendere chi è. `python -m auto_ig.reel nuovo "<X> contro <Y>" --formato vs` crea il copione
con la scaletta e stampa le coppie già fatte. Copione: `formato: vs`, `filone: vs`, `vs: {a, b, vince}`. Solo 2D, 30-40 s, 7-8 battute.
**Fisso, il build si ferma se manca:**
1. **Gancio = verdetto secco** che nomina le due fazioni e prende posizione, mai una domanda, **poi la frase fissa "il finale
   non te lo aspetterai"** (Antonio, 2027-01-02): "I poveri si vestono meglio dei ricchi, e il finale non te lo aspetterai."
   Massimo 14 parole in tutto. Il finale deve sorprendere davvero: un ribaltamento che si vede prima di "Invialo a…", mai annunciato.
2. **Le prendono tutte e due**: prima chi perde, poi "invece" chi vince, esagerato pure lui.
3. **Rehook a metà** che ribalta ("Solo che…") o porta lei nel posto con l'outfit sbagliato.
4. **Chiusura "Invialo a…"** + la fazione presa in giro + "e vediamo se…". Ammessa solo qui; nessun'altra CTA.
5. **Commento da fissare** con l'app Cintre.
6. **Niente pubblicità dell'app nel video**, né voce né quadro `sponsor` (Antonio, 2027-01-02: "rimuovi per sempre la cta nei
   video vs"): dopo il gancio si entra subito nella storia.
**Fisso, lo controlla Claude:** l'abbinamento giusto capo per capo addosso a lei prima della chiusura; fotogramma 0 con
le due fazioni di fronte e lei in mezzo; si scherza solo sui vestiti, mai su corpo, pelle, soldi che mancano o
intelligenza; corpo stretto (nel primo reel si guardavano 17 s su 39).
**Cambia ogni volta:** la coppia (identità che chi guarda sente sua), chi vince, i posti, le gag, l'abbinamento. Chi vince e
la coppia si chiedono ad Antonio se non li dice. Idee dai commenti: linguistico, nautico (la divisa).

## Il formato appuntamento: "Primo appuntamento su Tinder" (Antonio 2026-12-31)
Lei è sempre la protagonista; Leo, il match, è sempre lo stesso ragazzo bellissimo e propone sempre un posto assurdo; lei si
incazza perché non sa cosa mettersi. `reel nuovo "primo appuntamento <posto>" --formato appuntamento` dà la scaletta. 32-40 s, 2D.
1. **Gancio** "Sei arrapata su Tinder, e il finale non te lo aspetterai" (Antonio 2026-12-31, al posto di "Primo appuntamento su Tinder…", che non è andato bene): 1 s lei in primissimo piano, occhi lucidi, telefono davanti alla camera; poi le foto di Leo.
2. **Leo scrive il posto assurdo** (chat uguale a WhatsApp), lei esplode.
3. **Due outfit sbagliati**, ognuno va storto proprio in quel posto, e si vede succedere.
4. **L'app, circa 3 s**: la voce dice "l'app Cintre" (mai "Cintre Virtual Wardrobe": Antonio, 2027-01-01) **una volta sola** (scelta di Antonio, solo in questo formato),
   screenshot veri, i capi veri escono dallo schermo e le finiscono addosso.
5. **L'appuntamento**: lei sbava, lui ha gli occhi a cuore. **Finale** assurdo e romantico legato al posto, poi
   "Invialo a qualcuno che…" (Antonio 2026-12-31: "farebbe di tutto per un po' di sesso"). La malizia sta solo nella voce.
**Effetto film solo nella prima scena** (`occhi`; Antonio 2026-12-31: "leva l'effetto film dalle altre scene"): tutte le altre stanno in
`preset/storia2d/scenevive.js`, personaggi dentro posti veri pieni di dettagli, con luce, particellari e almeno tre cose che si muovono
(mai un faccione su raggi o cielo liscio, niente vignetta). Un posto nuovo = una scena nuova lì dentro. Volti in `volti.js`. Leo è bello per viso, fisico e vestiti, mai scene sessuali.
Niente logo del sito di incontri. Cambiano posto, outfit, finale. Fatti: paracadute, cena su un vulcano (`vulcano.js`: pelliccia finta che
prende fuoco, infradito che si sciolgono, surf sulla lava). Idee: il funerale di suo zio, la gabbia con gli squali.

## Il gioco "metti in pausa" (Antonio 2026-12-21: "aggiungi il format che ti ho mandato su telegram")
Formato a parte, senza voce né copione: un loop di 6-12 s in cui un capo oscilla e cade giusto sul personaggio per
**un solo fotogramma**, sempre sul colpo di cassa (ogni 2 battiti). Chi guarda mette in pausa per beccarlo, riguarda
decine di volte e commenta "al 12° tentativo". Studio: `scrittura/studi/2026-12-21-formato-pausa.md`.
- `python -m auto_ig.reel nuovo "<tema>" --formato pausa`, poi le scritte in `richiesta.yaml → pausa` e la caption,
  poi `python -m auto_ig.reel fai <cartella> --manda` (musica nostra, video, foglio coi fotogrammi giusti).
- Dal fotogramma 0 la sfida si capisce senza audio (livello, "Metti in pausa quando…", sagoma tratteggiata); la vittoria
  cambia tutto il fotogramma; il capo giusto insegna una regola di stile. Livello 1: la giacca al colloquio (`pausa2d`).
- Ogni livello nuovo è **sempre diverso** (Antonio 2026-12-21: "proponi cose ovviamente sempre diverse"): capo,
  occasione e regola mai ripetuti. La caption con screenshot e tentativo resta (Antonio: "la tieni").

## Il tema: tu in prima persona (Antonio 2026-12-07, vale da qui in poi)
"Cerca di fare qualcosa che impatta in prima persona la vita della persona… cosa cazzo succede se indossi la stessa
scarpa tre volte di fila, e poi magari un video scientifico su quello… stai sprecando un sacco di soldi comprando
questo abbigliamento… magari si scocciano di sentire la storia della maglietta gialla di Bruce Lee."
- Il protagonista è **chi guarda**: una cosa che fa ogni giorno coi vestiti (scarpe, calze, jeans, maglia, lavatrice,
  saldi) e cosa gli succede davvero, spiegato con la scienza o coi soldi. Le storie di marchi e famosi passano dopo.
- Gancio: "tu" + l'abitudine + la conseguenza peggiore, detta pulita e con ansia ("Tre giorni con le stesse scarpe,
  e dentro ci è nata una colonia." = i batteri nelle scarpe). Il `segreto` è il **perché** scientifico (sudore che non
  asciuga, batteri): `chi_lo_conosce` = l'ha provato sulla sua pelle.
- Il corpo mostra il meccanismo in 3D: zoom dentro la scarpa, batteri che si moltiplicano, un `numero` che sale, il
  sole che passa la maglia. Fatti solo da studi o enti veri (fonte e url nel copione), mai consigli medici inventati.
- Chiusura: una morale che divide e in cui chi guarda si rivede (vedi "La chiusura"), niente domanda, niente CTA.

## La storia (15 vince su tutto)
- **Storia in fila**: prima delle battute scrivi `autocontrollo.storia_in_fila` (2-4 frasi semplici, in ordine). Le
  battute raccontano quella linea e basta: niente dettagli laterali, anche se veri.
- **Chiaro sempre** (Antonio 2026-12-05: "ma pare che prendesse solo lo stipendio? non è comprensibile… ricorda di
  essere sempre chiaro"): ogni frase dice il fatto intero, col suo perché a portata ("per quel nome non prese un
  soldo", non "prendeva solo lo stipendio"). Se per stare nei tempi una frase diventa oscura, si taglia altrove.
- **Ogni battuta si capisce da sola**, senza video e senza segreto: campo `capisce` (cosa capisce chi sente solo
  quella frase e come segue dalla precedente). Italiano completo: soggetto chiaro, verbi col complemento, mai
  "quella roba", "altrove", "le" che rimanda al nulla. Il segreto si tace nascondendo il **perché**, non la scena.
- **Una persona, un problema, una svolta.** Frasi legate (così, ma, finché, e da quel giorno), almeno una svolta "ma".
  Alterna una frase lunga (12-20 parole) e una secca che commenta ("E aveva ragione."). Mai botta e risposta.
- **Al massimo 2 domande**; mai domande di 1-3 parole ("I ricchi?": il build si ferma).

## Il gancio (battuta 1)
**La frase fissa, in tutti i formati col copione** (Antonio, 2027-01-02: "nell'intro dici 'il finale non te lo aspetterai'", poi
"mettila in tutti i formati"): il gancio è la scena in circa 8 parole **+ "e il finale non te lo aspetterai"**, massimo 14 parole in tutto
(20 nella serie). Il finale deve sorprendere davvero, e il gancio non dice quale sorpresa. Fuori: `pausa` (senza voce) e `vetrina`.
**Checklist "chi scorre si ferma?"** (Antonio 2026-12-18: "devi dire oddio, questo riguarda me… perché una persona
mentre scorre all'infinito deve fermarsi proprio al mio video"; studio con i paper:
`scrittura/studi/2026-12-18-perche-ci-si-ferma.md`). Si scrivono **10 ganci** in `ganci_valutati` e si tiene quello
che passa tutti e quattro i punti:
1. **Riguarda te**: le prime 3 parole parlano di te o di una cosa tua (vestiti, faccia, soldi, figura). Ciò che
   riguarda sé passa davanti a tutto il resto, in automatico.
2. **Lo capisce un estraneo**: Instagram mostra il reel soprattutto a chi non segue la pagina. Niente "ha vinto",
   "parte 2", "come vi dicevo", personaggi già noti (il flop della parte 2 della cena, 2026-12-17).
3. **Un buco piccolo e preciso**: un effetto concreto e strano, e un solo perché taciuto. Se non si sa niente, o si
   sa già tutto, non c'è curiosità (Loewenstein 1994, Kang 2009).
4. **Fotogramma 0 senza audio**: disegno e sottotitolo pongono già la domanda (tanti scorrono muti).
- Filone `errore-tu`: può aprire con la domanda d'accusa "Stai ancora…?" (vedi "I due filoni"). Altrimenti
  apre **sulla scena nel momento peggiore o più strano**: l'effetto senza la causa ("È caduta davanti a un camion,
  il camion le passa sopra, e lei si rialza senza un graffio"). Mai un riassunto, mai "perché / ecco come / il motivo".
- **Urgenza + situazione in due parole** (Antonio 2026-12-23: "in 2 parole ha detto cosa vedranno in tutto il video"; non per
  forza "cazzo": anche "aiuto" o parole "takete", dai suoni secchi t/k/p): botta ("Panico", "Aiuto", una parolaccia) +
  situazione che tutti conoscono ("cena dai suoi", "primo appuntamento") + guaio. La botta cambia a ogni reel.
- **Vita vissuta + qualcuno con cui prendersela** (Antonio 2026-12-24, dopo il flop di "cena dai suoi": agli adolescenti
  interessano "situazioni che si possono trovare tutti i giorni, di vita comune, vissuta"): la situazione deve essere già
  capitata a chi guarda o a un'amica (uscita, appuntamento, serata, scuola), mai una coincidenza da barzelletta (la suocera
  con lo stesso vestito). E uno dei due si comporta male, così chi guarda si schiera: sul reel del bar una ragazza ha
  commentato indignata contro lui che l'ha portata in un posto senza sedie. Test: "di chi è la colpa?" ha due risposte.
- Una frase d'un fiato, ≤ 14 parole (meglio 12), le prime 2-3 parole sono già il colpo, mai un anno per primo.
  Concreto: chi, dove, un oggetto che i ragazzi hanno. Il "tu" è sempre una persona nella scena, mai l'azienda.
- **Niente doppio senso, per ora** (Antonio 2026-12-08: "per il momento leva il doppio senso all'inizio perché a
  volte è veramente troppo spinto"): il gancio è pulito, fa ansia e curiosità con la scena e basta. Una parolaccia
  vera resta ammessa se serve (a schermo censurata: va anche in `schermo`), mai per alludere a qualcosa di sporco.
- `scalpore` obbligatorio: perché divide o sciocca. Una scossa nelle prime parole (parolaccia, accusa, "assurdo")
  evita l'avviso, ma la chiarezza viene prima.
- `segreto`: `{cosa, parole, chi_lo_conosce}`. Le `parole` non si dicono prima della risposta (il build si ferma).
  Il segreto è **famoso per un ragazzo italiano di 16 anni** (Nike, Zara, Levi's, Converse…): se no, cambia idea.

## Struttura e durata
- Ruoli: `gancio` → `attesa` → `rehook` (a metà, meglio non domanda: "Solo che c'era un problema.") → `attesa` →
  `risposta` per ultima, all'80-85 % del video.
- **Storia lunga di base: 30-40 s** (Antonio 2026-12-20: "storia lunga (30-40 s) come formato di base", dopo la curva
  "going viral" del reel della felpa: 76 % a 3 s, piatta al 50 % dal rehook, 37 % alla fine di 33 s). 6-8 battute,
  90-110 parole (stima di `copione controlla` 34-47 s: la voce vera viene circa il 15 % più corta), sotto i 45 s veri.
  Il gancio resta corto (≤ 14 parole) e il rehook sta a metà: è lì che la curva si appiattisce. Il quiz resta sotto i
  25 s, la serie 30-75 s.
- La risposta svela intero ("Quel marchio era Levi's, che…") e chiude con la **chiusura che divide** qui sotto.
  **Niente CTA**: `cta` vuota, il video finisce sull'ultima frase e riparte (Antonio 2026-12-08: "puoi rimuovere la
  CTA finale").

## La chiusura: i commenti nascono dal tema (Antonio 2026-12-08)
"Il comment seeking deve venire dall'argomento divisivo del video, non chiedere esplicitamente sì o no."
- L'ultima frase è una **morale o una presa di posizione** in cui chi guarda si rivede o si sente punto, e su cui
  metà dei ragazzi è d'accordo e metà no. Modello: lo short di Einstein (2,7 milioni di views) chiude con "Puoi fare
  giusto nove volte di fila, e la gente si ricorderà di te per l'unica volta che hai sbagliato".
- Vietato chiedere: niente "Sì o no?", "Tu lo fai?", "E tu?", "Scrivilo nei commenti" (il build si ferma).
- Deve essere vera e venire dalla storia appena raccontata (fonte nei `fatti` se è un fatto).
- La risposta torna sull'immagine del gancio, così il video riparte.

## Lingua e voce
- Ragazzo di 20 anni che racconta a un amico: slang e parolacce sì (intere nella voce, lo schermo censura da solo).
  Mai bestemmie, insulti a gruppi o al corpo, sesso, droghe, fatti inventati, giudizi sul corpo o sulla persona di gente vera
  (dei famosi si giudica solo l'outfit, filone `famosi`).
- **Da bambino piccolo**: nella voce niente date (prima, dopo, tanto tempo fa), niente percentuali o numeri di 2+
  cifre (un botto, un casino). Il numero vero solo in `schermo` e in caption. Parole corte e semplici.
- Toni (`tono`): gancio `arrabbiata`; corpo alternando `infastidita` e `sarcastica`; ultima battuta `felice`.
- Nomi stranieri difficili in `pronuncia`. Formato: quello che chiede Antonio, di base `curiosita` (storia 3D).

## Campi del copione (scheletro già creato da `reel nuovo`)
`idea`, `formato`, `scalpore`, `richiesta_antonio`, `segreto`, `fatti[]` ({id, testo, fonte, url}),
`strutture_valutate[]` (3, una scelta col perché), `ganci_valutati[]` (≥ 3, uno scelto, perché degli scartati),
`parola_forte` ({parola, perche}: vuota se nessuna è il cuore vero della storia), `battute[]`, `cta`, `caption`,
`pronuncia`, `autocontrollo` ({letto_ad_alta_voce: true, lo_racconterei_a_un_amico: quale oggetto quotidiano
richiama, storia_in_fila}).
Battuta: `{ruolo, tono, voce, capisce, schermo (≤ 7 parole), evidenzia, fatto, scheda: {scena3d: {...}}}`.
**Commento da fissare** (Antonio 2026-12-28, in ogni reel): campo `commento`, una frase piccolissima scritta come un
adolescente (minuscolo, zero tono da pubblicità) che nomina l'app **"l'app Cintre"** (Antonio, 2027-01-01: non più "Cintre Virtual Wardrobe", "pure nei commenti") e si lega al video, sempre
diversa. Es.: "io mi vesto con l'app cintre e almeno non esco uguale agli altri 😭". `telegram manda` lo
manda da solo in un messaggio a parte. Si pubblica dal profilo della pagina. Resta fuori dal video: lì niente CTA.
Caption: prima riga = gancio (≤ 125 caratteri, 1-2 emoji), "📌 La storia" con i dettagli, la CTA con il motivo
("ogni giorno una curiosità di moda"), 3-5 hashtag con #cintre.

## Ritmo e riempimento (regola 16; Antonio 2026-12-06: "le persone non rimangono… si annoiano")
- **Uno stacco ogni 2-3 s**: mai > 3 s fermi, ma **mai sotto 1,5 s** e al massimo 3 inquadrature per frase (Antonio
  2026-12-06: "troppi cambi di inquadratura rapidissimi, deve essere più chiaro"). Ogni stacco cambia taglio,
  soggetto o lato. Chiarezza prima del ritmo.
- **Metà degli stacchi stretti** (`primoPiano`, `mezzoBusto`, `dettaglio`, `quinta`, `dalBasso`): le facce con
  l'espressione si vedono da vicino. Campo largo solo per dire dove siamo, 1-1,5 s. Primo piano e mezzo busto si
  avvicinano da soli (non serve `dist`).
- **Mai uno schermo con poco da guardare**: per ogni frase "cosa c'è di interessante adesso?". Se è un omino in una
  stanza: primo piano, dettaglio, un oggetto che entra o una scritta che si scrive nella scena.
- **Vignette sopra il video solo se funzionali** (Antonio 2026-12-15: "rimuoviamo tutte le cose a schermo, le scritte
  che escono… per sempre"; 2026-12-16: "usiamole le vignette ma solo quando sono funzionali al video"): la card
  `scelta` del voto A/B va sempre bene; ogni altra grafica vuole il campo `funzione` (perché senza non si capisce),
  se no il controllo si ferma. Di base il numero o la parola si scrivono dentro la scena (lavagna, post-it,
  `telefono` con la chat, cartello, insegna).
- **Crea sempre qualcosa di nuovo** (set, oggetto, posa, grafica, movimento di camera) e dillo nel resoconto; si
  riusa solo quando serve davvero.
- Avvisi del build da sistemare: "stacco rapido", "camera ferma", "scena vuota", "coperto".

## Il prodotto sempre in scena (regola 17; Antonio 2026-12-06: "sempre presente, massima qualità, render perfetto")
- Il prodotto della storia (`"protagonista": true`) è in **ogni battuta**: a terra, sul bancone, addosso
  (`cast[].scarpe: {"tipo": "allstar"}`), in dettaglio. **Gancio e risposta** hanno un `dettaglio` sul prodotto, e la
  risposta svela il nome sul prodotto, non su un cartellino.
- Modellato fedele, mai a cubetti, senza loghi; se manca si costruisce e si guarda nel laboratorio da tutti i lati.
- In un punto libero del set: mai dentro un personaggio, mai tagliato.

## Scene curate (regola 18; Antonio 2026-12-08: lo short di Einstein "racchiude come penso debba essere un video animato")
- **Ogni battuta, un posto curato**: set nuovo o angolo nuovo, pieno di oggetti veri di contorno. Se manca, si
  costruisce ("pure se per ogni scena devi inventarti un background nuovo, lo devi fare").
- **Una scritta che si scrive sulla parola**: oggetto `lavagna` (`stile: lavagna | bianca | postit | foglio`,
  `righe`, `azioni: [{parola, fai: scrivi, riga}]`), righe di 2-4 parole, suono `matita` da solo.
- **Il dettaglio cerchiato** che si illumina (`fai: cerchia`), con una camera `dettaglio` sulla lavagna.
- **Reazioni corali**: 2-3 persone diverse in primo piano con `espr: lacrime | seria | schifata | sorpresa`.
- **L'ultima battuta torna nel set del gancio** (loop). Gli avvisi "scena povera" vanno sistemati.
- **Luce d'atmosfera nel 2D** (Antonio 2026-12-24: il bar piaceva per "la scena un po' soffusa, lo sbrilluccichio, le
  bollicine, il neon che si spegne e si accende"; pianerottolo, sala e bagno dei suoi erano piatti): ogni set ha fondo scuro o
  soffuso, una luce colorata protagonista che vive (neon, lucine, candela, fari), un alone caldo sui personaggi, qualcosa che
  luccica (paillettes, bicchieri) e un piccolo movimento continuo. La luce si vede già nel fotogramma 0. Mai pareti a tinta piatta.
- **Sottotitoli in basso** (71-82 %): la scena usa tutta la fascia 13-70 %, niente metà schermo vuota.

## Il presentatore: la Felpa — TOLTA per sempre dal 2026-12-15 (Antonio: "rimuoviamo anche il robot… per sempre")

Spenta di base: niente `presentatore` nella `scena3d`. Torna solo se Antonio la chiede (`presentatore: true`). Com'era:
- Nei reel 3D c'era di base la mascotte Felpa in basso a sinistra (sopra i sottotitoli): la bocca segue la voce da sola.
- Ogni battuta le dà un gesto sulla parola: `"presentatore": {"posa": "indica", "espr": "neutra", "azioni": [{"parola": "colonia",
  "posa": "braccia", "espr": "sorpresa"}]}` dentro `scena3d`. Pose: fermo, saluta, indica (verso la scena), braccia (su, con
  saltello), pensa. Espressioni: neutra (parla), felice, sorpresa, pensa. Senza, prende un gesto di base dal ruolo.
- La scena si tiene a destra del suo riquadro da sola. `presentatore: false` nella richiesta la toglie.

## Regia 3D (`scena3d` di ogni battuta)
```json
{"set": "maui",
 "cast": [{"chi": "gestore", "dove": [4, 3], "ry": -0.6, "posa": "indica", "espr": "furba",
           "azioni": [{"parola": "muli", "posa": "esulta", "espr": "risata"}]}],
 "oggetti": [{"tipo": "assegno", "id": "a1", "dove": [0, 4, 1], "scala": 0.9,
              "azioni": [{"parola": "rimborsa", "fai": "vola", "da": [-10, 8, 3], "suono": "cassa"}]}],
 "camere": [{"tipo": "figura", "chi": "gestore", "dist": 10},
            {"parola": "rimborsa", "tipo": "dettaglio", "chi": "a1", "dist": 9, "suono": false}]}
```
- Ogni battuta: almeno un'azione e uno stacco di camera **sulla parola detta** (`parola`, `dopo`, `volta`); uno
  stacco ogni 1,5-3 s, sempre nello stesso mondo. Quello che la voce nomina entra in scena in quell'istante.
- Ogni azione ha il suo suono (naturale se manca, `"suono": false` per toglierlo, `liv` vale solo con `suono`
  scritto). Un suono non deve pestare un altro né la voce.
- Tutto intero nella zona sicura (la camera si adatta); oggetti larghi: più `dist` o `zona {y0, y1}`.
- **Niente compenetrazioni** (Antonio 2026-12-05): persone con persone, oggetti e mobili si possono toccare, mai entrare
  l'una nell'altra. "avviso compenetrazione" del build = si sposta o si cambia posa prima di consegnare. Personaggi a
  ≥ 3,5 unità (seduti con gesti: 4,5); chi è `seduto` resta seduto anche quando gesticola.
- **Stile `film` di base, niente filtro fumetto** (Antonio 2026-12-07: "rimuovere il filtro… toon con i bordi neri
  spessi", per sempre). `stile: fumetto | pixel` nella richiesta solo se Antonio lo chiede.
- Avatar a blocchi; l'oggetto della storia è quello dettagliato del catalogo. Il "tu" ha un avatar `tu*`.
- **Scritte su cartelli, etichette, riviste, insegne, timbri** (Antonio 2026-12-05: "i testi vanno out of border e i
  cartelli sono praticamente vuoti"): passano tutte dalla classe `Scritta` di `preset/blocchi/scritte.js`, mai
  `fillText` a mano. Va a capo, si rimpicciolisce e non esce mai dal riquadro; `Riempi` mette righe finte, codice a
  barre, figura, così un cartello non è mai vuoto. Nel copione dai sempre i testi veri della storia (`rivista`:
  `testata`, `titolo`, `strilli`, `timbro`; `cartellino`: `sopra`, `testo`), corti. "avviso scritta" del build = testo
  troppo lungo: si accorcia prima di consegnare.
- Niente titolo in alto, niente barra, niente gruccia narratrice o modella Cintre se Antonio non li chiede, né la Felpa presentatore (tolta il 2026-12-15).
