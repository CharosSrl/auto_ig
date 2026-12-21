// PRESET storia2d — personaggi pronti (def di persona.js). Nel copione: {chi: 'tu'} oppure {chi: 'x', def: {...}}.
// `vesti` nella scena cambia solo i capi: {chi: 'tu', vesti: {sopra: 'camicia', economica: false}}.
export const RICETTE = {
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
