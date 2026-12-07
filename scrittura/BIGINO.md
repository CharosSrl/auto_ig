# Bigino: tutte le regole del reel in una pagina (si legge al posto di tutta `scrittura/`)

Antonio, 2026-12-05: "quando ti chiedo di fare un video consumi veramente tanto contesto… secondo me è la lettura
del file script… potresti fare un programma Python". Questo file condensa `regole/01-15`, `08-errori-di-antonio` e
`marca/lezioni.md`. Le soglie le controlla comunque il codice (`copione controlla` e `richieste crea` si fermano).
Si apre un file di `regole/` **solo** se un errore del controllo non si capisce da qui. Se una regola nuova
cambia qualcosa qui sotto, si aggiorna anche questo bigino.

## Il giro (tutto il meccanico lo fa `auto_ig/reel.py`)
1. `python -m auto_ig.reel nuovo` → idea, fonte, cartella con lo scheletro, catalogo 3D, set degli ultimi reel.
   Opzioni: `--categoria X --indice N`, `--id N`, `--formato quiz` (solo se Antonio lo chiede), `--data`.
   Le idee già fatte possono tornare (Antonio: "non fa niente"): allora si racconta un'altra storia sullo stesso tema.
2. Verifica la fonte con **una** ricerca web (meglio Wikipedia inglese o il sito del marchio). Se il fatto non
   regge o il segreto non è famoso: `python -m auto_ig.reel scarta <cartella> "motivo"` e di nuovo `nuovo`.
3. Scrivi `copione.json` (campi sotto) e in `richiesta.yaml` solo `titolo`, `argomento` e le fonti in commento.
4. `python -m auto_ig.reel fai <cartella> --manda` → controllo, build, un foglio di fotogrammi, Telegram, idea fatta.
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

## La storia (15 vince su tutto)
- **Storia in fila**: prima delle battute scrivi `autocontrollo.storia_in_fila` (2-4 frasi semplici, in ordine). Le
  battute raccontano quella linea e basta: niente dettagli laterali, anche se veri.
- **Chiaro sempre** (Antonio 2026-12-05: "ma pare che prendesse solo lo stipendio? non è comprensibile… ricorda di
  essere sempre chiaro"): ogni frase dice il fatto intero, col suo perché a portata ("per quel nome non prese un
  soldo", non "prendeva solo lo stipendio"). Se per stare nei 25 s una frase diventa oscura, si taglia altrove.
- **Ogni battuta si capisce da sola**, senza video e senza segreto: campo `capisce` (cosa capisce chi sente solo
  quella frase e come segue dalla precedente). Italiano completo: soggetto chiaro, verbi col complemento, mai
  "quella roba", "altrove", "le" che rimanda al nulla. Il segreto si tace nascondendo il **perché**, non la scena.
- **Una persona, un problema, una svolta.** Frasi legate (così, ma, finché, e da quel giorno), almeno una svolta "ma".
  Alterna una frase lunga (12-20 parole) e una secca che commenta ("E aveva ragione."). Mai botta e risposta.
- **Al massimo 2 domande** più la chiusura a scelta; mai domande di 1-3 parole ("I ricchi?": il build si ferma).

## Il gancio (battuta 1)
- Apre **sulla scena nel momento peggiore o più strano**: l'effetto senza la causa ("È caduta davanti a un camion,
  il camion le passa sopra, e lei si rialza senza un graffio"). Mai un riassunto, mai "perché / ecco come / il motivo".
- Una frase d'un fiato, ≤ 14 parole (meglio 12), le prime 2-3 parole sono già il colpo, mai un anno per primo.
  Concreto: chi, dove, un oggetto che i ragazzi hanno. Il "tu" è sempre una persona nella scena, mai l'azienda.
- **Doppio senso dalla prima frase, sempre** (Antonio 2026-12-05: "ricorda sempre questo tipo di gancio"; l'unico
  commento è arrivato sul doppio senso del reel di Jordan): la primissima frase suona maliziosa ma alla lettera è vera
  e pulita, e la battuta 2 la scioglie ("Cazzo, un venditore glielo infilava a tutti negli spogliatoi, e lo
  ringraziavano." = faceva provare le scarpe). Parolacce sì (a schermo censurate: la parolaccia va anche in `schermo`).
  Malizia solo nelle parole: immagini innocenti, mai niente di esplicito, mai minori.
- `scalpore` obbligatorio: perché divide o sciocca. Una scossa nelle prime parole (parolaccia, accusa, "assurdo")
  evita l'avviso, ma la chiarezza viene prima.
- `segreto`: `{cosa, parole, chi_lo_conosce}`. Le `parole` non si dicono prima della risposta (il build si ferma).
  Il segreto è **famoso per un ragazzo italiano di 16 anni** (Nike, Zara, Levi's, Converse…): se no, cambia idea.

## Struttura e durata
- Ruoli: `gancio` → `attesa` → `rehook` (a metà, meglio non domanda: "Solo che c'era un problema.") → `attesa` →
  `risposta` per ultima, all'80-85 % del video. 4-5 battute, **50-58 parole** in tutto, **sotto i 25 s** con la CTA.
- La risposta svela intero ("Quel marchio era Levi's, che…") e chiude con una domanda a scelta che si capisce da sola:
  "L'avevi notato? Sì o no?". Poi `cta` sempre e solo **"Segui la pagina e metti like!"**.
- La risposta torna sull'immagine del gancio, così il video riparte.

## Lingua e voce
- Ragazzo di 20 anni che racconta a un amico: slang e parolacce sì (intere nella voce, lo schermo censura da solo).
  Mai bestemmie, insulti a gruppi o al corpo, sesso, droghe, fatti inventati, giudizi su persone vere.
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
  stanza: primo piano, dettaglio, un oggetto che entra o una grafica.
- **Almeno una grafica per reel, meglio due** (`grafiche`): `numero` che sale sul numero vero della storia
  (`"a": 600, "unita": " milioni", "etichetta": "paia vendute"`), `parola` che sbatte (`"testo": "$ 0"`), `barra`
  per un confronto. Il numero sta a schermo, la voce dice "un casino".
- **Crea sempre qualcosa di nuovo** (set, oggetto, posa, grafica, movimento di camera) e dillo nel resoconto; si
  riusa solo quando serve davvero.
- Avvisi del build da sistemare: "stacco rapido", "camera ferma", "scena vuota", "coperto".

## Il prodotto sempre in scena (regola 17; Antonio 2026-12-06: "sempre presente, massima qualità, render perfetto")
- Il prodotto della storia (`"protagonista": true`) è in **ogni battuta**: a terra, sul bancone, addosso
  (`cast[].scarpe: {"tipo": "allstar"}`), in dettaglio. **Gancio e risposta** hanno un `dettaglio` sul prodotto, e la
  risposta svela il nome sul prodotto, non su un cartellino.
- Modellato fedele, mai a cubetti, senza loghi; se manca si costruisce e si guarda nel laboratorio da tutti i lati.
- In un punto libero del set: mai dentro un personaggio, mai tagliato.

## Regia 3D (`scena3d` di ogni battuta)
```json
{"set": "maui",
 "cast": [{"chi": "gestore", "dove": [4, 3], "ry": -0.6, "posa": "indica", "espr": "furba",
           "azioni": [{"parola": "muli", "posa": "esulta", "espr": "risata"}]}],
 "oggetti": [{"tipo": "assegno", "id": "a1", "dove": [0, 4, 1], "scala": 0.9,
              "azioni": [{"parola": "rimborsa", "fai": "vola", "da": [-10, 8, 3], "suono": "cassa"}]}],
 "camere": [{"tipo": "figura", "chi": "gestore", "dist": 10},
            {"parola": "rimborsa", "tipo": "dettaglio", "chi": "a1", "dist": 9, "suono": false}],
 "grafiche": [{"tipo": "numero", "parola": "rimborsa", "da": 0, "a": 600, "unita": " milioni", "etichetta": "paia vendute"}]}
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
- Niente titolo in alto, niente barra, niente narratore o mascotte se Antonio non li chiede.
