// PRESET storia2d — terza sfida a fazioni (reel del 2026-12-30): nord contro sud, solo sui vestiti.
//   fondali: italia (Milano nella nebbia accanto al golfo al tramonto), milano (la stessa strada a ottobre e a maggio),
//            vicolo (di notte: panni stesi, lampione, bidoni), corso (la passeggiata con le luminarie e il vulcano)
//   vesti su persona(): piumino (colore, lungo e gonfio), inMano: 'sacchetto' (la spazzatura)
//   vesti su lei(): cappotto (colore, lungo e aperto), sotto: 'tuta' (riga bianca di lato)
import { riempi, lineaDi } from './persona.js';
import { r, gr, alone, raggio, pulviscolo, pavimento, insegna, FONT, SERIF } from './licei.js';
import { manicaPiumino } from './ghiaccio.js';
const W = 1400, H = 2200, P0 = 1640, O = { ombra: 9, luce: 7, linea: 6 }, o5 = { ombra: 5, luce: 4, linea: 5 };
const poli = (...q) => { const p = new Path2D(); q.forEach((c, i) => p[i ? 'lineTo' : 'moveTo'](...c)); p.closePath(); return p; };

function guglie(ctx, x, y, w, h, col) {   // cattedrale gotica a guglie, di marmo chiaro
  const p = new Path2D(); p.moveTo(x, y); const n = 7;
  for (let i = 0; i < n; i++) { const x0 = x + i * w / n, d = w / n, k = 1 - Math.abs(i - 3) / 3.6, top = y - h * (0.42 + 0.4 * k); p.lineTo(x0, top); p.lineTo(x0 + d * 0.32, top); p.lineTo(x0 + d * 0.5, top - h * 0.2); p.lineTo(x0 + d * 0.68, top); p.lineTo(x0 + d, top); }
  p.lineTo(x + w, y); p.closePath(); riempi(ctx, p, col, { ombra: 12, luce: 9, linea: 6 });
  for (let i = 0; i < n; i++) { const c = x + (i + 0.5) * w / n, k = 1 - Math.abs(i - 3) / 3.6, hh = h * (0.16 + 0.16 * k), y0 = y - h * 0.24, b = w / n * 0.27; const f = new Path2D(); f.moveTo(c - b, y0); f.lineTo(c - b, y0 - hh * 0.6); f.quadraticCurveTo(c - b, y0 - hh * 0.9, c, y0 - hh); f.quadraticCurveTo(c + b, y0 - hh * 0.9, c + b, y0 - hh * 0.6); f.lineTo(c + b, y0); f.closePath(); riempi(ctx, f, '#ffd98a', o5); ctx.strokeStyle = '#6a6484'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(c, y0); ctx.lineTo(c, y0 - hh); ctx.stroke(); }
  for (const c of [0.21, 0.5, 0.79]) { const f = new Path2D(), px = x + w * c, b = w * 0.055; f.moveTo(px - b, y); f.lineTo(px - b, y - h * 0.12); f.quadraticCurveTo(px - b, y - h * 0.17, px, y - h * 0.2); f.quadraticCurveTo(px + b, y - h * 0.17, px + b, y - h * 0.12); f.lineTo(px + b, y); f.closePath(); riempi(ctx, f, '#5a4a5e', o5); }
}
function tram(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x + Math.sin(t * 0.5) * 14, y); ctx.scale(s, s); ctx.strokeStyle = '#241c34'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-40, -330); ctx.lineTo(20, -400); ctx.lineTo(-10, -470); ctx.stroke();
  riempi(ctx, r(-300, -330, 600, 270, 34), '#f0a93a', { ombra: 14, luce: 10, linea: 7 }); riempi(ctx, r(-306, -346, 612, 40, 18), '#f4ecdc', O); riempi(ctx, r(-300, -130, 600, 34, 4), '#b8492e', o5);
  for (let i = 0; i < 5; i++) { riempi(ctx, r(-270 + i * 112, -286, 92, 128, 12), '#fff0b8', o5); if (i % 2) { ctx.fillStyle = 'rgba(40,24,50,0.7)'; ctx.beginPath(); ctx.arc(-224 + i * 112, -212, 24, 0, 7); ctx.fill(); ctx.fillRect(-252 + i * 112, -190, 56, 30); } }
  for (const c of [-180, -90, 90, 180]) { const q = new Path2D(); q.arc(c, -34, 34, 0, 7); riempi(ctx, q, '#3a3450', o5); } alone(ctx, 300, -100, 130, '255,240,180', 0.9); ctx.restore();
}
function vulcano(ctx, x, y, w, h, col, t) {
  const p = new Path2D(); p.moveTo(x - w / 2, y); p.bezierCurveTo(x - w * 0.28, y - h * 0.2, x - w * 0.18, y - h * 0.8, x - w * 0.1, y - h * 0.95); p.quadraticCurveTo(x - w * 0.03, y - h * 0.86, x + w * 0.04, y - h * 0.92); p.bezierCurveTo(x + w * 0.09, y - h * 0.7, x + w * 0.12, y - h * 0.7, x + w * 0.17, y - h * 0.74); p.bezierCurveTo(x + w * 0.26, y - h * 0.4, x + w * 0.34, y - h * 0.12, x + w / 2, y); p.closePath(); riempi(ctx, p, col, { ombra: 16, luce: 10, linea: 6 });
  for (let i = 0; i < 4; i++) { const u = (t * 0.12 + i / 4) % 1; ctx.fillStyle = `rgba(255,226,214,${0.4 * (1 - u)})`; ctx.beginPath(); ctx.arc(x - w * 0.03 + u * 70, y - h - u * 150, 22 + u * 46, 0, 7); ctx.fill(); }
}
function mare(ctx, x0, w, y0, y1, a, b, t) {
  ctx.fillStyle = gr(ctx, y0, y1, [[0, a], [1, b]]); ctx.fillRect(x0, y0, w, y1 - y0); ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, y1 - y0); ctx.clip(); ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) { const y = y0 + 10 + (i * 37) % Math.max(20, y1 - y0 - 16), x = x0 + (i * 173) % w; ctx.strokeStyle = `rgba(255,236,180,${0.25 + 0.55 * Math.max(0, Math.sin(t * 2.4 + i * 1.7))})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 30 + (i * 13) % 50, y); ctx.stroke(); } ctx.restore();
}
function limoni(ctx, x, y, n, dir, t) {   // ramo di limoni che scende dall'alto
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.2) * 0.02); ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -30); ctx.quadraticCurveTo(dir * n * 45, 30, dir * n * 92, 130); ctx.stroke();
  for (let i = 0; i < n * 3; i++) { const u = (i + 0.5) / (n * 3), px = dir * n * 92 * u, py = -30 + 160 * u * u + (i % 2 ? 24 : -20); ctx.save(); ctx.translate(px, py); ctx.rotate(i * 1.3); const f = new Path2D(); f.moveTo(-52, 0); f.quadraticCurveTo(0, -36, 52, 0); f.quadraticCurveTo(0, 36, -52, 0); riempi(ctx, f, i % 3 ? '#3f8a4a' : '#5fae54', o5); ctx.restore(); }
  for (let i = 0; i < n; i++) { const u = (i + 0.7) / n, px = dir * n * 92 * u, py = 40 + 150 * u * u; const l = new Path2D(); l.moveTo(px, py - 44); l.bezierCurveTo(px + 50, py - 40, px + 46, py + 34, px + 8, py + 44); l.quadraticCurveTo(px, py + 60, px - 8, py + 44); l.bezierCurveTo(px - 46, py + 34, px - 50, py - 40, px, py - 44); riempi(ctx, l, '#ffd83a', { ombra: 9, luce: 7, linea: 5 }); } ctx.restore();
}
function nebbia(ctx, x0, w, y0, h, t, k = 1) {
  ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, w, H); ctx.clip(); for (let i = 0; i < 9; i++) { const x = x0 + ((i * 211 + t * 26 * (i % 2 ? 1 : -1)) % w + w) % w, y = y0 + (i * 137) % h; alone(ctx, x, y, 330, '205,214,240', 0.3 * k); } ctx.restore();
}
function albero(ctx, x, y, cols, t, cade) {
  riempi(ctx, poli([x - 26, y], [x - 14, y - 560], [x + 16, y - 560], [x + 30, y]), '#5a3a34', O);
  for (const [i, [dx, dy, R]] of [[-120, -600, 120], [110, -610, 128], [-60, -740, 130], [70, -760, 116], [0, -640, 140]].entries()) { const p = new Path2D(); for (let q = 0; q <= 10; q++) { const a = q * Math.PI / 5, rr = R * (1 + 0.02 * Math.sin(t * 2 + q + i)); q ? p.quadraticCurveTo(x + dx + Math.cos(a - 0.31) * rr * 1.2, y + dy + Math.sin(a - 0.31) * rr * 1.2, x + dx + Math.cos(a) * rr, y + dy + Math.sin(a) * rr) : p.moveTo(x + dx + rr, y + dy); } riempi(ctx, p, cols[i % cols.length], { ombra: 16, luce: 12, linea: 5 }); }
  for (let i = 0; i < 12; i++) { const u = (t * 0.16 * cade + i * 0.083) % 1; ctx.fillStyle = cols[i % cols.length]; ctx.beginPath(); ctx.ellipse(x - 200 + (i * 97) % 400 + Math.sin(t * 1.6 + i) * 34, y - 640 + u * 760, 14, 8, t * 2 + i, 0, 7); ctx.fill(); }
}
function lampione(ctx, x, y, h) {
  riempi(ctx, r(x - 10, y - h, 20, h, 6), '#2a2440', o5); riempi(ctx, r(x - 30, y - 34, 60, 36, 8), '#2a2440', o5); riempi(ctx, poli([x - 40, y - h - 100], [x + 40, y - h - 100], [x + 26, y - h], [x - 26, y - h]), '#fff0b0', o5); riempi(ctx, poli([x - 54, y - h - 98], [x, y - h - 150], [x + 54, y - h - 98]), '#2a2440', o5); alone(ctx, x, y - h - 50, 240, '255,206,110', 0.75);
}
function casa(ctx, x, w, y0, col, sem = 0) {   // palazzo del sud: persiane, balconcini coi gerani, finestre accese
  riempi(ctx, r(x, y0, w, P0 - y0 + 6), col, { ombra: 14, luce: 9, linea: 7 }); riempi(ctx, r(x - 14, y0 - 26, w + 28, 36, 6), '#c9694a', O); const n = Math.max(1, Math.round(w / 210)), d = w / n;
  for (let j = 0; y0 + 90 + j * 300 < P0 - 420; j++) for (let i = 0; i < n; i++) { const cx = x + d * (i + 0.5), y = y0 + 90 + j * 300, on = (i + j + sem) % 3 !== 1; riempi(ctx, r(cx - 40, y, 80, 160, 6), on ? '#ffd982' : '#4a3a62', o5); if (on) alone(ctx, cx, y + 80, 130, '255,206,110', 0.4); for (const l of [-1, 1]) { riempi(ctx, r(cx + (l > 0 ? 42 : -78), y - 4, 36, 168, 4), '#3f8a72', o5); ctx.strokeStyle = 'rgba(20,40,50,0.45)'; ctx.lineWidth = 4; for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.moveTo(cx + (l > 0 ? 47 : -73), y + 14 + k * 19); ctx.lineTo(cx + (l > 0 ? 73 : -47), y + 14 + k * 19); ctx.stroke(); } }
    ctx.strokeStyle = '#2a2038'; ctx.lineWidth = 6; ctx.strokeRect(cx - 84, y + 128, 168, 56); for (let k = 1; k < 8; k++) { ctx.beginPath(); ctx.moveTo(cx - 84 + k * 21, y + 128); ctx.lineTo(cx - 84 + k * 21, y + 184); ctx.stroke(); } for (let k = 0; k < 5; k++) { const f = new Path2D(); f.arc(cx - 66 + k * 33, y + 122 - (k % 2) * 8, 17, 0, 7); riempi(ctx, f, k % 2 ? '#e8386a' : '#ff6f7a', { ombra: 4, luce: 4, linea: 3 }); } }
}

export function italia(ctx, t) {
  ctx.fillStyle = gr(ctx, 0, P0, [[0, '#232a4e'], [0.6, '#5a6a94'], [1, '#93a4c4']]); ctx.fillRect(0, 0, 700, P0);
  guglie(ctx, 30, 1420, 640, 940, '#c4c2d8'); ctx.fillStyle = '#6a7498'; ctx.fillRect(0, 1420, 700, 230); tram(ctx, 330, P0 + 4, 0.86, t); nebbia(ctx, 0, 700, 800, 700, t, 0.8);
  ctx.save(); ctx.beginPath(); ctx.rect(700, 0, 700, P0); ctx.clip(); ctx.fillStyle = gr(ctx, 0, 1240, [[0, '#6a2f78'], [0.45, '#e0584e'], [0.8, '#ffab4a'], [1, '#ffe08a']]); ctx.fillRect(700, 0, 700, P0); alone(ctx, 890, 1130, 520, '255,240,170', 0.95); ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.arc(890, 1140, 84, 0, 7); ctx.fill();
  vulcano(ctx, 1130, 1246, 760, 440, '#7a4a86', t); mare(ctx, 700, 700, 1240, P0, '#f0884e', '#2f6a9a', t); riempi(ctx, r(700, 1560, 710, 90), '#f0dcb8', O); for (let i = 0; i < 9; i++) riempi(ctx, r(716 + i * 80, 1470, 30, 96, 12), '#fff0d4', o5); riempi(ctx, r(700, 1450, 710, 30, 6), '#fff0d4', o5); limoni(ctx, 1400, 640, 6, -1, t); ctx.restore();
  riempi(ctx, r(120, 400, 440, 156, 22), '#1a2148', O); insegna(ctx, 'NORD', 340, 482, 116, '#4fa8ff', FONT(116)); riempi(ctx, r(850, 400, 400, 156, 22), '#6a1f3e', O); insegna(ctx, 'SUD', 1050, 482, 116, '#ff8a1f', FONT(116));
  pavimento(ctx, '#66749a', '#252a4c', 0, 700); pavimento(ctx, '#e8a468', '#7a3a52', 700, W); ctx.fillStyle = '#fff0c0'; ctx.fillRect(692, 0, 16, P0); ctx.fill(poli([692, P0], [708, P0], [730, H], [670, H]));
}
export function milano(ctx, t) {   // la stessa strada: a sinistra ottobre, a destra maggio
  const L = [[0, ['#2a2f52', '#6a7698', '#9aa6c0'], '#8a90ae', ['#d9782e', '#c2502a', '#e8a03a']], [700, ['#2f9ae0', '#8fd4f4', '#fff0c0'], '#f0c890', ['#ff9fc4', '#ffc4dc', '#f47fb0']]];
  for (const [x0, c, muro, foglie] of L) { ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, 700, P0); ctx.clip(); ctx.fillStyle = gr(ctx, 0, P0, [[0, c[0]], [0.6, c[1]], [1, c[2]]]); ctx.fillRect(x0, 0, 700, P0); if (x0) { alone(ctx, 1250, 330, 420, '255,244,170', 1); ctx.fillStyle = '#fff6c0'; ctx.beginPath(); ctx.arc(1250, 330, 78, 0, 7); ctx.fill(); }
    guglie(ctx, x0 + 250, 1300, 420, 620, x0 ? '#ffeed4' : '#b4b6d0'); riempi(ctx, r(x0 - 10, 1060, 260, 600), muro, O); riempi(ctx, r(x0 + 240, 1290, 480, 370), muro, O);
    for (let i = 0; i < 4; i++) riempi(ctx, r(x0 + 268 + i * 110, 1340, 70, 120, 8), x0 ? '#bfeaff' : '#ffd982', o5); riempi(ctx, r(x0 + 250, 1500, 460, 40, 6), x0 ? '#e0503a' : '#5a5078', o5);
    albero(ctx, x0 + 130, P0 + 8, foglie, t, x0 ? 0.5 : 1); riempi(ctx, r(x0 + 210, 390, 430, 210, 22), '#fffaf0', O); riempi(ctx, r(x0 + 210, 390, 430, 70, [22, 22, 0, 0]), x0 ? '#e8386a' : '#3a5a9a', o5); for (const k of [290, 560]) riempi(ctx, r(x0 + k, 366, 20, 56, 8), '#c4cede', o5);
    ctx.fillStyle = '#2a2038'; ctx.font = FONT(78); ctx.textAlign = 'center'; ctx.fillText(x0 ? 'MAGGIO' : 'OTTOBRE', x0 + 425, 562); ctx.restore(); }
  nebbia(ctx, 0, 700, 700, 800, t, 0.9); pavimento(ctx, '#6a7494', '#282c4c', 0, 700); pavimento(ctx, '#f0c890', '#9a6a5a', 700, W); ctx.fillStyle = '#fff'; ctx.fillRect(692, 0, 16, P0); ctx.fill(poli([692, P0], [708, P0], [730, H], [670, H]));
}
function panni(ctx, y, t, sem) {
  const f = (x) => y + 90 * (1 - ((x - 700) / 700) ** 2); ctx.strokeStyle = '#e8dcc8'; ctx.lineWidth = 5; ctx.beginPath(); for (let x = 0; x <= W; x += 50) ctx[x ? 'lineTo' : 'moveTo'](x, f(x)); ctx.stroke(); const C = ['#fff3e0', '#e8586a', '#5fb0e8', '#ffd23f', '#7ac48a', '#ff9f6a'];
  for (let i = 0; i < 7; i++) { const x = 150 + i * 180, q = Math.sin(t * 1.7 + i + sem) * 12, c = C[(i + sem) % 6], y0 = f(x); let p; if ((i + sem) % 3 === 0) { p = poli([x - 50, y0], [x + 50, y0], [x + 84, y0 + 56], [x + 52, y0 + 76], [x + 48 + q, y0 + 180], [x - 48 + q, y0 + 180], [x - 52, y0 + 76], [x - 84, y0 + 56]); } else if ((i + sem) % 3 === 1) p = poli([x - 66, y0], [x + 66, y0], [x + 60 + q, y0 + 210], [x - 60 + q, y0 + 206]); else p = poli([x - 42, y0], [x + 42, y0], [x + 48 + q, y0 + 200], [x + 8 + q, y0 + 200], [x, y0 + 70], [x - 8 + q, y0 + 200], [x - 48 + q, y0 + 200]); riempi(ctx, p, c, { ombra: 9, luce: 7, linea: 5 }); for (const l of [-34, 34]) riempi(ctx, r(x + l - 5, y0 - 16, 10, 30, 3), '#c98a4a', { ombra: 2, luce: 2, linea: 3 }); }
}
export function vicolo(ctx, t) {
  ctx.fillStyle = gr(ctx, 0, P0, [[0, '#171a44'], [0.6, '#4a3a7a'], [1, '#8a5a8a']]); ctx.fillRect(0, 0, W, P0); for (let i = 0; i < 26; i++) { ctx.fillStyle = `rgba(255,250,220,${0.4 + 0.5 * Math.sin(t * 2 + i)})`; ctx.beginPath(); ctx.arc(480 + (i * 89) % 440, 30 + (i * 61) % 700, 4, 0, 7); ctx.fill(); }
  vulcano(ctx, 700, 1300, 560, 330, '#3a2f6a', t); casa(ctx, 420, 160, 760, '#c87a5a', 1); casa(ctx, 830, 170, 700, '#d8985a', 2); casa(ctx, -40, 470, 120, '#d9863e', 0); casa(ctx, 980, 470, 60, '#c9584e', 1); panni(ctx, 330, t, 0); panni(ctx, 640, t, 2);
  riempi(ctx, r(60, 1230, 230, 416, [110, 110, 0, 0]), '#5a2f2a', O); riempi(ctx, r(84, 1256, 182, 390, [90, 90, 0, 0]), '#8a4a2e', o5); lampione(ctx, 380, P0 + 6, 620);
  // bidoni pieni con i sacchi
  for (const [x, c, s] of [[1010, '#3f8a5a', 'UMIDO'], [1220, '#3a6ab0', 'CARTA']]) { for (const k of [-50, 34]) { const q = new Path2D(); q.arc(x + 85 + k, 1330, 58, 0, 7); riempi(ctx, q, '#2c2838', o5); } riempi(ctx, poli([x, 1360], [x + 176, 1360], [x + 160, 1644], [x + 16, 1644]), c, { ombra: 13, luce: 9, linea: 7 }); riempi(ctx, r(x - 10, 1340, 196, 34, 10), c, O); ctx.fillStyle = '#fff'; ctx.font = FONT(42); ctx.textAlign = 'center'; ctx.fillText(s, x + 88, 1480); }
  pavimento(ctx, '#6a5478', '#231a3c');
}
export function corso(ctx, t) {
  ctx.fillStyle = gr(ctx, 0, 1200, [[0, '#2a1f5e'], [0.5, '#a8407a'], [0.85, '#ff8a5a'], [1, '#ffd08a']]); ctx.fillRect(0, 0, W, P0); vulcano(ctx, 720, 1250, 620, 360, '#5a3a7a', t); mare(ctx, 340, 760, 1246, P0, '#e8785a', '#34508a', t);
  casa(ctx, -30, 420, 420, '#e8a04a', 0); casa(ctx, 1010, 430, 360, '#d8685a', 2);
  riempi(ctx, r(-20, 1240, 380, 80, 8), '#7a2038', O); insegna(ctx, 'BAR', 170, 1282, 70, '#ffb02e', SERIF(70)); for (let i = 0; i < 8; i++) riempi(ctx, poli([-20 + i * 48, 1320], [28 + i * 48, 1320], [28 + i * 48, 1384], [4 + i * 48, 1400], [-20 + i * 48, 1384]), i % 2 ? '#fff3dc' : '#e0453a', o5); riempi(ctx, r(30, 1400, 280, 246, 6), '#ffd982', o5); alone(ctx, 170, 1520, 260, '255,214,130', 0.7);
  riempi(ctx, r(1040, 1240, 380, 80, 8), '#1f4a5a', O); insegna(ctx, 'GELATI', 1226, 1282, 62, '#4fe0d0', SERIF(62)); riempi(ctx, r(1070, 1350, 310, 296, 6), '#ffe2a8', o5); for (let i = 0; i < 5; i++) { const q = new Path2D(); q.arc(1106 + i * 58, 1500, 30, 0, 7); riempi(ctx, q, ['#ff9fc4', '#8ad4a0', '#fff0c0', '#b87a4a', '#ff7a5a'][i], o5); } riempi(ctx, r(1060, 1506, 330, 140, 6), '#f4ecdc', O);
  // luminarie: tre archi di lampadine colorate
  const C = ['#ffd23f', '#ff5a7a', '#5fe0c0', '#ffffff', '#7ab8ff']; for (let k = 0; k < 3; k++) { const y0 = 330 + k * 210, m = 60 + k * 170; ctx.strokeStyle = '#2a2040'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(m, y0 + 210); ctx.quadraticCurveTo(700, y0 - 240, W - m, y0 + 210); ctx.stroke(); for (let i = 0; i <= 18; i++) { const u = i / 18, x = (1 - u) ** 2 * m + 2 * u * (1 - u) * 700 + u * u * (W - m), y = (1 - u) ** 2 * (y0 + 210) + 2 * u * (1 - u) * (y0 - 240) + u * u * (y0 + 210), on = 0.55 + 0.45 * Math.sin(t * 5 + i * 1.3 + k * 2), q = new Path2D(); q.arc(x, y + 14, 17 - k * 3, 0, 7); riempi(ctx, q, C[(i + k) % 5], { ombra: 3, luce: 3, linea: 3 }); alone(ctx, x, y + 14, 70, '255,220,150', 0.65 * on); } }
  riempi(ctx, r(350, 1560, 700, 88), '#f0dcb8', O); for (let i = 0; i < 9; i++) riempi(ctx, r(366 + i * 78, 1476, 28, 90, 12), '#fff0d4', o5); riempi(ctx, r(346, 1456, 708, 28, 6), '#fff0d4', o5); lampione(ctx, 430, P0 + 8, 540); lampione(ctx, 970, P0 + 8, 540);
  pavimento(ctx, '#d89a6a', '#5a2f58');
}

export const LUCISUD = { italia: '#d4c8dc', milano: '#e2dce6', vicolo: '#a89ad4', corso: '#d6bcd6' };
export function luciSud(ctx, nome, t) {
  const v = 1 + 0.07 * Math.sin(t * 1.5); ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = LUCISUD[nome]; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
  if (nome === 'italia') { raggio(ctx, [840, 1000], [960, 1000], [560, 2150], [1500, 2150], '255,180,80', 0.42 * v); raggio(ctx, [260, 0], [420, 0], [20, 1950], [640, 1950], '130,180,255', 0.3 * v); pulviscolo(ctx, t, 720, 640, 600, 1200, 40, '255,226,150'); pulviscolo(ctx, t, 30, 640, 600, 1200, 26, '190,215,255'); }
  else if (nome === 'milano') { raggio(ctx, [1180, 260], [1330, 260], [720, 2000], [1400, 2000], '255,226,130', 0.2 * v); pulviscolo(ctx, t, 720, 660, 500, 1200, 34, '255,220,235'); }
  else if (nome === 'vicolo') { raggio(ctx, [340, 960], [420, 960], [60, 2000], [900, 2000], '255,196,100', 0.6 * v); alone(ctx, 620, 1400, 760, '255,170,90', 0.32 * v); pulviscolo(ctx, t, 60, 1280, 700, 1100, 40, '255,220,150'); }
  else { alone(ctx, 700, 1150, 850, '255,170,100', 0.3 * v); for (const x of [430, 970]) raggio(ctx, [x - 40, 1040], [x + 40, 1040], [x - 330, 2050], [x + 330, 2050], '255,206,120', 0.42 * v); pulviscolo(ctx, t, 60, 1280, 500, 1300, 54, '255,230,170'); }
  ctx.restore();
}

// --- vesti ---------------------------------------------------------------------------------------------
export function piuminoLungo(ctx, col, y0) {   // piumino chiuso fino al collo, a salsicciotti, giù fino ai fianchi
  const n = 6, h = (-372 - y0) / n; for (let i = n - 1; i >= 0; i--) riempi(ctx, r(-[134, 150, 150, 146, 142, 138][i], y0 + i * h - 6, [134, 150, 150, 146, 142, 138][i] * 2, h + 14, 30), col, { ombra: 13, luce: 11, linea: 5.5 });
  riempi(ctx, r(-86, y0 - 52, 172, 66, 30), col, { ombra: 10, luce: 10, linea: 5.5 }); ctx.strokeStyle = '#c4cede'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, y0 - 40); ctx.lineTo(0, -380); ctx.stroke(); riempi(ctx, r(-7, y0 - 20, 14, 34, 5), '#e8eef8', { ombra: 2, luce: 2, linea: 3 });
}
export function manicaLunga(ctx, l, b, col, sp) { ctx.save(); manicaPiumino(ctx, [l * 122, -664 + sp], b.g, b.m, col); ctx.restore(); }
export function sacchetto(ctx, m, t) {   // il sacco della spazzatura chiuso col nodo
  ctx.save(); ctx.translate(m[0], m[1] + 8); ctx.rotate(Math.sin(t * 2.4) * 0.06); const p = new Path2D(); p.moveTo(-14, 0); p.bezierCurveTo(-40, 50, -110, 70, -104, 170); p.quadraticCurveTo(-96, 236, 0, 236); p.quadraticCurveTo(96, 236, 104, 170); p.bezierCurveTo(110, 70, 40, 50, 14, 0); p.closePath(); riempi(ctx, p, '#4a4a66', { ombra: 13, luce: 11, linea: 6 });
  ctx.strokeStyle = 'rgba(200,210,250,0.55)'; ctx.lineWidth = 7; ctx.lineCap = 'round'; for (const [a, b, c, d] of [[-14, 40, -56, 120], [10, 44, 44, 130], [-60, 160, -50, 200]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); } for (const l of [-1, 1]) riempi(ctx, poli([0, 6], [l * 44, -34], [l * 30, 14]), '#4a4a66', o5); ctx.restore();
}
export function cappottoLei(ctx, col, y0) {   // cappotto lungo aperto, revers larghi
  for (const l of [-1, 1]) { const a = new Path2D(); a.moveTo(l * 40, y0 - 30); a.bezierCurveTo(l * 90, y0 - 32, l * 126, y0 - 22, l * 130, y0 + 24); a.bezierCurveTo(l * 136, y0 + 130, l * 112, -520, l * 116, -400); a.quadraticCurveTo(l * 136, -260, l * 148, -120); a.quadraticCurveTo(l * 104, -106, l * 78, -112); a.lineTo(l * 62, -440); a.lineTo(l * 52, y0 + 170); a.lineTo(l * 30, y0 + 20); a.closePath(); riempi(ctx, a, col, { ombra: 12, luce: 10, linea: 6 });
    riempi(ctx, poli([l * 40, y0 - 30], [l * 92, y0 + 8], [l * 74, y0 + 46], [l * 92, y0 + 62], [l * 54, y0 + 190], [l * 30, y0 + 20]), col, { ombra: 5, luce: 11, linea: 5 }); ctx.strokeStyle = lineaDi(col); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(l * 80, -396); ctx.lineTo(l * 116, -356); ctx.stroke(); }
}
