// PRESET storia2d — quarta sfida a fazioni (reel del 2026-12-31): ricchi contro poveri, solo sui vestiti.
//   fondali: ricchipoveri (la villa illuminata accanto al mercato di sera), boutique (il maglione bucato in teca),
//            mercato (bancarella a 5 euro con le lucine), villa (Capodanno: lampadario, vetrate, fuochi, calici)
//   vesti su persona(): buchi: true (maglione costoso già bucato)
//   vesti su lei(): marche: true (trama di corone e LUX su maglia e pantaloni, catena, una borsa per braccio)
import { riempi } from './persona.js';
import { r, gr, alone, raggio, pulviscolo, pavimento, insegna, FONT, SERIF } from './licei.js';
const W = 1400, H = 2200, P0 = 1640, O = { ombra: 9, luce: 7, linea: 6 }, o5 = { ombra: 5, luce: 4, linea: 5 }, ORO = '#f2c14a';
const poli = (...q) => { const p = new Path2D(); q.forEach((c, i) => p[i ? 'lineTo' : 'moveTo'](...c)); p.closePath(); return p; };
const cer = (x, y, R) => { const p = new Path2D(); p.arc(x, y, R, 0, 7); return p; };
const arco = (x, y, w, h) => { const p = new Path2D(); p.moveTo(x, y); p.lineTo(x, y - h + w / 2); p.arc(x + w / 2, y - h + w / 2, w / 2, Math.PI, 0); p.lineTo(x + w, y); p.closePath(); return p; };

function stelle(ctx, x0, w, h, n, t) { for (let i = 0; i < n; i++) { ctx.fillStyle = `rgba(255,248,220,${0.35 + 0.5 * Math.abs(Math.sin(t * 1.6 + i))})`; ctx.beginPath(); ctx.arc(x0 + (i * 97) % w, 30 + (i * 61) % h, 3 + i % 3, 0, 7); ctx.fill(); } }
function fuoco(ctx, x, y, R, col, t, sem) {   // fuoco d'artificio che si apre e svanisce, in loop
  const u = (t * 0.55 + sem) % 1, k = 1 - (1 - u) ** 3; ctx.save(); ctx.globalAlpha *= Math.min(1, (1 - u) * 1.8); ctx.strokeStyle = ctx.fillStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = 7;
  for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7 + sem, c = Math.cos(a), s = Math.sin(a), g = u * u * 40; ctx.beginPath(); ctx.moveTo(x + c * R * k * 0.55, y + s * R * k * 0.55 + g); ctx.lineTo(x + c * R * k * 0.88, y + s * R * k * 0.88 + g); ctx.stroke(); ctx.beginPath(); ctx.arc(x + c * R * k, y + s * R * k + g, 8, 0, 7); ctx.fill(); }
  alone(ctx, x, y, R * 1.2, '255,220,160', 0.35 * (1 - u)); ctx.restore();
}
function lucine(ctx, x0, y0, x1, y1, giu, n, t) {
  const f = (u) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + giu * 4 * u * (1 - u)]; ctx.strokeStyle = '#2a2038'; ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i <= 24; i++) ctx[i ? 'lineTo' : 'moveTo'](...f(i / 24)); ctx.stroke();
  for (let i = 0; i <= n; i++) { const [x, y] = f(i / n); riempi(ctx, cer(x, y + 16, 14), ['#ffe08a', '#ffb45a', '#fff4c8'][i % 3], { ombra: 3, luce: 3, linea: 3 }); alone(ctx, x, y + 16, 74, '255,206,110', 0.45 + 0.25 * Math.sin(t * 4 + i * 1.7)); }
}
function siepe(ctx, x, y, h) { riempi(ctx, r(x - 34, y - 60, 68, 62, 8), '#c98a5a', o5); for (const [dy, R] of [[-100, 62], [-190, 50], [-262, 36]]) riempi(ctx, cer(x, y + dy * h, R * h), '#2f7a55', { ombra: 12, luce: 9, linea: 5 }); }
function facciata(ctx, t) {   // la villa vista da fuori, con le colonne e la fontana
  riempi(ctx, poli([40, 900], [350, 690], [660, 900]), '#f3e4cc', { ombra: 14, luce: 10, linea: 7 }); riempi(ctx, cer(350, 830, 38), ORO, o5); riempi(ctx, r(20, 890, 660, 44, 6), '#fff2da', O); riempi(ctx, r(44, 930, 612, 720), '#e6d2b8', { ombra: 14, luce: 9, linea: 7 });
  for (const x of [84, 286, 488]) for (const [y, h] of [[1240, 240], [1640, 300]]) { if (x === 286 && y === 1640) continue; const f = arco(x, y, 126, h); riempi(ctx, f, '#ffdc8a', o5); alone(ctx, x + 63, y - h / 2, 170, '255,206,110', 0.55); ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x + 63, y - h); ctx.lineTo(x + 63, y); ctx.moveTo(x, y - h * 0.5); ctx.lineTo(x + 126, y - h * 0.5); ctx.stroke(); }
  riempi(ctx, arco(276, 1646, 148, 340), '#7a3a2e', O); riempi(ctx, cer(396, 1480, 9), ORO, o5); for (const x of [60, 236, 438, 614]) { riempi(ctx, r(x, 934, 30, 712), '#fff6e4', { ombra: 8, luce: 7, linea: 5 }); riempi(ctx, r(x - 10, 926, 50, 24, 5), '#fff6e4', o5); } siepe(ctx, 60, 1648, 1); siepe(ctx, 640, 1648, 1);
}
export function capo(ctx, x, y, tipo, col, t, s = 1) {   // capo appeso alla gruccia
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 1.5 + x) * 0.035); ctx.strokeStyle = '#f0d8a8'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, -22, 14, Math.PI, 7); ctx.moveTo(0, -8); ctx.lineTo(-62, 26); ctx.moveTo(0, -8); ctx.lineTo(62, 26); ctx.stroke();
  const p = new Path2D(); if (tipo === 'abito') { p.moveTo(-46, 14); p.lineTo(-24, 14); p.quadraticCurveTo(0, 54, 24, 14); p.lineTo(46, 14); p.quadraticCurveTo(52, 90, 36, 140); p.quadraticCurveTo(70, 250, 100, 340); p.quadraticCurveTo(0, 366, -100, 340); p.quadraticCurveTo(-70, 250, -36, 140); p.quadraticCurveTo(-52, 90, -46, 14); }
  else if (tipo === 'gonna') { p.moveTo(-54, 24); p.lineTo(54, 24); p.quadraticCurveTo(92, 150, 104, 260); p.quadraticCurveTo(0, 290, -104, 260); p.quadraticCurveTo(-92, 150, -54, 24); }
  else { p.moveTo(-26, 6); p.quadraticCurveTo(0, 30, 26, 6); p.lineTo(78, 28); p.quadraticCurveTo(112, 110, 118, 220); p.lineTo(78, 226); p.lineTo(70, 130); p.lineTo(70, 256); p.lineTo(-70, 256); p.lineTo(-70, 130); p.lineTo(-78, 226); p.lineTo(-118, 220); p.quadraticCurveTo(-112, 110, -78, 28); }
  p.closePath(); riempi(ctx, p, col, { ombra: 13, luce: 10, linea: 6 });
  if (tipo === 'giacca') { riempi(ctx, poli([-26, 6], [0, 130], [26, 6]), '#ffffff', o5); riempi(ctx, poli([-8, 26], [8, 26], [12, 96], [0, 116], [-12, 96]), '#c8232c', { ombra: 3, luce: 3, linea: 4 }); ctx.fillStyle = ORO; for (const yy of [160, 200]) { ctx.beginPath(); ctx.arc(0, yy, 7, 0, 7); ctx.fill(); } }
  if (tipo === 'gonna') { ctx.save(); ctx.clip(p); ctx.strokeStyle = 'rgba(60,0,30,0.35)'; ctx.lineWidth = 6; for (let i = -3; i < 4; i++) { ctx.beginPath(); ctx.moveTo(i * 15, 34); ctx.lineTo(i * 30, 290); ctx.stroke(); } ctx.restore(); } ctx.restore();
}
function tenda(ctx, x, y, w, h, a = '#e0453a') { const n = Math.round(w / 72), d = w / n; for (let i = 0; i < n; i++) { const p = new Path2D(), X = x + i * d; p.moveTo(X, y); p.lineTo(X + d, y); p.lineTo(X + d, y + h); p.arc(X + d / 2, y + h, d / 2, 0, Math.PI); p.closePath(); riempi(ctx, p, i % 2 ? '#fff3dc' : a, o5); } riempi(ctx, r(x - 12, y - 22, w + 24, 34, 8), a, o5); }
function cartello5(ctx, x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.rotate(-0.05 + Math.sin(t * 2) * 0.02); ctx.scale(s, s); riempi(ctx, r(-190, -86, 380, 172, 14), '#ffe14a', O); ctx.textAlign = 'center'; ctx.fillStyle = '#c21f35'; ctx.font = FONT(50); ctx.fillText('TUTTO A', 0, -28); ctx.font = FONT(104); ctx.fillText('5 €', 0, 64); ctx.restore(); }
function banco(ctx, x, w, t) {
  riempi(ctx, r(x, 1400, w, 246, 8), '#8a5232', { ombra: 14, luce: 9, linea: 7 }); for (let i = 1; i * 90 < w; i++) { ctx.strokeStyle = 'rgba(40,14,20,0.4)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + i * 90, 1430); ctx.lineTo(x + i * 90, 1640); ctx.stroke(); } riempi(ctx, r(x - 12, 1378, w + 24, 36, 8), '#b87a4a', O);
  const C = ['#e8586a', '#3f8ad0', '#ffd23f', '#3fa87a', '#b06ad0', '#ff9a4a']; for (let i = 0; i * 124 + 110 < w; i++) for (let j = 0; j < 2 + (i % 2); j++) riempi(ctx, r(x + 14 + i * 124, 1344 - j * 38, 110, 38, 12), C[(i * 2 + j) % 6], o5); void t;
}

export function ricchipoveri(ctx, t) {
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 700, P0); ctx.clip(); ctx.fillStyle = gr(ctx, 0, P0, [[0, '#121a48'], [0.6, '#3a3f8a'], [1, '#7a6ab0']]); ctx.fillRect(0, 0, 700, P0); stelle(ctx, 0, 700, 800, 30, t); fuoco(ctx, 130, 250, 150, '#ffd86a', t, 0.1); fuoco(ctx, 590, 300, 130, '#7fd0ff', t, 0.6); facciata(ctx, t); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(700, 0, 700, P0); ctx.clip(); ctx.fillStyle = gr(ctx, 0, P0, [[0, '#4a1a4e'], [0.55, '#b0404a'], [1, '#f08a4a']]); ctx.fillRect(700, 0, 700, P0); for (const [x, y, w] of [[690, 700, 210], [890, 620, 240], [1120, 740, 300]]) { riempi(ctx, r(x, y, w, 960), '#7a3a4e', O); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) riempi(ctx, r(x + 36 + i * (w / 2 - 6), y + 60 + j * 140, 52, 80, 5), (i + j) % 2 ? '#ffd06a' : '#54283e', o5); }
  ctx.fillStyle = '#4a2236'; ctx.fillRect(730, 1040, 650, 600); alone(ctx, 1050, 1200, 460, '255,190,90', 0.7); [['abito', '#2fa88a'], ['giacca', '#3a5ab0'], ['gonna', '#e0344a'], ['maglia', '#ffb84a']].forEach(([k, c], i) => capo(ctx, 812 + i * 166, 1112, k, c, t, 0.7)); banco(ctx, 730, 650, t); tenda(ctx, 720, 980, 670, 70); for (const x of [722, 1366]) riempi(ctx, r(x, 960, 22, 690, 4), '#6a3a2a', o5); lucine(ctx, 700, 640, 1400, 640, 90, 11, t); lucine(ctx, 700, 830, 1400, 830, 70, 11, t); ctx.restore();
  riempi(ctx, r(90, 420, 520, 156, 22), '#2a1f4a', O); insegna(ctx, 'RICCHI', 350, 502, 108, ORO, SERIF(108)); riempi(ctx, r(790, 420, 520, 156, 22), '#7a1f3a', O); insegna(ctx, 'POVERI', 1050, 502, 112, '#ff7a2e', FONT(112));
  pavimento(ctx, '#b8a4c4', '#3a2f62', 0, 700); pavimento(ctx, '#c8764a', '#5a2440', 700, W); ctx.fillStyle = '#fff0c0'; ctx.fillRect(692, 0, 16, P0); ctx.fill(poli([692, P0], [708, P0], [730, H], [670, H]));
}
export function boutique(ctx, t) {
  ctx.fillStyle = gr(ctx, 0, P0, [[0, '#1c1a3a'], [0.6, '#4a3a6a'], [1, '#7a5a80']]); ctx.fillRect(0, 0, W, P0); for (const x of [40, 1060]) { riempi(ctx, arco(x, 1640, 300, 1060), '#2c2850', O); for (let j = 0; j < 4; j++) { riempi(ctx, r(x + 24, 860 + j * 200, 252, 20, 4), ORO, o5); alone(ctx, x + 150, 800 + j * 200, 170, '255,214,130', 0.4); for (let i = 0; i < 2; i++) { const bx = x + 50 + i * 118, by = 762 + j * 200, c = ['#c23a5a', '#2f8a80', '#e8dcc8', '#5a6ad0'][(i + j) % 4]; ctx.strokeStyle = ORO; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(bx + 42, by + 14, 26, Math.PI, 0); ctx.stroke(); riempi(ctx, r(bx, by + 12, 86, 82, 12), c, o5); } } }
  insegna(ctx, 'ALTA MODA', 700, 400, 108, ORO, SERIF(108)); alone(ctx, 700, 950, 620, '255,226,160', 0.5);
  riempi(ctx, r(490, 1330, 420, 316, 6), '#f4ecf4', { ombra: 14, luce: 10, linea: 7 }); riempi(ctx, r(460, 1300, 480, 40, 8), ORO, O);
  // il maglione sulla teca, coi buchi
  ctx.save(); ctx.translate(700, 640); ctx.scale(1.75, 1.75); capoBucato(ctx, t); ctx.restore(); riempi(ctx, r(490, 1130, 420, 156, 12), '#fffaf0', O); ctx.textAlign = 'center'; ctx.fillStyle = '#3a2440'; ctx.font = FONT(42); ctx.fillText('GIÀ BUCATO', 700, 1184); ctx.fillStyle = '#c21f45'; ctx.font = FONT(82); ctx.fillText('900 €', 700, 1264);
  ctx.fillStyle = 'rgba(200,230,255,0.13)'; ctx.fillRect(470, 560, 460, 740); ctx.strokeStyle = 'rgba(230,244,255,0.8)'; ctx.lineWidth = 7; ctx.strokeRect(470, 560, 460, 740); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(500, 720); ctx.lineTo(600, 590); ctx.moveTo(500, 790); ctx.lineTo(654, 590); ctx.stroke();
  pavimento(ctx, '#a88ab0', '#2f2450');
}
function buco(ctx, x, y, w, h) {
  const p = new Path2D(); for (let i = 0; i <= 24; i++) { const a = i * Math.PI / 12, k = i % 2 ? 0.86 : 1.08; p[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * w * k, y + Math.sin(a) * h * k); } p.closePath(); ctx.save(); ctx.fillStyle = '#2c2036'; ctx.fill(p); ctx.strokeStyle = '#fff6e4'; ctx.lineWidth = 5; ctx.stroke(p); ctx.lineWidth = 4; ctx.lineCap = 'round'; for (const a of [0.7, 2, 4]) { const X = x + Math.cos(a) * w, Y = y + Math.sin(a) * h; ctx.beginPath(); ctx.moveTo(X, Y); ctx.quadraticCurveTo(X + 10, Y + 12, X + 4, Y + 28); ctx.stroke(); } ctx.restore();
}
function capoBucato(ctx, t) { capo(ctx, 0, 10, 'maglia', '#b9a68c', t * 0.5); buco(ctx, -30, 130, 20, 16); buco(ctx, 34, 196, 24, 20); buco(ctx, -28, 226, 14, 11); }
export function buchi(ctx) { buco(ctx, -52, -560, 21, 17); buco(ctx, 46, -480, 26, 21); buco(ctx, -44, -432, 16, 13); }

export function mercato(ctx, t) {
  ctx.fillStyle = gr(ctx, 0, P0, [[0, '#1c1648'], [0.5, '#6a2a6a'], [1, '#e8743e']]); ctx.fillRect(0, 0, W, P0); stelle(ctx, 0, W, 420, 30, t); for (const [x, y, w] of [[-20, 480, 330], [300, 400, 300], [780, 440, 290], [1060, 380, 360]]) { riempi(ctx, r(x, y, w, 1200), '#5a2f5a', O); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) riempi(ctx, r(x + 50 + i * (w / 2 - 6), y + 60 + j * 150, 70, 96, 6), (i + j + (x > 500)) % 2 ? '#ffcf6a' : '#3a2048', o5); }
  ctx.fillStyle = '#3a1c36'; ctx.fillRect(60, 860, 1280, 780); alone(ctx, 700, 1080, 700, '255,186,90', 0.75); ctx.strokeStyle = '#d8c0a0'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(60, 960); ctx.lineTo(1340, 960); ctx.stroke();
  [['giacca', '#2f5ab8'], ['abito', '#2fa88a'], ['gonna', '#e0344a'], ['giacca', '#7a3a9a'], ['maglia', '#ffb84a'], ['abito', '#e8588a']].forEach(([k, c], i) => capo(ctx, 172 + i * 211, 984, k, c, t, 0.95)); banco(ctx, 70, 1260, t); tenda(ctx, 40, 800, 1320, 96); for (const x of [48, 1326]) riempi(ctx, r(x, 780, 28, 868, 4), '#7a4430', o5); lucine(ctx, 0, 330, W, 330, 130, 16, t); lucine(ctx, 0, 560, W, 560, 110, 16, t); cartello5(ctx, 700, 660, 1.1, t);
  pavimento(ctx, '#b0664e', '#3a1a40');
}
export function lampadario(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 0.9) * 0.02); ctx.strokeStyle = ORO; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(0, -500); ctx.lineTo(0, -60); ctx.stroke();
  for (const [w, yy, n] of [[300, 60, 7], [180, -50, 5]]) { ctx.lineWidth = 14; ctx.strokeStyle = '#8a5a1a'; ctx.beginPath(); ctx.ellipse(0, yy, w, 44, 0, 0, Math.PI); ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = ORO; ctx.stroke(); for (let i = 0; i < n; i++) { const a = Math.PI * i / (n - 1), X = -Math.cos(a) * w, Y = yy + Math.sin(a) * 44; riempi(ctx, r(X - 9, Y - 62, 18, 56, 4), '#fff8e8', { ombra: 3, luce: 3, linea: 4 }); riempi(ctx, poli([X, Y - 98], [X + 11, Y - 70], [X, Y - 60], [X - 11, Y - 70]), '#ffd23f', { ombra: 2, luce: 2, linea: 3 }); alone(ctx, X, Y - 78, 110, '255,214,120', 0.5 + 0.12 * Math.sin(t * 9 + i * 2)); riempi(ctx, poli([X, Y + 14], [X + 13, Y + 38], [X, Y + 66], [X - 13, Y + 38]), '#cfeaff', { ombra: 4, luce: 5, linea: 3 }); } } ctx.restore();
}
function calici(ctx, x, y) { for (let j = 0; j < 4; j++) for (let i = 0; i < 4 - j; i++) { const X = x + (i - (3 - j) / 2) * 62, Y = y - j * 84; ctx.strokeStyle = '#eaf4ff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(X, Y - 36); ctx.lineTo(X, Y - 4); ctx.moveTo(X - 16, Y - 3); ctx.lineTo(X + 16, Y - 3); ctx.stroke(); const p = new Path2D(); p.moveTo(X - 27, Y - 78); p.quadraticCurveTo(X - 24, Y - 34, X, Y - 34); p.quadraticCurveTo(X + 24, Y - 34, X + 27, Y - 78); p.closePath(); riempi(ctx, p, '#ffd86a', { ombra: 4, luce: 6, linea: 4 }); } alone(ctx, x, y - 160, 230, '255,220,130', 0.45); }
export function villa(ctx, t) {
  ctx.fillStyle = gr(ctx, 0, P0, [[0, '#4a1f3e'], [0.6, '#8a3a4e'], [1, '#b8604e']]); ctx.fillRect(0, 0, W, P0);
  [[90, 0.1, '#ffd86a'], [530, 0.45, '#ff7aa8'], [970, 0.75, '#7fd8ff']].forEach(([x, s, c]) => { const f = arco(x, 1330, 340, 900); riempi(ctx, arco(x - 26, 1344, 392, 940), ORO, O); ctx.save(); ctx.clip(f); ctx.fillStyle = gr(ctx, 420, 1330, [[0, '#0f1444'], [1, '#4a3a9a']]); ctx.fillRect(x, 420, 340, 920); stelle(ctx, x, 340, 1200, 26, t); fuoco(ctx, x + 170, 760, 170, c, t, s); fuoco(ctx, x + 90, 1010, 110, '#fff0b0', t, s + 0.5); ctx.restore(); ctx.strokeStyle = ORO; ctx.lineWidth = 10; ctx.stroke(f); ctx.beginPath(); ctx.moveTo(x + 170, 430); ctx.lineTo(x + 170, 1330); ctx.moveTo(x, 900); ctx.lineTo(x + 340, 900); ctx.stroke(); });
  for (const x of [0, 440, 880, 1320]) { const p = new Path2D(); p.moveTo(x - 14, 380); p.lineTo(x + 94, 380); p.quadraticCurveTo(x + 78, 900, x + 98, 1420); p.lineTo(x - 18, 1420); p.quadraticCurveTo(x + 2, 900, x - 14, 380); p.closePath(); riempi(ctx, p, '#c22f4a', { ombra: 16, luce: 10, linea: 6 }); riempi(ctx, r(x - 6, 1020, 92, 26, 8), ORO, o5); } riempi(ctx, r(-20, 350, 1440, 50, 8), ORO, O);
  riempi(ctx, r(-10, 1400, 1420, 246), '#f0dcc4', { ombra: 12, luce: 9, linea: 6 }); for (let i = 0; i < 6; i++) { ctx.strokeStyle = '#c89a5a'; ctx.lineWidth = 7; ctx.strokeRect(24 + i * 232, 1440, 190, 160); } lampadario(ctx, 700, 330, 0.95, t);
  for (const x of [160, 1240]) { riempi(ctx, r(x - 150, 1450, 300, 196, 10), '#fff8ee', { ombra: 13, luce: 8, linea: 6 }); riempi(ctx, r(x - 160, 1430, 320, 30, 8), '#fff8ee', o5); calici(ctx, x, 1432); } pavimento(ctx, '#e0a878', '#5a2446');
}
export const LUCIRICCHI = { ricchipoveri: '#dcd0e0', boutique: '#d8cce0', mercato: '#d8c0d4', villa: '#e0ccd4' };
export function luciRicchi(ctx, nome, t) {
  const v = 1 + 0.07 * Math.sin(t * 1.5); ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = LUCIRICCHI[nome]; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
  if (nome === 'boutique') { for (const x of [330, 1070]) raggio(ctx, [x - 40, 480], [x + 40, 480], [x - 320, 2050], [x + 320, 2050], '255,220,150', 0.2 * v); pulviscolo(ctx, t, 100, 1200, 500, 1300, 40, '255,236,190'); }
  else if (nome === 'villa') { raggio(ctx, [560, 330], [840, 330], [-60, 2100], [1460, 2100], '255,206,120', 0.2 * v); pulviscolo(ctx, t, 60, 1280, 420, 1500, 64, '255,230,150'); }
  else { const x0 = nome === 'mercato' ? 700 : 1050; raggio(ctx, [x0 - 120, 900], [x0 + 120, 900], [x0 - 560, 2100], [x0 + 560, 2100], '255,180,90', 0.2 * v); if (x0 > 700) raggio(ctx, [250, 690], [450, 690], [-40, 2050], [690, 2050], '180,190,255', 0.13 * v); pulviscolo(ctx, t, 40, 1320, 600, 1300, 50, '255,226,150'); } ctx.restore();
}

// --- vesti: troppe marche ------------------------------------------------------------------------------
const corona = (x, y, s) => poli([x - 17 * s, y + 10 * s], [x - 19 * s, y - 10 * s], [x - 8 * s, y], [x, y - 15 * s], [x + 8 * s, y], [x + 19 * s, y - 10 * s], [x + 17 * s, y + 10 * s]);
export function trama(ctx, p) {   // corone d'oro e LUX dappertutto (marca inventata), ritagliate sul capo
  ctx.save(); ctx.clip(p); ctx.fillStyle = '#ffd23f'; ctx.textAlign = 'center'; ctx.font = FONT(25); for (let j = 0; j < 15; j++) for (let i = -3; i <= 3; i++) { const x = i * 52 + (j % 2 ? 26 : 0), y = -690 + j * 46; if ((i + j) % 2) ctx.fill(corona(x, y, 0.8)); else ctx.fillText('LUX', x, y + 9); } ctx.restore();
}
export function troppeBorse(ctx, B, t) {
  ctx.save(); ctx.strokeStyle = '#8a5a10'; ctx.lineCap = 'round'; ctx.lineWidth = 17; const c = () => { ctx.beginPath(); ctx.moveTo(-46, -700); ctx.quadraticCurveTo(0, -540, 46, -700); ctx.stroke(); }; c(); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 9; ctx.setLineDash([12, 7]); c(); ctx.restore(); riempi(ctx, corona(0, -598, 1.9), '#ffd23f', { ombra: 4, luce: 4, linea: 4 });
  for (const [m, col] of [[B.s.m, '#e8386a'], [B.d.m, '#2fa8a0']]) { ctx.save(); ctx.translate(m[0], m[1] + 6); ctx.rotate(Math.sin(t * 2.2 + m[0]) * 0.06); ctx.strokeStyle = '#8a5a10'; ctx.lineWidth = 13; ctx.beginPath(); ctx.arc(0, 38, 36, Math.PI, 0); ctx.stroke(); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 7; ctx.stroke(); riempi(ctx, r(-68, 36, 136, 112, 16), col, { ombra: 10, luce: 9, linea: 6 }); ctx.fillStyle = '#ffd23f'; ctx.fill(corona(0, 72, 1.1)); ctx.textAlign = 'center'; ctx.font = FONT(44); ctx.fillText('LUX', 0, 130); ctx.restore(); }
}
