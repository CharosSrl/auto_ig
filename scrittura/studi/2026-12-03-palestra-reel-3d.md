# Palestra 2026-12-03: il reel 3D dei sanculotti usato per trovare e sistemare difetti

Antonio, 2026-12-03: "Voglio che mi crei un video 3D per domani, ma mentre lo crei, voglio che sia tipo una palestra.
Sfruttalo per migliorare, vedi magari cose che non vanno, cose che si possono migliorare, a livello di proprio
contenuto visivo oppure a livello di codice."

Reel: `richieste/2026-12-04-storia-sanculotti-3d` (idea 887 del listone: i sanculotti, "senza calzoni").
Metodo: prima si guardano le copertine e i fotogrammi dei reel 3D già fatti (sneakers, bomber), poi si costruisce il
reel nuovo e ogni difetto che salta fuori si sistema **nel codice generale**, non solo nel copione.

## Difetti trovati e sistemati

| # | Problema | Causa | Correzione | Stato |
|---|---|---|---|---|
| V1 | Nel finale (CTA) sneaker, bomber, anfibio e piumino **sparivano**: il finale non richiamava il fotogramma 0 | `blocchi3d.html` teneva nella CTA solo gli oggetti di una lista fissa (cane, velcro, maglietta, Crocs) | L'oggetto protagonista (`"protagonista": true`, altrimenti quello inquadrato dalla prima camera del gancio) torna da solo nella CTA sotto il cartello, col cast di lato | fatto, verificato su sneakers e bomber |
| V2 | Nei dettagli bassi metà schermo era **prato piatto e vuoto** (copertina sneakers) | `pavimento` a tinta unita | Texture d'erba (macchie + fili) e ciuffi 3D instanziati in citta, parco, montagna; i ciuffi vicini alla camera si rimpiccioliscono nello shader, così una camera bassa non vede fili giganti | fatto |
| V3 | Una comparsa **tagliata a metà sul bordo** (copertina bomber) e nessun avviso | il controllo della zona sicura guardava solo soggetto e oggetti | `comparseTagliate` in `camera.js`: il build stampa "avviso inquadratura: X (comparsa) tagliato" anche per gli avatar del cast | fatto |
| V4 | I sottotitoli 3D (52-60 %) **coprivano il soggetto** nei dettagli; `sopra` andava messo a mano | la zona sicura era la stessa per tutte le camere | `zona` per camera; `dettaglio` e `dallAlto` senza `sopra` usano da soli la metà alta (`ZONA_DETTAGLIO`) | fatto |
| V5 | Nella CTA la scarpa usciva tagliata ("avviso inquadratura") | la camera si allontanava fino al limite: margine 5 % fisso anche nella zona stretta del cartello | margine proporzionato all'altezza della zona, `dist` ≥ 16 e `fov` 48 nella CTA | fatto |
| V10 | Con la posa `gira` la camera **passava dentro le teste** di chi stava dietro (sanculotti, 7,6 s) | le camere "davanti a lui" seguivano la rotazione del corpo, giro della posa compreso, e gli orbitavano attorno | `davanti()` in `camera.js` usa la direzione di base (`av.base.ry`, che segue anche la camminata): la camera resta ferma e lui gira | fatto, verificato |
| C1 | Il **rollio** della camera non funzionava mai | `return esito` prima di `if (s.rollio)` in `camera.js` | rollio applicato prima del return | fatto |
| C2 | Il controllo varietà del listone vedeva **solo l'ultima categoria** | 12 idee su 13 "fatte" non avevano `data`; due idee dello stesso reel riempivano due posti su tre | `idee.recenti` prende la data dal nome della cartella e conta i reel, non le idee; dati ricompilati; 2 test | fatto |
| C3 | Commento di testa di `blocchi3d.html` vecchio ("parla solo la gruccia") | gruccia spenta dal 2026-11-29 | commento aggiornato, documentati `zona` e `tieni` | fatto |
| C4 | Per controllare un reel bisognava rifare tutto il video (minuti) o scrivere ogni volta uno script | nessuno strumento | `python -m auto_ig.richieste fotogrammi <cartella> [--ogni 0.7] [--tempi …]`: rifà solo i fotogrammi, coi sottotitoli veri e il tempo scritto, e un foglio di provini | fatto |
| C5 | Per fotografare i laboratori si riscriveva lo script Playwright ogni volta | la skill lo citava ma non esisteva | `python -m auto_ig.video.lab avatar\|oggetti3d\|icone "<query>" out.png` (stampa anche gli errori JS); nel laboratorio avatar `&ricette=a,b`, `&angolo=`, `&camera=`, `&posa=`, `&ambienti=` | fatto |
| C6 | Due funzioni `lanterna` in `ambienti.js` → la pagina non partiva più | nome già usato da un altro set | rinominata `lampioneAntico`; l'errore l'ha stampato `video.lab` | fatto |
| C7 | La stima della durata sbagliava di **4 s** (sanculotti: 24,9 stimati, 28,9 veri, build fermato) | Brian varia da 2,5 a 3,0 parole/s: scarti misurati −1,8 / −1,0 / +1,7 / −0,3 / +4,0 s sugli ultimi 5 reel; non dipende dalla punteggiatura | avviso in `copione controlla` sopra i 22 s stimati (`regole.json → secondi.margine`), con test | fatto |
| V6 | Nella CTA coi sanculotti 4 avatar in fila: la camera si apriva e i calzoni diventavano un puntino | il finale si portava dietro tutto il cast della prima battuta | nel finale col protagonista restano al massimo 2 avatar (qui il ricco e il povero accanto ai calzoni) | fatto |
| V7 | Il nuovo avviso comparse (V3) suonava in quasi tutti i fotogrammi, anche nei mezzibusti | in un piano stretto un vicino tagliato dal bordo è normale | il controllo vale per figura, gruppo, campo largo, orbita, dettaglio, dall'alto; non per primo piano, mezzobusto, quinta, dal basso | fatto |
| V8 | Primo piano di un avatar col cappello alto (frigio): sottotitoli sopra la faccia | il cappello allunga la scatola della testa e la camera abbassa la faccia per tenerlo intero | nel reel mezzobusto al posto del primo piano; **da sistemare nel codice**: nel primo piano la faccia (non il cappello) deve stare nel terzo alto | proposto |
| V9 | Un `gruppo` tra due avatar lontani (18 unità) diventa un campo lunghissimo **bianco di nebbia** | `gruppo` calcola la distanza da sola (15 + 1,3 × distanza) e supera l'inizio della nebbia del set | nel reel gruppi tra avatar vicini; **proposta**: avviso quando la camera finisce oltre l'inizio della nebbia | proposto |
| C8 | "pantaloni" e "calzoni" non contavano come oggetti concreti | lista `oggetti_concreti` | aggiunti in `regole.json` | fatto |

## Pezzi nuovi costruiti per il reel

- **Set `parigi`**: piazza col selciato, palazzi di pietra a filari con la mansarda d'ardesia e gli abbaini,
  persiane, balconcini di ferro, botteghe ad arco, tricolori che sventolano (onda nel `aggiorna` del set), lampioni a
  lanterna, carretto e barili; luce del pomeriggio. Senza insegne scritte.
- **Oggetto `calzoni`** (`oggetti3d_rivoluzione.js`): culotte di seta (sheen, sbuffo, fascia al ginocchio coi
  bottoncini e la fibbia, patta a ponte) che con `allunga` diventa pantalone lungo di cotone a righe. Prima prova:
  gambe più scure del bacino → il tornio voleva i punti dal basso in alto (normali girate); bacino a gonnellina →
  accorciato e raccordato alle gambe.
- **Avatar del Settecento**: nobile, nobileLungo, sanculotto, sanculotto2, sanculotta, con parrucca, berretto frigio,
  marsina con falde e jabot, carmagnola, culotte con le calze, righe, scarpe con la fibbia, zoccoli. Il berretto frigio
  al primo giro era una pila di palle rosse ("gelato"): rifatto come un tubo che si stringe lungo una curva e ricade in
  avanti.

## Proposte per Antonio (non fatte)

- **Copertina**: oggi è il fotogramma fisso a 2,5 s (`video/__init__.py`). Meglio sceglierla a fine gancio (sulla
  parola forte o sull'evidenziata), o progettarla (regia-reel §6).
- **CTA**: il dito della mano copre in parte "@cintre_official" nel cartello finale.
- **Formati**: gli ultimi 5 reel sono tutti "curiosità" in 3D (il build lo segnala). Il prossimo: quiz o "N cose".
- **Dettagli e pavimento**: con il soggetto nella metà alta (V4) la metà bassa del dettaglio è sempre pavimento.
  Camera bassa che guarda in su (`alto` negativo) aiuta; meglio ancora un primo piano di qualcosa in basso
  (oggetto di scena, bordo di un tavolo) o un pavimento più ricco nei set nuovi.
- **Stima della durata**: con altri reel misurati si può tarare `parole_al_secondo` per tono (le battute curiose con
  tante domande sembrano più lente).

## Risultato sul reel

- `regole: formato curiosita · parola forte NO (lo scalpore lo fa 'roba da poveri') · suoni sì · voce elevenlabs-brian 1.0 · narratore no · durata 24.7 s`
- build finale senza avvisi di inquadratura, suono, regia o voce; 171 test verdi (168 prima + 3 nuovi).
- Tre giri di provini con `richieste fotogrammi` (circa un minuto l'uno invece di un build intero): hanno trovato
  V6-V10. Mandato su Telegram il 2026-12-03 (messaggi 100-101).
