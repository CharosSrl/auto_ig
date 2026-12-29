// PRESET storia2d — seconda sfida a fazioni (reel del 2026-12-29): quelli del tecnico contro quelli del liceo.
//   fondali: istituti (portone del liceo accanto alla saracinesca del tecnico), officina (auto sul ponte, scintille),
//            matrimonio (chiesa con l'arco di fiori), negozio (vetrina: la giacca sporca costa il triplo)
//   vesti su persona(): tutalavoro (tuta intera blu con bande che brillano), unto (0-1, grasso), papillon (colore),
//            tasche (giacca da lavoro con le toppe); su lei(): manate (mani nere di grasso sulla maglia)
import { riempi, lineaDi } from './persona.js';
import { r, gr, alone, raggio, pulviscolo, pavimento, colonna, insegna, FONT, SERIF } from './licei.js';
const W = 1400, H = 2200, P0 = 1640, O = { ombra: 9, luce: 7, linea: 6 };

function ingranaggio(ctx, x, y, R, a, col, n = 10) {
  const p = new Path2D(); for (let i = 0; i < n * 4; i++) { const q = a + i * Math.PI / (n * 2), k = i % 4 < 2 ? R : R * 0.78; p[i ? 'lineTo' : 'moveTo'](x + Math.cos(q) * k, y + Math.sin(q) * k); } p.closePath();
  riempi(ctx, p, col, { ombra: R * 0.12, luce: R * 0.08, linea: 6 }); ctx.fillStyle = 'rgba(15,12,30,0.85)'; ctx.beginPath(); ctx.arc(x, y, R * 0.3, 0, 7); ctx.fill();
}
function chiave(ctx, x, y, L, a, col = '#c4cede') {   // chiave inglese
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); const p = new Path2D(); p.roundRect(-L * 0.06, -L * 0.36, L * 0.12, L * 0.72, 6); riempi(ctx, p, col, { ombra: 5, luce: 4, linea: 5 });
  for (const l of [-1, 1]) { const q = new Path2D(); q.arc(0, l * L * 0.42, L * 0.15, l * Math.PI / 2 + 0.6, l * Math.PI / 2 - 0.6); q.lineTo(0, l * L * 0.42); q.closePath(); riempi(ctx, q, col, { ombra: 5, luce: 4, linea: 5 }); } ctx.restore();
}
function scintille(ctx, x, y, t, n = 34, k = 1) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; alone(ctx, x, y, 230 * k * (0.8 + 0.25 * Math.sin(t * 31)), '150,215,255', 0.8); ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const u = (t * 1.5 + i * 0.137) % 1, a = -Math.PI * (0.08 + 0.84 * ((i * 0.618) % 1)), v = (190 + (i * 53) % 260) * k, px = x + Math.cos(a) * v * u, py = y + Math.sin(a) * v * u + 420 * k * u * u; ctx.strokeStyle = `rgba(255,${205 - 90 * u},${120 - 90 * u},${1 - u})`; ctx.lineWidth = 6 * (1 - u) + 2; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - Math.cos(a) * 26, py - Math.sin(a) * 26 - 16 * u); ctx.stroke(); }
  ctx.restore();
}
function mattoni(ctx, x0, w, y0, y1, st, riga) {
  ctx.fillStyle = gr(ctx, y0, y1, st); ctx.fillRect(x0, y0, w, y1 - y0); ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, y1 - y0); ctx.clip(); ctx.fillStyle = riga;
  for (let j = 0; j * 62 < y1 - y0; j++) for (let i = -1; i * 130 < w; i++) ctx.fillRect(x0 + i * 130 + (j % 2) * 65, y0 + j * 62, 122, 54); ctx.restore();
}
function lampada(ctx, x, y, R = 90, col = '#e0453a') {
  ctx.strokeStyle = '#1a1424'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, y - R * 0.7); ctx.stroke();
  const p = new Path2D(); p.moveTo(x - R * 0.24, y - R * 0.8); p.lineTo(x + R * 0.24, y - R * 0.8); p.quadraticCurveTo(x + R * 0.9, y - R * 0.5, x + R, y); p.lineTo(x - R, y); p.quadraticCurveTo(x - R * 0.9, y - R * 0.5, x - R * 0.24, y - R * 0.8); p.closePath(); riempi(ctx, p, col, O);
  ctx.fillStyle = '#fff6cf'; ctx.beginPath(); ctx.ellipse(x, y + 4, R * 0.62, R * 0.2, 0, 0, 7); ctx.fill();
}
function rosa(ctx, x, y, R, col) {
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, p = new Path2D(); p.arc(x + Math.cos(a) * R * 0.55, y + Math.sin(a) * R * 0.55, R * 0.52, 0, 7); riempi(ctx, p, col, { ombra: 5, luce: 4, linea: 3 }); }
  const c = new Path2D(); c.arc(x, y, R * 0.42, 0, 7); riempi(ctx, c, col, { ombra: 5, luce: 4, linea: 3 });
}

export function istituti(ctx, t) {
  // sinistra: officina, mattoni e saracinesca aperta sul blu elettrico; destra: liceo, marmo e oro
  mattoni(ctx, 0, 700, 0, P0, [[0, '#14204a'], [1, '#24508a']], 'rgba(140,210,255,0.09)');
  ctx.fillStyle = gr(ctx, 0, P0, [[0, '#5a2f52'], [0.6, '#a8584e'], [1, '#c97a4e']]); ctx.fillRect(700, 0, 700, P0);
  ctx.fillStyle = 'rgba(255,235,200,0.07)'; for (let j = 0; j < 16; j++) for (let i = 0; i < 5; i++) ctx.fillRect(700 + Math.max(0, i * 180 - (j % 2) * 90), j * 104, 172, 96);
  riempi(ctx, r(70, 620, 560, 1026, 10), '#4a5678', O); ctx.fillStyle = gr(ctx, 660, P0, [[0, '#0f1c48'], [0.6, '#1f64a0'], [1, '#5fc0e0']]); ctx.fillRect(104, 654, 492, P0 - 654);
  ingranaggio(ctx, 240, 960, 104, t * 0.8, '#ffb02e'); ingranaggio(ctx, 398, 1064, 76, -t * 1.1 + 0.2, '#ff7a3c', 8); chiave(ctx, 500, 880, 200, 0.5); scintille(ctx, 470, 1260, t, 30, 0.8);
  for (let i = 0; i < 4; i++) { riempi(ctx, r(92, 640 + i * 40, 516, 42, 6), i % 2 ? '#8fa0c4' : '#a8b8d8', { ombra: 6, luce: 5, linea: 5 }); }
  for (const x of [70, 594]) { ctx.save(); ctx.clip(r(x, 820, 36, P0 - 820)); ctx.fillStyle = '#ffd23f'; ctx.fillRect(x, 820, 36, 900); ctx.fillStyle = '#1a1424'; for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.moveTo(x, 820 + i * 74); ctx.lineTo(x + 36, 790 + i * 74); ctx.lineTo(x + 36, 826 + i * 74); ctx.lineTo(x, 856 + i * 74); ctx.fill(); } ctx.restore(); }
  riempi(ctx, r(70, 470, 560, 124, 14), '#17204a', O); insegna(ctx, 'TECNICO', 350, 536, 94, '#ff7a1f', FONT(94)); ingranaggio(ctx, 350, 370, 82, t * 0.6, '#ffb02e');
  ctx.fillStyle = gr(ctx, 620, P0, [[0, '#fff3c4'], [0.6, '#ffc861'], [1, '#e88a3e']]); ctx.fillRect(850, 620, 400, P0 - 620); alone(ctx, 1050, 1000, 380, '255,250,215', 0.9);
  for (let j = 0; j < 4; j++) { ctx.fillStyle = 'rgba(150,70,40,0.4)'; ctx.fillRect(910, 800 + j * 170, 280, 12); for (let i = 0; i < 9; i++) ctx.fillRect(916 + i * 31, 800 + j * 170 - 70 - (i * 7) % 40, 22, 70 + (i * 7) % 40); }
  colonna(ctx, 820, 580, P0 + 6, 120); colonna(ctx, 1280, 580, P0 + 6, 120); riempi(ctx, r(722, 500, 660, 86, 6), '#e8d6b8', O);
  const f = new Path2D(); f.moveTo(712, 500); f.lineTo(1050, 300); f.lineTo(1392, 500); f.closePath(); riempi(ctx, f, '#f0dfc2', { ombra: 12, luce: 9, linea: 7 }); insegna(ctx, 'LICEO', 1050, 545, 80, '#a8352e', SERIF(80)); ctx.fillStyle = '#a8352e'; ctx.font = SERIF(80); ctx.textAlign = 'center'; ctx.fillText('Ω', 1050, 462);
  pavimento(ctx, '#3a5a84', '#1a2044', 0, 700); pavimento(ctx, '#c98a5a', '#5a3048', 700, W);
  ctx.fillStyle = '#ffd23f'; ctx.fillRect(692, 0, 16, P0); const q = new Path2D(); q.moveTo(692, P0); q.lineTo(708, P0); q.lineTo(730, H); q.lineTo(670, H); q.closePath(); ctx.fill(q);
}

export function officina(ctx, t) {
  mattoni(ctx, 0, W, 0, P0, [[0, '#141838'], [0.6, '#263a68'], [1, '#34507e']], 'rgba(150,190,255,0.07)');
  // pannello degli attrezzi con le sagome
  riempi(ctx, r(60, 380, 470, 560, 12), '#d9863a', { ombra: 11, luce: 8, linea: 7 }); ctx.fillStyle = 'rgba(60,20,20,0.25)'; for (let i = 0; i < 13; i++) for (let j = 0; j < 15; j++) { ctx.beginPath(); ctx.arc(88 + i * 34, 410 + j * 36, 4, 0, 7); ctx.fill(); }
  [[130, 190, 0], [215, 240, 0.08], [305, 290, -0.05]].forEach(([x, L, a]) => chiave(ctx, x, 560, L, a)); ingranaggio(ctx, 440, 520, 62, 0.2, '#8a9ac0', 9);
  riempi(ctx, r(110, 770, 34, 130, 8), '#8a4a2a', { ombra: 5, luce: 4, linea: 5 }); riempi(ctx, r(78, 740, 98, 48, 8), '#aab6cc', { ombra: 6, luce: 5, linea: 5 });
  [['#e0453a', 230], ['#2f9a6a', 300], ['#ffd23f', 370]].forEach(([c, x]) => { riempi(ctx, r(x - 5, 740, 10, 92, 3), '#c4cede', { ombra: 2, luce: 2, linea: 4 }); riempi(ctx, r(x - 17, 822, 34, 80, 12), c, { ombra: 6, luce: 5, linea: 5 }); });
  // auto rossa sul ponte
  for (const x of [640, 1290]) riempi(ctx, r(x, 560, 66, 1086, 6), '#ffb02e', { ombra: 12, luce: 8, linea: 7 }); riempi(ctx, r(650, 1010, 700, 44, 8), '#59678a', O);
  const a = new Path2D(); a.moveTo(676, 950); a.lineTo(684, 800); a.quadraticCurveTo(700, 768, 780, 756); a.quadraticCurveTo(850, 620, 920, 614); a.lineTo(1090, 614); a.quadraticCurveTo(1170, 626, 1226, 754); a.quadraticCurveTo(1310, 770, 1318, 830); a.lineTo(1320, 950); a.closePath(); riempi(ctx, a, '#d3344a', { ombra: 20, luce: 13, linea: 8 });
  for (const q of [[[812, 750], [866, 652], [976, 646], [976, 750]], [[1002, 646], [1088, 646], [1140, 660], [1184, 750], [1002, 750]]]) { const p = new Path2D(); q.forEach((c, i) => p[i ? 'lineTo' : 'moveTo'](...c)); p.closePath(); riempi(ctx, p, '#9fe0f4', { ombra: 8, luce: 6, linea: 6 }); }
  for (const x of [800, 1200]) { const p = new Path2D(); p.arc(x, 950, 76, 0, 7); riempi(ctx, p, '#231c30', O); const c = new Path2D(); c.arc(x, 950, 38, 0, 7); riempi(ctx, c, '#c4cede', { ombra: 6, luce: 5, linea: 5 }); }
  riempi(ctx, r(1262, 800, 52, 44, 12), '#fff2b0', { ombra: 4, luce: 3, linea: 5 }); ctx.fillStyle = '#ffd23f'; ctx.fillRect(988, 790, 40, 10);
  scintille(ctx, 1010, 1080, t, 44, 1.05);
  // copertoni, bidone, cartello
  for (let i = 0; i < 4; i++) { const p = new Path2D(); p.roundRect(54, 1530 - i * 92, 270, 96, 44); riempi(ctx, p, i % 2 ? '#2c2540' : '#241c34', O); ctx.strokeStyle = 'rgba(170,190,240,0.35)'; ctx.lineWidth = 5; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo(84 + k * 26, 1546 - i * 92); ctx.lineTo(94 + k * 26, 1608 - i * 92); ctx.stroke(); } }
  riempi(ctx, r(370, 1350, 190, 290, 18), '#2f7fb0', O); for (const y of [1430, 1530]) riempi(ctx, r(362, y, 206, 18, 8), '#2f7fb0', { ombra: 4, luce: 4, linea: 5 }); ctx.fillStyle = '#f4f1e2'; ctx.font = FONT(54); ctx.textAlign = 'center'; ctx.fillText('OLIO', 465, 1512);
  lampada(ctx, 330, 270, 110); lampada(ctx, 1000, 250, 110, '#2f9a8a');
  pavimento(ctx, '#46587e', '#191a38'); riempi(ctx, r(-20, P0 - 26, W + 40, 30), '#ffd23f', { ombra: 4, luce: 4, linea: 5 });
  ctx.fillStyle = 'rgba(12,8,24,0.55)'; for (const [x, y, w] of [[300, 1960, 170], [1090, 2060, 220]]) { ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.2, 0, 0, 7); ctx.fill(); }
}

export function matrimonio(ctx, t) {
  ctx.fillStyle = gr(ctx, 0, P0, [[0, '#4a2a5a'], [0.55, '#a85a78'], [1, '#d98a7a']]); ctx.fillRect(0, 0, W, P0);
  // tre vetrate
  [[60, 300, 0], [500, 400, 1], [1040, 300, 2]].forEach(([x, w, k]) => { const f = (d) => { const p = new Path2D(); p.moveTo(x + d, 1180); p.lineTo(x + d, 480); p.quadraticCurveTo(x + d, 300 + d, x + w / 2, 220 + d * 1.6); p.quadraticCurveTo(x + w - d, 300 + d, x + w - d, 480); p.lineTo(x + w - d, 1180 - d); p.lineTo(x + d, 1180 - d); p.closePath(); return p; };
    riempi(ctx, f(0), '#f0dfc2', O); const v = f(26); ctx.save(); ctx.clip(v); const C = ['#ff8f6a', '#ffd070', '#7fd8e8', '#e878a8', '#9a8af0', '#fff0b0']; for (let i = 0; i < 6; i++) for (let j = 0; j < 14; j++) { ctx.fillStyle = C[(i * 2 + j * 3 + k) % 6]; ctx.beginPath(); ctx.moveTo(x + i * 70, 200 + j * 76); ctx.lineTo(x + i * 70 + 70, 200 + j * 76 + (j % 2 ? 30 : -20)); ctx.lineTo(x + i * 70 + 70, 290 + j * 76); ctx.lineTo(x + i * 70, 270 + j * 76); ctx.fill(); } alone(ctx, x + w / 2, 660, 330, '255,250,220', 0.75); ctx.strokeStyle = '#5a3048'; ctx.lineWidth = 7; for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(x + i * 70, 200); ctx.lineTo(x + i * 70, 1200); ctx.stroke(); } for (let j = 0; j < 7; j++) { ctx.beginPath(); ctx.moveTo(x, 350 + j * 130); ctx.lineTo(x + w, 330 + j * 130); ctx.stroke(); } ctx.restore(); });
  colonna(ctx, 430, 240, P0 + 6, 104); colonna(ctx, 970, 240, P0 + 6, 104);
  // arco di fiori sopra gli sposi
  ctx.strokeStyle = '#3f8a5a'; ctx.lineWidth = 46; ctx.beginPath(); ctx.moveTo(600, P0); ctx.lineTo(600, 900); ctx.quadraticCurveTo(620, 640, 940, 630); ctx.quadraticCurveTo(1280, 640, 1300, 900); ctx.lineTo(1300, P0); ctx.stroke();
  const C = ['#fff3ee', '#ff9fb8', '#ffd0a0', '#e8587e']; for (let i = 0; i < 34; i++) { const u = i / 33; let x, y; if (u < 0.3) { x = 600; y = P0 - u / 0.3 * 740; } else if (u > 0.7) { x = 1300; y = 900 + (u - 0.7) / 0.3 * 740; } else { const a = Math.PI * (1 + (u - 0.3) / 0.4); x = 950 + Math.cos(a) * 350; y = 900 + Math.sin(a) * 275; } rosa(ctx, x + (i * 37 % 40) - 20, y + (i * 23 % 26) - 13, 34 + (i * 7) % 16, C[i % 4]); }
  pavimento(ctx, '#b8686a', '#5a2a4a'); const k = new Path2D(); k.moveTo(440, P0); k.lineTo(1300, P0); k.lineTo(1560, H); k.lineTo(60, H); k.closePath(); ctx.fillStyle = gr(ctx, P0, H, [[0, '#f4ecdc'], [1, '#d8b8c0']]); ctx.fill(k);
  for (let i = 0; i < 30; i++) { ctx.fillStyle = C[i % 4]; ctx.beginPath(); ctx.ellipse(200 + (i * 197) % 1100, P0 + 40 + (i * 83) % 480, 15, 8, i, 0, 7); ctx.fill(); }
  for (let i = 0; i < 26; i++) { const u = (t * 0.22 + i * 0.137) % 1; ctx.fillStyle = C[i % 4]; ctx.beginPath(); ctx.ellipse((i * 173 + Math.sin(t * 1.4 + i) * 60) % W, u * 1900, 13, 7, t * 2 + i, 0, 7); ctx.fill(); }
}

function giubbino(ctx, x, y, s, sporca, t) {   // giacca da lavoro appesa
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 1.5 + x) * 0.02); const c = '#3f6fc0';
  ctx.strokeStyle = '#d8e0f0'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, -40, 24, Math.PI, 0.4 + Math.PI * 2); ctx.stroke();
  for (const l of [-1, 1]) { const m = new Path2D(); m.moveTo(l * 120, 10); m.quadraticCurveTo(l * 200, 60, l * 210, 330); m.lineTo(l * 138, 338); m.lineTo(l * 110, 130); m.closePath(); riempi(ctx, m, c, O); }
  const b = new Path2D(); b.moveTo(-44, -14); b.quadraticCurveTo(-120, -4, -140, 30); b.lineTo(-136, 370); b.quadraticCurveTo(0, 386, 136, 370); b.lineTo(140, 30); b.quadraticCurveTo(120, -4, 44, -14); b.quadraticCurveTo(0, 26, -44, -14); b.closePath(); riempi(ctx, b, c, { ombra: 14, luce: 10, linea: 7 });
  ctx.strokeStyle = lineaDi(c); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 16); ctx.lineTo(0, 376); ctx.stroke(); for (const [px, py, w, h] of [[-108, 90, 76, 84], [-112, 230, 88, 108], [26, 230, 88, 108]]) riempi(ctx, r(px, py, w, h, 8), c, { ombra: 7, luce: 6, linea: 5 }); for (let i = 0; i < 4; i++) { ctx.fillStyle = '#ffe07a'; ctx.beginPath(); ctx.arc(14, 60 + i * 84, 9, 0, 7); ctx.fill(); }
  if (sporca) { ctx.save(); ctx.clip(b); macchie(ctx, [[-60, 60, 34], [70, 160, 44], [-30, 210, 30], [90, 320, 36], [-90, 330, 40]]); ctx.restore(); }
  ctx.restore();
}
function macchie(ctx, L) {
  for (const [x, y, R] of L) { ctx.fillStyle = 'rgba(22,16,28,0.88)'; ctx.beginPath(); for (let i = 0; i <= 40; i++) { const a = i * Math.PI / 20, q = R * (0.88 + 0.13 * Math.sin(a * 3 + x) + 0.09 * Math.sin(a * 5 + y)); ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.fill(); ctx.beginPath(); ctx.arc(x + R * 1.3, y + R * 0.5, R * 0.22, 0, 7); ctx.fill(); }
}
// strappo: buco sfilacciato, dentro si vede la pelle (o il buio) coi fili bianchi
function strappo(ctx, x, y, w, h, dentro) {
  const p = new Path2D(); for (let i = 0; i <= 24; i++) { const a = i * Math.PI / 12, k = i % 2 ? 0.86 : 1.06; p[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * w * k, y + Math.sin(a) * h * k); } p.closePath();
  ctx.save(); ctx.fillStyle = dentro; ctx.fill(p); ctx.strokeStyle = '#eef4ff'; ctx.lineWidth = 5; ctx.stroke(p); ctx.clip(p); ctx.lineWidth = 3.5; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x - w * 1.1, y + k * h * 0.36); ctx.quadraticCurveTo(x, y + k * h * 0.36 + 7, x + w * 1.1, y + k * h * 0.36 - 2); ctx.stroke(); } ctx.restore();
}
function jeansStrappati(ctx, x, y, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.5 + 2) * 0.015); const c = '#6f97d8';
  ctx.strokeStyle = '#d8e0f0'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, -38, 24, Math.PI, 0.4 + Math.PI * 2); ctx.stroke(); riempi(ctx, r(-120, -10, 240, 16, 8), '#b07a45', { ombra: 4, luce: 3, linea: 5 });
  const p = new Path2D(); p.moveTo(-118, 10); p.lineTo(118, 10); p.quadraticCurveTo(150, 180, 158, 455); p.lineTo(30, 462); p.quadraticCurveTo(24, 270, 0, 176); p.quadraticCurveTo(-24, 270, -30, 462); p.lineTo(-158, 455); p.quadraticCurveTo(-150, 180, -118, 10); p.closePath(); riempi(ctx, p, c, { ombra: 14, luce: 10, linea: 7 });
  riempi(ctx, r(-120, 6, 240, 36, 6), c, { ombra: 6, luce: 5, linea: 5 }); ctx.fillStyle = '#ffd070'; ctx.beginPath(); ctx.arc(0, 24, 10, 0, 7); ctx.fill();
  ctx.strokeStyle = '#ffd070'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); for (const l of [-1, 1]) { ctx.beginPath(); ctx.moveTo(l * 104, 46); ctx.quadraticCurveTo(l * 90, 98, l * 34, 46); ctx.stroke(); ctx.beginPath(); ctx.moveTo(l * 124, 90); ctx.quadraticCurveTo(l * 138, 260, l * 142, 450); ctx.stroke(); } ctx.setLineDash([]);
  strappo(ctx, -86, 278, 46, 40, '#3a1f4e'); strappo(ctx, 90, 250, 44, 34, '#3a1f4e'); strappo(ctx, 92, 372, 38, 26, '#3a1f4e'); strappo(ctx, -78, 150, 28, 18, '#3a1f4e'); ctx.restore();
}
export function strappiGambe(ctx, pelle) { strappo(ctx, -60, -232, 32, 28, pelle); strappo(ctx, 60, -250, 30, 24, pelle); strappo(ctx, 60, -140, 25, 17, pelle); }
export function negozio(ctx, t) {
  ctx.fillStyle = gr(ctx, 0, P0, [[0, '#24143e'], [0.6, '#5a2a68'], [1, '#7a3a70']]); ctx.fillRect(0, 0, W, P0); ctx.fillStyle = 'rgba(255,200,240,0.05)'; for (let i = 0; i < 8; i++) ctx.fillRect(i * 180, 0, 90, P0);
  insegna(ctx, 'BOUTIQUE', 700, 330, 120, '#ff4fa0', SERIF(120));
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(110, 520); ctx.lineTo(1290, 520); ctx.stroke();
  for (const x of [380, 1020]) { ctx.fillStyle = 'rgba(255,210,120,0.2)'; ctx.fill(r(x - 270, 470, 540, 720, 24)); alone(ctx, x, 780, 380, '255,214,120', 0.7); }
  giubbino(ctx, 380, 600, 1.12, true, t); jeansStrappati(ctx, 1020, 560, t);
  // cartellino: il prezzo normale sbarrato e quello triplo
  const C = (x, a) => { riempi(ctx, r(x - 215, 1050, 430, 176, 16), '#fff6e0', O); ctx.textAlign = 'center'; ctx.fillStyle = '#3a1f3e'; ctx.font = FONT(46); ctx.fillText(a, x, 1110); ctx.fillStyle = '#8a7a94'; ctx.font = FONT(56); ctx.fillText('100 €', x - 112, 1192); ctx.strokeStyle = '#d3264a'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x - 192, 1186); ctx.lineTo(x - 34, 1160); ctx.stroke(); ctx.fillStyle = '#d3264a'; ctx.font = FONT(82); ctx.fillText('300 €', x + 88, 1200); };
  C(380, 'MACCHIE FINTE'); C(1020, 'GIÀ STRAPPATI');
  riempi(ctx, r(60, 1270, 1280, 376, 12), '#8a4a7a', { ombra: 14, luce: 9, linea: 7 }); riempi(ctx, r(40, 1240, 1320, 40, 8), '#ffd98a', { ombra: 6, luce: 5, linea: 6 }); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) riempi(ctx, r(100 + i * 310, 1560 - j * 52, 270, 48, 14), ['#ffb02e', '#2fa08a', '#e8587e', '#5f8fe0'][(i + j) % 4], { ombra: 6, luce: 5, linea: 5 });
  pavimento(ctx, '#7a4a7e', '#28163e');
}

export function luciTecnico(ctx, nome, t) {
  const v = 1 + 0.08 * Math.sin(t * 1.4), sal = 0.5 + 0.5 * Math.abs(Math.sin(t * 23) * Math.sin(t * 7));
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = { istituti: '#cabfda', officina: '#b4b8de', matrimonio: '#e6c8d0', negozio: '#cdb6dc' }[nome]; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
  if (nome === 'istituti') {
    raggio(ctx, [120, 800], [580, 800], [-160, 2150], [700, 2150], '90,190,255', 0.4 * v); raggio(ctx, [890, 700], [1210, 700], [700, 2150], [1520, 2150], '255,200,100', 0.42 * v); raggio(ctx, [640, 0], [760, 0], [460, 1950], [940, 1950], '255,236,200', 0.4 * v); alone(ctx, 705, 1150, 330, '255,220,190', 0.24);
    pulviscolo(ctx, t, 40, 620, 600, 1200, 34, '150,220,255'); pulviscolo(ctx, t, 720, 620, 600, 1200, 34, '255,226,150');
  } else if (nome === 'officina') {
    raggio(ctx, [230, 280], [430, 280], [-120, 1950], [800, 1950], '255,190,100', 0.42 * v); raggio(ctx, [900, 260], [1100, 260], [600, 1950], [1420, 1950], '255,205,130', 0.36 * v); alone(ctx, 1010, 1080, 700, '120,190,255', 0.3 * sal); pulviscolo(ctx, t, 60, 1280, 400, 1300, 46, '255,214,150');
  } else if (nome === 'matrimonio') {
    for (const [x, w, c] of [[90, 240, '255,190,120'], [560, 280, '255,220,170'], [1080, 220, '255,150,190']]) raggio(ctx, [x, 420], [x + w, 420], [x - 120, 1980], [x + w + 220, 1980], c, 0.32 * v); pulviscolo(ctx, t, 60, 1280, 300, 1500, 60, '255,240,200');
  } else {
    raggio(ctx, [330, 0], [430, 0], [60, 1900], [700, 1900], '190,205,255', 0.28 * v); raggio(ctx, [960, 0], [1080, 0], [640, 1900], [1400, 1900], '255,210,130', 0.46 * v); alone(ctx, 700, 330, 700, '255,80,160', 0.22 * v); pulviscolo(ctx, t, 60, 1280, 400, 1300, 40, '255,220,240');
  }
  ctx.restore();
}

// --- vesti ---------------------------------------------------------------------------------------------
const BANDA = (ctx, x, y, w, h, t) => { ctx.fillStyle = '#ffcf2e'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#f2f7ff'; ctx.fillRect(x, y + h * 0.3, w, h * 0.4); void t; };
export function tutaLavoro(ctx, B, col, t) {      // sopra al busto: zip, tasche, banda riflettente, chiave in tasca
  ctx.save(); ctx.clip(B.p); BANDA(ctx, -200, -540, 400, 34, t); ctx.restore();
  chiave(ctx, 66, -640, 130, 0.12); riempi(ctx, r(32, -628, 66, 70, 6), col, { ombra: 5, luce: 5, linea: 5 }); riempi(ctx, r(-98, -628, 62, 70, 6), col, { ombra: 5, luce: 5, linea: 5 });
  ctx.strokeStyle = '#e8eef8'; ctx.lineWidth = 7; ctx.setLineDash([7, 6]); ctx.beginPath(); ctx.moveTo(0, B.y0 + 10); ctx.lineTo(0, B.orlo); ctx.stroke(); ctx.setLineDash([]);
  riempi(ctx, r(-106, B.orlo - 20, 212, 28, 6), '#1f2a4e', { ombra: 4, luce: 4, linea: 5 }); riempi(ctx, r(-20, B.orlo - 24, 40, 36, 6), '#ffcf2e', { ombra: 4, luce: 4, linea: 4 });
}
export function bandeGambe(ctx) { for (const x of [-104, 22]) { BANDA(ctx, x, -196, 82, 28); } }
export function unto(ctx, B, k) { ctx.save(); ctx.clip(B.p); macchie(ctx, [[-72, -470, 26], [84, -500, 22], [-20, -600, 17], [52, -420, 24]].slice(0, Math.ceil(4 * k))); ctx.restore(); }
export function untoViso(ctx) { ctx.save(); ctx.strokeStyle = 'rgba(28,20,34,0.75)'; ctx.lineCap = 'round'; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(56, -808); ctx.lineTo(96, -824); ctx.moveTo(60, -786); ctx.lineTo(90, -798); ctx.moveTo(-40, -930); ctx.lineTo(0, -940); ctx.stroke(); ctx.restore(); }
export function papillon(ctx, y0, col) { for (const l of [-1, 1]) { const p = new Path2D(); p.moveTo(0, y0 + 12); p.lineTo(l * 66, y0 - 26); p.quadraticCurveTo(l * 78, y0 + 12, l * 66, y0 + 50); p.closePath(); riempi(ctx, p, col, { ombra: 7, luce: 6, linea: 5 }); } riempi(ctx, r(-15, y0 - 6, 30, 36, 8), col, { ombra: 4, luce: 4, linea: 5 }); }
export function tascheLavoro(ctx, col) { for (const l of [-1, 1]) riempi(ctx, r(l > 0 ? 34 : -98, -486, 64, 84, 6), col, { ombra: 6, luce: 6, linea: 5 }); riempi(ctx, r(-98, -622, 54, 60, 6), col, { ombra: 5, luce: 5, linea: 5 }); }
export function manate(ctx) {   // due mani nere di grasso stampate sulla maglia
  for (const [x, y, a, l] of [[-34, -640, -0.25, 1], [34, -606, 0.3, -1]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = 'rgba(20,14,26,0.9)'; ctx.beginPath(); ctx.ellipse(0, 12, 21, 23, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(20,14,26,0.9)'; ctx.lineCap = 'round'; ctx.lineWidth = 9; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-15 + i * 10, 0); ctx.lineTo(-20 + i * 13, -34 - (i === 1 || i === 2 ? 8 : 0)); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(l * 14, 14); ctx.lineTo(l * 34, 0); ctx.stroke(); ctx.restore(); }
  ctx.fillStyle = 'rgba(20,14,26,0.85)'; for (const [x, y, q] of [[-6, -570, 7], [12, -680, 6], [48, -570, 5]]) { ctx.beginPath(); ctx.arc(x, y, q, 0, 7); ctx.fill(); }
}
