# 12 · Regia frase per frase (reel 3D)

Antonio, 2026-11-28: "dettaglialo al massimo, ogni frase deve avere una animazione ad-hoc". Dopo il reel del velcro
(`richieste/2026-11-28-velcro-cane-3d`) ha detto: "fallo diventare il nuovo standard".

## La regola
- **Ogni battuta ha la sua animazione, fatta per quella frase.** Quello che la voce dice si vede nello stesso istante:
  - "si apre" → la striscia si apre;
  - "palline spinose" → le palline volano e si attaccano;
  - "pure il cane" → primo piano del cane coperto di palline.
- **L'animazione parte sulla parola detta.** Nella `scena3d` ogni azione, oggetto o stacco di camera ha
  `"parola": "spinose"`, più `"dopo": 0.2` se deve partire un attimo dopo e `"volta": 2` se la parola è ripetuta.
  `auto_ig/regia3d.py` legge i tempi veri delle parole (whisper) e ci mette `al`. Se la voce non dice quella parola,
  il build stampa "avviso regia".
- **Ogni animazione ha il suo suono**: `"suono"` nello stesso nodo. Si possono usare:
  - strappo, bau, pop, swish, whoosh, tic, pop_morbido, scatto, conferma;
  - dal 2026-12-01 i suoni veri CC0: cassa, monete, zip, neve, passi, stoffa, tela, carta, timbro, porta, boing,
    scratch, vetro, acqua, campanello, gonfia, vento, rullo, risveglio, pozione, impatto, salita, ding, whoosh_lungo, jet,
    elicottero (2026-12-03).

  Se `suono` manca, l'azione prende il suo suono naturale (`regia3d.SUONO_FAI`); `"suono": false` la lascia muta.
  Il build avvisa con "avviso suono" se un effetto non si sente, copre la voce o ne pesta un altro: va sistemato.
  Vale la skill `regia-reel` §2.
- **Stile `film` di base dal 2026-12-07** (Antonio: "puoi rimuovere il filtro… quello che lo rende più toon con i
  bordi neri spessi", poi "sì" per sempre; dal 2026-12-05 al 2026-12-06 la base era `fumetto`). `fumetto` in `post.js`
  disegna contorni scuri (il colore stesso, scurito) da profondità e normali e una luce a 3 bande nette sugli oggetti.
  `stile` nella richiesta: `film` (base) | `fumetto` (solo se Antonio lo chiede) | `pixel` (pixel grossi e retino, rende
  illeggibili le scritte piccole). Sottotitoli e cartello finale stanno sopra, nitidi.
- **Niente compenetrazioni** (Antonio 2026-12-05: "attento alle collisioni tra oggetti e persone. va bene se si toccano
  ma niente compenetrazioni"): `preset/blocchi/collisioni.js` controlla ogni fotogramma persona ↔ persona, persona ↔
  oggetto di scena e persona ↔ mobili del set (scatole orientate, toccarsi entro 0,14 va bene; pavimento escluso).
  "avviso compenetrazione: A ↔ B" del build si sistema prima di consegnare: si sposta chi entra, o si cambia posa.
- **Luce da film** (2026-12-01, studio del reel Roblox): ogni set ha la sua ora del giorno
  (`ambienti.js` → `UMORI`):
  - tramonto dorato in città, al parco e in nave;
  - sole caldo dalla finestra negli interni;
  - mattina d'inverno alla fabbrica.

  Il render passa da `preset/blocchi/post.js` (bagliore, grading caldo, vignetta, grana). Neve e pulviscolo si muovono
  e i set sono pieni di oggetti. `?post=0` ridà il render piatto di prima, solo per confronto.
- **Almeno due cose per frase**: un'azione del personaggio o di un oggetto e uno stacco di camera (`camere`). Lo
  stacco cambia inquadratura ogni 1,5-3 s, sempre nella stessa storia (09-attenzione).
- **Il finale richiama il fotogramma 0**: stesso oggetto, stessa inquadratura. Così il video riparte da capo.
- `copione controlla` si ferma se una battuta 3D non ha nessuna `parola`.

## Cosa c'è già (preset/blocchi)
- **Pose** (`cast[].azioni: [{parola, posa, espr, sguardo}]`): fermo, parla, cammina, corre, indica, conserte,
  facepalm, salta, gira, balla, saluta, spallucce, telefono, pensa, maniFianchi, seduto, esulta, disperato, ride,
  piegato, strappa, guardaGiu, triste, mostra.
  Espressioni (`espr`): neutra, felice, risata, sorpresa, schifata, arrabbiata, furba, triste, e dal 2026-12-08
  `lacrime` (ride fino alle lacrime, occhi > <) e `seria` (smette di ridere): le reazioni corali della regola 18.

  Camminata da → a, con `parte: {parola}` per scegliere quando parte.
- **Oggetti** (`oggetti: [{tipo, id, dove, entra:{parola, come: pop|cade|vola}, azioni:[{parola, fai}]}]`):
  - `cane` (abbaia, scuoti, siede, triste; cammina con da → a);
  - `palline` (volano e si attaccano a `verso: [avatar o id]`);
  - `pallina`;
  - `microscopio` (`accendi`);
  - `ganci` (`aggancia`, `tira`);
  - `scarpaVelcro` (apri, chiudi);
  - `crocs`, lo zoccolo gigante (salta, gira, suola, acqua: gocce dai buchi e pozza);
  - `rivista`, una copertina inventata senza logo, sempre piena (`testata`, `titolo`, `strilli: [...]`, `numero`,
    `timbro`, `colore`, `foto: 'crocs' | false`: senza foto c'è la figura del modello; fai: timbro, trema);
  - `tavolo`, `lampada`;
  - `piumino` sulla gruccia di Cintre, trapuntato vero (gira, gonfia, sventola, indossa con `verso`), `saccoAPelo`
    (srotola, salta), `tenda` a cupola coi pali (monta, trema), `cartellino` del prezzo (`sopra`, `testo` anche lungo: va a capo; codice a barre; dondola)
    (2026-12-01, `preset/blocchi/oggetti3d_montagna.js`);
  - `anfibio`, lo stivaletto a 8 occhielli tipo Dr. Martens: pelle lucida bordeaux, cucitura gialla, lacci col fiocco,
    linguetta a strisce, niente logo; `paio: true` per due stivali (gira, salta, calpesta, aria: la suola diventa
    trasparente e mostra le bolle d'aria); `sci` con le racchette (vola, scivola con `dist`)
    (2026-12-02, `preset/blocchi/oggetti3d_scarpe.js`);
  - `bomber`, il MA-1 sulla gruccia: nylon verde salvia, fodera arancione, coste, zip col tiretto grande, taschino
    portapenne, niente logo (apri, chiudi, gira, sventola, rovescia: a metà giro esce arancione; `arancione: true`);
    `jet` (a terra col carrello, dove y = 1,78 × scala; vola, cade: picchiata col fumo e colonna di fumo, `suolo`);
    `elicottero` (arriva, vola). Jet ed elicottero sono fuori dai conti della zona sicura
    (2026-12-03, `preset/blocchi/oggetti3d_volo.js`).
  - `sneaker`, la scarpa da running: tomaia in mesh, 6 occhielli per lato + l'occhiello in più in cima, intersuola
    alta, niente logo; `piede: true` mette il calzino con la gamba che sfuma (scivola con `volte`/`periodo`: il
    tallone esce a ogni passo; vescica; brilla: l'occhiello in più si illumina; asola: il laccio fa il heel lock e
    il tallone resta bloccato) (2026-12-04, `preset/blocchi/oggetti3d_corsa.js`). Avatar `tuCorsa`.
    Dal 2026-12-08 anche `suda` (gocce che scendono sui fianchi, pozza sotto) e `puzza` (gas verde dal collo);
    `sudata: true` / `puzzolente: true` = già così dal fotogramma 0.
  - Set `colloquio` (2026-12-10, reel "impara a vestirti"): la stanza dei colloqui di oggi (vetrata sulla città,
    scrivania bianca col portatile e i curriculum, poltrona, due sedie blu, scaffale coi raccoglitori, erogatore,
    insegna RISORSE UMANE); centro libero per il cast. Avatar `tuColloquio` (giacca blu, sneaker infangate) e
    `selezionatrice` (blazer bordeaux, occhiali). `sneaker` con `sporca: true` = fango sui bordi e sulla punta.
    Per il dettaglio sulla scarpa mettila lontana dal cast (es. `[-9, 0, 3.5]`), se no la camera si allontana.
  - `stendino` e `muffa` (2026-12-09, `oggetti3d_umido.js`, reel panni stesi in camera): lo stendino a X coi panni bagnati
    (`fai: vapore | gocciola | asciuga | sventola`; `vapore: true` acceso da subito) e la chiazza di muffa da mettere a filo
    di un muro (`w`, `h`, `gia` 0-1; `fai: cresce | condensa | spore`). Il vapore copre il muro: accendilo solo dove serve.
  - `batteri` (2026-12-08, `oggetti3d_puzza.js`, set `macro`): la soletta della scarpa al microscopio con le gocce di
    sudore e la colonia di batteri (capsule con occhi, bocca e ciglia). `n0` all'inizio (0), `n` alla fine (18),
    `grandi` (1,4), `gocce` (12), `gocceDallAlto: true`; fai moltiplica (`durata`), mangia, puzza, gocce. Rende bene
    con `dallAlto` (la soletta sta in verticale nel 9:16) e `primoPiano` sulle facce dei batteri.
  - `lavagna` (2026-12-08, `oggetti3d_lavagna.js`, regola 18): la scritta che si scrive sulla parola.
    `stile: lavagna` (verde, gesso, cornice di legno e cavalletto) | `bianca` (lavagnetta col pennarello) | `postit` |
    `foglio` (quaderno a righe); `righe: [...]` (2-4 parole l'una), `gia` = righe già scritte, `w`/`h`, `piedi: false`
    per appenderla (allora `dove` y = bordo sotto). Fai: `scrivi` (`riga`, `durata`; suono `matita`) | `cerchia`
    (`riga`, `colore`: un tratto a mano attorno alla riga che poi brilla col bloom).
  - `calzoni` sulla gruccia con le mollette, due vite nello stesso oggetto: `lungo: 0` = culotte di seta a sbuffo con
    la fascia al ginocchio, i bottoncini d'oro e la fibbia; `lungo: 1` = pantaloni lunghi di cotone a righe. Fai:
    allunga | accorcia (le gambe crescono o rientrano e la stoffa cambia con un lampo), gira, sventola; `colore`,
    `righe`, `fondo` (2026-12-04, `preset/blocchi/oggetti3d_rivoluzione.js`).
  - `vestitoCarta`, l'abito di carta anni '60 sulla gruccia di Cintre: trapezio senza maniche, carta goffrata con la
    stampa a bandana (`stampa: 'optical'` per le righe op-art), dentro bianco, giromanica e orlo bordati; `lungo: 1`
    è lungo al polpaccio. Fai: taglia (entrano le forbici, fanno il giro dell'orlo e la striscia cade a terra:
    il vestito diventa corto, ~1,1 s, suono `forbici`), gira, sventola, salta; `colore`.
    `rotolo` di carta igienica goffrata (srotola: rotola in avanti di `dist` lasciando la scia col tratteggio; la
    scia si vede solo se rotola di traverso rispetto alla camera, `ry` ~1,3; salta, gira). `buste` di posta aerea
    col francobollo (`n`, default 28; piovono: cadono svolazzando e fanno il mucchio; invisibili prima, `gia: true`
    per averle già a terra) (2026-12-04, `preset/blocchi/oggetti3d_carta.js`). Suono nuovo `forbici` (CC0).
  - `legno`, la catasta di legno di campeggio: corteccia a fessure, i tagli rossi del durame con anelli e crepe (brucia:
    fiamme, braci, fumo e luce arancione, il legno si annerisce; salta, gira); `drappo`, stoffa nera sulla gruccia di
    Cintre (sbiadisce: dal nero al marroncino slavato, `durata`; tingi: torna nero; sventola, gira; `sbiadito: true`);
    `tinozza` del tintore con doghe, cerchi, bagno nero e vapore (tingi: il bastone tira su la stoffa che gocciola;
    bolle); `martelletto` del giudice (batte: due colpi) (2026-12-04, `preset/blocchi/oggetti3d_nero.js`). Suoni nuovi
    `fuoco` e `martelletto` (CC0).
  - `serbatoio` di benzina: lamiera bianca a corsi con le saldature e la scritta BENZINA col rombo del pericolo, tetto a
    cupola, scala a chiocciola, ringhiera, valvola rossa; ai piedi esce il vapore (vivo dal fotogramma 0). Fai: esplodi
    (lampo, palla di fuoco, onda d'urto, detriti, tetto che vola, poi fiamme e colonna di fumo che resta; `colonna` =
    altezza) | trema; `esploso: true` per le scene dopo. `scatoloni`: pila di pacchi da spedire, quelli in cima aperti
    coi vestiti (crolla: i pacchi cadono e i vestiti volano; `crollato: true`, `vestiti: 0`). `giaccaPelle`: la giacca
    rossa di pelle anni '70 sulla gruccia di Cintre, collo a punta coi revers, 4 bottoni (gira, sventola, salta,
    brilla) (2026-12-05, `preset/blocchi/oggetti3d_deposito.js`). Suono nuovo `esplosione` (CC0). Set `deposito`: zona
    industriale all'alba d'inverno (magazzino di lamiera con le baie di carico, albero di Natale, furgoni, rete,
    serbatoi dietro, lampioni al sodio). L'esplosione non va sulla prima parola: parte sulla seconda o terza (niente
    boom iniziale, 2026-11-23). Nei piani larghi del gancio usa `zona: {y0: 0.13, y1: 0.5}` così la scena sta sopra i
    sottotitoli.
  - `gamba` da vetrina sul piedistallo con la décolleté rossa anni '40 (disegna: la matita traccia la riga dietro la gamba
    dall'alto in basso; vesti: la calza di nylon velata sale dal piede, la riga resta e diventa la cucitura; gira, salta,
    brilla; `riga: true`, `calza: true`; la riga si vede con `ry` ~3,25 cioè di spalle). `vetrina` di grande magazzino
    anni '40 (verde e oro, insegna `testo`, tenda rossa, scatoline col fiocco; rompi: il vetro va in cocci verso
    l'interno; `rotta: true`). `paracadute` militare a spicchi con la cassa (scendi, sventola) (2026-12-05,
    `preset/blocchi/oggetti3d_nylon.js`). Avatar `signora40`, `signora40b`, `signora40c`. Suoni nuovi `vetro_rotto`,
    `folla`, `pugno`, `matita` (CC0). Nella `cameretta` i `dettaglio` finiscono dietro le pareti: per un oggetto
    da guardare da vicino usa `negozio`. Una folla davanti alla vetrina la copre: comparse ai lati, camera `gruppo`
    su `vetrina` con `tieni: [tu]`.
  - `pantaloncini` da basket sulla gruccia di Cintre: raso lucido a rombi, elastico col cordino bianco, fascia laterale
    bianca col filetto, orlo bordato e spacchetto a V; `lungo: 1` larghi al ginocchio, `lungo: 0` cortissimi anni '80;
    `sotto: true` = dentro gli azzurri di North Carolina (fai: allunga | accorcia | svela: il rosso diventa velo e gli
    azzurri si accendono | gira | sventola | salta | trema | brilla; `colore`, `bordo`, `svelato: true`). `pallone` da
    basket con le cuciture vere (`palleggia: true` rimbalza dal fotogramma 0; fai: palleggia | ferma | gira | salta |
    tiro con `verso`) (2026-12-05, `preset/blocchi/oggetti3d_basket.js`). Set `palazzetto`: campo vero dalla lunetta
    (personaggi intorno all'origine), canestro col tabellone di vetro dietro (ferro a y 7,9, z -11), LED che scorrono,
    tribune piene di tifosi che si muovono, stendardi, luce d'arena. Avatar `campione` (23 rosso, pantaloncini lunghi
    larghi), `cestista80`, `cestista80b`, `cestista80c` (pantaloncini cortissimi), `arbitro`, `tuBasket`; nel vestito
    `sotto.lungo` / `sotto.corti` per i pantaloncini e `sopra.numero` per la stampa `numero`. Suoni nuovi `fischietto`,
    `rimbalzo`, `tifo` (CC0).
  - Set `spogliatoio` (2026-12-05, Chuck Taylor; Antonio: "nella prima scena si devono trovare negli spogliatoi"):
    armadietti verdi numerati (due aperti con maglia e asciugamano), panca davanti a z 0 e panca dietro a z -5,5 alte
    giuste per la posa `seduto` (chi si siede va a `dove: [x, 0]`), lavagna con lo schema, asciugamani, cesto dei palloni,
    scatole delle scarpe, lampade accese; `insegna` (di base SPOGLIATOIO). Chi sta in piedi va davanti alla panca (z ≥ 3).
    Tieni i personaggi ad almeno 3,5 unità l'uno dall'altro (seduti sulla panca, con gesti: 4,5): più vicini, braccia e
    corpi si compenetrano. Chi è `seduto` resta seduto anche quando fa un gesto (esulta, indica, facepalm muovono solo
    braccia e testa) e nel finale balla da seduto; per alzarsi si cammina con `da`/`a`.
  - `tiro`, la scena dei jeans tirati: i jeans in aria a gambe aperte, una fune da ogni orlo a un mulo, i muli girati in
    direzioni opposte (`dist` = metà distanza, default 9,5; `ry` per girare la fila; `tirando: true` tira dal fotogramma 0;
    fai: tira | strappa: i jeans si aprono in due con fili e pezzetti di stoffa, le metà volano coi muli | raglia;
    `strappato: true`). È larghissimo: in verticale sta meglio con `dist` ~6, `ry` ~0,55 e `zona: {y0: 0.13, y1: 0.55}`.
    `jeans` a cinque tasche sulla gruccia di Cintre (denim col twill, cuciture arancioni, rivetti e bottone di rame,
    risvolto con la cimosa, la pezza di cuoio dietro coi due cavalli, nessun logo né scritta; fai: retro | fronte | gira |
    sventola | salta | trema | brilla | strappa). `pezza` di cuoio grande col disegno impresso dei due cavalli (gira, salta,
    brilla, trema). `mulo` a blocchi come il cane (da → a; raglia, scalcia, tira). `assegno` del rimborso (`nome`, `cifra`, `luogo` in testa, `numero`; vola con `da`,
    invisibile prima; sventola, brilla, gira) (2026-12-05, `preset/blocchi/oggetti3d_jeans.js`). Set `maui` (paese di
    piantagione alle Hawaii: emporio, canna da zucchero, palme, vulcano) e `sanfrancisco` (l'ufficio con l'insegna della
    città e lo scaffale di jeans). Avatar `gestore` (anni '40, cappello di paglia) e `impiegato`. Suoni nuovi `raglio`,
    `stoffa_strappo` (CC0). Il `liv` di un suono vale solo se il `suono` è scritto nel nodo.
- **Protagonista nel finale** (palestra 2026-12-03): l'oggetto con `"protagonista": true` (se manca, quello inquadrato
  dalla prima camera del gancio) torna da solo nella CTA, sotto il cartello, col cast di lato: il finale richiama il
  fotogramma 0. Prima restavano solo cane, velcro, maglietta e Crocs: sneaker, bomber e piumino sparivano.
- **Camera `zona` e `tieni`** (palestra 2026-12-03): `zona: {y0, y1}` cambia la parte d'immagine in cui deve stare
  tutto (i `dettaglio` e `dallAlto` senza `sopra` usano da soli la metà alta, sopra i sottotitoli); `tieni: [chi…]`
  aggiunge avatar o oggetti che la camera deve tenere interi.
- **Comparse tagliate** (palestra 2026-12-03): il build stampa "avviso inquadratura: X (comparsa) tagliato" anche per
  gli avatar del cast mezzi fuori dal bordo (prima solo soggetto e oggetti). Si sposta la comparsa o si apre la camera.
- **Camera `sopra`** (2026-12-04): nei `dettaglio` alza l'oggetto di quella frazione dell'immagine (es. 0.15), così
  sta sopra i sottotitoli. Nei dettagli tieni `dist` sui 9: la camera si mette da sola alla distanza giusta, ma con
  `dist` troppo corto non riesce ad allontanarsi abbastanza e dà "avviso inquadratura".
- **Vestiti degli avatar**: anche `sopra.tipo: piumino` (canali lucidi e collo alto); ricette tuPiumino,
  amicaPiumino, amicoPiumino, operaio, operaia; tuPunk, amicaPunk, dottore, signora, signora2 (2026-12-02);
  `sopra.tipo: bomber` e ricette tuBomber, pilota, pilota2 (2026-12-03). Un capo può cambiare a metà frase: nell'azione
  del cast `"sopra": {"colore": "#ff6a12", "rovescio": true}` (con `"cambia": 0.3` s dopo la parola, a metà della posa `gira`).
- **`tutaGialla`** (2026-12-08, `oggetti3d_tuta.js`): la tuta intera gialla di Bruce Lee (Game of Death, poi Kill
  Bill) sulla gruccia di Cintre: zip col tiretto, collo a fascetta nero, riga nera sui fianchi, braccia e gambe,
  polsini e caviglie neri. È lunga: `dove` con y ≈ 4,4 perché le gambe non entrino nel pavimento. fai: gira |
  sventola | salta | brilla. Avatar con la stessa tuta: `lottatore`, `controfigura`, `controfigura2`, `sposa`
  (bionda); `regista` col cappellino e gli occhiali da sole. Set `pagoda`: piano di legno della pagoda in un teatro
  di posa (colonne laccate rosse, pareti shoji illuminate, lanterne rosse, pannello con le montagne, rastrelliera
  coi bastoni, cinepresa, faro e sedia da regista); aperto verso +z, pavimento lungo anche per i campi larghi.
- **`chuck`** (2026-12-06, `oggetti3d_chuck.js`): sneaker di tela alta col puntale di gomma (forma delle Chuck Taylor
  All Star, senza logo): tela con la trama, foxing con le righine (`strisce`), 9 occhielli, lacci bianchi, toppa tonda
  alla caviglia, targhetta dietro; `colore`, `paio`; fai gira | salta | calpesta | brilla. Scala 0,4-0,45 accanto agli
  avatar. Scarpe degli avatar `allstar`; `cast[].scarpe` cambia le scarpe della ricetta per il reel.
- **Grafiche a schermo** (2026-12-06, `grafiche: [{tipo, parola, ...}]`, `preset/blocchi/grafiche3d.js`): `numero`
  (`da`, `a`, `prima`, `unita`, `testo` all'arrivo, `etichetta`, `durata`), `parola` (`testo`, `colore`, `ruota`),
  `barra` (`voci: [{testo, valore, etichetta}]`); comuni `fino`, `y`. Suoni da soli: `pozione` (sorsi + campanellini che salgono, nostro, `sfx/pozione.py`; Antonio 2026-12-07: la salita "dà fastidio") per numero e barra, ding all'arrivo del numero, timbro per parola.
- **Primo piano e mezzo busto si avvicinano da soli** (2026-12-06): testa (o testa e torso) riempiono la zona;
  il primo piano sta sopra i sottotitoli. `riempi: false` torna a `dist`.
- **Camera** (`camere: [{parola, tipo, chi, dist, angolo, alto}]`): primoPiano, mezzoBusto, figura, gruppo, quinta,
  campoLargo, dalBasso, orbita, carrello, dettaglio, dallAlto (2026-12-03: a piombo dall'alto su `chi`, `dist` = quota). `chi` può essere un avatar o l'`id` di un oggetto.
- **Ambienti**: citta, aula, cameretta, negozio, parco, tg, montagna, laboratorio, macro, nave, fabbrica (paesino
  di montagna innevato con la fabbrica, 2026-12-01), pista (pista da sci con slalom, skilift e baita, 2026-12-02), bosco (pini fitti con una radura e un ventaglio
  aperto verso la camera) e base (base aerea: piazzale, pista, hangar, torre), 2026-12-03; parigi (piazza del
  Settecento: selciato, palazzi di pietra con la mansarda d'ardesia, persiane, balconcini, tricolori che sventolano,
  lampioni a lanterna, carretto e barili; pomeriggio dorato), 2026-12-04. Prato vero (fili e ciuffi d'erba) in citta,
  parco e montagna dal 2026-12-03.
- **Avatar del Settecento** (2026-12-04): `nobile` (parrucca bianca coi boccoli e il codino, marsina azzurra con le
  falde e il jabot, culotte con le calze, scarpe con la fibbia e il tacco rosso), `nobileLungo` (lo stesso coi
  pantaloni lunghi), `sanculotto`, `sanculotto2`, `sanculotta` (berretto frigio rosso con la coccarda, carmagnola,
  pantaloni a righe, zoccoli). Pezzi: capelli `parrucca`, cappello `frigio`, sopra `marsina`/`carmagnola`, sotto
  `culotte` (`calze`) e `righe`, scarpe `fibbia` e `zoccoli`.
- **Anni '60** (2026-12-04): set `ufficio` (ufficio di una ditta di carta: parquet, parete acqua, boiserie, insegna
  "CARTA SOFFICE", finestra con le tende arancioni, orologio, scrivania con telefono a disco, macchina da scrivere e
  lampada, scaffale di rotoli); avatar `tuCarta` (caschetto nero, lentiggini, t-shirt col cuore, jeans) e
  `dirigente` (giacca grigia, camicia, occhiali). Nell'ufficio la camera `mezzoBusto` sul dirigente con `angolo`
  negativo finisce contro la parete: tienila positiva.

- **Seicento inglese** (2026-12-04): set `londra` (la piazza di `parigi` con le bandiere di San Giorgio); avatar
  `tuNero` (felpa nera), `pirata` (tricorno, benda, giacca rossa), `tintore`, `re` (corona, mantello cremisi). Pezzi:
  cappelli `tricorno` e `corona`, accessorio `benda`. Una comparsa con le braccia alzate (esulta) esce dal bordo nei
  `dettaglio`: meglio `indica`, o tienila con `tieni`.

**Se la storia nomina una cosa che non esiste, la si costruisce** in `preset/blocchi/oggetti3d.js`, con la skill
`illustrazione-2d`: forma prima, luce da una parte, colori pieni. Poi la si prova con una striscia di fotogrammi.

**Inquadratura: tutto intero nella zona sicura** (Antonio, 2026-11-30: "vedo tutto troppo zoomato, gli oggetti non
rientrano nell'inquadratura").
- Zona sicura di Instagram: x 12-83 % (a destra ci sono i bottoni), y 13-84 % (sotto c'è la caption). Il centro
  dell'inquadratura è il centro di questa zona.
- Ogni oggetto di scena visto anche in parte sta tutto dentro; il soggetto della camera pure (in `primoPiano` almeno
  la testa intera). `dist` nelle `camere` è un desiderio: la camera si allontana da sola se taglia qualcosa, e un
  `dettaglio` su un oggetto si mette da solo alla distanza in cui l'oggetto riempie la zona con un po' d'aria.
- Sottotitoli 3D al centro (circa 52-60 % dell'altezza), sotto le facce: le facce stanno nel terzo alto.
- Se il build stampa "avviso inquadratura: … tagliato", si sistema la scena (oggetto più piccolo o più vicino al
  centro) prima di consegnare.

**L'oggetto protagonista è dettagliato, non a blocchi** (Antonio, 2026-11-30: "stile i Roblox devono essere solamente
le persone e l'ambientazione, ma se si parla di un oggetto, quell'oggetto deve essere preciso, perfetto").
- A blocchi restano solo avatar e set. L'oggetto di cui parla la storia si modella fedele al vero: superfici curve
  (loft, lathe, estrusioni con bevel, tubi), proporzioni giuste e tutti i dettagli che lo fanno riconoscere al primo
  sguardo (nelle Crocs: buchi veri, bordo arrotolato, cinturino coi rivetti, battistrada, plantare coi nodini).
- Materiale credibile: la gomma opaca non è la plastica lucida, il cotone non è il legno.
- Niente loghi o marchi veri: la forma sì, il logo no.
- Prima del reel si guarda da più lati nel laboratorio `auto_ig/video/laboratorio/oggetti3d.html?tipo=crocs`, con
  una critica onesta: se a colpo d'occhio sembra un giocattolo a mattoncini, si rifà.

## Il presentatore Felpa (Antonio, 2026-12-08)

Mascotte 3D (`preset/blocchi/mascotte3d.js`, modelli felpa | rocchetto | cartellino) disegnata da
`preset/blocchi/presentatore.js` in un riquadro suo in basso a sinistra (x 1-31 %, y 47-70 %), dopo la scena e sotto i
sottotitoli: non compenetra niente e non cambia con gli stacchi. Bocca dall'energia vera della voce
(`labiale.energia_fotogrammi`), gesti in `scena3d.presentatore` ({posa, espr, azioni: [{parola, posa, espr}]}), di base un
gesto per ruolo. Col presentatore la camera centra la scena nella zona x 33-83 % (`ZONA_PRESENTATORE`). Nasce dallo
studio di Paglietta (`scrittura/studi/2026-12-08-paglietta-mascotte.md`); si prova in `laboratorio/mascotte.html` e
`laboratorio/mascotte_prova.html`.

## Controllo prima di consegnare
Si fa una striscia di fotogrammi ogni 0,6-0,8 s, già coi sottotitoli veri e il tempo scritto sopra:
`python -m auto_ig.richieste fotogrammi richieste/<cartella> [--ogni 0.7] [--tempi 0,2.5]` (palestra 2026-12-03;
rifà solo i fotogrammi, senza rifare voce e video, e salva il foglio `out/fotogrammi/provini.jpg`). Gli oggetti e gli
avatar nuovi si fotografano prima nei laboratori con `python -m auto_ig.video.lab avatar|oggetti3d "<query>" out.png`.
Si controlla:
- ogni frase mostra quello che dice;
- nessuna inquadratura è vuota o dentro un oggetto (2026-12-06: "avviso scena vuota", "avviso camera ferma",
  "avviso coperto"; regole in `16-ritmo-e-riempimento.md`);
- gli oggetti sono in campo;
- palline ed effetti si vedono.

Esempio completo: `richieste/2026-11-28-velcro-cane-3d/copione.json`.

## Scritte sui cartelli (Antonio, 2026-12-05)

"I testi a volte vanno out of border e i cartelli sono praticamente vuoti… voglio che abbiano una classe solo loro."
Ogni testo dipinto su un oggetto 3D (riviste, cartellini, cartelli in mano, insegne, timbri, quiz, assegno, ciak,
serbatoio, vetrina) passa da `Scritta` in `preset/blocchi/scritte.js`: va a capo sulle parole, sceglie il corpo più
grande che ci sta, stringe al massimo al 72 % e, come ultima spiaggia, tronca con "…", sempre ritagliato sul riquadro.
Quando stringe o tronca lascia `window.avvisiScritte` e il build stampa "avviso scritta": si accorcia il testo.
`Riempi` (righe finte, barre, figura, bollino) fa sì che nessun cartello sembri vuoto. Un oggetto nuovo con una
scritta usa la classe, mai `c.fillText` a mano. Prova: `laboratorio/oggetti3d.html?tipo=rivista&vista=fronte&def={…}`.
- **`insegna` nella scena3d** (2026-12-07, reel ,99): testo dell'insegna del set (es. negozio: `"insegna": "CATALOGO DONNA"`
  al posto di "SALDI -50%", che svelava il segreto). Vale la prima volta che il set compare.
