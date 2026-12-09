# Scrittura dei copioni — da leggere PRIMA di ogni video

Antonio, 2026-11-21: "focus assoluto sullo scripting con dei file json ad-hoc… una cartella dedicata con tutte le
regole che dovrai leggere ogni volta". Questa cartella è la fonte unica delle regole di **scrittura**. Grafica,
suoni e animazione restano nelle skill `regia-reel`, `animazione-personaggi-2d` e `motion-design`.

## Ordine di lettura (ogni volta, tutto)
0. **`regole/15-frasi-chiare.md`, prima di tutto** (Antonio, 2026-12-04: "scritto male, pensato peggio… voglio che
   questi errori di grammatica, di sintassi, di semantica non li fai più"): storia in fila, niente pezzi laterali,
   ogni frase si capisce da sola, italiano completo. Vince su tutte le altre regole.
1. `regole/08-errori-di-antonio.md`: le correzioni di Antonio, per non ripetere gli errori.
2. `regole/10-scalpore.md` (svolta del 2026-11-24: gancio divisivo, brainrot, parolacce) e `regole/11-attacco-a-te.md`
   (2026-11-25: il gancio attacca chi guarda, voce maschile calma), poi
   `regole/01-struttura.md` → `07-varieta.md` e `09-attenzione.md`, in ordine. Per i reel 3D anche
   `regole/12-regia-frase-per-frase.md` (2026-11-28: ogni frase ha la sua animazione sulle parole).
   **Sempre `regole/13-storytelling.md`** (2026-12-03: si racconta con frasi legate e una svolta, niente botta e
   risposta né domande di due parole).
   **Sempre `regole/16-ritmo-e-riempimento.md`** (2026-12-06: la gente se ne va dopo il gancio; stacchi ogni 1,5-3 s,
   primi piani, numeroni che salgono, mai uno schermo vuoto, sempre qualcosa di nuovo).
   **Sempre `regole/17-prodotto-sempre.md`** (2026-12-06: il prodotto della storia in ogni battuta, in dettaglio nel
   gancio e nella risposta, modellato perfetto).
   **Sempre `regole/14-gancio-ansia.md`** (2026-12-03: il gancio non riassume, apre sulla scena e tace il perché;
   il `segreto` si dice solo nella risposta; vince su 10 e 11 dove si contraddicono).
3. `../marca/lezioni.md`: i dati degli Insights. Se una lezione nuova contraddice una regola qui, vince la lezione
   e si aggiorna la regola.
4. Un esempio in `esempi/` dello stesso formato.

## Flusso di lavoro
0. **Argomento**: se Antonio non lo dà, lo sceglie Claude sullo scopo "impara a vestirti" (BIGINO, "Lo scopo");
   il listone delle idee è stato eliminato il 2026-12-09.
1. **Idea**: il fatto deve far dire "ma che cazzo?!" e dividere (10-scalpore). Si scrive il perché in `scalpore`.
2. **Fatti**: ognuno con la sua fonte in `fatti[]`. Quello che non è verificato non si dice.
3. **3 strutture** in `strutture_valutate[]`: se ne sceglie una e si scrive il perché.
4. **Almeno 3 ganci** (meglio 5) in `ganci_valutati[]`: se ne sceglie uno e si scrive il perché degli scartati.
4b. **Storia in fila** in `autocontrollo.storia_in_fila`: la storia in ordine, 2-4 frasi semplici, PRIMA delle
   battute (15-frasi-chiare).
5. **Battute** in `battute[]`: ognuna con il suo `ruolo` (gancio → attesa → rehook → attesa → risposta), il
   `fatto` su cui si basa e `capisce` (cosa capisce chi sente solo quella frase, e come segue dalla precedente).
6. **Autocontrollo**: rileggere ad alta voce e compilare `autocontrollo`.
7. `python -m auto_ig.copione controlla richieste/<cartella>`: errori = si riscrive; avvisi = si valutano e si dicono
   ad Antonio.
8. `python -m auto_ig.richieste crea richieste/<cartella>`: il build rifà gli stessi controlli e si ferma se ci sono
   errori.

## File
- `copione.schema.json`: i campi del `copione.json` (che sta nella cartella della richiesta, accanto a
  `richiesta.yaml`). In `richiesta.yaml` restano scena, colori, voce, audio e cornice. Le parole stanno solo nel JSON.
- `regole.json`: le soglie controllate a macchina da `auto_ig/copione.py`.
- `regole/`: le regole con il perché e gli esempi prima → dopo.
- `esempi/`: copioni veri, con la nota sul perché funzionano o no.
- `studi/`: gli studi da cui nascono le regole (reel analizzati fotogramma per fotogramma, paper, fonti).

**Quando Antonio corregge un copione** si aggiunge subito una riga a `regole/08-errori-di-antonio.md`, e se la
correzione si può misurare anche una soglia in `regole.json`.
