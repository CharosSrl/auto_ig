# 18 · Scene curate come lo short di Einstein (Antonio, 2026-12-08)

"L'ultimo video racchiude in sé come penso debba essere un video animato: ci sono molte sequenze, ma sono tutte
sequenze chiare, posti curati al dettaglio, animazioni, scritte sulla lavagna, reaction e tutto quanto… Ovviamente la
scritta sulla lavagna è solamente un esempio per farti capire ogni scena quanto debba essere curata, curare su tutte le
cose, pure se per ogni scena devi inventarti un background nuovo, cose nuove, lo devi fare."

Studio: `scrittura/studi/2026-12-08-einstein-scene-curate.md`. Vale insieme alla regola 16 (ritmo) e 17 (prodotto).

## Le regole
1. **Ogni battuta, un posto curato.** Un set nuovo o un angolo nuovo dello stesso set, pieno di oggetti veri di
   contorno (orologio, poster, scarpiera, tazza, libri, piante). Se il set giusto non c'è, si costruisce in
   `ambienti.js`: "pure se per ogni scena devi inventarti un background nuovo, lo devi fare".
2. **Una scritta che si scrive sulla parola.** Oggetto `lavagna` (`oggetti3d_lavagna.js`):
   `{tipo:'lavagna', stile:'lavagna'|'bianca'|'postit'|'foglio', righe:[…], gia, w, h, piedi,
   azioni:[{parola, fai:'scrivi', riga} | {parola, fai:'cerchia', riga}]}`. La riga compare lettera per lettera
   mentre la voce la dice, con il suono `matita`. Righe corte (2-4 parole): si leggono da lontano.
3. **Il dettaglio cerchiato.** `fai: cerchia` disegna un tratto attorno alla riga che poi si illumina: è il punto su
   cui sta la storia (il "91"). Ci va sopra una camera `dettaglio` sulla lavagna.
4. **Reazioni corali.** Almeno una volta 2-3 persone diverse in primo piano con un'espressione forte:
   `lacrime` (ride fino alle lacrime, occhi > <), `seria` (smette di ridere), `schifata`, `sorpresa`. Le comparse
   reagiscono a quello che dice la voce, sulla parola.
5. **Camera sempre in movimento** (già nei tipi di camera): mai un'inquadratura ferma, e ogni stacco cambia taglio,
   soggetto o lato (regola 16).
6. **Chiusura senza CTA, che torna all'inizio.** L'ultima battuta è una morale vera che divide (06-cta-e-caption) e
   torna nel set del gancio, così il video riparte in loop.

## Cosa controlla il build (`copione controlla`)
- "scena povera, battuta N": stesso set della battuta prima e nessuna scritta, grafica o reazione in primo piano;
- "scena povera: nessuna scritta che si scrive", "nessun dettaglio cerchiato", "nessuna reazione corale";
- "l'ultima battuta non torna nel posto del gancio".
Sono avvisi da sistemare prima di consegnare, come quelli della regola 16.

## Sottotitoli in basso (Antonio, 2026-12-08)
"Rimetti il testo un po' più basso, ovviamente rispettando le safeguards… così non stanno proprio al centro del video,
così non sei costretto a fare le animazioni sopra il testo, risultando in metà schermo vuoto." I sottotitoli 3D stanno
a ~71-82 % dell'altezza (`voce.MARGINE_CENTRO`), e ogni camera mette la scena nella fascia 13-70 % (`camera.js` →
`ZONA_SCENA`): la scena usa tutto lo spazio sopra le scritte. Le grafiche (`numero`, `parola`) stanno in fondo alla scena,
appena sopra i sottotitoli.
