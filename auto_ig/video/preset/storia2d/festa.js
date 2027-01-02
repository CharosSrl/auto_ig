// PRESET storia2d — Capodanno in casa (reel del 2026-12-24): il salotto della festa di notte, le luci che passano anche
// sulle persone, il telefono con la chat e la pentola di lenticchie.
// Luce d'atmosfera (Antonio, 2026-12-24: il bar piaceva per la luce soffusa, lo sbrilluccichio, il neon): fondo scuro,
// neon che sfarfalla, lucine, palla a specchi, fuochi veri dietro il vetro, lampada calda.
import { LUCIMAMME, luciMamme } from './mamme.js';
import { LUCISINGLE, luciSingle } from './single.js';
import { riempi } from './persona.js';
import { luciScuola } from './scuola.js';
import { luciPista } from './ghiaccio.js';
import { luciTecnico } from './tecnico.js';
import { luciSud, LUCISUD } from './sudnord.js';
import { luciRicchi, LUCIRICCHI } from './ricchi.js';
import { luciLicei } from './licei.js';
import { luciUfficio } from './ufficio.js';
const W = 1400, H = 2200, P0 = 1640;
const FONT = (px, w = 900) => `${w} ${px}px Lato, "DejaVu Sans", sans-serif`;
const r = (x, y, w, h, rad = 0) => { const p = new Path2D(); p.roundRect(x, y, w, h, rad); return p; };
const gr = (ctx, y0, y1, st) => { const g = ctx.createLinearGradient(0, y0, 0, y1); st.forEach(([k, c]) => g.addColorStop(k, c)); return g; };
function alone(ctx, x, y, R, rgb, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - R, y - R, 2 * R, 2 * R);
}
const COL = ['255,95,160', '95,210,255', '255,205,90', '150,255,170', '190,130,255'];
const neonOn = (t) => ((Math.sin(t * 23) > -0.9 || Math.sin(t * 3.1) < 0.5) ? 1 : 0.35);

function scoppi(ctx, t, n) {   // fuochi dentro la finestra
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (let k = 0; k < n; k++) {
    const T = t / 1.7 + k / n, giro = Math.floor(T), u = T - giro, cx = 170 + ((giro * 197 + k * 263) % 520), cy = 500 + ((giro * 89 + k * 131) % 230);
    const R = 30 + 150 * Math.sqrt(u), c = COL[(giro + k) % 5];
    alone(ctx, cx, cy, 260, c, 0.35 * (1 - u));
    ctx.strokeStyle = `rgba(${c},${1 - u})`; ctx.lineWidth = 6;
    for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R + u * u * 50;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * R * 0.6, cy + Math.sin(a) * R * 0.6 + u * u * 30); ctx.lineTo(x, y); ctx.stroke(); }
  }
  ctx.restore();
}
function filo(ctx, t, x0, y0, x1, y1, giu, n, s) {   // filo di lucine colorate che si accendono a turno
  const pt = (k) => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + giu * 4 * k * (1 - k)];
  ctx.save(); ctx.strokeStyle = '#120a22'; ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i <= 40; i++) { const p = pt(i / 40); ctx[i ? 'lineTo' : 'moveTo'](...p); } ctx.stroke();
  for (let i = 0; i < n; i++) {
    const [x, y] = pt((i + 0.5) / n), a = 0.55 + 0.45 * Math.sin(t * 3.2 + i * 1.9 + s), c = COL[(i + s) % 5];
    alone(ctx, x, y + 14, 80, c, 0.5 * a);
    ctx.fillStyle = `rgba(${c},${0.55 + 0.45 * a})`; ctx.beginPath(); ctx.ellipse(x, y + 14, 11, 16, 0, 0, 7); ctx.fill();
    ctx.fillStyle = `rgba(255,255,255,${0.8 * a})`; ctx.beginPath(); ctx.arc(x - 3, y + 9, 4, 0, 7); ctx.fill();
  }
  ctx.restore();
}
export function festacasa(ctx, t, mezzanotte = false) {
  ctx.fillStyle = gr(ctx, 0, P0, [[0, '#1b1238'], [0.6, '#38215a'], [1, '#4a2a5e']]); ctx.fillRect(0, 0, W, P0);
  ctx.fillStyle = 'rgba(255,255,255,0.025)'; for (let x = 0; x < W; x += 120) ctx.fillRect(x, 0, 60, P0);
  // finestrona sulla città con i fuochi
  riempi(ctx, r(60, 360, 740, 780, 14), '#24183f', { ombra: 8, luce: 6, linea: 7 });
  ctx.save(); ctx.clip(r(88, 388, 684, 724, 6));
  ctx.fillStyle = gr(ctx, 388, 1112, [[0, '#070a24'], [1, '#2c2560']]); ctx.fillRect(88, 388, 684, 724);
  scoppi(ctx, t, mezzanotte ? 6 : 3);
  for (let i = 0; i < 9; i++) { const h = 130 + ((i * 71) % 170), x = 84 + i * 78; ctx.fillStyle = i % 2 ? '#120e2c' : '#1a1438'; ctx.fillRect(x, 1112 - h, 80, h);
    for (let a = 0; a < 3; a++) for (let b = 0; b < Math.floor(h / 40); b++) if ((i * 5 + a * 3 + b * 7) % 4 < 2) { ctx.fillStyle = Math.sin(t * 0.8 + i * 3 + a + b * 2) > -0.8 ? '#ffcf6b' : '#5a4530'; ctx.fillRect(x + 12 + a * 22, 1126 - h + b * 40, 12, 18); } }
  ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.moveTo(150, 1112); ctx.lineTo(420, 388); ctx.lineTo(540, 388); ctx.lineTo(270, 1112); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#24183f'; ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(430, 380); ctx.lineTo(430, 1120); ctx.stroke();
  // tende ai lati
  for (const [x, l] of [[20, 1], [800, -1]]) for (let i = 0; i < 2; i++) { const p = new Path2D(), X = x + i * 36 * l; p.moveTo(X, 320); p.lineTo(X + 44, 320); p.bezierCurveTo(X + 60, 700, X + 20, 1000, X + 48, 1210); p.lineTo(X - 6, 1210); p.bezierCurveTo(X + 10, 900, X - 10, 600, X, 320); riempi(ctx, p, '#8a2a5a', { ombra: 10, luce: 6, linea: 4 }); }
  riempi(ctx, r(0, 306, 890, 24, 12), '#c9a54a', { ombra: 5, luce: 5, linea: 5 });
  // neon 2027 che sfarfalla
  const on = neonOn(t); alone(ctx, 1110, 560, 520, '255,79,160', 0.42 * on);
  ctx.save(); ctx.globalAlpha = on; ctx.translate(1110, 560); ctx.rotate(-0.05); ctx.font = 'italic 900 170px "DejaVu Serif", Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.shadowColor = '#ff4fa0'; ctx.shadowBlur = 40; ctx.strokeStyle = '#ff5fa8'; ctx.lineWidth = 15; ctx.strokeText('2027', 0, 0); ctx.shadowBlur = 0; ctx.strokeStyle = '#fff0f8'; ctx.lineWidth = 5; ctx.strokeText('2027', 0, 0); ctx.restore();
  // cartello scritto a mano
  ctx.save(); ctx.translate(1110, 830); ctx.rotate(0.04); riempi(ctx, r(-175, -85, 350, 170, 6), '#fff3d6', { ombra: 7, luce: 0, linea: 5 });
  ctx.fillStyle = '#7a1f4a'; ctx.font = FONT(56); ctx.textAlign = 'center'; ctx.fillText('VIA LE', 0, -14); ctx.fillText('SCARPE!', 0, 48); ctx.restore();
  // lampada da terra
  riempi(ctx, r(1322, 1080, 14, 560), '#c9a54a', { ombra: 3, luce: 3, linea: 4 }); alone(ctx, 1329, 1060, 480, '255,180,90', 0.45);
  const cap = new Path2D(); cap.moveTo(1270, 960); cap.lineTo(1388, 960); cap.lineTo(1420, 1090); cap.lineTo(1238, 1090); cap.closePath(); riempi(ctx, cap, '#ffcf7a', { ombra: 8, luce: 8, linea: 5 });
  // divano di velluto coi cuscini
  riempi(ctx, r(120, 1200, 1000, 330, 60), '#1f6a72', { ombra: 16, luce: 9, linea: 7 });
  riempi(ctx, r(80, 1290, 130, 320, 50), '#24808a', { ombra: 10, luce: 9, linea: 7 }); riempi(ctx, r(1030, 1290, 130, 320, 50), '#24808a', { ombra: 10, luce: 9, linea: 7 });
  for (const x of [205, 620]) riempi(ctx, r(x, 1410, 412, 170, 34), '#2a8f99', { ombra: 12, luce: 9, linea: 6 });
  for (const [x, c, a] of [[290, '#ffb02e', -0.2], [940, '#e0476e', 0.2]]) { ctx.save(); ctx.translate(x, 1350); ctx.rotate(a); riempi(ctx, r(-75, -70, 150, 140, 30), c, { ombra: 9, luce: 7, linea: 5 }); ctx.restore(); }
  // lucine e palla a specchi
  filo(ctx, t, -20, 150, 720, 170, 90, 11, 0); filo(ctx, t, 720, 170, 1420, 130, 90, 11, 2); filo(ctx, t, 880, 1010, 1300, 950, 40, 6, 1);
  ctx.strokeStyle = '#0e0820'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(870, 0); ctx.lineTo(870, 330); ctx.stroke();
  const b = new Path2D(); b.arc(870, 400, 76, 0, 7); alone(ctx, 870, 400, 260, '220,220,255', 0.4); riempi(ctx, b, '#aeb6d6', { ombra: 14, luce: 10, linea: 6 });
  ctx.save(); ctx.clip(b); for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const a = Math.sin(t * 5 + i * 2.3 + j * 3.1); ctx.fillStyle = a > 0.55 ? '#ffffff' : `rgba(${COL[(i + j + Math.floor(t * 3)) % 5]},0.45)`; ctx.fillRect(796 + i * 17, 326 + j * 17, 14, 14); } ctx.restore();
  // parquet scuro lucido coi riflessi, tappeto
  ctx.fillStyle = gr(ctx, P0, H, [[0, '#5a3048'], [1, '#22122e']]); ctx.fillRect(0, P0, W, H - P0);
  ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 4; for (let i = -10; i < 20; i++) { ctx.beginPath(); ctx.moveTo(700 + (i - 5) * 90, P0); ctx.lineTo(700 + (i - 5) * 190, H); ctx.stroke(); }
  riempi(ctx, r(-20, P0 - 34, W + 40, 38), '#2a1840', { ombra: 4, luce: 4, linea: 5 });
  // tappeto a righe e le scarpe che si sono tolti tutti (per terra non resta mai vuoto)
  const tp = new Path2D(); tp.moveTo(170, P0 + 70); tp.lineTo(1230, P0 + 70); tp.lineTo(1370, P0 + 400); tp.lineTo(30, P0 + 400); tp.closePath(); riempi(ctx, tp, '#b0356a', { ombra: 10, luce: 6, linea: 6 });
  ctx.save(); ctx.clip(tp); for (const [y, c] of [[110, '#ffcf6b'], [160, '#2a8f99'], [310, '#ffcf6b'], [355, '#2a8f99']]) { ctx.fillStyle = c; ctx.fillRect(0, P0 + y, W, 20); } ctx.restore();
  [[430, 150, '#f4f1ea', 0.1], [545, 185, '#f4f1ea', -0.35], [700, 135, '#ffb02e', 0.25], [800, 180, '#ffb02e', -0.1], [950, 145, '#5fc8e0', 0.3], [1060, 190, '#5fc8e0', -0.2]].forEach(([x, y, c, a]) => sneakerTerra(ctx, x, P0 + y, c, a));
}
function sneakerTerra(ctx, x, y, col, a) {   // sneaker di lato buttata sul tappeto
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = 'rgba(20,5,30,0.35)'; ctx.beginPath(); ctx.ellipse(4, 8, 66, 12, 0, 0, 7); ctx.fill();
  const p = new Path2D(); p.moveTo(-52, 0); p.bezierCurveTo(-60, -30, -54, -56, -44, -58); p.quadraticCurveTo(-20, -44, -4, -56); p.bezierCurveTo(14, -34, 58, -34, 60, 0); p.closePath(); riempi(ctx, p, col, { ombra: 7, luce: 6, linea: 5 });
  riempi(ctx, r(-58, -8, 122, 16, 8), '#ffffff', { ombra: 4, luce: 0, linea: 4 });
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-2 + i * 12, -46 + i * 7); ctx.lineTo(-14 + i * 12, -32 + i * 6); ctx.stroke(); } ctx.restore();
}
export const festamezza = (ctx, t) => festacasa(ctx, t, true);

// luci che passano SOPRA le persone: penombra viola, neon da destra, lampada calda, bolli della palla a specchi
export function luci(ctx, nome, t) {
  const festa = nome === 'festacasa' || nome === 'festamezza';
  if (LUCIMAMME[nome]) { luciMamme(ctx, nome, t); return; }
  if (LUCISINGLE[nome]) { luciSingle(ctx, nome, t); return; }
  if (LUCIRICCHI[nome]) { luciRicchi(ctx, nome, t); return; }
  if (LUCISUD[nome]) { luciSud(ctx, nome, t); return; }
  if (nome === 'istituti' || nome === 'officina' || nome === 'matrimonio' || nome === 'negozio') { luciTecnico(ctx, nome, t); return; }
  if (nome === 'licei' || nome === 'classico' || nome === 'scientifico') { luciLicei(ctx, nome, t); return; }
  if (nome === 'ufficio' || nome === 'ascensore' || nome === 'areacaffe') { luciUfficio(ctx, nome, t); return; }
  if (nome === 'pista') { luciPista(ctx, t); return; }
  if (nome === 'aula' || nome === 'aulasupplente' || nome === 'corridoio') { luciScuola(ctx, nome, t); return; }
  if (!festa && !nome.startsWith('cameretta')) return;
  ctx.save();
  if (!festa) { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#c3a9d6'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter'; alone(ctx, 1150, 950, 1000, '255,150,70', 0.33 + 0.02 * Math.sin(t * 7)); ctx.restore(); return; }
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#c6b2ea'; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter';
  alone(ctx, 1180, 700, 900, '255,70,150', 0.17 * neonOn(t)); alone(ctx, 1330, 1200, 800, '255,165,80', 0.2); alone(ctx, 200, 1000, 800, '80,140,255', 0.16);
  if (nome === 'festamezza') { const u = (t * 1.2) % 1; alone(ctx, 400, 900, 1100, COL[Math.floor(t * 1.2) % 5], 0.25 * (1 - u)); }
  for (let i = 0; i < 34; i++) {
    const a = i * 2.4 + t * 0.35, R = 180 + (i * 137) % 900, x = 760 + Math.cos(a) * R, y = 1130 + Math.sin(a) * R * 0.95;
    ctx.fillStyle = `rgba(${COL[i % 5]},${0.2 + 0.1 * Math.sin(t * 4 + i)})`; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, 0, 25, 16, 0, 0, 7); ctx.fill(); ctx.restore();
  }
  ctx.restore();
}

// telefono con la chat, identica a WhatsApp ma senza logo: {tipo:'telefono', x, y, s, nome, messaggi:[{io, testo:[righe], ora}], n}
export function telefono(ctx, o, t) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s || 1, o.s || 1); ctx.rotate(-0.03 + Math.sin(t * 1.7) * 0.01);
  ctx.save(); ctx.shadowColor = 'rgba(120,200,255,0.55)'; ctx.shadowBlur = 60; ctx.fillStyle = '#111'; ctx.fill(r(-300, -520, 600, 1040, 64)); ctx.restore();
  riempi(ctx, r(-300, -520, 600, 1040, 64), '#1b1c22', { ombra: 6, luce: 6, linea: 6 });
  ctx.save(); ctx.clip(r(-276, -496, 552, 992, 44));
  ctx.fillStyle = '#efe7dd'; ctx.fillRect(-276, -496, 552, 992);
  ctx.strokeStyle = 'rgba(150,130,100,0.16)'; ctx.lineWidth = 4; for (let i = 0; i < 40; i++) { const x = -250 + (i % 6) * 100 + (Math.floor(i / 6) % 2) * 46, y = -330 + Math.floor(i / 6) * 115; ctx.beginPath(); if (i % 3 === 0) ctx.arc(x, y, 15, 0, 7); else if (i % 3 === 1) ctx.rect(x - 13, y - 13, 26, 26); else { ctx.moveTo(x - 15, y + 12); ctx.lineTo(x, y - 14); ctx.lineTo(x + 15, y + 12); ctx.closePath(); } ctx.stroke(); }
  ctx.fillStyle = '#075e54'; ctx.fillRect(-276, -496, 552, 142);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-234, -426); ctx.lineTo(-252, -408); ctx.lineTo(-234, -390); ctx.stroke();
  ctx.fillStyle = '#f2c84b'; ctx.beginPath(); ctx.arc(-172, -408, 40, 0, 7); ctx.fill(); ctx.fillStyle = '#7a3a1a'; ctx.font = FONT(44); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText((o.nome || 'Giulia')[0], -172, -406);
  const n = o.n ?? o.messaggi.length; ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = FONT(38, 700); ctx.fillText(o.nome || 'Giulia', -112, -426); ctx.font = FONT(25, 400); ctx.fillText(n < o.messaggi.length && !o.messaggi[n].io ? 'sta scrivendo…' : 'online', -112, -384);
  let y = -314; ctx.textBaseline = 'alphabetic';
  o.messaggi.slice(0, n).forEach((m) => {
    ctx.font = FONT(40, 500); const w = Math.max(200, ...m.testo.map((x) => ctx.measureText(x).width)) + 48, h = m.testo.length * 50 + 60, x = m.io ? 250 - w : -250;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.2)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 3; ctx.fillStyle = m.io ? '#dcf8c6' : '#ffffff'; ctx.fill(r(x, y, w, h, 16));
    ctx.beginPath(); if (m.io) { ctx.moveTo(x + w - 14, y); ctx.lineTo(x + w + 16, y); ctx.lineTo(x + w - 4, y + 24); } else { ctx.moveTo(x + 14, y); ctx.lineTo(x - 16, y); ctx.lineTo(x + 4, y + 24); } ctx.fill(); ctx.restore();
    ctx.fillStyle = '#16181c'; m.testo.forEach((s, i) => ctx.fillText(s, x + 24, y + 50 + i * 50));
    ctx.fillStyle = '#80868b'; ctx.font = FONT(23, 400); ctx.textAlign = 'right'; ctx.fillText(m.ora, x + w - (m.io ? 60 : 16), y + h - 14); ctx.textAlign = 'left';
    if (m.io) { ctx.strokeStyle = '#34b7f1'; ctx.lineWidth = 4; for (const k of [0, 12]) { ctx.beginPath(); ctx.moveTo(x + w - 50 + k, y + h - 22); ctx.lineTo(x + w - 42 + k, y + h - 14); ctx.lineTo(x + w - 28 + k, y + h - 32); ctx.stroke(); } }
    y += h + 22;
  });
  ctx.fillStyle = '#fff'; ctx.fill(r(-256, 400, 420, 76, 38)); ctx.fillStyle = '#9aa0a6'; ctx.font = FONT(32, 400); ctx.fillText('Messaggio', -218, 449);
  ctx.fillStyle = '#128c7e'; ctx.beginPath(); ctx.arc(218, 438, 38, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fill(r(209, 416, 18, 30, 9)); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(218, 436, 16, 0, Math.PI); ctx.stroke();
  ctx.restore(); ctx.restore();
}

// tavolino basso con la pentola di lenticchie: azione {apri: true} = la pentola si ribalta e le lenticchie volano; dentro: true = resta dritta (la faccia ci finisce dentro)
export function lenticchie(ctx, o, t) {
  const v = o.apriAl != null ? t - o.apriAl : -1, k = v < 0 || o.dentro ? 0 : Math.min(1, v / 0.25), s = o.s || 1;
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s, s);
  for (const x of [-190, 170]) riempi(ctx, r(x, -240, 26, 240, 6), '#5a3020', { ombra: 4, luce: 4, linea: 5 });
  riempi(ctx, r(-250, -270, 500, 42, 14), '#9a5e38', { ombra: 8, luce: 7, linea: 6 });
  for (const x of [-190, 190]) { alone(ctx, x, -340, 110, '255,190,90', 0.5); riempi(ctx, r(x - 14, -320, 28, 52, 4), '#fff3d6', { ombra: 4, luce: 0, linea: 4 }); ctx.fillStyle = '#ffb02e'; ctx.beginPath(); ctx.ellipse(x + Math.sin(t * 9 + x) * 2, -340, 8, 18, 0, 0, 7); ctx.fill(); }
  ctx.save(); ctx.translate(0 + 60 * k, -272); ctx.rotate(1.25 * k);
  const dentro = new Path2D(); dentro.ellipse(0, -136, 118, 26, 0, 0, 7); riempi(ctx, dentro, '#7a4a22', { ombra: 0, luce: 0, linea: 5 });
  if (!k) for (let i = 0; i < 40; i++) { ctx.fillStyle = ['#a8703a', '#8a5a2a', '#c48a4a'][i % 3]; ctx.beginPath(); ctx.ellipse(Math.cos(i * 2.4) * 100 * Math.sqrt(i / 40), -138 + Math.sin(i * 2.4) * 18 * Math.sqrt(i / 40), 10, 6, i, 0, 7); ctx.fill(); }
  const pt = new Path2D(); pt.moveTo(-122, -134); pt.quadraticCurveTo(0, -92, 122, -134); pt.lineTo(110, -20); pt.quadraticCurveTo(100, 0, 70, 0); pt.lineTo(-70, 0); pt.quadraticCurveTo(-100, 0, -110, -20); pt.closePath(); riempi(ctx, pt, '#d3202f', { ombra: 12, luce: 9, linea: 6 });
  for (const l of [-1, 1]) riempi(ctx, r(l * 134 - 20, -110, 40, 24, 10), '#8a1420', { ombra: 4, luce: 4, linea: 5 });
  ctx.restore();
  if (v >= 0) for (let i = 0; i < 110; i++) {
    const a = -Math.PI * (0.08 + 0.84 * ((i * 0.618) % 1)), f = 350 + (i * 97) % 650, x = 50 + Math.cos(a) * f * v, y = Math.min(0 + (i % 9) * 9, -400 + Math.sin(a) * f * v + 1100 * v * v);
    ctx.fillStyle = ['#a8703a', '#8a5a2a', '#d09a56'][i % 3]; ctx.strokeStyle = '#4a2a12'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(x, y, 13, 8, i + v * 5 * (y < 0), 0, 7); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
