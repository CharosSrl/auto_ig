// PRESET storia2d — le due fazioni (reel del 2026-12-28, primo "Gli X si vestono meglio degli Y"): classico contro scientifico.
//   fondali: licei (le due porte una accanto all'altra), classico (biblioteca col busto e le colonne), scientifico (laboratorio)
//   {tipo: 'felpasola', x, y (a terra), s, col}  la felpa che resta in piedi da sola, con le mosche
import { riempi } from './persona.js';
const W = 1400, H = 2200, P0 = 1640;
export const FONT = (px, w = 900) => `${w} ${px}px Lato, "DejaVu Sans", sans-serif`;
export const SERIF = (px) => `900 ${px}px "DejaVu Serif", Georgia, serif`;
export const r = (x, y, w, h, rad = 0) => { const p = new Path2D(); p.roundRect(x, y, w, h, rad); return p; };
export const gr = (ctx, y0, y1, st) => { const g = ctx.createLinearGradient(0, y0, 0, y1); st.forEach(([k, c]) => g.addColorStop(k, c)); return g; };
export function alone(ctx, x, y, R, rgb, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - R, y - R, 2 * R, 2 * R);
}
export function raggio(ctx, a, b, c, d, rgb, k) {
  const g = ctx.createLinearGradient((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (c[0] + d[0]) / 2, (c[1] + d[1]) / 2);
  g.addColorStop(0, `rgba(${rgb},${k})`); g.addColorStop(0.6, `rgba(${rgb},${k * 0.45})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...d); ctx.lineTo(...c); ctx.closePath(); ctx.fill();
}
export function pulviscolo(ctx, t, x0, w, y0, h, n, rgb) {
  for (let i = 0; i < n; i++) {
    const x = x0 + (i * 211 + t * 16) % w, y = y0 + (i * 137 + Math.sin(t * 0.7 + i) * 40 + t * 10) % h, a = 0.2 + 0.6 * Math.max(0, Math.sin(t * 2.6 + i * 1.9));
    ctx.fillStyle = `rgba(${rgb},${a})`; ctx.beginPath(); ctx.arc(x, y, 3 + (i % 3) * 1.7, 0, 7); ctx.fill();
  }
}
export function pavimento(ctx, a, b, x0 = 0, x1 = W) {
  ctx.save(); ctx.beginPath(); ctx.rect(x0, P0, x1 - x0, H - P0); ctx.clip();
  ctx.fillStyle = gr(ctx, P0, H, [[0, a], [1, b]]); ctx.fillRect(x0, P0, x1 - x0, H - P0);
  ctx.strokeStyle = 'rgba(20,10,30,0.22)'; ctx.lineWidth = 4;
  for (let i = -8; i < 9; i++) { ctx.beginPath(); ctx.moveTo(700 + i * 120, P0); ctx.lineTo(700 + i * 290, H); ctx.stroke(); }
  for (const y of [70, 180, 340]) { ctx.beginPath(); ctx.moveTo(0, P0 + y); ctx.lineTo(W, P0 + y); ctx.stroke(); }
  ctx.restore();
}
export function colonna(ctx, x, y0, y1, w, col = '#e8d6b8') {
  const f = new Path2D(); f.moveTo(x - w * 0.42, y0 + 60); f.quadraticCurveTo(x - w * 0.56, (y0 + y1) / 2, x - w * 0.5, y1 - 50); f.lineTo(x + w * 0.5, y1 - 50); f.quadraticCurveTo(x + w * 0.56, (y0 + y1) / 2, x + w * 0.42, y0 + 60); f.closePath();
  riempi(ctx, f, col, { ombra: 14, luce: 10, linea: 6 });
  ctx.save(); ctx.clip(f); ctx.strokeStyle = 'rgba(120,70,60,0.4)'; ctx.lineWidth = 5; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x + i * w * 0.18, y0 + 60); ctx.lineTo(x + i * w * 0.21, y1); ctx.stroke(); } ctx.restore();
  riempi(ctx, r(x - w * 0.62, y1 - 54, w * 1.24, 28, 8), col, { ombra: 6, luce: 5, linea: 5 }); riempi(ctx, r(x - w * 0.72, y1 - 28, w * 1.44, 30, 4), col, { ombra: 6, luce: 5, linea: 5 });
  riempi(ctx, r(x - w * 0.5, y0 + 38, w, 28, 6), col, { ombra: 5, luce: 5, linea: 5 });
  for (const l of [-1, 1]) { const c = new Path2D(); c.arc(x + l * w * 0.5, y0 + 36, w * 0.17, 0, 7); riempi(ctx, c, col, { ombra: 5, luce: 5, linea: 5 }); ctx.save(); ctx.strokeStyle = '#9a6a58'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x + l * w * 0.5, y0 + 36, w * 0.08, 0, 5); ctx.stroke(); ctx.restore(); }
  riempi(ctx, r(x - w * 0.7, y0, w * 1.4, 28, 4), col, { ombra: 5, luce: 5, linea: 5 });
}
// busto di poeta antico con la barba (marmo, inventato)
function bustoMarmo(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const M = '#efe9ee', o = { ombra: 10, luce: 8, linea: 5 };
  riempi(ctx, r(-90, -50, 180, 50, 6), '#d9c2a0', o);
  let p = new Path2D(); p.moveTo(-120, -110); p.bezierCurveTo(-110, -200, -50, -210, -44, -250); p.lineTo(44, -250); p.bezierCurveTo(50, -210, 110, -200, 120, -110); p.quadraticCurveTo(0, -20, -120, -110); p.closePath(); riempi(ctx, p, M, o);
  p = new Path2D(); p.ellipse(0, -330, 76, 100, 0, 0, 7); riempi(ctx, p, M, o);
  p = new Path2D(); p.moveTo(-74, -320); for (let i = 0; i <= 6; i++) p.quadraticCurveTo(-84 + i * 25, -230 - Math.abs(3 - i) * 14 + 40, -62 + i * 23, -236 - Math.abs(3 - i) * 18 + 30); p.lineTo(74, -320); p.quadraticCurveTo(0, -270, -74, -320); p.closePath(); riempi(ctx, p, '#dcd3e0', o);
  for (let i = 0; i < 7; i++) { p = new Path2D(); p.arc(-72 + i * 24, -400 - Math.sin(i / 6 * Math.PI) * 34, 24, 0, 7); riempi(ctx, p, '#dcd3e0', { ombra: 6, luce: 5, linea: 4 }); }
  ctx.strokeStyle = '#8a7a94'; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (const l of [-1, 1]) { ctx.beginPath(); ctx.moveTo(l * 14, -352); ctx.lineTo(l * 48, -358); ctx.stroke(); ctx.beginPath(); ctx.arc(l * 30, -338, 10, 0, Math.PI); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, -340); ctx.lineTo(8, -306); ctx.lineTo(-6, -304); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -266, 14, Math.PI, 0); ctx.stroke(); ctx.restore();
}
function atomo(ctx, x, y, R, t, col = '#7ff5ff') {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = col; ctx.lineWidth = R * 0.07; ctx.shadowColor = col; ctx.shadowBlur = 26;
  for (let i = 0; i < 3; i++) { ctx.save(); ctx.rotate(i * Math.PI / 3); ctx.beginPath(); ctx.ellipse(0, 0, R, R * 0.36, 0, 0, 7); ctx.stroke(); const a = t * 3 + i * 2; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(Math.cos(a) * R, Math.sin(a) * R * 0.36, R * 0.1, 0, 7); ctx.fill(); ctx.restore(); }
  ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(0, 0, R * 0.17, 0, 7); ctx.fill(); ctx.restore();
}
export function insegna(ctx, testo, x, y, px, col, font) {
  ctx.save(); ctx.font = font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.shadowColor = col; ctx.shadowBlur = 34; ctx.strokeStyle = col; ctx.lineWidth = px * 0.16; ctx.strokeText(testo, x, y); ctx.shadowBlur = 0; ctx.fillStyle = '#fffdf2'; ctx.fillText(testo, x, y); ctx.restore();
}

export function licei(ctx, t) {
  // sinistra: marmo caldo; destra: metallo e vetro freddo
  ctx.fillStyle = gr(ctx, 0, P0, [[0, '#5a2f52'], [0.6, '#a8584e'], [1, '#c97a4e']]); ctx.fillRect(0, 0, 700, P0);
  ctx.fillStyle = 'rgba(255,235,200,0.07)'; for (let j = 0; j < 16; j++) for (let i = 0; i < 5; i++) ctx.fillRect(i * 180 - (j % 2) * 90, j * 104, 172, 96);
  ctx.fillStyle = gr(ctx, 0, P0, [[0, '#101a44'], [0.6, '#1c4270'], [1, '#23608a']]); ctx.fillRect(700, 0, 700, P0);
  ctx.strokeStyle = 'rgba(140,230,255,0.13)'; ctx.lineWidth = 3; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(700 + i * 90, 0); ctx.lineTo(700 + i * 90, P0); ctx.stroke(); } for (let j = 0; j < 19; j++) { ctx.beginPath(); ctx.moveTo(700, j * 90); ctx.lineTo(W, j * 90); ctx.stroke(); }
  // porta del classico: frontone, colonne, dentro è tutto oro
  ctx.fillStyle = gr(ctx, 620, P0, [[0, '#fff3c4'], [0.6, '#ffc861'], [1, '#e88a3e']]); ctx.fillRect(150, 620, 400, P0 - 620); alone(ctx, 350, 1000, 380, '255,250,215', 0.9);
  for (let j = 0; j < 4; j++) { ctx.fillStyle = 'rgba(150,70,40,0.4)'; ctx.fillRect(210, 800 + j * 170, 280, 12); for (let i = 0; i < 9; i++) ctx.fillRect(216 + i * 31, 800 + j * 170 - 70 - (i * 7) % 40, 22, 70 + (i * 7) % 40); }
  colonna(ctx, 120, 580, P0 + 6, 120); colonna(ctx, 580, 580, P0 + 6, 120);
  riempi(ctx, r(20, 500, 660, 86, 6), '#e8d6b8', { ombra: 10, luce: 8, linea: 6 });
  const f = new Path2D(); f.moveTo(0, 500); f.lineTo(350, 300); f.lineTo(700, 500); f.closePath(); riempi(ctx, f, '#f0dfc2', { ombra: 12, luce: 9, linea: 7 });
  insegna(ctx, 'CLASSICO', 350, 545, 74, '#a8352e', SERIF(74)); ctx.save(); ctx.fillStyle = '#a8352e'; ctx.font = SERIF(80); ctx.textAlign = 'center'; ctx.fillText('Ω', 350, 462); ctx.restore();
  // porta dello scientifico: scorrevole di vetro, luce azzurra, atomo che gira
  riempi(ctx, r(820, 590, 460, 1056, 14), '#5a6a90', { ombra: 10, luce: 8, linea: 7 });
  ctx.fillStyle = gr(ctx, 620, P0, [[0, '#e6ffff'], [0.5, '#7fe8f4'], [1, '#2f9ac0']]); ctx.fillRect(850, 620, 400, P0 - 620); alone(ctx, 1050, 980, 360, '240,255,255', 0.9);
  ctx.fillStyle = 'rgba(20,80,120,0.4)'; ctx.font = FONT(56, 700); ctx.textAlign = 'center'; ['a² + b²', 'x = −b ± √Δ', 'F = m·a', 'π ≈ 3,14', '∫ f(x) dx'].forEach((s, i) => ctx.fillText(s, 1050 + (i % 2 ? 20 : -20), 760 + i * 130));
  riempi(ctx, r(850, 620, 40, P0 - 620), '#8a9ac0', { ombra: 6, luce: 5, linea: 5 }); riempi(ctx, r(1210, 620, 40, P0 - 620), '#8a9ac0', { ombra: 6, luce: 5, linea: 5 });
  riempi(ctx, r(740, 490, 620, 104, 14), '#17204a', { ombra: 8, luce: 6, linea: 6 }); insegna(ctx, 'SCIENTIFICO', 1050, 544, 74, '#1fb6d8', FONT(74)); atomo(ctx, 1050, 390, 84, t);
  pavimento(ctx, '#c98a5a', '#5a3048', 0, 700); pavimento(ctx, '#3a6a94', '#1a2450', 700, W);
  // la linea di confine
  ctx.fillStyle = '#ffd23f'; ctx.fillRect(692, 0, 16, P0); const q = new Path2D(); q.moveTo(692, P0); q.lineTo(708, P0); q.lineTo(730, H); q.lineTo(670, H); q.closePath(); ctx.fill(q);
}

export function classico(ctx, t) {
  ctx.fillStyle = gr(ctx, 0, P0, [[0, '#3a1f3e'], [0.6, '#7a3a48'], [1, '#8f4a44']]); ctx.fillRect(0, 0, W, P0);
  // finestra ad arco: il sole entra a fasci
  const a = new Path2D(); a.moveTo(70, 1060); a.lineTo(70, 520); a.arc(300, 520, 230, Math.PI, 0); a.lineTo(530, 1060); a.closePath(); riempi(ctx, a, '#e8d6b8', { ombra: 10, luce: 8, linea: 7 });
  const b = new Path2D(); b.moveTo(104, 1030); b.lineTo(104, 520); b.arc(300, 520, 196, Math.PI, 0); b.lineTo(496, 1030); b.closePath(); ctx.save(); ctx.clip(b); ctx.fillStyle = gr(ctx, 320, 1030, [[0, '#ff8f6a'], [0.6, '#ffd070'], [1, '#fff2b8']]); ctx.fillRect(100, 300, 400, 740); alone(ctx, 300, 700, 300, '255,252,220', 1);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = '#8a4a4e'; ctx.beginPath(); ctx.ellipse(120 + i * 95, 1040, 34, 130 + (i % 2) * 60, 0, 0, 7); ctx.fill(); } ctx.restore();
  for (const x of [230, 354]) riempi(ctx, r(x, 340, 14, 690), '#e8d6b8', { ombra: 3, luce: 3, linea: 4 }); riempi(ctx, r(100, 700, 400, 14), '#e8d6b8', { ombra: 3, luce: 3, linea: 4 });
  // libreria piena
  riempi(ctx, r(740, 330, 640, 1316, 10), '#6a3526', { ombra: 12, luce: 9, linea: 7 });
  const C = ['#b8323a', '#2f6f5e', '#d9a23f', '#3a4a8a', '#8a4a7a', '#e8d6b8'];
  for (let j = 0; j < 5; j++) { const y = 370 + j * 250; ctx.fillStyle = '#35161a'; ctx.fillRect(770, y, 580, 220); let x = 776, i = 0; while (x < 1310) { const w = 30 + (i * 17 + j * 11) % 26, h = 140 + (i * 37 + j * 23) % 66; if (!(j === 1 && x > 900 && x < 1200)) { riempi(ctx, r(x, y + 220 - h, w, h, 3), C[(i + j * 2) % 6], { ombra: 6, luce: 4, linea: 3 }); ctx.fillStyle = 'rgba(255,220,140,0.75)'; ctx.fillRect(x + 5, y + 244 - h, w - 10, 6); } x += w + 3; i++; } riempi(ctx, r(750, y + 218, 620, 24, 4), '#8a4a30', { ombra: 5, luce: 5, linea: 5 }); }
  bustoMarmo(ctx, 1050, 842, 0.46);
  colonna(ctx, 630, 300, P0 + 4, 130);
  riempi(ctx, r(80, 1150, 440, 200, 8), '#1f4a40', { ombra: 6, luce: 5, linea: 8 }); ctx.fillStyle = '#f4f1e2'; ctx.font = SERIF(54); ctx.textAlign = 'center'; ctx.fillText('rosa, rosae,', 300, 1238); ctx.fillText('rosae, aiuto', 300, 1308);
  pavimento(ctx, '#9a5a44', '#3e2036'); riempi(ctx, r(-20, P0 - 26, W + 40, 30), '#4a2026', { ombra: 4, luce: 4, linea: 5 });
}

export function scientifico(ctx, t) {
  ctx.fillStyle = gr(ctx, 0, P0, [[0, '#0f1a44'], [0.6, '#1d4a74'], [1, '#24648a']]); ctx.fillRect(0, 0, W, P0);
  riempi(ctx, r(90, 330, 860, 560, 14), '#8a9ac0', { ombra: 9, luce: 8, linea: 7 }); ctx.fillStyle = gr(ctx, 356, 864, [[0, '#17443f'], [1, '#12342f']]); ctx.fillRect(116, 356, 808, 508);
  ctx.fillStyle = '#f4f1e2'; ctx.textAlign = 'center'; ctx.font = FONT(66); ctx.fillText('1 felpa × 200 giorni', 520, 460); ctx.font = FONT(58, 700); ctx.fillText('nero + blu = ?', 520, 580);
  ctx.strokeStyle = '#ffe07a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(520, 562, 250, 62, -0.02, 0.2, 6.6); ctx.stroke(); ctx.fillStyle = '#9fe8ff'; ctx.font = FONT(48, 700); ctx.fillText('√(jeans²) = jeans', 520, 700); ctx.fillText('π  Δx  ∫  Σ  ∞', 520, 800);
  atomo(ctx, 1170, 500, 140, t);
  riempi(ctx, r(1010, 780, 340, 24, 6), '#8a9ac0', { ombra: 5, luce: 5, linea: 5 });
  const V = ['#6fffb0', '#ff6fae', '#ffd23f']; V.forEach((c, i) => { const x = 1064 + i * 112, y = 780; alone(ctx, x, y - 46, 110, i === 0 ? '110,255,180' : i === 1 ? '255,110,170' : '255,210,70', 0.6); const p = new Path2D(); p.moveTo(x - 14, y - 150); p.lineTo(x + 14, y - 150); p.lineTo(x + 14, y - 92); p.lineTo(x + 46, y - 8); p.lineTo(x - 46, y - 8); p.lineTo(x - 14, y - 92); p.closePath(); riempi(ctx, p, '#dff6ff', { ombra: 6, luce: 5, linea: 5 }); ctx.save(); ctx.clip(p); ctx.fillStyle = c; ctx.fillRect(x - 60, y - 66, 120, 70); for (let k = 0; k < 5; k++) { const u = (t * 0.8 + k * 0.23) % 1; ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(x - 20 + k * 10, y - 10 - u * 60, 5, 0, 7); ctx.fill(); } ctx.restore(); });
  // bancone col computer e la calcolatrice
  riempi(ctx, r(-20, 1180, W + 40, 460), '#2f5f8a', { ombra: 16, luce: 8, linea: 7 }); for (let i = 0; i < 5; i++) { riempi(ctx, r(i * 290 - 10, 1240, 266, 370, 8), '#3f78a4', { ombra: 10, luce: 7, linea: 5 }); riempi(ctx, r(i * 290 + 90, 1280, 66, 16, 8), '#cfe0f0', { ombra: 3, luce: 2, linea: 4 }); }
  riempi(ctx, r(-20, 1140, W + 40, 46, 8), '#dfeaf4', { ombra: 8, luce: 6, linea: 6 });
  alone(ctx, 250, 1020, 300, '110,240,255', 0.5); riempi(ctx, r(90, 930, 320, 200, 12), '#1a2240', { ombra: 8, luce: 6, linea: 6 }); ctx.fillStyle = '#7ff0ff'; ctx.fillRect(108, 948, 284, 160); ctx.strokeStyle = '#d3264a'; ctx.lineWidth = 9; ctx.beginPath(); for (let x = 0; x < 270; x += 6) ctx.lineTo(114 + x, 1028 + Math.sin(x * 0.05 + t * 5) * 50); ctx.stroke();
  riempi(ctx, r(1130, 960, 150, 190, 14), '#ff8a3c', { ombra: 10, luce: 8, linea: 6 }); riempi(ctx, r(1148, 980, 114, 44, 6), '#cfe8c0', { ombra: 0, luce: 0, linea: 4 }); ctx.fillStyle = '#20301a'; ctx.font = FONT(34); ctx.fillText('ERROR', 1205, 1014); for (let i = 0; i < 12; i++) riempi(ctx, r(1150 + (i % 4) * 29, 1040 + Math.floor(i / 4) * 32, 22, 22, 4), '#fff3d6', { ombra: 3, luce: 0, linea: 3 });
  for (const x of [320, 1000]) { riempi(ctx, r(x - 190, 160, 380, 34, 8), '#59678a', { ombra: 5, luce: 5, linea: 5 }); ctx.fillStyle = '#f0ffff'; ctx.fill(r(x - 176, 192, 352, 18, 9)); alone(ctx, x, 200, 320, '180,245,255', 0.6); }
  pavimento(ctx, '#3a6a94', '#161e46'); riempi(ctx, r(-20, P0 - 26, W + 40, 30), '#101a3c', { ombra: 4, luce: 4, linea: 5 });
}

// la felpa che resta in piedi da sola: puzza verde, mosche; ritta e vuota (dentro il cappuccio è buio)
export function felpasola(ctx, o, t) {
  const s = o.s || 1, col = o.col || '#7c8f5a';
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(10,5,20,0.35)'; ctx.beginPath(); ctx.ellipse(0, 0, 200, 26, 0, 0, 7); ctx.fill();
  alone(ctx, 0, -230, 420, '170,255,90', 0.3 + 0.08 * Math.sin(t * 3));
  ctx.rotate(Math.sin(t * 2.2) * 0.018);
  const F = { ombra: 13, luce: 9, linea: 7 };
  for (const l of [-1, 1]) { const m = new Path2D(); m.moveTo(l * 96, -372); m.bezierCurveTo(l * 190, -350, l * 214, -210, l * 206, -96); m.lineTo(l * 140, -92); m.bezierCurveTo(l * 142, -180, l * 130, -230, l * 96, -260); m.closePath(); riempi(ctx, m, col, F); riempi(ctx, r(l > 0 ? 134 : -212, -110, 78, 36, 10), '#5e6e42', { ombra: 5, luce: 4, linea: 6 }); }
  const b = new Path2D(); b.moveTo(-52, -404); b.bezierCurveTo(-120, -396, -150, -360, -148, -300); b.bezierCurveTo(-142, -180, -140, -90, -146, -6); b.quadraticCurveTo(0, 12, 146, -6); b.bezierCurveTo(140, -90, 142, -180, 148, -300); b.bezierCurveTo(150, -360, 120, -396, 52, -404); b.closePath(); riempi(ctx, b, col, F);
  riempi(ctx, r(-142, -34, 284, 34, 8), '#5e6e42', { ombra: 6, luce: 4, linea: 6 });
  const ta = new Path2D(); ta.moveTo(-66, -170); ta.lineTo(66, -170); ta.lineTo(98, -54); ta.lineTo(-98, -54); ta.closePath(); riempi(ctx, ta, col, { ombra: 8, luce: 6, linea: 6 });
  // cappuccio su, dentro è vuoto
  const c = new Path2D(); c.moveTo(-104, -376); c.bezierCurveTo(-140, -500, -86, -596, 0, -600); c.bezierCurveTo(86, -596, 140, -500, 104, -376); c.quadraticCurveTo(0, -330, -104, -376); c.closePath(); riempi(ctx, c, col, F);
  const d = new Path2D(); d.ellipse(0, -466, 66, 90, 0, 0, 7); riempi(ctx, d, '#1a1424', { ombra: 0, luce: 0, linea: 7 });
  ctx.strokeStyle = '#f4ecdc'; ctx.lineWidth = 8; ctx.lineCap = 'round'; for (const l of [-1, 1]) { ctx.beginPath(); ctx.moveTo(l * 34, -372); ctx.quadraticCurveTo(l * 46, -310, l * 36, -256 + Math.sin(t * 3 + l) * 5); ctx.stroke(); }
  // macchie: sugo e penna
  ctx.fillStyle = '#c8452f'; for (const [x, y, q] of [[-66, -268, 19], [-42, -248, 9], [74, -210, 13]]) { ctx.beginPath(); ctx.arc(x, y, q, 0, 7); ctx.fill(); } ctx.strokeStyle = '#2b3fae'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(40, -310); ctx.lineTo(64, -292); ctx.lineTo(50, -276); ctx.lineTo(80, -262); ctx.stroke();
  for (let i = 0; i < 4; i++) { const u = (t * 0.45 + i / 4) % 1; ctx.globalAlpha = 0.85 * Math.sin(u * Math.PI); ctx.strokeStyle = '#b8f05a'; ctx.lineWidth = 13; ctx.beginPath(); for (let k = 0; k < 9; k++) ctx.lineTo(-190 + i * 127 + Math.sin(k * 0.9 + t * 4 + i) * 16, -400 - u * 170 - k * 17); ctx.stroke(); } ctx.globalAlpha = 1;
  for (let i = 0; i < 4; i++) { const g = t * (3 + i * 0.6) + i * 1.7, x = Math.cos(g) * (170 + i * 18), y = -470 + Math.sin(g * 1.4) * 130; ctx.fillStyle = 'rgba(235,245,255,0.85)'; for (const l of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + l * 10, y - 9, 11, 6 + 3 * Math.sin(t * 50), l * 0.5, 0, 7); ctx.fill(); } ctx.fillStyle = '#16101e'; ctx.beginPath(); ctx.ellipse(x, y, 11, 8, 0, 0, 7); ctx.fill(); }
  ctx.restore();
}

export function luciLicei(ctx, nome, t) {
  const v = 1 + 0.08 * Math.sin(t * 1.4);
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = nome === 'classico' ? '#d4b8c4' : nome === 'scientifico' ? '#b4c2e2' : '#c8bcd8'; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter';
  if (nome === 'licei') {
    raggio(ctx, [190, 700], [510, 700], [-120, 2150], [700, 2150], '255,200,100', 0.42 * v); raggio(ctx, [890, 700], [1210, 700], [700, 2150], [1520, 2150], '90,225,255', 0.4 * v);
    raggio(ctx, [640, 0], [760, 0], [460, 1950], [940, 1950], '255,236,200', 0.4 * v); alone(ctx, 705, 1150, 330, '255,220,190', 0.24);   // faro su chi giudica, al centro
    pulviscolo(ctx, t, 40, 620, 600, 1200, 34, '255,226,150'); pulviscolo(ctx, t, 720, 620, 600, 1200, 34, '170,245,255');
  } else if (nome === 'classico') {
    for (const [x, w] of [[110, 110], [250, 100], [380, 110]]) raggio(ctx, [x, 420], [x + w, 420], [x + 420, 1950], [x + 800, 1950], '255,206,120', 0.42 * v);
    pulviscolo(ctx, t, 90, 1250, 420, 1250, 60, '255,232,170');
  } else {
    for (const x of [320, 1000]) raggio(ctx, [x - 170, 205], [x + 170, 205], [x - 420, 1900], [x + 420, 1900], '130,235,255', 0.32 * v);
    alone(ctx, 1170, 500, 420, '110,240,255', 0.16); pulviscolo(ctx, t, 90, 1250, 300, 1300, 40, '180,245,255');
  }
  ctx.restore();
}
