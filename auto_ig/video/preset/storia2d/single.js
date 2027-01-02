// PRESET storia2d — sesta sfida a fazioni (reel del 2027-01-03): single contro fidanzati, solo sui vestiti.
//   fondali: coppiesingle (il terrazzo dei single accanto al divano dei fidanzati), parcogita (laghetto, cigni, la gita della
//            scuola che passa), festaamico (compleanno: palloncini, torta, casse, invitati eleganti che ballano)
//   vesti su persona() e lei(): mezzocuore: 's' | 'd' (mezzo cuore stampato sul petto: le tute di coppia), inMano: 'latte' (persona)
import { riempi, persona } from './persona.js';
import { r, gr, alone, raggio, pulviscolo, pavimento, insegna, FONT } from './licei.js';
const W = 1400, H = 2200, P0 = 1640, TAU = Math.PI * 2, O = { ombra: 9, luce: 7, linea: 6 }, o5 = { ombra: 5, luce: 4, linea: 5 };
const poli = (...q) => { const p = new Path2D(); q.forEach((c, i) => p[i ? 'lineTo' : 'moveTo'](...c)); p.closePath(); return p; };
const cer = (x, y, a, b = a) => { const p = new Path2D(); p.ellipse(x, y, a, b, 0, 0, TAU); return p; };
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const con = (ctx, x, y, s, f, rot = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); f(); ctx.restore(); };
const linea = (ctx, col, w, ...q) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); q.forEach((c, i) => ctx[i ? 'lineTo' : 'moveTo'](...c)); ctx.stroke(); };
const cuoreP = (R) => { const p = new Path2D(); p.moveTo(0, R * 0.95); p.bezierCurveTo(-R * 1.5, 0, -R * 0.95, -R * 1.1, 0, -R * 0.42); p.bezierCurveTo(R * 0.95, -R * 1.1, R * 1.5, 0, 0, R * 0.95); p.closePath(); return p; };

// --- vesti -------------------------------------------------------------------------------------------------------------
export function mezzocuore(ctx, lato, y = -596, R = 50) {   // 's' e 'd' si completano quando i due stanno vicini
  const l = lato === 's' ? 1 : -1; con(ctx, 0, y, 1, () => { ctx.save(); const z = new Path2D(); z.moveTo(0, -R * 1.3); for (let i = 0; i <= 6; i++) z.lineTo((i % 2 ? 11 : -7), -R * 1.1 + i * R * 0.36); z.lineTo(0, R * 1.4); z.lineTo(l * -R * 2, R * 1.4); z.lineTo(l * -R * 2, -R * 1.3); z.closePath(); ctx.clip(z); riempi(ctx, cuoreP(R), '#ffffff', { ombra: 6, luce: 0, linea: 6 }); ctx.restore(); });
}
export function latte(ctx, m, t) {   // la bottiglia di latte, tenuta come una coppa
  con(ctx, m[0], m[1], 1, () => { const p = new Path2D(); p.moveTo(-17, -96); p.lineTo(17, -96); p.lineTo(19, -66); p.bezierCurveTo(44, -44, 42, -20, 42, 0); p.lineTo(42, 76); p.quadraticCurveTo(42, 90, 28, 90); p.lineTo(-28, 90); p.quadraticCurveTo(-42, 90, -42, 76); p.lineTo(-42, 0); p.bezierCurveTo(-42, -20, -44, -44, -19, -66); p.closePath();
    riempi(ctx, p, '#fbfdff', { ombra: 11, luce: 7, linea: 6 }); riempi(ctx, r(-22, -116, 44, 28, 7), '#2f7fe0', o5); riempi(ctx, r(-40, 4, 80, 50, 4), '#2f7fe0', { ombra: 4, luce: 3, linea: 4 }); ctx.fillStyle = '#fff'; ctx.font = FONT(25); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('LATTE', 0, 30);
    const k = Math.max(0, Math.sin(t * 2.2)); linea(ctx, `rgba(255,255,255,${k})`, 6, [34 - 22, -50], [34 + 22, -50]); linea(ctx, `rgba(255,255,255,${k})`, 6, [34, -72], [34, -28]); }, Math.sin(t * 2) * 0.05);
}

// --- pezzi -------------------------------------------------------------------------------------------------------------
function palloncino(ctx, x, y, s, col, t, i, cuor) {
  const dx = Math.sin(t * 1.1 + i * 1.7) * 16, dy = Math.sin(t * 1.5 + i) * 14; ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + dx, y + dy + 70 * s); ctx.quadraticCurveTo(x - dx * 2, y + 210 * s, x, y + 380 * s); ctx.stroke();
  con(ctx, x + dx, y + dy, s, () => { riempi(ctx, cuor ? cuoreP(80) : cer(0, 0, 66, 80), col, { ombra: 14, luce: 10, linea: 6 }); riempi(ctx, poli([-12, 92], [12, 92], [0, 74]), col, { ombra: 3, luce: 2, linea: 4 }); ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(-28, -32, 11, 20, 0.6, 0, TAU); ctx.fill(); }, dx * 0.006);
}
export function filo(ctx, x0, y0, x1, y1, giu, n, t) {
  const f = (k) => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + giu * 4 * k * (1 - k)]; ctx.strokeStyle = '#1c1430'; ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i <= 24; i++) ctx[i ? 'lineTo' : 'moveTo'](...f(i / 24)); ctx.stroke();
  for (let i = 0; i < n; i++) { const [x, y] = f((i + 0.5) / n), a = 0.6 + 0.4 * Math.sin(t * 3 + i * 1.9); alone(ctx, x, y + 14, 74, '255,206,120', 0.5 * a); riempi(ctx, cer(x, y + 16, 12, 16), '#ffe7a8', { ombra: 2, luce: 2, linea: 3 }); }
}
export function citta(ctx, x0, w, y, t, col = '#2c2a66') {
  for (let i = 0; i < 9; i++) { const lw = w / 8, x = x0 + i * w / 9 - 10, h = 220 + rnd(i + x0) * 420; ctx.fillStyle = col; ctx.fillRect(x, y - h, lw, h + 10); for (let j = 0; j < h / 62 - 1; j++) for (let k = 0; k < 2; k++) if (rnd(i * 31 + j * 7 + k) > 0.42) { ctx.fillStyle = Math.sin(t * 0.8 + i * 5 + j * 3 + k) > -0.9 ? '#ffd27a' : '#54508c'; ctx.fillRect(x + 16 + k * lw * 0.42, y - h + 28 + j * 62, 20, 28); } }
}

// --- IL GANCIO: a sinistra il terrazzo dei single, a destra il salotto dei fidanzati ---------------------------------------
export function coppiesingle(ctx, t) {
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 700, H); ctx.clip();
  ctx.fillStyle = gr(ctx, 0, P0, [[0, '#14123c'], [0.55, '#3a2a86'], [1, '#8a3f9e']]); ctx.fillRect(0, 0, 700, P0); for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(255,248,220,${0.3 + 0.6 * Math.abs(Math.sin(t * 1.6 + i))})`; ctx.beginPath(); ctx.arc((i * 97) % 700, 30 + (i * 61) % 700, 3 + i % 3, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#fff3cf'; alone(ctx, 560, 250, 260, '255,240,200', 0.6); ctx.fillStyle = '#fff3cf'; ctx.beginPath(); ctx.arc(560, 250, 62, 0, 7); ctx.fill(); citta(ctx, 0, 720, 1380, t);
  riempi(ctx, r(-10, 1330, 720, 30, 4), '#d8b45a', O); for (let i = 0; i < 9; i++) riempi(ctx, r(14 + i * 80, 1360, 16, 284, 4), '#d8b45a', o5); ctx.fillStyle = 'rgba(160,210,255,0.16)'; ctx.fillRect(0, 1360, 700, 280);
  filo(ctx, 0, 620, 700, 600, 90, 9, t); for (const x of [60]) { riempi(ctx, poli([x - 46, P0], [x + 46, P0], [x + 60, P0 - 130], [x - 60, P0 - 130]), '#c9507a', O); for (let i = 0; i < 7; i++) { const a = -1.3 + i * 0.43 + Math.sin(t * 1.4 + i) * 0.04, p = new Path2D(); p.moveTo(x, P0 - 130); p.quadraticCurveTo(x + Math.sin(a) * 130 - 30, P0 - 250 - Math.cos(a) * 60, x + Math.sin(a) * 190, P0 - 150 - Math.cos(a) * 260); p.quadraticCurveTo(x + Math.sin(a) * 130 + 40, P0 - 230, x, P0 - 130); riempi(ctx, p, i % 2 ? '#2f9a6a' : '#3fb87f', o5); } }
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(700, 0, 700, H); ctx.clip();
  ctx.fillStyle = gr(ctx, 0, P0, [[0, '#c94f78'], [1, '#f2a08c']]); ctx.fillRect(700, 0, 700, P0); for (let i = 0; i < 6; i++) for (let j = 0; j < 9; j++) con(ctx, 750 + i * 126 + (j % 2) * 60, 90 + j * 180, 1, () => { ctx.fillStyle = 'rgba(255,255,255,0.13)'; ctx.fill(cuoreP(24)); });
  for (const [x, y, c] of [[790, 690, '#8fd0f0'], [960, 660, '#ffe08a'], [1290, 690, '#b8e0a0']]) con(ctx, x, y, 1, () => { riempi(ctx, r(-62, -76, 124, 152, 6), '#fff6e8', O); ctx.fillStyle = c; ctx.fillRect(-46, -60, 92, 96); ctx.fillStyle = '#e0407a'; ctx.beginPath(); ctx.arc(-16, 0, 20, 0, 7); ctx.arc(18, 4, 19, 0, 7); ctx.fill(); ctx.fillRect(-40, 16, 78, 20); }, Math.sin(t * 1.3 + x) * 0.03);
  // divano col plaid e il gatto che dorme, tv accesa che lampeggia
  riempi(ctx, r(740, 1180, 630, 330, 60), '#7a5ac0', { ombra: 16, luce: 12, linea: 7 }); for (const x of [780, 1060]) riempi(ctx, r(x, 1350, 270, 170, 30), '#8f70d6', O); for (const x of [700, 1310]) riempi(ctx, r(x, 1290, 100, 320, 40), '#6a4ab0', O);
  const pl = new Path2D(); pl.moveTo(1120, 1170); pl.lineTo(1330, 1170); pl.lineTo(1350, 1480 + Math.sin(t * 2) * 6); pl.lineTo(1130, 1490); pl.closePath(); riempi(ctx, pl, '#ffcf6a', O); ctx.save(); ctx.clip(pl); ctx.fillStyle = 'rgba(224,64,90,0.55)'; for (let i = 0; i < 5; i++) { ctx.fillRect(1120 + i * 52, 1160, 18, 350); ctx.fillRect(1110, 1190 + i * 66, 260, 16); } ctx.restore();
  palloncino(ctx, 770, 930, 0.95, '#ff4f7e', t, 1, true); palloncino(ctx, 1340, 900, 0.9, '#ffd0dc', t, 2, true);
  ctx.restore();
  riempi(ctx, r(686, -20, 28, P0 + 20, 0), '#fff2dc', O);
  riempi(ctx, r(110, 400, 470, 156, 22), '#1a1650', O); insegna(ctx, 'SINGLE', 345, 482, 104, '#38b6ff', FONT(104)); riempi(ctx, r(765, 400, 570, 156, 22), '#8a1f4e', O); insegna(ctx, 'FIDANZATI', 1050, 482, 92, '#ff5a92', FONT(92));
  pavimento(ctx, '#4a3a8e', '#1c1646', 0, 700); pavimento(ctx, '#c9786a', '#7a3452', 700, W);
}

// --- IL PARCO: la gita della scuola passa dietro ai fidanzati ----------------------------------------------------------------
function cigno(ctx, x, y, s, l, t) { con(ctx, x, y + Math.sin(t * 1.8 + l) * 4, s, () => { ctx.scale(l, 1); const p = new Path2D(); p.moveTo(-92, -10); p.quadraticCurveTo(-120, -70, -60, -56); p.bezierCurveTo(-20, -80, 30, -60, 44, -30); p.bezierCurveTo(60, -80, 20, -130, 40, -170); p.bezierCurveTo(60, -206, 110, -190, 108, -150); p.lineTo(88, -146); p.bezierCurveTo(80, -170, 62, -160, 66, -130); p.bezierCurveTo(74, -90, 104, -50, 76, -6); p.quadraticCurveTo(0, 30, -92, -10); p.closePath(); riempi(ctx, p, '#ffffff', { ombra: 10, luce: 5, linea: 6 }); riempi(ctx, poli([104, -166], [140, -146], [102, -142]), '#ff8a2e', { ombra: 3, luce: 2, linea: 4 }); ctx.fillStyle = '#1c1426'; ctx.beginPath(); ctx.arc(88, -168, 6, 0, 7); ctx.fill(); }); }
function alberello(ctx, x, y, s, cols, t) { con(ctx, x, y, s, () => { riempi(ctx, poli([-24, 0], [-12, -380], [14, -380], [28, 0]), '#8a5a3a', O); [[-110, -430, 110], [106, -440, 116], [-50, -560, 120], [66, -570, 110], [0, -470, 130]].forEach(([a, b, R], i) => riempi(ctx, cer(a + Math.sin(t * 1.3 + i) * 7, b, R, R * 0.92), cols[i % cols.length], { ombra: 16, luce: 12, linea: 6 })); }); }
export function parcogita(ctx, t) {
  ctx.fillStyle = gr(ctx, 0, 1200, [[0, '#4fb4f0'], [1, '#d8f2ff']]); ctx.fillRect(0, 0, W, P0); alone(ctx, 1160, 260, 460, '255,246,190', 0.9); ctx.fillStyle = '#fff6c0'; ctx.beginPath(); ctx.arc(1160, 260, 84, 0, 7); ctx.fill();
  for (let i = 0; i < 4; i++) { const x = ((i * 430 + t * 22) % 1800) - 200, y = 240 + (i % 3) * 130; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x, y, 130, 42, 0, 0, 7); ctx.ellipse(x - 40, y - 36, 64, 52, 0, 0, 7); ctx.ellipse(x + 44, y - 26, 56, 44, 0, 0, 7); ctx.fill(); }
  riempi(ctx, (() => { const p = new Path2D(); p.moveTo(-20, P0); p.lineTo(-20, 980); p.bezierCurveTo(300, 820, 560, 1000, 800, 930); p.bezierCurveTo(1080, 850, 1260, 900, 1430, 980); p.lineTo(1430, P0); p.closePath(); return p; })(), '#7cc860', O);
  alberello(ctx, 130, 1180, 1, ['#3f9a4a', '#56b058', '#48a450'], t); alberello(ctx, 1290, 1160, 1.05, ['#ff9a4a', '#ffb45a', '#f2863a'], t + 2); alberello(ctx, 760, 1010, 0.55, ['#56b058', '#68c066'], t + 1);
  // laghetto coi due cigni che fanno il cuore e le paperelle in fila
  riempi(ctx, cer(700, 1230, 560, 104), '#58b8e8', { ombra: 12, luce: 8, linea: 7 }); for (let i = 0; i < 20; i++) linea(ctx, `rgba(255,255,255,${0.3 + 0.5 * Math.abs(Math.sin(t * 2 + i))})`, 5, [250 + (i * 173) % 860, 1180 + (i * 37) % 110], [290 + (i * 173) % 860, 1180 + (i * 37) % 110]);
  cigno(ctx, 592, 1230, 0.95, 1, t); cigno(ctx, 808, 1230, 0.95, -1, t); for (let i = 0; i < 4; i++) { const x = 1030 + i * 54 - (t * 12) % 54, y = 1262 + Math.sin(t * 4 + i) * 4; riempi(ctx, cer(x, y, 21, 14), '#ffd23f', o5); riempi(ctx, cer(x - 14, y - 16, 11, 11), '#ffd23f', { ombra: 3, luce: 2, linea: 4 }); }
  // la gita: bambini uguali in fila per due, cappellino giallo, la maestra con la bandierina
  const passo = (t * 46) % 2000; for (let i = 0; i < 7; i++) { const x = -260 + passo * 0.8 + i * 128, g = i === 6; con(ctx, x, 1470, g ? 0.5 : 0.35, () => { persona(ctx, 0, 0, 1, g ? { capelli: 'coda', colCapelli: '#8a4a24', pelle: 1, sopra: 'camicia', colSopra: '#2f7fe0', sotto: 'chino', occhiali: true } : { capelli: ['corto', 'coda', 'ciuffo'][i % 3], colCapelli: ['#3a2416', '#d8a04a', '#1c120c'][i % 3], pelle: i % 4, sopra: 'felpa', colSopra: '#ffc42e', sotto: 'tuta', colSotto: '#2f7fe0' }, { t: t + i, posa: 'cammina', passo: t * 7 + i, espr: 'felice', sguardo: [1, 0] });
    if (!g) { riempi(ctx, (() => { const p = new Path2D(); p.moveTo(-136, -900); p.bezierCurveTo(-140, -1060, 140, -1060, 136, -900); p.closePath(); return p; })(), '#ff5a3a', O); riempi(ctx, r(-20, -914, 220, 28, 14), '#d83f24', o5); } else { linea(ctx, '#5a3a24', 14, [190, -420], [190, -1180]); riempi(ctx, poli([194, -1180], [194 + 190, -1130 + Math.sin(t * 6) * 16], [194, -1060]), '#ff5a3a', O); } }); }
  riempi(ctx, r(-20, 1478, 1440, 14, 4), '#b88a5a', o5); for (let i = 0; i < 15; i++) riempi(ctx, r(10 + i * 100, 1440, 18, 180, 5), '#c99a68', o5); riempi(ctx, r(-20, 1540, 1440, 16, 4), '#b88a5a', o5);

  ctx.fillStyle = gr(ctx, P0 - 30, H, [[0, '#e8c890'], [1, '#b8824e']]); ctx.fillRect(0, P0 - 30, W, H); for (let i = 0; i < 46; i++) { ctx.fillStyle = i % 2 ? 'rgba(120,70,30,0.25)' : 'rgba(255,240,200,0.5)'; ctx.beginPath(); ctx.ellipse((i * 211) % W, P0 + 10 + (i * 97) % 520, 15, 7, 0, 0, 7); ctx.fill(); }
  for (const x of [30, 1120]) for (let i = 0; i < 6; i++) { const fx = x + i * 46, h = 50 + (i % 3) * 18, w = Math.sin(t * 2 + i) * 8; linea(ctx, '#3f8a3f', 7, [fx, P0 - 20], [fx + w, P0 - 20 - h]); for (let k = 0; k < 5; k++) { ctx.fillStyle = ['#ff6f9a', '#ffffff', '#b06ae0'][i % 3]; ctx.beginPath(); ctx.arc(fx + w + Math.cos(k * 1.256) * 13, P0 - 20 - h + Math.sin(k * 1.256) * 13, 10, 0, 7); ctx.fill(); } ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(fx + w, P0 - 20 - h, 8, 0, 7); ctx.fill(); }
}

// --- LA FESTA DELL'AMICO ------------------------------------------------------------------------------------------------------
const INVITATI = [
  { capelli: 'corto', colCapelli: '#1c120c', pelle: 3, sopra: 'giacca', colSopra: '#2f5ab0', sotto2: '#fff', sotto: 'chino', colSotto: '#23304a', scarpe: 'elegante' },
  { capelli: 'lunghi', colCapelli: '#d8a04a', pelle: 0, sopra: 'giacca', colSopra: '#c23a6a', sotto2: '#fff0d8', sotto: 'chino', colSotto: '#2a2436', scarpe: 'elegante' },
  { capelli: 'ciuffo', colCapelli: '#6b3a1c', pelle: 1, sopra: 'camicia', colSopra: '#f2f2f8', papillon: '#e0344a', sotto: 'chino', colSotto: '#2a2436', scarpe: 'elegante' }];
function cassa(ctx, x, y, t) { const b = Math.max(0, Math.sin(t * 12.5)) * 8; riempi(ctx, r(x - 96, y - 470, 192, 470, 14), '#2a2240', { ombra: 14, luce: 9, linea: 7 }); for (const [dy, R] of [[-340, 56], [-140, 78]]) { riempi(ctx, cer(x, y + dy, R + b * 0.4), '#4a3f6a', O); riempi(ctx, cer(x, y + dy, R * 0.45 + b), '#8a78c0', o5); } for (let i = 0; i < 2; i++) { const u = (t * 2 + i / 2) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.35 * (1 - u)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y - 140, 90 + u * 120, 0, 7); ctx.stroke(); } }
export function festaamico(ctx, t) {
  ctx.fillStyle = gr(ctx, 0, P0, [[0, '#3a1a5e'], [0.6, '#8a3a86'], [1, '#d8607a']]); ctx.fillRect(0, 0, W, P0); for (let i = 0; i < 15; i++) { ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(i * 100, 0, 50, P0); }
  riempi(ctx, r(470, 690, 460, 500, 12), '#f4e0c0', O); ctx.save(); ctx.beginPath(); ctx.rect(496, 716, 408, 448); ctx.clip(); ctx.fillStyle = gr(ctx, 716, 1164, [[0, '#14123c'], [1, '#5a3a9a']]); ctx.fillRect(496, 716, 408, 448); citta(ctx, 480, 440, 1170, t, '#241f52'); ctx.restore(); linea(ctx, '#f4e0c0', 16, [700, 700], [700, 1180]);
  for (let i = 0; i < 7; i++) { const s = 'AUGURI!'[i], x = 250 + i * 150, y = 470 + 90 * Math.sin((i + 0.5) / 7 * Math.PI) + Math.sin(t * 2 + i) * 6; con(ctx, x, y, 1, () => { riempi(ctx, poli([-64, -66], [64, -66], [64, 46], [0, 90], [-64, 46]), ['#ffc42e', '#ff5a7e', '#4fc0e8', '#8fd45a', '#ff8a3a', '#b07af0', '#ffc42e'][i], O); ctx.fillStyle = '#fff'; ctx.font = FONT(92); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, 0, 0); }, Math.sin(t * 2 + i) * 0.05); }
  filo(ctx, 0, 280, W, 280, 90, 15, t); [[90, 800, '#ffc42e'], [210, 700, '#ff5a7e'], [330, 820, '#4fc0e8'], [1090, 790, '#8fd45a'], [1210, 690, '#ffc42e'], [1320, 820, '#b07af0']].forEach(([x, y, c], i) => palloncino(ctx, x, y, 1, c, t, i));
  INVITATI.forEach((d, i) => con(ctx, [410, 700, 985][i], 1530 - Math.abs(Math.sin(t * 6.2 + i)) * 26, 0.56, () => persona(ctx, 0, 0, 1, d, { t: t + i, posa: 'balla', espr: 'felice' })));
  cassa(ctx, 90, P0 - 30, t); cassa(ctx, 1310, P0 - 30, t + 0.1);
  ctx.fillStyle = gr(ctx, P0 - 40, H, [[0, '#a8506a'], [1, '#3a1846']]); ctx.fillRect(0, P0 - 40, W, H); for (let j = 0; j < 5; j++) for (let i = -5; i < 6; i++) { const y0 = P0 - 40 + j * j * 24 + j * 30, y1 = P0 - 40 + (j + 1) * (j + 1) * 24 + (j + 1) * 30, X = (n, y) => 700 + n * (150 + (y - P0) * 0.36); const on = (i + j + Math.floor(t * 3)) % 3 === 0; ctx.fillStyle = on ? ['rgba(255,196,46,0.5)', 'rgba(79,192,232,0.5)', 'rgba(255,90,126,0.5)'][Math.abs(i + j) % 3] : 'rgba(30,10,50,0.22)'; ctx.fill(poli([X(i, y0), y0], [X(i + 1, y0) - 6, y0], [X(i + 1, y1) - 6, y1 - 6], [X(i, y1), y1 - 6])); }
}
export const LUCISINGLE = { coppiesingle: 1, parcogita: 1, festaamico: 1 };
export function luciSingle(ctx, nome, t) {
  ctx.save(); if (nome !== 'parcogita') { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#e4d6f4'; ctx.fillRect(0, 0, W, H); } ctx.globalCompositeOperation = 'lighter';
  if (nome === 'coppiesingle') { alone(ctx, 345, 700, 760, '60,150,255', 0.16 + 0.02 * Math.sin(t * 9)); alone(ctx, 1050, 900, 800, '255,140,120', 0.18 + 0.05 * Math.max(0, Math.sin(t * 5)) ); pulviscolo(ctx, t, 0, 700, 600, 1000, 18, '160,210,255'); ctx.restore(); ctx.save(); for (let i = 0; i < 9; i++) { const u = (t * 0.22 + rnd(i)) % 1; con(ctx, (i % 2 ? 735 : 1345) + rnd(i + 4) * 40 + Math.sin(t * 2 + i) * 10, 1400 - u * 900, 0.5 + rnd(i) * 0.5, () => { ctx.globalAlpha = Math.sin(u * Math.PI) * 0.9; riempi(ctx, cuoreP(26), '#ff5a86', { ombra: 4, luce: 3, linea: 4 }); }); } }
  if (nome === 'parcogita') { raggio(ctx, [1000, -40], [1440, -40], [-200, 1900], [760, 2200], '255,244,190', 0.2); pulviscolo(ctx, t, 0, W, 500, 1300, 40, '255,255,230'); }
  if (nome === 'festaamico') { for (let i = 0; i < 4; i++) { const a = Math.sin(t * 1.3 + i * 1.6) * 420; raggio(ctx, [250 + i * 300, 0], [290 + i * 300, 0], [150 + i * 300 + a, 1900], [450 + i * 300 + a, 1900], ['255,90,140', '90,190,255', '255,206,90', '170,120,255'][i], 0.2); } ctx.restore(); ctx.save(); for (let i = 0; i < 46; i++) { const y = (rnd(i + 3) * 2300 + t * (130 + rnd(i) * 130)) % 2300 - 60; con(ctx, rnd(i) * W + Math.sin(t * 2 + i) * 30, y, 1, () => { ctx.fillStyle = ['#ffc42e', '#ff5a7e', '#4fc0e8', '#8fd45a'][i % 4]; ctx.fillRect(-10, -6, 20, 12 * Math.abs(Math.cos(t * 4 + i)) + 2); }, t * 3 + i); } }
  ctx.restore();
}
