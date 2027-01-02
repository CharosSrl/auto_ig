// PRESET storia2d — LA PROTAGONISTA FISSA dei reel (Antonio, 2026-12-21: "dal prossimo video sarà lei la
// protagonista… anche l'occhio vuole la sua parte"). Bella per lo stile, non per il corpo: niente dettagli sessuali
// (il pubblico va dai 13 ai 25 anni). Bruna, capelli lunghi mossi, look street-chic.
// Proporzioni da figurino (testa più piccola, gambe lunghe), viso con occhi a mandorla, ciglia ed eyeliner, labbra
// piene col rossetto, orecchini a cerchio. Skill illustrazione-2d: luce dall'alto a sinistra, ombra netta, contorno
// del colore scurito.
//
//   lei(ctx, x, y, s, def, st) — stessa firma di persona(); persona() la chiama da sola con def.corpo === 'lei'.
//   def = { corpo: 'lei', pelle, colCapelli, occhi, labbra,
//           sopra: 'crop' (canotta corta) | 'abito' (abito lungo da sera con le paillettes) | 'maglia' (maglia aderente
//                  a maniche lunghe), colSopra,
//           (oppure sopra: 'pigiama' + sotto: 'pigiama': casacca coi bottoni e pantaloni morbidi a stelline; scarpe
//           'ciabatte' di pelo col musetto da coniglio; chignon: true = capelli raccolti alla buona sopra la testa)
//           (oppure sopra: 'pois': vestito midi a pois con la gonna ampia; cintura: colore = cinta alta in vita)
//           taglio: 'caschetto' (capelli corti e gonfi, la suocera), occhiali, perle: true; di_spalle: true = vista da dietro
//           giacca: colore (blazer oversize aperto sopra) | null,
//           sotto: 'jeans' (vita alta, gamba larga) | 'gonna' (midi a pieghe), colSotto,
//           pelliccia: colore (pelliccia finta enorme), scarpe: 'sneaker' | 'tacchi' | 'infradito' | 'calzini' (a righe, colCalze), lungo (abito senza tacchi: la stoffa avanza), macchiata, colScarpe, borsa: colore | null (a tracolla), orecchini: true }
//           marche: true (corone e LUX su maglia e jeans, catena, una borsa per mano: ricchi.js)
//   st  = come persona(): { posa, espr, t, passo, sguardo, verso, posa2, k }
import { cappottoLei } from './sudnord.js';
import { trama, troppeBorse } from './ricchi.js';
import { ferro, consegna } from './mamme.js';
import { mezzocuore } from './single.js';
import { manate } from './tecnico.js';
import { riempi, capsula, braccia, ESPR, PELLI, lineaDi, ombraDi, fiato } from './persona.js';
import { toni } from '../stile2d.js';
import { vassoio } from './ufficio.js';
import { pellicciaLei, manicaPelo, infradito } from './pelliccia.js';
import { pattino, piumino, manicaPiumino, sciarpa, berretto, goccia } from './ghiaccio.js';

const lerp = (a, b, k) => a + (b - a) * k;
const lerpP = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const SP = 98, YS = -716;                 // spalle (più strette e più alte: gambe lunghe)
const CY = -872, R = 104;                 // testa
const VITA = -548, ANCA = -440;

// le pose di persona() sono pensate per spalle a ±118, -688: si riportano sulle sue
const adatta = (p) => [p[0] * 0.84, p[1] * 1.0 - 30];

export function lei(ctx, x, y, s, def = {}, st = {}) {
  const t = st.t || 0, posa = st.posa || 'fermo';
  const camm = posa === 'cammina' ? 1 : 0, passo = st.passo ?? t * 7;
  const bob = camm ? -Math.abs(Math.sin(passo)) * 14 : Math.sin(t * 1.6 + (def.seme || 0)) * 3;
  const B0 = braccia(posa, st.k ?? 1, st.posa2);
  const B = { ...B0, s: { ...B0.s, g: adatta(B0.s.g), m: adatta(B0.s.m) }, d: { ...B0.d, g: adatta(B0.d.g), m: adatta(B0.d.m) } };
  if (def.inMano === 'ferro') { const w = Math.sin(t * 3.2) * 34; B.d = { g: [150, -560], m: [72 + w, -512] }; B.s = { g: [-140, -560], m: [-120, -470] }; B.davanti = true; }
  const sp = B.spalle || 0;
  const pelle = def.colPelle || PELLI[def.pelle ?? 1];
  const sopra = def.sopra || 'crop';
  ctx.save();
  ctx.translate(x, y); ctx.scale(s * (st.verso || 1), s);
  ctx.save(); ctx.fillStyle = 'rgba(15,5,20,0.22)'; ctx.filter = `blur(${Math.max(1, 10 * s)}px)`;
  ctx.beginPath(); ctx.ellipse(0, -4, 150, 22, 0, 0, 7); ctx.fill(); ctx.restore();
  ctx.translate(0, bob);
  if (def.trema) ctx.translate(Math.sin(t * 73) * 7 * def.trema, Math.cos(t * 59) * 3 * def.trema);
  // l'anca va un po' di lato da ferma (posa da modella, contrapposto leggero)
  const anca = camm ? 0 : (posa === 'fermo' || posa === 'fianchi' || posa === 'mostra' ? 10 : 0);

  if (def.di_spalle) { /* i capelli si disegnano alla fine, sopra la schiena */ }
  else if (def.taglio === 'caschetto') caschetto(ctx, def, sp);
  else if (def.chignon) chignon(ctx, def, sp, t); else capelliDietro(ctx, def, sp, t);
  const dietro = (l) => !(B.davanti || (l > 0 && B.davantiD));
  // gambe (o gonna dell'abito)
  if (sopra === 'abito') gonnaLunga(ctx, def, t, camm, passo);
  else if (sopra === 'pois') gonnaPois(ctx, def, t, camm, passo, anca, pelle);
  else gambe(ctx, def, camm, passo, anca, t);
  for (const l of [-1, 1]) if (dietro(l)) braccio(ctx, l, l < 0 ? B.s : B.d, def, pelle, sp);
  busto(ctx, def, pelle, sp, anca, t);
  if (def.manate) { ctx.save(); ctx.translate(0, sp); manate(ctx); ctx.restore(); }
  if (def.cintura) cintura(ctx, def, anca);
  if (def.pelliccia) pellicciaLei(ctx, def.pelliccia, YS + sp, t); else if (def.piumino) piumino(ctx, def.piumino, YS + sp); else if (def.cappotto) cappottoLei(ctx, def.cappotto, YS + sp); else if (def.giacca) giacca(ctx, def, sp);
  if (def.borsa) borsa(ctx, def, sp);
  if (def.di_spalle) nuca(ctx, def, sp, t); else testa(ctx, def, st, pelle, sp, t);
  if (def.sciarpa) sciarpa(ctx, def.sciarpa, YS + sp, t);
  if (def.berretto) berretto(ctx, def.berretto, CY + sp * 0.6, R);
  if (def.bagnata) goccia(ctx, t, [[-120, -250, 0], [-40, -240, 0.4], [60, -240, 0.7], [128, -255, 0.2], [-150, -400, 0.55]]);
  if (def.fiato) fiato(ctx, t);
  for (const l of [-1, 1]) if (!dietro(l)) braccio(ctx, l, l < 0 ? B.s : B.d, def, pelle, sp);
  if (def.marche) troppeBorse(ctx, B, t);
  if (def.inMano === 'ferro') ferro(ctx, B.d.m);
  if (def.inMano === 'consegna') consegna(ctx, B.d.m, t);
  if (def.vassoio) vassoio(ctx, B, t);
  ctx.restore();
}

// --- capelli: lunghi, mossi, scuri, con la riga di lato e il volume ------------------------------------
function onda(p, x0, y0, x1, y1, amp, n, lato) {   // bordo ondulato da (x0,y0) a (x1,y1)
  for (let i = 1; i <= n; i++) {
    const k0 = (i - 1) / n, k1 = i / n, km = (k0 + k1) / 2;
    const mx = lerp(x0, x1, km) + lato * amp * (i % 2 ? 1 : -1), my = lerp(y0, y1, km);
    p.quadraticCurveTo(mx, my, lerp(x0, x1, k1), lerp(y0, y1, k1));
  }
}
function capelliDietro(ctx, def, sp, t) {
  const col = def.colCapelli || '#2a1810', cy = CY + sp * 0.6, sw = Math.sin(t * 1.3) * 6;
  const p = new Path2D();
  p.moveTo(-R - 18, cy - 40);
  p.bezierCurveTo(-R - 40, cy + 60, -R - 26, cy + 160, -R - 34 + sw, cy + 250);
  onda(p, -R - 34 + sw, cy + 250, -R - 10 + sw, cy + 390, 22, 4, -1);
  p.quadraticCurveTo(-60, cy + 420, 0, cy + 360);
  p.quadraticCurveTo(60, cy + 420, R + 10 + sw, cy + 390);
  onda(p, R + 10 + sw, cy + 390, R + 34 + sw, cy + 250, 22, 4, 1);
  p.bezierCurveTo(R + 26, cy + 160, R + 40, cy + 60, R + 18, cy - 40);
  p.closePath();
  riempi(ctx, p, col, { ombra: 14, luce: 8, linea: 6 });
  // ciocche: linee di luce morbide che seguono l'onda
  ciocche(ctx, p, col, cy, sw);
}
// capelli raccolti alla buona: cipolla storta in cima, elastico rosa, ciuffi che scappano
function chignon(ctx, def, sp, t) {
  const col = def.colCapelli || '#2a1810', cy = CY + sp * 0.6, sw = Math.sin(t * 2.1) * 4;
  ctx.save(); ctx.strokeStyle = lineaDi(col); ctx.lineCap = 'round'; ctx.lineWidth = 9;
  for (const [x0, y0, x1, y1] of [[-20, -190, -74, -232], [40, -205, 92, -240], [66, -160, 122, -166], [8, -215, 4, -262]]) {
    ctx.beginPath(); ctx.moveTo(x0, cy + y0); ctx.quadraticCurveTo((x0 + x1) / 2 - 8, cy + y1, x1 + sw, cy + y1); ctx.stroke();
  }
  ctx.restore();
  const p = new Path2D();
  p.moveTo(-34, cy - 104);
  p.bezierCurveTo(-78, cy - 130, -66, cy - 206, -8, cy - 214);
  p.bezierCurveTo(30, cy - 236, 96, cy - 208, 88, cy - 160);
  p.bezierCurveTo(100, cy - 122, 66, cy - 98, 48, cy - 104); p.closePath();
  riempi(ctx, p, col, { ombra: 11, luce: 9, linea: 6 });
  ctx.save(); ctx.clip(p); ctx.strokeStyle = 'rgba(255,214,170,0.34)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(8, cy - 156, 34, 2.6, 5.6); ctx.stroke(); ctx.beginPath(); ctx.arc(14, cy - 150, 14, 0.4, 3.9); ctx.stroke(); ctx.restore();
  riempi(ctx, capsula([-30, cy - 112], [46, cy - 114], 12), '#ff8fb0', { ombra: 4, luce: 4, linea: 4.5 });
}
// caschetto gonfio e in piega, da mamma del tuo ragazzo
function caschetto(ctx, def, sp) {
  const col = def.colCapelli, cy = CY + sp * 0.6, p = new Path2D();
  p.moveTo(-R - 10, cy - 50); p.bezierCurveTo(-R - 58, cy + 10, -R - 46, cy + 110, -R + 6, cy + 122);
  p.quadraticCurveTo(-60, cy + 136, 0, cy + 110); p.quadraticCurveTo(60, cy + 136, R - 6, cy + 122);
  p.bezierCurveTo(R + 46, cy + 110, R + 58, cy + 10, R + 10, cy - 50); p.closePath();
  riempi(ctx, p, col, { ombra: 12, luce: 9, linea: 6 });
}
// vista di spalle: la nuca coperta dai capelli lunghi che cadono sulla schiena
function nuca(ctx, def, sp, t) {
  const col = def.colCapelli || '#2a1810', cy = CY + sp * 0.6, sw = Math.sin(t * 1.3) * 6, p = new Path2D();
  p.moveTo(0, cy - R * 1.24); p.bezierCurveTo(R * 0.95, cy - R * 1.2, R + 26, cy - R * 0.5, R + 16, cy + 50);
  onda(p, R + 16, cy + 50, 84 + sw, cy + 300, 14, 4, 1); p.quadraticCurveTo(40, cy + 335, sw, cy + 312);
  p.quadraticCurveTo(-40, cy + 335, -84 + sw, cy + 300); onda(p, -84 + sw, cy + 300, -R - 16, cy + 50, 14, 4, -1);
  p.bezierCurveTo(-R - 26, cy - R * 0.5, -R * 0.95, cy - R * 1.2, 0, cy - R * 1.24); p.closePath();
  riempi(ctx, p, col, { ombra: 14, luce: 11, linea: 6 });
  ctx.save(); ctx.clip(p); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,214,170,0.26)'; ctx.lineWidth = 7;
  for (const x0 of [-62, -20, 30, 70]) { ctx.beginPath(); ctx.moveTo(x0 * 0.6, cy - 70); ctx.bezierCurveTo(x0 + 16, cy + 40, x0 - 20 + sw, cy + 150, x0 + sw, cy + 290); ctx.stroke(); }
  ctx.restore();
}
// vestito a pois: corpetto senza maniche + gonna ampia sotto il ginocchio; i pois seguono la stoffa
function puntini(ctx, p, col, dx = 0) {
  ctx.save(); ctx.clip(p); ctx.fillStyle = col;
  for (let i = 0, yy = -740; yy < -180; yy += 40, i++) for (let xx = -240 + (i % 2) * 28; xx < 250; xx += 56) {
    ctx.beginPath(); ctx.arc(xx + dx * Math.max(0, (yy + 548) / 340), yy, 10.5, 0, 7); ctx.fill();
  }
  ctx.restore();
}
function gonnaPois(ctx, def, t, camm, passo, anca, pelle) {
  const col = def.colSopra || '#d3202f', sw = camm ? Math.sin(passo) * 20 : Math.sin(t * 1.6) * 7;
  for (const l of [-1, 1]) {
    const su = Math.max(0, Math.sin(passo + (l > 0 ? Math.PI : 0))) * camm, fx = l * 46 + anca * 0.5, fy = -30 - su * 50;
    riempi(ctx, capsula([l * 40 + anca * 0.5, -300], [fx, fy - 22], 26, 17), pelle, { ombra: 6, luce: 5, linea: 4.5 });
    scarpa(ctx, fx, fy, l, { ...def, scarpe: def.scarpe || 'tacchi' }, t);
  }
  const p = new Path2D(), a = anca * 0.3;
  p.moveTo(-66 + a, VITA); p.lineTo(66 + a, VITA);
  p.bezierCurveTo(110 + anca, -470, 158 + sw, -340, 176 + sw, -232);
  for (let i = 0; i < 5; i++) p.quadraticCurveTo(176 + sw - (i + 0.5) * 70.4, i % 2 ? -222 : -198, 176 + sw - (i + 1) * 70.4, -232);
  p.bezierCurveTo(-158 + sw, -340, -110 + anca, -470, -66 + a, VITA); p.closePath();
  riempi(ctx, p, col, { ombra: 14, luce: 9, linea: 6 });
  puntini(ctx, p, '#fff6ea', sw);
  ctx.save(); ctx.clip(p); ctx.strokeStyle = toni(col).ombra; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (const [u, v] of [[-34, -100], [-6, -20], [26, 70], [46, 130]]) { ctx.beginPath(); ctx.moveTo(u + a, VITA + 40); ctx.quadraticCurveTo(u * 1.3, -380, v + sw, -226); ctx.stroke(); }
  ctx.restore();
}
function cintura(ctx, def, anca) {
  const a = anca * 0.3, p = new Path2D(); p.roundRect(-71 + a, VITA - 22, 142, 42, 9);
  riempi(ctx, p, def.cintura, { ombra: 5, luce: 6, linea: 5 });
  ctx.save(); ctx.strokeStyle = '#8a5a12'; ctx.lineWidth = 10; ctx.strokeRect(-20 + a, VITA - 17, 40, 32); ctx.strokeStyle = '#f2c84b'; ctx.lineWidth = 6; ctx.strokeRect(-20 + a, VITA - 17, 40, 32); ctx.restore();
}
// stelline e lune del pigiama
function stelline(ctx, p) {
  ctx.save(); ctx.clip(p); ctx.fillStyle = '#fff4cf';
  for (let i = 0, yy = -760; yy < 0; yy += 58, i++) for (let xx = -200 + (i % 2) * 34; xx < 210; xx += 68) {
    ctx.beginPath();
    if ((i + Math.round(xx / 34)) % 3) for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - 1.57, q = k % 2 ? 4.5 : 11; ctx.lineTo(xx + Math.cos(a) * q, yy + Math.sin(a) * q); }
    else { ctx.arc(xx, yy, 10, 0.6, 5.2); ctx.quadraticCurveTo(xx - 3, yy, xx + 8, yy + 6); }
    ctx.fill();
  }
  ctx.restore();
}
function ciocche(ctx, p, col, cy, sw) {
  const T = toni(col);
  ctx.save(); ctx.clip(p); ctx.lineCap = 'round';
  for (const [x0, k] of [[-118, 0], [-86, 1], [90, 0], [120, 1]]) {
    ctx.strokeStyle = k ? T.linea : 'rgba(255,214,170,0.28)'; ctx.globalAlpha = k ? 0.45 : 1; ctx.lineWidth = k ? 4 : 7;
    ctx.beginPath(); ctx.moveTo(x0, cy + 40);
    ctx.bezierCurveTo(x0 + 24 + sw, cy + 140, x0 - 24 + sw, cy + 230, x0 + 14 + sw, cy + 360); ctx.stroke();
  }
  ctx.restore();
}
function capelliDavanti(ctx, def, sp, t) {
  const col = def.colCapelli || '#2a1810', cy = CY + sp * 0.6, sw = Math.sin(t * 1.3 + 0.6) * 5;
  // calotta con la riga a destra di chi guarda e il ciuffo che scende morbido sulla fronte a sinistra
  const p = new Path2D();
  p.moveTo(-R - 14, cy + 40);
  p.bezierCurveTo(-R - 26, cy - R * 0.9, -R * 0.5, cy - R * 1.32, R * 0.3, cy - R * 1.2);
  p.bezierCurveTo(R * 0.95, cy - R * 1.1, R + 22, cy - R * 0.55, R + 14, cy + 30);
  p.bezierCurveTo(R - 2, cy - 20, R * 0.62, cy - R * 0.72, R * 0.3, cy - R * 0.86);   // riga
  p.bezierCurveTo(R * 0.02, cy - R * 0.8, -R * 0.5, cy - R * 0.78, -R * 0.86, cy - 52);  // ciuffo morbido sulla fronte, sopra le sopracciglia
  p.bezierCurveTo(-R * 0.96, cy - 20, -R + 2, cy + 40, -R - 14, cy + 40);
  p.closePath();
  riempi(ctx, p, col, { ombra: 10, luce: 12, linea: 6 });
  // riflesso a lama sulla calotta
  ctx.save(); ctx.strokeStyle = 'rgba(255,226,190,0.42)'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(-6, cy - 6, R + 6, Math.PI * 1.16, Math.PI * 1.42); ctx.stroke();
  ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(-10, cy - 2, R - 14, Math.PI * 1.2, Math.PI * 1.34); ctx.stroke(); ctx.restore();
}

function cioccheDavanti(ctx, def, sp, t) {
  const col = def.colCapelli || '#2a1810', cy = CY + sp * 0.6, sw = Math.sin(t * 1.3 + 0.6) * 5;
  // due ciocche davanti alle spalle che incorniciano il viso
  for (const l of [-1, 1]) {
    const c = new Path2D(), x0 = l * (R - 4), y0 = cy - 40;
    c.moveTo(x0, y0);
    c.bezierCurveTo(x0 + l * 34, y0 + 80, x0 + l * 6 + sw, y0 + 150, x0 + l * 30 + sw, y0 + 230);
    onda(c, x0 + l * 30 + sw, y0 + 230, x0 + l * 22 + sw, y0 + 330, 16, 3, l);
    c.quadraticCurveTo(x0 - l * 10 + sw, y0 + 300, x0 - l * 6 + sw, y0 + 230);
    c.bezierCurveTo(x0 - l * 24, y0 + 150, x0 - l * 4, y0 + 70, x0 - l * 16, y0 + 10);
    c.closePath();
    riempi(ctx, c, col, { ombra: 8, luce: 8, linea: 5 });
  }
}

// --- testa ---------------------------------------------------------------------------------------------
function testa(ctx, def, st, pelle, sp, t) {
  const E = ESPR[st.espr] || ESPR.neutra, cy = CY + sp * 0.6;
  if (!def.chignon && def.taglio !== 'caschetto') cioccheDavanti(ctx, def, sp, t);
  // orecchie piccole
  for (const l of [-1, 1]) { const o = new Path2D(); o.ellipse(l * (R - 8), cy + 12, 18, 26, l * 0.2, 0, 7); riempi(ctx, o, pelle, { ombra: 4, luce: 3, linea: 4.5 }); }
  // viso: ovale col mento più fine e gli zigomi alti
  const f = new Path2D();
  f.moveTo(0, cy - R);
  f.bezierCurveTo(R * 0.8, cy - R, R, cy - R * 0.45, R * 0.98, cy + 6);
  f.bezierCurveTo(R * 0.94, cy + R * 0.6, R * 0.42, cy + R * 1.02, 0, cy + R * 1.06);
  f.bezierCurveTo(-R * 0.42, cy + R * 1.02, -R * 0.94, cy + R * 0.6, -R * 0.98, cy + 6);
  f.bezierCurveTo(-R, cy - R * 0.45, -R * 0.8, cy - R, 0, cy - R);
  f.closePath();
  riempi(ctx, f, pelle, { ombra: 8, luce: 9, linea: 5.5 });
  // fard sugli zigomi (rossore più forte quando è in imbarazzo)
  ctx.save(); ctx.fillStyle = `rgba(232,104,120,${0.26 + (E.rosso || 0) * 0.34})`;
  for (const l of [-1, 1]) { ctx.beginPath(); ctx.ellipse(l * 62, cy + 40, 24 + (E.rosso ? 6 : 0), 13, 0, 0, 7); ctx.fill(); }
  ctx.restore();
  // occhi a mandorla con iride grande, ciglia ed eyeliner
  const g = st.sguardo || [0, 0];
  const blink = st.t != null && ((st.t * 0.37 + 0.9) % 3.1) < 0.12;
  const iride = def.occhi || '#5b3a1c';
  for (const l of [-1, 1]) {
    // disegnato in coordinate locali specchiate: +x è sempre il lato esterno (codina dell'eyeliner, ciglia)
    const rx = 25 * E.occhi, ry = 19 * E.occhi, lid = blink ? 1.1 : E.ciglia[2] === 'triste' ? 0 : Math.max(0, E.lid * 0.45);   // palpebra leggera: occhi sempre aperti e vivi
    ctx.save(); ctx.translate(l * 42, cy - 2); ctx.scale(l, 1);
    const o = new Path2D();
    o.moveTo(-rx, 3);
    o.bezierCurveTo(-rx * 0.7, -ry * 1.35, rx * 0.45, -ry * 1.3, rx, -3);
    o.bezierCurveTo(rx * 0.5, ry * 1.05, -rx * 0.5, ry * 1.05, -rx, 3);
    o.closePath();
    ctx.save(); ctx.fillStyle = '#fffaf6'; ctx.fill(o); ctx.clip(o);
    const ix = g[0] * 8 * l, iy = 1 + g[1] * 5;
    const gi = ctx.createRadialGradient(ix, iy + 4, 3, ix, iy, 17 * E.occhi);
    gi.addColorStop(0, '#c98a4a'); gi.addColorStop(0.55, iride); gi.addColorStop(1, '#22140a');
    ctx.fillStyle = gi; ctx.beginPath(); ctx.arc(ix, iy, 17 * E.occhi, 0, 7); ctx.fill();
    ctx.fillStyle = '#0d0706'; ctx.beginPath(); ctx.arc(ix, iy, 8 * E.occhi, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ix - 6 * l, iy - 6, 5.5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(ix + 6 * l, iy + 5, 2.5, 0, 7); ctx.fill();
    if (lid > 0) {   // palpebra col l'ombretto: scende dall'alto
      ctx.fillStyle = '#b98a7a'; ctx.fillRect(-rx - 4, -ry * 1.4, rx * 2 + 8, ry * 2.4 * lid);
    }
    ctx.restore();
    // eyeliner: linea spessa sopra con la codina verso l'esterno, sottile sotto
    const yl = -ry * 1.3 + ry * 2.4 * Math.min(1, lid) * 0.62;
    ctx.strokeStyle = '#1a0d0c'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 6;
    ctx.beginPath();
    if (blink) { ctx.moveTo(-rx, 3); ctx.quadraticCurveTo(0, 12, rx, -5); ctx.lineTo(rx + 12, -12); }
    else if (lid > 0.05) { ctx.moveTo(-rx, Math.max(3, yl)); ctx.quadraticCurveTo(0, yl - 4, rx, Math.min(-5, yl)); ctx.lineTo(rx + 13, Math.min(-5, yl) - 9); }
    else { ctx.moveTo(-rx * 0.85, -4); ctx.bezierCurveTo(-rx * 0.6, -ry * 1.3, rx * 0.45, -ry * 1.28, rx, -3); ctx.lineTo(rx + 12, -11); }
    ctx.stroke();
    if (!blink) {
      ctx.lineWidth = 4;   // ciglia: tre colpi sul lato esterno
      const yb = lid > 0.05 ? Math.min(-5, yl) : null;
      for (const [k, L] of [[0.15, 10], [0.5, 13], [0.82, 12]]) {
        const px = rx * k, py = yb != null ? yb - 2 + (1 - k) * 2 : -ry * 1.0 * (1 - k * k) - 5 * k - 2;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + L * 0.3, py - L * 0.7, px + L * 0.8, py - L); ctx.stroke();
      }
      ctx.lineWidth = 2.5; ctx.globalAlpha = 0.6;
      ctx.beginPath(); ctx.moveTo(-rx * 0.8, ry * 0.45); ctx.quadraticCurveTo(0, ry * 0.95, rx * 0.9, ry * 0.2); ctx.stroke();
    }
    ctx.restore();
  }
  // sopracciglia sottili e arcuate
  for (const l of [-1, 1]) {
    const alza = l < 0 ? E.ciglia[0] : E.ciglia[1], forma = E.ciglia[2];
    const y = cy - 48 + alza * 0.8;
    // arco da ragazza: l'interno più alto e morbido, il picco a due terzi, la coda che scende verso l'esterno
    const yIn = y + (forma === 'giu' ? 10 : forma === 'triste' ? -10 : 0), yFu = y + (forma === 'triste' ? 14 : 10);
    ctx.save(); ctx.strokeStyle = def.colCapelli || '#2a1810'; ctx.lineCap = 'round'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(l * 18, yIn); ctx.quadraticCurveTo(l * 50, y - 14 + (forma === 'giu' ? 6 : 0), l * 72, yFu); ctx.stroke(); ctx.restore();
  }
  // naso piccolo e all'insù
  ctx.save(); ctx.strokeStyle = ombraDi(pelle); ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(4, cy + 18); ctx.quadraticCurveTo(14, cy + 40, 0, cy + 44); ctx.stroke(); ctx.restore();
  if (E.naso) { ctx.save(); ctx.strokeStyle = ombraDi(pelle); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-16, cy + 30); ctx.lineTo(-8, cy + 34); ctx.moveTo(18, cy + 30); ctx.lineTo(10, cy + 34); ctx.stroke(); ctx.restore(); }
  labbra(ctx, 0, cy + 70, E.bocca, def.labbra || '#c2384e');
  if (def.occhiali) {
    ctx.save(); ctx.strokeStyle = def.occhiali === true ? '#6b2230' : def.occhiali; ctx.lineWidth = 6;
    for (const l of [-1, 1]) { ctx.beginPath(); ctx.ellipse(l * 43, cy - 1, 37, 31, 0, 0, 7); ctx.fillStyle = 'rgba(220,240,255,0.16)'; ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-7, cy - 6); ctx.quadraticCurveTo(0, cy - 12, 7, cy - 6); ctx.stroke(); ctx.restore();
  }
  if (E.goccia) {
    const p = new Path2D(); const gx = R - 6, gy = cy - 70;
    p.moveTo(gx, gy - 28); p.bezierCurveTo(gx + 15, gy - 6, gx + 18, gy + 11, gx, gy + 13); p.bezierCurveTo(gx - 18, gy + 11, gx - 15, gy - 6, gx, gy - 28); p.closePath();
    riempi(ctx, p, '#8fd3ff', { ombra: 4, luce: 4, linea: 4 });
  }
  capelliDavanti(ctx, def, sp, t);
  if (def.orecchini !== false) {   // cerchi dorati che dondolano
    for (const l of [-1, 1]) {
      const a = Math.sin(t * 2.2 + l) * 0.12;
      ctx.save(); ctx.translate(l * (R - 6), cy + 36); ctx.rotate(a);
      ctx.strokeStyle = '#8a5a12'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, 26, 22, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#f2c84b'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 26, 22, 0, 7); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 26, 22, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
      ctx.restore();
    }
  }
}

// labbra piene col rossetto: chiuse (linea, giu, storta, ghigno) o aperte (sorriso, o)
function labbra(ctx, x, y, tipo, col) {
  const T = toni(col);
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (tipo === 'sorriso' || tipo === 'o') {
    const p = new Path2D();
    if (tipo === 'o') p.ellipse(x, y + 4, 17, 21, 0, 0, 7);
    else { p.moveTo(x - 36, y - 6); p.quadraticCurveTo(x, y - 2, x + 36, y - 6); p.quadraticCurveTo(x, y + 44, x - 36, y - 6); p.closePath(); }
    ctx.fillStyle = '#4a1420'; ctx.fill(p);
    ctx.save(); ctx.clip(p); ctx.fillStyle = '#ffffff'; if (tipo === 'sorriso') ctx.fillRect(x - 36, y - 10, 72, 12);
    ctx.fillStyle = '#d9606a'; ctx.beginPath(); ctx.ellipse(x, y + (tipo === 'o' ? 22 : 26), 18, 10, 0, 0, 7); ctx.fill(); ctx.restore();
    ctx.strokeStyle = col; ctx.lineWidth = 9; ctx.stroke(p);
    ctx.strokeStyle = T.linea; ctx.lineWidth = 2.5; ctx.stroke(p);
  } else {
    const c = { linea: [0, 0], giu: [10, -8], storta: [6, -6], ghigno: [2, -12], dubbio: [4, -4] }[tipo] || [0, 0];
    const sx = x - 30, dx = x + 30, ys = y + c[0] * (tipo === 'storta' ? 1 : 1), yd = y + (tipo === 'giu' ? c[0] : c[1]);
    // labbro superiore con l'arco di cupido, inferiore più pieno
    const su = new Path2D();
    su.moveTo(sx, ys); su.bezierCurveTo(x - 20, y - 14, x - 8, y - 16, x, y - 9); su.bezierCurveTo(x + 8, y - 16, x + 20, y - 14, dx, yd);
    su.quadraticCurveTo(x, y + 4, sx, ys); su.closePath();
    const giu = new Path2D();
    giu.moveTo(sx, ys); giu.quadraticCurveTo(x, y + 4, dx, yd); giu.bezierCurveTo(x + 18, y + 22, x - 18, y + 22, sx, ys); giu.closePath();
    riempi(ctx, giu, col, { ombra: 5, luce: 0, linea: 3.5 });
    riempi(ctx, su, T.ombra, { ombra: 0, luce: 0, linea: 3.5 });
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(x - 8, y + 10, 8, 3.5, -0.1, 0, 7); ctx.fill();
  }
  ctx.restore();
}

// --- busto e capi di sopra ---------------------------------------------------------------------------
function sagomaBusto(sp, anca, fino = ANCA) {
  // spalle tonde, punto vita stretto, fianchi che si allargano; anca spostata di lato (contrapposto)
  const y0 = YS + sp, L = SP + 8;
  const p = new Path2D();
  p.moveTo(-34, y0 - 30);
  p.bezierCurveTo(-70, y0 - 28, -L + 6, y0 - 20, -L, y0 + 18);
  p.bezierCurveTo(-L - 4, y0 + 90, -74, VITA - 50, -64 + anca * 0.3, VITA);
  p.bezierCurveTo(-70 + anca, VITA + 40, -94 + anca, fino - 30, -92 + anca, fino);
  p.lineTo(92 + anca, fino);
  p.bezierCurveTo(94 + anca, fino - 30, 70 + anca, VITA + 40, 64 + anca * 0.3, VITA);
  p.bezierCurveTo(74, VITA - 50, L + 4, y0 + 90, L, y0 + 18);
  p.bezierCurveTo(L - 6, y0 - 20, 70, y0 - 28, 34, y0 - 30);
  p.closePath();
  return p;
}
function busto(ctx, def, pelle, sp, anca, t) {
  const sopra = def.sopra || 'crop', y0 = YS + sp;
  // collo lungo e sottile (sotto il torso: si vede solo sopra le spalle) e ombra del mento
  const cy = CY + sp * 0.6;
  riempi(ctx, capsula([0, cy + 70], [0, cy + 170], 30, 34), pelle, { ombra: 7, luce: 0, linea: 5 });
  ctx.save(); ctx.fillStyle = ombraDi(pelle); ctx.beginPath(); ctx.ellipse(0, cy + 92, 32, 14, 0, 0, 7); ctx.fill(); ctx.restore();
  // pelle (spalle, braccia nude, un filo di pancia col crop)
  riempi(ctx, sagomaBusto(sp, anca, VITA + 10), pelle, { ombra: 8, luce: 7, linea: 5.5 });
  if (sopra === 'crop') {
    // canotta corta a costine, scollo tondo alto, spalline larghe: finisce dove comincia il jeans a vita alta
    const col = def.colSopra || '#f4efe6';
    const p = new Path2D();
    p.moveTo(-52, y0 - 18);
    p.quadraticCurveTo(0, y0 + 22, 52, y0 - 18);           // scollo tondo
    p.lineTo(74, y0 - 22);
    p.bezierCurveTo(80, y0 + 30, 84, y0 + 60, 78, y0 + 90); // giromanica
    p.bezierCurveTo(78, VITA - 50, 70, VITA - 30, 66, VITA - 16);
    p.quadraticCurveTo(0, VITA - 8, -66, VITA - 16);
    p.bezierCurveTo(-70, VITA - 30, -78, VITA - 50, -78, y0 + 90);
    p.bezierCurveTo(-84, y0 + 60, -80, y0 + 30, -74, y0 - 22);
    p.closePath();
    riempi(ctx, p, col, { ombra: 9, luce: 6, linea: 5.5 });
    const T = toni(col);
    ctx.save(); ctx.clip(p); ctx.strokeStyle = T.ombra; ctx.globalAlpha = 0.55; ctx.lineWidth = 3;
    for (let xx = -80; xx <= 80; xx += 13) { ctx.beginPath(); ctx.moveTo(xx, y0 - 30); ctx.lineTo(xx * 0.92, VITA + 20); ctx.stroke(); }
    ctx.restore();
    // collanina sottile con un ciondolo
    ctx.save(); ctx.strokeStyle = '#d9a93a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-30, y0 - 26); ctx.quadraticCurveTo(0, y0 + 8, 30, y0 - 26); ctx.stroke();
    ctx.fillStyle = '#f2c84b'; ctx.beginPath(); ctx.arc(0, y0 - 2, 6, 0, 7); ctx.fill(); ctx.restore();
  } else if (sopra === 'pigiama') {
    // casacca larga da pigiama: cade dritta fin sotto i fianchi, colletto a revers, bottoni, bordino chiaro, taschino
    const col = def.colSopra || '#7f9fd0', orlo = -412, L = SP + 20;
    const p = new Path2D();
    p.moveTo(-40, y0 - 30);
    p.bezierCurveTo(-76, y0 - 28, -L + 4, y0 - 18, -L, y0 + 24);
    p.bezierCurveTo(-L + 4, y0 + 120, -112, -520, -124, orlo);
    p.quadraticCurveTo(-60, orlo + 16, 0, orlo + 6); p.quadraticCurveTo(70, orlo + 18, 126, orlo - 2);
    p.bezierCurveTo(112, -520, L - 4, y0 + 120, L, y0 + 24);
    p.bezierCurveTo(L - 4, y0 - 18, 76, y0 - 28, 40, y0 - 30);
    p.lineTo(0, y0 + 34); p.closePath();
    riempi(ctx, p, col, { ombra: 13, luce: 8, linea: 6 });
    stelline(ctx, p);
    ctx.save(); ctx.strokeStyle = '#fff4e6'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, y0 + 40); ctx.lineTo(2, orlo + 2); ctx.stroke(); ctx.restore();
    for (const l of [-1, 1]) {
      const c = new Path2D(); c.moveTo(l * 38, y0 - 34); c.lineTo(l * 78, y0 - 6); c.lineTo(l * 52, y0 + 34); c.lineTo(0, y0 + 40); c.closePath();
      riempi(ctx, c, '#fff4e6', { ombra: 5, luce: 3, linea: 5 });
    }
    for (const yb of [y0 + 80, y0 + 150, y0 + 220]) { ctx.save(); ctx.fillStyle = '#fff4e6'; ctx.strokeStyle = lineaDi(col); ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(14, yb, 8, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
    riempi(ctx, r2(36, y0 + 76, 54, 56), col, { ombra: 4, luce: 5, linea: 4 });
    riempi(ctx, r2(36, y0 + 72, 54, 13), '#fff4e6', { ombra: 2, luce: 0, linea: 3.5 });
  } else if (sopra === 'pois') {
    // corpetto a pois: scollo a cuore alto e coperto, spalline larghe, vita segnata
    const col = def.colSopra || '#d3202f', p = new Path2D();
    p.moveTo(-50, y0 - 24); if (def.di_spalle) p.quadraticCurveTo(0, y0 - 8, 50, y0 - 24); else p.quadraticCurveTo(0, y0 + 34, 50, y0 - 24);
    p.lineTo(84, y0 - 20); p.bezierCurveTo(80, y0 + 30, 88, y0 + 60, 80, y0 + 96);
    p.bezierCurveTo(76, VITA - 50, 68, VITA - 20, 66 + anca * 0.3, VITA + 4); p.lineTo(-66 + anca * 0.3, VITA + 4);
    p.bezierCurveTo(-68, VITA - 20, -76, VITA - 50, -80, y0 + 96); p.bezierCurveTo(-88, y0 + 60, -80, y0 + 30, -84, y0 - 20); p.closePath();
    riempi(ctx, p, col, { ombra: 10, luce: 7, linea: 5.5 }); puntini(ctx, p, '#fff6ea');
    if (!def.cintura) { ctx.save(); ctx.fillStyle = toni(col).linea; ctx.beginPath(); ctx.roundRect(-67 + anca * 0.3, VITA - 5, 134, 10, 5); ctx.fill(); ctx.restore(); }
    if (def.perle && !def.di_spalle) for (let i = 0; i <= 8; i++) { const k = i / 8, x = -40 + 80 * k, yy = y0 - 26 + Math.sin(k * Math.PI) * 34; const c = new Path2D(); c.arc(x, yy, 7.5, 0, 7); riempi(ctx, c, '#fbf3e4', { ombra: 2, luce: 2, linea: 2.5 }); }
  } else if (sopra === 'maglia') {
    const col = def.colSopra || '#1e1b24';
    const p = sagomaBusto(sp, anca, VITA + 30);
    riempi(ctx, p, col, { ombra: 9, luce: 6, linea: 5.5 }); if (def.marche) trama(ctx, p); if (def.mezzocuore) mezzocuore(ctx, def.mezzocuore, -624, 42);
    ctx.save(); ctx.strokeStyle = toni(col).ombra; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-40, y0 - 26); ctx.quadraticCurveTo(0, y0 - 2, 40, y0 - 26); ctx.stroke(); ctx.restore();
  } else if (sopra === 'abito') {
    // corpetto dell'abito lungo: scollo a barchetta, spalline sottili, paillettes che brillano
    const col = def.colSopra || '#9b1b3a';
    const p = new Path2D();
    p.moveTo(-58, y0 + 8); p.quadraticCurveTo(0, y0 + 30, 58, y0 + 8);
    p.bezierCurveTo(78, y0 + 40, 82, y0 + 90, 76, y0 + 120);
    p.bezierCurveTo(72, VITA - 40, 64, VITA - 10, 64 + anca * 0.3, VITA + 4);
    p.lineTo(-64 + anca * 0.3, VITA + 4);
    p.bezierCurveTo(-64, VITA - 10, -72, VITA - 40, -76, y0 + 120);
    p.bezierCurveTo(-82, y0 + 90, -78, y0 + 40, -58, y0 + 8);
    p.closePath();
    riempi(ctx, p, col, { ombra: 10, luce: 8, linea: 5.5 });
    paillettes(ctx, p, col, t, 1);
    ctx.save(); ctx.strokeStyle = lineaDi(col); ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (const l of [-1, 1]) { ctx.beginPath(); ctx.moveTo(l * 50, y0 + 12); ctx.lineTo(l * 62, y0 - 26); ctx.stroke(); }
    ctx.restore();
    // cintura sottile in vita
    ctx.save(); ctx.fillStyle = toni(col).linea; ctx.beginPath(); ctx.roundRect(-66, VITA - 6, 132, 14, 6); ctx.fill(); ctx.restore();
  }
}
const r2 = (x, y, w, h) => { const p = new Path2D(); p.roundRect(x, y, w, h, 6); return p; };
function paillettes(ctx, p, col, t, quante = 1) {
  ctx.save(); ctx.clip(p);
  for (let i = 0; i < 160 * quante; i++) {
    const h1 = Math.sin(i * 91.7) * 43758.5, h2 = Math.sin(i * 47.3) * 12543.1;
    const px = (h1 - Math.floor(h1)) * 420 - 210, py = (h2 - Math.floor(h2)) * 760 - 760;
    const a = 0.5 + 0.5 * Math.sin(t * 5 + i * 1.7);
    ctx.fillStyle = a > 0.85 ? '#ffffff' : `rgba(255,210,220,${0.15 + 0.35 * a})`;
    ctx.beginPath(); ctx.arc(px, py, a > 0.85 ? 4.5 : 3, 0, 7); ctx.fill();
  }
  ctx.restore();
}

// blazer oversize aperto: spalle che cadono, lungo ai fianchi, revers larghi, maniche arricciate al gomito
function giacca(ctx, def, sp) {
  const col = def.giacca, y0 = YS + sp, L = SP + 34, orlo = -360, V = 104;
  for (const l of [-1, 1]) {
    const a = new Path2D();
    a.moveTo(l * 40, y0 - 30);
    a.bezierCurveTo(l * 90, y0 - 32, l * (L - 4), y0 - 22, l * L, y0 + 24);
    a.bezierCurveTo(l * (L + 6), y0 + 130, l * (V + 10), -520, l * (V + 6), orlo + 24);
    a.quadraticCurveTo(l * V, orlo + 4, l * (V - 18), orlo);
    a.lineTo(l * 58, orlo + 4);
    a.bezierCurveTo(l * 56, -470, l * 60, -560, l * 54, y0 + 140);
    a.lineTo(l * 30, y0 + 20);
    a.closePath();
    riempi(ctx, a, col, { ombra: 11, luce: 8, linea: 6 });
    const r = new Path2D(); r.moveTo(l * 40, y0 - 30); r.lineTo(l * 84, y0 + 6); r.lineTo(l * 66, y0 + 40); r.lineTo(l * 56, y0 + 150); r.lineTo(l * 30, y0 + 20); r.closePath();
    riempi(ctx, r, col, { ombra: 5, luce: 10, linea: 5 });
    // tasca con la pattina
    ctx.save(); ctx.strokeStyle = lineaDi(col); ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(l * 70, -452); ctx.lineTo(l * 118, -450); ctx.stroke(); ctx.restore();
  }
}
function borsa(ctx, def, sp) {   // borsetta a tracolla: la cinghia passa sul petto in diagonale
  const col = def.borsa, y0 = YS + sp;
  ctx.save(); ctx.strokeStyle = lineaDi(col); ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-70, y0 - 6); ctx.quadraticCurveTo(10, -560, 96, -470); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
  const b = new Path2D(); b.roundRect(70, -480, 104, 80, 16);
  riempi(ctx, b, col, { ombra: 7, luce: 6, linea: 5 });
  ctx.save(); ctx.fillStyle = '#f2c84b'; ctx.beginPath(); ctx.arc(122, -452, 7, 0, 7); ctx.fill(); ctx.restore();
}

// --- braccia: sottili, gomito morbido, mano piccola con le unghie ---------------------------------------
function braccio(ctx, lato, b, def, pelle, sp) {
  const s0 = [lato * (SP - 4 + (def.giacca || def.piumino || def.cappotto ? 26 : 0)), YS + 18 + sp];
  const polso = lerpP(b.g, b.m, 0.84);
  if (def.pelliccia) manicaPelo(ctx, s0, b.g, polso, def.pelliccia);
  else if (def.piumino) manicaPiumino(ctx, s0, b.g, b.m, def.piumino);
  else if (def.cappotto) {   // manica lunga del cappotto
    riempi(ctx, capsula(b.g, polso, 30, 28), def.cappotto, { ombra: 8, luce: 7, linea: 5.5 }); riempi(ctx, capsula(s0, b.g, 36, 31), def.cappotto, { ombra: 8, luce: 7, linea: 5.5 });
  }
  else if (def.giacca) {
    const col = def.giacca;
    riempi(ctx, capsula(b.g, lerpP(b.g, b.m, 0.66), 30, 27), col, { ombra: 8, luce: 6, linea: 5.5 });
    riempi(ctx, capsula(s0, b.g, 36, 31), col, { ombra: 8, luce: 6, linea: 5.5 });
    // manica tirata su: si vede l'avambraccio
    riempi(ctx, capsula(lerpP(b.g, b.m, 0.62), polso, 16, 14), pelle, { ombra: 5, luce: 4, linea: 4.5 });
    riempi(ctx, capsula(lerpP(b.g, b.m, 0.5), lerpP(b.g, b.m, 0.66), 31, 30), ombraDi(col), { ombra: 3, luce: 3, linea: 4.5 });
  } else if (def.sopra === 'pigiama') {
    const col = def.colSopra || '#7f9fd0';   // maniche larghe e molli col polsino chiaro
    riempi(ctx, capsula(b.g, polso, 28, 27), col, { ombra: 8, luce: 6, linea: 5.5 });
    riempi(ctx, capsula(s0, b.g, 32, 29), col, { ombra: 8, luce: 6, linea: 5.5 });
    riempi(ctx, capsula(lerpP(b.g, b.m, 0.76), polso, 28, 28), '#fff4e6', { ombra: 5, luce: 3, linea: 5 });
  } else if (def.sopra === 'maglia') {
    const col = def.colSopra || '#1e1b24';
    riempi(ctx, capsula(b.g, polso, 19, 16), col, { ombra: 6, luce: 5, linea: 5 });
    riempi(ctx, capsula(s0, b.g, 23, 20), col, { ombra: 6, luce: 5, linea: 5 });
  } else {
    riempi(ctx, capsula(b.g, polso, 17, 14), pelle, { ombra: 6, luce: 5, linea: 4.5 });
    riempi(ctx, capsula(s0, b.g, 22, 18), pelle, { ombra: 6, luce: 5, linea: 4.5 });
    // braccialetto sottile
    if (lato > 0) { ctx.save(); ctx.strokeStyle = '#f2c84b'; ctx.lineWidth = 5; const c = lerpP(b.g, b.m, 0.78); ctx.beginPath(); ctx.ellipse(c[0], c[1], 17, 7, Math.atan2(b.m[1] - b.g[1], b.m[0] - b.g[0]) + Math.PI / 2, 0, 7); ctx.stroke(); ctx.restore(); }
  }
  mano(ctx, b, lato, def.guanti || pelle, def.guanti ? { ...def, unghie: def.guanti } : def);
}
function mano(ctx, b, lato, pelle, def) {
  const m = b.m, ang = Math.atan2(b.m[1] - b.g[1], b.m[0] - b.g[0]);
  const p = new Path2D();
  p.ellipse(m[0], m[1], b.aperta ? 19 : 17, b.aperta ? 25 : 20, ang - Math.PI / 2, 0, 7);
  riempi(ctx, p, pelle, { ombra: 4, luce: 3, linea: 4 });
  if (b.dito || b.aperta) {
    const n = b.dito ? 1 : 3;
    for (let i = 0; i < n; i++) {
      const a = ang + (b.dito ? 0 : (i - 1) * 0.28), L = b.dito ? 44 : 30;
      const base = [m[0] + Math.cos(a) * 14, m[1] + Math.sin(a) * 14], punta = [m[0] + Math.cos(a) * L, m[1] + Math.sin(a) * L];
      riempi(ctx, capsula(base, punta, 7.5, 6.5), pelle, { ombra: 2, luce: 2, linea: 3.5 });
      ctx.save(); ctx.fillStyle = def.unghie || def.labbra || '#c2384e'; ctx.beginPath(); ctx.arc(punta[0], punta[1], 4.5, 0, 7); ctx.fill(); ctx.restore();
    }
  }
  if (b.paletta) {
    ctx.save(); ctx.fillStyle = '#7a4b2a'; ctx.strokeStyle = '#2a160b'; ctx.lineWidth = 4;
    const q = capsula([m[0], m[1] + 10], [m[0], m[1] - 120], 9); ctx.fill(q); ctx.stroke(q); ctx.restore();
  }
  void lato;
}

// --- gambe: jeans a vita alta a gamba larga (o gonna midi), scarpe -------------------------------------
function gambe(ctx, def, camm, passo, anca, t) {
  const sotto = def.sotto || 'jeans';
  const col = def.colSotto || (sotto === 'jeans' ? '#5a7bb0' : '#2a2a34');
  const piedi = [];
  for (const l of [-1, 1]) {
    const su = Math.max(0, Math.sin(passo + (l > 0 ? Math.PI : 0))) * camm;
    const fx = l * 48 + (l > 0 ? anca * 0.4 : anca * 0.6), fy = -30 - su * 50;
    piedi.push([fx, fy, l]);
  }
  // scarpe sotto l'orlo
  if (sotto === 'gonna') {
    for (const [fx, fy, l] of piedi) {   // gambe nude dal ginocchio in giù
      riempi(ctx, capsula([l * 40 + anca * 0.5, -300], [fx, fy - 26], 26, 17), def.collant || def.colPelle || PELLI[def.pelle ?? 1], { ombra: 6, luce: 5, linea: 4.5 });
    }
    if (def.bagnata) for (const [fx, , l] of piedi) { ctx.save(); ctx.fillStyle = 'rgba(190,230,255,0.45)'; ctx.beginPath(); ctx.ellipse(fx - 4, -200, 8, 34, 0.1, 0, 7); ctx.fill(); ctx.fillStyle = '#eab894'; ctx.beginPath(); ctx.ellipse(l * 44, -226, l > 0 ? 13 : 0, 17, 0.2, 0, 7); ctx.fill(); ctx.restore(); }   // collant zuppi e smagliati
    for (const [fx, fy, l] of piedi) scarpa(ctx, fx, fy, l, def, t);
    const g = new Path2D();
    g.moveTo(-70 + anca * 0.3, VITA + 4); g.lineTo(70 + anca * 0.3, VITA + 4);
    g.bezierCurveTo(110 + anca, -420, 140, -330, 150, -260);
    g.quadraticCurveTo(0, -236, -150, -260);
    g.bezierCurveTo(-140, -330, -110 + anca, -420, -70 + anca * 0.3, VITA + 4); g.closePath();
    riempi(ctx, g, col, { ombra: 12, luce: 8, linea: 6 });
    ctx.save(); ctx.clip(g); ctx.strokeStyle = toni(col).ombra; ctx.lineWidth = 5;
    for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(i * 15, VITA + 20); ctx.lineTo(i * 34, -240); ctx.stroke(); }
    if (def.bagnata) { ctx.fillStyle = 'rgba(10,20,60,0.38)'; for (const [x, y, a, b] of [[-90, -290, 60, 60], [30, -270, 80, 46], [110, -320, 46, 66]]) { ctx.beginPath(); ctx.ellipse(x, y, a, b, 0, 0, 7); ctx.fill(); } }
    ctx.restore();
    return;
  }
  for (const [fx, fy, l] of piedi) scarpa(ctx, fx, fy, l, def, t);
  for (const [fx, fy, l] of piedi) {
    // gamba larga: stretta in vita e sui fianchi, cade dritta e si apre all'orlo (copre il collo del piede)
    const ha = [l * 50 + anca * 0.6, ANCA + 10];
    const ginx = l * 52 + (fx - l * 48) * 0.5 + anca * 0.5, giny = -230 - (fy + 30) * 0.4;
    const p = new Path2D(), lin = def.scarpe === 'pattini' ? 32 : 40, lout = def.scarpe === 'pattini' ? 32 : 52;
    p.moveTo(ha[0] - lin * (l > 0 ? 1 : 0.2) - (l < 0 ? 46 : 0), ha[1] - 30);
    p.lineTo(ha[0] + (l > 0 ? 46 : lin * 0.2) + (l > 0 ? 0 : 0), ha[1] - 30);
    p.bezierCurveTo(ginx + l * lout, giny - 120, ginx + l * (lout + 4), giny + 80, fx + l * (lout + 12), fy - 18);
    p.quadraticCurveTo(fx, fy - 8, fx - l * (lout - 2), fy - 18);
    p.bezierCurveTo(ginx - l * (lin - 6), giny + 80, ginx - l * (lin - 4), giny - 120, ha[0] - l * 8, -400);
    p.closePath();
    riempi(ctx, p, col, { ombra: 11, luce: 7, linea: 6 });
    if (sotto === 'pigiama') { stelline(ctx, p); continue; }
    if (def.marche) { trama(ctx, p); continue; }
    if (sotto === 'tuta') { ctx.save(); ctx.clip(p); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 9; for (const d of [0, 18]) { ctx.beginPath(); ctx.moveTo(ha[0] + l * (40 - d), ha[1] - 30); ctx.quadraticCurveTo(ginx + l * (48 - d), giny, fx + l * (56 - d), fy - 16); ctx.stroke(); } ctx.restore(); continue; }
    // cucitura e piega del ginocchio
    ctx.save(); ctx.clip(p); ctx.setLineDash([9, 8]); ctx.strokeStyle = 'rgba(233,180,76,0.75)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(ha[0] + l * 40, ha[1]); ctx.quadraticCurveTo(ginx + l * 44, giny, fx + l * 50, fy - 20); ctx.stroke();
    ctx.setLineDash([]); ctx.strokeStyle = toni(col).ombra; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(ginx - l * 18, giny - 10); ctx.quadraticCurveTo(ginx, giny + 6, ginx + l * 22, giny - 6); ctx.stroke();
    ctx.restore();
  }
  if (def.scarpe === 'ciabatte' || def.scarpe === 'calzini' || def.scarpe === 'pattini') for (const [fx, fy, l] of piedi) scarpa(ctx, fx, fy, l, def, t);   // le ciabatte stanno sopra l'orlo
  // vita alta: fascia col bottone, passanti, cavallo
  const c = new Path2D(); c.moveTo(-76 + anca * 0.3, VITA + 2); c.lineTo(76 + anca * 0.3, VITA + 2);
  c.bezierCurveTo(94 + anca, -470, 96 + anca, -430, 92 + anca, -400); c.quadraticCurveTo(0 + anca * 0.6, -370, -92 + anca, -400);
  c.bezierCurveTo(-96 + anca, -430, -94 + anca, -470, -76 + anca * 0.3, VITA + 2); c.closePath();
  riempi(ctx, c, col, { ombra: 9, luce: 7, linea: 6 });
  if (sotto === 'pigiama') { stelline(ctx, c); return; }
  const T = toni(col);
  if (sotto === 'tuta') { ctx.save(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (const l of [-1, 1]) { ctx.beginPath(); ctx.moveTo(l * 4, VITA + 20); ctx.quadraticCurveTo(l * 22, VITA + 50, l * 14, VITA + 84); ctx.stroke(); } ctx.restore(); return; }
  ctx.save(); ctx.strokeStyle = T.linea; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.moveTo(-74 + anca * 0.3, VITA + 34); ctx.quadraticCurveTo(anca * 0.3, VITA + 44, 74 + anca * 0.3, VITA + 34); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6 + anca * 0.4, VITA + 40); ctx.lineTo(4 + anca * 0.5, -392); ctx.stroke();
  ctx.fillStyle = '#d9a93a'; ctx.beginPath(); ctx.arc(anca * 0.3, VITA + 20, 8, 0, 7); ctx.fill(); ctx.restore();
}

// gonna lunga dell'abito da sera: a sirena, fino a terra, con lo strascico che scivola e le paillettes
function gonnaLunga(ctx, def, t, camm, passo) {
  const col = def.colSopra || '#9b1b3a';
  const sw = camm ? Math.sin(passo) * 18 : Math.sin(t * 1.4) * 5;
  for (const l of [-1, 1]) scarpa(ctx, l * 44, -24, l, { ...def, scarpe: def.scarpe || 'tacchi' }, t);
  const p = new Path2D();
  p.moveTo(-64, VITA + 4); p.lineTo(64, VITA + 4);
  p.bezierCurveTo(98, -460, 96, -330, 84 + sw, -200);
  p.bezierCurveTo(92 + sw, -110, 160 + sw, -40, 190 + sw, 8);
  p.quadraticCurveTo(100, 22, 60, -6);
  p.quadraticCurveTo(0, 16, -60, -6);
  p.quadraticCurveTo(-110, 20, -176 + sw, 6);
  p.bezierCurveTo(-150 + sw, -40, -90 + sw, -110, -84 + sw, -200);
  p.bezierCurveTo(-96, -330, -98, -460, -64, VITA + 4);
  p.closePath();
  riempi(ctx, p, col, { ombra: 14, luce: 9, linea: 6 });
  const T = toni(col);
  ctx.save(); ctx.clip(p); ctx.strokeStyle = T.ombra; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (const [a, b] of [[-30, -120], [20, 60], [50, 140]]) { ctx.beginPath(); ctx.moveTo(a, -300); ctx.quadraticCurveTo(a + 10 + sw * 0.5, -120, b + sw, 0); ctx.stroke(); }
  ctx.restore();
  paillettes(ctx, p, col, t, 1.6);
  if (def.lungo) {   // senza tacchi la stoffa avanza e fa la pozza per terra
    const z = new Path2D(); z.moveTo(-150, -34); z.bezierCurveTo(-290, -30, -330, 34, -210, 36); z.bezierCurveTo(-120, 64, -60, 26, 0, 48); z.bezierCurveTo(90, 70, 150, 34, 220, 42); z.bezierCurveTo(340, 30, 280, -30, 160, -34); z.quadraticCurveTo(0, -6, -150, -34); z.closePath();
    riempi(ctx, z, col, { ombra: 10, luce: 8, linea: 6 }); ctx.save(); ctx.strokeStyle = T.ombra; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (const x of [-190, -90, 40, 170]) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x + 30, 28, x + 74, 14); ctx.stroke(); } ctx.restore();
  }
  if (def.macchiata) {   // sugo e lenticchie sul vestito
    ctx.save(); ctx.clip(p); for (const [x, y, R] of [[-30, -330, 50], [34, -250, 38], [-20, -150, 30]]) { ctx.fillStyle = '#7a3f1c'; ctx.beginPath(); for (let i = 0; i <= 12; i++) { const a = i * Math.PI / 6, q = R * (i % 2 ? 0.75 : 1.1); ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.fill();
      for (let i = 0; i < 6; i++) { ctx.fillStyle = '#c48a4a'; ctx.beginPath(); ctx.ellipse(x + Math.cos(i * 2.2) * R * 0.6, y + Math.sin(i * 2.2) * R * 0.6, 10, 6, i, 0, 7); ctx.fill(); } } ctx.restore();
  }
}

// scarpe viste di 3/4: sneaker bianche chunky o décolleté col tacco a spillo
function scarpa(ctx, x, y, lato, def, t) {
  const tipo = def.scarpe || 'sneaker', dx = lato * 8;
  if (tipo === 'infradito') { infradito(ctx, x, y + 6, lato, def.colPelle || PELLI[def.pelle ?? 1], def.colScarpe); return; }
  if (tipo === 'pattini') { pattino(ctx, x, y + 12, lato); return; }
  if (tipo === 'tacchi') {
    const col = def.colScarpe || '#1a1418';
    const tac = new Path2D(); tac.moveTo(x - lato * 22 - 4, y - 30); tac.lineTo(x - lato * 22 + 4, y - 30); tac.lineTo(x - lato * 20 + 2, y + 4); tac.lineTo(x - lato * 20 - 2, y + 4); tac.closePath();
    riempi(ctx, tac, col, { ombra: 2, luce: 0, linea: 3 });
    const p = new Path2D();
    p.moveTo(x - 30 + dx, y - 28);
    p.bezierCurveTo(x - 30 + dx, y - 54, x + 24 + dx, y - 50, x + 36 + dx + lato * 10, y - 8);
    p.quadraticCurveTo(x + 40 + dx + lato * 14, y + 4, x + 20 + dx, y);
    p.quadraticCurveTo(x - 20 + dx, y - 10, x - 30 + dx, y - 28); p.closePath();
    riempi(ctx, p, col, { ombra: 6, luce: 5, linea: 4.5 });
    ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(x + 6 + dx, y - 30, 10, 4, -0.5, 0, 7); ctx.fill(); ctx.restore();
    return;
  }
  if (tipo === 'calzini') {   // calzini morbidi a righe
    const X = x + dx, p = new Path2D(); p.moveTo(X - 42, y); p.bezierCurveTo(X - 48, y - 66, X - 30, y - 78, X, y - 66); p.bezierCurveTo(X + 34, y - 62, X + 52, y - 34, X + 46, y); p.quadraticCurveTo(X, y + 9, X - 42, y); p.closePath();
    riempi(ctx, p, def.colCalze || '#ff5fa8', { ombra: 6, luce: 6, linea: 5 }); ctx.save(); ctx.clip(p); ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 9; for (const yy of [-52, -30, -8]) { ctx.beginPath(); ctx.moveTo(X - 60, y + yy); ctx.quadraticCurveTo(X, y + yy + 9, X + 60, y + yy); ctx.stroke(); } ctx.restore();
    return;
  }
  if (tipo === 'ciabatte') {   // ciabatte di pelo: musetto da coniglio, orecchie che ballonzolano
    const col = def.colCiabatte || '#ffb3c8', X = x + dx * 1.6, o = Math.sin(t * 3 + lato) * 0.08;
    for (const k of [-1, 1]) {
      const e = new Path2D(); e.ellipse(X + k * 20, y - 62, 11, 32, k * 0.28 + o, 0, 7); riempi(ctx, e, col, { ombra: 4, luce: 4, linea: 4.5 });
      const i = new Path2D(); i.ellipse(X + k * 20, y - 60, 5, 20, k * 0.28 + o, 0, 7); ctx.fillStyle = '#ff7fa2'; ctx.fill(i);
    }
    const p = new Path2D(); p.moveTo(X - 54, y + 2);
    p.bezierCurveTo(X - 66, y - 40, X - 34, y - 58, X, y - 56); p.bezierCurveTo(X + 34, y - 58, X + 66, y - 40, X + 54, y + 2); p.quadraticCurveTo(X, y + 12, X - 54, y + 2); p.closePath();
    riempi(ctx, p, col, { ombra: 8, luce: 7, linea: 5 });
    ctx.fillStyle = '#3a1420'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(X + k * 20, y - 28, 5.5, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#e0476e'; ctx.beginPath(); ctx.ellipse(X, y - 17, 7, 5, 0, 0, 7); ctx.fill();
    return;
  }
  const col = def.colScarpe || '#f4f1ea';
  const p = new Path2D();
  p.moveTo(x - 40 + dx, y - 10);
  p.bezierCurveTo(x - 44 + dx, y - 54, x - 24 + dx, y - 62, x + dx, y - 62);
  p.bezierCurveTo(x + 30 + dx, y - 62, x + 48 + dx, y - 44, x + 46 + dx, y - 10); p.closePath();
  riempi(ctx, p, col, { ombra: 6, luce: 5, linea: 4.5 });
  const s = new Path2D(); s.roundRect(x - 46 + dx, y - 18, 96, 24, 10);
  riempi(ctx, s, '#ffffff', { ombra: 4, luce: 0, linea: 4 });
  ctx.save(); ctx.strokeStyle = '#c9c2b6'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x - 14 + dx, y - 50 + i * 10); ctx.lineTo(x + 14 + dx, y - 50 + i * 10); ctx.stroke(); }
  ctx.restore();
}
