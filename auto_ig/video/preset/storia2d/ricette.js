// PRESET storia2d — personaggi pronti (def di persona.js). Nel copione: {chi: 'tu'} oppure {chi: 'x', def: {...}}.
// `vesti` nella scena cambia solo i capi: {chi: 'tu', vesti: {sopra: 'camicia', economica: false}}.
export const RICETTE = {
  // reel mamme contro figlie (2027-01-04): la mamma di lei, un'altra mamma elegante, due figlie in felpa, il cameriere
  mamma1:       { corpo: 'lei', taglio: 'caschetto', colCapelli: '#4a2a1a', occhi: '#5b3a1c', labbra: '#b8283e', pelle: 1, sopra: 'maglia', colSopra: '#f6ead6', giacca: '#a8284a', perle: true,
                  sotto: 'gonna', colSotto: '#2c2440', scarpe: 'tacchi', colScarpe: '#a8284a', borsa: '#e0b04a', seme: 140 },
  mamma2:       { corpo: 'lei', taglio: 'caschetto', colCapelli: '#c8924a', occhi: '#4a6a5a', labbra: '#c8485a', pelle: 0, sopra: 'pois', colSopra: '#1f6a6a', cintura: '#e0b04a', occhiali: '#6b2230', scarpe: 'tacchi', seme: 141 },
  figlia1:      { capelli: 'coda', colCapelli: '#c8883a', pelle: 0, sopra: 'felpa', colSopra: '#8d93a8', sciupata: true, sotto: 'tuta', colSotto: '#6a7088', scarpe: 'sneaker', seme: 142 },
  figlia2:      { capelli: 'lunghi', colCapelli: '#1c120c', pelle: 2, sopra: 'felpa', colSopra: '#4fa89a', sotto: 'tuta', colSotto: '#3a3f58', scarpe: 'sneaker', seme: 143 },
  cameriere:    { capelli: 'ciuffo', colCapelli: '#2a1810', pelle: 2, sopra: 'giacca', colSopra: '#f6f2ea', sotto2: '#ffffff', papillon: '#1e1b24', sotto: 'chino', colSotto: '#1e1b24', scarpe: 'elegante', barba: '#2a1810', seme: 144 },
  // LA PROTAGONISTA FISSA (Antonio, 2026-12-21): bruna, capelli lunghi mossi, street-chic. Il suo look di base:
  // canotta corta a costine, jeans a vita alta a gamba larga, blazer oversize, sneaker bianche, borsetta.
  lei:          { corpo: 'lei', pelle: 1, colCapelli: '#2a1810', occhi: '#5b3a1c', labbra: '#c2384e', sopra: 'crop', colSopra: '#f4efe6',
                  giacca: '#2b2b33', sotto: 'jeans', colSotto: '#6f8fc0', scarpe: 'sneaker', borsa: '#8a3b2a', seme: 30 },
  // reel del primo appuntamento al bar (2026-12-22): lui arriva in felpa e jeans, il barista, due clienti in jeans
  lui:          { capelli: 'ciuffo', colCapelli: '#3a2416', pelle: 1, sopra: 'felpa', colSopra: '#5d7a8c', sotto: 'jeans', colSotto: '#34507a', scarpe: 'sneaker', seme: 31 },
  barista:      { capelli: 'corto', colCapelli: '#1c120c', pelle: 2, sopra: 'camicia', colSopra: '#1e1b24', barba: '#2a1a12', sotto: 'jeans', colSotto: '#2a2c36', scarpe: 'derby', seme: 32 },
  cliente1:     { capelli: 'coda', colCapelli: '#c8a15a', pelle: 0, sopra: 'tshirt', colSopra: '#e9b949', sotto: 'jeans', colSotto: '#5a7bb0', scarpe: 'sneaker', seme: 33 },
  cliente2:     { capelli: 'corto', colCapelli: '#2b1a10', pelle: 3, sopra: 'tshirt', colSopra: '#3f9a5c', sotto: 'jeans', colSotto: '#2c3a5c', scarpe: 'sneaker', seme: 34 },
  // reel dell'ex al supermercato (2026-12-24): l'ex col cappotto, la ragazza nuova vestita benissimo, la cassiera
  ex:           { capelli: 'corto', colCapelli: '#5a3a22', pelle: 1, sopra: 'giacca', colSopra: '#b08a5a', sotto2: '#1e1b24', sotto: 'jeans', colSotto: '#2c3a5c', scarpe: 'derby', seme: 35 },
  nuova:        { capelli: 'lunghi', colCapelli: '#d8b46a', pelle: 0, sopra: 'giacca', colSopra: '#7a2440', sotto2: '#f4ecdc', sotto: 'chino', colSotto: '#2a2c36', scarpe: 'derby', seme: 36 },
  cassiera:     { capelli: 'coda', colCapelli: '#1c120c', pelle: 3, sopra: 'polo', colSopra: '#c8232c', sotto: 'chino', seme: 37 },
  // reel della cena dai suoi (2026-12-24): la madre col tuo stesso vestito a pois, il padre, la nonna
  suocera:      { corpo: 'lei', taglio: 'caschetto', colCapelli: '#b98a5a', occhi: '#4a6a5a', labbra: '#a83246', pelle: 0, sopra: 'pois', colSopra: '#d3202f',
                  giacca: null, borsa: null, scarpe: 'tacchi', occhiali: true, perle: true, orecchini: false, seme: 40 },
  suocero:      { capelli: 'calvo', pelle: 1, sopra: 'maglione', colSopra: '#2f5d4a', barba: '#9a9a9a', occhiali: true, sotto: 'chino', colSotto: '#4a4038', scarpe: 'derby', seme: 41 },
  nonna:        { capelli: 'coda', colCapelli: '#dcd6d0', pelle: 0, sopra: 'maglione', colSopra: '#8a6bb0', occhiali: '#3a2a5a', sotto: 'chino', colSotto: '#4a4058', scarpe: 'derby', seme: 42 },
  // reel di Capodanno in casa (2026-12-24): tutti comodi e in calzini
  amicafesta:   { capelli: 'coda', colCapelli: '#d8a04a', pelle: 0, sopra: 'felpa', colSopra: '#ff8a5c', sotto: 'tuta', colSotto: '#5a6480', scalzo: true, colCalze: '#ffd23f', seme: 50 },
  amico1:       { capelli: 'ciuffo', colCapelli: '#2b1a10', pelle: 2, sopra: 'maglione', motivo: 'renna', colSopra: '#2f7a5a', sotto: 'tuta', colSotto: '#3a4058', scalzo: true, colCalze: '#e0476e', seme: 51 },
  amica2:       { capelli: 'lunghi', colCapelli: '#16100c', pelle: 3, sopra: 'felpa', colSopra: '#6fa8dc', sotto: 'jeans', colSotto: '#34507a', scalzo: true, colCalze: '#8affb0', seme: 52 },
  // reel della pista di pattinaggio (2026-12-26): lui che filma, la bambina che la rialza
  tipo:         { capelli: 'ciuffo', colCapelli: '#3a2416', pelle: 1, sopra: 'felpa', colSopra: '#2f8a6a', sotto: 'jeans', colSotto: '#2c3a5c', scarpe: 'pattini', inMano: 'telefono', seme: 70 },
  bambina:      { capelli: 'coda', colCapelli: '#d8a04a', pelle: 0, sopra: 'maglione', colSopra: '#ff6fa8', sotto: 'tuta', colSotto: '#5a4a9a', scarpe: 'pattini', seme: 71 },
  // reel single contro fidanzati (2027-01-03): i single sempre in tiro, i fidanzati con la tuta di coppia
  single1:      { capelli: 'ciuffo', colCapelli: '#1c120c', pelle: 2, sopra: 'giacca', colSopra: '#8a1f3e', sotto2: '#1e1b24', sotto: 'chino', colSotto: '#1e1b24', scarpe: 'elegante', colScarpe: '#1e1b24', barba: '#1c120c', seme: 130 },
  single2:      { corpo: 'lei', taglio: 'caschetto', colCapelli: '#e0b25a', occhi: '#3a6a8a', labbra: '#d3202f', pelle: 0, sopra: 'abito', colSopra: '#0f7a78', giacca: null, borsa: null, scarpe: 'tacchi', orecchini: true, seme: 131 },
  fid1:         { capelli: 'corto', colCapelli: '#7a4422', pelle: 1, sopra: 'felpa', colSopra: '#ff7fae', sotto: 'tuta', colSotto: '#ff7fae', mezzocuore: 's', scarpe: 'sneaker', seme: 132 },
  fid2:         { capelli: 'coda', colCapelli: '#b8502a', pelle: 0, sopra: 'felpa', colSopra: '#ff7fae', sotto: 'tuta', colSotto: '#ff7fae', mezzocuore: 'd', scarpe: 'sneaker', seme: 133 },
  // reel ricchi contro poveri (2026-12-31): maglione bucato carissimo contro vestito buono del mercato
  ricco1:       { capelli: 'ciuffo', colCapelli: '#6b3a1c', pelle: 2, sopra: 'maglione', colSopra: '#b9a68c', buchi: true, sotto: 'jeans', colSotto: '#7f93b8', scarpe: 'sneaker', seme: 120 },
  ricca2:       { capelli: 'lunghi', colCapelli: '#1a1210', pelle: 1, sopra: 'maglione', colSopra: '#7d8fa8', buchi: true, sotto: 'chino', colSotto: '#d8c8a8', scarpe: 'sneaker', occhiali: true, seme: 121 },
  povero1:      { capelli: 'corto', colCapelli: '#2a1810', pelle: 1, sopra: 'giacca', colSopra: '#2f8a6a', sotto2: '#ffffff', papillon: '#e0344a', sotto: 'chino', colSotto: '#2a3a4e', scarpe: 'elegante', colScarpe: '#8a4a24', seme: 122 },
  povera2:      { corpo: 'lei', taglio: 'caschetto', colCapelli: '#a8582a', occhi: '#3a6a4a', labbra: '#d3202f', pelle: 2, sopra: 'abito', colSopra: '#4a5ae0', giacca: null, borsa: null, scarpe: 'tacchi', orecchini: true, seme: 123 },
  padrona:      { capelli: 'coda', colCapelli: '#e4dfe0', pelle: 0, sopra: 'maglione', colSopra: '#d8b8a0', buchi: true, sotto: 'chino', colSotto: '#5a4a5e', scarpe: 'sneaker', occhiali: '#3a2a5a', seme: 124 },
  // reel nord contro sud (2026-12-30): piumino nero contro vestito buono
  nord1:        { capelli: 'corto', colCapelli: '#2a1810', pelle: 1, sopra: 'felpa', colSopra: '#6f7480', piumino: '#34343f', sotto: 'jeans', colSotto: '#4a5878', scarpe: 'sneaker', occhiali: true, seme: 110 },
  nord2:        { capelli: 'coda', colCapelli: '#8a4a24', pelle: 2, sopra: 'felpa', colSopra: '#6f7480', piumino: '#34343f', sotto: 'jeans', colSotto: '#4a5878', scarpe: 'sneaker', seme: 111 },
  sud1:         { capelli: 'ciuffo', colCapelli: '#4a2a18', pelle: 1, sopra: 'giacca', colSopra: '#2f5ab0', sotto2: '#ffffff', cravatta: '#e0344a', sotto: 'chino', colSotto: '#f0e2c4', scarpe: 'elegante', colScarpe: '#8a4a24', barba: '#2a1a12', seme: 112 },
  sud2:         { corpo: 'lei', taglio: 'caschetto', colCapelli: '#a8582a', occhi: '#3a6a4a', labbra: '#d3202f', pelle: 0, sopra: 'abito', colSopra: '#d3264a', giacca: null, borsa: null, scarpe: 'tacchi', orecchini: true, seme: 113 },
  nonnasud:     { capelli: 'coda', colCapelli: '#e4dfe0', pelle: 1, sopra: 'giacca', colSopra: '#7a3a8a', sotto2: '#fff0d8', sotto: 'chino', colSotto: '#4a2a5a', scarpe: 'elegante', occhiali: '#3a2a5a', sciarpa: '#ffb02e', seme: 114 },
  // reel tecnico contro liceo (2026-12-29): i due del tecnico in tuta da lavoro, i tre del liceo vestiti identici
  tecnico1:     { capelli: 'corto', colCapelli: '#1c120c', pelle: 1, sopra: 'camicia', colSopra: '#2f62c0', sotto: 'chino', colSotto: '#2f62c0', tutalavoro: true, unto: 1, scarpe: 'derby', colScarpe: '#8a5a34', barba: '#2a1a12', seme: 94 },
  tecnico2:     { capelli: 'coda', colCapelli: '#c2562a', pelle: 0, sopra: 'camicia', colSopra: '#2f62c0', sotto: 'chino', colSotto: '#2f62c0', tutalavoro: true, unto: 0.5, scarpe: 'derby', colScarpe: '#8a5a34', seme: 95 },
  liceo1:       { capelli: 'ciuffo', colCapelli: '#6b3a1c', pelle: 1, sopra: 'felpa', colSopra: '#ead9bc', sotto: 'jeans', colSotto: '#7f9fd0', sciarpa: '#2f8a5a', scarpe: 'sneaker', seme: 96 },
  liceo2:       { capelli: 'lunghi', colCapelli: '#e0b25a', pelle: 1, sopra: 'felpa', colSopra: '#ead9bc', sotto: 'jeans', colSotto: '#7f9fd0', sciarpa: '#2f8a5a', scarpe: 'sneaker', seme: 97 },
  liceo3:       { capelli: 'corto', colCapelli: '#16100c', pelle: 3, sopra: 'felpa', colSopra: '#ead9bc', sotto: 'jeans', colSotto: '#7f9fd0', sciarpa: '#2f8a5a', scarpe: 'sneaker', occhiali: true, seme: 98 },
  sposo:        { capelli: 'ciuffo', colCapelli: '#2a1810', pelle: 2, sopra: 'giacca', colSopra: '#23263a', sotto2: '#ffffff', cravatta: '#c89a3a', sotto: 'chino', colSotto: '#23263a', scarpe: 'elegante', seme: 99 },
  sposa:        { corpo: 'lei', taglio: 'caschetto', colCapelli: '#a8582a', occhi: '#3a6a4a', labbra: '#c2384e', pelle: 0, sopra: 'abito', colSopra: '#fdf6f4', giacca: null, borsa: null, scarpe: 'tacchi', orecchini: true, seme: 100 },
  // reel classico contro scientifico (2026-12-28): le due fazioni, due per parte
  classico1:    { capelli: 'ciuffo', colCapelli: '#2a1810', pelle: 0, sopra: 'camicia', colSopra: '#7fa8e8', pigiama: true, sotto: 'tuta', colSotto: '#7fa8e8', cappotto: '#b5793f', sciarpa: '#a8252f', scarpe: 'derby', seme: 90 },
  classico2:    { capelli: 'lunghi', colCapelli: '#8a3a1c', pelle: 0, sopra: 'camicia', colSopra: '#f08aa8', pigiama: true, sotto: 'tuta', colSotto: '#f08aa8', cappotto: '#4a4f6a', sciarpa: '#e0a53a', occhiali: '#5a2a1c', scarpe: 'derby', seme: 91 },
  scientifico1: { capelli: 'corto', colCapelli: '#1c120c', pelle: 2, sopra: 'felpa', colSopra: '#7c8f5a', sciupata: true, sotto: 'tuta', colSotto: '#3a4058', scarpe: 'sneaker', occhiali: true, seme: 92 },
  scientifico2: { capelli: 'coda', colCapelli: '#d8a04a', pelle: 1, sopra: 'felpa', colSopra: '#7a6a9a', sciupata: true, sotto: 'jeans', colSotto: '#34507a', scarpe: 'sneaker', seme: 93 },
  // reel del primo giorno di lavoro (2026-12-27): i colleghi comodi e la capa vera, in jeans e sneaker
  capa:         { corpo: 'lei', taglio: 'caschetto', colCapelli: '#e0b25a', occhi: '#3a6a8a', labbra: '#c2384e', pelle: 0, sopra: 'maglia', colSopra: '#2fa08a',
                  giacca: null, borsa: null, sotto: 'jeans', colSotto: '#4a6aa8', scarpe: 'sneaker', occhiali: '#2a2436', orecchini: true, seme: 80 },
  leidietro:    { corpo: 'lei', di_spalle: true, pelle: 1, colCapelli: '#2a1810', sopra: 'maglia', colSopra: '#f4efe6', giacca: '#b0264a', sotto: 'gonna', colSotto: '#b0264a', scarpe: 'tacchi', borsa: null, seme: 30 },   // lei allo specchio, vista da dietro
  collega1:     { capelli: 'ciuffo', colCapelli: '#b8622a', pelle: 0, sopra: 'felpa', colSopra: '#6fb84f', sotto: 'jeans', colSotto: '#34507a', scarpe: 'sneaker', barba: '#a8581f', seme: 81 },
  collega2:     { capelli: 'lunghi', colCapelli: '#1a1210', pelle: 3, sopra: 'felpa', colSopra: '#ff9f43', sotto: 'jeans', colSotto: '#5a7bb0', scarpe: 'sneaker', seme: 82 },
  collega3:     { capelli: 'corto', colCapelli: '#2b1a10', pelle: 2, sopra: 'felpa', colSopra: '#8a7be0', sotto: 'jeans', colSotto: '#2c3a5c', scarpe: 'sneaker', occhiali: true, seme: 83 },
  // reel del primo giorno nella scuola nuova (2026-12-25): i compagni, tutti comodi
  madre:        { corpo: 'lei', taglio: 'caschetto', colCapelli: '#6b3a22', occhi: '#5b3a1c', labbra: '#b8465a', pelle: 1, sopra: 'maglia', colSopra: '#d98a2f',
                  giacca: null, borsa: null, sotto: 'jeans', colSotto: '#3a4a78', scarpe: 'sneaker', occhiali: true, orecchini: false, seme: 63 },
  compagno1:    { capelli: 'ciuffo', colCapelli: '#6b3a1c', pelle: 0, sopra: 'felpa', colSopra: '#4f8fe0', sotto: 'tuta', colSotto: '#3a4058', scarpe: 'sneaker', seme: 60 },
  compagna1:    { capelli: 'coda', colCapelli: '#16100c', pelle: 3, sopra: 'felpa', colSopra: '#ffc23f', sotto: 'jeans', colSotto: '#5a7bb0', scarpe: 'sneaker', seme: 61 },
  compagno2:    { capelli: 'corto', colCapelli: '#1c120c', pelle: 2, sopra: 'felpa', colSopra: '#e0565e', sotto: 'jeans', colSotto: '#2c3a5c', scarpe: 'sneaker', seme: 62 },
  tu:           { capelli: 'ciuffo', colCapelli: '#2b1a10', pelle: 1, sopra: 'felpa', colSopra: '#7c8593', economica: true, sotto: 'tuta', scarpe: 'sneaker', seme: 1 },
  amica:        { capelli: 'lunghi', colCapelli: '#6b3f1f', pelle: 0, sopra: 'tshirt', colSopra: '#f2a93b', sotto: 'jeans', seme: 2 },
  giudice1:     { capelli: 'calvo', pelle: 1, sopra: 'giacca', colSopra: '#5b5f6a', cravatta: '#8a1f2b', occhiali: true, barba: '#9a9a9a', sotto: 'chino', scarpe: 'derby', seme: 3 },
  giudice2:     { capelli: 'coda', colCapelli: '#16100c', pelle: 3, sopra: 'giacca', colSopra: '#7a2440', sotto: 'chino', scarpe: 'derby', seme: 4 },
  giudice3:     { capelli: 'corto', colCapelli: '#c8a15a', pelle: 0, sopra: 'giacca', colSopra: '#1f3a6b', cravatta: '#e9b949', sotto: 'chino', scarpe: 'derby', seme: 5 },
  ricercatrice: { capelli: 'coda', colCapelli: '#3a2416', pelle: 2, sopra: 'camicia', colSopra: '#ffffff', occhiali: '#2b62c9', sotto: 'chino', colSotto: '#3a3f4a', scarpe: 'derby', seme: 6 },
  partecipante: { capelli: 'corto', colCapelli: '#1c120c', pelle: 3, sopra: 'tshirt', colSopra: '#3f9a5c', sotto: 'jeans', seme: 7 },
  // le facce del monitor (sempre la stessa faccia, cambia solo la maglia)
  faccia:       { capelli: 'corto', colCapelli: '#5a3a22', pelle: 1, sopra: 'tshirt', colSopra: '#4a6fa5', sotto: 'jeans', seme: 8 },
  // reel del maglione con la renna (Bridget Jones): solo l'outfit, nessuna faccia vera (filone famosi)
  darcy:        { capelli: 'corto', colCapelli: '#2a1a12', pelle: 0, sopra: 'maglione', motivo: 'renna', colSopra: '#2f5d4a', sotto: 'chino', colSotto: '#3a3f4a', scarpe: 'derby', seme: 9 },
  bridget:      { capelli: 'lunghi', colCapelli: '#d8b46a', pelle: 0, sopra: 'giacca', colSopra: '#c45a8a', sotto2: '#f4ecdc', sotto: 'chino', colSotto: '#2c3550', scarpe: 'derby', seme: 10 },
  mamma:        { capelli: 'coda', colCapelli: '#b8a48a', pelle: 1, sopra: 'camicia', colSopra: '#e9b949', occhiali: true, sotto: 'chino', colSotto: '#7a2440', scarpe: 'derby', seme: 11 },
  fidanzata:    { capelli: 'lunghi', colCapelli: '#2b1a10', pelle: 2, sopra: 'maglione', colSopra: '#2f5d4a', sotto: 'jeans', colSotto: '#2c3a5c', scarpe: 'sneaker', seme: 21 },
  fidanzato:    { capelli: 'ciuffo', colCapelli: '#2b1a10', pelle: 1, sopra: 'camicia', colSopra: '#cfe0f2', sotto: 'chino', colSotto: '#3b3d46', scarpe: 'derby', seme: 22 },
  zio:          { capelli: 'calvo', pelle: 1, sopra: 'giacca', colSopra: '#6b4226', cravatta: '#c8232c', barba: '#9a9a9a', sotto: 'chino', scarpe: 'derby', seme: 12 },
  // reel della felpa di cotone a Capodanno: tu in felpa di cotone, lei col maglione di lana della nonna
  festa:        { capelli: 'ciuffo', colCapelli: '#2b1a10', pelle: 1, sopra: 'felpa', colSopra: '#8a93a3', sotto: 'jeans', colSotto: '#34507a', scarpe: 'sneaker', seme: 13 },
  // reel delle scarpe nuove a Capodanno: tu con le scarpe eleganti nuove di zecca, il tuo amico con le sneaker di sempre
  scarpenuove:  { capelli: 'ciuffo', colCapelli: '#2b1a10', pelle: 1, sopra: 'camicia', colSopra: '#1f2a44', sotto: 'chino', colSotto: '#2a2c36', scarpe: 'elegante', nuove: true, colCalze: '#e8e4dc', seme: 15 },
  amicosneaker: { capelli: 'corto', colCapelli: '#1c120c', pelle: 3, sopra: 'giacca', colSopra: '#5a2a3a', sotto2: '#f4ecdc', sotto: 'jeans', colSotto: '#2c3a5c', scarpe: 'sneaker', colScarpe: '#e8e2d6', seme: 16 },
  nonnalana:    { capelli: 'lunghi', colCapelli: '#3a2214', pelle: 2, sopra: 'maglione', motivo: 'renna', colSopra: '#b8323a', sotto: 'jeans', colSotto: '#2c3550', scarpe: 'sneaker', seme: 14 },
};
