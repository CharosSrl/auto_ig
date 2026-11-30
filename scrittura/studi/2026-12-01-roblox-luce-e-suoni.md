# Studio 2026-12-01 · Due reel di riferimento: stile Roblox "cinematografico" e suoni veri

Richiesta di Antonio (Telegram, 30/11): "Miglioramento stile roblox con effetti luce, ombre e dettagli" e "Suoni per
claude"; poi "studiateli approfonditamente… la viralità è il nostro primo obiettivo".

## Metodo
- Ho scaricato i due reel in locale per analizzarli, e li ho cancellati alla fine. Sono contenuti protetti: non va
  copiato niente, si prendono solo le idee.
- **Video**: fotogrammi ogni 0,25 s nei primi 3 s e poi ogni 3 s; stacchi trovati con ffmpeg (`scene > 0.2`);
  fotogrammi a piena risoluzione confrontati col nostro reel del piumino.
- **Audio**: trascrizione con faster-whisper e misure con `auto_ig/musica/studio.py`.
- **Numeri**: like e commenti dal file info di yt-dlp. Le views non sono pubbliche.

---

## Reel 1 · @doom_scroll707, storia animata stile Roblox ("your shadow disappears")

**Numeri**:
- 98 s, 1080×1920;
- **666.887 like e 1.555 commenti**;
- caption: "Would you follow the one you love… if your shadow disappeared the next morning? 💔" con #roblox
  #animation.

### La storia (trascrizione)
"In questo paese, il giorno prima di morire, la tua ombra scompare." Stamattina la nonna scende a colazione senza
ombra: la mamma piange, il papà guarda altrove, il nonno sorride e dice "prendi il cappotto, usciamo".

Il nonno rifà con lei tutta la loro storia:
- il laghetto ghiacciato dove si sono conosciuti ("lei dice che l'ha fatta inciampare apposta per prenderla");
- la panetteria, con la stessa brioche del primo appuntamento, pagata con le monetine come allora;
- la panchina sotto la torre dell'orologio;
- il ballo in cucina con la loro canzone.

La notte lei chiede "starai bene senza di me?" e lui risponde "sarò subito dietro di te, come sempre". Lei muore. La
mattina dopo il nonno scende con il vestito del matrimonio, e sotto i suoi piedi non c'è niente. "Non piangere,
piccolo: lei odia aspettare."

### Perché funziona (scrittura)
1. **Una regola del mondo nelle prime 7 parole.** "In this town / the day before you / die… / your shadow". La regola
   è assurda ma chiarissima, e da quel momento chi guarda **sa cosa cercare**: le ombre. Il fotogramma 0 mostra già
   il paese con gli omini in cammino e la neve che scende.
2. **Un oggetto-segnale che si vede.** L'ombra che manca sotto i piedi è la risposta, ed è visiva. Il finale riprende
   la stessa inquadratura dell'inizio (piedi, niente ombra) e chiude ad anello: il video riparte da capo.
3. **Payoff anticipato e poi rovesciato.** Sai già che la nonna morirà: la suspense non è *se*, ma *cosa fa il nonno*.
   Nell'ultima riga la regola si ritorce su di lui. È un colpo di scena che si poteva capire, perché la regola l'hai
   imparata nel gancio.
4. **Dettagli concreti, uno per inquadratura**: la brioche, le monetine, la radio, il vestito della foto. Ogni frase
   ha il suo oggetto a schermo, che è la nostra regola 12 portata al massimo.
5. **Emozione forte, ma calda.** Non è malinconia piatta: è tenerezza più colpo finale. Lo studio del 22/11 (Berger)
   dice che la tristezza fa condividere meno, ma qui la tenerezza vince. È un'ipotesi per noi, non una regola.
6. **Durata 98 s, eppure 667K like.** Una storia vera con una domanda aperta tiene anche oltre i 25 s. Per noi resta
   la regola dei 25 s dei nostri Insights, ma vale la pena un test.

### Perché funziona (immagine): quello che ci manca
Confronto a piena risoluzione col reel del piumino:

| | Reel 1 | Noi (piumino) |
|---|---|---|
| Luce | sole basso dorato da una finestra, che lascia sul pavimento il disegno della finestra; di notte lampioni caldi contro un cielo blu: **caldo contro freddo** | sole di mezzogiorno, piatto, tutto illuminato uguale |
| Ombre | lunghe e morbide, contatti scuri dove gli oggetti si toccano (occlusione ambientale) | corte, poco contrasto, niente contatti scuri |
| Bagliore | le luci calde "sbavano" (bloom), un po' di foschia | assente |
| Profondità di campo | sfondo e primo piano sfocati nei primi piani (la panchina sfocata davanti al paese) | tutto a fuoco |
| Colore | grading caldo e desaturato, nero sollevato e grana leggera: sembra un film | colori pastello saturi: sembra un prototipo |
| Inquadratura | sempre qualcosa davanti (panchina, lampione, bordo della porta), camera bassa, lente spinta in avanti | camera "pulita", nessun primo piano davanti |
| Set | pieni e vissuti: tappeti, tende, quadri, radio, piatti con le frittelle, coperte trapuntate con le cuciture | strade e prati vuoti, pochi oggetti |
| Materiali | tessuti con cuciture e trame (maglioni, coperte), legno con le venature | plastica liscia a tinta unita |
| Particelle | neve sempre in movimento, vapore dalle tazze | neve ferma (fiocchi immobili nell'aria) |
| Stacchi | 42 in 98 s, **uno ogni 2,3 s** | uno ogni 1,5-3 s: già simile |
| Testo | 2-3 parole alla volta, bianco con bordo nero, in alto (~23 % dell'altezza), senza colore | blocco di due righe, al centro, con la parola accesa |

---

## Reel 2 · @leomarighetti.mov, "effetti sonori di Claude Code"

**Numeri**: 34 s, in italiano, **512 commenti** (i like sono nascosti). Il CTA è "Commenta SUONO e te li mando".

### Cosa dice
"Gli effetti sonori di Claude Code facevano schifo: erano **finti e messi a caso**." Poi gli dà tre strumenti
gratuiti:
1. "Real Sound Effects": **guarda il montaggio, capisce dove serve un suono e lo mette sul fotogramma esatto**.
2. **Openverse**: se il suono giusto non c'è, lo cerca lì gratis e **salva la licenza di ognuno**.
3. "Earshot", "le sue orecchie": **ascolta ogni suono scelto e scarta quelli finti o fuori posto**.

I nomi 1 e 3 sono strumenti suoi (skill o agenti) che dà solo a chi commenta. Openverse invece è pubblico
(openverse.org, motore di ricerca di suoni e immagini con licenza Creative Commons e API gratuita).

### Come è fatto
- **Un suono e un oggetto 3D per ogni frase**: trombetta, cassetta degli attrezzi, scolapasta che "filtra", grammofono.
  La parola chiave è evidenziata in verde e scritta in corsivo.
- Si alternano faccia nel riquadro, grafica a schermo intero e mockup di interfaccia (timeline, ricerca).
- Musica a 129 bpm, molto bassa e piena sui bassi (78 %); i suoni stanno sopra la musica.
- **CTA a parola chiave** ("Commenta SUONO"): 512 commenti su 34 s.

### Cosa vuol dire per noi
**I nostri suoni oggi** (`auto_ig/audio.py`, `auto_ig/sfx/CREDITI.md`):
- 8 campioni CC0: pop, tic, conferma, pop_morbido, whoosh, swish, scatto, tastiera;
- tutto il resto è **sintetizzato a codice**: boom/impatto, riser, strappo, bau, ding.

È esattamente il "finti" del reel. E soprattutto **mancano i suoni di quello che succede davvero in scena**: la zip
del piumino, la neve che scricchiola, il frusciare del sacco a pelo, la cassa che fa "cha-ching" sul cartellino,
il "ka-chunk" del timbro.

**Come mettiamo i suoni oggi**: sulla parola detta (regia 12). È buono, ma li scelgo io tra 8 nomi, senza ascoltarli
nel mix: nessuno controlla se si sentono, se coprono la voce o se stonano.

---

## Proposte, ordinate per impatto sulla viralità

Le prime tre si vedono e si sentono subito in ogni reel. Le altre sono più costose o vanno decise da Antonio.

1. **Luce da film nel 3D.** In `preset/blocchi/ambienti.js` → `luci()` e in `scenes/blocchi3d.html`:
   - **ora del giorno per set**: tramonto dorato in città, interni con il sole da una finestra, notte con le luci
     calde;
   - sole basso con ombre lunghe e morbide;
   - un post-processing leggero nel render (in vendor oggi c'è solo three.js core: gli addon di r170 si aggiungono
     da noi, sono codice MIT, non asset): bloom, vignetta, grana e grading caldo. Si prova prima nel laboratorio.
2. **Libreria di suoni veri, con licenza.**
   - Una cartella `auto_ig/sfx` di 30-50 campioni CC0 presi da Openverse, Kenney, OpenGameArt e Freesound (solo
     CC0), uno per ogni azione che usiamo davvero:
     - zip, neve, stoffa, carta, timbro, cassa, passi, porta;
     - whoosh di varie lunghezze, impatto profondo, riser vero, "ding" di rivelazione, record scratch,
       vetro, acqua.
   - Ogni file ha licenza e link in `CREDITI.md` (come già facciamo), più uno script `scarica_sfx.py` che salva il
     JSON della licenza.
   - I suoni sintetici restano solo come ripiego.
3. **Le "orecchie": controllo dei suoni nel mix** (`auto_ig/audio.py` + build).
   - Dopo il mix, per ogni suono si misura quanto spunta sulla voce e sulla musica in quell'istante. Il build avvisa:
     - "avviso suono: X non si sente" se è troppo basso;
     - "copre la voce" se è troppo forte sopra una parola;
     - "doppione" se ci sono due suoni a meno di 0,15 s.
   - Così ogni suono è sul fotogramma giusto e si sente, come l'"Earshot" del reel.
4. **Suono automatico di scena.** Ogni oggetto e ogni posa ha un suono "naturale" di default (la tenda che si monta
   → fruscio di tela, il cartellino che entra → cha-ching, salta → boing). Il copione lo cambia solo se serve. Oggi
   il suono va scritto a mano in ogni nodo e molte azioni restano mute.
5. **Set vissuti e materiali con trama.**
   - In `ambienti.js`: oggetti di riempimento (tende, quadri, tappeti, piante, tazze col vapore);
   - texture con cuciture e trame sui vestiti degli avatar (`vestiti.js`: maglia, jeans con le impunture);
   - neve e particelle che si muovono davvero (oggi i fiocchi della fabbrica sono fermi).
6. **Camera con qualcosa davanti e profondità di campo** (`preset/blocchi/camera.js`): un elemento sfocato in primo
   piano e lo sfondo sfocato nei primi piani. Va rispettata la zona sicura appena fatta: l'oggetto davanti sta ai
   bordi, mai sopra il soggetto.
7. **Da provare negli Insights (decide Antonio):**
   - **gancio "regola del mondo"**: "In questo paese, se fai X, succede Y". Per noi, un esempio ancora da verificare: le
     leggi che vietavano certi colori a chi non era nobile. La regola dice a chi guarda cosa cercare, e il finale la usa;
   - **una storia lunga e tenera** (45-60 s) come test, contro la nostra regola dei 25 s;
   - **CTA a parola chiave** ("Commenta MONCLER") al posto di "Segui la pagina e metti like!": nel reel 2 porta
     512 commenti. Ma la CTA l'ha fissata Antonio (22/11) e servirebbe qualcosa da mandare in cambio (una guida,
     un PDF). Si propone, non si cambia da soli.

## Cosa NON prendere
- Niente musica, voce o immagini dei due reel: solo idee e misure.
- Non si copia lo stile del creator (titoli in inglese, inquadrature identiche): il nostro mondo resta Cintre, con
  la gruccia e i colori della marca.
