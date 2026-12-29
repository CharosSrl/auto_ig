// PRESET storia2d — il primo giorno di lavoro (reel del 2026-12-27). Raggi di luce protagonisti (Antonio, 2026-12-26:
// "raggi di luce provenienti da una qualsiasi fonte luminosa funziona"): sole dalle veneziane, luce dall'ascensore, lampade.
//   fondali: ufficio (open space, a destra l'ascensore aperto), ascensore (dentro, con lo specchio), areacaffe
//   scrivanie: scena {scrivanie: [x, …]} davanti ai colleghi · vassoio(ctx, m, t) = i caffè in mano (def.vassoio di lei)
import { riempi } from './persona.js';
const W = 1400, H = 2200, P0 = 1640;
const FONT = (px, w = 900) => `${w} ${px}px Lato, "DejaVu Sans", sans-serif`;
const r = (x, y, w, h, rad = 0) => { const p = new Path2D(); p.roundRect(x, y, w, h, rad); return p; };
const gr = (ctx, y0, y1, st) => { const g = ctx.createLinearGradient(0, y0, 0, y1); st.forEach(([k, c]) => g.addColorStop(k, c)); return g; };
function alone(ctx, x, y, R, rgb, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - R, y - R, 2 * R, 2 * R);
}
// un raggio: dal lato [a,b] della fonte al lato [c,d] dove arriva, che si spegne strada facendo
function raggio(ctx, a, b, c, d, rgb, k) {
  const g = ctx.createLinearGradient((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (c[0] + d[0]) / 2, (c[1] + d[1]) / 2);
  g.addColorStop(0, `rgba(${rgb},${k})`); g.addColorStop(0.6, `rgba(${rgb},${k * 0.45})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...d); ctx.lineTo(...c); ctx.closePath(); ctx.fill();
}
function pulviscolo(ctx, t, x0, w, y0, h, n = 44, rgb = '255,236,180') {
  for (let i = 0; i < n; i++) {
    const x = x0 + (i * 211 + t * 16) % w, y = y0 + (i * 137 + Math.sin(t * 0.7 + i) * 40 + t * 10) % h, a = 0.2 + 0.6 * Math.max(0, Math.sin(t * 2.6 + i * 1.9));
    ctx.fillStyle = `rgba(${rgb},${a})`; ctx.beginPath(); ctx.arc(x, y, 3 + (i % 3) * 1.7, 0, 7); ctx.fill();
  }
}
function neon(ctx, testo, x, y, px, col, t, rot = -0.04) {
  const on = Math.sin(t * 23) > -0.9 || Math.sin(t * 1.9) < 0.5 ? 1 : 0.35;
  ctx.save(); ctx.globalAlpha = on; ctx.translate(x, y); ctx.rotate(rot); ctx.font = `italic 900 ${px}px "DejaVu Serif", Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.shadowColor = col; ctx.shadowBlur = 40; ctx.strokeStyle = col; ctx.lineWidth = px * 0.09; ctx.strokeText(testo, 0, 0); ctx.shadowBlur = 0; ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = px * 0.03; ctx.strokeText(testo, 0, 0); ctx.restore();
}
function pavimento(ctx, a, b) {
  ctx.fillStyle = gr(ctx, P0, H, [[0, a], [1, b]]); ctx.fillRect(0, P0, W, H - P0);
  ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 4;
  for (let i = -8; i < 9; i++) { ctx.beginPath(); ctx.moveTo(700 + i * 120, P0); ctx.lineTo(700 + i * 290, H); ctx.stroke(); }
}
function pianta(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 9; i++) {
    const a = -1.25 + i * 0.31 + Math.sin(t * 1.2 + i) * 0.02, L = 250 - Math.abs(i - 4) * 18;
    ctx.save(); ctx.translate(0, -120); ctx.rotate(a); const f = new Path2D(); f.moveTo(0, 0); f.bezierCurveTo(-44, -L * 0.4, -34, -L * 0.8, 0, -L); f.bezierCurveTo(34, -L * 0.8, 44, -L * 0.4, 0, 0);
    riempi(ctx, f, i % 2 ? '#3f9a5c' : '#2f7f5a', { ombra: 8, luce: 6, linea: 5 }); ctx.restore();
  }
  const v = new Path2D(); v.moveTo(-78, -140); v.lineTo(78, -140); v.lineTo(58, 0); v.lineTo(-58, 0); v.closePath(); riempi(ctx, v, '#ff8a5c', { ombra: 12, luce: 9, linea: 6 }); ctx.restore();
}

export function ufficio(ctx, t) {
  ctx.fillStyle = gr(ctx, 0, P0, [[0, '#1c2a52'], [0.6, '#2c4a72'], [1, '#31587a']]); ctx.fillRect(0, 0, W, P0);
  ctx.fillStyle = 'rgba(255,255,255,0.045)'; for (let j = 0; j < 22; j++) for (let i = 0; i < 9; i++) ctx.fillRect(i * 170 + (j % 2) * 85 - 40, 120 + j * 70, 158, 60);   // mattoni dipinti
  // vetrata sulla città all'alba, con le veneziane
  riempi(ctx, r(30, 300, 640, 740, 10), '#1a2038', { ombra: 8, luce: 6, linea: 7 });
  ctx.save(); ctx.clip(r(54, 324, 592, 692, 4));
  ctx.fillStyle = gr(ctx, 324, 1016, [[0, '#4a4fa8'], [0.4, '#f0708a'], [0.75, '#ffb84e'], [1, '#ffe9a0']]); ctx.fillRect(54, 324, 592, 692);
  alone(ctx, 330, 780, 420, '255,240,170', 1); ctx.fillStyle = '#fffbe0'; ctx.beginPath(); ctx.arc(330, 780, 62, 0, 7); ctx.fill();
  for (let i = 0; i < 9; i++) { const h = 130 + (i * 83) % 230, x = 48 + i * 68; ctx.fillStyle = i % 2 ? '#4a2f62' : '#5e3b78'; ctx.fillRect(x, 1016 - h, 66, h); for (let k = 0; k < 6; k++) if ((i * 3 + k * 5) % 4) { ctx.fillStyle = '#ffd97a'; ctx.fillRect(x + 12 + (k % 2) * 26, 1034 - h + Math.floor(k / 2) * 34, 14, 18); } }
  ctx.restore();
  for (const x of [240, 446]) riempi(ctx, r(x, 316, 18, 708), '#1a2038', { ombra: 3, luce: 3, linea: 4 });
  for (let i = 0; i < 7; i++) riempi(ctx, r(44, 322 + i * 30, 612, 15, 4), '#e8d9c0', { ombra: 4, luce: 3, linea: 3 });
  riempi(ctx, r(10, 1024, 680, 28, 6), '#e8edf4', { ombra: 6, luce: 0, linea: 6 });
  // neon e bacheca coi post-it
  neon(ctx, 'si lavora!', 890, 420, 92, '#ff5fa8', t);
  riempi(ctx, r(730, 540, 330, 380, 10), '#f4f7fb', { ombra: 9, luce: 0, linea: 7 }); ctx.fillStyle = '#1f2a44'; ctx.textAlign = 'center'; ctx.font = FONT(48); ctx.fillText('RIUNIONE', 895, 604); ctx.fillStyle = '#d3264a'; ctx.font = FONT(60); ctx.fillText('ore 9', 895, 670);
  [['#ffd23f', 756, 710], ['#ff9fb0', 852, 722], ['#9fe0f0', 948, 706], ['#b0e08a', 800, 812], ['#ffb02e', 902, 816]].forEach(([c, x, y], i) => { ctx.save(); ctx.translate(x + 40, y + 40); ctx.rotate([-0.06, 0.05, -0.03, 0.06, -0.05][i]); riempi(ctx, r(-40, -40, 80, 80, 3), c, { ombra: 5, luce: 0, linea: 3 }); ctx.fillStyle = 'rgba(40,20,50,0.45)'; ctx.fillRect(-26, -16, 52, 6); ctx.fillRect(-26, 2, 36, 6); ctx.restore(); });
  pianta(ctx, 1010, 1650, 1.25, t);
  // ascensore aperto: dentro è tutta luce
  riempi(ctx, r(1112, 520, 330, 1124, 8), '#8a94b0', { ombra: 10, luce: 8, linea: 7 });
  ctx.fillStyle = gr(ctx, 560, P0, [[0, '#fffdf0'], [0.5, '#ffe6a8'], [1, '#ffc46a']]); ctx.fillRect(1142, 560, 280, 1080);
  ctx.strokeStyle = 'rgba(190,120,40,0.4)'; ctx.lineWidth = 5; ctx.strokeRect(1190, 610, 260, 860); ctx.beginPath(); ctx.moveTo(1190, 1250); ctx.lineTo(1400, 1250); ctx.stroke();
  riempi(ctx, r(1142, 560, 34, 1080), '#c3cbe0', { ombra: 6, luce: 5, linea: 5 });
  riempi(ctx, r(1190, 440, 170, 66, 10), '#151a2c', { ombra: 4, luce: 0, linea: 5 }); ctx.fillStyle = '#ffb02e'; ctx.font = FONT(46); ctx.fillText('▲ 7', 1275, 490);
  // lampade a sospensione
  for (const x of [250, 640, 960]) { ctx.strokeStyle = '#0e1430'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 160); ctx.stroke(); const c = new Path2D(); c.moveTo(x - 30, 150); c.lineTo(x + 30, 150); c.lineTo(x + 86, 236); c.lineTo(x - 86, 236); c.closePath(); riempi(ctx, c, '#ffb02e', { ombra: 9, luce: 8, linea: 6 }); ctx.fillStyle = '#fff8dc'; ctx.beginPath(); ctx.ellipse(x, 238, 70, 13, 0, 0, 7); ctx.fill(); }
  pavimento(ctx, '#7a5a6a', '#33264a');
  riempi(ctx, r(-20, P0 - 26, 1130, 30), '#16203e', { ombra: 4, luce: 4, linea: 5 });
}

const TAZZE = ['#ff5f7a', '#ffd23f', '#6fdc9a'];
export function scrivanie(ctx, xs, t) {
  xs.forEach((x, i) => {
    for (const l of [-1, 1]) riempi(ctx, r(x + l * 108 - 11, 1320, 22, 340, 6), '#2a3050', { ombra: 4, luce: 4, linea: 5 });
    riempi(ctx, r(x - 120, 1334, 240, 170, 6), '#e8d2b0', { ombra: 14, luce: 8, linea: 6 });
    riempi(ctx, r(x - 138, 1296, 276, 40, 8), '#f4b56a', { ombra: 9, luce: 6, linea: 6 });
    alone(ctx, x - 30, 1210, 150, '150,220,255', 0.3 + 0.04 * Math.sin(t * 8 + i));
    riempi(ctx, r(x - 104, 1186, 150, 104, 10), '#c3cbe0', { ombra: 8, luce: 7, linea: 5 }); ctx.fillStyle = '#8a94b0'; ctx.beginPath(); ctx.arc(x - 29, 1238, 13, 0, 7); ctx.fill();
    riempi(ctx, r(x - 116, 1286, 174, 13, 5), '#aab4cc', { ombra: 3, luce: 0, linea: 4 });
    ctx.strokeStyle = TAZZE[i % 3]; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(x + 118, 1266, 15, -1.4, 1.4); ctx.stroke(); riempi(ctx, r(x + 72, 1238, 46, 58, 8), TAZZE[i % 3], { ombra: 7, luce: 6, linea: 5 });
  });
}

export function ascensore(ctx, t) {
  ctx.fillStyle = gr(ctx, 0, P0, [[0, '#4a4368'], [1, '#6a5a80']]); ctx.fillRect(0, 0, W, P0);
  for (let i = 0; i < 5; i++) riempi(ctx, r(i * 290 - 20, 230, 282, 1420, 6), i % 2 ? '#a58ab0' : '#9880a8', { ombra: 12, luce: 9, linea: 6 });
  // specchio grande con la cornice accesa
  alone(ctx, 700, 800, 760, '255,220,150', 0.55);
  riempi(ctx, r(330, 330, 740, 1130, 26), '#fff0c0', { ombra: 0, luce: 0, linea: 8 });
  ctx.fillStyle = gr(ctx, 356, 1434, [[0, '#cfe0ff'], [0.5, '#9fb0e0'], [1, '#7a7fb8']]); ctx.fill(r(358, 358, 684, 1074, 16));
  ctx.save(); ctx.clip(r(358, 358, 684, 1074, 16)); ctx.fillStyle = 'rgba(255,255,255,0.3)'; for (const [x, w] of [[420, 90], [560, 30]]) { ctx.beginPath(); ctx.moveTo(x + 330, 340); ctx.lineTo(x + w + 330, 340); ctx.lineTo(x + w - 60, 1450); ctx.lineTo(x - 60, 1450); ctx.fill(); }
  ctx.restore();
  riempi(ctx, r(-20, 1500, W + 40, 34, 14), '#e8c46a', { ombra: 8, luce: 8, linea: 6 });
  // display del piano che sale, pulsantiera
  riempi(ctx, r(560, 180, 280, 110, 14), '#151a2c', { ombra: 5, luce: 0, linea: 7 }); ctx.fillStyle = '#ffb02e'; ctx.font = FONT(82); ctx.textAlign = 'center'; ctx.fillText('▲ ' + (1 + Math.floor(t * 1.7) % 7), 700, 264);
  riempi(ctx, r(1150, 760, 150, 440, 14), '#d8dcea', { ombra: 8, luce: 7, linea: 6 });
  for (let i = 0; i < 8; i++) { const x = 1192 + (i % 2) * 66, y = 820 + Math.floor(i / 2) * 100, on = i === 6; if (on) alone(ctx, x, y, 90, '255,190,70', 0.9); const c = new Path2D(); c.arc(x, y, 26, 0, 7); riempi(ctx, c, on ? '#ffb02e' : '#f4f6fb', { ombra: 5, luce: 0, linea: 5 }); ctx.fillStyle = '#2a2436'; ctx.font = FONT(30); ctx.fillText(String(i + 1), x, y + 11); }
  // faretti
  ctx.fillStyle = '#2a2444'; ctx.fillRect(0, 0, W, 130); for (const x of [250, 700, 1150]) { ctx.fillStyle = '#fffbe6'; ctx.beginPath(); ctx.ellipse(x, 126, 76, 15, 0, 0, 7); ctx.fill(); alone(ctx, x, 130, 230, '255,240,190', 0.7); }
  pavimento(ctx, '#7a3a5a', '#3a1c3e');
}

export function areacaffe(ctx, t) {
  ctx.fillStyle = gr(ctx, 0, P0, [[0, '#2a1f4a'], [0.6, '#573566'], [1, '#6a3f62']]); ctx.fillRect(0, 0, W, P0);
  for (let j = 0; j < 6; j++) for (let i = 0; i < 12; i++) riempi(ctx, r(i * 122 - 30, 860 + j * 70, 114, 62, 6), (i + j) % 3 ? '#2f8f99' : '#37a0a4', { ombra: 5, luce: 4, linea: 3 });
  neon(ctx, 'caffè', 380, 420, 170, '#ffb02e', t, -0.06);
  // finestra alta a destra: da qui entra il sole
  riempi(ctx, r(1010, 250, 340, 560, 10), '#f4e6d0', { ombra: 8, luce: 6, linea: 7 }); ctx.fillStyle = gr(ctx, 276, 784, [[0, '#ff9f6a'], [1, '#fff0b0']]); ctx.fillRect(1036, 276, 288, 508); alone(ctx, 1180, 520, 330, '255,250,210', 1); riempi(ctx, r(1170, 262, 18, 536), '#f4e6d0', { ombra: 3, luce: 3, linea: 4 });
  // mensola con le tazze
  riempi(ctx, r(90, 740, 640, 26, 6), '#d99a5a', { ombra: 6, luce: 6, linea: 5 }); for (let i = 0; i < 6; i++) { riempi(ctx, r(120 + i * 100, 674, 60, 66, 10), ['#ff5f7a', '#ffd23f', '#6fdc9a', '#7fd0ff', '#ff9f43', '#f4ecdc'][i], { ombra: 8, luce: 6, linea: 5 }); }
  // bancone, macchina del caffè con lo sbuffo
  riempi(ctx, r(-20, 1290, W + 40, 360), '#7a3a4a', { ombra: 18, luce: 8, linea: 7 }); for (let i = 0; i < 5; i++) riempi(ctx, r(i * 290 - 10, 1340, 266, 270, 8), '#8f4656', { ombra: 10, luce: 7, linea: 5 });
  riempi(ctx, r(-20, 1250, W + 40, 46, 8), '#f4d9b0', { ombra: 9, luce: 7, linea: 6 });
  riempi(ctx, r(120, 910, 400, 340, 26), '#d3264a', { ombra: 18, luce: 11, linea: 8 }); riempi(ctx, r(156, 1060, 328, 160, 10), '#2a1626', { ombra: 0, luce: 0, linea: 6 }); riempi(ctx, r(146, 940, 348, 84, 12), '#e8edf4', { ombra: 7, luce: 6, linea: 5 });
  for (let i = 0; i < 4; i++) { const c = new Path2D(); c.arc(196 + i * 70, 982, 19, 0, 7); riempi(ctx, c, i === 1 ? '#6fff9a' : '#2a2436', { ombra: 4, luce: 0, linea: 4 }); }
  for (const x of [240, 400]) { riempi(ctx, r(x - 30, 1056, 60, 34, 6), '#c3cbe0', { ombra: 5, luce: 4, linea: 5 }); ctx.fillStyle = '#7a4a22'; ctx.fillRect(x - 5 + Math.sin(t * 20), 1090, 9, 66); riempi(ctx, r(x - 36, 1154, 72, 60, 10), '#fff6e6', { ombra: 8, luce: 5, linea: 5 }); }
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 16; ctx.lineCap = 'round'; for (const x of [220, 330, 430]) { ctx.beginPath(); for (let k = 0; k < 12; k++) { const y = 900 - k * 17 - (t * 30) % 17; ctx.lineTo(x + Math.sin(k * 0.6 + t * 3 + x) * 18, y); } ctx.stroke(); }
  pavimento(ctx, '#5a3a5c', '#241634');
}

export function vassoio(ctx, B, t) {   // quattro caffè su un vassoio, retto dalle due mani
  const x = (B.s.m[0] + B.d.m[0]) / 2, y = Math.max(B.s.m[1], B.d.m[1]) - 6;
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 5) * 0.025);
  for (let i = 0; i < 4; i++) { const u = -120 + i * 80, c = new Path2D(); c.moveTo(u - 30, -92); c.lineTo(u + 30, -92); c.lineTo(u + 23, 0); c.lineTo(u - 23, 0); c.closePath(); riempi(ctx, c, '#fff6e6', { ombra: 7, luce: 5, linea: 5 }); riempi(ctx, r(u - 28, -66, 56, 32, 4), '#b8703a', { ombra: 5, luce: 0, linea: 3 }); riempi(ctx, r(u - 34, -104, 68, 16, 6), '#3a2436', { ombra: 3, luce: 3, linea: 4 });
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); for (let k = 0; k < 6; k++) ctx.lineTo(u + Math.sin(k + t * 4 + i) * 7, -116 - k * 11); ctx.stroke(); }
  riempi(ctx, r(-178, -4, 356, 24, 10), '#c98a50', { ombra: 6, luce: 6, linea: 6 }); ctx.restore();
}

// luci e raggi sopra le persone
export function luciUfficio(ctx, nome, t) {
  const v = 1 + 0.08 * Math.sin(t * 1.4);
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = nome === 'ascensore' ? '#d2bcd6' : nome === 'areacaffe' ? '#c8aed0' : '#bcb2dc'; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter';
  if (nome === 'ufficio') {
    for (const [x, w] of [[70, 110], [275, 100], [480, 100]]) raggio(ctx, [x, 420], [x + w, 420], [x + 330, 1900], [x + 720, 1900], '255,196,110', 0.4 * v);
    raggio(ctx, [1150, 580], [1150, 1600], [260, 420], [160, 2060], '255,222,150', 0.2 * v);     // dall'ascensore verso l'ufficio
    alone(ctx, 1270, 1080, 640, '255,214,130', 0.16 * v); for (const x of [250, 640, 960]) raggio(ctx, [x - 60, 240], [x + 60, 240], [x - 230, 1100], [x + 230, 1100], '255,225,160', 0.17);
    pulviscolo(ctx, t, 90, 1200, 420, 1150, 56);
  } else if (nome === 'ascensore') {
    for (const [i, x] of [250, 700, 1150].entries()) raggio(ctx, [x - 60, 130], [x + 60, 130], [x - 300, 1850], [x + 300, 1850], '255,226,160', 0.36 + 0.05 * Math.sin(t * 2 + i));
    const y = ((t * 900) % 2900) - 400; raggio(ctx, [0, y], [0, y + 130], [1400, y - 130], [1400, y + 320], '255,240,200', 0.17);   // la luce dei piani che passa
    pulviscolo(ctx, t, 90, 1200, 300, 1300, 40);
  } else {
    for (const [x, w] of [[1040, 120], [1190, 130]]) raggio(ctx, [x, 300], [x + w, 300], [x - 900, 1950], [x - 380, 1950], '255,206,120', 0.5 * v);
    alone(ctx, 380, 420, 600, '255,170,60', 0.24); pulviscolo(ctx, t, 90, 1200, 420, 1200, 56);
  }
  ctx.restore();
}
