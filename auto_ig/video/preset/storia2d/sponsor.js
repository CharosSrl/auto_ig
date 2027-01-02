// PRESET storia2d — LA CLIP DELL'APP nel formato vs (Antonio, 2027-01-02: "subito dopo l'introduzione, sempre breve di 3 secondi,
// prima di cominciare con lo sviluppo… video sponsorizzato dall'app Cintre"). Parte fissa di ogni vs.
//   camera: {tipo: 'quadro', quadro: 'sponsor', a: 'single1', b: 'fid1' (ricette delle due fazioni), capi: [due capi veri],
//            eventi: [{fai: 'vola', parola: 'abbina'}, {fai: 'offesi', parola: 'meglio'}]}
// Palco da televendita: sipario, riflettori, insegna PUBBLICITÀ, il telefono con lo screenshot vero sale dal pavimento, i capi
// escono dallo schermo, le due fazioni ai lati prima guardano e poi si offendono.
import { persona, riempi } from './persona.js';
import { RICETTE } from './ricette.js';
import { r, alone, raggio } from './licei.js';
import { W, H, TAU, cl, out, pop, rnd, lin, con, testo, capo, stelline, schermata } from './cinema.js';

// dove sta ogni capo nello screenshot del guardaroba, in frazioni della larghezza dello schermo
const NELLO_SCHERMO = { blazer_salvia: [0.49, 0.83], decollete_bordeaux: [0.18, 1.14], maglione_verde: [0.83, 1.47], cappotto_bordeaux: [0.18, 0.83], abito_petrolio: [0.83, 1.14] };
export function sponsor(ctx, q, T) {
  const { t, c } = T, v = T.da('vola'), f = T.da('offesi'), e = pop(c / 0.45), luce = (g) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; g(); ctx.restore(); };
  // sipario che si muove, mantovana, pavimento lucido
  ctx.fillStyle = '#5a0f2e'; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 12; i++) { const x = i * 96 - 20, w = Math.sin(t * 1.4 + i * 0.8) * 9, p = new Path2D(); p.moveTo(x, 0); p.bezierCurveTo(x + 20 + w, 500, x - 14 + w, 900, x + 6 + w, 1400); p.lineTo(x + 104 + w, 1400); p.bezierCurveTo(x + 84 + w, 900, x + 118 + w, 500, x + 98, 0); p.closePath(); riempi(ctx, p, i % 2 ? '#a81d4a' : '#c02a5a', { ombra: 24, luce: 14, linea: 0 }); }
  ctx.fillStyle = lin(ctx, 0, 1390, 0, H, '#ff9a5a', '#8a2a5e', '#35103e'); ctx.fillRect(0, 1390, W, H); ctx.fillStyle = '#ffd98a'; ctx.fillRect(0, 1384, W, 12);
  luce(() => { for (let i = 0; i < 4; i++) { const a = Math.sin(t * 1.5 + i * 1.5) * 170; raggio(ctx, [90 + i * 300, -20], [150 + i * 300, -20], [-60 + i * 300 + a, 1650], [260 + i * 300 + a, 1650], ['255,210,120', '255,120,170', '130,190,255', '255,210,120'][i], 0.3); } alone(ctx, 540, 820, 760, '255,220,150', 0.45); });
  // insegna con le lampadine che girano
  con(ctx, 540, 0, 1, () => { ctx.strokeStyle = '#3a1030'; ctx.lineWidth = 9; for (const x of [-260, 260]) { ctx.beginPath(); ctx.moveTo(x, -10); ctx.lineTo(x, 130); ctx.stroke(); } riempi(ctx, r(-390, 120, 780, 180, 34), '#2a1446', { ombra: 12, luce: 9, linea: 9 }); testo(ctx, 'PUBBLICITÀ', 0, 242, 104, '#ffe9a8', { peso: 900, al: 'center' });
    for (let i = 0; i < 30; i++) { const k = i / 30 * 1920, [x, y] = k < 740 ? [-370 + k, 138] : k < 880 ? [370, 138 + k - 740] : k < 1620 ? [370 - (k - 880), 282] : [-370, 282 - (k - 1620) * 0.48], on = (i + Math.floor(t * 8)) % 3 === 0; ctx.fillStyle = on ? '#fff6c8' : '#d8902e'; ctx.beginPath(); ctx.arc(x, y, 11, 0, TAU); ctx.fill(); if (on) luce(() => alone(ctx, x, y, 54, '255,220,120', 0.8)); } }, Math.sin(t * 1.6) * 0.012);
  // il telefono sale dal pavimento (schermo vero dell'app)
  const w = 430, h = 880, x = 540 - w / 2, y = 400 + 1000 * (1 - e) + Math.sin(t * 2) * 6, px = (n) => { const a = NELLO_SCHERMO[n] || [0.5, 0.8]; return [x + a[0] * w, y + a[1] * w]; };
  riempi(ctx, (() => { const p = new Path2D(); p.ellipse(540, 1424, 300, 50, 0, 0, TAU); return p; })(), '#ffc44a', { ombra: 10, luce: 8, linea: 8 });
  const fz = r(x - 18, y - 18, w + 36, h + 36, 74); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1424); ctx.clip(); ctx.save(); ctx.shadowColor = 'rgba(20,0,30,0.6)'; ctx.shadowBlur = 50; ctx.fillStyle = '#17101a'; ctx.fill(fz); ctx.restore(); ctx.strokeStyle = '#8a7a9a'; ctx.lineWidth = 5; ctx.stroke(fz);
  ctx.save(); ctx.clip(r(x, y, w, h, 58)); schermata(ctx, 'guardaroba', x, y, w); if (v >= 0) { ctx.fillStyle = `rgba(40,8,26,${0.45 * cl(v / 0.25)})`; ctx.fillRect(x, y, w, h); } const g = (c * 700) % 1500 - 300; ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.moveTo(x + g, y); ctx.lineTo(x + g + 110, y); ctx.lineTo(x + g - 190, y + h); ctx.lineTo(x + g - 300, y + h); ctx.fill(); ctx.restore(); ctx.restore();
  // le due fazioni ai lati
  const off = f >= 0, guarda = { t, posa: off ? 'conserte' : 'fermo', espr: off ? 'schifata' : 'sorpresa' };
  for (const [chi, l] of [[q.a, -1], [q.b, 1]]) if (chi) con(ctx, 540 + l * (385 + 260 * (1 - out((c - 0.1) / 0.45))), 1560 + (off && f < 0.3 ? -40 * Math.sin(f / 0.3 * Math.PI) : 0), 0.66, () => persona(ctx, 0, 0, 1, RICETTE[chi] || {}, { ...guarda, t: t + l, sguardo: off ? [l, 0.1] : [-l, -0.1] }));
  // i due capi veri escono dallo schermo e si abbinano
  const [A, B] = q.capi || ['blazer_salvia', 'decollete_bordeaux']; if (v >= 0) { const a = out(v / 0.45), b = out((v - 0.14) / 0.45), [ax, ay] = px(A), [bx, by] = px(B); luce(() => alone(ctx, 540, 800, 520, '255,255,255', 0.5 * a)); capo(ctx, A, ax + (540 - ax) * a, ay + (680 - ay) * a + Math.sin(t * 3) * 7, 110 + 380 * a, (1 - a) * 0.7); if (b > 0) capo(ctx, B, bx + (540 - bx) * b, by + (1090 - by) * b + Math.sin(t * 3 + 1) * 7, 90 + 270 * b, (1 - b) * -0.9); stelline(ctx, v); }
  for (let i = 0; i < 40; i++) { const yy = (rnd(i + 3) * 2100 + t * (150 + rnd(i) * 190)) % 2100 - 90; con(ctx, rnd(i) * W + Math.sin(t * 2 + i) * 26, yy, 1, () => { ctx.fillStyle = ['#ffd23f', '#ff7fa0', '#8fe0ff', '#fff'][i % 4]; ctx.fillRect(-9, -6, 18, 12 * Math.abs(Math.cos(t * 4 + i)) + 2); }, t * 3 + i); }
}
