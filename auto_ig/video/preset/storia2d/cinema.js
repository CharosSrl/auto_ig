// PRESET storia2d — QUADRI DA CINEMA: inquadrature a tutto schermo (1080x1920) al posto della camera sul mondo.
// Nate per il format "primo appuntamento su Tinder" (Antonio, 2026-12-31). Nel copione, dentro `camere`:
//   { tipo: 'quadro', quadro: 'foto', parola?, eventi: [{ parola, fai: 'scorri', suono: 'swish' }], …opzioni }
// Ogni quadro riceve T = { t: secondi del video, c: secondi dallo stacco, da(fai, n=1): secondi dall'evento (-1 = non ancora) }.
// Sottotitoli al 71-82 % dell'altezza: il soggetto sta sopra y 1330. Niente logo né nome del sito di incontri a schermo.
import { sponsor } from './sponsor.js';
import { P2, forma, dentro, tratto, sfuma, cuore, volto_lei, volto_lui } from './volti.js';
import { persona } from './persona.js';
import { RICETTE } from './ricette.js';
import { VIVE } from './scenevive.js';
import { VULCANO } from './vulcano.js';

export const W = 1080, H = 1920, TAU = Math.PI * 2;
const F = '"Poppins", "Lato", "Noto Color Emoji", "DejaVu Sans", sans-serif';
export const cl = (x) => Math.min(1, Math.max(0, x)), out = (x) => 1 - Math.pow(1 - cl(x), 3), pop = (x) => { x = cl(x); return 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2); };
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const lin = (ctx, x0, y0, x1, y1, ...c) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); c.forEach((k, i) => g.addColorStop(i / (c.length - 1), k)); return g; };
const fondo = (ctx, ...c) => { ctx.fillStyle = lin(ctx, 0, 0, 0, H, ...c); ctx.fillRect(0, 0, W, H); };
export const testo = (ctx, s, x, y, px, col, { peso = 700, al = 'left' } = {}) => { ctx.font = `${peso} ${px}px ${F}`; ctx.textAlign = al; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = col; ctx.fillText(s, x, y); };
export const con = (ctx, x, y, s, f, rot = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); f(); ctx.restore(); };

// immagini vere dell'app (screenshot e capi ritagliati di Antonio)
const IMG = {}, BASE = new URL('../vetrina/', import.meta.url).href;
export const CAPI = ['maglione_verde', 'pantaloni_beige', 'abito_velluto', 'decollete_bordeaux', 'cappotto_bordeaux', 'abito_petrolio', 'blusa_crema', 'borsa_rosa', 'trench_beige', 'mocassini_verdi'];
export function carica() {
  const uno = (k, u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { IMG[k] = i; ok(); }; i.onerror = () => no(new Error('manca ' + u)); i.src = BASE + u; });
  return Promise.all([uno('guardaroba', 'schermo_guardaroba.jpg'), uno('look', 'schermo_look.jpg'), ...[...CAPI, 'blazer_salvia'].map((c) => uno(c, `capi/${c}.png`))]);
}
export function schermata(ctx, nome, x, y, w) { const s = IMG[nome]; if (s) ctx.drawImage(s, x, y, w, s.height * w / s.width); }
export function capo(ctx, nome, x, y, w, rot = 0, a = 1) { const i = IMG[nome]; if (!i) return; const k = w / Math.max(i.width, i.height); ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.shadowColor = 'rgba(20,5,20,0.45)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12; ctx.drawImage(i, -i.width * k / 2, -i.height * k / 2, i.width * k, i.height * k); ctx.restore(); }

function bokeh(ctx, t, n, cols, y0 = 0, y1 = 1200) { for (let i = 0; i < n; i++) { const r = 24 + rnd(i) * 66, x = rnd(i + 40) * W + Math.sin(t * 0.4 + i) * 16, y = y0 + rnd(i + 80) * (y1 - y0), a = 0.2 + 0.22 * Math.sin(t * 1.3 + i * 2); ctx.fillStyle = cols[i % cols.length]; ctx.globalAlpha = Math.max(0.06, a); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = ctx.fillStyle; ctx.stroke(); } ctx.globalAlpha = 1; }
export function cuoricini(ctx, t, n, x0, x1, y0, y1, r = 26) { for (let i = 0; i < n; i++) { const k = (t * (0.28 + rnd(i) * 0.25) + rnd(i + 9)) % 1; ctx.globalAlpha = Math.sin(k * Math.PI); cuore(ctx, x0 + rnd(i + 20) * (x1 - x0) + Math.sin(t * 3 + i) * 18, y1 + (y0 - y1) * k, r * (0.6 + rnd(i + 5)), '#ff3b62', '#ffd2dc', 4); } ctx.globalAlpha = 1; }
export function lineeVento(ctx, t, col = 'rgba(255,255,255,0.55)', n = 26, su = true) { for (let i = 0; i < n; i++) { const L = 120 + rnd(i) * 260, k = (t * (1.6 + rnd(i + 3)) + rnd(i + 7)) % 1, y = su ? H + 200 - k * (H + 500) : -300 + k * (H + 500), x = rnd(i + 11) * W; ctx.strokeStyle = col; ctx.lineWidth = 3 + rnd(i + 5) * 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + L); ctx.stroke(); } }

// --- 1. gli occhi lucidi: lei in primissimo piano, il telefono di spalle davanti alla camera -------------------
function occhi(ctx, q, T) {
  const { t, c } = T, z = 1.62 + 0.1 * out(c / 3);
  fondo(ctx, '#1a1030', '#3a1c44', '#120a20'); bokeh(ctx, t, 16, ['#ffb65c', '#ff7fa0', '#ffd98a']); cuoricini(ctx, t, 8, 20, 1060, 200, 1100, 30);
  con(ctx, 540, 700, z, () => volto_lei(ctx, { t, fisso: c < 0.9, espr: 'sogno', lucidi: true, riflesso: true, guarda: [0, 0.35], luceSotto: '#a9d4ff' }));
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lin(ctx, 0, 0, W, 0, 'rgba(70,40,110,0.65)', 'rgba(255,255,255,0)', 'rgba(70,40,110,0.65)'); ctx.fillRect(0, 0, W, H); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'screen'; sfuma(ctx, 540, 1230, 620, 330, '#5f9cff', 0.42 + 0.06 * Math.sin(t * 7)); ctx.restore();
  ctx.save(); ctx.filter = 'blur(7px)';   // telefono e dita fuori fuoco, in primo piano
  const y = 1250 + 40 * (1 - out(c / 0.7));
  const f = P2((p) => p.roundRect(250, y, 580, 1000, 82)); forma(ctx, f, lin(ctx, 250, y, 830, y + 700, '#4a3550', '#241828', '#120b16'), '#8fc4ff', 9);
  const m = P2((p) => p.roundRect(296, y + 46, 210, 210, 56)); forma(ctx, m, '#1a111e', '#5b4663', 6);
  for (const [a, b] of [[350, 100], [350, 200], [448, 150]]) { ctx.fillStyle = '#050308'; ctx.beginPath(); ctx.arc(a, y + b, 38, 0, TAU); ctx.fill(); sfuma(ctx, a - 12, y + b - 12, 22, 22, '#86b8ff', 0.8); }
  for (const l of [-1, 1]) for (let i = 0; i < 4; i++) { const x = 540 + l * 292, yy = y + 330 + i * 108, d = P2((p) => p.roundRect(l < 0 ? x - 70 : x - 90, yy, 160, 92, 46)); forma(ctx, d, lin(ctx, 0, yy, 0, yy + 92, '#f3c2a0', '#c27c5a'), '#7a3324', 5); }
  ctx.restore();
}

// --- 2. le foto di lui, che lei scorre col pollice ---------------------------------------------------------------
const SFONDI = [
  (ctx, t) => { ctx.fillStyle = lin(ctx, 0, 0, 0, 1500, '#ff7a4a', '#ffb35c', '#ffe0a0', '#3a8fb0', '#1c5878'); ctx.fillRect(0, 0, 1000, 1500); sfuma(ctx, 760, 520, 300, 300, '#fff2b8', 1); ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.arc(760, 520, 92, 0, TAU); ctx.fill();
    for (let i = 0; i < 22; i++) { ctx.fillStyle = 'rgba(255,240,190,0.5)'; ctx.fillRect(500 + rnd(i) * 480 + Math.sin(t * 2 + i) * 14, 850 + i * 26, 60 + rnd(i + 5) * 120, 6); } },
  (ctx, t) => { ctx.fillStyle = lin(ctx, 0, 0, 0, 1500, '#1c2136', '#343c5c', '#10131f'); ctx.fillRect(0, 0, 1000, 1500); for (const x of [130, 500, 870]) { ctx.fillStyle = '#e8f1ff'; ctx.fillRect(x - 90, 60, 180, 22); sfuma(ctx, x, 90, 270, 330, '#7fa6ff', 0.4); }
    for (let r = 0; r < 3; r++) { ctx.fillStyle = '#0c0f19'; ctx.fillRect(0, 520 + r * 200, 1000, 20); for (let i = 0; i < 7; i++) { ctx.fillStyle = ['#c8324c', '#3a4364', '#e8a33a'][(i + r) % 3]; ctx.beginPath(); ctx.roundRect(i * 150 + 10, 440 + r * 200, 26, 82, 8); ctx.roundRect(i * 150 + 92, 440 + r * 200, 26, 82, 8); ctx.fill(); ctx.fillRect(i * 150 + 30, 474 + r * 200, 66, 14); } } },
  (ctx, t) => { ctx.fillStyle = lin(ctx, 0, 0, 0, 1500, '#9fdcf0', '#d8f2c0', '#6db04a', '#3f7f34'); ctx.fillRect(0, 0, 1000, 1500); for (let i = 0; i < 26; i++) sfuma(ctx, rnd(i) * 1000, 120 + rnd(i + 30) * 620, 120, 120, i % 3 ? '#5fae4a' : '#f3ffb0', 0.55); },
];
const LUI = [{ veste: 'camicia', espr: 'mezzo', vento: 0.35 }, { veste: 'canotta', espr: 'mezzo', bagnato: true }, { veste: 'tshirt', espr: 'sorriso' }];
const DATI = [['Leo, 27', 'a 2 km da te'], ['Leo, 27', 'personal trainer'], ['Leo, 27', 'ha pure un cucciolo']];
function cucciolo(ctx, t) {
  for (const l of [-1, 1]) { const a = P2((p) => { p.moveTo(l * 500, 760); p.bezierCurveTo(l * 520, 960, l * 330, 1060, l * 60, 1010); p.lineTo(l * 70, 900); p.bezierCurveTo(l * 270, 930, l * 350, 860, l * 390, 730); p.closePath(); }); if (l < 0) forma(ctx, a, '#d99a6c', '#5c2814', 6); }
  const b = P2((p) => p.ellipse(20, 850, 190, 170, 0, 0, TAU)); forma(ctx, b, lin(ctx, -150, 700, 200, 1000, '#f6dcae', '#dca765'), '#6b4214', 6);
  for (const l of [-1, 1]) { const e = P2((p) => { p.moveTo(20 + l * 70, 560); p.bezierCurveTo(20 + l * 190, 540, 20 + l * 210, 700, 20 + l * (150 + Math.sin(t * 6) * 8), 760); p.bezierCurveTo(20 + l * 100, 740, 20 + l * 96, 650, 20 + l * 70, 560); p.closePath(); }); forma(ctx, e, '#b87a3c', '#6b4214', 6); }
  const f = P2((p) => p.ellipse(20, 670, 124, 118, 0, 0, TAU)); forma(ctx, f, lin(ctx, -80, 560, 120, 780, '#fbe8c4', '#e6b777'), '#6b4214', 6);
  for (const l of [-1, 1]) { ctx.fillStyle = '#1a0d08'; ctx.beginPath(); ctx.arc(20 + l * 48, 650, 19, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(13 + l * 48, 643, 7, 0, TAU); ctx.fill(); }
  const n = P2((p) => p.ellipse(20, 694, 25, 18, 0, 0, TAU)); forma(ctx, n, '#1a0d08'); tratto(ctx, [[-14, 728], [4, 744, 20, 718], [36, 744, 54, 728]], '#6b4214', 6); const g = P2((p) => p.ellipse(20, 752, 16, 24, 0, 0, TAU)); forma(ctx, g, '#f2788c', '#8f2a40', 4);
  const a = P2((p) => { p.moveTo(500, 760); p.bezierCurveTo(540, 1010, 300, 1080, -90, 1010); p.bezierCurveTo(-140, 980, -130, 920, -80, 912); p.bezierCurveTo(200, 950, 340, 900, 390, 730); p.closePath(); }); forma(ctx, a, lin(ctx, 0, 800, 0, 1050, '#ecb486', '#b8744a'), '#5c2814', 6);
}
function scheda(ctx, i, t) {
  const p = P2((p) => p.roundRect(-500, -750, 1000, 1500, 54)); ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 50; ctx.fillStyle = '#222'; ctx.fill(p); ctx.restore();
  dentro(ctx, p, () => { ctx.translate(-500, -750); SFONDI[i](ctx, t); con(ctx, 500, 460, 1.12, () => { volto_lui(ctx, { t, ...LUI[i], guarda: [0, 0.1] }); if (i === 2) cucciolo(ctx, t); });
    ctx.fillStyle = lin(ctx, 0, 980, 0, 1500, 'rgba(0,0,0,0)', 'rgba(0,0,0,0.78)'); ctx.fillRect(0, 980, 1000, 520); });
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.95)'; ctx.shadowBlur = 22;
  testo(ctx, DATI[i][0], -440, 380, 82, '#fff', { peso: 800 }); testo(ctx, DATI[i][1], -440, 440, 44, '#fff', { peso: 700 }); ctx.restore();
  const v = P2((p) => p.arc(-440 + 400, 352, 26, 0, TAU)); forma(ctx, v, '#3aa0ff'); tratto(ctx, [[-52, 352], [-43, 362], [-28, 342]], '#fff', 7);
}
export function fotoSchermo(ctx, q, T) {
  const { t, c } = T; fondo(ctx, '#2a1430', '#5a1f44', '#1a0c1e'); let n = 0, u = -1;
  for (let i = 1; i <= 2; i++) if (T.da('scorri', i) >= 0) { n = i; u = T.da('scorri', i); }
  const k = u < 0 ? 1 : out(u / 0.34), Y = 830;
  con(ctx, 540, Y, (0.9 + 0.1 * k) * (1 + 0.03 * cl(c / 3)), () => scheda(ctx, n, t));
  if (n && k < 1) con(ctx, 540 - 1250 * k, Y + 60 * k, 1, () => scheda(ctx, n - 1, t), -0.3 * k);
  for (const [x, col, s] of [[330, '#ff5b6e', 'x'], [750, '#2fd08a', 'c']]) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 24; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, 1700, 84, 0, TAU); ctx.fill(); ctx.restore(); if (s === 'x') { tratto(ctx, [[x - 30, 1670], [x + 30, 1730]], col, 16); tratto(ctx, [[x + 30, 1670], [x - 30, 1730]], col, 16); } else cuore(ctx, x, 1700, 42, col); }
  const m = T.da('match');
  if (m >= 0) { ctx.fillStyle = `rgba(255,40,90,${0.3 * cl(m / 0.2)})`; ctx.fillRect(0, 0, W, H); con(ctx, 540, 330, pop(m / 0.35), () => { ctx.lineJoin = 'round'; ctx.font = `900 italic 128px ${F}`; ctx.textAlign = 'center'; ctx.lineWidth = 26; ctx.strokeStyle = '#b0123c'; ctx.strokeText('È un match!', 0, 40); ctx.fillStyle = '#fff'; ctx.fillText('È un match!', 0, 40); }, -0.06); cuoricini(ctx, t, 16, 60, 1020, 200, 1300, 40); }
}

export function pollice(ctx, T) {
  const { t } = T; let u = -1; for (let i = 1; i <= 2; i++) if (T.da('scorri', i) >= 0) u = T.da('scorri', i);
  // il pollice di lei che trascina: smalto bordeaux
  const s = u >= 0 && u < 0.34 ? out(u / 0.34) : 0, a = u >= 0.34 ? cl((u - 0.34) / 0.3) : 0, dx = u < 0 ? 0 : -430 * s * (1 - a) - 430 * (u >= 0.34 ? 1 - out(a) : 0);
  con(ctx, 900 + dx, 1180 + Math.sin(t * 3) * 8, 1, () => { const d = P2((p) => { p.moveTo(-74, 30); p.bezierCurveTo(-80, -100, 74, -110, 78, 20); p.bezierCurveTo(96, 240, 190, 470, 360, 860); p.lineTo(60, 860); p.bezierCurveTo(10, 520, -60, 260, -74, 30); p.closePath(); }); forma(ctx, d, lin(ctx, -80, 0, 200, 300, '#fbd3b2', '#d6936f'), '#7a3324', 7); const h = P2((p) => { p.moveTo(-50, 10); p.bezierCurveTo(-56, -100, 50, -108, 54, 4); p.bezierCurveTo(30, 40, -30, 44, -50, 10); p.closePath(); }); forma(ctx, h, lin(ctx, -50, -80, 50, 40, '#e0486a', '#8f1a35'), '#5e0f22', 5); tratto(ctx, [[-26, -54], [-14, -74, 6, -76]], 'rgba(255,255,255,0.85)', 8); }, -0.24);
}

// --- 3. la chat (uguale a WhatsApp, senza logo) -------------------------------------------------------------------
export function chatSchermo(ctx, q, T) {
  const { t, c } = T, msg = q.messaggi || [];
  ctx.fillStyle = '#efeae2'; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.strokeStyle = 'rgba(140,120,90,0.15)'; ctx.lineWidth = 4;
  for (let i = 0; i < 90; i++) { const x = (i % 9) * 128 + ((i / 9 | 0) % 2) * 60, y = 260 + (i / 9 | 0) * 150; ctx.beginPath(); if (i % 4 === 0) ctx.arc(x, y, 22, 0, TAU); else if (i % 4 === 1) ctx.roundRect(x - 20, y - 14, 40, 28, 8); else if (i % 4 === 2) { ctx.moveTo(x - 20, y + 14); ctx.lineTo(x, y - 20); ctx.lineTo(x + 20, y + 14); ctx.closePath(); } else { ctx.moveTo(x - 20, y); ctx.quadraticCurveTo(x, y - 30, x + 20, y); } ctx.stroke(); } ctx.restore();
  const z = 1 + 0.05 * out(c / 3); ctx.save(); ctx.translate(540, 700); ctx.scale(z, z); ctx.translate(-540, -700);
  let y = 330;
  msg.forEach((m, i) => {
    const d = T.da('messaggio', i + 1); if (d < 0) return; ctx.font = `500 76px ${F}`; const righe = m.testo.split('\n'), mio = !!m.mio, w = Math.max(...righe.map((r) => ctx.measureText(r).width), 260) + 90, h = righe.length * 94 + 80, x = mio ? W - 50 - w : 50;
    con(ctx, mio ? W - 50 : 50, y, Math.max(0.01, pop(d / 0.28)), () => { ctx.translate(mio ? -(W - 50) : -50, -y); const b = P2((p) => { p.roundRect(x, y, w, h, 28); if (mio) { p.moveTo(x + w - 30, y); p.lineTo(x + w + 26, y); p.lineTo(x + w - 4, y + 40); } else { p.moveTo(x + 30, y); p.lineTo(x - 26, y); p.lineTo(x + 4, y + 40); } p.closePath(); }); ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.2)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4; ctx.fillStyle = mio ? '#d9fdd3' : '#fff'; ctx.fill(b); ctx.restore();
      righe.forEach((r, k) => testo(ctx, r, x + 40, y + 90 + k * 94, 76, '#111b21', { peso: 500 })); testo(ctx, m.ora || '21:14', x + w - (mio ? 92 : 34), y + h - 20, 32, '#667781', { peso: 400, al: 'right' });
      if (mio) for (const dx of [0, 16]) tratto(ctx, [[x + w - 80 + dx, y + h - 32], [x + w - 70 + dx, y + h - 22], [x + w - 48 + dx, y + h - 48]], '#53bdeb', 5); }); y += h + 28;
  });
  ctx.restore();
  ctx.fillStyle = '#008069'; ctx.fillRect(0, 0, W, 250); tratto(ctx, [[76, 150], [44, 180], [76, 210]], '#fff', 9);
  ctx.save(); ctx.beginPath(); ctx.arc(172, 180, 56, 0, TAU); ctx.clip(); ctx.fillStyle = '#ffb35c'; ctx.fillRect(110, 120, 130, 130); con(ctx, 172, 184, 0.23, () => volto_lui(ctx, { t, fisso: true })); ctx.restore();
  testo(ctx, 'Leo', 256, 172, 56, '#fff', { peso: 700 }); testo(ctx, T.da('messaggio', msg.length) >= 0 ? 'online' : 'sta scrivendo…', 256, 222, 38, '#d5efe9', { peso: 500 });
  for (let i = 0; i < 3; i++) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(1016, 156 + i * 24, 7, 0, TAU); ctx.fill(); }
  const b = P2((p) => p.roundRect(36, 1780, 860, 104, 52)); forma(ctx, b, '#fff'); testo(ctx, 'Messaggio', 110, 1848, 46, '#8696a0', { peso: 400 }); ctx.fillStyle = '#008069'; ctx.beginPath(); ctx.arc(976, 1832, 54, 0, TAU); ctx.fill(); tratto(ctx, [[976, 1806], [976, 1836]], '#fff', 18); tratto(ctx, [[952, 1834], [976, 1872, 1000, 1834]], '#fff', 6);
}

// --- 5. la cameretta con i vestiti che volano (il mondo di sempre, con lei intera) ----------------------------------
export const LEI = (v) => ({ ...RICETTE.lei, ...(v || {}) });
export const GIUSTO = { sopra: 'maglia', colSopra: '#1f9a4a', giacca: null, borsa: null, sotto: 'jeans', colSotto: '#cdb48c', scarpe: 'sneaker' };
export function stelline(ctx, d) { for (let i = 0; i < 26; i++) { const a = rnd(i) * TAU, r = (120 + rnd(i + 5) * 620) * out(d / 0.8), s = 26 * (1 - cl(d / 1.3)); if (s > 0.5) { const x = 540 + Math.cos(a) * r, y = 800 + Math.sin(a) * r; tratto(ctx, [[x - s, y], [x + s, y]], '#fff3b0', 6); tratto(ctx, [[x, y - s], [x, y + s]], '#fff3b0', 6); } } }

// --- 6. quello che si immagina: la gonna in faccia, il tacco nel paracadute -----------------------------------------
export function gonnaInFaccia(ctx, q, T) {
  const { t, c } = T, g = T.da('gonna'), k = g < 0 ? 0 : out(g / 0.35), f = Math.sin(t * 19) * 12;
  con(ctx, 540 + Math.sin(t * 9) * 16, 690 + Math.cos(t * 7) * 16, 1.02, () => {
    if (k < 0.5) { con(ctx, 0, 610, 0.98, () => persona(ctx, 0, 0, 1, LEI({ sopra: 'abito', colSopra: '#9c1c38', giacca: null, borsa: null, scarpe: 'tacchi' }), { t, posa: 'spallucce', espr: 'sorpresa' })); return; }
    // gambe coi leggings neri che scalciano sotto, la gonna rovesciata come un ombrello sopra la testa
    for (const l of [-1, 1]) { const a = Math.sin(t * 13 + l) * 46, g1 = P2((p) => { p.moveTo(l * 18, 150); p.bezierCurveTo(l * 120, 190, l * 150 + a, 330, l * 120 + a, 440); p.lineTo(l * 96 + a * 1.6, 640); p.lineTo(l * 34 + a * 1.6, 640); p.bezierCurveTo(l * 40 + a, 460, l * 30, 330, 0, 260); p.closePath(); }); forma(ctx, g1, lin(ctx, -120, 0, 140, 0, '#3a3546', '#16131d'), '#0a080f', 7);
      con(ctx, l * 66 + a * 1.6, 650, 1, () => { const s = P2((p) => { p.moveTo(-40, -14); p.bezierCurveTo(-46, 60, 20, 70, 96 * 0.9, 66); p.quadraticCurveTo(100, 34, 40, -14); p.closePath(); }); forma(ctx, s, '#c8233f', '#5e0f22', 6); tratto(ctx, [[-32, 20], [-40, 92]], '#5e0f22', 11); }, l * 0.2); }
    for (const l of [-1, 1]) { const m = Math.sin(t * 15 + l * 2) * 40; tratto(ctx, [[l * 130, 10], [l * 270, 0, l * 380, -170 + m]], '#7a3324', 66); tratto(ctx, [[l * 130, 10], [l * 270, 0, l * 380, -170 + m]], '#efbb97', 54); const h = P2((p) => p.arc(l * 384, -186 + m, 44, 0, TAU)); forma(ctx, h, '#efbb97', '#7a3324', 6); for (let i = -1; i <= 1; i++) tratto(ctx, [[l * 384 + i * 24, -216 + m], [l * 384 + i * 40, -262 + m]], '#7a3324', 27), tratto(ctx, [[l * 384 + i * 24, -216 + m], [l * 384 + i * 40, -262 + m]], '#efbb97', 17); }
    const s = 0.55 + 0.45 * k, u = P2((p) => { p.moveTo(-110, 210); p.bezierCurveTo(-190, 60, -300 * s, -120, -430 * s + f, -500 * k); for (let i = 0; i < 6; i++) { const x = -430 * s + (i + 0.5) * 143 * s, x1 = -430 * s + (i + 1) * 143 * s; p.quadraticCurveTo(x, -500 * k + (i % 2 ? 60 : -90) + f, x1 + f * (i % 2 ? 1 : -1), -500 * k + (i % 2 ? 0 : 24)); } p.bezierCurveTo(300 * s, -120, 190, 60, 110, 210); p.quadraticCurveTo(0, 262, -110, 210); p.closePath(); });
    forma(ctx, u, lin(ctx, -400, -400, 400, 200, '#e23a5a', '#a81d3a', '#6d1024'), '#470816', 9);
    dentro(ctx, u, () => { for (let i = -4; i <= 4; i++) tratto(ctx, [[i * 22, 230], [i * 60, -80, i * 98 + f, -520]], i % 2 ? 'rgba(60,0,16,0.4)' : 'rgba(255,170,190,0.35)', 15); for (let i = 0; i < 60; i++) { ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.6 * Math.abs(Math.sin(t * 6 + i))})`; ctx.beginPath(); ctx.arc((rnd(i) - 0.5) * 760, 200 - rnd(i + 70) * 700, 5, 0, TAU); ctx.fill(); }
      // la faccia stampata sotto la stoffa
      sfuma(ctx, 0, -90, 130, 160, '#ff8fa4', 0.5); for (const l of [-1, 1]) tratto(ctx, [[l * 72, -130], [l * 46, -112, l * 22, -132]], '#5a0a1c', 10); const b = P2((p) => p.ellipse(0, -28, 34, 44 + f * 0.6, 0, 0, TAU)); forma(ctx, b, '#7d1229', '#5a0a1c', 7); });
  }, Math.sin(t * 5) * 0.09);
}
export function scarpaSulTelo(ctx, q, T) {
  const { t, c } = T, b = T.da('buca'), k = b < 0 ? 0 : out(b / 0.22), giu = b < 0 ? -150 + 60 * Math.sin(c * 3) : 60 * k - (b > 0 ? 0 : 0);
  const X = 470, Y = 1190;
  if (k) { const R = 210 * k, h = P2((p) => { for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU, r = R * (i % 2 ? 0.62 : 1.05 + 0.2 * rnd(i)); p[i ? 'lineTo' : 'moveTo'](X + Math.cos(a) * r * 1.25, Y + Math.sin(a) * r * 0.6); } p.closePath(); }); forma(ctx, h, '#2a0f04', '#7a2a04', 10); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3; tratto(ctx, [[X + Math.cos(a) * R * 1.2, Y + Math.sin(a) * R * 0.55], [X + Math.cos(a) * R * (1.8 + rnd(i)), Y + Math.sin(a) * R * (0.9 + rnd(i) * 0.4)]], '#7a2a04', 8); } }
  ctx.save(); if (k) { ctx.beginPath(); ctx.rect(0, 0, W, Y + 6); ctx.clip(); } con(ctx, X, Y + giu, 1.35, () => {   // décolleté bordeaux di lato: tacco a spillo sul telo
    const g = P2((p) => { p.moveTo(-70, -1000); p.bezierCurveTo(-80, -640, -96, -420, -46, -300); p.lineTo(110, -260); p.bezierCurveTo(120, -430, 170, -640, 180, -1000); p.closePath(); }); forma(ctx, g, lin(ctx, -80, 0, 180, 0, '#fbd3b2', '#efbb97', '#c98468'), '#7a3324', 7);
    const piede = P2((p) => { p.moveTo(-50, -330); p.bezierCurveTo(60, -320, 130, -330, 126, -262); p.bezierCurveTo(230, -190, 300, -100, 380, -60); p.lineTo(200, -30); p.lineTo(-40, -200); p.closePath(); }); forma(ctx, piede, '#efbb97', '#7a3324', 7);
    const s = P2((p) => { p.moveTo(-64, -322); p.bezierCurveTo(-92, -240, -70, -190, -36, -176); p.bezierCurveTo(70, -150, 150, -10, 250, 6); p.bezierCurveTo(330, 14, 420, 8, 440, -14); p.bezierCurveTo(446, -60, 380, -92, 320, -100); p.bezierCurveTo(200, -60, 40, -190, -64, -322); p.closePath(); }); forma(ctx, s, lin(ctx, 0, -320, 200, 20, '#e23a5a', '#9c1c38', '#5e0f22'), '#470816', 7);
    const tc = P2((p) => { p.moveTo(-66, -216); p.lineTo(-16, -180); p.bezierCurveTo(-22, -110, -4, -50, 6, 4); p.lineTo(-14, 4); p.bezierCurveTo(-36, -60, -62, -130, -66, -216); p.closePath(); }); forma(ctx, tc, '#7a1428', '#470816', 6); tratto(ctx, [[330, -74], [390, -66, 416, -34]], 'rgba(255,255,255,0.7)', 9);
  }); ctx.restore();
  if (b >= 0 && b < 0.9) con(ctx, 700, 420, pop(b / 0.25), () => { const s = P2((p) => { for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = i % 2 ? 190 : 262; p[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * 1.2, Math.sin(a) * r * 0.78); } p.closePath(); }); forma(ctx, s, '#ffe14a', '#7a1428', 10); testo(ctx, 'STRAPP!', 0, 34, 96, '#b0123c', { peso: 900, al: 'center' }); }, -0.12);
}

// --- 7. l'app: lo screenshot vero del guardaroba, i capi giusti escono dallo schermo ----------------------------------
const SP = 0.66, X0 = 540 - 540 * SP, Y0 = 96;   // come telefonoInMano in scenevive.js
const maglione = () => { const K = W / 1185; return [981 * K, 1741 * K]; };   // il maglione verde nello screenshot vero: riquadro 804,1564,354,354
export function appSchermo(ctx, q, T) {
  const v = T.da('vola'), s = IMG.guardaroba, k = W / s.width, [mx, my] = maglione(), d = T.da('tocca');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.drawImage(s, 0, 0, W, s.height * k);
  if (v >= 0) { ctx.fillStyle = `rgba(40,8,26,${0.5 * cl(v / 0.25)})`; ctx.fillRect(0, 0, W, H); }
  if (d >= 0 && d < 0.6) { ctx.strokeStyle = `rgba(214,36,94,${1 - d / 0.6})`; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(mx, my, 50 + 200 * d, 0, TAU); ctx.stroke(); }
}
export function appVola(ctx, q, T) {   // i capi giusti escono dallo schermo verso chi guarda
  const { t } = T, v = T.da('vola'); if (v < 0) return; const [ax, ay] = maglione(), mx = X0 + ax * SP, my = Y0 + ay * SP, a = out(v / 0.5), b = out((v - 0.16) / 0.5);
  if (a > 0.6) { ctx.save(); ctx.globalAlpha = cl((a - 0.6) * 3); sfuma(ctx, 540, 760, 560, 620, '#ffffff', 0.95); ctx.restore(); }
  capo(ctx, 'maglione_verde', mx + (540 - mx) * a, my + (500 - my) * a + Math.sin(t * 3) * 6, 130 + 430 * a, (1 - a) * 0.6); if (b > 0) capo(ctx, 'pantaloni_beige', 330 + 210 * b, 1300 - 310 * b + Math.sin(t * 3 + 1) * 6, 100 + 470 * b, (1 - b) * -0.8);
}

// --- 9. il finale: il salto mano nella mano, il bacio in caduta libera, il paracadute a cuore ---------------------------------
export const LEO = { capelli: 'ciuffo', colCapelli: '#1d110c', pelle: 2, sopra: 'camicia', colSopra: '#fbf7f0', barba: '#a8704e', occhi: '#3f8a50', sotto: 'jeans', colSotto: '#2c3a5c', scarpe: 'sneaker', seme: 5 };
export function coppiaBacio(ctx, T, z) {
  const { t, c } = T, k = out(c / 0.5);
  con(ctx, 540 + Math.sin(t * 6) * 8, 760 + Math.cos(t * 5) * 8, z, () => {
    const w = Math.sin(t * 7) * 16, gap = 90 * (1 - k) - 5;
    const prof = P2((p) => { p.moveTo(-190, -250); p.bezierCurveTo(-120, -300, -56, -262, -50, -200); p.bezierCurveTo(-46, -176, -54, -156, -50, -140); p.bezierCurveTo(-34, -108, -12, -84, 2, -64); p.bezierCurveTo(6, -48, -18, -44, -26, -38); p.bezierCurveTo(-22, -28, -2, -24, 0, -12); p.bezierCurveTo(0, -4, -10, -2, -12, 0); p.bezierCurveTo(-8, 4, 0, 10, -4, 22); p.bezierCurveTo(-10, 34, -24, 34, -24, 46); p.bezierCurveTo(-10, 70, -20, 100, -56, 108); p.bezierCurveTo(-96, 114, -120, 104, -140, 90); p.lineTo(-150, 330); p.lineTo(-330, 330); p.lineTo(-290, 40); p.bezierCurveTo(-330, -80, -290, -220, -190, -250); p.closePath(); });
    // lui a sinistra
    con(ctx, -gap, 0, 1, () => { const b = P2((p) => { p.moveTo(-300, 180); p.bezierCurveTo(-470, 210, -560, 330, -560, 900); p.lineTo(70, 900); p.bezierCurveTo(60, 560, 10, 300, -120, 200); p.closePath(); });
      forma(ctx, prof, lin(ctx, -300, 0, 20, 0, '#6a2f22', '#c97a50'), '#3a1410', 6); forma(ctx, b, lin(ctx, -560, 200, 60, 700, '#a57a92', '#f6e2d8'), '#4b3048', 7);
      const h = P2((p) => { p.moveTo(-44, -196); p.bezierCurveTo(-20 + w * 0.3, -260, -50 + w, -350, -120 + w, -400); p.bezierCurveTo(-160 + w, -360, -210 + w, -400, -260 + w * 1.3, -390); p.bezierCurveTo(-370, -300, -370, -110, -300, 30); p.bezierCurveTo(-270, 60, -250, 40, -240, 10); p.bezierCurveTo(-190, 10, -190, -60, -170, -90); p.bezierCurveTo(-130, -110, -110, -190, -44, -196); p.closePath(); }); forma(ctx, h, lin(ctx, -350, -300, -50, -100, '#1a0a0a', '#4a2418'), '#120505', 6);
      const o = P2((p) => p.ellipse(-206, -30, 24, 40, 0.1, 0, TAU)); forma(ctx, o, '#a85c3c', '#3a1410', 5); tratto(ctx, [[-100, -128], [-80, -116, -60, -126]], '#2a0f0a', 8); tratto(ctx, [[-118, -168], [-90, -186, -58, -174]], '#1a0a0a', 14); const br = P2((p) => { p.moveTo(-24, 46); p.bezierCurveTo(-10, 70, -20, 100, -56, 108); p.bezierCurveTo(-96, 114, -120, 104, -150, 84); p.lineTo(-170, 10); p.bezierCurveTo(-120, 40, -60, 30, -24, 46); p.closePath(); }); forma(ctx, br, 'rgba(50,18,14,0.45)'); }, 0.1);
    // lei a destra, capelli che volano verso l'alto (stanno cadendo)
    con(ctx, gap, 6, 0.93, () => { ctx.scale(-1, 1);
      const v = P2((p) => { p.moveTo(-60, -210); p.bezierCurveTo(-90 + w, -420, -10 + w * 2, -560, -90 + w * 3, -780); p.bezierCurveTo(-170 + w * 2, -640, -200 + w * 2, -760, -280 + w * 3, -900); p.bezierCurveTo(-300 + w * 2, -720, -400 + w * 2, -720, -470 + w * 3, -780); p.bezierCurveTo(-440 + w, -560, -440, -200, -300, 40); p.bezierCurveTo(-240, 60, -220, 20, -200, -20); p.closePath(); }); forma(ctx, v, lin(ctx, 0, -900, 0, 40, '#8a4a28', '#3a1c10', '#24110a'), '#160806', 7); dentro(ctx, v, () => { for (let i = 0; i < 6; i++) tratto(ctx, [[-90 - i * 40, -160], [-130 - i * 44 + w, -420, -110 - i * 66 + w * 2, -560], [-130 - i * 60 + w * 2, -700, -120 - i * 70 + w * 3, -860]], i % 2 ? 'rgba(255,190,120,0.45)' : 'rgba(10,2,0,0.4)', 10); });
      forma(ctx, prof, lin(ctx, -300, 0, 20, 0, '#a35a42', '#f2bb95'), '#5a2418', 6);
      const b = P2((p) => { p.moveTo(-130, 150); p.lineTo(-296, 130); p.bezierCurveTo(-440, 230, -520, 380, -520, 940); p.lineTo(40, 940); p.bezierCurveTo(40, 560, -10, 330, -130, 236); p.closePath(); }); forma(ctx, b, lin(ctx, -520, 200, 40, 700, '#0c4a26', '#25a854'), '#06331a', 7); tratto(ctx, [[-126, 226], [-210, 262, -312, 214]], '#06331a', 6);
      const h = P2((p) => { p.moveTo(-46, -200); p.bezierCurveTo(-60, -300, -170, -340, -250, -290); p.bezierCurveTo(-350, -220, -340, -60, -286, 40); p.bezierCurveTo(-240, 40, -230, -10, -226, -40); p.bezierCurveTo(-200, -120, -120, -150, -46, -200); p.closePath(); }); forma(ctx, h, lin(ctx, -340, -300, -60, -60, '#2a1810', '#6a3820'), '#160806', 6);
      ctx.lineWidth = 13; ctx.strokeStyle = '#8a5a12'; ctx.beginPath(); ctx.arc(-190, 40, 40, 0, TAU); ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = '#ffd75a'; ctx.stroke();
      tratto(ctx, [[-104, -126], [-82, -112, -58, -124]], '#1c0e0c', 9); for (const d of [0, 14, 28]) tratto(ctx, [[-84 + d, -118], [-80 + d, -106]], '#1c0e0c', 5); tratto(ctx, [[-114, -170], [-88, -186, -60, -176]], '#2a150d', 9); sfuma(ctx, -110, -50, 50, 36, '#ff6f74', 0.6); }, -0.1);
    // la mano di lui sulla guancia di lei
    if (k > 0.4) { tratto(ctx, [[-500, 760], [-150, 480, 90, 190]], '#4b3048', 124); tratto(ctx, [[-500, 760], [-150, 480, 90, 190]], '#eed6d0', 110); const m = P2((p) => { p.moveTo(60, 210); p.bezierCurveTo(50, 130, 90, 70, 150, 40); p.bezierCurveTo(200, 30, 210, 60, 180, 80); p.bezierCurveTo(230, 80, 226, 120, 186, 124); p.bezierCurveTo(216, 140, 200, 170, 166, 166); p.bezierCurveTo(160, 220, 110, 250, 60, 210); p.closePath(); }); forma(ctx, m, lin(ctx, 50, 0, 220, 200, '#d99a6c', '#a8623e'), '#4a1c10', 6); }
  }, Math.sin(t * 2) * 0.05);
}
export function calotta(ctx, t, k) {   // il paracadute a cuore
  ctx.save(); ctx.translate(0, -640); for (let i = -5; i <= 5; i++) tratto(ctx, [[i * 66 * k, 60 - Math.abs(i) * 38 * k + 120 * k], [i * 5, 330]], 'rgba(70,20,50,0.75)', 4); ctx.scale(k, k); ctx.rotate(Math.sin(t * 2) * 0.03);
      const h = cuore(ctx, 0, -70, 330, lin(ctx, -380, -420, 380, 260, '#ff8aa4', '#ff2e55', '#b3103c'), '#6d0a26', 12); dentro(ctx, h, () => { for (let i = -3; i <= 3; i++) { if (i % 2) { ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.moveTo(0, 300); ctx.quadraticCurveTo(i * 130 - 60, -60, i * 120 - 60, -480); ctx.lineTo(i * 120 + 60, -480); ctx.quadraticCurveTo(i * 130 + 60, -60, 0, 300); ctx.fill(); } } sfuma(ctx, -190, -260, 150, 90, '#ffffff', 0.7, -0.5); }); ctx.restore();
}

export const QUADRI = { occhi, ...VIVE, ...VULCANO, sponsor };   // da cinema solo il gancio (Antonio, 2026-12-31): le altre scene stanno in scenevive.js
// al = secondi (dall'inizio della frase) dello stacco; lt = secondi dall'inizio della frase
export function quadro(ctx, q, t, lt, al) {
  const ev = q.eventi || [], da = (fai, n = 1) => { const e = ev.filter((x) => x.fai === fai)[n - 1]; return e && lt >= (e.al ?? 0) ? lt - (e.al ?? 0) : -1; };
  ctx.save(); (QUADRI[q.quadro] || occhi)(ctx, q, { t, c: Math.max(0, lt - al), da }); ctx.restore();
}
