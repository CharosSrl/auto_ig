# auto_ig: reel di @cintre_official

Claude prepara le bozze dei contenuti. Antonio li approva e li mette in coda dalla UI: Claude non mette mai in coda.

## Findings: i report di Antonio (Antonio, 2026-12-28: "li devi salvare in una cartella di findings che deve essere consultata")

Ogni PDF, schermata o dato sull'andamento dei video che Antonio manda, da Instagram o TikTok ("ovviamente anche questi sono
findings", 2026-12-28), si salva in `findings/`, si aggiunge all'elenco di `findings/LEGGIMI.md` e si aggiorna la
sezione "In breve", che **si legge prima di ogni video** e prima di proporre temi o formati (`reel nuovo` la stampa).

## Prima di OGNI video (obbligatorio, in quest'ordine)

**Prima di tutto si chiede ad Antonio come lo vuole** (Antonio, 2026-12-19: "ogni volta che ti chiedo di fare un nuovo
video mi devi sempre chiedere la tipologia 3D 2D, i vari format che abbiamo, tutte queste specifiche, pure look…
devo poter scegliere"). Con `AskUserQuestion`, prima di `reel nuovo`, si chiede quello che la sua richiesta non dice già:
resa (2D illustrato `storia2d` o 3D a blocchi), formato (vs, primo appuntamento su Tinder, storia, curiosità, quiz, serie a puntate, gioco "metti in pausa"), filone (`errore-tu`
o `famosi`) e look (stile e set/ambiente). Si mette per primo, con "(Consigliato)", quello che suggeriscono le regole.
Le scelte di base scritte qui sotto valgono solo come consiglio, mai al posto della domanda.

**Giro corto, dal 2026-12-05** (Antonio: "quando ti chiedo di fare un video consumi veramente tanto contesto…
potresti fare un programma Python"; poi "ok, cambia CLAUDE.md"): si legge **solo `scrittura/BIGINO.md`**, che
condensa `scrittura/`, `marca/lezioni.md` e le skill di scrittura. Il resto lo fa `python -m auto_ig.reel nuovo`
e poi `python -m auto_ig.reel fai <cartella> --manda`. Si parte da set e oggetti del catalogo che stampa `reel nuovo`,
ma se la storia ha davvero bisogno di un set o un oggetto che manca si costruisce senza paura (Antonio, 2026-12-05:
"non avere paura di creare nuove scene e nuovi oggetti se proprio ti servono"; e "ricorda di essere sempre chiaro") e si guarda un solo foglio di fotogrammi. I punti 0-2 qui sotto
(leggere tutta `scrittura/`, `lezioni.md`, caricare le skill) valgono solo quando si costruisce qualcosa di nuovo,
quando un errore del controllo non si capisce dal bigino, o quando Antonio lo chiede. Gli altri punti valgono sempre.

0. **Leggi TUTTA la cartella `scrittura/`** partendo da `scrittura/LEGGIMI.md` (Antonio, 2026-11-21: "focus assoluto
   sullo scripting… una cartella dedicata con tutte le regole che dovrai leggere ogni volta"). Il copione si scrive
   in `richieste/<cartella>/copione.json` (schema: `scrittura/copione.schema.json`), si controlla con
   `python -m auto_ig.copione controlla richieste/<cartella>` e il build si ferma se non rispetta le regole.
0a. **Frasi chiare, sopra ogni altra regola** (Antonio, 2026-12-04: "scritto male, pensato peggio… voglio che questi
   errori di grammatica, di sintassi, di semantica non li fai più in futuro"): `scrittura/regole/15-frasi-chiare.md`.
   La storia è una linea sola (`autocontrollo.storia_in_fila`, scritta prima delle battute), niente pezzi laterali
   anche se veri, ogni battuta si capisce da sola senza video né segreto (campo `capisce`), italiano completo:
   niente "quella roba", niente verbi monchi ("per fingere"). Il segreto si tace nascondendo il perché, mai rendendo
   vaga la scena. Il build si ferma se mancano i campi o trova parole vaghe.
0b. **L'argomento**: se Antonio non lo dice, lo sceglie Claude ogni volta sullo scopo "impara a vestirti" (sezione
   "Lo scopo" qui sotto), diverso dagli ultimi reel: `python -m auto_ig.reel nuovo "<tema>"`. Il listone delle idee
   è stato eliminato (Antonio, 2026-12-09: "lo puoi eliminare, adesso cercheremo di farlo un po' più dinamico").
   Un fatto vero si verifica con la fonte prima del copione: se non regge, `reel scarta <cartella>` e si cambia tema.
1. Leggi `marca/lezioni.md`: sono le regole ricavate dai dati, vincono su tutto.
2. Carica le skill `regia-reel` (suoni, formati, curva di retention, ganci a modello) e `linguaggio-giovani`.
   Se il reel ha personaggi o oggetti animati, carica anche `animazione-personaggi-2d` e `motion-design`
   (camminata giusta, anticipazione, easing; Antonio 2026-11-20: "sono importantissime") e `illustrazione-2d`
   per qualunque disegno nuovo o rifatto.
3. Fai il formato che Antonio ha chiesto. "Curiosità" vuol dire curiosità, "quiz" vuol dire quiz. Se una lezione
   suggerisce altro, chiediglielo prima.
4. In ogni gruppo di video alterna i formati: quiz, "N cose", storia con suspense, gancio "Se sei…".
5. Scrivi il copione in `copione.json` con le regole di `scrittura/`, poi rileggilo ad alta voce prima del render.
6. `richieste crea` controlla da solo:
   - formato;
   - parola forte, che è facoltativa: se c'è va anche a schermo, se manca arriva un avviso da girare ad Antonio con
     il motivo;
   - suoni;
   - voce maschile a 1.0 con ElevenLabs v3 (`elevenlabs-<voce>`, un tono per battuta);
   - durata: la storia di base 30-40 s (sotto i 45 s, Antonio 2026-12-20: "storia lunga (30-40 s) come formato di base"),
     il quiz sotto i 25 s, la serie sotto i 75 s.

   Nel resoconto ad Antonio riporta la riga "regole: …" che stampa.
7. Usa solo fatti verificati, con la fonte annotata nella richiesta. Le foto vengono da Wikimedia e devono essere PD o CC0.

## Il gancio: chi scorre si deve fermare (Antonio, 2026-12-18: "devi dire oddio, questo riguarda me")

Dopo il flop della parte 2 della cena (aperta con "Ha vinto la B:", che un estraneo non capisce). Studio con i paper
(autoriferimento, buco di curiosità di Loewenstein, Kang 2009): `scrittura/studi/2026-12-18-perche-ci-si-ferma.md`.
Dieci ganci per reel in `ganci_valutati`, si tiene quello che passa la checklist: le prime 3 parole parlano di te o
di una cosa tua; lo capisce chi non ha mai visto la pagina; un effetto preciso e un solo perché taciuto; il
fotogramma 0 muto pone già la domanda. `copione controlla` avvisa sui ganci per soli follower e sotto i 10 ganci.

**La frase fissa** (Antonio, 2027-01-02: "mettila in tutti i formati"): ogni gancio finisce con "e il finale non te lo
aspetterai", e il finale deve sorprendere davvero. `copione controlla` si ferma se manca. Fuori solo `pausa` e `vetrina`.

## Stile di base: 2D illustrato (Antonio, 2026-12-18: "non mi piace proprio quasi più lo stile Roblox… prova altro")

Scelta di Antonio: 2D illustrato, reel singolo. Scena `storia2d` (`auto_ig/video/scenes/storia2d.html`, preset
`preset/storia2d/`: `persona.js` con vestiti a strati, pose ed espressioni; `fondali.js` con giuria e laboratorio e gli
oggetti monitor, cartello, busta; `ricette.js`). Stesse regole del 3D: regia sulle parole (`scheda.scena2d` con
`parola`, risolta da `regia3d.py`), uno stacco ogni 2-3 s, sottotitoli al centro-basso, scritte dentro il disegno,
niente titoli né card. `reel nuovo "…"` crea già un reel 2D (`--resa 3d` per i blocchi). Laboratorio:
`python -m auto_ig.video.lab storia2d "foglio=persone|pose|facce" out.png`; un fondale nuovo si disegna con la skill
`illustrazione-2d` e si guarda prima del reel. Primo reel: `richieste/2026-12-19-giudicano-dai-vestiti-lampo-2d`.

## La protagonista fissa: "lei" (Antonio, 2026-12-21: "dal prossimo video sarà lei la protagonista")

In ogni reel 2D la protagonista è sempre la stessa ragazza: bruna, capelli lunghi mossi, look street-chic (canotta corta
a costine, jeans a vita alta a gamba larga, blazer oversize, sneaker, borsetta, orecchini a cerchio). È bella per viso,
capelli e vestiti, mai per dettagli sessuali (pubblico 13-25 anni; Antonio: "va bene… anche l'occhio vuole la sua parte").
Codice: `preset/storia2d/lei.js` (`persona()` la disegna con `corpo: 'lei'`), ricetta `lei`, laboratorio
`python -m auto_ig.video.lab storia2d foglio=lei`. Capi: `sopra` crop | abito | maglia, `giacca`, `sotto` jeans | gonna,
`scarpe` sneaker | tacchi. Primo reel: `richieste/2026-12-22-primo-appuntamento-bar-lei-col-2d` (set `bar`).

## Scalpore, brainrot, parolacce (Antonio, 2026-11-24: "migliorare l'hook in modo clamoroso")

"Voce più veloce, linguaggio per persone brainrottate, vanno bene anche tante parolacce. Devono esserci proprio temi
divisivi… senza scalpore la gente non si ferma a vedere i video." Regole in `scrittura/regole/10-scalpore.md`:
- voce maschile **a 1.0**, naturale e con enfasi (Antonio, 2026-11-25: "metti la voce a 1x… troppo meccanico"):
  il build blocca le altre. **Dal 2026-12-01 tutto il text-to-speech è ElevenLabs** (Antonio: "con lui dovrai creare
  tutti i text to speech"): `elevenlabs-<voce>` con il modello `eleven_v3`, `ELEVEN_LABS_API_KEY` nel `.env`, solo
  nell'header `xi-api-key`. La chiave ha solo il permesso text-to-speech: niente elenco voci, effetti sonori o quota.
  **Dal 2026-12-04 una sola configurazione, "sempre e solo questa"** (`voce.ELEVEN_IMPOSTAZIONI`): voce Corrado
  Noventa (`elevenlabs-corrado`, id `J098KweijcPPrlgo1irz`, `regole.VOCE`), `eleven_v3`, lingua `it`, stability 0,
  similarity boost 0,8, style 0,6, speaker boost attivo, speed non impostata (velocità normale), mp3 44,1 kHz 128 kbps.
  Ogni battuta comincia con un tag di tono, solo questi quattro: `arrabbiata` = `[angry]` per il gancio,
  `infastidita` = `[annoyed]` e `sarcastica` = `[sarcastic]` per il corpo, `felice` = `[excited]` per la chiusura
  (la CTA, quando c'era, era `felice`). `copione controlla` si ferma su un tono fuori posto (`scrittura/regole/03-lingua.md`).
  Riserve, solo se ElevenLabs è giù: `gemini-charon` (Gemini-TTS, `GEMINI_API_KEY`, header `x-goog-api-key`) e `chirp3-charon`;
- **sottotitoli sempre in sync con faster-whisper** (Antonio, 2026-11-26: "ora è in sync… dovrai usarlo per tutti i
  prossimi video"): `voce.speak` prende i tempi veri di ogni parola con `allinea_whisper` (modello small, offline).
  Se nel build compare "avviso voce: faster-whisper non disponibile" o "whisper riconosce solo…", va sistemato
  prima di consegnare il video (`pip install -r requirements.txt`);
- **facilissimo, da bambino piccolo** ("te lo devi ricordare sempre"): nella voce niente date (si dice prima, dopo,
  tanto tempo fa) né percentuali o numeri grandi (un botto, un casino, un sacco); parole semplici, frasi cortissime.
  Il numero vero solo a schermo e in caption. Il build si ferma su date e percentuali nella voce;
- gancio divisivo o scioccante, che prende posizione; campo `scalpore` obbligatorio nel copione e avviso se il gancio
  non ha una scossa nelle prime parole;
- slang e parolacce ammessi: la voce le dice intere, schermo e caption le censurano da soli (c*zzo);
- linee rosse che fermano il build: bestemmie, insulti a gruppi di persone o al corpo. Restano vietati sesso, droghe e
  fatti inventati: lo scalpore viene dal tono e dalla presa di posizione, non da falsi.

## Scrivere il copione (regole in `scrittura/`, fonte unica)

Tutte le regole di scrittura stanno in `scrittura/`: struttura a domanda aperta (gancio → attesa → rehook → attesa
→ risposta per ultima che chiude con una morale che divide, mai una domanda esplicita tipo "Sì o no?", e **niente CTA**:
Antonio, 2026-12-08: "il comment seeking deve venire dall'argomento divisivo del video… puoi rimuovere la CTA finale"), gancio, lingua da ragazzo di 20 anni, fatti con fonte, ritmo e durata, CTA e
caption, varietà, e il diario delle correzioni di Antonio (`regole/08-errori-di-antonio.md`).
**Si racconta, non si interroga** (Antonio, 2026-12-03: "domanda-risposta… domande di due parole, tipo I ricchi?"):
frasi legate da "ma / così / e da quel giorno", una svolta, frasi lunghe alternate a secche, al massimo 2 domande più la
chiusura a scelta, mai domande di 1-3 parole (il build si ferma). Regole e studio di 57 short virali:
`scrittura/regole/13-storytelling.md`. Le soglie misurabili
sono in `scrittura/regole.json` e le controlla `auto_ig/copione.py`. Ogni nuova correzione di Antonio sul copione va
subito nel diario (e, se si misura, in `regole.json`). Esempi veri: `scrittura/esempi/`.

## Gancio che non spoilera: ansia e curiosità (Antonio, 2026-12-03: "un hook che non ti riassume tutto all'inizio… deve mettere ansia, curiosità")

Il gancio apre sulla scena nel momento peggiore o più strano: mostra l'effetto e tace il perché ("È caduta davanti a un
camion, il camion le passa sopra, e lei si rialza senza un graffio"). Mai un riassunto della storia ("La polizia ti
dava del ladro perché avevi le Clarks"). Quello che il gancio tace va nel campo `segreto` del copione, con le parole che
lo svelano: si dicono solo nella risposta, altrimenti il build si ferma. Il gancio si dice d'un fiato, con tono `arrabbiata`
(`[angry]`, voce Corrado; Antonio 2026-12-04). Regole e studio di 54 short virali: `scrittura/regole/14-gancio-ansia.md`.

## Lo scopo: imparare a vestirsi, per portare gente sull'app Cintre (Antonio, 2026-12-09, vince sul tema)

La pagina esiste per portare utenti sull'app **Cintre**: un guardaroba virtuale dove scansioni i tuoi vestiti e l'app
ti fa l'abbinamento giusto per quello che ti serve. Quindi ogni reel ha lo stesso messaggio di fondo: **bisogna
imparare a vestirsi**. "Se prima erano dei video molto random, su temi a caso… adesso cercheremo di fare tutti i video
in cui la gente deve imparare a vestirsi… poi lo faremo divertente, però questo è il messaggio di fondo." Tre filoni:
- **scene inventate di brutta figura**: qualcuno si veste male (al lavoro, al colloquio, al primo appuntamento, a un
  matrimonio) e paga la figuraccia;
- **casi reali** di gente vestita male e delle brutte figure che ne sono venute (con fonte vera);
- **curiosità sugli abbinamenti**: colori, proporzioni, cosa va con cosa e perché.
Niente CTA e niente pubblicità dell'app nel video (Antonio: "non ti sto chiedendo di metterne una"): il ponte verso
Cintre è il tema stesso. Abitudini, scienza e soldi coi vestiti (sotto) restano solo se portano allo stesso messaggio.
Regole: `scrittura/BIGINO.md`, "Lo scopo: imparare a vestirsi".

## Due filoni alternati, per l'A/B test (Antonio, 2026-12-10)

"I video dovrebbero andare molto più sul personale, del tipo: Stai ancora sbagliando a fare questo?" e "anche l'idea dei
famosi va bene… possiamo alternare, per fare pure A/B testing di ciò che va meglio." Reel dopo reel si alterna:
- **`errore-tu`**: il gancio prende in castagna chi guarda su un errore nel vestirsi ("Stai ancora…?", domanda d'accusa
  ammessa come gancio), poi la figuraccia che gli fa fare e la regola giusta;
- **`famosi`**: l'outfit vero di un famoso raccontato come storia e la regola di abbinamento dietro; solo l'outfit,
  mai corpo o persona, niente foto (avatar 3D senza la sua faccia), figuracce solo documentate.
Il campo `filone` del copione dice quale dei due, per confrontare i numeri. Regole: `scrittura/BIGINO.md`, "I due filoni".

## Temi in prima persona, prima di tutto (Antonio, 2026-12-07: "questi sono i temi che devono andare forte")

"Cerca di fare qualcosa che impatta in prima persona la vita della persona, per esempio cosa cazzo succede se indossi
la stessa scarpa tre volte di fila, e poi magari un video scientifico su quello… stai sprecando un sacco di soldi
comprando questo abbigliamento… magari si scocciano di sentire la storia della maglietta gialla di Bruce Lee."
Il protagonista è chi guarda: un'abitudine quotidiana coi vestiti e cosa gli succede davvero (scienza o soldi), con
fonte vera. Storie di marchi e famosi solo se Antonio le chiede. Regole: `scrittura/BIGINO.md`, "Il tema: tu in prima persona".

## Doppio senso nel gancio: sospeso (Antonio, 2026-12-08: "per il momento leva il doppio senso… a volte è veramente troppo spinto")

Dal 2026-12-05 al 2026-12-07 ogni gancio apriva con un doppio senso malizioso (`richieste/2026-12-06-converse-all-star-prendono-nome-3d`).
Ora è sospeso: il gancio è pulito e fa ansia e curiosità con la scena. Una parolaccia vera resta ammessa (anche in
`schermo`, censurata), mai per alludere a qualcosa di sporco. Si rimette solo se Antonio lo chiede.

## Scene curate come lo short di Einstein (Antonio, 2026-12-08: "racchiude in sé come penso debba essere un video animato")

Ogni scena è curata al dettaglio: un posto riconoscibile e pieno di cose vere (un set o un angolo nuovo per battuta),
una scritta che si scrive sulla parola (lavagna, post-it, foglio), il dettaglio chiave cerchiato e illuminato, reazioni
corali in primo piano, camera sempre in movimento, ultima inquadratura che richiama la prima. "Pure se per ogni scena
devi inventarti un background nuovo, cose nuove, lo devi fare." Regole: `scrittura/regole/18-scene-curate.md`; studio:
`scrittura/studi/2026-12-08-einstein-scene-curate.md`. "avviso scena povera" del build va sistemato prima di consegnare.

## Serie a puntate col voto A/B: un formato a parte (Antonio, 2026-12-15: "per me va bene la serie a puntate… deve essere praticamente un format a parte")

Dallo studio di sei reel mandati da Antonio (il più forte: @paralisisaldormir, 3D fatto da Claude, serie "El taxímetro"
in 8 parti da 22 milioni di views): la storia si spezza in parti, ogni parte si ferma sul momento più alto con **due
scelte A/B sull'abbinamento** e chi guarda vota nei commenti; la parte dopo segue la scelta che vince. È un **formato a parte** (`formato: serie` in `formati.yaml`, fuori dall'alternanza
`errore-tu`/`famosi`; `reel nuovo "…" --formato serie`). Nel copione `formato: serie`, `filone: serie` e `serie: {titolo, parte, scelte: {A, B}}` (dalla parte 2 anche `votato`): solo qui l'ultima frase può
chiedere "Tu che scegli?". Le scelte si vedono dentro la scena (due avatar vestiti A e B con la lettera su una
lavagnetta) e con le card A/B sopra il video (grafica `scelta`, Antonio 2026-12-16: "non è qualcosa di superfluo ma
funzionale"). **Dal 2026-12-16 la serie dura 30-75 s** ("la puoi fare più lunga… puoi andare più tranquillo"), in seconda
persona al presente; dalla parte 2 niente riassunto: card del voto vinto, ma la voce apre sulla botta nuova che capisce anche un estraneo (mai "Ha vinto la B": flop del 2026-12-17)
(studio `scrittura/studi/2026-12-16-serie-ab-come-aprono.md`). Prima serie: `richieste/2026-12-16-serie-cena-dai-genitori-lei-3d`.

## Il formato vs, le fazioni: scolpito nella roccia (Antonio, 2026-12-31: "questo format funziona… lo devi scolpire nella roccia")

"Gli X si vestono meglio degli Y": due fazioni, un verdetto, tutte e due prese in giro sui vestiti, l'abbinamento giusto
addosso a lei, chiusura "Invialo a…" (ammessa solo qui) e commento da fissare. **Niente pubblicità
dell'app nel video, per sempre** (Antonio, 2027-01-02: "rimuovi per sempre la cta nei video vs"): l'app sta solo nel commento.
**Nel gancio si dice sempre "il finale non te lo aspetterai"** (Antonio, 2027-01-02), e il finale deve sorprendere davvero. È un **formato a parte** (`formato: vs`,
`filone: vs`, `vs: {a, b, vince}`): `reel nuovo "<X> contro <Y>" --formato vs`. La scaletta non si cambia se non lo chiede
Antonio; cambiano coppia, vincitore, posti e gag. Le parti fisse le blocca `copione controlla`. Regole: `scrittura/BIGINO.md`,
"Il formato vs". Primo: `richieste/2026-12-28-classico-contro-scientifico-chi-veste-2d`.

## Il formato appuntamento, "Primo appuntamento su Tinder" (Antonio, 2026-12-31: "la ragazza è sempre la protagonista e il suo match gli propone sempre dei posti assurdi")

Formato a parte (`formato: appuntamento`, `reel nuovo "primo appuntamento <posto>" --formato appuntamento`), solo 2D, 32-40 s:
occhi lucidi e telefono (1 s) → foto di Leo → posto assurdo in chat → lei furiosa → due outfit che vanno storti → l'app per
circa 3 s → l'appuntamento (lei sbava, lui occhi a cuore) → finale assurdo. Leo è un personaggio fisso, moro mediterraneo.
**Effetto film solo nella prima scena** (Antonio, 2026-12-31); le altre sono scene 2D vive: sfondi dettagliati, luci, particellari,
oggetti in movimento (`preset/storia2d/scenevive.js`). Apre "Sei arrapata su Tinder…", chiude "Invialo a qualcuno che…".
Solo qui la voce nomina l'app: "l'app Cintre", una volta (Antonio, 2027-01-01: mai più "Cintre Virtual Wardrobe", neanche nel commento da fissare). Regole: `scrittura/BIGINO.md`, "Il formato appuntamento";
primo: `richieste/2027-01-01-primo-appuntamento-paracadute-2d`.

## Il gioco "metti in pausa": un formato a parte (Antonio, 2026-12-21: "aggiungi il format che ti ho mandato su telegram")

Dal reel che Antonio ha mandato (2,2 milioni di like, 31 mila commenti): un loop di pochi secondi, un oggetto oscilla e
cade nel posto giusto per **un solo fotogramma**, sempre sul colpo di cassa; chi guarda mette in pausa per beccarlo.
Nostro: `formato: pausa`, scena `pausa2d` (la giacca sulla gruccia che deve cadere sul ragazzo al colloquio, giuria,
display NON ASSUNTO → ASSUNTO), musica nostra attutita che si apre nel fotogramma giusto (`auto_ig/pausa.py`). Niente
voce né copione: le scritte stanno in `richiesta.yaml → pausa`. `reel nuovo "…" --formato pausa`, poi `reel fai`.
Studio e regole: `scrittura/studi/2026-12-21-formato-pausa.md`. Primo: `richieste/2026-12-22-giacca-colloquio-metti-pausa-2d`.

## Video fissati "vetrina": un formato a parte (Antonio, 2026-12-21: "tre video che dovrò pinare… parlare solamente del prodotto")

Tre video da fissare sul profilo che presentano l'app: 1 il problema, 2 come funziona, 3 esempi pratici. Voce Corrado,
foto di Antonio con lo screenshot vero incollato sullo schermo + telefono disegnato dove l'app si usa (tocchi, zoom,
luce sul punto), capi veri ritagliati dagli screenshot, 20-30 s, scritte grandi (solo qui). `formato: vetrina`, scena
`vetrina2d`, `auto_ig/vetrina.py` (`prepara` per gli asset, `crea` per il video). Primi: `richieste/2026-12-21-vetrina-*`.

## Niente scritte a schermo, niente mascotte (Antonio, 2026-12-15: "rimuoviamo tutte le cose a schermo, le scritte che escono, rimuoviamo anche il robot… per sempre")

Sopra il video restano i sottotitoli e **solo le vignette funzionali** (Antonio, 2026-12-16: "usiamole le vignette ma
solo quando sono funzionali al video"): la card `scelta` del voto A/B; ogni altra grafica (numero, parola, barra) vuole
il campo `funzione` che dice perché serve, se no `copione controlla` si ferma. Le scritte stanno dentro il mondo 3D (lavagna,
post-it, telefono con la chat, cartelli, insegne). La Felpa presentatore è spenta per sempre (torna solo se Antonio la
chiede, `presentatore: true`).

## Il presentatore Felpa nei reel 3D: TOLTO dal 2026-12-15 (era del 2026-12-08)

Dallo studio di Paglietta (`scrittura/studi/2026-12-08-paglietta-mascotte.md`; "fai solo roba che funziona veramente,
non forzare la mano su cose che abbiamo già"): nei reel 3D c'era di base una mascotte nostra, la Felpa (omino con la
testa-schermo nella felpa gialla col cappuccio), sempre in basso a sinistra sopra i sottotitoli, con la bocca sulla voce
vera e un gesto per frase sulla parola detta (`scena3d.presentatore`). `presentatore: false` nella richiesta la toglie.
Codice: `preset/blocchi/mascotte3d.js`, `preset/blocchi/presentatore.js`. Non è la gruccia narratrice né la modella
Cintre, che restano solo su richiesta.

## Gancio vivo dal fotogramma 0 (obbligatorio; Antonio, 2026-11-20: il reel jeans/acqua "è andato bene")

Il primo fotogramma non è mai una foto ferma: è una grafica GIÀ IN MOVIMENTO, con titolo grande e senza intestazione.
- **Niente barra di avanzamento in alto, mai** (Antonio, 2026-11-25: "leva per sempre la barra sopra ai video"):
  `C.barra` in `preset/cartoon2d.js` è vuota apposta e non va rimessa, in nessuna scena (2D o 3D).
- **Nei reel 3D (`blocchi3d`) niente titolo in alto**: solo sottotitoli a blocco, gruccia e cartello finale (Antonio,
  2026-11-25: "rimuovi il testo sopra, il dialogo sotto va più che bene"). `schermo` resta nel copione per caption
  e controlli, ma la scena 3D non lo disegna.
- **La voce parla già al fotogramma 0 e non c'è nessun boom iniziale** (Antonio, 2026-11-23: "appena comincia il video,
  la voce deve star quasi già parlando. Evita di fare quel boom iniziale, perché non funziona"). `voce.LEAD_IN` = 0,05 s;
  il build si ferma se la voce arriva dopo 0,15 s o c'è un impatto nei primi 0,5 s (`regole.errore_attacco`). Le prime
  2-3 parole del gancio sono già il colpo (mai un anno per primo).
- Si mette nella scheda del gancio: `grafica: {tipo: contatore | radar | scena2d | chat | lente | confronto, ...}`
  (vedi `formati.yaml`).
- Esempi:
  - un numero che sale con la vasca che si riempie;
  - un radar che pulsa su un luogo;
  - un omino che fa già qualcosa (cammina sui tacchi, salta, versa).
- Vale anche per i quiz. Se serve una grafica che non esiste, si costruisce in `infografica2d.js` /
  `personaggi2d.js`.
- **Varia sempre** (Antonio, 2026-11-20: "le cose con i liquidi sono scontate… variegare il più possibile i
  contenuti"). Ogni reel cambia tipo di gancio (`contatore`, `radar`, `scena2d`, `chat`, `lente`, `confronto`…),
  argomento e formato rispetto agli ultimi. Il build avvisa quando si ripetono: l'avviso va preso sul serio,
  non ignorato. La vasca che si riempie è già usata: non riproporla.
- **Una chat è sempre IDENTICA a WhatsApp** (Antonio, 2026-11-21: "se ci sta una chat rendila quanto più uguale a
  whatsapp"): intestazione verde, "sta scrivendo…", sfondo beige coi disegnini, fumetti verdi e bianchi con codina,
  ora e spunte blu, barra "Messaggio". È già così in `infografica2d.js` (`chat`): non tornare a uno stile "nostro",
  e mai logo o nome dell'app.

## Regia frase per frase nei reel 3D (Antonio, 2026-11-28: "fallo diventare il nuovo standard")

Ogni battuta 3D ha la sua animazione, fatta per quella frase: azioni del cast, oggetti di scena e stacchi di camera
partono sulla parola detta (`"parola": "spinose"` nella `scena3d`). `auto_ig/regia3d.py` usa i tempi veri di whisper
e mette ogni suono nello stesso istante. Se la storia nomina un oggetto che non esiste, lo si costruisce in
`preset/blocchi/oggetti3d.js`. `copione controlla` si ferma se una battuta 3D non ha animazioni sulle parole.
**A blocchi solo persone e ambienti** (Antonio, 2026-11-30): l'oggetto di cui parla la storia (le Crocs…) va
modellato dettagliato e fedele al vero, mai a cubetti; si prova in `laboratorio/oggetti3d.html` prima del reel.
**Tutto intero nella zona sicura** (Antonio, 2026-11-30: "vedo tutto troppo zoomato"): oggetti e soggetto stanno
interi in x 12-83 %, y 13-84 %; la camera si allontana da sola (`preset/blocchi/camera.js` → `adatta`), sottotitoli 3D
al centro. L'"avviso inquadratura" del build va sistemato prima di consegnare.
**Niente compenetrazioni, niente filtro fumetto** (Antonio, 2026-12-05: "va bene se si toccano ma niente compenetrazioni"):
`preset/blocchi/collisioni.js` controlla persona ↔ persona, oggetto e set e il build stampa "avviso compenetrazione",
da sistemare prima di consegnare. Il 3D esce di base in stile `film`, senza contorni neri (Antonio, 2026-12-07:
"rimuovere il filtro… toon con i bordi neri spessi", "sì" per sempre); `stile: fumetto | pixel` nella richiesta solo
se Antonio lo chiede.
**Ritmo e riempimento** (Antonio, 2026-12-06: "l'hook va benissimo… il problema è che le persone poi non rimangono…
le grafiche erano tutte statiche… numeroni che crescono… se ci sono poche cose sullo schermo, un primo piano… crea sempre
cose nuove"; poi "troppi cambi di inquadratura rapidissimi, deve essere più chiaro"):
`scrittura/regole/16-ritmo-e-riempimento.md`. Uno stacco ogni 2-3 s (mai sotto 1,5 s, al massimo 3 per frase), metà degli stacchi stretti (facce
in primo piano), niente grafiche sopra il video dal 2026-12-15 (il movimento lo danno oggetti e scritte dentro la scena),
mai uno schermo quasi vuoto, ogni reel con qualcosa di nuovo. "avviso stacco rapido",
"avviso camera ferma", "avviso scena vuota" e "avviso coperto" del build vanno sistemati prima di consegnare.
**Il prodotto sempre in scena** (Antonio, 2026-12-06: "si parla di Converse… il prodotto deve essere sempre presente,
sempre in massima qualità, con un render perfetto"): `scrittura/regole/17-prodotto-sempre.md`. L'oggetto della storia
(`protagonista: true`) è in ogni battuta e in dettaglio nel gancio e nella risposta, modellato fedele e senza loghi
(es. `chuck`, `oggetti3d_chuck.js`; scarpe `allstar` per gli avatar). `copione controlla` avvisa se manca.
**Luce da film e suoni veri** (Antonio, 2026-12-01: "la viralità è il nostro primo obiettivo"; studio
`scrittura/studi/2026-12-01-roblox-luce-e-suoni.md`):
- ogni set ha la sua ora del giorno, con post-processing (`preset/blocchi/post.js`);
- i suoni sono veri, CC0, da `auto_ig/sfx/scarica.py`; ogni azione ha il suo suono naturale;
- "avviso suono" del build (non si sente, copre la voce, doppione) va sistemato prima di consegnare.
Regole ed elenco di pose, oggetti e camere: `scrittura/regole/12-regia-frase-per-frase.md`. Esempio:
`richieste/2026-11-28-velcro-cane-3d`.

## Disegni belli: skill `illustrazione-2d` (Antonio, 2026-11-25: "devono essere bellissimi, accattivanti")

Ogni icona, oggetto o personaggio nuovo si fa con la skill `illustrazione-2d`:
- forma con curve vere prima di tutto;
- luce da una sola direzione, ombra a taglio netto, contorno colorato, riflessi con parsimonia;
- prova nel laboratorio `auto_ig/video/laboratorio/icone.html`, poi nel reel.

Si valuta con onestà e si rifà finché non è bello. Lo stile illustrato è automatico (`preset/stile2d.js`, `fs`), ma
non salva una sagoma brutta.

## Musica di sottofondo (Antonio, 2026-11-21: "le canzoni che metterai sempre in bg, ricordalo pure nel codice")

`richieste crea` sceglie da solo il brano dal formato, da `auto_ig/musica/catalogo.yaml` (studio del reel @viewcci
sui suoni per tipo di video): **per tutti i formati, quiz compreso, c'è la sintesi `curioso`** (Antonio, 2026-11-30:
"metti Curioso per tutto, rimuovi il resto"; Vivaldi resta nella cartella solo se forzato) in `auto_ig/musica/sintesi.py` (Antonio, 2026-11-30: "la canzoncina sotto non prende… è noiosa").
È costruita sullo studio dei virali (`auto_ig/musica/studio.md`) e fa queste cose:
- riff corto che si ripete;
- spettro pieno;
- stop sul rehook e drop sulla risposta;
- 808 e sidechain;
- un seme per reel;
- 10 dB sotto la voce, abbassata soprattutto nei medi.

Lo stile è uno solo, `curioso` (marimba, tuba, pizzicato, legnetti): funk, trap e synthwave sono stati tolti. Un
nuovo stile si propone ad Antonio con campioni (`python -m auto_ig.telegram audio <file…>`) prima di metterlo. Stampa anche le canzoni di tendenza protette: si dicono ad Antonio come suggerimento da
aggiungere dall'app, **mai scaricate né messe nel file** (Instagram silenzia il reel). `audio: {musica: <file>}`
forza un brano della cartella.

## Il narratore: la gruccia di Cintre (Antonio, 2026-11-21)

È la mascotte: una gruccia di legno con occhioni e labbra bordeaux. Mima la voce con labiale ed espressioni, in
basso a destra.
- **Dal 2026-11-29 è spenta di default** (Antonio: "puoi rimuovere la gruccia che parla… metterla solamente se in
  modo esplicito ti chiedo di metterla"). Si mette **solo se Antonio la chiede**, con `narratore: true` o
  `narratore: {lato: sinistra}`; allora labiale ed espressioni li calcola da solo `richieste crea`, dall'audio vero
  (`auto_ig/labiale.py`). Il codice resta tutto.
- La modella Cintre è un'altra cosa e resta solo su richiesta (`mascotte: true`).
- Come è fatta e come si controlla: skill `animazione-personaggi-2d`, sezione "Il narratore".

## Grafica fatta a codice (spunto di Antonio, 2026-11-19)

Schemi, tabelle, timeline, mappe, grafici e confronti animati si possono disegnare direttamente nella scena
(canvas/three.js). Sfruttali al massimo, soprattutto quando non c'è una foto giusta da mettere.
- Una data o una sequenza diventa una timeline che si disegna mentre la voce parla (1871 → 1873 → oggi).
- Un luogo diventa una mappa con una freccia (Genova → Nîmes).
- Un numero diventa una barra o un contatore che sale.
- Un "prima e dopo" diventa uno schermo diviso a metà.
- Un perché diventa uno schema causa → effetto.

Anche qui vale "il video fa quello che dice" (regia-reel §1). Per ogni frase chiediti: "si può *mostrare*, invece
che scrivere?"

**Anche nei quiz (Antonio, 2026-11-19: "mi piace come fai questi grafici… è un must per le prossime volte").** Ogni
reel, quiz compreso, deve avere almeno una grafica a codice dove serve:
- dopo la risposta, la scheda che spiega il perché può essere una `timeline` o una `mappa`, al posto di un'icona o
  di una foto generica. Esempio: quiz jeans → mappa Genova → Nîmes;
- una grafica dentro la schermata del quiz (per esempio la risposta che diventa una mappa) va ancora costruita in
  `cartoon2d.html`. Proponila ad Antonio quando serve.
