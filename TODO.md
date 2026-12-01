# TODO — auto_ig

> File di istruzioni per Claude Code. Antonio scrive qui cosa vuole, Claude lo esegue.
> Comando tipico: *"leggi TODO.md ed esegui il prossimo task"*.

---

## 📜 Preambolo (regole sempre valide — leggere prima di ogni task)

**Scopo.** Pagina Instagram di **TeamUp Esports** (@teamupesportsofficial) che pubblica contenuti in automatico.
TeamUp è un'app per trovare compagni e team, partecipare ai tornei e seguire la scena esports.
(Fino al 2026-11-20 il progetto serviva Cintre, app di moda: vedi Fase 13.) Uso personale: tutto deve essere
**funzionale, semplice e intuibile**, non bello. Niente fronzoli.

**Come usare questo file (per Claude)**
1. Leggi tutto il preambolo, poi esegui i task **in ordine**, dal primo `[ ]` non spuntato.
2. A task finito: spunta `[x]` e aggiungi sotto una riga `> nota:` con cosa hai fatto / file toccati.
3. Se un task è bloccato (manca un token, una scelta, un'azione manuale): segnalo con `[!]`,
   scrivi il motivo in `> bloccato:` e passa al successivo solo se indipendente.
4. Se un task è ambiguo, **chiedi** prima di inventare.
5. Le richieste nuove di Antonio stanno in fondo, in **📥 Richieste nuove**: smistale nella fase giusta.
6. Non fare commit/push se il task non lo dice esplicitamente.

**Modalità chat (richieste di contenuti)**
> ⭐ **Regole di Antonio che valgono in OGNI ragionamento:**
> 1. **Solo argomenti esports/gaming veri e adatti ai minori**: niente scommesse, skin gambling, casse premio a
>    pagamento, violenza grafica, tossicità verso giocatori o community (dettagli in `marca/brand-profile.md`).
> 2. **Hook e call to action sono la cosa più importante.** Hook: 5-10 candidati, punteggio, vince solo uno vero,
>    ≤12 parole, a schermo dal fotogramma 0. CTA: una sola, legata al valore del video (curiosità → salva/condividi).
>    Regole in `auto_ig/formati.yaml → hook_e_cta`, skill in `.claude/skills/` (hook-writer, short-form-video-script,
>    caption-writer, viral-hooks), profilo e voce del brand in `marca/`.
> 3. **Le lezioni in `marca/lezioni.md` hanno la precedenza.** Vince il tempo di visione.
>    Domanda e opzioni A/B/C vanno a schermo dal primo fotogramma. Quiz invece di lezione. Argomenti per
>    chi gioca (13-25 anni), sempre adatti ai minori. Durata sotto i 25 s. Dopo ogni gruppo di reel si
>    chiedono gli Insights ad Antonio e si aggiorna il file.
Antonio chiede contenuti direttamente in chat con Claude Code (abbonamento, niente API a pagamento):
"fammi un reel con…", "cerca immagini di…", "crea una scena nuova…". Regole:
- Claude **genera**, Antonio **decide**: nulla va mai in coda come `pending` da parte di Claude,
  solo come **bozza** (`--coda` dei comandi crea sempre `draft`) oppure resta tra i "Video pronti".
- Claude **non pubblica** e **non approva** mai: approvazione e "Pubblica ora" li fa Antonio dalla UI.
- **Ogni richiesta ha la sua cartella** `richieste/<AAAA-MM-GG>-<titolo>/` con `richiesta.yaml`
  (richiesta originale di Antonio, scena, colori, voce, **copione** frase per frase, pubblicazione) e `out/`
  (voce.wav, sottotitoli.ass, tempi.json, video.mp4, video.jpg). **Tutta `richieste/` è solo locale** (.gitignore):
  su GitHub arriva solo il video messo in coda, copiato in `media/` (serve a Instagram per scaricarlo).
- Comandi da usare (sempre con `.venv/bin/python`):
  - **reel con voce** (preferito): `-m auto_ig.richieste nuova "Titolo"` → compilare `richiesta.yaml` →
    `-m auto_ig.richieste crea <cartella>` → controllare i fotogrammi → Antonio lo vede in Video › Richieste.
    `-m auto_ig.richieste coda <cartella> --quando ISO` lo mette in coda come BOZZA.
  - reel senza voce: `-m auto_ig.video <testo|oggetto|particelle> --testo "…" --colore "#hex" --accento "#hex" --durata 8 [--coda DATA_ISO --caption "…"]`
  - immagini: `-m auto_ig.images cerca "…"` poi `scarica "…" N [--coda DATA_ISO --caption "…"]`
  - settimana: `-m auto_ig.planner [--mostra]`
- Dopo ogni render Claude guarda la copertina (o fotogrammi) e corregge difetti evidenti prima di proporla.
- **Prima il formato**: ogni contenuto nuovo sceglie formato e resa da `auto_ig/formati.yaml` e ne segue scaletta e
  ricetta; la call to action finale la aggiunge il sistema.
- **Ritmo alto (2D)**: scena `cartoon2d` (motion graphics) con `sottotitoli: blocco`
  e `audio: {musica: true, sfx: true}` (base ed effetti generati a codice da `auto_ig/audio.py`, sincronizzati con le
  "battute" visive). Regole in `formati.yaml → ritmo_alto`; hook e ritmo dalle skill `.claude/skills/viral-hooks` e
  `.claude/skills/short-form-video` (MIT, solo Markdown).
- **Usa i preset, non ripartire da zero** (`auto_ig/video/preset/`): `brand.js` (colori e simbolo TeamUp),
  `grafica2d.js` (resa 2D: icone esports, card, CTA), `cartoon2d.js` (effetti ad alto ritmo), `foto2d.js` (foto vive
  in cornice), `regia.js`. Scena nuova = file in `auto_ig/video/scenes/` con solo la regia (vedi `cartoon2d.html`),
  anteprima fotogrammi → correzioni → render. Nuovi pezzi riutilizzabili vanno nei preset, non nella scena.
- Antonio vede tutto nella UI (`./avvia.sh`): Video → "Video pronti", Coda → bozze.

**Vincoli tecnici**
- Pubblicazione **solo** tramite API ufficiale Meta: *Instagram API with Instagram Login*
  (`graph.instagram.com`). Vietati bot che simulano login/browser su Instagram (rischio ban).
- Account Instagram **Professional** (Business o Creator). Permessi: `instagram_business_basic`,
  `instagram_business_content_publish`.
- Flusso API: crea container (`POST /{ig-id}/media`) → attendi `status_code=FINISHED` →
  `POST /{ig-id}/media_publish`. Carosello: max 10 elementi con `is_carousel_item=true`.
- I media devono stare su un **URL pubblico** (Meta li scarica). Immagini **JPEG**.
- Limite pubblicazioni: ~100 post/24h rolling (controllare sempre `GET /{ig-id}/content_publishing_limit`).
  Per una pagina sana: **max 1–3 post al giorno**.
- Token long-lived dura **60 giorni**: va rinnovato in automatico (`refresh_access_token`).
- **Segreti mai nel repo**: in `.env` locale (ignorato da git) e in GitHub Secrets.
- Ogni script che pubblica deve avere `--dry-run` (stampa le chiamate senza farle). Testare sempre prima così.

**Media e copyright**
- Immagini solo da fonti con licenza libera via API ufficiali, **solo CC0 / pubblico dominio**:
  **Wikimedia Commons** (principale, senza chiave), **Openverse** (senza chiave, spesso lento),
  **Pixabay** (opzionale, chiave gratuita). Pexels escluso: nuove chiavi sospese.
- Per ogni media salvare in `media/credits.json`: fonte, autore, URL originale, licenza.
- Video: generati **a codice con three.js** (scene 2D/3D in `auto_ig/video/scenes/`), renderizzati headless in mp4.
  Nuove scene: copiare una esistente, usare `start()` di `common.js`, tenere testi lontani dal 25% basso (caption IG).
- Formati: feed 1080×1350 JPEG; Reels 1080×1920, H.264, ≤ 90 s.

**Stack**
- Python 3.10, codice in `auto_ig/`, dipendenze in `requirements.txt`.
- Interfaccia locale in Python con **Flask** (leggera, solo 127.0.0.1, HTML semplice senza framework JS),
  lingua **italiana** per UI e commenti. Dipendenze in `.venv` (`python3 -m venv .venv && .venv/bin/pip install -r requirements.txt`).
- Coda/palinsesto in `schedule/queue.yaml` (leggibile e modificabile a mano).
- Scheduling: **GitHub Actions** (cron) esegue `python -m auto_ig.publish_due`.

---

## Fase 0 — Setup manuale (lo fa Antonio, Claude fornisce istruzioni)
- [x] Convertire l'account Instagram in **Professional** (Impostazioni → Tipo di account → Creator/Business).
      > nota: account Professional già attivo: **@cintre_official**.
- [x] Creare app su developers.facebook.com → tipo *Business* → aggiungere prodotto **Instagram** →
      *API setup with Instagram login* → aggiungere l'account IG come tester.
      > nota: app creata (APP_ID/APP_SECRET in `.env`); usato il percorso Facebook Login con System User.
- [x] Generare il token dell'account (long-lived) e annotare `IG_USER_ID`. Metterli in `.env`.
      > nota: token **Facebook** (`EAA…`, percorso Facebook Login) → host `graph.facebook.com`, scelto in automatico.
      > Verificato: @cintre_official, permesso `instagram_content_publish` presente, quota 0/100 in 24h.
- [x] Rendere il token **permanente**.
      > nota: verificato con `python -m auto_ig.token_tool --info`: token **SYSTEM_USER, non scade mai**.
      > Nessuna conversione necessaria. Se in futuro il token cambia, rilanciare lo script.
- [ ] (Opzionale) Chiave API gratuita Pixabay (pixabay.com/api/docs) → `PIXABAY_API_KEY` in `.env`.
      > nota: Pexels non rilascia più nuove chiavi; non serve, Openverse funziona senza chiave.
- [x] Creare repo GitHub **pubblico**: `CharosSrl/auto_ig` (reso pubblico da Antonio).
      > nota: `MEDIA_BASE_URL=https://raw.githubusercontent.com/CharosSrl/auto_ig/main/media/` (verificato 200).
- [!] Aggiungere i Secrets `IG_ACCESS_TOKEN`, `IG_USER_ID` al repo.
      > bloccato: Claude non ha il permesso di scrivere segreti. Antonio lancia:
      > `for k in IG_ACCESS_TOKEN IG_USER_ID; do grep -m1 "^$k=" .env | cut -d= -f2- | tr -d '\n' | gh secret set "$k" --repo CharosSrl/auto_ig; done`

## Fase 1 — Core
- [x] Struttura progetto, `.gitignore`, `requirements.txt`, `.env.example`.
      > nota: creati `.gitignore` (esclude `.env`, `firebase-debug.log`), `requirements.txt`, `.env.example`, `schedule/queue.yaml`, `media/credits.json`.
- [x] `auto_ig/config.py`: carica `.env`, URL base pubblico dei media.
      > nota: `Config.from_env()` + `media_url()` (nome file → URL pubblico).
- [x] `auto_ig/ig_client.py`: container immagine/reel/carosello, polling stato, publish,
      publishing limit, refresh token, modalità dry-run.
      > nota: `IGClient` con `post_image/post_reel/post_carousel`, `publishing_limit`, `refresh_token`.
- [x] `auto_ig/queue.py`: modello Post, lettura/scrittura `schedule/queue.yaml`, validazione, post scaduti.
      > nota: `Post.validate()` controlla tipo, data ISO, n° media, caption ≤2200, ≤30 hashtag.
- [x] `auto_ig/publish_due.py`: pubblica i post scaduti e aggiorna lo stato (`--dry-run`).
      > nota: 1 post per esecuzione di default (`--max`), si ferma a 25 post/24h.
- [x] Test unitari (`tests/`) con risposte API simulate.
      > nota: `python3 -m unittest discover -s tests -t .` → 7 test OK.

## Fase 2 — Fonti immagini libere
- [x] Fonti in `auto_ig/sources/`: `wikimedia.py`, `openverse.py`, `pixabay.py` → `ImageResult` uniforme.
      > nota: Openverse oggi lento/504 (max 20 risultati anonimi): aggiunto Wikimedia Commons come fonte principale.
      > `search(..., source="auto")` usa Wikimedia + Openverse (se risponde) + Pixabay (se c'è la chiave).
- [x] Download + conversione JPEG 1080×1350 (crop centrato) in `media/`.
      > nota: `auto_ig/images.py`; provato dal vivo con Wikimedia, ritaglio verificato a occhio.
- [x] Scrittura automatica di `media/credits.json`; crediti aggiungibili in coda alla caption.
      > nota: CLI `python -m auto_ig.images cerca "..."` / `scarica "..." N [--coda DATA --caption ...]`. 11 test OK.

## Fase 3 — Interfaccia locale (Flask)
- [x] Tab **Cerca immagini**: query, anteprime con licenza, bottone "Aggiungi alla coda".
      > nota: avvio `.venv/bin/python -m auto_ig.ui` → http://127.0.0.1:5000. File: `auto_ig/ui.py`, `auto_ig/templates/`.
- [x] Tab **Coda**: tabella post (data, tipo, caption, stato), modifica, elimina, anteprima.
      > nota: elimina richiede la spunta "confermo" e rimuove anche il file media se non usato altrove.
- [x] Tab **Video**: scegli scena three.js, parametri, render, anteprima.
      > nota: render in background con avanzamento; anteprima dal vivo della scena; video pronti → "Aggiungi alla coda" come Reel.
- [x] Bottoni "Prova (dry-run)" e "Pubblica ora" (spunta "confermo" obbligatoria; bloccato se `MEDIA_BASE_URL`
      non è configurato o il file non è raggiungibile online). Quota 24h su richiesta.
      > nota: logica condivisa con la CLI tramite `publish_due.publish_one`. 15 test OK + prova dal vivo.
- [x] Bottone "Sincronizza" → fatto in Fase 5.

## Fase 4 — Video three.js
- [x] Template scena in `auto_ig/video/scenes/*.html` + `common.js` (renderer 1080×1920, `renderFrame(t)` deterministico).
      > nota: three.js r170 copiato in `auto_ig/video/vendor/` (niente CDN: funziona offline e non cambia da solo).
- [x] Render headless con Playwright (Chrome di sistema): frame per frame → JPEG in pipe → ffmpeg → mp4 1080×1920.
      > nota: H.264 yuv420p 30 fps + AAC muto + faststart, copertina JPEG automatica (`extra.cover`).
      > ~20 s di render per 4 s di video. CLI: `python -m auto_ig.video <scena> --testo ... [--coda DATA --caption ...]`.
- [x] 3 scene: `testo`, `oggetto`, `particelle`. Testo che si adatta da solo alla larghezza, fuori dalla zona caption.
      > nota: verificate a occhio le copertine; 21 test OK.

## Fase 5 — GitHub Actions
- [x] `.github/workflows/publish.yml`: cron ogni 30 min + `workflow_dispatch`; esegue `publish_due`,
      committa `queue.yaml` aggiornato.
      > nota: avvio manuale = dry-run di default. Prima esecuzione su GitHub: successo (run 43103606176).
- [x] ~~Workflow mensile di refresh token~~ non serve.
      > nota: il token è System User e non scade. Se il token smette di funzionare, il workflow fallisce e GitHub manda una mail.
- [x] Prima esecuzione manuale in dry-run.
- [x] Primo post **reale**: pubblicato da Antonio dalla UI l'11/11/2026 → https://www.instagram.com/p/Dfnd41tF9J1/
- [x] Bottone "Sincronizza" nella UI + CLI `python -m auto_ig.sync` (pull --rebase, commit di schedule/ e media/, push).

## Fase 6 — Palinsesto
- [x] Definire con Antonio: tema pagina, frequenza, orari, tipi di contenuto.
      > nota: tema **moda/abbigliamento**; **1 post al giorno alle 18:00**; **alternanza immagine / reel**;
      > i post nascono come **bozze da approvare** (status `draft`, mai pubblicate da sole).
- [x] `schedule/plan.yaml`: orario, giorni, alternanza, hashtag, ricerche immagini, frasi caption,
      scene/colori/testi dei reel. Modificabile a mano.
      > nota: `auto_ig/planner.py` (CLI `python -m auto_ig.planner [--mostra]`) riempie i prossimi 7 giorni liberi;
      > rotazione stabile per data; immagini mai ripetute (`schedule/usati.txt`). 26 test OK.
- [x] UI Coda: "Genera bozze", "✓ Approva" / "Approva tutte", stato *bozza*.
      > nota: flusso settimanale → Genera bozze → controlla/modifica/elimina → Approva → Sincronizza.

---

## Fase 7 — Voice-over e richieste strutturate
- [x] Cartelle dedicate per richiesta: `auto_ig/richieste.py` (CLI `nuova` / `crea` / `coda` / `lista`).
- [x] Voce TTS **locale** con Piper (`auto_ig/voce.py`), voce italiana femminile `it_IT-paola-medium`
      (dataset CC0) in `.voci/` (non committata; scaricare da huggingface.co/rhasspy/piper-voices).
      > nota: una frase alla volta → durata reale; tempi delle parole stimati dalla lunghezza.
- [x] Testo sincronizzato: sottotitoli ASS con **parola evidenziata** (colore accento), sopra la zona caption IG;
      la scena three.js continua sotto. Scene `testo`/`oggetto` si spostano in alto con `voce=1`.
- [x] Voce **Qwen3-TTS 0.6B** (Apache 2.0, scelta da Antonio il 2026-11-14 dopo confronto con Piper, Pocket TTS,
      Chatterbox): `voce.modello: qwen3-vivian` (speaker dopo il trattino). Solo CPU ~10x il tempo reale;
      frasi in cache in `.voci/cache/`, seme fisso per frase. Velocità con ffmpeg atempo. Piper resta disponibile.
- [x] Video: audio voce AAC 48 kHz, durata esatta (`-t`), bitrate max 6 Mbit/s, copertina con testo.
      > nota: bug trovato e corretto: con `-filter_complex` `-shortest` non ferma `apad` → audio infinito.
- [x] UI › Video › **Richieste**: player, copione, "Metti in coda", "Scarta". 33 test OK.
- [x] Esempio reale: `richieste/2026-11-12-esempio-voice-over/` (scena testo, 4 frasi, 8,7 s).

## Fase 8 — Reel narrativi
- [x] Tono per frase nel copione: `{testo: "...", tono: arrabbiata|felice}` → voce più veloce/variabile,
      parola evidenziata rossa e frase che "trema" (arrabbiata), accento (felice).
- [x] Parole TUTTE MAIUSCOLE lette normalmente (Piper le compitava: "MAI" = "emme a i"); a schermo restano maiuscole.
      `voce.pronuncia` in richiesta.yaml per cambiare la pronuncia solo nell'audio (es. `{Cintre: "Sèntr"}`).
- [x] Personaggio 3D riutilizzabile `auto_ig/video/scenes/personaggio.js` (umore, outfit, pose:
      pestaPiedi, maniNeiCapelli, digita, telefono, gioia, cammina, fermo).
- [x] Scena a 8 atti `cintre_storia` sincronizzata con le frasi (`atti` = inizio frasi passato da `richieste.build`).
- [x] Richiesta `richieste/2026-11-12-non-so-cosa-mettermi/`: video generato (18 s), **da valutare da Antonio**.
- [x] ~~Antonio: decidere la pronuncia di "Cintre" (ora all'italiana /tʃintre/).~~ superato: progetto convertito a TeamUp Esports (Fase 13).

## Fase 9 — Preset e qualità alta
- [x] **Modella Cintre** (`preset/modella.js`): bambola fashion castana, capelli lunghi mossi (ciocche animate),
      occhi con iride/ciglia/palpebre (battito), 4 umori (neutra, felice, arrabbiata, sorpresa), outfit
      gonna/abito/pantaloni, pose: fermo, posa, pestaPiedi, maniNeiCapelli, digita, telefono, gioia, cammina.
      Foglio modella per controllarla: scena `foglio_modella` (`umore`, `posa`, `tipo`, `zoom=1|2`).
- [x] Preset `brand.js` (colori, logo gruccia, OUTFITS), `oggetti.js` (telefono app Cintre, monitor ricerca, card,
      contatore), `ambienti.js` (camera da letto, scrivania, studio, parete outfit, passerella, cartello finale,
      studio fotografico), `regia.js` (atti, dissolvenze, inquadrature), `qualita.js` (ACES, ombre, luci 3 punti).
- [x] Qualità `alta` (predefinita): supersampling 2× + lanczos, CRF 18. `bozza` per prove veloci.
      In `richiesta.yaml`: `qualita: alta|bozza`; UI e CLI `--qualita`.
- [x] Render su **GPU Intel (Vulkan)** con ripiego automatico su CPU: 18 s di reel in alta ≈ 2 min
      (prima: 3,5 min in qualità base su CPU).
- [x] `cintre_storia` riscritta con i preset (solo regia) e rigenerata in alta qualità.

## Fase 10 — Guardaroba (capi riutilizzabili)
- [x] Preset `preset/guardaroba.js`: capi 3D toon con contorno e tessuti procedurali (maglia a coste, denim,
      lana, jersey, popeline), costruiti sullo scheletro della modella → seguono tutte le pose.
  - **Sopra**: tshirt, camicia, maglione, dolcevita, cropTop, blazer (con top interno), cappotto.
  - **Sotto**: jeans, pantaloni (con piega), palazzo, shorts, minigonna, gonnaPieghe.
  - **Scarpe**: decollete, sneakers, stivali, mocassini (le scarpe basse abbassano la modella).
  - Gonne e cappotto seguono le gambe quando cammina (deformazione continua).
- [x] Modella: `lei.indossa({ sopra: 'camicia', sotto: 'jeans', scarpe: 'sneakers', colori: { sopra: '#fff' } })`;
      `setOutfit` compatibile (un outfit con `capi` passa da `indossa`). `brand.js`: 12 OUTFITS con capi; figurini aggiornati.
- [x] Capi da soli: `capoSingolo(THREE, 'maglione', { colori })` su gruccia Cintre; in `ambienti.js`
      `stender(THREE, x, [{capo, colori}])` e `vetrinaCapo(THREE, x, {capo})` (pedana girevole).
- [x] Scena di controllo `guardaroba`: `vista=modella|sfilata|stender|vetrina`, `sopra/sotto/scarpe`,
      `csopra/csotto/cscarpe/cinterno` (hex senza #), `zona=intera|busto|gambe|piedi`, `capi=a,b,c` + `c=hex,hex`.
- [x] ~~Prossimi: accessori (borsa, occhiali, cappello, cintura) e fantasie (righe, quadri, pois).~~ superato: progetto convertito a TeamUp Esports (Fase 13).
- [x] Nuovi preset (reel "armadio infinito"): `ambienti.js` → `armadio` (ante che si aprono + luce), `corridoioArmadio`
      (capi infiniti nella nebbia, `.volo`), `ristorante` (tavolo apparecchiato, candele, vetrata città, `posti`);
      `oggetti.js` → `calice`, `scintille` (`.burst`), app con `ricerca`/`outfits`/`evidenzia`; modella: posa
      `seduta(t, brindisi)`; `brand.js` → `OUTFIT_CASA`, `OUTFIT_CENA_LAVORO`. Scena `armadio_infinito`.

## Fase 11 — Sicurezza pubblicazione dal PC
- [x] "Pubblica ora" controlla prima che PC e GitHub siano allineati (`sync.allineamento`): PC non indietro,
      nessuna modifica a coda/media non inviata, post presente su GitHub e non già pubblicato. Altrimenti blocca.
- [x] Dopo una pubblicazione riuscita sincronizza subito, così GitHub Actions non lo ripubblica
      (causa del doppione del 2026-11-12). Se il push fallisce: avviso rosso "Premi Sincronizza ORA".

## Fase 12 — Formati dei contenuti (formato → resa → scena)
- [x] Catalogo `auto_ig/formati.yaml` (+ `formati.py`): formati **storia**, **quiz**, **curiosita**, ognuno con scopo,
      durata, scaletta (ruolo di ogni frase), CTA predefinita, hashtag e due **rese** — `3d` (modella Cintre e preset)
      e `2d` (grafica a schede) — con la **ricetta** da seguire per generare scene coerenti. Regole comuni in testa.
      Vedere: `.venv/bin/python -m auto_ig.formati [formato] [resa]`.
- [x] `richiesta.yaml`: `formato`, `resa`, `cta` (vuoto = del formato). La **CTA viene aggiunta sempre** come ultima frase
      (+1 s a schermo). Con resa 2d ogni frase ha una `scheda` (gancio, fatto, dettaglio, domanda, risposta, scena,
      commenta, cta); controlli su tipi, icone e gancio iniziale. `richieste nuova "Titolo" --formato quiz --resa 2d`
      crea lo scheletro della scaletta con i colori del brand.
- [x] Resa 2D: preset `preset/grafica2d.js` (sfondo brand con grucce, card, testo parola per parola, numeri, frecce,
      bottone CTA con tocco, 15 icone vettoriali di moda) e scena `schede2d` (layout sopra y≈910: sotto i sottotitoli).
- [x] Primo video: `richieste/2026-11-13-curiosita-sulla-moda` (taschino dei jeans, tacchi alti, tubino nero + CTA).
- [x] ~~Scene 3D dedicate per quiz e curiosità (ricette già scritte in formati.yaml).~~ superato: progetto convertito a TeamUp Esports (Fase 13).

## Fase 13 — Conversione a TeamUp Esports (2026-11-20)
- [x] Target cambiato da Cintre (moda) a **TeamUp Esports** (@teamupesportsofficial): app per trovare team,
      partecipare ai tornei e seguire gli esports.
      > nota: rimossi gli asset moda 3D (`modella.js`, `guardaroba.js`, `ambienti.js`, `oggetti.js`, `qualita.js`,
      > scene `armadio_infinito`, `cintre_storia`, `foglio_modella`, `guardaroba`, `personaggio.js`) e la mascotte 2D
      > (`cartoon2d.js`, campo `mascotte`): le Fasi 8-10 restano qui solo come storia. Resa unica: `2d`.
      > `brand.js` riscritto: viola #5b21b6, ciano #22d3ee, scuro #0b0a14, chiaro #f5f3ff, simbolo a doppio chevron
      > "UP" + logo TeamUp ESPORTS. `grafica2d.js`: tolte le icone di moda, aggiunte controller, cuffie, trofeo,
      > tastiera, mouse, squadra, bracket, fulmine, mirino, monitor, live, simbolo.
      > `formati.yaml`, `plan.yaml`, `marca/`, skill `linguaggio-giovani` e `regia-reel` riscritti per gli esports.
      > Coda e `media/` svuotati; `lezioni.md` tiene solo le regole di formato (i dati di Cintre non valgono più).
      > La foto Wikimedia sulla prima scheda di quiz/curiosità ora è consigliata, non obbligatoria (solo avviso):
      > le foto esports PD/CC0 sono poche.
- [ ] Antonio: account Instagram **@teamupesportsofficial** in modalità Professional e collegato all'app Meta;
      nuovo `IG_ACCESS_TOKEN` / `IG_USER_ID` in `.env` e nei Secrets GitHub (quelli attuali sono di @cintre_official).
- [x] Antonio: confermare palette e simbolo (proposti da Claude) o mandare colori/logo ufficiali di TeamUp.
      > nota (2026-11-23): logo ufficiale in `marca/logo.png` (copiato in `auto_ig/video/preset/logo.png`).
      > `brand.js`: `stemma()` disegna il logo vero; `simbolo()` e `logo()` lo usano (HUD, sfondo, icona `simbolo`,
      > telefono, cartelli finali). `common.js` aspetta il caricamento (`logoPronto`) prima del primo fotogramma.
      > Palette presa dal logo: viola #690aba / #900dff, ciano #32bbf0, oro #eaba02 (aggiornati richieste.py,
      > plan.yaml, testo.html, UI video, formati.yaml). UI: favicon + logo nella barra (`auto_ig/static/logo.png`).
      > Render: se Chrome di sistema manca, ripiego sul Chromium di Playwright (`playwright install chromium`).
      > Con quel Chromium Vulkan è saltato (su GPU AMD/RADV dava fotogrammi pieni di rumore): usa gpu-gl;
      > `AUTO_IG_BACKEND=gpu-vulkan|gpu-gl|cpu` forza un backend. Corretto blocco del render: stderr di ffmpeg su file
      > invece che su PIPE mai letta. Primi reel TeamUp: `richieste/2026-11-23-fortnite-sedicenne-milioni`,
      > `richieste/2026-11-23-valorant-round-per-vincere` (voce Piper: manca GOOGLE_TTS_API_KEY nel .env).
- [ ] Antonio: decidere la voce (ora `chirp3-aoede`, femminile, scelta per Cintre) e la pronuncia di "TeamUp"
      (`voce.pronuncia`, es. `{TeamUp: "Tìm ap"}`).
- [ ] Dopo i primi reel: chiedere gli Insights e riscrivere `marca/lezioni.md` con i dati di TeamUp.
- [x] Allineare `teamup` con `main` (2026-12-01).
      > nota: merge di `main` (65 commit). Preso il motore: copione JSON + `scrittura/`, `regole.py`, whisper, Gemini-TTS,
      > musica sintetizzata, sfx CC0, grafiche vive (`infografica2d`, `personaggi2d`, `stile2d`), telegram, laboratorio,
      > 3D a blocchi. Tenuti di TeamUp: marca, palette, logo, coda, media, CTA per formato, icone esports.
      > Adattati a TeamUp: `CLAUDE.md`, `scrittura/` (niente parolacce/brainrot, numeri ammessi, `regole.json` con
      > `scalpore_obbligatorio`/`voce_senza_numeri` false e `vietate_minori`), `regole.py` (voce `chirp3-aoede` o
      > `gemini-aoede`), `regia-reel`. `brand.js` esporta gli alias del motore (BORDEAUX/CIPRIA/CREMA/gruccia → TeamUp).
      > Tolti: media e coda di Cintre, genitori/modella 2D-3D, esempi di copione di moda (nuovo esempio
      > `scrittura/esempi/quiz-fortnite-sedicenne.json`). Narratore (gruccia) e 3D restano nel codice ma spenti.
      > `scipy` aggiunto a requirements.txt (lo usava già `main` senza dichiararlo).
- [ ] Antonio: nei reel 3D (spenti in TeamUp) felpa, insegne e TG dicono ancora "CNTR" (`preset/blocchi/`): da cambiare
      solo se si decide di fare reel 3D anche per TeamUp.

## 📥 Richieste nuove
<!-- Antonio: scrivi qui sotto, una riga per richiesta. Claude le smista nelle fasi. -->
