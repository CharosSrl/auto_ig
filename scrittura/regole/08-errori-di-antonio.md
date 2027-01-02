# 08 · Errori corretti da Antonio (diario: si aggiunge una riga a ogni nuova correzione)

| Data | Cosa ha detto Antonio | Cosa vuol dire per il copione |
|---|---|---|
| 2026-11-17 | Ray-Ban: "non si capisce niente, troppo veloce" | (superata il 24/11: ora 1.2) Voce a 1.0, frasi intere da 6-14 parole, la risposta dice lettera e perché |
| 2026-11-19 | "italiano stentato, cose sconnesse, gancio forzato" | Storia e non elenco, ragazzo di 20 anni a un amico, rileggere ad alta voce |
| 2026-11-19 | Ha chiesto curiosità ed è arrivato un quiz | Si fa il formato chiesto, mai convertire da soli |
| 2026-11-19 | La parola forte obbligatoria dava sempre "guerra" | Parola forte solo se è il cuore vero della storia |
| 2026-11-20 | "le cose con i liquidi sono scontate… variegare il più possibile" | Tema, gancio e formato diversi dagli ultimi reel |
| 2026-11-20 | Jeans/acqua "è andato bene" | Gancio vivo dal fotogramma 0, numerone che sale |
| 2026-11-21 | "i numeri sono incredibili; le storie devono essere proprio, ma proprio strane" | Se non fa dire "ma dai!", non va |
| 2026-11-21 | Studio @viewcci: la gente se ne va appena ha la risposta | Rehook a metà, risposta per ultima, CTA ≤ 7 parole |
| 2026-11-21 | "se ci sta una chat rendila quanto più uguale a whatsapp" | Nei messaggi della chat: frasi da chat vera, corte, minuscole ok, una emoji |
| 2026-11-21 | "focus assoluto sullo scripting con dei file json" | Copione in `copione.json`, controllato prima del render |
| 2026-11-22 | "la call to action nuova sarà di seguire la pagina e mettere like", in tutti i video | `cta` sempre "Segui la pagina e metti like!" (il build blocca le altre) |
| 2026-11-23 | "l'hook è ancora debole, la voce deve star quasi già parlando… evita quel boom iniziale, perché non funziona" | Voce da 0,05 s, niente boom/impatto all'inizio (il build blocca); le prime parole del gancio sono già il colpo, mai un anno per primo |
| 2026-11-24 | "migliorare l'hook in modo clamoroso. Voce più veloce, linguaggio per persone brainrottate, vanno bene anche tante parolacce. Temi divisivi… senza scalpore la gente non si ferma" | Voce a 1.2 (il build blocca le altre), slang ammesso, parolacce piene nella voce e censurate a schermo, campo `scalpore` obbligatorio e gancio con una scossa (10-scalpore). Restano vietati bestemmie, insulti a gruppi o al corpo, fatti inventati |
| 2026-11-24 | "deve essere proprio per un pubblico brainrottato, facilissimo… quando dici le date dici prima, dopo; l'80% un sacco, un botto, un casino… facile anche a un bambino piccolo, te lo devi ricordare sempre" | Nella voce niente date, percentuali, numeri grandi (il build si ferma): prima/dopo, un botto/un casino; parole da bambino; il numero vero solo a schermo (10-scalpore) |
| 2026-11-25 | "cambiare la voce… una voce maschile, anche più calma, che deve scandire bene ogni parola… molto fluido" | Voce maschile Chirp 3 HD, più calma (scelta di Antonio sui campioni) |
| 2026-11-25 | "curiosità che attaccano in prima persona l'utente… cosa cazzo succede se metti la stessa scarpa ogni giorno… guarda @previsionidelcazzo" | Gancio in seconda persona su un'abitudine coi vestiti, tono calmo e impassibile, conseguenza per ultima (11-attacco-a-te); il build avvisa se manca il "tu" |
| 2026-11-25 | Reel 3D: "metti la voce a 1x… sembra veramente troppo meccanico e per niente naturale e non mette enfasi. Rimuovi il testo sopra, il dialogo sotto va più che bene" | Voce a 1.0 (il build blocca le altre), tutto il copione in una sola sintesi; copione scritto "parlato" con puntini, domande e risposte secche (03-lingua); nei reel 3D niente titolo in alto, solo sottotitoli |
| 2026-11-28 | Sul reel del vestito con 4 toni (Gemini-TTS): "è molto meglio", "va bene che gemini-charon sia la voce predefinita" | Voce fissa `gemini-charon`, un `tono` per battuta: curiosa (domande, rehook), normale (racconto, risposta), arrabbiata (rimproveri, indignazione), triste (imbarazzo). Chirp Charon resta di riserva; `copione controlla` avvisa se manca il tono (03-lingua) |
| 2026-11-28 | "dettaglialo al massimo, ogni frase deve avere una animazione ad-hoc"; sul reel del velcro: "fallo diventare il nuovo standard" | Nel 3D ogni battuta ha azioni, oggetti e stacchi che partono su una parola detta (`"parola"` nella scena3d, tempi veri da whisper) con il loro suono; `copione controlla` si ferma se una battuta 3D non ne ha (12-regia-frase-per-frase) |
| 2026-11-29 | Sul quiz 3D della maglietta (scelto da Claude per "variare"): "hai rimesso questi quiz che non c'entrano proprio niente… frasi sconnesse, il VIP che la mette in un film" | Se chiede "un video 3D" si fa la **storia 3D** come il velcro, non un quiz: l'avviso di varietà si dice ad Antonio, non giustifica un cambio di formato. Ogni battuta nasce dalla precedente; un personaggio che entra solo nell'ultima frase ("un attore… in un film") è un pezzo sconnesso: o regge la storia o si toglie |
| 2026-11-30 | Sul reel delle Crocs 3D: "quando parli di un oggetto… non farlo veramente stile i Roblox, ma farlo dettagliato. Stile i Roblox devono essere solamente le persone e l'ambientazione, ma se si parla di un oggetto, quell'oggetto deve essere preciso, perfetto" | A blocchi restano **solo avatar e set**. L'oggetto di cui parla la storia (le Crocs, la scarpa col velcro, la maglietta…) si modella **fedele al vero**: sagoma giusta, proporzioni, dettagli riconoscibili (buchi, cinturino, rivetti, battistrada), materiale giusto. Mai cubi arrotondati messi insieme. Si prova nel laboratorio `oggetti3d.html` prima del reel (12-regia-frase-per-frase) |
| 2026-11-30 | Sul reel delle Crocs 3D: "vedo tutto troppo zoomato, gli oggetti non rientrano nell'inquadratura. Almeno tutti gli oggetti devono rientrare"; reference: reel sulla safe zone di Instagram | Tutto quello che conta sta nella **zona sicura** (x 12-83 %, y 13-84 %): oggetti e soggetto sempre interi, teste mai tagliate. La camera 3D si allontana da sola (`camera.js` → `adatta`), il `dettaglio` inquadra l'oggetto intero; sottotitoli 3D al centro, sotto le facce. Il build avvisa "avviso inquadratura" (12-regia-frase-per-frase) |
| 2026-12-01 | "ELEVEN_LABS_API_KEY… con lui dovrai creare tutti i text to speech… c'è anche l'emotività nel discorso, arrabbiato, frustrato, triste, curioso" | Voce di default ElevenLabs v3 (`regole.VOCE`, `elevenlabs-<voce>`), tono come tag audio; nuovo tono `frustrata`. Gemini e Chirp restano riserve |
| 2026-12-01 | Sui 6 campioni ElevenLabs: "brian penso che sia la voce in assoluto che fitti di più" | Voce fissa `elevenlabs-brian` (`regole.VOCE`) |
| 2026-12-03 | Dopo lo studio dei virali italiani, sulla domanda A/B prima della CTA: "Sì, poi la CTA fissa" | La `risposta` finisce con una domanda a scelta corta ("Tu lo usi? Sì o no?"), poi "Segui la pagina e metti like!" (06-cta-e-caption; `copione controlla` avvisa se manca) |
| 2026-12-03 | Sul reel dei sanculotti (voce con accento inglese su "I ricchi?", "I poveri?") e in generale: "ultimamente stai generando video in cui è domanda-risposta, domanda e risposta, c'è domande di due parole, tipo I ricchi? è questo?… studia tanto" lo storytelling dei video che vanno su TikTok | Basta copioni a botta e risposta: niente domande di 2-3 parole ("I ricchi?"), le domande solo dove servono (gancio, rehook, chiusura a scelta). La storia scorre con frasi legate da "ma / e così / allora", come un racconto. Regole nuove dallo studio `studi/2026-12-03-storytelling-virali.md` (13-storytelling) |
| 2026-12-03 | "i miei video fanno 1000-2000 views… serve un hook veramente ground breaking, che non ti riassume tutto all'inizio ma fa rimanere incollato l'utente per la curiosità… concentrati sia su quello che VIENE DETTO e COME viene detto. Deve mettere ansia, curiosità" (short, reel e TikTok) | Il gancio non riassume più la storia: apre sulla scena nel momento peggiore, mostra l'effetto e tace il perché; il `segreto` del copione si dice solo nella risposta (il build si ferma se esce prima). Gancio d'un fiato, tono `tesa` o `curiosa`. Studio `studi/2026-12-03-ganci-ansia.md` su 54 short virali (14-gancio-ansia) |
| 2026-12-04 | Sui campioni di voce del gancio: "i 4 audio hanno letteralmente la stessa intensità", poi sulla seconda prova: "panico è incredibile, non so come hai fatto, ha aggiunto un sospiro! le altre sono simili" | Tono `tesa` = `[panicked] [breathing heavily]` con stability 0 (`voce.ELEVEN_STABILITA_TONO`). I tag di emozione su Brian in italiano quasi non si sentono; quelli di suono (fiato) sì. La stima della durata aggiunge 1,5 s per battuta tesa (14-gancio-ansia) |
| 2026-12-04 | Sul reel ASOS/Buncefield: "lo story telling è proprio una merda… tu sei asos? visto sullo schermo? compraci??? brooooo ma che schifo ma chi è asos poi?" | Il nome svelato alla fine deve essere **famoso per un ragazzo italiano** (Nike, Zara, Shein, Converse…): se non lo conosce, il colpo finale vale zero (`segreto.chi_lo_conosce` obbligatorio). Il "tu" è sempre una persona nella scena (cliente, commesso, ragazzo), **mai l'azienda** ("tu sei ASOS": il build si ferma). La rivelazione si dice intera e chiara ("Quel sito era…"), non a frammenti ("visto sullo schermo"), e la domanda finale si capisce da sola (14-gancio-ansia, regola 8) |
| 2026-12-04 | "d'ora in poi usa questa configurazione per elevenlabs, sempre e solo questa": voce Corrado Noventa, eleven_v3, it, stability 0, similarity 0,8, style 0,6, speaker boost, velocità normale, mp3 44,1 kHz 128 kbps; "[angry] per il gancio, [annoyed] e [sarcastic] per il corpo, [excited] per la chiusura" | `regole.VOCE` = `elevenlabs-corrado`, impostazioni fisse in `voce.ELEVEN_IMPOSTAZIONI`; toni solo arrabbiata/infastidita/sarcastica/felice, `copione controlla` si ferma se sono fuori posto (03-lingua) |
| 2026-12-04 | Sulla riscrittura del reel nylon ("Per anni quella roba era sparita, e chi non l'aveva si disegnava una riga dietro le gambe per fingere"): "fuori contesto. Scritto male, pensato peggio… una riga dietro, che esce così dal nulla. Per fingere, magari per fingere di averle… è proprio sbagliato l'italiano, come viene costruita una frase" | Ogni frase si capisce da sola, letta senza video: niente "quella roba", niente verbi lasciati a metà ("fingere" cosa?), niente dettagli che hanno senso solo dopo il segreto (la riga = cucitura delle calze). Il segreto si tace nascondendo il perché, non rendendo vaga la scena: se un dettaglio si capisce solo sapendo il segreto, va dopo la risposta o si toglie |
| 2026-12-04 | Sul nylon "che serviva per i paracadute": "cosa c'entra… tutto deve essere una storia lineare, non è ammissibile che tu deliberatamente decida di metterci pezzi dentro… non devi inventare pezzi di roba, deve essere molto semplice da capire, niente cose strane" | La storia è una linea sola: ogni frase discende dalla precedente. Niente dettagli laterali (il nylon dei paracadute, la riga sulle gambe) anche se veri: se non servono a capire il filo, fuori. Gancio, rehook e finale sono l'unica parte costruita; il resto si racconta in ordine, semplice |

## 2026-12-05: test del doppio senso nel gancio
Antonio: "l'unico commento, quindi interazione, l'ho fatto con il video di Michael Jordan che nell'intro conteneva un
doppio senso anche se non era voluto… all'inizio metti un bel doppio senso ma proprio dalla primissima frase… e lì ci
puoi mettere pure le parolacce". Primo test: reel Converse/Chuck Taylor ("Cazzo, un venditore glielo infilava a tutti
negli spogliatoi, e lo ringraziavano."). Regola del test: malizioso solo nelle parole e vero alla lettera (la battuta
dopo lo scioglie), immagini innocenti, mai niente di esplicito e mai minori. Si giudica dai commenti.
Antonio, subito dopo: "ricorda sempre questo tipo di gancio": da test diventa regola fissa per ogni gancio (BIGINO, CLAUDE.md).

## 2026-12-05: frase oscura, scena sbagliata, personaggi uno dentro l'altro (reel Converse)
"In che senso 'ma pare che prendesse solo lo stipendio?' non è comprensibile… nella prima scena si devono trovare negli
spogliatoi no? e poi i personaggi si compenetrano". Poi: "per il futuro ricorda di essere sempre chiaro e non avere paura
di creare nuove scene e nuovi oggetti se proprio ti servono". Lezioni: la frase dice il fatto intero ("per quel nome non
prese un soldo"); il posto che la voce nomina è quello che si vede, e se manca si costruisce (set `spogliatoio`);
personaggi ad almeno 3,5 unità l'uno dall'altro.

**2026-12-05, filtri e compenetrazioni.** Dopo il reel del trapano di @engineeredwithin1 (3D vero con filtro pixel art,
non AI) Antonio ha visto tre filtri sul reel Converse: "2 FUMETTO è bellissimo ma oltre alle collisioni tra le persone,
attento alle collisioni tra oggetti e persone. va bene se si toccano ma niente compenetrazioni… nella terza immagine il
giocatore si compenetra con la panchina". Lezioni: stile fumetto di base; il build controlla le compenetrazioni con
oggetti e set; un gesto da seduto non raddrizza le gambe dentro la panca, e nel finale chi è seduto balla da seduto.

## 2026-12-06: il gancio tiene, poi la gente se ne va (reel Converse)
"L'hook va benissimo e perfetto… il problema è che le persone poi non rimangono… si annoiano. Le grafiche erano tutte
statiche, bruttine. Ci vuole qualcosa di più dinamico, numeroni che crescono… se in una scena ci sono poche cose sullo
schermo, fai vedere qualcos'altro, tipo un primo piano… non stancarti mai, crea sempre cose nuove". Lezioni (regola
16): uno stacco ogni 1,5-3 s, metà degli stacchi stretti, le facce in primo piano, almeno una grafica (numero che
sale, parola che sbatte) sul momento forte, mai uno schermo quasi vuoto, ogni reel con qualcosa di nuovo.

**2026-12-06, il prodotto.** "In questo video si parla di Converse, ma il prodotto deve essere sempre presente, sempre in
massima qualità, con un render perfetto." Nel reel le All Star non si vedevano mai. Lezioni (regola 17): il prodotto in
ogni battuta, in dettaglio nel gancio e nella risposta, modellato fedele (nuovo oggetto `chuck`, scarpe `allstar` per
gli avatar), mai cartellini al posto del prodotto.

**2026-12-06, troppi stacchi.** Sul reel di prova (fino a 4 inquadrature in una frase): "ci sono troppi cambi di
inquadratura rapidissimi, deve essere più chiaro". Lezione: ogni inquadratura almeno 1,5 s, al massimo 3 per frase;
la chiarezza vince sul ritmo (regola 16, "avviso stacco rapido").

**2026-12-07, reel prezzo col 9: via il filtro fumetto.** "Comunque puoi rimuovere il filtro al video (quello che lo
rende più toon con i bordi neri spessi)", poi "sì" per toglierlo per sempre. Lezione: il 3D esce in stile `film`, senza
contorni neri; `fumetto` solo su richiesta. Sulla stessa build: la salita sotto la barra "dà fastidio", al suo posto il
suono `pozione` (nostro, sintetizzato).

## 2026-12-07: basta storie di altri, il protagonista è chi guarda (dopo il reel della tuta di Bruce Lee)
"Dal prossimo script in poi cerca di fare qualcosa che impatta in prima persona la vita della persona, per esempio
cosa cazzo succede se indossi la stessa scarpa tre volte di fila, e poi magari un video scientifico su quello. Cosa
cazzo succede se ti metti la maglia bianca in un giorno di sole, oppure stai sprecando un sacco di soldi comprando
questo abbigliamento… questi sono i temi che devono andare forte, quelli in cui il viewer è coinvolto in prima
persona, perché magari si scocciano di sentire la storia della maglietta gialla di Bruce Lee." Lezioni: nuova
categoria `tu` nel listone (36 idee "cosa succede se…" / "stai sprecando soldi…"), pescata per prima da `reel nuovo`;
gancio in seconda persona sull'abitudine, il segreto è il perché scientifico, il corpo lo mostra in 3D (BIGINO, "Il
tema: tu in prima persona").

## 2026-12-08: via il doppio senso, via la CTA, i commenti dal tema, scene curate come lo short di Einstein
"Per il momento leva il doppio senso all'inizio perché a volte è veramente troppo spinto." E su Telegram: "Il comment
seeking deve venire dall'argomento divisivo del video, non chiedere esplicitamente sì o no o cose del genere. In più
puoi rimuovere la CTA finale." Poi lo short "Quella volta che Einstein silenziò un'intera classe" (2,7 milioni di
views): "racchiude in sé come penso debba essere un video animato… molte sequenze, ma tutte chiare, posti curati al
dettaglio, animazioni, scritte sulla lavagna, reaction… pure se per ogni scena devi inventarti un background nuovo,
cose nuove, lo devi fare." Lezioni: gancio pulito senza malizia; niente CTA e niente "Sì o no?": l'ultima frase è una
morale vera che divide (06-cta-e-caption); ogni battuta 3D è una scena curata con scritta che si scrive, dettaglio
cerchiato, reazioni corali, set pieno di cose vere, loop finale (regola 18).

## 2026-12-08: solo cose che funzionano, non forzare quello che abbiamo
"Voglio che fai solo roba che funziona veramente e no forzare la mano su cose che abbiamo già, la nostra prerogativa
è sempre fare cose che già funzionano." Avevo proposto di rifare la gruccia in 3D come mascotte dopo lo studio di
Paglietta. Regola: da un reel modello si copiano fedelmente i meccanismi che hanno funzionato (posizione, gesti,
struttura, cura), costruendo cose nuove se serve; non si piegano per riusare la gruccia o i preset vecchi. Il personaggio
resta nostro (mai copiare quello di un altro creator) e valgono le regole fisse (sotto 25 s, niente CTA).

## 2026-12-09: il messaggio di fondo è "impara a vestirti" (la pagina porta all'app Cintre)
"In realtà questa è una pagina che deve portare dei clienti in un'app… Cintre… un guardaroba virtuale in cui tu
scansioni i capi d'abbigliamento, e lui ti fa il match e l'abbinamento giusto." "Se prima erano dei video molto
random, su temi a caso, senza nulla e scopo, adesso cercheremo di fare tutti i video in cui la gente deve imparare a
vestirsi… scene inventate in cui qualcuno fa una brutta figura al lavoro perché era vestito male, oppure casi reali…
oppure curiosità su abbinamenti, però il focus deve essere sempre che bisogna imparare a vestirsi." La CTA resta tolta.
Lezione: prima di scegliere il tema ci si chiede "chi guarda esce sapendo che deve imparare a vestirsi?". Se no, si
cambia tema (i panni stesi e la muffa, i batteri nelle scarpe: veri ma fuori scopo).

## 2026-12-09: niente listone, il tema nasce sul momento e diventa una storia
"Il listone delle idee lo puoi eliminare, perché adesso cercheremo di farlo un po' più dinamico… nel senso che ci
improvvisiamo qualche storia sul momento. Magari pensi a un argomento e poi dallo esplodi in una dinamica, in una
storia, qualcosa, sempre storytelling." Lezione: ogni reel parte da un argomento scelto ora (sullo scopo "impara a
vestirti") e diventa una storia con protagonista, posto, svolta e figuraccia o rivincita (13-storytelling); i consigli
stanno dentro la storia, mai in elenco.

## 2026-12-16: la parte 2 "non mi convince"; vignette sì se funzionali, serie più lunga
Sulla prima parte 2 (apriva con "Hai scelto B…", bivio abito blu o nero, 23 s): "non dico che non va bene, ma
sicuramente non mi convince… cerca online come vengono fatti adesso questi video, come iniziano". Dallo studio delle
serie di @paralisisaldormir: nessun riassunto, si apre col voto vinto e una botta nuova nella stessa frase, il bivio
sono due azioni nel momento di tensione, 90-110 s. Poi, sulle card A/B: "non è qualcosa di superfluo ma funzionale,
usiamole le vignette ma solo quando sono funzionali al video"; e sulla durata: "la puoi fare più lunga, così non sei
costretto ad avere discorsi brevi… puoi andare più tranquillo". Lezione: card `scelta` sopra il video ammessa (altre
grafiche solo col campo `funzione`); la serie dura 30-75 s ed è raccontata in seconda persona al presente.

## 2026-12-15: serie a puntate col voto, niente scritte sopra il video, niente mascotte
Dopo lo studio di sei reel che aveva mandato (il più forte: @paralisisaldormir, 3D fatto da Claude, serie a puntate con
due opzioni da votare): "Sì, per me va bene la serie a puntate… tenendo conto di tutto quello che hai visto. Quindi scene
curatissime. Rimuoviamo tutte le cose a schermo, le scritte che escono, rimuoviamo anche il robot, che fa da mascotte.
Per sempre." Lezione: `filone: serie` con il bivio A/B sull'abbinamento alla fine di ogni parte; sopra il video solo i
sottotitoli (`grafiche` vietate, le scritte stanno nella scena: lavagna, post-it, telefono); la Felpa presentatore spenta.

## 2026-12-10: più personale ("Stai ancora sbagliando?") e famosi, alternati per l'A/B test
"Secondo me i video dovrebbero andare molto più sul personale, del tipo Stai ancora sbagliando a fare questo?" Poi,
sull'analisi dei vestiti dei famosi: "anche l'idea dei famosi va bene, non metterla in pausa. Possiamo tipo alternare.
Per fare pure A/B testing di ciò che va meglio." Lezione: due filoni a turno, `errore-tu` (chi guarda preso in
castagna su un errore che fa adesso, gancio a domanda d'accusa ammesso) e `famosi` (outfit vero, solo l'outfit, avatar
senza faccia); il campo `filone` nel copione serve a confrontare i risultati. Il colloquio con le scarpe sporche
(2026-12-10) era una scena inventata in terza persona: va bene, ma il prossimo deve accusare chi guarda.

## 2026-12-18: la parte 2 della cena è un flop, via il Roblox, il gancio deve far dire "riguarda me"
"Il video di ieri è andato malissimo, un hook pessimo, nessuno l'ha visto… non mi piace proprio quasi più lo stile
Roblox. Se puoi magari provare altro… All'inizio deve esserci qualcosa che ti cattura, ti coinvolge, devi dire oddio,
questo riguarda me… cercare pure articoli scientifici, paper." Lezione: il gancio "Ha vinto la B:" parlava solo a chi
aveva visto la parte 1. Checklist del gancio (riguarda te, lo capisce un estraneo, buco piccolo e preciso, fotogramma
0 muto che pone la domanda) e 10 ganci valutati per reel (`studi/2026-12-18-perche-ci-si-ferma.md`). Nuovo stile di
base: 2D illustrato (`scena: storia2d`, `reel nuovo … --resa 2d`), il 3D a blocchi resta solo se Antonio lo chiede.


**2026-12-20: storia lunga di base.** "storia lunga (30-40 s) come formato di base". Dopo la curva di retention del
reel della felpa di cotone (33 s, prima storia lunga): forma "going viral", 76 % a 3 s, piatta al 50 % dal rehook,
37 % alla fine. La storia e la curiosità durano 30-40 s veri (sotto i 45 s), con 6-8 battute; il quiz resta sotto i
25 s. Soglie in `regole.json` (`per_formato`), avviso se la storia è più corta di 34 s stimati.

**2026-12-21: gancio senza parolaccia, per prova.** Dopo la felpa (aperta con "Cazzo,"), il reel del maglione M
regalato alla vigilia apre senza parolaccia ("Regali alla tua ragazza un maglione M, e le arriva alle ginocchia."),
per vedere se i primi 2 s tengono di più con il "tu" subito in testa. Nuovi in storia2d: set `vigilia` (salotto con
"BUON NATALE!" e i regali sotto l'albero), oggetti `pacco`, `etichetta`, `maglioni`, vestito `enorme`.

**2026-12-24: "cena dai suoi" sotto le attese, luci piatte e situazione poco vissuta.** "la scena pure a livello di luci non
era molto curata, e poi quello che interessa agli adolescenti è più una questione mondana di situazioni che si possono
trovare tutti i giorni, di vita comune, vissuta". Il reel del bar invece aveva luce soffusa, paillettes, bollicine, neon
vivo e un tema che ha indignato: una ragazza ha commentato di mollare chi ti porta in un locale senza sedie quando ti
sei vestita bene. Lezione: situazione già capitata a tutti + qualcuno con cui prendersela + luce d'atmosfera viva dal
fotogramma 0. Il gancio "botta + due parole" da solo non basta.

**2026-12-24: la regola di base è outfit sbagliato → outfit giusto.** Sull'idea del chiosco, che chiudeva dando la colpa a
lui: "la protagonista si deve trovare sempre in una situazione in cui inizialmente è vestita male per quel posto e poi ci
sarebbe stato un outfit più adatto a quel posto… poi ci andremo a inserire la call to action per installare l'app".
Lezione: l'indignazione è un condimento, la storia resta l'outfit che non va bene per il posto e quello che andava bene.

**2026-12-31: il primo "Primo appuntamento su Tinder" non è andato bene.** "comincia con 'Sei arrapata su Tinder' e finisci
il video con 'Invialo a qualcuno che farebbe di tutto per un po' di sesso'". Attacco e chiusura li ha dettati lui, solo per
il formato appuntamento: la malizia sta nelle parole, le immagini restano pulite.

**2026-12-31: effetto film solo nella prima scena.** "leva l'effetto film dalle altre scene che non sia la prima. nelle altre va
benissimo tutto quello che ci siamo detti su sfondi dettagliati, effetti di luce e particellari, oggetti in movimento che rendono la
scena viva". Lezione: il primo piano da cinema vale per il gancio; dopo, personaggi dentro un posto vero e vivo.

**2027-01-01: l'app si chiama "l'app Cintre".** "Invece di 'Cintre virtual wardrobe' dici 'L'app Cintre'… pure nei commenti".
Vale per la voce (formato appuntamento) e per il commento da fissare.

**2027-01-02: niente CTA nei vs, per sempre.** "rimuovi per sempre la cta nei video vs". La clip "Video sponsorizzato dall'app
Cintre" dopo il gancio, provata in un solo reel (single contro fidanzati), è tolta: dopo il verdetto si entra subito nella
storia. Restano la chiusura "Invialo a…" e il commento da fissare con l'app.

**2027-01-02: nell'intro dei vs "il finale non te lo aspetterai".** "per le prossime volte nell'intro dici 'il finale non te lo
aspetterai'". Va nel gancio, dopo il verdetto. La promessa va mantenuta: il finale ribalta qualcosa, se no chi resta si sente preso in giro.
Lo stesso giorno: "mettila in tutti i formati". Vale per curiosità, quiz, storia, serie, vs e appuntamento (`copione.FRASE_INTRO`).
