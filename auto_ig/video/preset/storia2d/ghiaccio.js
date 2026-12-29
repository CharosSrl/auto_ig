// PRESET storia2d — la pista di pattinaggio (reel del 2026-12-26): set `pista` e i capi da freddo per la protagonista.
// Luce d'atmosfera: notte blu, neon che sfarfalla riflesso sul ghiaccio, lucine, chiosco caldo, neve che luccica.
//   capi di lei: scarpe 'pattini' (anche per persona()), piumino: colore, sciarpa: colore, berretto: colore, guanti: colore,
//   collant: colore, bagnata: 1 (aloni e gocce), fiato: true
//   persona: inMano 'telefono' (filma, con la lucina rossa)
import { riempi, capsula, ombraDi } from './persona.js';
const W = 1400, H = 2200, P0 = 1640;
const FONT = (px, w = 900) => `${w} ${px}px Lato, "DejaVu Sans", sans-serif`;
const r = (x, y, w, h, rad = 0) => { const p = new Path2D(); p.roundRect(x, y, w, h, rad); return p; };
const gr = (ctx, y0, y1, st) => { const g = ctx.createLinearGradient(0, y0, 0, y1); st.forEach(([k, c]) => g.addColorStop(k, c)); return g; };
function alone(ctx, x, y, R, rgb, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - R, y - R, 2 * R, 2 * R);
}
const COL = ['255,95,160', '95,210,255', '255,205,90', '150,255,170', '190,130,255'];
const neon = (t) => ((Math.sin(t * 25) > -0.88 || Math.sin(t * 2.7) < 0.4) ? 1 : 0.3);
function lucine(ctx, t, x0, y0, x1, y1, giu, n, k0) {
  ctx.strokeStyle = '#0a1028'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + giu * 2, x1, y1); ctx.stroke();
  for (let i = 1; i < n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, y = (1 - u) ** 2 * y0 + 2 * u * (1 - u) * ((y0 + y1) / 2 + giu * 2) + u * u * y1, c = COL[(i + k0) % 5], a = 0.6 + 0.4 * Math.sin(t * 3 + i * 1.9);
    alone(ctx, x, y + 14, 62, c, 0.6 * a); ctx.fillStyle = `rgb(${c})`; ctx.beginPath(); ctx.ellipse(x, y + 14, 10, 14, 0, 0, 7); ctx.fill(); }
}
export function pista(ctx, t) {
  ctx.fillStyle = gr(ctx, 0, P0, [[0, '#0a1236'], [0.6, '#24306e'], [1, '#4a4a92']]); ctx.fillRect(0, 0, W, P0);
  for (let i = 0; i < 50; i++) { ctx.fillStyle = `rgba(255,255,255,${0.3 + 0.4 * Math.sin(t * 2 + i)})`; ctx.beginPath(); ctx.arc((i * 193) % W, (i * 71) % 520, 2.5, 0, 7); ctx.fill(); }
  // palazzi con le finestre accese
  for (let i = 0; i < 6; i++) { const x = -30 + i * 245, h = 560 + (i * 137) % 260, y = P0 - 180 - h;
    riempi(ctx, r(x, y, 238, h + 180, 4), ['#3a2f6a', '#46356e', '#33356e'][i % 3], { ombra: 12, luce: 5, linea: 5 }); riempi(ctx, r(x - 10, y - 18, 258, 26, 4), '#1e1c48', { ombra: 4, luce: 3, linea: 4 });
    for (let a = 0; a < 3; a++) for (let b = 0; b < 6; b++) { ctx.fillStyle = (i * 3 + a * 5 + b * 2) % 5 < 3 ? '#ffcf78' : '#1f1f4c'; ctx.fill(r(x + 30 + a * 66, y + 46 + b * 100, 42, 60, 4)); } }
  // albero con le luci
  riempi(ctx, r(196, 1330, 48, 200), '#5a3524', { ombra: 6, luce: 4, linea: 5 });
  alone(ctx, 220, 1050, 480, '120,255,190', 0.2);
  for (let k = 0; k < 4; k++) { const y = 1380 - k * 155, w = 210 - k * 42, p = new Path2D(); p.moveTo(220, y - 270); p.quadraticCurveTo(220 + w * 0.5, y - 90, 220 + w, y); p.quadraticCurveTo(220, y + 44, 220 - w, y); p.quadraticCurveTo(220 - w * 0.5, y - 90, 220, y - 270); riempi(ctx, p, '#1f7a5a', { ombra: 14, luce: 8, linea: 6 });
    for (let i = 0; i < 6; i++) { const x = 220 - w * 0.75 + i * w * 0.3, yy = y - 24 + Math.sin(i * 2) * 16, c = COL[(i + k) % 5], a = 0.5 + 0.5 * Math.sin(t * 3.4 + i * 2 + k); alone(ctx, x, yy, 40, c, 0.7 * a); ctx.fillStyle = `rgb(${c})`; ctx.beginPath(); ctx.arc(x, yy, 10, 0, 7); ctx.fill(); } }
  const s = new Path2D(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, R = i % 2 ? 20 : 46; s.lineTo(220 + Math.cos(a) * R, 640 + Math.sin(a) * R); } s.closePath(); alone(ctx, 220, 640, 170, '255,220,120', 0.7); riempi(ctx, s, '#ffd23f', { ombra: 5, luce: 5, linea: 5 });
  // insegna al neon
  const on = neon(t); riempi(ctx, r(440, 560, 560, 250, 24), '#141338', { ombra: 8, luce: 5, linea: 7 }); for (const x of [500, 940]) riempi(ctx, r(x - 9, 810, 18, 640), '#141338', { ombra: 4, luce: 4, linea: 4 });
  alone(ctx, 720, 685, 520, '90,220,255', 0.38 * on); ctx.save(); ctx.globalAlpha = on; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  for (const [tx, y, f, c, b] of [['PISTA DI', 636, 84, '#ff5fb0', '#fff0f8'], ['GHIACCIO', 736, 98, '#4fdcff', '#effcff']]) { ctx.font = FONT(f); ctx.shadowColor = c; ctx.shadowBlur = 34; ctx.strokeStyle = c; ctx.lineWidth = 11; ctx.strokeText(tx, 720, y); ctx.shadowBlur = 0; ctx.fillStyle = b; ctx.fillText(tx, 720, y); } ctx.restore();
  // chiosco della cioccolata
  alone(ctx, 1230, 1230, 460, '255,170,80', 0.5);
  riempi(ctx, r(1060, 1060, 360, 460, 8), '#9a5330', { ombra: 12, luce: 8, linea: 7 }); ctx.fillStyle = '#ffe0a0'; ctx.fill(r(1096, 1130, 300, 220, 6));
  for (let i = 0; i < 4; i++) riempi(ctx, r(1112 + i * 68, 1292, 44, 52, 8), ['#e0476e', '#fff3d6', '#4aa3a0', '#ffb02e'][i], { ombra: 5, luce: 4, linea: 4 });
  for (let i = 0; i < 5; i++) { const p = r(1036 + i * 80, 1040, 82, 86, [0, 0, 36, 36]); riempi(ctx, p, i % 2 ? '#fff3d6' : '#d3264a', { ombra: 7, luce: 5, linea: 5 }); }
  riempi(ctx, r(1064, 960, 350, 78, 10), '#fff3d6', { ombra: 6, luce: 0, linea: 6 }); ctx.fillStyle = '#7a2a1a'; ctx.font = FONT(44); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText('CIOCCOLATA', 1236, 1014);
  lucine(ctx, t, -20, 420, 700, 470, 60, 12, 0); lucine(ctx, t, 700, 470, 1420, 400, 60, 12, 2);
  // balaustra
  riempi(ctx, r(-20, 1420, W + 40, 220, 0), '#e6f2ff', { ombra: 12, luce: 0, linea: 7 }); ctx.fillStyle = '#e0457a'; ctx.fillRect(-20, 1590, W + 40, 34);
  riempi(ctx, r(-20, 1404, W + 40, 30, 10), '#3a78d0', { ombra: 6, luce: 6, linea: 6 });
  for (let x = 170; x < W; x += 350) { ctx.fillStyle = 'rgba(40,60,120,0.28)'; ctx.fillRect(x, 1436, 6, 152); }
  ctx.fillStyle = '#2f5aa8'; ctx.font = FONT(54); ctx.fillText('NOLEGGIO PATTINI', 690, 1532);
  // ghiaccio: riflessi colorati, graffi delle lame
  ctx.fillStyle = gr(ctx, P0, H, [[0, '#cfeaff'], [0.4, '#93c4ee'], [1, '#4a6cb8']]); ctx.fillRect(0, P0, W, H - P0);
  ctx.save(); ctx.beginPath(); ctx.rect(0, P0, W, H - P0); ctx.clip(); ctx.globalCompositeOperation = 'lighter';
  for (const [x, c, a] of [[220, '90,255,190', 0.25], [620, '255,95,176', 0.34 * on], [860, '79,220,255', 0.4 * on], [1240, '255,180,90', 0.42]]) { ctx.save(); ctx.translate(x, P0 + 170); ctx.scale(0.4, 1); alone(ctx, 0, 0, 380, c, a); ctx.restore(); } ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineCap = 'round'; for (let i = 0; i < 16; i++) { const x = (i * 211) % 1400, y = P0 + 50 + (i * 83) % 470; ctx.lineWidth = 3 + i % 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 130, y - 26, x + 270, y + 12); ctx.stroke(); }
}
export function luciPista(ctx, t) {
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#c4c8f0'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
  alone(ctx, 720, 800, 900, '90,190,255', 0.13 * neon(t)); alone(ctx, 1330, 1250, 800, '255,160,80', 0.22); alone(ctx, 60, 1100, 600, '255,90,170', 0.12);
  ctx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 70; i++) { const v = 70 + (i * 37) % 90, y = ((i * 173 + t * v) % (H + 40)) - 20, x = (i * 97 + Math.sin(t + i) * 34 + 1400) % 1400; ctx.fillStyle = `rgba(255,255,255,${0.5 + 0.4 * Math.sin(t * 4 + i * 2)})`; ctx.beginPath(); ctx.arc(x, y, 3 + i % 4, 0, 7); ctx.fill(); }
  ctx.restore();
}

// --- capi -------------------------------------------------------------------------------------------------
export function pattino(ctx, x, y, lato, col = '#f7f4ff') {   // stivaletto coi lacci e la lama (y = suola)
  const X = x + lato * 6;
  riempi(ctx, r(X - 50, y + 4, 104, 10, 5), '#dfe9f5', { ombra: 3, luce: 3, linea: 4 }); for (const d of [-26, 26]) riempi(ctx, r(X + d - 6, y - 10, 12, 18), '#9fb0c8', { ombra: 2, luce: 0, linea: 3 });
  const p = new Path2D(); p.moveTo(X - 40, y - 6); p.bezierCurveTo(X - 46, y - 50, X - 40, y - 90, X - 42, y - 132); p.lineTo(X + 40, y - 132); p.bezierCurveTo(X + 36, y - 84, X + 58, y - 50, X + 52, y - 6); p.closePath(); riempi(ctx, p, col, { ombra: 8, luce: 6, linea: 5 });
  riempi(ctx, r(X - 46, y - 144, 90, 24, 11), '#e0457a', { ombra: 4, luce: 4, linea: 4 }); riempi(ctx, r(X - 44, y - 12, 100, 13, 5), '#3a2f4a', { ombra: 2, luce: 0, linea: 3 });
  ctx.save(); ctx.strokeStyle = '#e0457a'; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(X - 14, y - 106 + i * 20); ctx.lineTo(X + 16, y - 98 + i * 20); ctx.stroke(); } ctx.restore();
}
export function piumino(ctx, col, YS) {   // piumino corto e gonfio, chiuso, a salsicciotti
  const y1 = -462, n = 5, h = (y1 - (YS - 14)) / n;
  for (let i = n - 1; i >= 0; i--) { const y = YS - 14 + i * h, w = [112, 128, 126, 120, 112][i]; riempi(ctx, r(-w, y - 4, 2 * w, h + 10, 26), col, { ombra: 12, luce: 9, linea: 5.5 }); }
  ctx.save(); ctx.strokeStyle = ombraDi(col); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, YS); ctx.lineTo(0, y1); ctx.stroke(); ctx.fillStyle = '#f2c84b'; ctx.fillRect(-6, YS + 56, 12, 26); ctx.restore();
}
export function manicaPiumino(ctx, s0, g, m, col) {
  const P = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  for (const [a, b] of [[P(g, m, 0.42), P(g, m, 0.84)], [g, P(g, m, 0.5)], [P(s0, g, 0.45), g], [s0, P(s0, g, 0.55)]]) riempi(ctx, capsula(a, b, 40, 37), col, { ombra: 9, luce: 7, linea: 5.5 });
}
export function sciarpa(ctx, col, YS, t) {
  const sw = Math.sin(t * 2.4) * 8, c = new Path2D(); c.moveTo(34, YS + 6); c.lineTo(84, YS + 2); c.quadraticCurveTo(92 + sw, YS + 90, 82 + sw, YS + 178); c.lineTo(32 + sw, YS + 180); c.closePath(); riempi(ctx, c, col, { ombra: 8, luce: 6, linea: 5 });
  ctx.save(); ctx.strokeStyle = ombraDi(col); ctx.lineWidth = 6; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(38 + sw + i * 13, YS + 180); ctx.lineTo(37 + sw + i * 13, YS + 204); ctx.stroke(); } ctx.restore();
  riempi(ctx, r(-94, YS - 46, 188, 64, 32), col, { ombra: 9, luce: 8, linea: 5.5 });
  ctx.save(); ctx.strokeStyle = ombraDi(col); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-74, YS - 14); ctx.quadraticCurveTo(0, YS + 12, 76, YS - 18); ctx.stroke(); ctx.restore();
}
export function berretto(ctx, col, cy, R) {
  const p = new Path2D(); p.moveTo(-R - 16, cy - 44); p.bezierCurveTo(-R - 12, cy - R * 1.75, R + 12, cy - R * 1.75, R + 16, cy - 44); p.closePath(); const pom = new Path2D(); pom.arc(0, cy - R * 1.48, 36, 0, 7); riempi(ctx, pom, '#fff3e6', { ombra: 8, luce: 6, linea: 5 }); riempi(ctx, p, col, { ombra: 11, luce: 9, linea: 6 });
  ctx.save(); ctx.clip(p); ctx.strokeStyle = ombraDi(col); ctx.lineWidth = 5; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 36, cy - 40); ctx.quadraticCurveTo(i * 30, cy - R, i * 9, cy - R * 1.45); ctx.stroke(); } ctx.restore();
  riempi(ctx, r(-R - 22, cy - 74, 2 * R + 44, 48, 22), col, { ombra: 8, luce: 8, linea: 6 });
}
export function goccia(ctx, t, punti) {   // acqua che cola dai vestiti fradici
  punti.forEach(([x, y, f]) => { const u = (t * 1.1 + f) % 1, yy = y + u * u * 190; ctx.save(); ctx.globalAlpha = 1 - u * 0.4; const p = new Path2D(); p.moveTo(x, yy - 22); p.bezierCurveTo(x + 12, yy - 2, x + 11, yy + 11, x, yy + 11); p.bezierCurveTo(x - 11, yy + 11, x - 12, yy - 2, x, yy - 22); riempi(ctx, p, '#a8e2ff', { ombra: 3, luce: 3, linea: 3 }); ctx.restore(); });
}
export function telefonoCheFilma(ctx, m, t) {
  ctx.save(); ctx.translate(m[0], m[1] - 20); ctx.rotate(-0.12); alone(ctx, 0, 0, 150, '200,235,255', 0.5); riempi(ctx, r(-42, -78, 84, 156, 16), '#23232f', { ombra: 5, luce: 5, linea: 5 });
  ctx.fillStyle = '#f4faff'; ctx.beginPath(); ctx.arc(-18, -52, 10, 0, 7); ctx.fill(); ctx.fillStyle = '#4a5878'; ctx.beginPath(); ctx.arc(-18, -26, 11, 0, 7); ctx.fill();
  if (Math.sin(t * 6) > -0.3) { alone(ctx, 20, -52, 50, '255,50,60', 0.9); ctx.fillStyle = '#ff3344'; ctx.beginPath(); ctx.arc(20, -52, 9, 0, 7); ctx.fill(); } ctx.restore();
}
