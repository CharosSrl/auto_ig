// PRESET blocchi — personaggi pronti (ricette) e comparse casuali. Si costruiscono con creaAvatar(THREE, RICETTE.tu).
// Ogni ricetta è solo una scelta di pezzi: per un personaggio nuovo si copia e si cambia un pezzo.
import { CAPELLI } from './capelli.js';
import { SOPRA, SOTTO, STAMPE } from './vestiti.js';
import { rnd } from './geometria.js';

export const RICETTE = {
  // il protagonista "tu": quello che sbaglia
  tu: { pelle: 1, capelli: 'ciuffo', colCapelli: '#4a2c1a', occhi: 'tondi',
    sopra: { tipo: 'felpa', colore: '#9aa3ad', colore2: '#ffffff', stampa: 'logo' }, sotto: { tipo: 'jeans', colore: '#41679e' },
    scarpe: { tipo: 'sneaker', colore: '#f7f7f7', colore2: '#e9463c' } },
  // l'amica che ti sgama
  amica: { pelle: 3, capelli: 'ricci', colCapelli: '#2b1a10', occhi: 'ciglia', lentiggini: true,
    sopra: { tipo: 'tshirt', colore: '#f6d36b', colore2: '#e9463c', stampa: 'cuore' }, sotto: { tipo: 'cargo', colore: '#6b7a4f' },
    scarpe: { tipo: 'alte', colore: '#1d1d1f', colore2: '#ffffff' }, accessori: ['orecchini'] },
  amico: { pelle: 4, capelli: 'rasati', colCapelli: '#1a1210', occhi: 'furbi', cappello: 'cappellinoRovescio', colCappello: '#1d1d1f', colCappello2: '#e9463c',
    sopra: { tipo: 'tuta', colore: '#2f8f6b', colore2: '#ffffff' }, sotto: { tipo: 'tuta', colore: '#2f8f6b', colore2: '#ffffff' },
    scarpe: { tipo: 'sneaker', colore: '#ffffff', colore2: '#2f8f6b' }, accessori: ['catenina'] },
  prof: { pelle: 0, capelli: 'chignon', colCapelli: '#8a8a8a', occhi: 'assonnati', sopracciglia: 'sottili',
    sopra: { tipo: 'camicia', colore: '#9cc6ea', colore2: '#ffffff' }, sotto: { tipo: 'gonna', colore: '#3b3d55' },
    scarpe: { tipo: 'tacchi', colore: '#5a2430' }, accessori: ['occhiali'] },
  commesso: { pelle: 2, capelli: 'corti', colCapelli: '#2a1a10', occhi: 'tondi',
    sopra: { tipo: 'giacca', colore: '#1f2f5a', colore2: '#ffffff', stampa: null }, sotto: { tipo: 'pantaloni', colore: '#1f2f5a' },
    scarpe: { tipo: 'stivali', colore: '#2a1b14' } },
  boss: { pelle: 1, capelli: 'cresta', colCapelli: '#e7c25a', occhi: 'sottili', sopracciglia: 'folte',
    sopra: { tipo: 'giacca', colore: '#141414', colore2: '#d8262f' }, sotto: { tipo: 'pantaloni', colore: '#141414' },
    scarpe: { tipo: 'anfibi', colore: '#141414' }, accessori: ['occhialiSole', 'catenina'] },
  rapper: { pelle: 5, capelli: 'afro', colCapelli: '#160e0a', occhi: 'grandi', colOcchi: '#3b2416',
    sopra: { tipo: 'felpa', colore: '#d8262f', colore2: '#ffffff', stampa: 'numero' }, sotto: { tipo: 'pantaloni', colore: '#1d1d1f' },
    scarpe: { tipo: 'anfibi', colore: '#1d1d1f' }, accessori: ['cuffie'] },
  sorella: { pelle: 2, capelli: 'coda', colCapelli: '#7a3b1e', occhi: 'grandi', colOcchi: '#2f6b3a',
    sopra: { tipo: 'maglione', colore: '#c7a6f0', colore2: '#ffffff' }, sotto: { tipo: 'pantaloncini', colore: '#3e5f95' },
    scarpe: { tipo: 'crocs', colore: '#8fd6b4' }, accessori: ['telefono'] },
  // "the dress" (2026-11-26): la mamma col vestito com'è davvero (blu con pizzo nero) e come lo vedeva mezzo mondo
  mamma: { pelle: 1, capelli: 'chignon', colCapelli: '#6b3f22', occhi: 'ciglia',
    sopra: { tipo: 'canotta', colore: '#2a47c8', colore2: '#111111', stampa: 'righe' }, sotto: { tipo: 'gonna', colore: '#2a47c8' },
    scarpe: { tipo: 'tacchi', colore: '#111111' }, accessori: ['orecchini'] },
  mammaOro: { pelle: 1, capelli: 'chignon', colCapelli: '#6b3f22', occhi: 'ciglia',
    sopra: { tipo: 'canotta', colore: '#eee8da', colore2: '#c9a23a', stampa: 'righe' }, sotto: { tipo: 'gonna', colore: '#eee8da' },
    scarpe: { tipo: 'tacchi', colore: '#c9a23a' }, accessori: ['orecchini'] },
  // l'inventore del velcro (2026-11-28): giacca da montagna verde, pantaloni di velluto marroni, scarponi
  inventore: { pelle: 0, capelli: 'corti', colCapelli: '#5a3a22', occhi: 'tondi', sopracciglia: 'folte',
    sopra: { tipo: 'giacca', colore: '#3f6b3a', colore2: '#f1e6cf' }, sotto: { tipo: 'pantaloni', colore: '#7a5232' },
    scarpe: { tipo: 'stivali', colore: '#4a2e1c' } },
  // chi non lo prendeva sul serio
  tessitore: { pelle: 2, capelli: 'pelato', colCapelli: '#8a8a8a', occhi: 'sottili', sopracciglia: 'folte',
    sopra: { tipo: 'camicia', colore: '#f1efe8', colore2: '#2b3a67' }, sotto: { tipo: 'pantaloni', colore: '#2b2b33' },
    scarpe: { tipo: 'stivali', colore: '#1d1d1f' }, accessori: ['occhiali'] },
  // quiz della maglietta (2026-11-29): "tu" con la t-shirt bianca, il marinaio con la divisa blu (la maglietta è
  // sotto, non si vede) e l'attore del film con t-shirt bianca e jeans
  tuMaglia: { pelle: 1, capelli: 'ciuffo', colCapelli: '#4a2c1a', occhi: 'tondi',
    sopra: { tipo: 'tshirt', colore: '#f7f5ef', colore2: '#ffffff', stampa: null }, sotto: { tipo: 'jeans', colore: '#41679e' },
    scarpe: { tipo: 'sneaker', colore: '#f7f7f7', colore2: '#e9463c' } },
  marinaio: { pelle: 2, capelli: 'rasati', colCapelli: '#2a1a10', occhi: 'tondi', sopracciglia: 'folte', cappello: 'berretto', colCappello: '#1f2f5a',
    sopra: { tipo: 'giacca', colore: '#1f2f5a', colore2: '#ffffff' }, sotto: { tipo: 'pantaloni', colore: '#1f2f5a' },
    scarpe: { tipo: 'stivali', colore: '#141414' } },
  attore: { pelle: 1, capelli: 'ciuffo', colCapelli: '#1a1210', occhi: 'furbi', sopracciglia: 'folte',
    sopra: { tipo: 'tshirt', colore: '#f7f5ef', colore2: '#ffffff', stampa: null }, sotto: { tipo: 'jeans', colore: '#2b3f66' },
    scarpe: { tipo: 'stivali', colore: '#2a1b14' } },
  // storia della maglietta (2026-11-29): lo stesso marinaio tornato a casa, senza giacca, con la t-shirt bianca in vista
  veterano: { pelle: 2, capelli: 'rasati', colCapelli: '#2a1a10', occhi: 'tondi', sopracciglia: 'folte', cappello: 'berretto', colCappello: '#1f2f5a',
    sopra: { tipo: 'tshirt', colore: '#f7f5ef', colore2: '#ffffff', stampa: null }, sotto: { tipo: 'pantaloni', colore: '#1f2f5a' },
    scarpe: { tipo: 'stivali', colore: '#141414' } },
  // storia delle Crocs (2026-11-30): "tu" con le Crocs verdi ai piedi, e il velista sul ponte con le Crocs
  tuCrocs: { pelle: 1, capelli: 'ciuffo', colCapelli: '#4a2c1a', occhi: 'tondi',
    sopra: { tipo: 'felpa', colore: '#9aa3ad', colore2: '#ffffff', stampa: 'logo' }, sotto: { tipo: 'jeans', colore: '#41679e' },
    scarpe: { tipo: 'crocs', colore: '#7cc242' } },
  velista: { pelle: 3, capelli: 'corti', colCapelli: '#3a2618', occhi: 'tondi', sopracciglia: 'folte', cappello: 'cappellino', colCappello: '#ffffff',
    sopra: { tipo: 'tshirt', colore: '#2f6fd1', colore2: '#ffffff', stampa: null }, sotto: { tipo: 'cargo', colore: '#e8dcc0' },
    scarpe: { tipo: 'crocs', colore: '#7cc242' }, accessori: ['occhialiSole'] },
  // storia del piumino (2026-12-01): "tu" col piumino lucido nero, gli amici col piumino, l'operaio della fabbrica in
  // montagna col piumino sopra la tuta da lavoro
  tuPiumino: { pelle: 1, capelli: 'ciuffo', colCapelli: '#4a2c1a', occhi: 'tondi', sopra: { tipo: 'piumino', colore: '#22304e' },
    sotto: { tipo: 'jeans', colore: '#41679e' }, scarpe: { tipo: 'sneaker', colore: '#f7f7f7', colore2: '#1d1d1f' }, accessori: ['catenina'] },
  amicaPiumino: { pelle: 3, capelli: 'ricci', colCapelli: '#2b1a10', occhi: 'ciglia', lentiggini: true, sopra: { tipo: 'piumino', colore: '#f2efe8' },
    sotto: { tipo: 'cargo', colore: '#3b3d45' }, scarpe: { tipo: 'alte', colore: '#1d1d1f', colore2: '#ffffff' }, accessori: ['orecchini'] },
  amicoPiumino: { pelle: 4, capelli: 'rasati', colCapelli: '#1a1210', occhi: 'furbi', cappello: 'cappellinoRovescio', colCappello: '#1d1d1f', colCappello2: '#e9463c',
    sopra: { tipo: 'piumino', colore: '#c8322c' }, sotto: { tipo: 'tuta', colore: '#1d1d1f', colore2: '#ffffff' },
    scarpe: { tipo: 'sneaker', colore: '#ffffff', colore2: '#c8322c' } },
  operaio: { pelle: 2, capelli: 'corti', colCapelli: '#3a2618', occhi: 'tondi', sopracciglia: 'folte', cappello: 'berretto', colCappello: '#8a2f2a',
    sopra: { tipo: 'piumino', colore: '#2a3a63' }, sotto: { tipo: 'pantaloni', colore: '#4f6fa8' },
    scarpe: { tipo: 'stivali', colore: '#3a2618' } },
  operaia: { pelle: 0, capelli: 'coda', colCapelli: '#6b3f22', occhi: 'ciglia', cappello: 'berretto', colCappello: '#2f6b3a',
    sopra: { tipo: 'piumino', colore: '#2a3a63' }, sotto: { tipo: 'pantaloni', colore: '#4f6fa8' },
    scarpe: { tipo: 'stivali', colore: '#3a2618' } },
  // storia delle Dr. Martens (2026-12-02): "tu" punk con gli anfibi bordeaux, il dottore col camice bianco, le signore
  // con gli anfibi ai piedi (cardigan e gonna), e l'amica punk
  tuPunk: { pelle: 1, capelli: 'cresta', colCapelli: '#d8506a', occhi: 'sottili', sopracciglia: 'folte',
    sopra: { tipo: 'giacca', colore: '#151515', colore2: '#2b2b2b' }, sotto: { tipo: 'jeans', colore: '#2a2d36' },
    scarpe: { tipo: 'anfibi', colore: '#6b1a1c' }, accessori: ['catenina'] },
  amicaPunk: { pelle: 3, capelli: 'caschetto', colCapelli: '#1a1210', occhi: 'ciglia', lentiggini: true,
    sopra: { tipo: 'tshirt', colore: '#1d1d1f', colore2: '#e9463c', stampa: 'fulmine' }, sotto: { tipo: 'gonna', colore: '#8a2230' },
    scarpe: { tipo: 'anfibi', colore: '#141414' }, accessori: ['orecchini'] },
  dottore: { pelle: 0, capelli: 'corti', colCapelli: '#5a4a3a', occhi: 'tondi', sopracciglia: 'folte',
    sopra: { tipo: 'giacca', colore: '#f4f4f0', colore2: '#9cc6ea' }, sotto: { tipo: 'pantaloni', colore: '#4a5240' },
    scarpe: { tipo: 'anfibi', colore: '#3a2618' }, accessori: ['occhiali'] },
  signora: { pelle: 1, capelli: 'chignon', colCapelli: '#8a8a8a', occhi: 'ciglia',
    sopra: { tipo: 'maglione', colore: '#c96f8a', colore2: '#ffffff' }, sotto: { tipo: 'gonna', colore: '#4a5a8a' },
    scarpe: { tipo: 'anfibi', colore: '#6b1a1c' }, accessori: ['orecchini', 'borsa'] },
  signora2: { pelle: 2, capelli: 'caschetto', colCapelli: '#6b3f22', occhi: 'assonnati',
    sopra: { tipo: 'maglione', colore: '#7fae8c', colore2: '#ffffff' }, sotto: { tipo: 'gonna', colore: '#7a4a2a' },
    scarpe: { tipo: 'anfibi', colore: '#141414' }, accessori: ['occhiali'] },
  // nylon riots (2026-12-05): le clienti degli anni '40 in fila per le calze, gonna sotto il ginocchio e borsetta
  signora40: { pelle: 1, capelli: 'ricci', colCapelli: '#3a2210', occhi: 'ciglia',
    sopra: { tipo: 'maglione', colore: '#2f5a8a', colore2: '#f3ece2' }, sotto: { tipo: 'gonna', colore: '#3a3a44' },
    scarpe: { tipo: 'anfibi', colore: '#6b1a1c' }, accessori: ['orecchini', 'borsa'] },
  signora40b: { pelle: 3, capelli: 'chignon', colCapelli: '#1a1210', occhi: 'ciglia',
    sopra: { tipo: 'maglione', colore: '#b3121f', colore2: '#f3ece2' }, sotto: { tipo: 'gonna', colore: '#2b2b30' },
    scarpe: { tipo: 'anfibi', colore: '#141414' }, accessori: ['orecchini'] },
  signora40c: { pelle: 0, capelli: 'caschetto', colCapelli: '#c9a060', occhi: 'grandi',
    sopra: { tipo: 'maglione', colore: '#d9c49a', colore2: '#7a4a2a' }, sotto: { tipo: 'gonna', colore: '#5a3a2a' },
    scarpe: { tipo: 'anfibi', colore: '#4a2a1a' }, accessori: ['borsa'] },
  // storia del bomber (2026-12-03): "tu" col bomber verde salvia sulla felpa, il pilota col bomber e il casco in
  // mano no: capelli corti, pantaloni da volo; il pilota2 è il compagno di squadriglia
  tuBomber: { pelle: 2, capelli: 'ciuffo', colCapelli: '#2b1a10', occhi: 'furbi', sopracciglia: 'folte',
    sopra: { tipo: 'bomber', colore: '#5d6849', colore2: '#3f4636' }, sotto: { tipo: 'cargo', colore: '#2a2d36' },
    scarpe: { tipo: 'sneaker', colore: '#f7f7f7', colore2: '#1d1d1f' }, accessori: ['catenina'] },
  pilota: { pelle: 1, capelli: 'rasati', colCapelli: '#5a3a22', occhi: 'tondi', sopracciglia: 'folte',
    sopra: { tipo: 'bomber', colore: '#5d6849', colore2: '#3f4636' }, sotto: { tipo: 'cargo', colore: '#55603f' },
    scarpe: { tipo: 'anfibi', colore: '#1d1d1f' } },
  pilota2: { pelle: 4, capelli: 'corti', colCapelli: '#1a1210', occhi: 'sottili',
    sopra: { tipo: 'bomber', colore: '#5d6849', colore2: '#3f4636' }, sotto: { tipo: 'cargo', colore: '#55603f' },
    scarpe: { tipo: 'anfibi', colore: '#1d1d1f' }, accessori: ['occhialiSole'] },
  // 2026-12-05, i pantaloncini lunghi di Jordan: il campione col 23 e i pantaloncini larghi fino al ginocchio; i
  // giocatori di prima coi pantaloncini cortissimi e attillati (anni '80); l'arbitro; i tifosi
  campione: { pelle: 5, capelli: 'pelato', colCapelli: '#1a1210', occhi: 'furbi', sopracciglia: 'folte',
    sopra: { tipo: 'canotta', colore: '#ce1141', colore2: '#ffffff', stampa: 'numero', numero: '23' }, sotto: { tipo: 'pantaloncini', colore: '#ce1141', colore2: '#ffffff', lungo: true },
    scarpe: { tipo: 'alte', colore: '#1d1d1f', colore2: '#ce1141' } },
  cestista80: { pelle: 4, capelli: 'afro', colCapelli: '#160e0a', occhi: 'tondi',
    sopra: { tipo: 'canotta', colore: '#1f7a4a', colore2: '#ffffff', stampa: 'numero', numero: '33' }, sotto: { tipo: 'pantaloncini', colore: '#1f7a4a', colore2: '#ffffff', corti: true },
    scarpe: { tipo: 'alte', colore: '#f7f7f7', colore2: '#1f7a4a' } },
  cestista80b: { pelle: 0, capelli: 'ciuffo', colCapelli: '#c9a060', occhi: 'grandi', sopracciglia: 'folte',
    sopra: { tipo: 'canotta', colore: '#f2c230', colore2: '#4b2a86', stampa: 'numero', numero: '32' }, sotto: { tipo: 'pantaloncini', colore: '#f2c230', colore2: '#4b2a86', corti: true },
    scarpe: { tipo: 'alte', colore: '#f7f7f7', colore2: '#4b2a86' } },
  cestista80c: { pelle: 3, capelli: 'ricci', colCapelli: '#2b1a10', occhi: 'sottili',
    sopra: { tipo: 'canotta', colore: '#f7f5ef', colore2: '#1f7a4a', stampa: 'numero', numero: '11' }, sotto: { tipo: 'pantaloncini', colore: '#f7f5ef', colore2: '#1f7a4a', corti: true },
    scarpe: { tipo: 'alte', colore: '#f7f7f7', colore2: '#1f7a4a' } },
  arbitro: { pelle: 1, capelli: 'corti', colCapelli: '#5a3a22', occhi: 'sottili', sopracciglia: 'folte',
    sopra: { tipo: 'tshirt', colore: '#f4f4f4', colore2: '#1d1d1f', stampa: 'righe' }, sotto: { tipo: 'pantaloni', colore: '#1d1d1f' },
    scarpe: { tipo: 'sneaker', colore: '#1d1d1f', colore2: '#1d1d1f' } },
  tuBasket: { pelle: 1, capelli: 'ciuffo', colCapelli: '#4a2c1a', occhi: 'tondi',
    sopra: { tipo: 'canotta', colore: '#2a2d36', colore2: '#ffffff', stampa: 'numero', numero: '7' }, sotto: { tipo: 'pantaloncini', colore: '#2a2d36', colore2: '#ffffff', lungo: true },
    scarpe: { tipo: 'alte', colore: '#f7f7f7', colore2: '#e9463c' } },
  // 2026-12-08, la tuta gialla di Bruce Lee: il lottatore del film (tuta intera gialla con la riga nera, scarpe nere e
  // gialle), le due controfigure con la stessa tuta, la sposa di Kill Bill (bionda, stessa tuta), il regista
  lottatore: { pelle: 2, capelli: 'corti', colCapelli: '#0f0b08', occhi: 'sottili', sopracciglia: 'folte',
    sopra: { tipo: 'tuta', colore: '#f5c518', colore2: '#141414' }, sotto: { tipo: 'tuta', colore: '#f5c518', colore2: '#141414' },
    scarpe: { tipo: 'sneaker', colore: '#f5c518', colore2: '#141414' } },
  controfigura: { pelle: 2, capelli: 'ciuffo', colCapelli: '#1a1210', occhi: 'tondi', sopracciglia: 'folte',
    sopra: { tipo: 'tuta', colore: '#f5c518', colore2: '#141414' }, sotto: { tipo: 'tuta', colore: '#f5c518', colore2: '#141414' },
    scarpe: { tipo: 'sneaker', colore: '#f5c518', colore2: '#141414' } },
  controfigura2: { pelle: 3, capelli: 'rasati', colCapelli: '#1a1210', occhi: 'furbi',
    sopra: { tipo: 'tuta', colore: '#f5c518', colore2: '#141414' }, sotto: { tipo: 'tuta', colore: '#f5c518', colore2: '#141414' },
    scarpe: { tipo: 'sneaker', colore: '#f5c518', colore2: '#141414' } },
  sposa: { pelle: 0, capelli: 'lunghi', colCapelli: '#e9cf7a', occhi: 'ciglia', sopracciglia: 'sottili',
    sopra: { tipo: 'tuta', colore: '#f5c518', colore2: '#141414' }, sotto: { tipo: 'tuta', colore: '#f5c518', colore2: '#141414' },
    scarpe: { tipo: 'sneaker', colore: '#f5c518', colore2: '#141414' } },
  regista: { pelle: 1, capelli: 'corti', colCapelli: '#5a3a22', occhi: 'tondi', sopracciglia: 'folte', cappello: 'cappellino', colCappello: '#1d1d1f',
    sopra: { tipo: 'camicia', colore: '#e9e2d3', colore2: '#e9e2d3' }, sotto: { tipo: 'pantaloni', colore: '#4a3b2c' },
    scarpe: { tipo: 'stivali', colore: '#2a1b14' }, accessori: ['occhialiSole'] },
  // 2026-12-04, storia del buco in più delle sneakers: tu che corri al parco, scarpe da running blu come l'oggetto
  tuCorsa: { pelle: 1, capelli: 'ciuffo', colCapelli: '#4a2c1a', occhi: 'tondi',
    sopra: { tipo: 'tshirt', colore: '#ff5a3c', colore2: '#ffffff', stampa: null }, sotto: { tipo: 'pantaloncini', colore: '#1d2333' },
    scarpe: { tipo: 'sneaker', colore: '#2c6bed', colore2: '#f4f2ec' } },
  // 2026-12-04, storia dei sanculotti: il nobile in parrucca, marsina, culottes di seta e calze bianche; lo stesso nobile
  // dopo, coi pantaloni lunghi; i sanculotti col berretto frigio, la carmagnola, i pantaloni lunghi a righe e gli zoccoli
  nobile: { pelle: 0, capelli: 'parrucca', colCapelli: '#efeae0', occhi: 'sottili', sopracciglia: 'sottili',
    sopra: { tipo: 'marsina', colore: '#6fa8c9', colore2: '#f2e2b0' }, sotto: { tipo: 'culotte', colore: '#6fa8c9', calze: '#f6f2ea' },
    scarpe: { tipo: 'fibbia', colore: '#1b1b1f', colore2: '#c8262e' } },
  nobileLungo: { pelle: 0, capelli: 'parrucca', colCapelli: '#efeae0', occhi: 'sottili', sopracciglia: 'sottili',
    sopra: { tipo: 'marsina', colore: '#6fa8c9', colore2: '#f2e2b0' }, sotto: { tipo: 'pantaloni', colore: '#2f3548', colore2: '#f4f1ea', righe: true },
    scarpe: { tipo: 'fibbia', colore: '#1b1b1f', colore2: '#1b1b1f' } },
  sanculotto: { pelle: 2, capelli: 'rasati', colCapelli: '#3a2618', occhi: 'furbi', sopracciglia: 'folte', cappello: 'frigio', colCappello: '#c8262e',
    sopra: { tipo: 'carmagnola', colore: '#5a4636', colore2: '#f4f1ea' }, sotto: { tipo: 'pantaloni', colore: '#f1ece0', colore2: '#2f4f9a', righe: true },
    scarpe: { tipo: 'zoccoli', colore: '#a8743f' } },
  sanculotto2: { pelle: 4, capelli: 'rasati', colCapelli: '#1a1210', occhi: 'tondi', cappello: 'frigio', colCappello: '#b5202a',
    sopra: { tipo: 'carmagnola', colore: '#2f3f5f', colore2: '#f4f1ea' }, sotto: { tipo: 'pantaloni', colore: '#efe7d6', colore2: '#b5202a', righe: true },
    scarpe: { tipo: 'zoccoli', colore: '#8f6234' } },
  sanculotta: { pelle: 1, capelli: 'chignon', colCapelli: '#6b3f22', occhi: 'ciglia', cappello: 'frigio', colCappello: '#c8262e',
    sopra: { tipo: 'camicia', colore: '#f4f1ea', colore2: '#f4f1ea' }, sotto: { tipo: 'gonna', colore: '#3f5c8a' },
    scarpe: { tipo: 'zoccoli', colore: '#a8743f' } },
  // 2026-12-04, storia del vestito di carta: "tu" ragazza col caschetto che apre la busta e taglia il vestito; il
  // 2026-12-09, reel del colloquio ("impara a vestirti"): il candidato in giacca blu e camicia bianca, ma con le
  // sneaker grigie di fango; la selezionatrice col blazer bordeaux, la coda e gli occhiali
  tuColloquio: { pelle: 1, capelli: 'ciuffo', colCapelli: '#4a2c1a', occhi: 'tondi',
    sopra: { tipo: 'giacca', colore: '#24365f', colore2: '#ffffff', stampa: null }, sotto: { tipo: 'pantaloni', colore: '#24365f' },
    scarpe: { tipo: 'sneaker', colore: '#b8ad98', colore2: '#6b5238' } },
  selezionatrice: { pelle: 2, capelli: 'coda', colCapelli: '#2b1a10', occhi: 'ciglia', sopracciglia: 'sottili',
    sopra: { tipo: 'giacca', colore: '#7a2335', colore2: '#f4f1ea', stampa: null }, sotto: { tipo: 'pantaloni', colore: '#2a2a33' },
    scarpe: { tipo: 'tacchi', colore: '#1d1d1f' }, accessori: ['occhiali', 'orecchini'] },
  // dirigente della ditta della carta, anni Sessanta: giacca grigia, camicia bianca, occhiali, capelli con la riga
  tuCarta: { pelle: 2, capelli: 'caschetto', colCapelli: '#1f140c', occhi: 'ciglia', lentiggini: true,
    sopra: { tipo: 'tshirt', colore: '#f4f1ea', colore2: '#c8232c', stampa: 'cuore' }, sotto: { tipo: 'jeans', colore: '#41679e' },
    scarpe: { tipo: 'sneaker', colore: '#f7f7f7', colore2: '#c8232c' }, accessori: ['orecchini'] },
  dirigente: { pelle: 0, capelli: 'corti', colCapelli: '#3a2618', occhi: 'sottili', sopracciglia: 'folte',
    sopra: { tipo: 'giacca', colore: '#6b7280', colore2: '#ffffff' }, sotto: { tipo: 'pantaloni', colore: '#4b5160' },
    scarpe: { tipo: 'stivali', colore: '#2a1b14' }, accessori: ['occhiali'] },
  // 2026-12-04, storia del nero vietato: "tu" con la felpa nera, il pirata (tricorno, benda, giacca rossa), il tintore
  // con le maniche tirate su e il grembiule scuro, il re col mantello cremisi e la corona, la guardia in giubba rossa
  tuNero: { pelle: 1, capelli: 'ciuffo', colCapelli: '#4a2c1a', occhi: 'tondi',
    sopra: { tipo: 'felpa', colore: '#17161b', colore2: '#2a2830', stampa: null }, sotto: { tipo: 'jeans', colore: '#2b3f66' },
    scarpe: { tipo: 'sneaker', colore: '#f4f2ec', colore2: '#17161b' } },
  pirata: { pelle: 2, capelli: 'lunghi', colCapelli: '#1a1210', occhi: 'furbi', sopracciglia: 'folte', cappello: 'tricorno', colCappello: '#1b1a1f', colCappello2: '#d9a93a',
    sopra: { tipo: 'marsina', colore: '#9e2430', colore2: '#f1ead8' }, sotto: { tipo: 'pantaloni', colore: '#3b3026' },
    scarpe: { tipo: 'stivali', colore: '#2a1b14' }, accessori: ['benda', 'orecchini'] },
  tintore: { pelle: 3, capelli: 'corti', colCapelli: '#2a1a10', occhi: 'tondi', sopracciglia: 'folte', cappello: 'berretto', colCappello: '#5a4636',
    sopra: { tipo: 'camicia', colore: '#e9e2d3', colore2: '#e9e2d3' }, sotto: { tipo: 'pantaloni', colore: '#2a2630' },
    scarpe: { tipo: 'zoccoli', colore: '#8f6234' } },
  re: { pelle: 0, capelli: 'ricci', colCapelli: '#17110d', occhi: 'sottili', sopracciglia: 'folte', cappello: 'corona', colCappello: '#a3142a',
    sopra: { tipo: 'marsina', colore: '#8e1430', colore2: '#f2e2b0' }, sotto: { tipo: 'culotte', colore: '#8e1430', calze: '#f6f2ea' },
    scarpe: { tipo: 'fibbia', colore: '#1b1b1f', colore2: '#c8262e' }, accessori: ['catenina'] },
  // 2026-12-04, storia delle Clarks in Giamaica: "tu" con le Wallabee, il poliziotto giamaicano (divisa blu scuro, fascia
  // rossa sul berretto), i rude boy col pork pie e il completo stretto, la ragazza alla festa, il rapper di New York
  // con le Wallabee tinte
  tuClarks: { pelle: 1, capelli: 'ciuffo', colCapelli: '#4a2c1a', occhi: 'tondi',
    sopra: { tipo: 'felpa', colore: '#2f5f4a', colore2: '#f4f1ea', stampa: null }, sotto: { tipo: 'jeans', colore: '#41679e' },
    scarpe: { tipo: 'wallabee', colore: '#c68b4e', colore2: '#d79b4f' } },
  poliziotto: { pelle: 5, capelli: 'rasati', colCapelli: '#120b08', occhi: 'sottili', sopracciglia: 'folte', cappello: 'visiera', colCappello: '#1b2440', colCappello2: '#c4202c',
    sopra: { tipo: 'camicia', colore: '#2a3557', colore2: '#2a3557' }, sotto: { tipo: 'pantaloni', colore: '#161c30' },
    scarpe: { tipo: 'stivali', colore: '#101012' } },
  rudeBoy: { pelle: 5, capelli: 'rasati', colCapelli: '#120b08', occhi: 'furbi', sopracciglia: 'folte', cappello: 'porkpie', colCappello: '#26262b', colCappello2: '#c9a23a',
    sopra: { tipo: 'giacca', colore: '#2b2e36', colore2: '#f4f1ea' }, sotto: { tipo: 'pantaloni', colore: '#2b2e36' },
    scarpe: { tipo: 'wallabee', colore: '#c68b4e', colore2: '#d79b4f' }, accessori: ['occhialiSole'] },
  rudeBoy2: { pelle: 4, capelli: 'corti', colCapelli: '#1a1210', occhi: 'tondi', cappello: 'porkpie', colCappello: '#7a6a52', colCappello2: '#1d1d1f',
    sopra: { tipo: 'camicia', colore: '#f2efe6', colore2: '#2b2e36' }, sotto: { tipo: 'pantaloni', colore: '#4a3b2c' },
    scarpe: { tipo: 'wallabee', colore: '#d8c4a0', colore2: '#d79b4f' } },
  rudeGirl: { pelle: 5, capelli: 'ricci', colCapelli: '#120b08', occhi: 'ciglia',
    sopra: { tipo: 'camicia', colore: '#f6d36b', colore2: '#2f8f4a' }, sotto: { tipo: 'gonna', colore: '#2f8f4a' },
    scarpe: { tipo: 'wallabee', colore: '#c68b4e', colore2: '#d79b4f' }, accessori: ['orecchini'] },
  rapperNY: { pelle: 5, capelli: 'rasati', colCapelli: '#120b08', occhi: 'furbi', sopracciglia: 'folte', cappello: 'cappellino', colCappello: '#1d1d1f', colCappello2: '#e8b84a',
    sopra: { tipo: 'felpa', colore: '#e8b84a', colore2: '#1d1d1f', stampa: null }, sotto: { tipo: 'jeans', colore: '#2b3f66' },
    scarpe: { tipo: 'wallabee', colore: '#3f6fd8', colore2: '#d79b4f' }, accessori: ['catenina'] },
  conduttore: { pelle: 2, capelli: 'corti', colCapelli: '#1f140c', occhi: 'tondi', sopracciglia: 'folte',
    sopra: { tipo: 'giacca', colore: '#2b3a67', colore2: '#ffffff' }, sotto: { tipo: 'pantaloni', colore: '#2b3a67' },
    scarpe: { tipo: 'stivali', colore: '#1d1d1f' } },
  // 2026-12-05, storia dei jeans tirati dai muli: il direttore dell'emporio di Maui negli anni '40 (camicia chiara con
  // le maniche, pantaloni color kaki, cappello di paglia a tesa corta) e l'impiegato dell'azienda a San Francisco
  gestore: { pelle: 1, capelli: 'corti', colCapelli: '#3a2618', occhi: 'tondi', sopracciglia: 'folte', cappello: 'porkpie', colCappello: '#e3cf9a', colCappello2: '#7a3b22',
    sopra: { tipo: 'camicia', colore: '#f3ecd8', colore2: '#f3ecd8' }, sotto: { tipo: 'pantaloni', colore: '#b59a6a' },
    scarpe: { tipo: 'stivali', colore: '#5b3720' } },
  impiegato: { pelle: 0, capelli: 'corti', colCapelli: '#2a1a10', occhi: 'sottili', sopracciglia: 'folte',
    sopra: { tipo: 'giacca', colore: '#5a4a3a', colore2: '#ffffff' }, sotto: { tipo: 'pantaloni', colore: '#4a3d30' },
    scarpe: { tipo: 'stivali', colore: '#2a1b14' }, accessori: ['occhiali'] },
  // 2026-12-10, reel dell'ultimo bottone ("Stai ancora…?", filone errore-tu): "tu" al matrimonio in completo blu con
  // TUTTI i bottoni chiusi (la X di pieghe), lo zio sarto col metro e la giacca giusta (solo quello sopra), lo sposo,
  // due invitate. Cambio sul copione: {"parola": "…", "sopra": {"bottoni": "sopra"}} sbottona quello in basso.
  tuMatrimonio: { pelle: 1, capelli: 'ciuffo', colCapelli: '#4a2c1a', occhi: 'tondi',
    sopra: { tipo: 'giacca', colore: '#2c3e6b', colore2: '#ffffff', stampa: null, bottoni: 'tutti' }, sotto: { tipo: 'pantaloni', colore: '#2c3e6b' },
    scarpe: { tipo: 'stivali', colore: '#1d1410' } },
  // 2026-12-15, serie a puntate "La cena dai genitori di lei" (voto A/B): le due scelte addosso a te, con la stessa
  // faccia del "tu" di casa (felpa grigia). A = giacca blu, cravatta bordeaux, pantaloni del completo e scarpe di pelle;
  // B = camicia bianca, jeans scuri e sneaker bianche pulite. Giulia, e suo padre il sarto (gilet, metro, occhiali).
  tuCravatta: { pelle: 1, capelli: 'ciuffo', colCapelli: '#4a2c1a', occhi: 'tondi',
    sopra: { tipo: 'giacca', colore: '#22314f', colore2: '#ffffff', stampa: null, bottoni: 'sopra', cravatta: '#8a1f2b' }, sotto: { tipo: 'pantaloni', colore: '#22314f' },
    scarpe: { tipo: 'stivali', colore: '#3a2216' } },
  tuCamicia: { pelle: 1, capelli: 'ciuffo', colCapelli: '#4a2c1a', occhi: 'tondi',
    sopra: { tipo: 'camicia', colore: '#f7f6f2', colore2: '#ffffff', stampa: null }, sotto: { tipo: 'jeans', colore: '#24324f' },
    scarpe: { tipo: 'sneaker', colore: '#f7f7f7', colore2: '#f7f7f7' } },
  // parte 2 (2026-12-16): il nuovo bivio per il matrimonio della sorella di lei. A = abito blu (più chiaro del navy di
  // tuCravatta, che di sera sembrava nero), B = abito nero; stessa camicia bianca e cravatta bordeaux.
  tuAbitoBlu: { pelle: 1, capelli: 'ciuffo', colCapelli: '#4a2c1a', occhi: 'tondi',
    sopra: { tipo: 'giacca', colore: '#2f55a4', colore2: '#ffffff', stampa: null, bottoni: 'sopra', cravatta: '#8a1f2b' }, sotto: { tipo: 'pantaloni', colore: '#2f55a4' },
    scarpe: { tipo: 'stivali', colore: '#3a2216' } },
  tuAbitoNero: { pelle: 1, capelli: 'ciuffo', colCapelli: '#4a2c1a', occhi: 'tondi',
    sopra: { tipo: 'giacca', colore: '#141418', colore2: '#ffffff', stampa: null, bottoni: 'sopra', cravatta: '#8a1f2b' }, sotto: { tipo: 'pantaloni', colore: '#141418' },
    scarpe: { tipo: 'stivali', colore: '#0f0f10' } },
  giulia: { pelle: 1, capelli: 'lunghi', colCapelli: '#3a2618', occhi: 'ciglia', sopracciglia: 'sottili',
    sopra: { tipo: 'maglione', colore: '#e9a3b4', colore2: '#ffffff', stampa: null }, sotto: { tipo: 'jeans', colore: '#3e5f95' },
    scarpe: { tipo: 'sneaker', colore: '#f7f7f7', colore2: '#e9a3b4' }, accessori: ['orecchini'] },
  padreGiulia: { pelle: 1, capelli: 'corti', colCapelli: '#b9b9b9', occhi: 'sottili', sopracciglia: 'folte',
    sopra: { tipo: 'camicia', colore: '#e8eef6', colore2: '#ffffff', stampa: null }, sotto: { tipo: 'pantaloni', colore: '#3b3f4a' },
    scarpe: { tipo: 'stivali', colore: '#2a1b14' }, accessori: ['occhiali'] },
  // parte 2 rifatta (2026-12-16): il padre sarto apre la porta in giacca grigia e cravatta (lui è il padrone di casa)
  padreGiacca: { pelle: 1, capelli: 'corti', colCapelli: '#b9b9b9', occhi: 'sottili', sopracciglia: 'folte',
    sopra: { tipo: 'giacca', colore: '#5b5f6a', colore2: '#ffffff', stampa: null, bottoni: 'sopra', cravatta: '#1f3a6b' }, sotto: { tipo: 'pantaloni', colore: '#3b3f4a' },
    scarpe: { tipo: 'stivali', colore: '#2a1b14' }, accessori: ['occhiali'] },
  zioSarto: { pelle: 0, capelli: 'corti', colCapelli: '#9a9a9a', occhi: 'sottili', sopracciglia: 'folte',
    sopra: { tipo: 'giacca', colore: '#6b4a32', colore2: '#f4f1ea', stampa: null, bottoni: 'sopra' }, sotto: { tipo: 'pantaloni', colore: '#3b2c22' },
    scarpe: { tipo: 'stivali', colore: '#2a1b14' }, accessori: ['occhiali'] },
  sposo: { pelle: 2, capelli: 'corti', colCapelli: '#1f140c', occhi: 'tondi', sopracciglia: 'folte',
    sopra: { tipo: 'giacca', colore: '#18181c', colore2: '#ffffff', stampa: null, bottoni: 'sopra' }, sotto: { tipo: 'pantaloni', colore: '#18181c' },
    scarpe: { tipo: 'stivali', colore: '#0f0f10' } },
  invitata: { pelle: 3, capelli: 'chignon', colCapelli: '#1a1210', occhi: 'ciglia', sopracciglia: 'sottili',
    sopra: { tipo: 'canotta', colore: '#5aa88f' }, sotto: { tipo: 'gonna', colore: '#5aa88f' },
    scarpe: { tipo: 'tacchi', colore: '#d9b25a' }, accessori: ['orecchini'] },
  invitata2: { pelle: 0, capelli: 'lunghi', colCapelli: '#a8642c', occhi: 'ciglia', sopracciglia: 'sottili',
    sopra: { tipo: 'canotta', colore: '#e98a6f' }, sotto: { tipo: 'gonna', colore: '#e98a6f' },
    scarpe: { tipo: 'tacchi', colore: '#f4f1ea' }, accessori: ['orecchini', 'borsa'] },
  // 2026-12-10, reel del mantello giallo al Met Gala (filone famosi): la star è un avatar nostro, NON la sua faccia
  // (nome solo nella voce); abitino rosa corto e copricapo dorato, il mantello è l'oggetto `mantello`. Gli assistenti
  // in nero che reggono lo strascico, i fotografi sono nel set `metgala`.
  star: { pelle: 3, capelli: 'chignon', colCapelli: '#1a1210', occhi: 'ciglia', sopracciglia: 'sottili', cappello: 'corona', colCappello: '#d9a93a',
    sopra: { tipo: 'canotta', colore: '#f2a7b8' }, sotto: { tipo: 'gonna', colore: '#f2a7b8' },
    scarpe: { tipo: 'tacchi', colore: '#d9a93a' }, accessori: ['orecchini', 'catenina'] },
  assistente: { pelle: 1, capelli: 'corti', colCapelli: '#2a1a10', occhi: 'tondi',
    sopra: { tipo: 'giacca', colore: '#15151a', colore2: '#15151a', stampa: null }, sotto: { tipo: 'pantaloni', colore: '#15151a' },
    scarpe: { tipo: 'stivali', colore: '#0f0f10' } },
  assistente2: { pelle: 2, capelli: 'coda', colCapelli: '#1a1210', occhi: 'ciglia',
    sopra: { tipo: 'giacca', colore: '#15151a', colore2: '#15151a', stampa: null }, sotto: { tipo: 'pantaloni', colore: '#15151a' },
    scarpe: { tipo: 'stivali', colore: '#0f0f10' } },
  giornalista: { pelle: 0, capelli: 'caschetto', colCapelli: '#e7c25a', occhi: 'ciglia', sopracciglia: 'sottili',
    sopra: { tipo: 'giacca', colore: '#c8262e', colore2: '#15151a', stampa: null }, sotto: { tipo: 'pantaloni', colore: '#15151a' },
    scarpe: { tipo: 'tacchi', colore: '#15151a' }, accessori: ['telefono'] },
};

const COLORI = ['#e9463c', '#2f6fd1', '#f6d36b', '#2f8f6b', '#c7a6f0', '#f29ab8', '#1d1d1f', '#ffffff', '#9aa3ad', '#f5a66b'];
const COL_CAPELLI = ['#1a1210', '#3a2618', '#6b3f22', '#a8642c', '#e7c25a', '#8a8a8a', '#d8506a'];

// Comparse: un personaggio diverso per ogni seed, sempre con pezzi della libreria
export function casuale(seed = 1) {
  const r = rnd(seed * 7919 + 13), pick = (a) => a[Math.floor(r() * a.length)];
  const sotto = pick(SOTTO);
  return {
    pelle: Math.floor(r() * 6), capelli: pick(CAPELLI.filter((c) => c !== 'pelato')), colCapelli: pick(COL_CAPELLI),
    occhi: pick(['tondi', 'ciglia', 'sottili', 'assonnati', 'furbi', 'grandi']),
    cappello: r() < 0.2 ? pick(['cappellino', 'cappellinoRovescio', 'berretto']) : null, colCappello: pick(COLORI),
    sopra: { tipo: pick(SOPRA), colore: pick(COLORI), colore2: pick(COLORI), stampa: r() < 0.5 ? pick(STAMPE) : null },
    sotto: { tipo: sotto, colore: sotto === 'jeans' ? pick(['#3e5f95', '#2b3f66', '#6f8fbf']) : pick(COLORI), colore2: '#ffffff' },
    scarpe: { tipo: pick(['sneaker', 'alte', 'anfibi', 'crocs', 'stivali']), colore: pick(COLORI), colore2: pick(COLORI) },
    accessori: r() < 0.3 ? [pick(['occhiali', 'occhialiSole', 'cuffie', 'catenina', 'zaino'])] : [],
  };
}
