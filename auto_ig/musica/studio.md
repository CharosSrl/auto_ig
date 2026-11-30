# Studio delle musichine dei reel (2026-11-30)

Antonio, 2026-11-30: "la canzoncina sotto non prende per niente, è un po' noiosa… studiati le musichine dei reel
più usate, analizza lo spettrogramma, capisci cosa va forte, e poi sintetizzala tu con Python".

**Come:** 10 suoni tra i più riusati nei video brevi di fatti, curiosità e storie. Sono stati scaricati 40 s per
brano, solo per misurarli, fuori dal repo, e poi cancellati. Le misure le fa `python -m auto_ig.musica.studio
<cartella>`, che salva anche gli spettrogrammi con `--png`. Nel video va solo la nostra sintesi
(`auto_ig/musica/sintesi.py`): niente campioni, niente diritti.

Gli elenchi online dei "suoni più usati" sono rassegne mensili da blog di marketing (Dash Social, Buffer, Metricool),
non classifiche vere. Per questo ho preso i brani simbolo dei generi che si sentono sotto i video di fatti e storie:
phonk e funk brasiliano (brainrot), "quirky" alla Kevin MacLeod (curiosità), trap scura e cinematico (suspense),
lo-fi e indie.

## Riferimenti (misurati)
| brano | bpm | tonalità | accordi/min | riff 1b / 2b | pompa dB | perc/arm | LUFS | sub/bassi/medi/alti % |
|---|---|---|---|---|---|---|---|---|
| dark_littledarkage | 99.4 | Fa# magg | 20.4 | 0.61 / 0.53 | 12.9 | 0.67 | -10.7 | 34.7/42.1/19.7/3.4 |
| funk_montagem | 86.1 | Fa# min | 2.8 | 0.82 / 0.81 | 9.6 | 1.36 | -4.3 | 39.0/18.9/38.0/4.0 |
| lofi_snowfall | 95.7 | Mib min | 19.4 | 0.52 / 0.41 | 3.7 | 0.03 | -12.7 | 6.7/67.2/26.1/0.0 |
| oh_no | 89.1 | Sol min | 9.3 | 0.75 / 0.82 | 12.7 | 0.49 | -11.3 | 60.9/20.9/12.0/6.1 |
| phonk_metamorphosis | 172.3 | Mi min | 38.3 | 0.81 / 0.8 | 8.1 | 0.12 | -9.6 | 71.9/19.1/8.6/0.4 |
| phonk_murder | 117.5 | Re min | 14.1 | 0.87 / 0.87 | 5.5 | 0.34 | -3.3 | 59.4/11.4/24.3/4.8 |
| quirky_monkeys | 143.6 | Do magg | 15.6 | 0.73 / 0.6 | 11.4 | 0.05 | -19.7 | 0.4/80.2/19.3/0.1 |
| quirky_sneaky | 86.1 | Re magg | 10.4 | 0.5 / 0.54 | 19.1 | 0.07 | -17.5 | 47.2/46.5/6.2/0.1 |
| story_cornfield | 95.7 | Mi min | 15.2 | 0.73 / 0.63 | 5.9 | 0.03 | -17.9 | 24.9/16.5/58.0/0.1 |
| tame_lessiknow | 117.5 | Do# min | 22.7 | 0.66 / 0.62 | 8.3 | 0.59 | -6.8 | 16.3/44.6/35.1/4.0 |
| base_attuale | 117.5 | La min | 23.2 | 0.74 / 0.55 | 12.6 | 0.28 | -10.3 | 29.0/61.5/9.3/0.1 |

Batteria (16 sedicesimi di una battuta, X forte; il rilevamento dei battiti a volte sfasa la griglia):
```
dark_littledarkage     cassa X.....x.X.......  clap ..X.x.X...x.x.x.  hat ..x.X.......X..x
funk_montagem          cassa .XX...xXX..xXX..  clap xx..x.x.x.x.X...  hat .x..X.X.x.x.X...
lofi_snowfall          cassa X......x........  clap X.............x.  hat X.x.............
oh_no                  cassa X..x....X.......  clap X.x...x.x.x..XXx  hat x.X...xXx....XXX
phonk_metamorphosis    cassa .......Xx......X  clap ...x.x.X...X...X  hat ...X.......X....
phonk_murder           cassa XxXxXxXXXxXxxxXx  clap XXxxXxxXX.xXXx..  hat xxxxXX.XXXxxXX..
quirky_monkeys         cassa X...X...X.x.X...  clap X.X.X.X.X.X.X.x.  hat x.x.X.x.X.x.X...
quirky_sneaky          cassa X...X.......x.x.  clap X.x....xX.x.x.x.  hat X.x.x...X.XxX...
story_cornfield        cassa XxxXXXXXXXXxXXX.  clap XxxxXxx.XXXxXxX.  hat .....x...x.Xx.x.
tame_lessiknow         cassa X..x....X..xx.xx  clap x.XXX.Xx..xxx..x  hat ..x.X.x...x.X.x.
base_attuale           cassa xxX...X..xX...X.  clap X...x.x.X...x...  hat X...x...X...x...
```

## Cosa si vede (e perché la vecchia base non prendeva)
1. **Era un blocco scuro e immobile.** Nello spettrogramma la vecchia base finisce a 600 Hz e ripete lo stesso
   blocco ogni 2 battute: medi 9 %, alti 0,1 %. I virali coprono tutto lo spettro, con colpi fino a 17 kHz, e hanno
   una melodia che si muove tra 500 Hz e 2 kHz (funk 38 % di medi, Tame Impala 35 %, Cornfield Chase 58 %).
2. **Il riff corto che si ripete è il gancio.** La somiglianza del cromagramma a 1 e 2 battute è 0,81-0,87 per
   phonk e funk e 0,75-0,82 per "Oh No"; la vecchia base arrivava a 0,74 e 0,55, perché aveva solo accordi tenuti e
   nessun motivo.
3. **Stop e drop.** Funk e "Monkeys Spinning Monkeys" hanno buchi in cui sparisce quasi tutto e poi si riparte
   (montagem a 6, 20 e 34 s; Monkeys a 14 e 41 s), con le scivolate dell'808 proprio lì.
4. **Il sub pesa, la batteria pompa.** Nella phonk il sub sotto gli 80 Hz è il 60-72 % dell'energia e c'è sidechain
   (5-13 dB di pompaggio). Il curioso invece non ha sub: è tutto bassi e medi leggeri (tuba e pizzicato).
5. **Era quasi muta.** Col vecchio mix la base stava 19 dB sotto la voce: non la sentivi proprio.

## Cosa fa la nostra sintesi (sintesi.py)
- Quattro stili: `funk` (cowbell + 808 + tamborzão), `curioso` (marimba, pizzicato, tuba, tic-tac), `trap`
  (campana FM, 808, charleston a terzine) e `synthwave` (arpeggio, basso a ottavi, rullante col riverbero).
- È piena dal fotogramma 0, senza intro: la voce parte a 0,05 s.
- Sul rehook si svuota (riff filtrato e riser), fa 0,14 s di silenzio e sulla risposta c'è il DROP: crash, 808 che
  scivola e un livello in più.
- Ogni reel ha il suo seme, dal nome della cartella, che sceglie tonalità, riff e giro.
- Nel mix sta 7,5 dB sotto la voce quando la voce tace. Mentre la voce parla scendono soprattutto i medi (−11 dB),
  mentre bassi e alti calano di −4 dB: si sente ma non copre. Il risultato è la voce 10 dB davanti e il mix a −13 LUFS.

## Le nostre (misurate allo stesso modo)
| brano | bpm | tonalità | accordi/min | riff 1b / 2b | pompa dB | perc/arm | LUFS | sub/bassi/medi/alti % |
|---|---|---|---|---|---|---|---|---|
| nuova_curioso | 123.0 | Fa# min | 18.2 | 0.8 / 0.86 | 14.4 | 0.98 | -12.5 | 24.6/39.3/34.1/2.0 |
| nuova_funk | 64.6 | Si min | 10.3 | 0.87 / 0.86 | 6.8 | 0.19 | -12.9 | 62.6/17.1/17.1/3.0 |
| nuova_synthwave | 107.7 | Fa# min | 25.8 | 0.81 / 0.78 | 19.1 | 0.38 | -14.4 | 56.9/33.1/4.7/5.2 |
| nuova_trap | 143.6 | Sol magg | 34.8 | 0.47 / 0.47 | 2.9 | 0.07 | -9.3 | 51.4/26.9/19.9/1.8 |
| base_attuale | 117.5 | La min | 23.2 | 0.74 / 0.55 | 12.6 | 0.28 | -10.3 | 29.0/61.5/9.3/0.1 |

Il riff si ripete come nei virali (0,8-0,87; trap 0,47 perché l'arpeggio cambia accordo a ogni battuta) e i medi
e gli alti adesso ci sono. Synthwave ha ancora pochi medi (4,7 %), perché l'arpeggio sta sopra i 3 kHz.

## Da fare
- Antonio ascolta i 4 campioni (mandati su Telegram il 2026-11-30) e sceglie: solo gli stili approvati restano nel
  catalogo, `catalogo.yaml → sintesi:`.
- 2026-11-30, Antonio: "Curioso è bellissimo per le curiosità" → `informativo` (curiosità) usa `curioso`. Funk, trap e synthwave aspettano il suo parere.

**Decisione di Antonio (2026-11-30):** "metti Curioso per tutto, rimuovi il resto". In `sintesi.py` resta solo
`curioso`, per tutti i formati (quiz compreso: Vivaldi non è più la base di default). Funk, trap e synthwave sono
stati tolti dal codice; le loro misure qui sopra restano come riferimento.
