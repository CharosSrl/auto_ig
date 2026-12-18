// PRESET storia2d — fondali illustrati (mondo 1400 x 2200 px, pavimento a y = PAVIMENTO) e oggetti di scena.
// Ogni fondale ha la sua luce (skill illustrazione-2d: luce dall'alto a sinistra, ombre nette, colori pieni).
//   fondale(ctx, nome, t)            disegna il set intero nel mondo (la camera lo inquadra)
//   davanti(ctx, nome, t)            pezzi che stanno DAVANTI alle persone (il tavolo della giuria)
//   oggetto(ctx, o, t, disegnaPersona)  monitor, cartello, busta, paletta… (o = {tipo, x, y, s, ...})
import { riempi } from './persona.js';

export const MONDO = { w: 1400, h: 2200 };
export const PAVIMENTO = 1640;
const FONT = (px, w = 900) => `${w} ${px}px Lato, "DejaVu Sans", sans-serif`;
const r = (x, y, w, h, rad = 0) => { const p = new Path2D(); p.roundRect(x, y, w, h, rad); return p; };

function grad(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([k, c]) => g.addColorStop(k, c)); return g;
}
function fascio(ctx, x, y, w, h, colore, a = 0.22) {   // fascio di luce (riflettore, finestra)
  ctx.save(); const g = ctx.createLinearGradient(x, y, x, y + h); g.addColorStop(0, colore.replace('A', a)); g.addColorStop(1, colore.replace('A', 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 30, y); ctx.lineTo(x + 30, y); ctx.lineTo(x + w / 2, y + h); ctx.lineTo(x - w / 2, y + h); ctx.closePath(); ctx.fill(); ctx.restore();
}

// --- GIURIA: palco da talent, sipario rosso, riflettori, tavolo dei giudici davanti -------------------------
function giuria(ctx, t) {
  const { w, h } = MONDO;
  ctx.fillStyle = grad(ctx, 0, PAVIMENTO, [[0, '#1a0f2e'], [1, '#3a1d4a']]); ctx.fillRect(0, 0, w, PAVIMENTO);
  // sipario con pieghe
  for (let i = 0; i < 14; i++) {
    const x = i * 104 - 20, p = new Path2D();
    p.moveTo(x, 0); p.bezierCurveTo(x + 30, 500, x - 20, 1000, x + 10, PAVIMENTO - 60); p.lineTo(x + 110, PAVIMENTO - 60);
    p.bezierCurveTo(x + 80, 1000, x + 130, 500, x + 104, 0); p.closePath();
    riempi(ctx, p, i % 2 ? '#a3192d' : '#b8223a', { ombra: 26, luce: 18, linea: 0 });
  }
  // mantovana in alto con frange dorate
  riempi(ctx, r(-20, 0, w + 40, 230), '#8c1426', { ombra: 10, luce: 8, linea: 6 });
  ctx.fillStyle = '#e9b949'; for (let x = 0; x < w; x += 22) { ctx.beginPath(); ctx.moveTo(x, 228); ctx.lineTo(x + 11, 262); ctx.lineTo(x + 22, 228); ctx.fill(); }
  // insegna luminosa
  ctx.save(); ctx.shadowColor = '#ffd66b'; ctx.shadowBlur = 30; ctx.fillStyle = '#ffe9a8'; ctx.font = FONT(84); ctx.textAlign = 'center';
  ctx.fillText('★ IL VERDETTO ★', w / 2, 160); ctx.restore();
  // pavimento del palco: assi lucide
  ctx.fillStyle = grad(ctx, PAVIMENTO, h, [[0, '#5a3524'], [1, '#2e1a12']]); ctx.fillRect(0, PAVIMENTO, w, h - PAVIMENTO);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 4;
  for (let i = -10; i < 20; i++) { ctx.beginPath(); ctx.moveTo(w / 2 + i * 40, PAVIMENTO); ctx.lineTo(w / 2 + i * 160, h); ctx.stroke(); }
  // cerchio del riflettore sul palco
  ctx.save(); const g = ctx.createRadialGradient(700, PAVIMENTO + 40, 20, 700, PAVIMENTO + 40, 420);
  g.addColorStop(0, 'rgba(255,240,200,0.55)'); g.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(700, PAVIMENTO + 40, 420, 90, 0, 0, 7); ctx.fill(); ctx.restore();
  fascio(ctx, 700, 260, 760, PAVIMENTO - 220, 'rgba(255,236,190,A)', 0.2 + 0.03 * Math.sin(t * 3));
}
// il tavolo dei giudici, in primo piano (copre le gambe di chi ci sta dietro)
function tavoloGiuria(ctx) {
  const y = PAVIMENTO - 330;      // i giudici stanno dietro, in piedi a y = PAVIMENTO: il tavolo li copre dalla vita in giù
  riempi(ctx, r(-40, y, MONDO.w + 80, 400, 18), '#20123a', { ombra: 18, luce: 10, linea: 7 });
  riempi(ctx, r(-40, y - 30, MONDO.w + 80, 60, 20), '#e9b949', { ombra: 8, luce: 8, linea: 6 });
  ctx.save(); ctx.fillStyle = '#ffd66b'; ctx.globalAlpha = 0.85;
  for (let x = 40; x < MONDO.w; x += 70) { ctx.beginPath(); ctx.arc(x, y + 90, 10, 0, 7); ctx.fill(); }
  ctx.restore();
}

// --- LABORATORIO: studio di psicologia, parete azzurra, finestra con tende a lamelle, scrivania con monitor ------
function laboratorio(ctx, t) {
  const { w, h } = MONDO;
  ctx.fillStyle = grad(ctx, 0, PAVIMENTO, [[0, '#cfe3ee'], [1, '#b4cfdf']]); ctx.fillRect(0, 0, w, PAVIMENTO);
  // battiscopa e pavimento in linoleum
  ctx.fillStyle = grad(ctx, PAVIMENTO, h, [[0, '#9aa7b3'], [1, '#6f7c88']]); ctx.fillRect(0, PAVIMENTO, w, h - PAVIMENTO);
  ctx.fillStyle = '#5b6875'; ctx.fillRect(0, PAVIMENTO - 24, w, 24);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 3;
  for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(0, PAVIMENTO + i * 50); ctx.lineTo(w, PAVIMENTO + i * 50); ctx.stroke(); }
  // finestra con lamelle e luce che entra
  riempi(ctx, r(860, 360, 440, 600, 10), '#f2f6f8', { ombra: 8, luce: 0, linea: 7 });
  ctx.save(); ctx.clip(r(880, 380, 400, 560));
  ctx.fillStyle = grad(ctx, 380, 940, [[0, '#9fd4f5'], [1, '#d9f0fb']]); ctx.fillRect(880, 380, 400, 560);
  ctx.fillStyle = '#7fbf86'; ctx.beginPath(); ctx.ellipse(1000, 940, 220, 120, 0, 0, 7); ctx.fill();
  for (let y = 380; y < 940; y += 34) { ctx.fillStyle = 'rgba(245,248,250,0.9)'; ctx.fillRect(880, y, 400, 18); }
  ctx.restore();
  fascio(ctx, 1080, 940, 700, 700, 'rgba(255,255,240,A)', 0.18);
  // lavagna bianca con scritte a pennarello (dentro il mondo)
  riempi(ctx, r(120, 330, 600, 420, 12), '#fdfdfb', { ombra: 6, luce: 0, linea: 7 });
  ctx.save(); ctx.strokeStyle = '#2b62c9'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.font = FONT(46, 800); ctx.fillStyle = '#2b62c9'; ctx.fillText('ESPERIMENTO', 170, 420);
  ctx.fillStyle = '#d23a3a'; ctx.fillText('faccia + maglia', 170, 500); ctx.fillStyle = '#2b62c9'; ctx.fillText('= capace?', 170, 580);
  ctx.beginPath(); ctx.moveTo(170, 640); ctx.lineTo(560, 640); ctx.stroke();
  for (let i = 1; i <= 9; i++) { ctx.beginPath(); ctx.moveTo(170 + (i - 1) * 48.75, 625); ctx.lineTo(170 + (i - 1) * 48.75, 655); ctx.stroke(); }
  ctx.restore();
  // orologio
  riempi(ctx, (() => { const p = new Path2D(); p.arc(1080, 200, 70, 0, 7); return p; })(), '#ffffff', { ombra: 6, luce: 0, linea: 7 });
  ctx.save(); ctx.strokeStyle = '#2a2a33'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(1080, 200); ctx.lineTo(1080 + Math.cos(t * 0.6) * 46, 200 + Math.sin(t * 0.6) * 46); ctx.moveTo(1080, 200); ctx.lineTo(1080, 160); ctx.stroke(); ctx.restore();
  // pianta
  riempi(ctx, r(1210, PAVIMENTO - 170, 120, 170, 16), '#c96f43', { ombra: 8, luce: 6, linea: 6 });
  for (let i = 0; i < 7; i++) { const p = new Path2D(); const a = -1.9 + i * 0.4 + Math.sin(t * 1.3 + i) * 0.03;
    p.ellipse(1270 + Math.cos(a) * 110, PAVIMENTO - 230 + Math.sin(a) * 120, 34, 88, a + Math.PI / 2, 0, 7); riempi(ctx, p, i % 2 ? '#3f9a5c' : '#4fb06b', { ombra: 6, luce: 5, linea: 5 }); }
}
// scrivania del laboratorio (davanti alle persone sedute dietro)
function scrivania(ctx, x, y, w = 760) {
  riempi(ctx, r(x - w / 2, y, w, 44, 10), '#e7d4b5', { ombra: 6, luce: 6, linea: 6 });
  riempi(ctx, r(x - w / 2 + 30, y + 44, 40, PAVIMENTO - y - 44), '#8b97a3', { ombra: 6, luce: 4, linea: 5 });
  riempi(ctx, r(x + w / 2 - 70, y + 44, 40, PAVIMENTO - y - 44), '#8b97a3', { ombra: 6, luce: 4, linea: 5 });
  riempi(ctx, r(x - w / 2 + 20, y + 44, w - 40, 160, 6), '#d6c09c', { ombra: 8, luce: 0, linea: 5 });
}

export const FONDALI = { giuria, laboratorio };
export function fondale(ctx, nome, t) { (FONDALI[nome] || laboratorio)(ctx, t); }
export function davanti(ctx, nome, t, sc = {}) {
  if (nome === 'giuria' && sc.tavolo !== false) tavoloGiuria(ctx);
  if (nome === 'laboratorio' && sc.scrivania) scrivania(ctx, sc.scrivania.x ?? 700, sc.scrivania.y ?? PAVIMENTO - 330, sc.scrivania.w);
}

// --- oggetti ---------------------------------------------------------------------------------------------
// monitor: mostra una persona (busto) con i vestiti di o.vesti e sotto la scala 1-9 col voto che scorre.
//   {tipo:'monitor', x, y (centro schermo), s, vesti:{...}, voto: 1-9, lampo: secondi dall'inizio, testo}
//   due: [{vesti, voto}, {vesti, voto}]  → schermo diviso con due persone
function monitor(ctx, o, t, P) {
  const s = o.s || 1, W = 620 * s, H = 470 * s, x0 = o.x - W / 2, y0 = o.y - H / 2;
  // piede e cornice
  riempi(ctx, r(o.x - 40 * s, y0 + H, 80 * s, 90 * s), '#3b4048', { ombra: 6, luce: 4, linea: 5 });
  riempi(ctx, r(o.x - 150 * s, y0 + H + 80 * s, 300 * s, 26 * s, 10), '#3b4048', { ombra: 6, luce: 4, linea: 5 });
  riempi(ctx, r(x0 - 22 * s, y0 - 22 * s, W + 44 * s, H + 44 * s, 24 * s), '#2a2e35', { ombra: 10, luce: 8, linea: 7 });
  const sch = r(x0, y0, W, H, 8);
  ctx.save(); ctx.clip(sch);
  ctx.fillStyle = grad(ctx, y0, y0 + H, [[0, '#f5f1ea'], [1, '#e6dfd2']]); ctx.fillRect(x0, y0, W, H);
  const casi = o.due || [{ vesti: o.vesti, voto: o.voto }];
  const visibile = o.lampo == null || ((t - o.lampo) % 1e9) < 0.5 || (t - o.lampo) < 0 ? true : true;
  casi.forEach((c, i) => {
    const sc = 0.92 * s * (casi.length > 1 ? 0.78 : 1), cx = x0 + W * (i + 0.5) / casi.length, base = y0 + 40 * s + 1010 * sc;
    if (visibile && c.vesti) P(ctx, cx, base, sc, c.vesti, { t, espr: 'neutra', posa: 'fermo' });
  });
  // barra del voto in basso
  ctx.fillStyle = 'rgba(25,20,35,0.82)'; ctx.fillRect(x0, y0 + H - 92 * s, W, 92 * s);
  casi.forEach((c, i) => {
    const bx = x0 + W * i / casi.length + 26 * s, bw = W / casi.length - 52 * s, by = y0 + H - 46 * s;
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 8 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + bw, by); ctx.stroke();
    if (c.voto != null) {
      const k = (c.voto - 1) / 8, col = c.voto >= 6 ? '#45d483' : c.voto >= 5 ? '#ffd23f' : '#ff5a4f';
      ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + bw * k, by); ctx.stroke();
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(bx + bw * k, by, 22 * s, 0, 7); ctx.fill();
      ctx.fillStyle = '#1b1420'; ctx.font = FONT(28 * s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(Math.round(c.voto)), bx + bw * k, by + 1);
    }
  });
  ctx.fillStyle = '#ffffff'; ctx.font = FONT(30 * s, 800); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(o.testo || 'CAPACE?', x0 + 24 * s, y0 + H - 70 * s);
  // lampo: lo schermo si accende per un attimo (la faccia vista per un lampo)
  if (o.lampo != null && t >= o.lampo && t < o.lampo + 0.35) { ctx.fillStyle = `rgba(255,255,255,${1 - (t - o.lampo) / 0.35})`; ctx.fillRect(x0, y0, W, H); }
  // riflesso sul vetro
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + W * 0.35, y0); ctx.lineTo(x0 + W * 0.1, y0 + H); ctx.lineTo(x0, y0 + H); ctx.fill();
  ctx.restore();
}

// cartello in mano o appeso: {tipo:'cartello', x, y, s, testo, colore}
function cartello(ctx, o) {
  const s = o.s || 1, righe = String(o.testo || '').split('\n'), W = 520 * s, H = (70 + righe.length * 74) * s;
  riempi(ctx, r(o.x - W / 2, o.y - H / 2, W, H, 16 * s), o.colore || '#fff8e6', { ombra: 8, luce: 6, linea: 7 });
  ctx.save(); ctx.fillStyle = o.inchiostro || '#d23a3a'; ctx.font = FONT(62 * s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  righe.forEach((l, i) => ctx.fillText(l, o.x, o.y - H / 2 + (70 + i * 74 + 40) * s - 22 * s)); ctx.restore();
}

// busta di soldi (premio): {tipo:'busta', x, y, s}
function busta(ctx, o, t) {
  const s = o.s || 1, b = Math.sin(t * 5) * 6 * s;
  ctx.save(); ctx.translate(o.x, o.y + b); ctx.rotate(-0.12);
  for (let i = 0; i < 3; i++) riempi(ctx, r(-150 * s + i * 14 * s, -120 * s - i * 26 * s, 260 * s, 120 * s, 10 * s), '#7ccf8a', { ombra: 6, luce: 6, linea: 5 });
  riempi(ctx, r(-170 * s, -60 * s, 340 * s, 200 * s, 14 * s), '#e8c27a', { ombra: 10, luce: 8, linea: 6 });
  ctx.fillStyle = '#5a3a12'; ctx.font = FONT(110 * s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, 46 * s);
  ctx.restore();
}

export const OGGETTI = { monitor, cartello, busta };
export function oggetto(ctx, o, t, P) { const f = OGGETTI[o.tipo]; if (f) f(ctx, o, t, P); }
// scatola dell'oggetto nel mondo (per la camera dettaglio)
export function scatolaOggetto(o) {
  const s = o.s || 1;
  if (o.tipo === 'monitor') return { x: o.x, y: o.y, w: 680 * s, h: 560 * s };
  if (o.tipo === 'busta') return { x: o.x, y: o.y - 20 * s, w: 380 * s, h: 320 * s };
  return { x: o.x, y: o.y, w: 560 * s, h: 300 * s };
}
