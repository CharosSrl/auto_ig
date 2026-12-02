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
    scratch, vetro, acqua, campanello, gonfia, vento, rullo, risveglio, impatto, salita, ding, whoosh_lungo, jet,
    elicottero (2026-12-03).

  Se `suono` manca, l'azione prende il suo suono naturale (`regia3d.SUONO_FAI`); `"suono": false` la lascia muta.
  Il build avvisa con "avviso suono" se un effetto non si sente, copre la voce o ne pesta un altro: va sistemato.
  Vale la skill `regia-reel` §2.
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

  Camminata da → a, con `parte: {parola}` per scegliere quando parte.
- **Oggetti** (`oggetti: [{tipo, id, dove, entra:{parola, come: pop|cade|vola}, azioni:[{parola, fai}]}]`):
  - `cane` (abbaia, scuoti, siede, triste; cammina con da → a);
  - `palline` (volano e si attaccano a `verso: [avatar o id]`);
  - `pallina`;
  - `microscopio` (`accendi`);
  - `ganci` (`aggancia`, `tira`);
  - `scarpaVelcro` (apri, chiudi);
  - `crocs`, lo zoccolo gigante (salta, gira, suola, acqua: gocce dai buchi e pozza);
  - `rivista`, una copertina inventata senza logo (`titolo`, `timbro`; fai: timbro, trema);
  - `tavolo`, `lampada`;
  - `piumino` sulla gruccia di Cintre, trapuntato vero (gira, gonfia, sventola, indossa con `verso`), `saccoAPelo`
    (srotola, salta), `tenda` a cupola coi pali (monta, trema), `cartellino` del prezzo (`testo`; dondola)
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
- **Camera `sopra`** (2026-12-04): nei `dettaglio` alza l'oggetto di quella frazione dell'immagine (es. 0.15), così
  sta sopra i sottotitoli. Nei dettagli tieni `dist` sui 9: la camera si mette da sola alla distanza giusta, ma con
  `dist` troppo corto non riesce ad allontanarsi abbastanza e dà "avviso inquadratura".
- **Vestiti degli avatar**: anche `sopra.tipo: piumino` (canali lucidi e collo alto); ricette tuPiumino,
  amicaPiumino, amicoPiumino, operaio, operaia; tuPunk, amicaPunk, dottore, signora, signora2 (2026-12-02);
  `sopra.tipo: bomber` e ricette tuBomber, pilota, pilota2 (2026-12-03). Un capo può cambiare a metà frase: nell'azione
  del cast `"sopra": {"colore": "#ff6a12", "rovescio": true}` (con `"cambia": 0.3` s dopo la parola, a metà della posa `gira`).
- **Camera** (`camere: [{parola, tipo, chi, dist, angolo, alto}]`): primoPiano, mezzoBusto, figura, gruppo, quinta,
  campoLargo, dalBasso, orbita, carrello, dettaglio, dallAlto (2026-12-03: a piombo dall'alto su `chi`, `dist` = quota). `chi` può essere un avatar o l'`id` di un oggetto.
- **Ambienti**: citta, aula, cameretta, negozio, parco, tg, montagna, laboratorio, macro, nave, fabbrica (paesino
  di montagna innevato con la fabbrica, 2026-12-01), pista (pista da sci con slalom, skilift e baita, 2026-12-02), bosco (pini fitti con una radura e un ventaglio
  aperto verso la camera) e base (base aerea: piazzale, pista, hangar, torre), 2026-12-03.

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

## Controllo prima di consegnare
Si fa una striscia di fotogrammi ogni 0,6-0,8 s e si controlla:
- ogni frase mostra quello che dice;
- nessuna inquadratura è vuota o dentro un oggetto;
- gli oggetti sono in campo;
- palline ed effetti si vedono.

Esempio completo: `richieste/2026-11-28-velcro-cane-3d/copione.json`.
