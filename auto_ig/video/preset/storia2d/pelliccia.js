// PRESET storia2d — la pelliccia finta enorme di "lei" (def.pelliccia = colore) e le infradito (scarpe: 'infradito').
// Reel "primo appuntamento sul vulcano" (2027-01-02). Il pelo è un bordo a ciuffi attorno a una sagoma piena.
import { riempi, capsula, ombraDi, lineaDi } from './persona.js';
const caso = (i) => { const x = Math.sin(i * 91.3 + 17.1) * 43758.5453; return x - Math.floor(x); };
function ciuffi(pts, L, t) {   // poligono chiuso → bordo di pelo con le punte che si muovono appena
  const p = new Path2D(); let n = 0; p.moveTo(...pts[0]);
  pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(d / 24)), nx = (b[1] - a[1]) / d, ny = -(b[0] - a[0]) / d;
    for (let j = 0; j < k; j++) { const u = (j + 0.5) / k, v = (j + 1) / k, h = L * (0.7 + 0.6 * caso(n++)) + Math.sin(t * 3 + n) * 2; p.quadraticCurveTo(a[0] + (b[0] - a[0]) * (u - 0.3 / k) + nx * h * 0.6, a[1] + (b[1] - a[1]) * (u - 0.3 / k) + ny * h * 0.6, a[0] + (b[0] - a[0]) * u + nx * h, a[1] + (b[1] - a[1]) * u + ny * h + 11); p.quadraticCurveTo(a[0] + (b[0] - a[0]) * (u + 0.35 / k) + nx * h * 0.45, a[1] + (b[1] - a[1]) * (u + 0.35 / k) + ny * h * 0.45 + 8, a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v); } });
  p.closePath(); return p;
}
function pelo(ctx, p, col, x0, y0, w, h, n, seme) {
  riempi(ctx, p, col, { ombra: 14, luce: 10, linea: 6 }); ctx.save(); ctx.clip(p); ctx.lineCap = 'round'; ctx.lineWidth = 5;
  for (let i = 0; i < n; i++) { const x = x0 + caso(i + seme) * w, y = y0 + caso(i + seme + 50) * h; ctx.strokeStyle = i % 2 ? ombraDi(col) : 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 5, y + 14, x - 4, y + 26); ctx.stroke(); } ctx.restore();
}
export function pellicciaLei(ctx, col, y0, t) {
  for (const l of [-1, 1]) { const q = [[l * 34, y0 - 20], [l * 126, y0 - 14], [l * 150, y0 + 60], [l * 150, -470], [l * 176, -250], [l * 60, -240], [l * 46, -460], [l * 26, y0 + 60]]; pelo(ctx, ciuffi(l > 0 ? q : q.reverse(), 24, t), col, l > 0 ? 20 : -180, y0 - 20, 160, 480, 34, l + 3); }
  const c = []; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; c.push([Math.cos(a) * 118, y0 - 6 + Math.sin(a) * 42]); } pelo(ctx, ciuffi(c, 26, t), col, -120, y0 - 50, 240, 84, 22, 9);
}
export function manicaPelo(ctx, s0, g, polso, col, t = 0) { for (const [a, b, r1, r2] of [[g, polso, 40, 44], [s0, g, 46, 42]]) { const an = Math.atan2(b[1] - a[1], b[0] - a[0]), q = []; for (let i = 0; i < 12; i++) { const k = i / 12 * Math.PI * 2, su = Math.cos(k) > 0, c = su ? b : a, r = su ? r2 : r1; q.push([c[0] + Math.cos(k + an) * r, c[1] + Math.sin(k + an) * r]); } pelo(ctx, ciuffi(q, 18, t), col, Math.min(a[0], b[0]) - 40, Math.min(a[1], b[1]) - 40, Math.abs(a[0] - b[0]) + 80, Math.abs(a[1] - b[1]) + 80, 14, r1); } }
export function infradito(ctx, x, y, lato, pelle, col = '#19c2c9') {
  const X = x + lato * 8; riempi(ctx, capsula([X - 34, y - 2], [X + 34, y - 2], 12), col, { ombra: 5, luce: 4, linea: 5 });
  const p = new Path2D(); p.moveTo(X - 32, y - 10); p.bezierCurveTo(X - 38, y - 40, X - 18, y - 60, X, y - 60); p.bezierCurveTo(X + 18, y - 60, X + 40, y - 40, X + 34, y - 10); p.closePath(); riempi(ctx, p, pelle, { ombra: 6, luce: 5, linea: 4.5 });
  for (let i = 0; i < 4; i++) { ctx.fillStyle = '#c2384e'; ctx.beginPath(); ctx.ellipse(X - 22 + i * 15, y - 15, 5, 6, 0, 0, 7); ctx.fill(); }
  ctx.save(); ctx.strokeStyle = lineaDi(col); ctx.lineWidth = 13; ctx.lineCap = 'round'; for (const [c, w] of [[lineaDi(col), 13], [col, 8]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(X - 33, y - 30); ctx.quadraticCurveTo(X - 12, y - 42, X - 8, y - 20); ctx.quadraticCurveTo(X - 2, y - 42, X + 34, y - 30); ctx.stroke(); } ctx.restore();
}
