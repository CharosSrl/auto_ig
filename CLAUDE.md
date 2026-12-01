# auto_ig: reel di @teamupesportsofficial (branch `teamup`)

Claude prepara le bozze dei contenuti. Antonio li approva e li mette in coda dalla UI: Claude non mette mai in coda.

**Questo branch è TeamUp Esports**, un'app per trovare compagni e team, iscriversi ai tornei e seguire gli esports.
Il pubblico ha 13-25 anni, con molti minorenni. Il motore (voce, sottotitoli, audio, grafica, regole a codice) è in
comune con il branch `main`, che serve Cintre (moda). Le scelte di brand di Cintre **non valgono qui**:
- niente parolacce, brainrot o scalpore forzato;
- la CTA non è fissa ("Segui la pagina e metti like!"), dipende dal formato;
- la voce non è Charon maschile;
- niente gruccia, modella o reel 3D di moda.

Quando si allinea `teamup` con `main` si prende il motore e si lasciano qui marca, palette, logo, coda e media.
Brand, palette, logo e voce: `marca/` (`brand-profile.md`, `voice.md`, `lezioni.md`), logo in `marca/logo.png`.

## Prima di OGNI video (obbligatorio, in quest'ordine)

0. **Leggi tutta la cartella `scrittura/`** partendo da `scrittura/LEGGIMI.md`. Il copione si scrive in
   `richieste/<cartella>/copione.json` (schema: `scrittura/copione.schema.json`), si controlla con
   `python -m auto_ig.copione controlla richieste/<cartella>` e il build si ferma se non rispetta le regole.
   Le soglie stanno in `scrittura/regole.json`. In TeamUp:
   - `scalpore_obbligatorio: false`;
   - `voce_senza_numeri: false`;
   - `cta_obbligatoria: null`;
   - parolacce = errore (`vietate_minori`).
1. Leggi `marca/lezioni.md` (vincono su tutto), `marca/brand-profile.md` e `marca/voice.md`.
2. Carica le skill `linguaggio-giovani` e `regia-reel`. Se il reel ha personaggi o oggetti animati, carica anche
   `animazione-personaggi-2d` e `motion-design`; per ogni disegno nuovo o rifatto carica `illustrazione-2d`.
3. Fai il formato che Antonio ha chiesto: "curiosità" vuol dire curiosità, "quiz" vuol dire quiz. Se una lezione
   suggerisce altro, chiediglielo prima.
4. In ogni gruppo di video alterna i formati: quiz, "N cose", storia con suspense, gancio "Se sei…".
5. Rileggi il copione ad alta voce prima del render.
6. `richieste crea` controlla da solo (`auto_ig/regole.py`):
   - formato;
   - parola forte, facoltativa;
   - suoni accesi;
   - voce del brand (`chirp3-aoede`, oppure `gemini-aoede` con un tono per battuta) a 1.0;
   - voce dal fotogramma 0, senza boom;
   - durata sotto i 25 s.

   Nel resoconto ad Antonio riporta la riga "regole: …" che stampa.
7. Usa solo fatti verificati (sito del gioco o del torneo, Liquipedia, Wikipedia), con la fonte annotata. Foto
   solo da Wikimedia, PD o CC0. Mai screenshot di giochi né loghi di team e tornei.

## Gancio vivo dal fotogramma 0

Il primo fotogramma non è mai fermo: titolo grande e una grafica già in movimento, oppure, nei quiz, domanda e
opzioni A/B/C.
- **Niente barra di avanzamento in alto** (`C.barra` in `preset/cartoon2d.js` è vuota apposta).
- **La voce parla già al fotogramma 0, niente boom iniziale**: `voce.LEAD_IN` = 0,05 s. Il build si ferma se la voce
  arriva dopo 0,15 s o c'è un impatto nei primi 0,5 s.
- Grafiche vive per il gancio: `grafica: {tipo: contatore | radar | scena2d | chat | lente | confronto, ...}`
  (`formati.yaml`, preset `infografica2d.js` e `personaggi2d.js`).
- **Varia sempre** gioco, tipo di gancio e formato rispetto agli ultimi reel: il build avvisa quando si ripetono.
- **Una chat è sempre identica a WhatsApp** (`infografica2d.js` → `chat`), tra amici inventati e senza logo.

## Grafica fatta a codice

Timeline, mappe, contatori, bracket, schermo diviso prima/dopo, schemi causa → effetto si disegnano nella scena.
Per ogni frase chiediti: "si può *mostrare*, invece che scrivere?" (regia-reel §1, §11, §13).
- **Icone**: quelle esports (controller, cuffie, trofeo, tastiera, mouse, squadra, bracket, fulmine, mirino, monitor,
  live, simbolo) sono in `preset/grafica2d.js`. Il catalogo ammesso è `formati.yaml → icone_2d`: le icone di moda di
  Cintre restano nel codice in comune ma non sono nel catalogo.
- **Logo e colori**: `preset/brand.js`.
  - `stemma()` disegna il logo ufficiale (`preset/logo.png`, copia di `marca/logo.png`).
  - Palette: viola `#690aba` / `#900dff`, ciano `#32bbf0`, oro `#eaba02`.
  - Per il codice in comune `BORDEAUX`, `CIPRIA`, `CREMA` e `gruccia` sono alias dei colori e del logo TeamUp.
- Disegni nuovi: skill `illustrazione-2d`, prova nel laboratorio `auto_ig/video/laboratorio/icone.html`.

## Voce e sottotitoli

- Voce del brand Aoede a 1.0 (`chirp3-aoede`, `GOOGLE_TTS_API_KEY` nel `.env`). Con `gemini-aoede` (`GEMINI_API_KEY`)
  ogni battuta si recita nel suo `tono`. La voce definitiva di TeamUp la decide ancora Antonio (TODO Fase 13).
  Senza chiavi, per le prove c'è Piper (`it_IT-paola-medium`), che però non passa `regole.py`.
- Sottotitoli sempre in sync con faster-whisper (`voce.allinea_whisper`). Se il build dice "faster-whisper non
  disponibile", va sistemato prima di consegnare (`pip install -r requirements.txt`).

## Musica e suoni

- `richieste crea` sceglie da solo la base da `auto_ig/musica/catalogo.yaml`: la sintesi `curioso` di
  `auto_ig/musica/sintesi.py`, 10 dB sotto la voce. Un brano della cartella si forza con `audio: {musica: <file>}`.
- Gli effetti sonori sono veri, CC0 (`auto_ig/sfx/`, `scarica.py`), uno per ogni evento a schermo (regia-reel §2).
- Mai canzoni protette nel file e mai suoni presi dai giochi: si suggeriscono ad Antonio da aggiungere dall'app.

## Narratore e 3D (motore in comune, spenti in TeamUp)

- `preset/narratore.js` è la gruccia narratrice di Cintre: si mette **solo se Antonio la chiede** (`narratore: true`).
- La scena `blocchi3d` (avatar a blocchi, `preset/blocchi/`, `regia3d.py`) è nata per i reel 3D di moda. TeamUp usa
  la resa 2D (`formati.py → RESE`): un reel 3D si fa solo se Antonio lo chiede, e allora valgono
  `scrittura/regole/12-regia-frase-per-frase.md` e la zona sicura (x 12-83 %, y 13-84 %).

## Render

- Chrome di sistema se c'è. Altrimenti il Chromium di Playwright (`playwright install chromium`), senza Vulkan: su
  GPU AMD/RADV il canvas usciva pieno di rumore. `AUTO_IG_BACKEND=gpu-vulkan|gpu-gl|cpu` forza un backend.
- Dopo ogni render si guardano i fotogrammi (non solo la copertina) prima di proporre il video.
