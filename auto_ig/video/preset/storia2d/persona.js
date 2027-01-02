// PRESET storia2d — la persona illustrata dei reel 2D a racconto (Antonio, 2026-12-18: "non mi piace quasi più lo
// stile Roblox… prova altro", scelta: 2D illustrato). Skill illustrazione-2d: curve vere, una sola luce dall'alto a
// sinistra, ombra a taglio netto più satura, contorno del colore scurito, occhi vivi.
//
//   persona(ctx, x, y, s, def, stato)
//     x, y = punto tra i piedi (y = pavimento), s = pixel per unità (la persona è alta 1000 unità)
//     def  = { capelli: 'corto'|'ciuffo'|'lunghi'|'coda'|'calvo', colCapelli, pelle: 0-4, occhi, barba,
//              sopra: 'felpa'|'tshirt'|'camicia'|'giacca'|'polo'|'maglione' (motivo: 'renna'), colSopra, sotto2 (camicia sotto la giacca),
//              cravatta, economica (sembra più economica: colore spento e taglio largo, ma pulita e intera,
//              come nello studio di Princeton), sciupata (in più pallini, pieghe e collo sformato),
//              sotto: 'jeans'|'chino'|'tuta', colSotto, scarpe: 'sneaker'|'derby'|'elegante', colScarpe, occhiali,
//              cappotto: colore (lungo, sopra a tutto), aperto: true, sciarpa: colore, pigiama: true (righe sul capo e sui pantaloni),
//              tutalavoro: true (con camicia e chino dello stesso colore), unto (0-1), papillon: colore, tasche: true, strappi: true (jeans), macchiefinte: true (tecnico.js),
//              piumino: colore (lungo e gonfio), inMano: 'sacchetto' (spazzatura) (sudnord.js), buchi: true (maglione già bucato, ricchi.js),
//              nuove (scarpe appena comprate: brillano), scalzo (solo calzini, colCalze), inMano: 'scarpe' (le scarpe
//              appese alla mano destra), dolore (0-1: fitte rosse ai piedi) }
//     stato = { posa, espr, t (secondi, per respiro e battito), passo (fase camminata), sguardo: [dx, dy] }
// Pose: fermo, cammina, indica, conserte, saluta, spallucce, pensa, mostra, fianchi, giudica (paletta alzata),
//        balla (braccia su che vanno a tempo), freddo (si abbraccia, spalle su),
//        zoppica (un piede alzato, braccia larghe per stare in equilibrio, il corpo che dondola)
// Effetti in def: sudato (0-1: gocce e macchie scure sulla maglia), trema (0-1: brividi), fiato (nuvolette di vapore)
// Espressioni: neutra, felice, sorpresa, imbarazzo, sicuro, deluso, schifata, seria, dubbio
import { pattino, telefonoCheFilma } from './ghiaccio.js';
import { tutaLavoro, bandeGambe, unto, untoViso, papillon, tascheLavoro, strappiGambe } from './tecnico.js';
import { piuminoLungo, manicaLunga, sacchetto } from './sudnord.js';
import { buchi } from './ricchi.js';
import { consegna } from './mamme.js';
import { mezzocuore, latte } from './single.js';
import { toni } from '../stile2d.js';
import { lei } from './lei.js';

export const PELLI = ['#f6d3b8', '#eab894', '#d39a6f', '#a96f48', '#6e4429'];
const LUCE = { x: -1, y: -1 };

// --- forma illustrata su un Path2D (come stile2d.forma, ma senza proxy) -----------------------------
export function riempi(ctx, p, colore, { ombra = 9, luce = 7, linea = 6, sole = true } = {}) {
  const T = toni(colore);
  ctx.fillStyle = colore; ctx.fill(p);
  if (!T) return;
  const via = (dx, dy) => { const q = new Path2D(); q.rect(-5000, -5000, 10000, 10000); q.addPath(p, new DOMMatrix().translate(dx, dy)); return q; };
  ctx.save(); ctx.clip(p);
  if (sole) { ctx.fillStyle = T.luce; ctx.fill(via(-LUCE.x * luce, -LUCE.y * luce), 'evenodd'); }
  ctx.fillStyle = T.ombra; ctx.fill(via(LUCE.x * ombra, LUCE.y * ombra), 'evenodd');
  ctx.restore();
  if (linea) { ctx.save(); ctx.strokeStyle = T.linea; ctx.lineWidth = linea; ctx.lineJoin = 'round'; ctx.stroke(p); ctx.restore(); }
}
export const lineaDi = (c) => (toni(c) || { linea: '#1d1020' }).linea;
export const ombraDi = (c) => (toni(c) || { ombra: c }).ombra;

// capsula da a a b con raggi r1, r2 (braccia, gambe)
export function capsula(a, b, r1, r2 = r1) {
  const p = new Path2D(), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  p.arc(a[0], a[1], r1, ang + Math.PI / 2, ang - Math.PI / 2);
  p.arc(b[0], b[1], r2, ang - Math.PI / 2, ang + Math.PI / 2);
  p.closePath();
  return p;
}
const lerp = (a, b, k) => a + (b - a) * k;
const lerpP = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// --- pose: gomito e mano di ogni braccio (unità, origine ai piedi, y in su negativo), lato d = destra di chi guarda
// Le spalle sono a (±118, -690). Le mani "dentro" (conserte) passano davanti al busto.
const SPALLA = 118, Y_SPALLA = -688;
const POSE = {
  reggi:     { s: { g: [-150, -500], m: [-92, -478] }, d: { g: [150, -500], m: [92, -478] }, davanti: true },   // regge un vassoio con due mani
  fermo:     { s: { g: [-150, -520], m: [-158, -372] }, d: { g: [150, -520], m: [158, -372] } },
  cammina:   { s: { g: [-150, -522], m: [-150, -376] }, d: { g: [150, -522], m: [150, -376] } },
  indica:    { s: { g: [-150, -520], m: [-160, -374] }, d: { g: [258, -640], m: [400, -700], dito: true } },
  conserte:  { s: { g: [-160, -540], m: [70, -560] }, d: { g: [160, -540], m: [-70, -575] }, davanti: true },
  saluta:    { s: { g: [-150, -520], m: [-158, -374] }, d: { g: [250, -720], m: [300, -880], aperta: true } },
  spallucce: { s: { g: [-200, -560], m: [-290, -620], aperta: true }, d: { g: [200, -560], m: [290, -620], aperta: true }, spalle: -18 },
  pensa:     { s: { g: [-150, -520], m: [-158, -374] }, d: { g: [170, -540], m: [70, -728] }, davantiD: true },
  mostra:    { s: { g: [-170, -520], m: [-250, -560], aperta: true }, d: { g: [170, -520], m: [250, -560], aperta: true } },
  fianchi:   { s: { g: [-250, -560], m: [-110, -440] }, d: { g: [250, -560], m: [110, -440] } },
  giudica:   { s: { g: [-150, -520], m: [-158, -374] }, d: { g: [240, -640], m: [250, -840], paletta: true } },
  facepalm:  { s: { g: [-150, -520], m: [-158, -374] }, d: { g: [150, -560], m: [30, -870], aperta: true }, davantiD: true },
  balla:     { s: { g: [-240, -760], m: [-250, -930], aperta: true }, d: { g: [240, -760], m: [250, -930], aperta: true } },
  freddo:    { s: { g: [-175, -540], m: [95, -650] }, d: { g: [175, -540], m: [-95, -668] }, davanti: true, spalle: -24 },
  zoppica:   { s: { g: [-230, -560], m: [-320, -470], aperta: true }, d: { g: [230, -560], m: [320, -470], aperta: true }, spalle: -10 },
};
export const NOMI_POSE = Object.keys(POSE);

export function braccia(posa, k, posa2) {
  const A = POSE[posa] || POSE.fermo, B = posa2 ? (POSE[posa2] || POSE.fermo) : null;
  if (!B) return A;
  const mix = (a, b) => ({ ...(k < 0.5 ? a : b), g: lerpP(a.g, b.g, k), m: lerpP(a.m, b.m, k) });
  return { ...(k < 0.5 ? A : B), s: mix(A.s, B.s), d: mix(A.d, B.d), spalle: lerp(A.spalle || 0, B.spalle || 0, k) };
}

// --- capi ----------------------------------------------------------------------------------------------
function spento(c, quanto = 0.25) {          // capo sciupato: colore lavato, verso il grigio
  const n = parseInt(c.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, m = (r + g + b) / 3;
  const f = (x) => Math.round(lerp(x, m * 0.95 + 18, quanto)).toString(16).padStart(2, '0');
  return '#' + f(r) + f(g) + f(b);
}

function busto(sopra, sciupata, sp, enorme = 0) {
  // sagoma del busto: spalle tonde, vita che stringe appena, orlo. enorme (0-1): taglia sbagliata, il capo
  // si allarga e scende fino alle ginocchia (spalle cadenti, orlo basso, fianchi a tenda)
  const larga = (sopra === 'felpa' ? 14 : sopra === 'maglione' ? 11 : sopra === 'giacca' ? 8 : 0) + 46 * enorme;
  const orlo = (sopra === 'felpa' ? -372 : sopra === 'maglione' ? -384 : sopra === 'giacca' ? -360 : sopra === 'camicia' ? -392 : -398) + 150 * enorme;
  const L = SPALLA + 12 + larga, V = 96 + larga * 0.8 + (sciupata ? 10 : 0) + 40 * enorme, y0 = Y_SPALLA + sp;
  const p = new Path2D();
  p.moveTo(-40, y0 - 34);
  p.bezierCurveTo(-80, y0 - 30, -L + 10, y0 - 22, -L, y0 + 22);
  p.bezierCurveTo(-L - 6, y0 + 120, -V - 6, -520, -V - 2, orlo + 30);
  p.quadraticCurveTo(-V, orlo + 6, -V + 16, orlo);
  p.bezierCurveTo(-40, orlo + (sciupata ? 14 : 6), 40, orlo + (sciupata ? 2 : 6), V - 16, orlo);
  p.quadraticCurveTo(V, orlo + 6, V + 2, orlo + 30);
  p.bezierCurveTo(V + 6, -520, L + 6, y0 + 120, L, y0 + 22);
  p.bezierCurveTo(L - 10, y0 - 22, 80, y0 - 30, 40, y0 - 34);
  p.closePath();
  return { p, orlo, y0, V, L };
}

function gamba(lato, sotto, col, k, passo, alza = 0) {
  // lato -1 sinistra, 1 destra. Camminata vista di fronte: un ginocchio sale e la gamba si accorcia.
  const su = Math.max(0, Math.sin(passo + (lato > 0 ? Math.PI : 0))) * k + (lato > 0 ? alza : 0);
  const anca = [lato * 52, -420], piede = [lato * 62, -46 - su * 60], ginocchio = [lato * 60 + lato * su * 6, -230 - su * 40];
  const larg = sotto === 'tuta' ? 50 : sotto === 'jeans' ? 44 : 46;
  const p = new Path2D();
  p.moveTo(anca[0] - lato * 2 - larg - 6 * (lato < 0), anca[1]);
  p.bezierCurveTo(ginocchio[0] - larg - 2, ginocchio[1] - 60, ginocchio[0] - larg + 4, ginocchio[1] + 40, piede[0] - larg + 8, piede[1]);
  p.lineTo(piede[0] + larg - 8, piede[1]);
  p.bezierCurveTo(ginocchio[0] + larg - 4, ginocchio[1] + 40, ginocchio[0] + larg + 2, ginocchio[1] - 60, anca[0] + larg + 4, anca[1]);
  p.closePath();
  return { p, piede, ginocchio, su };
}

function scarpa(ctx, x, y, lato, tipo, col, def = {}, t = 0) {
  if (def.scalzo) return calzino(ctx, x, y, lato, def.colCalze || '#2b2f3a', def.dolore || 0, t);
  if (tipo === 'pattini') return pattino(ctx, x, y - 8, lato, '#3a3a52');
  if (tipo === 'elegante') return elegante(ctx, x, y, lato, col, def.nuove, t, def.dolore || 0);
  const p = new Path2D();
  // vista di 3/4 da davanti: punta che va un po' in fuori
  const dx = lato * 10;
  p.moveTo(x - 48 + dx, y - 6);
  p.bezierCurveTo(x - 52 + dx, y - 52, x - 30 + dx, y - 64, x + dx, y - 64);
  p.bezierCurveTo(x + 34 + dx, y - 64, x + 56 + dx, y - 44, x + 54 + dx, y - 6);
  p.quadraticCurveTo(x + dx, y + 8, x - 48 + dx, y - 6);
  p.closePath();
  riempi(ctx, p, col, { ombra: 7, luce: 6, linea: 5 });
  // suola
  const s = new Path2D();
  s.moveTo(x - 52 + dx, y - 14); s.quadraticCurveTo(x + dx, y + 2, x + 58 + dx, y - 14);
  s.lineTo(x + 58 + dx, y - 2); s.quadraticCurveTo(x + dx, y + 16, x - 52 + dx, y - 2); s.closePath();
  riempi(ctx, s, tipo === 'derby' ? '#3a2418' : '#f4f1ea', { ombra: 4, luce: 0, linea: 4 });
  if (tipo === 'sneaker') {      // lacci
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x - 16 + dx, y - 50 + i * 11); ctx.lineTo(x + 18 + dx, y - 50 + i * 11); ctx.stroke(); }
    ctx.restore();
  } else {                       // derby: riflesso lucido sulla punta
    ctx.save(); ctx.fillStyle = 'rgba(255,240,225,0.45)'; ctx.beginPath(); ctx.ellipse(x - 12 + dx, y - 46, 14, 7, -0.4, 0, 7); ctx.fill(); ctx.restore();
  }
}

// scarpa elegante vista di 3/4 da davanti: punta lunga e affusolata, nera lucida, suola sottile col tacco
function elegante(ctx, x, y, lato, col, nuove, t, dolore) {
  const dx = lato * 16, p = new Path2D();
  p.moveTo(x - 44 + dx, y - 6);
  p.bezierCurveTo(x - 50 + dx, y - 50, x - 26 + dx, y - 62, x + 2 + dx, y - 60);
  p.bezierCurveTo(x + 40 + dx, y - 58, x + 66 + dx + lato * 8, y - 34, x + 64 + dx + lato * 10, y - 8);
  p.quadraticCurveTo(x + 8 + dx, y + 8, x - 44 + dx, y - 6); p.closePath();
  riempi(ctx, p, col, { ombra: 7, luce: 5, linea: 5 });
  const s = new Path2D();
  s.moveTo(x - 48 + dx, y - 10); s.quadraticCurveTo(x + 6 + dx, y + 2, x + 68 + dx + lato * 10, y - 10);
  s.lineTo(x + 68 + dx + lato * 10, y - 2); s.quadraticCurveTo(x + 6 + dx, y + 12, x - 48 + dx, y - 2); s.closePath();
  riempi(ctx, s, '#15100e', { ombra: 3, luce: 0, linea: 3 });
  // bordo del collo (la scarpa è bassa, si vede la caviglia col calzino) e cucitura della punta
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 3; ctx.setLineDash([6, 6]);
  ctx.beginPath(); ctx.moveTo(x - 30 + dx, y - 40); ctx.quadraticCurveTo(x + 6 + dx, y - 30, x + 40 + dx, y - 38); ctx.stroke(); ctx.restore();
  // lucido: riflesso morbido sulla punta e lama sul bordo alto (pelle di vernice)
  ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(x + 10 + dx, y - 44, 18, 7, -0.25, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 30 + dx, y - 52); ctx.quadraticCurveTo(x - 10 + dx, y - 60, x + 10 + dx, y - 58); ctx.stroke(); ctx.restore();
  if (nuove) brilla(ctx, x + 26 + dx, y - 54, 1, t + lato);
  if (dolore) fitte(ctx, x, y - 40, dolore, t + lato);
}
// calzino (scalzo): piede morbido nel calzino scuro, un po' sporco sotto
function calzino(ctx, x, y, lato, col, dolore, t) {
  const dx = lato * 8, p = new Path2D();
  p.moveTo(x - 40 + dx, y - 4);
  p.bezierCurveTo(x - 46 + dx, y - 70, x - 30 + dx, y - 80, x + dx, y - 62);
  p.bezierCurveTo(x + 30 + dx, y - 58, x + 48 + dx, y - 34, x + 46 + dx, y - 6);
  p.quadraticCurveTo(x + dx, y + 6, x - 40 + dx, y - 4); p.closePath();
  riempi(ctx, p, col, { ombra: 7, luce: 6, linea: 5 });
  ctx.save(); ctx.clip(p); ctx.fillStyle = 'rgba(40,30,20,0.35)'; ctx.fillRect(x - 60, y - 14, 130, 30);
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x - 30 + dx, y - 64 + i * 8); ctx.lineTo(x + 20 + dx, y - 64 + i * 8); ctx.stroke(); }
  ctx.restore();
  if (dolore) fitte(ctx, x, y - 40, dolore, t + lato);
}
// stelline che brillano a turno (una cosa nuova di zecca)
export function brilla(ctx, x, y, s, t) {
  for (let i = 0; i < 3; i++) {
    const u = (t * 1.3 + i / 3) % 1, a = Math.sin(u * Math.PI), rr = (10 + 14 * a) * s;
    const px = x + [0, 26, -20][i] * s, py = y + [0, 20, 16][i] * s;
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#ffffff'; ctx.shadowColor = '#fff6c8'; ctx.shadowBlur = 16 * s; ctx.beginPath();
    for (let k = 0; k < 8; k++) { const ang = k * Math.PI / 4, q = k % 2 ? rr * 0.25 : rr; ctx[k ? 'lineTo' : 'moveTo'](px + Math.cos(ang) * q, py + Math.sin(ang) * q); }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
}
// fitte di dolore: lampi rossi a zigzag che pulsano attorno al piede
export function fitte(ctx, x, y, k, t, s = 1) {
  const a = Math.min(1, k) * (0.55 + 0.45 * Math.abs(Math.sin(t * 7)));
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#ff3b30'; ctx.lineWidth = 7 * s; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [ang, d] of [[-2.4, 70], [-1.57, 80], [-0.7, 70]]) {
    const cx = x + Math.cos(ang) * d * s, cy = y + Math.sin(ang) * d * s, ux = Math.cos(ang), uy = Math.sin(ang), vx = -uy, vy = ux, L = 26 * s;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + ux * L * 0.5 + vx * 9 * s, cy + uy * L * 0.5 + vy * 9 * s); ctx.lineTo(cx + ux * L * 0.6 - vx * 9 * s, cy + uy * L * 0.6 - vy * 9 * s); ctx.lineTo(cx + ux * L * 1.1, cy + uy * L * 1.1); ctx.stroke();
  }
  ctx.restore();
}

// scarpa elegante vista DI LATO (punta a destra), per l'oggetto di scena e per quelle tenute in mano.
// Origine: sotto il tacco; lunga 300 unità. col = colore della pelle, nuove = brilla, trasp = disegno a raggi X (solo contorno)
export function scarpaLato(ctx, x, y, s, { col = '#24202b', nuove = false, t = 0, rot = 0, trasp = false, gonfia = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const p = new Path2D();
  p.moveTo(6, -22); p.bezierCurveTo(-4, -60, -2, -104, 10, -122); p.lineTo(34, -128);
  p.quadraticCurveTo(84, -108, 138, -104 - gonfia * 6);
  p.bezierCurveTo(196, -98 - gonfia * 8, 258, -78, 294, -48); p.quadraticCurveTo(314, -30, 292, -20); p.lineTo(6, -22); p.closePath();
  const suola = new Path2D(); suola.moveTo(-2, -26); suola.lineTo(296, -24); suola.quadraticCurveTo(312, -22, 300, -12); suola.lineTo(-2, -12); suola.closePath();
  const tacco = new Path2D(); tacco.moveTo(-2, -14); tacco.lineTo(72, -14); tacco.lineTo(66, 0); tacco.lineTo(2, 0); tacco.closePath();
  if (trasp) {
    ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = col; ctx.fill(p); ctx.globalAlpha = 0.9; ctx.fill(suola); ctx.fill(tacco); ctx.restore();
    ctx.save(); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 7; ctx.setLineDash([16, 10]); ctx.stroke(p); ctx.setLineDash([]); ctx.lineWidth = 5; ctx.stroke(suola); ctx.stroke(tacco); ctx.restore();
    ctx.restore(); return;
  }
  riempi(ctx, tacco, '#15100e', { ombra: 3, luce: 2, linea: 4 });
  riempi(ctx, suola, '#1a1210', { ombra: 3, luce: 2, linea: 4 });
  riempi(ctx, p, col, { ombra: 10, luce: 8, linea: 6 });
  // interno scuro del collo, mascherina sulla punta, linguetta e lacci
  const den = new Path2D(); den.moveTo(14, -120); den.quadraticCurveTo(70, -112, 136, -104); den.quadraticCurveTo(70, -98, 18, -106); den.closePath();
  ctx.fillStyle = '#0c0a10'; ctx.fill(den);
  ctx.save(); ctx.clip(p); ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(214, -90); ctx.quadraticCurveTo(206, -50, 222, -22); ctx.stroke();   // cucitura della mascherina
  ctx.beginPath(); ctx.moveTo(48, -118); ctx.quadraticCurveTo(40, -70, 56, -22); ctx.stroke();       // cucitura del tallone
  ctx.restore();
  ctx.save(); ctx.strokeStyle = '#0c0a10'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const lx = 146 + i * 20, ly = -102 + i * 4; ctx.beginPath(); ctx.moveTo(lx - 8, ly - 6); ctx.lineTo(lx + 10, ly + 4); ctx.stroke(); }
  ctx.restore();
  // pelle lucida: lama lungo il dorso, riflesso tondo sulla punta, riflesso sul tallone
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(196, -92); ctx.bezierCurveTo(236, -84, 268, -66, 286, -48); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(254, -60, 24, 9, 0.5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(16, -80, 5, 22, 0.1, 0, 7); ctx.fill(); ctx.restore();
  if (nuove) brilla(ctx, 250, -84, 1.4, t);
  ctx.restore();
}

function braccio(ctx, lato, b, sopra, col, pelle, sp, sciupata, enorme = 0) {
  const sp0 = [lato * (SPALLA - 6 + 26 * enorme), Y_SPALLA + 20 + sp + 40 * enorme];
  const corte = (sopra === 'tshirt' || sopra === 'polo') && !enorme;
  const r1 = (sopra === 'felpa' ? 40 : sopra === 'maglione' ? 39 : sopra === 'giacca' ? 37 : 34) + 12 * enorme, r2 = (sopra === 'felpa' || sopra === 'maglione' ? 33 : 30) + 12 * enorme;
  // avambraccio prima (sta dietro il gomito della manica). Con la taglia enorme la manica va oltre la mano e la copre
  if (enorme) {   // la taglia enorme: spalle cadenti, le braccia escono più in fuori e più in basso
    const dx = lato * 52 * enorme, dy = 36 * enorme;
    b = { ...b, g: [b.g[0] + dx, b.g[1] + dy], m: [b.m[0] + dx * 0.8, b.m[1] + dy] };
  }
  const polso = lerpP(b.g, b.m, 0.82 + 0.55 * enorme);
  if (enorme >= 0.5) mano(ctx, b.m, lato, pelle, { ...b, dito: false, paletta: false });
  if (corte) {
    riempi(ctx, capsula(lerpP(sp0, b.g, 0.5), b.g, 26, 25), pelle, { ombra: 6, luce: 5, linea: 5 });
    riempi(ctx, capsula(b.g, polso, 25, 22), pelle, { ombra: 6, luce: 5, linea: 5 });
    riempi(ctx, capsula(sp0, lerpP(sp0, b.g, 0.55), r1, r1 - 4), col, { ombra: 8, luce: 6, linea: 5.5 });
  } else {
    riempi(ctx, capsula(b.g, polso, r2, r2 - 4), col, { ombra: 8, luce: 6, linea: 5.5 });
    riempi(ctx, capsula(sp0, b.g, r1, r2 + 1), col, { ombra: 8, luce: 6, linea: 5.5 });
    // polsino
    const pz = capsula(lerpP(b.g, b.m, 0.74), polso, r2 - 2, r2 - 3);
    const T = toni(col);
    ctx.save(); ctx.fillStyle = sopra === 'felpa' || sopra === 'maglione' ? T.ombra : col; ctx.fill(pz); ctx.strokeStyle = T.linea; ctx.lineWidth = 4.5; ctx.stroke(pz);
    if (sopra === 'maglione') { ctx.clip(pz); ctx.strokeStyle = T.linea; ctx.globalAlpha = 0.35; ctx.lineWidth = 3; for (let i = -40; i <= 40; i += 9) { ctx.beginPath(); ctx.moveTo(polso[0] + i, polso[1] - 60); ctx.lineTo(polso[0] + i, polso[1] + 30); ctx.stroke(); } }
    ctx.restore();
    if (sciupata) pallini(ctx, capsula(sp0, b.g, r1, r2), col, 7, lato * 3);
    if (enorme >= 0.5) {   // pieghe a fisarmonica della manica troppo lunga
      const T2 = toni(col); ctx.save(); ctx.strokeStyle = T2.linea; ctx.globalAlpha = 0.55; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (const f of [0.25, 0.45, 0.65]) { const c = lerpP(b.g, polso, f), an = Math.atan2(polso[1] - b.g[1], polso[0] - b.g[0]) + Math.PI / 2;
        ctx.beginPath(); ctx.moveTo(c[0] - Math.cos(an) * r2 * 0.8, c[1] - Math.sin(an) * r2 * 0.8); ctx.quadraticCurveTo(c[0] + 8, c[1] + 10, c[0] + Math.cos(an) * r2 * 0.8, c[1] + Math.sin(an) * r2 * 0.8); ctx.stroke(); }
      ctx.restore();
      return;
    }
  }
  mano(ctx, b.m, lato, pelle, b);
}

function mano(ctx, m, lato, pelle, b) {
  const r = 27;
  if (b.dito) {   // indice teso verso fuori
    const ang = Math.atan2(b.m[1] - b.g[1], b.m[0] - b.g[0]);
    const punta = [m[0] + Math.cos(ang) * 50, m[1] + Math.sin(ang) * 50];
    riempi(ctx, capsula(m, punta, 10, 9), pelle, { ombra: 3, luce: 3, linea: 4.5 });
  }
  if (b.paletta) {  // paletta del voto: il manico esce dal pugno
    ctx.save(); ctx.fillStyle = '#7a4b2a'; ctx.strokeStyle = '#2a160b'; ctx.lineWidth = 4;
    const p = capsula([m[0], m[1] + 10], [m[0], m[1] - 120], 9); ctx.fill(p); ctx.stroke(p); ctx.restore();
  }
  const p = new Path2D();
  if (b.aperta) {
    p.ellipse(m[0], m[1], r * 0.95, r * 1.12, 0, 0, Math.PI * 2);
    riempi(ctx, p, pelle, { ombra: 5, luce: 4, linea: 4.5 });
    const pol = capsula([m[0] - lato * 18, m[1] + 4], [m[0] - lato * 32, m[1] - 14], 9, 8);
    riempi(ctx, pol, pelle, { ombra: 3, luce: 3, linea: 4 });
  } else {
    p.arc(m[0], m[1], r, 0, Math.PI * 2);
    riempi(ctx, p, pelle, { ombra: 5, luce: 4, linea: 4.5 });
  }
}

function pallini(ctx, p, col, n, seme) {
  // pelucchi: puntini chiari/scuri dentro la forma (capo vecchio)
  const T = toni(col);
  ctx.save(); ctx.clip(p);
  for (let i = 0; i < 400; i++) {
    const h1 = Math.sin((i + seme) * 91.7) * 43758.5, h2 = Math.sin((i + seme) * 47.3) * 12543.1;
    const x = (h1 - Math.floor(h1)) * 600 - 300, y = (h2 - Math.floor(h2)) * 800 - 900;
    if (!ctx.isPointInPath(p, x, y)) continue;
    ctx.fillStyle = i % 3 ? T.luce : T.ombra;
    ctx.beginPath(); ctx.arc(x, y, 4 + (i % 3), 0, 7); ctx.fill();
    if (--n <= -40) break;
  }
  ctx.restore();
}

function pantaloni(ctx, def, k, passo, alza = 0, t = 0) {
  const col = def.colSotto || (def.sotto === 'jeans' ? '#35507f' : def.sotto === 'tuta' ? '#3b3d46' : '#c9b48c');
  const gs = gamba(-1, def.sotto, col, k, passo), gd = gamba(1, def.sotto, col, k, passo, alza);
  for (const g of [gs, gd]) {
    riempi(ctx, g.p, col, { ombra: 10, luce: 7, linea: 6 });
    if (def.pigiama) righePigiama(ctx, g.p);
    if (def.sotto === 'jeans') {    // cucitura laterale gialla
      ctx.save(); ctx.clip(g.p); ctx.setLineDash([10, 9]); ctx.strokeStyle = 'rgba(233,180,76,0.7)'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(g.piede[0] + (g.piede[0] > 0 ? 34 : -34), g.piede[1] - 4); ctx.lineTo(g.piede[0] + (g.piede[0] > 0 ? 40 : -40), -400); ctx.stroke(); ctx.restore();
    }
    if (def.sotto === 'tuta') {     // polsino in fondo
      const T = toni(col);
      ctx.save(); ctx.fillStyle = T.ombra; ctx.beginPath(); ctx.roundRect(g.piede[0] - 40, g.piede[1] - 34, 80, 30, 10); ctx.fill(); ctx.restore();
    }
    if (def.sotto === 'chino') {    // piega stirata
      ctx.save(); ctx.clip(g.p); ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(g.ginocchio[0] - 4, -380); ctx.lineTo(g.piede[0] - 2, g.piede[1]); ctx.stroke(); ctx.restore();
    }
  }
  // cavallo: un poligono che unisce le due gambe in alto
  const c = new Path2D(); c.moveTo(-100, -430); c.lineTo(100, -430); c.lineTo(96, -350); c.quadraticCurveTo(0, -300, -96, -350); c.closePath();
  riempi(ctx, c, col, { ombra: 8, luce: 6, linea: 0 });
  const T = toni(col);
  ctx.save(); ctx.strokeStyle = T.linea; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -360); ctx.lineTo(0, -318); ctx.stroke(); ctx.restore();
  for (const g of [gs, gd]) scarpa(ctx, g.piede[0], g.piede[1] + 46, Math.sign(g.piede[0]), def.scarpe || 'sneaker', def.colScarpe || (def.scarpe === 'derby' ? '#5a3320' : def.scarpe === 'elegante' ? '#24202b' : '#f2efe8'), def, t);
}

function maglia(ctx, def, sp) {
  const sopra = def.sopra || 'tshirt', sciup = !!def.sciupata, econ = sciup || !!def.economica;
  let col = def.colSopra || { maglione: '#2f5d4a', felpa: '#6f7480', tshirt: '#d8453b', camicia: '#f3f4f7', giacca: '#2c3550', polo: '#2f6f5e' }[sopra];
  if (econ) col = spento(col, 0.3);
  const B = busto(sopra, econ, sp, def.enorme || 0);
  if (sopra === 'giacca') {
    // sotto: camicia (o maglia) che si vede nella V
    const sc = def.sotto2 || '#f3f4f7';
    riempi(ctx, B.p, sc, { ombra: 8, luce: 6, linea: 6 });
    // due ante della giacca con revers
    for (const l of [-1, 1]) {
      const a = new Path2D();
      a.moveTo(l * 42, B.y0 - 30);
      a.bezierCurveTo(l * 90, B.y0 - 30, l * (B.L - 6), B.y0 - 20, l * B.L, B.y0 + 22);
      a.bezierCurveTo(l * (B.L + 6), B.y0 + 120, l * (B.V + 6), -520, l * (B.V + 2), B.orlo + 30);
      a.quadraticCurveTo(l * B.V, B.orlo + 6, l * (B.V - 16), B.orlo);
      a.lineTo(l * -6, B.orlo + 4);
      a.lineTo(l * -4, -470);
      a.lineTo(l * 30, B.y0 + 60);
      a.closePath();
      riempi(ctx, a, col, { ombra: 10, luce: 8, linea: 6 });
      // revers
      const r = new Path2D(); r.moveTo(l * 42, B.y0 - 30); r.lineTo(l * 86, B.y0 + 10); r.lineTo(l * 64, B.y0 + 40); r.lineTo(l * 30, B.y0 + 150); r.lineTo(l * 22, B.y0 + 60); r.closePath();
      riempi(ctx, r, col, { ombra: 5, luce: 9, linea: 5 });
    }
    if (def.cravatta) cravatta(ctx, B.y0, def.cravatta);
    // bottone e taschino
    ctx.save(); ctx.fillStyle = lineaDi(col); ctx.beginPath(); ctx.arc(8, -470, 8, 0, 7); ctx.fill();
    ctx.strokeStyle = lineaDi(col); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-96, -600); ctx.lineTo(-52, -604); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(-92, -602); ctx.lineTo(-82, -620); ctx.lineTo(-72, -603); ctx.fill(); ctx.restore();
    return { col, B };
  }
  riempi(ctx, B.p, col, { ombra: 11, luce: 8, linea: 6 });
  const T = toni(col);
  if (sciup) {
    pallini(ctx, B.p, col, 30, 7);
    // pieghe sformate
    ctx.save(); ctx.clip(B.p); ctx.strokeStyle = T.ombra; ctx.lineWidth = 5; ctx.lineCap = 'round';
    [[-60, -520, -20, -470, -70, -430], [50, -560, 80, -500, 40, -440], [-20, -620, 10, -590, -10, -560]].forEach(([a, b, c, d, e, f]) => {
      ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo(c, d, e, f); ctx.stroke(); });
    ctx.restore();
  }
  if (sopra === 'felpa') {
    // cappuccio dietro il collo, tasca a marsupio, lacci, costina in fondo
    const tasca = new Path2D(); tasca.moveTo(-70, -470); tasca.lineTo(70, -470); tasca.lineTo(92, -392); tasca.lineTo(-92, -392); tasca.closePath();
    ctx.save(); ctx.strokeStyle = T.linea; ctx.lineWidth = 5; ctx.stroke(tasca); ctx.restore();
    ctx.save(); ctx.fillStyle = T.ombra; ctx.beginPath(); ctx.roundRect(-B.V + 4, B.orlo - 26, B.V * 2 - 8, 26, 8); ctx.fill(); ctx.restore();
    ctx.save(); ctx.strokeStyle = sciup ? '#c9c2b6' : '#f2efe8'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (const l of [-1, 1]) { ctx.beginPath(); ctx.moveTo(l * 22, B.y0 - 6); ctx.quadraticCurveTo(l * (26 + (sciup ? 8 * l : 0)), B.y0 + 70, l * (18 + (sciup ? 10 : 0)), B.y0 + (sciup ? 120 : 96)); ctx.stroke(); }
    ctx.restore();
  }
  if (sopra === 'camicia' || sopra === 'polo') {
    // abbottonatura
    ctx.save(); ctx.strokeStyle = T.ombra; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-14, B.y0 - 10); ctx.lineTo(-14, B.orlo); ctx.moveTo(14, B.y0 - 10); ctx.lineTo(14, sopra === 'polo' ? B.y0 + 70 : B.orlo); ctx.stroke();
    ctx.fillStyle = lineaDi(col);
    for (let y = B.y0 + 40; y < (sopra === 'polo' ? B.y0 + 80 : B.orlo - 20); y += 62) { ctx.beginPath(); ctx.arc(0, y, 6.5, 0, 7); ctx.fill(); }
    // taschino
    if (sopra === 'camicia') { ctx.strokeStyle = T.ombra; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-92, -620, 50, 56, 6); ctx.stroke(); }
    ctx.restore();
  }
  if (sopra === 'maglione') maglione(ctx, def, B, col, T);
  if (def.buchi) buchi(ctx);
  if (def.mezzocuore) mezzocuore(ctx, def.mezzocuore);
  if (def.cravatta && sopra === 'camicia') cravatta(ctx, B.y0, def.cravatta);
  return { col, B };
}

// maglione di lana: costine a orlo e polsi, fascia di fiocchi di neve sulle spalle e, con motivo: 'renna',
// una testa di renna grande sul petto (il maglione di Natale "regalato dalla mamma")
function maglione(ctx, def, B, col, T) {
  ctx.save(); ctx.clip(B.p);
  // maglia: puntini a V molto leggeri
  ctx.strokeStyle = T.ombra; ctx.globalAlpha = 0.28; ctx.lineWidth = 2.5;
  for (let y = B.y0 + 20; y < B.orlo; y += 22) for (let x = -B.L; x < B.L; x += 22) {
    ctx.beginPath(); ctx.moveTo(x - 5, y - 4); ctx.lineTo(x, y + 3); ctx.lineTo(x + 5, y - 4); ctx.stroke(); }
  ctx.globalAlpha = 1;
  // costina dell'orlo
  ctx.fillStyle = T.ombra; ctx.fillRect(-B.L, B.orlo - 34, B.L * 2, 40);
  ctx.strokeStyle = T.linea; ctx.globalAlpha = 0.4; ctx.lineWidth = 3;
  for (let x = -B.L; x < B.L; x += 11) { ctx.beginPath(); ctx.moveTo(x, B.orlo - 34); ctx.lineTo(x, B.orlo + 6); ctx.stroke(); }
  ctx.globalAlpha = 1;
  const chiaro = def.colMotivo || '#f4ecdc', rosso = def.colMotivo2 || '#c8232c';
  // fascia alta: righe e fiocchi di neve a croce
  const fy = B.y0 + 70;
  ctx.fillStyle = rosso; ctx.fillRect(-B.L, fy - 30, B.L * 2, 12); ctx.fillRect(-B.L, fy + 34, B.L * 2, 12);
  ctx.strokeStyle = chiaro; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let x = -B.L + 20; x < B.L; x += 58) {
    ctx.beginPath(); ctx.moveTo(x - 13, fy + 8); ctx.lineTo(x + 13, fy + 8); ctx.moveTo(x, fy - 5); ctx.lineTo(x, fy + 21);
    ctx.moveTo(x - 9, fy - 1); ctx.lineTo(x + 9, fy + 17); ctx.moveTo(x + 9, fy - 1); ctx.lineTo(x - 9, fy + 17); ctx.stroke(); }
  // fascia bassa: dentini
  ctx.fillStyle = chiaro;
  for (let x = -B.L; x < B.L; x += 26) { ctx.beginPath(); ctx.moveTo(x, B.orlo - 40); ctx.lineTo(x + 13, B.orlo - 58); ctx.lineTo(x + 26, B.orlo - 40); ctx.fill(); }
  ctx.restore();
  if (def.motivo === 'renna') renna(ctx, 0, -500, 0.85, chiaro, rosso);
}
// testa di renna di fronte: muso a goccia, orecchie, corna ramificate, naso rosso lucido, occhi a bottone
export function renna(ctx, x, y, k, chiaro = '#f4ecdc', rosso = '#c8232c') {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  const marr = '#8a5a34';
  // corna
  ctx.strokeStyle = toni(chiaro).linea; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const l of [-1, 1]) {
    const c = new Path2D();
    c.moveTo(l * 22, -54); c.bezierCurveTo(l * 40, -100, l * 70, -120, l * 66, -168);
    c.moveTo(l * 44, -102); c.quadraticCurveTo(l * 80, -104, l * 96, -136);
    c.moveTo(l * 58, -136); c.quadraticCurveTo(l * 40, -150, l * 34, -176);
    ctx.lineWidth = 20; ctx.strokeStyle = toni(chiaro).linea; ctx.stroke(c);
    ctx.lineWidth = 12; ctx.strokeStyle = chiaro; ctx.stroke(c);
  }
  // orecchie
  for (const l of [-1, 1]) { const o = new Path2D(); o.ellipse(l * 66, -40, 34, 15, l * -0.5, 0, 7); riempi(ctx, o, marr, { ombra: 4, luce: 3, linea: 4 }); }
  // testa a goccia
  const h = new Path2D();
  h.moveTo(0, -70); h.bezierCurveTo(54, -70, 62, -20, 46, 30); h.bezierCurveTo(36, 66, 20, 84, 0, 84);
  h.bezierCurveTo(-20, 84, -36, 66, -46, 30); h.bezierCurveTo(-62, -20, -54, -70, 0, -70); h.closePath();
  riempi(ctx, h, marr, { ombra: 8, luce: 6, linea: 5 });
  // muso chiaro
  const m = new Path2D(); m.ellipse(0, 50, 32, 28, 0, 0, 7); riempi(ctx, m, '#d9b48a', { ombra: 4, luce: 3, linea: 4 });
  // occhi a bottone
  for (const l of [-1, 1]) { ctx.fillStyle = '#1d1020'; ctx.beginPath(); ctx.arc(l * 22, -14, 9, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(l * 22 - 3, -17, 3, 0, 7); ctx.fill(); }
  // naso rosso lucido
  const n = new Path2D(); n.arc(0, 44, 20, 0, 7); riempi(ctx, n, rosso, { ombra: 5, luce: 4, linea: 4 });
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.ellipse(-6, 37, 6, 4, -0.5, 0, 7); ctx.fill();
  ctx.restore();
}

function cravatta(ctx, y0, col) {
  const p = new Path2D(); p.moveTo(-16, y0 + 4); p.lineTo(16, y0 + 4); p.lineTo(10, y0 + 30); p.lineTo(-10, y0 + 30); p.closePath();
  riempi(ctx, p, col, { ombra: 3, luce: 3, linea: 4 });
  const q = new Path2D(); q.moveTo(-10, y0 + 30); q.lineTo(10, y0 + 30); q.lineTo(26, y0 + 250); q.lineTo(0, y0 + 285); q.lineTo(-26, y0 + 250); q.closePath();
  riempi(ctx, q, col, { ombra: 7, luce: 6, linea: 4.5 });
}

function colletto(ctx, def, col, y0) {
  const sopra = def.sopra || 'tshirt';
  const T = toni(col);
  if (sopra === 'camicia' || sopra === 'polo' || (sopra === 'giacca' && !def.sotto2Maglia)) {
    const c = sopra === 'giacca' ? (def.sotto2 || '#f3f4f7') : col;
    for (const l of [-1, 1]) {
      const p = new Path2D();
      p.moveTo(0, y0 + 14); p.lineTo(l * 44, y0 - 44); p.lineTo(l * 70, y0 - 30);
      p.lineTo(l * (def.sciupata ? 70 : 58), y0 + (def.sciupata ? 46 : 30)); p.closePath();
      riempi(ctx, p, c, { ombra: 4, luce: 5, linea: 4.5 });
    }
  } else if (sopra === 'maglione') {
    // girocollo a costina, spesso
    ctx.save(); ctx.strokeStyle = T.linea; ctx.lineWidth = 26; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-50, y0 - 26); ctx.quadraticCurveTo(0, y0 + 30, 50, y0 - 26); ctx.stroke();
    ctx.strokeStyle = T.ombra; ctx.lineWidth = 19; ctx.stroke(); ctx.restore();
  } else if (sopra === 'felpa') {
    // cappuccio piegato dietro il collo
    const p = new Path2D(); p.moveTo(-86, y0 - 6); p.bezierCurveTo(-90, y0 - 70, 90, y0 - 70, 86, y0 - 6); p.bezierCurveTo(50, y0 + 26, -50, y0 + 26, -86, y0 - 6); p.closePath();
    riempi(ctx, p, col, { ombra: 8, luce: 5, linea: 5 });
    const s = new Path2D(); s.ellipse(0, y0 - 14, 50, 20, 0, 0, 7); ctx.save(); ctx.fillStyle = T.linea; ctx.globalAlpha = 0.55; ctx.fill(s); ctx.restore();
  } else {
    // girocollo della t-shirt (sformato se sciupata)
    ctx.save(); ctx.strokeStyle = T.ombra; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-44, y0 - 22); ctx.quadraticCurveTo(0, y0 + (def.sciupata ? 52 : 28), 44, y0 - 22); ctx.stroke(); ctx.restore();
  }
}

// --- testa ---------------------------------------------------------------------------------------------
export const ESPR = {
  neutra:    { ciglia: [0, 0], bocca: 'linea', lid: 0, occhi: 1 },
  felice:    { ciglia: [-6, -6], bocca: 'sorriso', lid: 0.1, occhi: 1 },
  sorpresa:  { ciglia: [-22, -22], bocca: 'o', lid: -0.15, occhi: 1.18 },
  imbarazzo: { ciglia: [8, -14, 'triste'], bocca: 'storta', lid: 0.25, occhi: 0.95, rosso: 1, goccia: true },
  sicuro:    { ciglia: [4, -10], bocca: 'ghigno', lid: 0.38, occhi: 1 },
  deluso:    { ciglia: [6, 6, 'triste'], bocca: 'giu', lid: 0.42, occhi: 0.95 },
  schifata:  { ciglia: [10, -6], bocca: 'storta', lid: 0.45, occhi: 0.9, naso: true },
  seria:     { ciglia: [10, 10, 'giu'], bocca: 'linea', lid: 0.3, occhi: 0.95 },
  furiosa:   { ciglia: [16, 16, 'giu'], bocca: 'o', lid: 0, occhi: 1.12, rosso: 1, naso: true },
  sbava:     { ciglia: [-10, -10], bocca: 'o', lid: 0, occhi: 1.25, rosso: 1 },
  dubbio:    { ciglia: [10, -16], bocca: 'storta', lid: 0.3, occhi: 1 },
};
export const NOMI_ESPR = Object.keys(ESPR);

function capelliDietro(ctx, def, sp) {
  const cx = 0, cy = -850 + sp * 0.6, capCol = def.colCapelli || '#3b2618';
  // capelli dietro (lunghi, coda)
  if (def.capelli === 'lunghi') {
    const p = new Path2D(); p.moveTo(-138, cy - 40); p.bezierCurveTo(-170, cy + 120, -160, cy + 230, -120, cy + 250);
    p.lineTo(120, cy + 250); p.bezierCurveTo(160, cy + 230, 170, cy + 120, 138, cy - 40); p.closePath();
    riempi(ctx, p, capCol, { ombra: 10, luce: 6, linea: 6 });
  }
  if (def.capelli === 'coda') {
    const p = new Path2D(); p.ellipse(cx + 120, cy - 70, 46, 90, 0.5, 0, 7); riempi(ctx, p, capCol, { ombra: 8, luce: 6, linea: 6 });
  }
}

function testa(ctx, def, st, sp) {
  const pelle = def.colPelle || PELLI[def.pelle ?? 1];
  const E = ESPR[st.espr] || ESPR.neutra;
  const cx = 0, cy = -850 + sp * 0.6, R = 128;
  const capCol = def.colCapelli || '#3b2618';
  // collo
  riempi(ctx, capsula([0, cy + 90], [0, cy + 150], 40, 42), pelle, { ombra: 8, luce: 0, linea: 5 });
  ctx.save(); ctx.fillStyle = ombraDi(pelle); ctx.beginPath(); ctx.ellipse(0, cy + 108, 42, 16, 0, 0, 7); ctx.fill(); ctx.restore();
  // orecchie
  for (const l of [-1, 1]) { const o = new Path2D(); o.ellipse(cx + l * (R - 6), cy + 14, 26, 34, l * 0.2, 0, 7); riempi(ctx, o, pelle, { ombra: 5, luce: 3, linea: 5 }); }
  // viso: uovo con mascella morbida
  const f = new Path2D();
  f.moveTo(cx, cy - R);
  f.bezierCurveTo(cx + R * 0.78, cy - R, cx + R, cy - R * 0.5, cx + R, cy + 4);
  f.bezierCurveTo(cx + R, cy + R * 0.72, cx + R * 0.5, cy + R * 1.02, cx, cy + R * 1.02);
  f.bezierCurveTo(cx - R * 0.5, cy + R * 1.02, cx - R, cy + R * 0.72, cx - R, cy + 4);
  f.bezierCurveTo(cx - R, cy - R * 0.5, cx - R * 0.78, cy - R, cx, cy - R);
  f.closePath();
  riempi(ctx, f, pelle, { ombra: 8, luce: 9, linea: 6 });
  if (def.barba) {
    const b = new Path2D(); b.moveTo(cx - R + 4, cy + 10); b.bezierCurveTo(cx - R + 8, cy + R * 0.8, cx - 50, cy + R * 1.06, cx, cy + R * 1.06);
    b.bezierCurveTo(cx + 50, cy + R * 1.06, cx + R - 8, cy + R * 0.8, cx + R - 4, cy + 10); b.lineTo(cx + 80, cy + 50);
    b.quadraticCurveTo(cx, cy + 34, cx - 80, cy + 50); b.closePath();
    ctx.save(); ctx.globalAlpha = 0.85; riempi(ctx, b, def.barba === true ? capCol : def.barba, { ombra: 5, luce: 0, linea: 0 }); ctx.restore();
  }
  // guance
  ctx.save(); ctx.fillStyle = `rgba(235,110,110,${0.22 + (E.rosso || 0) * 0.35})`;
  for (const l of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + l * 72, cy + 46, 26 + (E.rosso ? 6 : 0), 16, 0, 0, 7); ctx.fill(); }
  ctx.restore();
  // occhi
  const g = st.sguardo || [0, 0];
  const blink = st.t != null && ((st.t * 0.37 + (def.seme || 0)) % 3.1) < 0.12;
  for (const l of [-1, 1]) {
    const ox = cx + l * 48, oy = cy - 2, rx = 21 * E.occhi, ry = 26 * E.occhi;
    const o = new Path2D(); o.ellipse(ox, oy, rx, ry, 0, 0, 7);
    ctx.save(); ctx.fillStyle = '#ffffff'; ctx.fill(o); ctx.clip(o);
    ctx.fillStyle = def.occhi || '#3a2515'; ctx.beginPath(); ctx.arc(ox + g[0] * 7, oy + 4 + g[1] * 6, 15 * E.occhi, 0, 7); ctx.fill();
    ctx.fillStyle = '#120a08'; ctx.beginPath(); ctx.arc(ox + g[0] * 7, oy + 4 + g[1] * 6, 8 * E.occhi, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ox + g[0] * 7 - 5, oy - 3 + g[1] * 6, 5, 0, 7); ctx.fill();
    // palpebra (anche il battito)
    const lid = blink ? 1.1 : Math.max(0, E.lid);
    if (lid > 0) { ctx.fillStyle = pelle; ctx.fillRect(ox - rx - 2, oy - ry - 2, rx * 2 + 4, (ry * 2 + 4) * lid); ctx.strokeStyle = lineaDi(pelle); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(ox - rx, oy - ry + (ry * 2) * lid); ctx.lineTo(ox + rx, oy - ry + (ry * 2) * lid); ctx.stroke(); }
    ctx.restore();
    ctx.save(); ctx.strokeStyle = '#1d1020'; ctx.lineWidth = 4.5; ctx.stroke(o); ctx.restore();
  }
  // sopracciglia
  for (const l of [-1, 1]) {
    const alza = l < 0 ? E.ciglia[0] : E.ciglia[1], forma = E.ciglia[2];
    const inX = cx + l * 24, fuX = cx + l * 74, y = cy - 52 + alza;
    const yIn = y + (forma === 'giu' ? 10 : forma === 'triste' ? -10 : 0), yFu = y + (forma === 'triste' ? 8 : forma === 'giu' ? -4 : -6);
    riempi(ctx, capsula([inX, yIn], [fuX, yFu], 9, 7), capCol, { ombra: 0, luce: 0, linea: 0 });
  }
  if (def.occhiali) {
    ctx.save(); ctx.strokeStyle = def.occhiali === true ? '#1f1a1a' : def.occhiali; ctx.lineWidth = 7;
    for (const l of [-1, 1]) { ctx.beginPath(); ctx.roundRect(cx + l * 48 - 36, cy - 30, 72, 58, 18); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(cx - 12, cy - 6); ctx.quadraticCurveTo(cx, cy - 14, cx + 12, cy - 6); ctx.stroke(); ctx.restore();
  }
  // naso
  ctx.save(); ctx.strokeStyle = ombraDi(pelle); ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx + 4, cy + 12); ctx.quadraticCurveTo(cx + 18, cy + 40, cx - 2, cy + 46); ctx.stroke();
  if (E.naso) { ctx.beginPath(); ctx.moveTo(cx - 20, cy + 28); ctx.lineTo(cx - 10, cy + 34); ctx.moveTo(cx + 22, cy + 28); ctx.lineTo(cx + 12, cy + 34); ctx.stroke(); }
  ctx.restore();
  // bocca
  bocca(ctx, cx, cy + 78, E.bocca, pelle);
  if (E.goccia) {    // goccia di sudore
    const p = new Path2D(); const x = cx + R - 10, y = cy - 70;
    p.moveTo(x, y - 30); p.bezierCurveTo(x + 16, y - 6, x + 20, y + 12, x, y + 14); p.bezierCurveTo(x - 20, y + 12, x - 16, y - 6, x, y - 30); p.closePath();
    riempi(ctx, p, '#8fd3ff', { ombra: 4, luce: 4, linea: 4 });
  }
  // capelli davanti
  capelliDavanti(ctx, def.capelli || 'corto', capCol, cx, cy, R);
}

export function bocca(ctx, x, y, tipo, pelle) {
  const L = '#3a1418';
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = L; ctx.lineWidth = 7;
  if (tipo === 'sorriso' || tipo === 'o') {
    const p = new Path2D();
    if (tipo === 'o') p.ellipse(x, y + 4, 18, 24, 0, 0, 7);
    else { p.moveTo(x - 40, y - 8); p.quadraticCurveTo(x, y - 2, x + 40, y - 8); p.quadraticCurveTo(x, y + 52, x - 40, y - 8); p.closePath(); }
    ctx.fillStyle = '#5a1a22'; ctx.fill(p); ctx.save(); ctx.clip(p);
    ctx.fillStyle = '#ffffff'; if (tipo === 'sorriso') ctx.fillRect(x - 40, y - 12, 80, 13);
    ctx.fillStyle = '#e46a6f'; ctx.beginPath(); ctx.ellipse(x, y + (tipo === 'o' ? 26 : 30), 22, 12, 0, 0, 7); ctx.fill(); ctx.restore();
    ctx.stroke(p);
  } else {
    ctx.beginPath();
    if (tipo === 'linea') { ctx.moveTo(x - 24, y); ctx.quadraticCurveTo(x, y + 6, x + 24, y); }
    if (tipo === 'giu') { ctx.moveTo(x - 28, y + 10); ctx.quadraticCurveTo(x, y - 10, x + 28, y + 10); }
    if (tipo === 'storta') { ctx.moveTo(x - 28, y + 6); ctx.bezierCurveTo(x - 10, y - 4, x + 6, y + 10, x + 28, y - 4); }
    if (tipo === 'ghigno') { ctx.moveTo(x - 26, y + 2); ctx.quadraticCurveTo(x + 6, y + 14, x + 30, y - 10); }
    ctx.stroke();
  }
  ctx.restore();
}

function capelliDavanti(ctx, tipo, col, cx, cy, R) {
  if (tipo === 'calvo') return;
  const p = new Path2D();
  if (tipo === 'lunghi' || tipo === 'coda') {
    // calotta con riga di lato e ciocca che scende sulla fronte
    p.moveTo(cx - R - 8, cy + 20);
    p.bezierCurveTo(cx - R - 14, cy - R * 0.9, cx - R * 0.5, cy - R * 1.22, cx + 10, cy - R * 1.16);
    p.bezierCurveTo(cx + R * 0.8, cy - R * 1.12, cx + R + 14, cy - R * 0.6, cx + R + 8, cy + 20);
    p.bezierCurveTo(cx + R - 6, cy - 30, cx + R * 0.6, cy - 70, cx + 30, cy - 80);
    p.bezierCurveTo(cx - 10, cy - 60, cx - 60, cy - 50, cx - R + 14, cy - 20);
    p.closePath();
  } else if (tipo === 'ciuffo') {
    p.moveTo(cx - R - 4, cy - 4);
    p.bezierCurveTo(cx - R - 10, cy - R * 0.9, cx - R * 0.4, cy - R * 1.3, cx + 20, cy - R * 1.34);
    p.bezierCurveTo(cx + R * 0.9, cy - R * 1.4, cx + R + 26, cy - R * 0.9, cx + R + 4, cy - 10);
    p.bezierCurveTo(cx + R - 4, cy - 60, cx + 70, cy - 86, cx + 20, cy - 92);
    p.bezierCurveTo(cx - 30, cy - 98, cx - 80, cy - 70, cx - R + 10, cy - 30);
    p.closePath();
  } else {   // corto
    p.moveTo(cx - R - 2, cy - 4);
    p.bezierCurveTo(cx - R - 6, cy - R * 0.95, cx - R * 0.5, cy - R * 1.18, cx, cy - R * 1.16);
    p.bezierCurveTo(cx + R * 0.6, cy - R * 1.18, cx + R + 8, cy - R * 0.9, cx + R + 2, cy - 6);
    p.bezierCurveTo(cx + R - 8, cy - 50, cx + 60, cy - 80, cx, cy - 82);
    p.bezierCurveTo(cx - 60, cy - 80, cx - R + 8, cy - 54, cx - R - 2, cy - 4);
    p.closePath();
  }
  riempi(ctx, p, col, { ombra: 10, luce: 10, linea: 6 });
  // riflesso a lama sui capelli
  ctx.save(); ctx.strokeStyle = 'rgba(255,240,220,0.35)'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(cx - 10, cy - 10, R + 4, Math.PI * 1.18, Math.PI * 1.42); ctx.stroke(); ctx.restore();
}

// cappotto lungo sopra i vestiti (def.cappotto = colore, def.aperto = si vede cosa c'è sotto), sciarpa, righe del pigiama
function cappottoDietro(ctx, col, sp) {
  const p = new Path2D(); p.moveTo(-120, Y_SPALLA + sp); p.lineTo(120, Y_SPALLA + sp); p.lineTo(158, -150); p.lineTo(-158, -150); p.closePath();
  riempi(ctx, p, ombraDi(col), { ombra: 6, luce: 0, linea: 6 });
}
function cappotto(ctx, def, sp) {
  const col = def.cappotto, y0 = Y_SPALLA + sp, ap = def.aperto ? 1 : 0;
  for (const l of [1, -1]) {
    const in0 = l * 44, inV = ap ? l * 62 : l * 30, inB = ap ? l * 84 : l * -8, p = new Path2D();
    p.moveTo(in0, y0 - 34); p.bezierCurveTo(l * 90, y0 - 32, l * 136, y0 - 22, l * 142, y0 + 22);
    p.bezierCurveTo(l * 148, y0 + 120, l * 128, -500, l * 132, -400); p.quadraticCurveTo(l * 150, -280, l * 166, -140);
    p.quadraticCurveTo(l * 90, -126, inB, -132); p.lineTo(ap ? l * 70 : l * -6, -470); p.lineTo(inV, y0 + 60); p.closePath();
    riempi(ctx, p, col, { ombra: 13, luce: 10, linea: 6 });
    const r = new Path2D(); r.moveTo(l * 42, y0 - 36); r.lineTo(l * 104, y0 + 6); r.lineTo(l * 84, y0 + 44); r.lineTo(l * 108, y0 + 58); r.lineTo(ap ? l * 72 : l * 4, -480); r.lineTo(inV, y0 + 60); r.closePath();
    riempi(ctx, r, col, { ombra: 6, luce: 10, linea: 5 });
    ctx.save(); ctx.strokeStyle = lineaDi(col); ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(l * 92, -392); ctx.lineTo(l * 126, -350); ctx.stroke(); ctx.restore();
  }
  if (!ap) for (const y of [-450, -370]) for (const x of [-34, 24]) { const b = new Path2D(); b.arc(x, y, 11, 0, 7); riempi(ctx, b, '#2a1a1e', { ombra: 3, luce: 3, linea: 3 }); }
}
function sciarpa(ctx, col, sp, t) {
  const y0 = Y_SPALLA + sp, w = Math.sin(t * 1.8) * 6, c = new Path2D();
  c.moveTo(22, y0); c.lineTo(84, y0 - 4); c.quadraticCurveTo(96 + w, y0 + 110, 88 + w, y0 + 236); c.lineTo(28 + w, y0 + 240); c.quadraticCurveTo(36, y0 + 110, 22, y0); c.closePath();
  riempi(ctx, c, col, { ombra: 9, luce: 7, linea: 5.5 });
  ctx.save(); ctx.clip(c); ctx.fillStyle = 'rgba(255,240,210,0.75)'; for (const y of [150, 176]) ctx.fillRect(0, y0 + y, 130, 11); ctx.restore();
  ctx.save(); ctx.strokeStyle = lineaDi(col); ctx.lineWidth = 5; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(34 + i * 12 + w, y0 + 238); ctx.lineTo(34 + i * 12 + w * 1.5, y0 + 262); ctx.stroke(); } ctx.restore();
  const g = new Path2D(); g.moveTo(-98, y0 - 40); g.quadraticCurveTo(0, y0 + 10, 98, y0 - 40); g.quadraticCurveTo(112, y0 + 6, 88, y0 + 26); g.quadraticCurveTo(0, y0 + 72, -88, y0 + 26); g.quadraticCurveTo(-112, y0 + 6, -98, y0 - 40); g.closePath();
  riempi(ctx, g, col, { ombra: 10, luce: 8, linea: 6 });
  ctx.save(); ctx.strokeStyle = ombraDi(col); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-82, y0 - 6); ctx.quadraticCurveTo(0, y0 + 40, 82, y0 - 6); ctx.stroke(); ctx.restore();
}
function righePigiama(ctx, p, passo = 30) {   // righe larghe e orsetti-pallino: si capisce che è un pigiama
  ctx.save(); ctx.clip(p); ctx.fillStyle = 'rgba(255,255,255,0.75)'; for (let x = -210; x < 210; x += passo) ctx.fillRect(x, -760, 10, 740); ctx.restore();
}

// --- la persona intera ------------------------------------------------------------------------------
export function persona(ctx, x, y, s, def = {}, st = {}) {
  if (def.corpo === 'lei') return lei(ctx, x, y, s, def, st);   // la protagonista fissa (lei.js)
  const t = st.t || 0, posa = st.posa || 'fermo';
  const camm = posa === 'cammina' ? 1 : 0, passo = st.passo ?? t * 7;
  const balla = posa === 'balla' && !st.posa2;
  const bob = camm ? -Math.abs(Math.sin(passo)) * 16 : balla ? -Math.abs(Math.sin(t * 6.5 + (def.seme || 0))) * 30 : Math.sin(t * 1.6 + (def.seme || 0)) * 3;   // respiro
  let B = braccia(posa, st.k ?? 1, st.posa2);
  if (balla) {   // braccia a tempo, alternate
    const w = Math.sin(t * 6.5 + (def.seme || 0));
    B = { ...B, s: { ...B.s, g: [B.s.g[0] - 20 * w, B.s.g[1] + 30 * w], m: [B.s.m[0] - 40 * w, B.s.m[1] + 60 * w] },
      d: { ...B.d, g: [B.d.g[0] - 20 * w, B.d.g[1] - 30 * w], m: [B.d.m[0] - 40 * w, B.d.m[1] - 60 * w] } };
  }
  const sp = (B.spalle || 0);
  const pelle = def.colPelle || PELLI[def.pelle ?? 1];
  ctx.save();
  ctx.translate(x, y); ctx.scale(s * (st.verso || 1), s);
  // ombra a terra
  ctx.save(); ctx.fillStyle = 'rgba(15,5,20,0.22)'; ctx.filter = `blur(${Math.max(1, 10 * s)}px)`;
  ctx.beginPath(); ctx.ellipse(0, -4, 170, 26, 0, 0, 7); ctx.fill(); ctx.restore();
  ctx.translate(0, bob);
  if (def.trema) ctx.translate(Math.sin(t * 73) * 7 * def.trema, Math.cos(t * 59) * 3 * def.trema);   // brividi
  const zop = posa === 'zoppica' && !st.posa2;
  if (zop) ctx.rotate(0.05 * Math.sin(t * 4.5) - 0.03);   // dondola per non poggiare il piede che fa male
  const sopra = def.sopra || 'tshirt';
  let col = def.colSopra || { maglione: '#2f5d4a', felpa: '#6f7480', tshirt: '#d8453b', camicia: '#f3f4f7', giacca: '#2c3550', polo: '#2f6f5e' }[sopra];
  if (def.sciupata || def.economica) col = spento(col, 0.3);
  const manica = def.cappotto ? 'giacca' : sopra, colM = def.cappotto || col;
  // braccia dietro al busto (pose normali: le braccia stanno ai lati, disegnate prima del busto se non "davanti")
  const dietro = (lato) => !(B.davanti || (lato > 0 && B.davantiD));
  if (def.cappotto) cappottoDietro(ctx, def.cappotto, sp);
  pantaloni(ctx, def, camm, passo, zop ? 0.55 + 0.2 * Math.sin(t * 4.5) : 0, t);
  if (B.d.paletta) paletta(ctx, B.d.m, st.voto, st.k ?? 1);
  for (const l of [-1, 1]) if (dietro(l)) { braccio(ctx, l, l < 0 ? B.s : B.d, manica, colM, pelle, sp, def.sciupata, def.enorme || 0); if (def.piumino) manicaLunga(ctx, l, l < 0 ? B.s : B.d, def.piumino, sp); }
  capelliDietro(ctx, def, sp);
  const M = maglia(ctx, def, sp);
  if (def.pigiama) righePigiama(ctx, M.B.p);
  if (def.tutalavoro) { bandeGambe(ctx); tutaLavoro(ctx, M.B, M.col, t); }
  if (def.tasche) tascheLavoro(ctx, M.col);
  if (def.strappi) strappiGambe(ctx, pelle);
  if (def.macchiefinte) unto(ctx, M.B, 1);
  if (def.unto) unto(ctx, M.B, def.unto);
  if (def.sudato) macchieSudore(ctx, M.B, def.sudato);
  colletto(ctx, def, M.col, M.B.y0);
  if (def.cappotto) cappotto(ctx, def, sp);
  if (def.piumino) piuminoLungo(ctx, def.piumino, Y_SPALLA + sp);
  testa(ctx, def, st, sp);
  if (def.unto) { ctx.save(); ctx.translate(0, sp * 0.6); untoViso(ctx); ctx.restore(); }
  if (def.papillon) papillon(ctx, M.B.y0, def.papillon);
  if (def.sciarpa) sciarpa(ctx, def.sciarpa, sp, t);
  if (def.sudato) gocce(ctx, t, def.sudato);
  if (def.fiato) fiato(ctx, t);
  for (const l of [-1, 1]) if (!dietro(l)) { braccio(ctx, l, l < 0 ? B.s : B.d, manica, colM, pelle, sp, def.sciupata, def.enorme || 0); if (def.piumino) manicaLunga(ctx, l, l < 0 ? B.s : B.d, def.piumino, sp); }
  if (def.inMano === 'consegna') consegna(ctx, B.d.m, t);
  if (def.inMano === 'latte') latte(ctx, B.d.m, t);
  if (def.inMano === 'sacchetto') sacchetto(ctx, B.d.m, t);
  if (def.inMano === 'telefono') telefonoCheFilma(ctx, B.d.m, t);
  if (def.inMano === 'scarpe') {   // le due scarpe appese per il tallone alla mano destra, che dondolano
    const m = B.d.m, sw = Math.sin(t * 3.2) * 0.12;
    scarpaLato(ctx, m[0] - 26, m[1] + 6, 0.85, { col: def.colScarpe || '#24202b', rot: 0.35 + sw, t });
    scarpaLato(ctx, m[0] + 10, m[1] + 2, 0.85, { col: def.colScarpe || '#24202b', rot: 0.6 + sw * 0.8, t });
  }
  ctx.restore();
}

// sudore: macchie scure dentro la maglia (petto, ascelle, sotto il collo) — la maglia bagnata si vede
function macchieSudore(ctx, B, k) {
  ctx.save(); ctx.clip(B.p); ctx.fillStyle = `rgba(10,18,45,${0.3 * Math.min(1, k)})`;
  for (const [x, y, rx, ry] of [[0, -640, 70, 90], [-110, -600, 40, 70], [110, -600, 40, 70], [0, -470, 95, 50]]) {
    ctx.beginPath(); ctx.ellipse(x, y, rx * (0.6 + 0.4 * k), ry * (0.6 + 0.4 * k), 0, 0, 7); ctx.fill(); }
  ctx.restore();
}
function gocce(ctx, t, k) {   // gocce di sudore che scendono dalla fronte
  ctx.save();
  for (const [x, f] of [[-92, 0], [88, 0.45], [-60, 0.8]]) {
    const u = (t * 0.9 + f) % 1, y = -930 + u * 120;
    ctx.globalAlpha = Math.min(1, k) * (1 - u * 0.6);
    const p = new Path2D(); p.moveTo(x, y - 26); p.bezierCurveTo(x + 14, y - 4, x + 14, y + 12, x, y + 12); p.bezierCurveTo(x - 14, y + 12, x - 14, y - 4, x, y - 26);
    riempi(ctx, p, '#9fd8ff', { ombra: 3, luce: 3, linea: 3 });
  }
  ctx.restore();
}
export function fiato(ctx, t) {      // nuvolette di vapore dalla bocca: fa un freddo cane
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const u = (t * 0.7 + i / 3) % 1;
    ctx.globalAlpha = 0.85 * Math.sin(u * Math.PI);
    ctx.fillStyle = '#eef6ff';
    const x = 70 + u * 170, y = -790 - u * 70, r0 = 18 + u * 46;
    ctx.beginPath(); for (const [dx, dy, k] of [[0, 0, 1], [0.8, -0.3, 0.7], [-0.6, -0.4, 0.6]]) { ctx.moveTo(x + r0 * (dx + k), y + r0 * dy); ctx.arc(x + r0 * dx, y + r0 * dy, r0 * k, 0, 7); } ctx.fill();
  }
  ctx.restore();
}

// paletta del voto della giuria (come nei talent): cerchio con il numero
function paletta(ctx, m, voto, k) {
  const c = [m[0], m[1] - 170], r = 84;
  const p = new Path2D(); p.arc(c[0], c[1], r, 0, 7);
  riempi(ctx, p, '#fff6e0', { ombra: 8, luce: 6, linea: 6 });
  ctx.save(); ctx.strokeStyle = '#e0453a'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(c[0], c[1], r - 14, 0, 7); ctx.stroke();
  ctx.fillStyle = '#2a1416'; ctx.font = `900 ${r * 1.25}px Lato, "DejaVu Sans", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(voto ?? '?'), c[0], c[1] + 6); ctx.restore();
}

// punti utili alla camera (unità della persona): testa, busto, figura intera
export const PUNTI = { testa: [0, -860], viso: [0, -850], busto: [0, -640], vita: [0, -460], piedi: [0, -40], alto: -1010, basso: 10 };

// --- formato pausa (Antonio, 2026-12-21: "aggiungi il format che ti ho mandato") -------------------------------
// Giacca vuota appesa alla gruccia, disegnata nelle STESSE coordinate del corpo di persona(x, y, s): se la si
// disegna con lo stesso x, y, s di un personaggio, cade esattamente sul suo busto (è il "fotogramma giusto").
export function giaccaAppesa(ctx, x, y, s, { col = '#2c3550', fodera = '#3a1d2e', rot = 0, perno = null } = {}) {
  ctx.save();
  if (perno) { ctx.translate(perno[0], perno[1]); ctx.rotate(rot); ctx.translate(-perno[0], -perno[1]); }
  ctx.translate(x, y); ctx.scale(s, s);
  // gruccia di legno: gancio, traversa curva
  const g = new Path2D();
  g.moveTo(-150, -676); g.quadraticCurveTo(0, -760, 150, -676); g.lineTo(150, -660); g.quadraticCurveTo(0, -740, -150, -660); g.closePath();
  riempi(ctx, g, '#b07a45', { ombra: 4, luce: 4, linea: 5 });
  ctx.save(); ctx.strokeStyle = '#8f96a3'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -718); ctx.lineTo(0, -770); ctx.arc(-22, -770, 22, 0, -Math.PI, true); ctx.stroke(); ctx.restore();
  // maniche che pendono dritte, poi il corpo con le ante e i revers
  for (const l of [-1, 1]) {
    const a = [l * 112, -668], b = [l * 150, -520], c = [l * 156, -380];
    riempi(ctx, capsula(b, c, 31, 28), col, { ombra: 8, luce: 6, linea: 5.5 });
    riempi(ctx, capsula(a, b, 37, 31), col, { ombra: 8, luce: 6, linea: 5.5 });
    riempi(ctx, capsula(lerpP(b, c, 0.78), c, 27, 26), ombraDi(col), { ombra: 3, luce: 3, linea: 4.5 });
  }
  maglia(ctx, { sopra: 'giacca', colSopra: col, sotto2: fodera }, 0);
  ctx.restore();
}

// la sagoma tratteggiata della giacca sul corpo: il "buco" dove deve entrare (pulsa piano)
export function sagomaGiacca(ctx, x, y, s, t, col = '#ffc94a') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const B = busto('giacca', false, 0);
  const p = new Path2D(B.p);
  for (const l of [-1, 1]) { p.addPath(capsula([l * 112, -668], [l * 150, -520], 37, 31)); p.addPath(capsula([l * 150, -520], [l * 156, -380], 31, 28)); }
  ctx.shadowColor = col; ctx.shadowBlur = 26 + 10 * Math.sin(t * 9);
  ctx.strokeStyle = col; ctx.lineWidth = 11; ctx.setLineDash([4, 22]); ctx.lineCap = 'round'; ctx.lineDashOffset = -t * 60;
  ctx.stroke(p);
  ctx.restore();
}
