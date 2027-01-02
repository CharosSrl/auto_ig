// PRESET storia2d — settima sfida a fazioni (reel del 2027-01-04): mamme contro figlie, solo sui vestiti.
//   fondali: mammefiglie (l'armadio in ordine della mamma accanto alla stanza della figlia), stanzafiglia (armadio che scoppia, montagna
//            di vestiti sulla sedia), stireria (lavanderia della mamma), ingresso (la porta di casa, di sera), ristorante (cena elegante)
//   oggetti: asse (asse da stiro col calzino, x, y a terra), calzini (filo di calzini stirati; azione set {papillon: true})
//   vesti su persona() e lei(): inMano: 'ferro' (solo lei: stira avanti e indietro) | 'consegna' (la busta da portare via)
import { riempi, persona } from './persona.js';
import { r, gr, alone, raggio, pulviscolo, pavimento, insegna, FONT, SERIF } from './licei.js';
import { capo, lampadario } from './ricchi.js';
import { filo, citta } from './single.js';
const W = 1400, H = 2200, P0 = 1640, TAU = Math.PI * 2, O = { ombra: 9, luce: 7, linea: 6 }, o5 = { ombra: 5, luce: 4, linea: 5 };
const ORO = '#e0b04a';
const poli = (...q) => { const p = new Path2D(); q.forEach((c, i) => p[i ? 'lineTo' : 'moveTo'](...c)); p.closePath(); return p; };
const cer = (x, y, a, b = a) => { const p = new Path2D(); p.ellipse(x, y, a, b, 0, 0, TAU); return p; };
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const con = (ctx, x, y, s, f, rot = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); f(); ctx.restore(); };
const linea = (ctx, col, w, ...q) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); q.forEach((c, i) => ctx[i ? 'lineTo' : 'moveTo'](...c)); ctx.stroke(); };
const clip = (ctx, x, w, f) => { ctx.save(); ctx.beginPath(); ctx.rect(x, 0, w, H); ctx.clip(); f(); ctx.restore(); };

// --- pezzi -------------------------------------------------------------------------------------------------------------
const COL = ['#ff8a2e', '#3fb8c8', '#ff5f8a', '#8fd45a', '#7a5ac8', '#ffd23f', '#4f7fe0', '#e8e0f0'];
function straccio(ctx, x, y, s, col, rot) {   // capo buttato: maglietta, felpa col cappuccio o jeans (secondo il colore)
  const k = COL.indexOf(col) % 3; if (k === 2) col = { '#ff5f8a': '#4a6fb0', '#ffd23f': '#2f4a80' }[col] || col;
  con(ctx, x, y, s, () => { const p = new Path2D();
    if (k === 2) { p.moveTo(-62, -92); p.lineTo(62, -92); p.quadraticCurveTo(78, 0, 92, 96); p.lineTo(30, 104); p.quadraticCurveTo(18, 30, 2, -14); p.quadraticCurveTo(-10, 40, -24, 104); p.lineTo(-86, 92); p.quadraticCurveTo(-80, 0, -62, -92); }
    else { p.moveTo(-34, -84); p.quadraticCurveTo(0, -56, 34, -84); p.lineTo(78, -66); p.quadraticCurveTo(122, -30, k ? 128 : 132, k ? 62 : -2); p.lineTo(k ? 90 : 90, k ? 66 : 20); p.lineTo(68, -8); p.quadraticCurveTo(62, 50, 70, 92); p.quadraticCurveTo(0, 108, -70, 92); p.quadraticCurveTo(-62, 50, -68, -8); p.lineTo(-90, k ? 66 : 20); p.lineTo(k ? -128 : -132, k ? 62 : -2); p.quadraticCurveTo(-122, -30, -78, -66); }
    p.closePath(); riempi(ctx, p, col, { ombra: 12, luce: 9, linea: 6 }); ctx.save(); ctx.clip(p); ctx.strokeStyle = 'rgba(30,10,40,0.28)'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath();
    if (k === 2) { ctx.moveTo(-70, -66); ctx.lineTo(70, -66); ctx.moveTo(0, -66); ctx.lineTo(2, -14); ctx.moveTo(-50, -62); ctx.quadraticCurveTo(-44, -34, -18, -40); ctx.moveTo(50, -62); ctx.quadraticCurveTo(44, -34, 20, -40); } else { ctx.moveTo(-40, 20); ctx.quadraticCurveTo(-10, 4, 20, 26); ctx.moveTo(-20, 62); ctx.quadraticCurveTo(14, 46, 44, 60); }
    ctx.stroke(); ctx.restore();
    if (k === 1) { const c = new Path2D(); c.moveTo(-48, -78); c.bezierCurveTo(-50, -132, 50, -132, 48, -78); c.quadraticCurveTo(0, -38, -48, -78); c.closePath(); riempi(ctx, c, col, { ombra: 8, luce: 6, linea: 6 }); ctx.fillStyle = 'rgba(30,10,40,0.4)'; ctx.fill(cer(0, -80, 28, 18)); riempi(ctx, r(-40, 24, 80, 44, 12), col, { ombra: 5, luce: 4, linea: 5 }); }
    if (k === 0) linea(ctx, 'rgba(255,255,255,0.75)', 8, [-32, -78], [0, -62], [32, -78]); }, rot);
}
function montagna(ctx, x, y, s, t) {   // la famosa sedia coi vestiti sopra
  con(ctx, x, y, s, () => {
    for (const X of [-130, 120]) riempi(ctx, r(X, -260, 24, 262, 6), '#b8794a', O); riempi(ctx, r(-160, -290, 320, 42, 10), '#d09058', O); riempi(ctx, r(-160, -700, 28, 420, 8), '#b8794a', O);
    let n = 0; for (let j = 0; j < 7; j++) { const k = 3 - Math.floor(j / 2.4); for (let i = 0; i < k; i++) { straccio(ctx, (i - (k - 1) / 2) * 120 + (rnd(n) - 0.5) * 50, -330 - j * 72 + Math.sin(t * 1.6 + j) * j * 0.8, 1, COL[(n * 3 + j) % 8], (rnd(n + 9) - 0.5) * 0.9); n++; } }
    straccio(ctx, 150, -40, 0.9, '#ff8a2e', 0.4);
  });
}
function armadioOrdinato(ctx, x, y, w, h, t) {   // ante aperte, capi divisi per colore, maglioni piegati col righello
  riempi(ctx, r(x, y, w, h, 12), '#a8683c', { ombra: 16, luce: 11, linea: 7 }); ctx.fillStyle = '#5a3020'; ctx.fillRect(x + 26, y + 30, w - 52, h - 60);
  alone(ctx, x + w / 2, y + h * 0.3, w * 0.7, '255,214,140', 0.5); linea(ctx, ORO, 12, [x + 26, y + 90], [x + w - 26, y + 90]);
  const C = ['#7a1f3a', '#c23a5a', '#e8909a', '#f0dcc0', '#c8a878', '#2c3550']; ctx.save(); ctx.beginPath(); ctx.rect(x + 26, y + 30, w - 52, h - 60); ctx.clip(); C.forEach((c, i) => capo(ctx, x + 84 + i * (w - 168) / 5, y + 116, ['abito', 'giacca', 'abito', 'maglia', 'giacca', 'abito'][i], c, t * 0.4, 0.82)); ctx.restore();
  for (let j = 0; j < 2; j++) { riempi(ctx, r(x + 20, y + h - 330 + j * 160, w - 40, 20, 3), '#c88a58', o5); for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) riempi(ctx, r(x + 44 + i * (w - 80) / 4, y + h - 362 + j * 160 - k * 34 + 0, (w - 130) / 4, 32, 9), C[(i + j * 2) % 6], { ombra: 4, luce: 4, linea: 4 }); }
}
function led(ctx, x0, x1, y, t) { const c = ['255,80,160', '120,100,255', '70,200,255']; for (let i = 0; i < 12; i++) { const x = x0 + (x1 - x0) * (i + 0.5) / 12; alone(ctx, x, y, 130, c[Math.floor(i + t * 2) % 3], 0.42); } linea(ctx, '#ffe4fa', 9, [x0, y], [x1, y]); }
function poster(ctx, x, y, col, t, s = 1) { con(ctx, x, y, s, () => { riempi(ctx, r(-82, -110, 164, 220, 4), col, o5); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - 1.57, q = k % 2 ? 24 : 58; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); ctx.fill(); }, Math.sin(t + x) * 0.015 - 0.04); }

// --- IL GANCIO ------------------------------------------------------------------------------------------------------------
export function mammefiglie(ctx, t) {
  clip(ctx, 0, 700, () => {
    ctx.fillStyle = gr(ctx, 0, P0, [[0, '#8a3a4a'], [1, '#d88a6a']]); ctx.fillRect(0, 0, 700, P0); for (let i = 0; i < 8; i++) { ctx.fillStyle = 'rgba(255,230,190,0.12)'; ctx.fillRect(i * 92, 0, 44, P0); }
    armadioOrdinato(ctx, 40, 640, 600, 1000, t);
  });
  clip(ctx, 700, 700, () => {
    ctx.fillStyle = gr(ctx, 0, P0, [[0, '#2c1e6a'], [1, '#8a4ac0']]); ctx.fillRect(700, 0, 700, P0); led(ctx, 700, 1400, 330, t); poster(ctx, 820, 760, '#ff5f8a', t); poster(ctx, 1020, 720, '#3fb8c8', t); poster(ctx, 1290, 760, '#ffb02e', t);
    montagna(ctx, 1230, P0, 1.05, t); for (let i = 0; i < 4; i++) straccio(ctx, 780 + i * 95, P0 - 30 - (i % 2) * 36, 0.8, COL[(i * 2 + 1) % 8], rnd(i) - 0.5);
  });
  riempi(ctx, r(686, -20, 28, P0 + 20, 0), '#fff2dc', O);
  riempi(ctx, r(95, 400, 510, 156, 22), '#5a1a2e', O); insegna(ctx, 'MAMME', 350, 482, 108, '#ffb84a', SERIF(104)); riempi(ctx, r(795, 400, 510, 156, 22), '#1e1450', O); insegna(ctx, 'FIGLIE', 1050, 482, 112, '#ff5fc0', FONT(112));
  pavimento(ctx, '#c88a5a', '#6a3428', 0, 700); pavimento(ctx, '#7a58b8', '#2c1a5a', 700, W);
}

// --- LA STANZA DELLA FIGLIA --------------------------------------------------------------------------------------------------
export function stanzafiglia(ctx, t) {
  ctx.fillStyle = gr(ctx, 0, P0, [[0, '#33247a'], [1, '#a35ac8']]); ctx.fillRect(0, 0, W, P0); led(ctx, 0, W, 300, t); poster(ctx, 130, 640, '#ffb02e', t, 1.1); poster(ctx, 1290, 620, '#3fb8c8', t, 1.1); filo(ctx, 0, 400, W, 400, 90, 13, t);
  // armadio che scoppia: le ante non si chiudono e i vestiti escono
  riempi(ctx, r(330, 620, 740, 1020, 14), '#f0e4f4', { ombra: 16, luce: 9, linea: 7 }); ctx.fillStyle = '#3a2258'; ctx.fillRect(360, 650, 680, 960);
  ctx.save(); ctx.beginPath(); ctx.rect(360, 650, 680, 990); ctx.clip(); let n = 0; for (let j = 0; j < 10; j++) for (let i = 0; i < 5; i++) { straccio(ctx, 410 + i * 148 + (j % 2) * 50, 1590 - j * 96 + Math.sin(t * 2 + n) * 2, 0.95, COL[(n * 5 + j) % 8], (rnd(n) - 0.5) * 1.1); n++; } ctx.restore();
  const a = Math.sin(t * 2.4) * 10; riempi(ctx, poli([330, 620], [180 + a, 680], [180 + a, 1640], [330, 1640]), '#fff6ff', { ombra: 14, luce: 8, linea: 7 }); riempi(ctx, poli([1070, 620], [1220 - a, 680], [1220 - a, 1640], [1070, 1640]), '#fff6ff', { ombra: 14, luce: 8, linea: 7 }); riempi(ctx, cer(205 + a, 1150, 12), ORO, o5); riempi(ctx, cer(1195 - a, 1150, 12), ORO, o5);
  for (let i = 0; i < 3; i++) straccio(ctx, 470 + i * 220, 600 - (i % 2) * 20, 0.95, COL[(i * 3 + 2) % 8], 0.2 - i * 0.2);
  pavimento(ctx, '#8a62c0', '#341c62'); for (let i = 0; i < 9; i++) straccio(ctx, 60 + i * 165, P0 + 20 + (i * 53) % 90, 0.9, COL[(i * 3) % 8], rnd(i + 3) - 0.5);
}

// --- LA STIRERIA DELLA MAMMA -------------------------------------------------------------------------------------------------
export function stireria(ctx, t) {
  ctx.fillStyle = gr(ctx, 0, P0, [[0, '#f0b87a'], [1, '#ffe2b0']]); ctx.fillRect(0, 0, W, P0); for (let j = 0; j < 7; j++) for (let i = 0; i < 12; i++) { ctx.fillStyle = (i + j) % 2 ? 'rgba(255,255,255,0.35)' : 'rgba(90,170,180,0.28)'; ctx.fillRect(i * 120 + 5, 1060 + j * 84, 110, 76); }
  // finestra col sole
  riempi(ctx, r(60, 300, 420, 560, 12), '#fffaf0', O); ctx.fillStyle = gr(ctx, 330, 830, [[0, '#58b8f0'], [1, '#d8f4ff']]); ctx.fillRect(88, 328, 364, 504); ctx.fillStyle = '#fff4b8'; ctx.beginPath(); ctx.arc(330, 450, 56, 0, 7); ctx.fill(); alone(ctx, 330, 450, 220, '255,244,180', 0.9); linea(ctx, '#fffaf0', 16, [270, 328], [270, 832]); linea(ctx, '#fffaf0', 16, [88, 580], [452, 580]);
  for (const [x, l] of [[60, 1], [480, -1]]) { const p = new Path2D(), w = Math.sin(t * 1.5) * 10; p.moveTo(x - l * 30, 290); p.lineTo(x + l * 120, 290); p.quadraticCurveTo(x + l * (60 + w), 560, x + l * (30 + w), 870); p.lineTo(x - l * 30, 870); p.closePath(); riempi(ctx, p, '#e8586a', { ombra: 12, luce: 8, linea: 6 }); }
  // mensola: pile di panni piegati in ordine perfetto
  riempi(ctx, r(620, 560, 720, 26, 6), '#a8683c', O); for (let i = 0; i < 5; i++) for (let k = 0; k < 5; k++) riempi(ctx, r(642 + i * 138, 524 - k * 38, 116, 36, 10), ['#7ac0c8', '#fff4e4', '#e8909a', '#8a9ad8', '#ffd06a'][i], { ombra: 4, luce: 4, linea: 4 });
  // lavatrice che gira e cesta
  riempi(ctx, r(1060, 1200, 310, 440, 18), '#f8f6f2', { ombra: 14, luce: 8, linea: 7 }); riempi(ctx, cer(1215, 1450, 118), '#c8d0da', O); ctx.save(); ctx.clip(cer(1215, 1450, 92)); ctx.fillStyle = '#4a9ad8'; ctx.fillRect(1100, 1340, 240, 240); for (let i = 0; i < 4; i++) { const a = t * 4 + i * 1.57; straccio(ctx, 1215 + Math.cos(a) * 48, 1450 + Math.sin(a) * 48, 0.42, COL[i], a); } ctx.restore(); for (let i = 0; i < 3; i++) riempi(ctx, cer(1110 + i * 44, 1250, 14), ['#e8586a', '#ffd23f', '#3fa87a'][i], o5); riempi(ctx, r(1250, 1228, 90, 44, 6), '#1e2a3a', o5); ctx.fillStyle = '#7affb0'; ctx.font = FONT(30); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('60°', 1295, 1252);
  const c = poli([40, 1390], [330, 1390], [300, 1640], [70, 1640]); for (let i = 0; i < 4; i++) straccio(ctx, 90 + i * 64, 1380, 0.6, ['#fff', '#8a9ad8', '#e8909a', '#7ac0c8'][i], 0.2 * i - 0.3); riempi(ctx, c, '#d8a05a', O); ctx.save(); ctx.clip(c); ctx.strokeStyle = 'rgba(110,60,20,0.45)'; ctx.lineWidth = 7; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(20 + i * 42, 1380); ctx.lineTo(20 + i * 42, 1650); ctx.stroke(); ctx.beginPath(); ctx.moveTo(20, 1410 + i * 34); ctx.lineTo(350, 1410 + i * 34); ctx.stroke(); } ctx.restore();
  pavimento(ctx, '#e0a070', '#9a5638');
}
function calzinoP() { const p = new Path2D(); p.moveTo(-34, 0); p.lineTo(34, 0); p.lineTo(34, 124); p.bezierCurveTo(50, 140, 98, 140, 104, 172); p.bezierCurveTo(108, 206, 70, 206, 30, 204); p.bezierCurveTo(-20, 204, -36, 178, -34, 136); p.closePath(); return p; }
function calzino(ctx, x, y, s, col, rot = 0) { con(ctx, x, y, s, () => { const p = calzinoP(); riempi(ctx, p, col, { ombra: 9, luce: 7, linea: 6 }); ctx.save(); ctx.clip(p); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(-60, 24, 120, 14); ctx.fillRect(-60, 50, 120, 14); ctx.restore(); }, rot); }
const fiocco = (ctx, x, y, s) => con(ctx, x, y, s, () => { riempi(ctx, poli([0, 0], [-48, -30], [-48, 30]), '#1e1b24', o5); riempi(ctx, poli([0, 0], [48, -30], [48, 30]), '#1e1b24', o5); riempi(ctx, r(-12, -14, 24, 28, 6), '#3a3644', { ombra: 3, luce: 3, linea: 4 }); });
export function calzini(ctx, o, t) {   // filo di calzini stirati, in fila come invitati; papillon: true = vestiti da matrimonio
  const n = o.n || 5, w = o.w || 1100, x0 = o.x - w / 2, C = ['#4f7fe0', '#e8586a', '#3fa87a', '#ffb02e', '#8a5ac8'], g = o.papillon;
  linea(ctx, '#7a5a3a', 7, [x0, o.y], [o.x, o.y + 24], [x0 + w, o.y]);
  for (let i = 0; i < n; i++) { const x = x0 + w * (i + 0.5) / n, y = o.y + 8 + 14 * Math.sin((i + 0.5) / n * Math.PI), a = Math.sin(t * 2.2 + i) * 0.05; con(ctx, x, y, o.s || 1, () => { calzino(ctx, 0, 0, 1, C[i % 5]); riempi(ctx, r(-8, -24, 16, 50, 4), '#e8c890', o5); if (g) { fiocco(ctx, 0, 92, 0.95); ctx.fillStyle = '#fff'; } const k = Math.max(0, Math.sin(t * 3 + i * 2)); linea(ctx, `rgba(255,255,255,${k})`, 6, [34, 150], [62, 150]); linea(ctx, `rgba(255,255,255,${k})`, 6, [48, 136], [48, 164]); }, a); }
}
export function asse(ctx, o, t) {   // asse da stiro davanti alla mamma: copre le gambe; il vapore sale dal ferro
  con(ctx, o.x, o.y, 1, () => {
    linea(ctx, '#8a929c', 20, [-210, -6], [190, -330]); linea(ctx, '#b4bcc6', 20, [210, -6], [-190, -330]);
    const p = new Path2D(); p.moveTo(-330, -372); p.lineTo(250, -372); p.bezierCurveTo(390, -366, 390, -318, 250, -312); p.lineTo(-330, -312); p.quadraticCurveTo(-356, -342, -330, -372); p.closePath(); riempi(ctx, p, '#5ab0b8', { ombra: 14, luce: 9, linea: 7 }); ctx.save(); ctx.clip(p); ctx.fillStyle = 'rgba(255,255,255,0.55)'; for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.arc(-330 + i * 46, -352 + (i % 2) * 24, 8, 0, 7); ctx.fill(); } ctx.restore();
    calzino(ctx, -325, -372, 0.85, '#4f7fe0', -Math.PI / 2 + 0.02);
    for (let i = 0; i < 9; i++) { const u = (t * 0.8 + i / 9) % 1; ctx.fillStyle = `rgba(255,255,255,${0.55 * Math.sin(u * Math.PI)})`; ctx.beginPath(); ctx.arc(190 + Math.sin(t * 3.2) * 24 + u * 70 + Math.sin(i * 2.4 + t * 2) * 30, -410 - u * 300, 18 + u * 36, 0, 7); ctx.fill(); }
  });
}
export function ferro(ctx, m) {   // il ferro da stiro in mano
  con(ctx, m[0], m[1], 1, () => { const p = new Path2D(); p.moveTo(-104, 54); p.quadraticCurveTo(-60, -6, 20, -2); p.lineTo(74, -2); p.lineTo(84, 54); p.closePath(); riempi(ctx, p, '#e0344a', { ombra: 9, luce: 8, linea: 6 }); riempi(ctx, r(-114, 50, 204, 16, 5), '#dfe6ee', o5); ctx.strokeStyle = '#3a1420'; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-36, 0); ctx.quadraticCurveTo(-30, -40, 10, -40); ctx.lineTo(62, -36); ctx.lineTo(66, 0); ctx.stroke(); });
}
export function consegna(ctx, m, t) {   // busta di carta del ristorante, calda, con lo scontrino
  con(ctx, m[0], m[1], 1, () => { ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, 24, 34, Math.PI, 0); ctx.stroke(); riempi(ctx, poli([-96, 24], [96, 24], [86, 232], [-86, 232]), '#d8a468', { ombra: 13, luce: 9, linea: 6 }); riempi(ctx, r(-78, 74, 156, 92, 6), '#fffaf0', o5); ctx.fillStyle = '#c21f35'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = FONT(27); ctx.fillText('DA', 0, 102); ctx.fillText('CONSEGNARE', 0, 138, 142); riempi(ctx, poli([40, 24], [86, 24], [82, 66], [70, 56], [60, 68], [50, 56], [42, 66]), '#ffffff', { ombra: 2, luce: 0, linea: 4 }); }, Math.sin(t * 2.4) * 0.05);
}

// --- L'INGRESSO DI CASA ---------------------------------------------------------------------------------------------------------
export function ingresso(ctx, t) {
  ctx.fillStyle = gr(ctx, 0, P0, [[0, '#a8503e'], [1, '#e8a06a']]); ctx.fillRect(0, 0, W, P0); for (let j = 0; j < 9; j++) for (let i = 0; i < 8; i++) { ctx.fillStyle = 'rgba(255,226,170,0.15)'; ctx.beginPath(); ctx.ellipse(90 + i * 180 + (j % 2) * 90, 90 + j * 140, 20, 36, 0, 0, 7); ctx.fill(); }
  riempi(ctx, r(-10, 1250, 1420, 400), '#f4dcb8', { ombra: 10, luce: 8, linea: 6 }); for (let i = 0; i < 7; i++) { ctx.strokeStyle = '#c8986a'; ctx.lineWidth = 7; ctx.strokeRect(20 + i * 200, 1300, 160, 280); }
  // porta aperta sulla sera
  riempi(ctx, r(850, 500, 480, 1142, 10), '#fff0d4', { ombra: 12, luce: 8, linea: 7 }); ctx.save(); ctx.beginPath(); ctx.rect(886, 536, 408, 1104); ctx.clip(); ctx.fillStyle = gr(ctx, 536, 1640, [[0, '#14123c'], [0.7, '#5a3a9a'], [1, '#c8607a']]); ctx.fillRect(886, 536, 408, 1104); citta(ctx, 880, 430, 1500, t); ctx.fillStyle = '#fff3cf'; ctx.beginPath(); ctx.arc(1190, 660, 42, 0, 7); ctx.fill(); alone(ctx, 1190, 660, 190, '255,240,200', 0.6); ctx.fillStyle = '#4a3a5e'; ctx.fillRect(886, 1500, 408, 150); ctx.restore();
  const w = Math.sin(t * 1.1) * 6; riempi(ctx, poli([1294, 536], [1394 + w, 470], [1394 + w, 1720], [1294, 1640]), '#2f8a7a', { ombra: 14, luce: 9, linea: 7 }); riempi(ctx, cer(1372 + w, 1130, 14), ORO, o5);
  // appendiabiti, specchio, foto di famiglia
  riempi(ctx, r(70, 760, 330, 34, 8), '#8a4a2a', O); [['giacca', '#c8a878'], ['abito', '#7a1f3a'], ['maglia', '#3a5a8a']].forEach(([k, c], i) => capo(ctx, 125 + i * 110, 826, k, c, t, 0.85));
  riempi(ctx, cer(620, 800, 150, 210), ORO, O); riempi(ctx, cer(620, 800, 124, 184), '#cfeaf4', { ombra: 10, luce: 6, linea: 5 }); linea(ctx, 'rgba(255,255,255,0.8)', 14, [560, 760], [630, 680]); linea(ctx, 'rgba(255,255,255,0.6)', 9, [570, 810], [680, 690]);
  for (const [x, y] of [[130, 560], [300, 530]]) { riempi(ctx, r(x - 66, y - 76, 132, 152, 6), ORO, O); ctx.fillStyle = '#fff2dc'; ctx.fillRect(x - 48, y - 58, 96, 116); ctx.fillStyle = '#c86a5a'; ctx.beginPath(); ctx.arc(x - 16, y - 6, 20, 0, 7); ctx.arc(x + 20, y + 8, 15, 0, 7); ctx.fill(); ctx.fillRect(x - 40, y + 16, 82, 40); }
  linea(ctx, '#3a2018', 8, [600, 0], [600, 290]); riempi(ctx, poli([520, 400], [680, 400], [640, 290], [560, 290]), '#ffd06a', O); alone(ctx, 600, 430, 420, '255,214,130', 0.55);
  pavimento(ctx, '#b0684a', '#5a2a30'); riempi(ctx, cer(560, P0 + 140, 430, 70), '#8a2f4a', O); riempi(ctx, cer(560, P0 + 140, 360, 50), '#d8a04a', o5); riempi(ctx, cer(560, P0 + 140, 310, 38), '#8a2f4a', o5);
}

// --- IL RISTORANTE ELEGANTE --------------------------------------------------------------------------------------------------------
const OSPITI = [
  { capelli: 'ciuffo', colCapelli: '#2a1810', pelle: 2, sopra: 'giacca', colSopra: '#23263a', sotto2: '#fff', cravatta: '#c89a3a' }, { capelli: 'lunghi', colCapelli: '#c8883a', pelle: 0, sopra: 'giacca', colSopra: '#a8284a', sotto2: '#fff0d8' },
  { capelli: 'corto', colCapelli: '#b8b2b0', pelle: 1, sopra: 'giacca', colSopra: '#3a4a3e', sotto2: '#fff', papillon: '#1e1b24' }, { capelli: 'coda', colCapelli: '#1c120c', pelle: 3, sopra: 'giacca', colSopra: '#e0b87a', sotto2: '#3a1420' }];
function candela(ctx, x, y, t) { riempi(ctx, r(x - 9, y - 74, 18, 74, 4), '#fff6e0', { ombra: 4, luce: 3, linea: 4 }); const f = Math.sin(t * 11 + x) * 4; const p = new Path2D(); p.moveTo(x, y - 78); p.quadraticCurveTo(x - 15, y - 92, x + f, y - 120); p.quadraticCurveTo(x + 15, y - 92, x, y - 78); ctx.fillStyle = '#ffb02e'; ctx.fill(p); ctx.fillStyle = '#fff4b0'; ctx.beginPath(); ctx.arc(x, y - 88, 6, 0, 7); ctx.fill(); alone(ctx, x, y - 92, 150, '255,196,100', 0.6 + 0.08 * Math.sin(t * 9 + x)); }
function calice(ctx, x, y) { linea(ctx, '#eaf4ff', 5, [x, y - 34], [x, y - 3]); linea(ctx, '#eaf4ff', 5, [x - 14, y - 2], [x + 14, y - 2]); const p = new Path2D(); p.moveTo(x - 20, y - 82); p.quadraticCurveTo(x - 24, y - 34, x, y - 34); p.quadraticCurveTo(x + 24, y - 34, x + 20, y - 82); p.closePath(); riempi(ctx, p, '#a8284a', { ombra: 4, luce: 5, linea: 4 }); }
function tavolo(ctx, x, a, b, t) {
  for (const [d, dx, v] of [[OSPITI[a], -130, 1], [OSPITI[b], 130, -1]]) con(ctx, x + dx, 1600, 0.56, () => persona(ctx, 0, 0, 1, d, { t: t + x + dx, posa: Math.sin(t * 0.9 + dx + x) > 0.2 ? 'pensa' : 'fermo', espr: 'sicuro', sguardo: [v, 0] }));
  const p = new Path2D(); p.moveTo(x - 220, 1350); p.lineTo(x + 220, 1350); for (let i = 0; i <= 6; i++) p.lineTo(x + 236 - i * 79, 1612 + (i % 2) * 16); p.closePath(); riempi(ctx, p, '#fff8ee', { ombra: 14, luce: 8, linea: 6 }); riempi(ctx, cer(x, 1350, 222, 34), '#ffffff', o5); candela(ctx, x, 1352, t); calice(ctx, x - 92, 1358); calice(ctx, x + 92, 1358);
}
export function ristorante(ctx, t) {
  ctx.fillStyle = gr(ctx, 0, P0, [[0, '#24122e'], [0.6, '#5a1f3a'], [1, '#8a3a3e']]); ctx.fillRect(0, 0, W, P0);
  for (const x of [70, 520, 970]) { riempi(ctx, r(x - 20, 480, 400, 700, 190), ORO, O); ctx.save(); ctx.clip(r(x, 500, 360, 660, 176)); ctx.fillStyle = gr(ctx, 500, 1160, [[0, '#0f1444'], [1, '#6a3a9a']]); ctx.fillRect(x, 500, 360, 660); citta(ctx, x - 10, 390, 1170, t, '#1e1a4a'); ctx.restore(); linea(ctx, ORO, 9, [x + 180, 500], [x + 180, 1160]); linea(ctx, ORO, 9, [x, 860], [x + 360, 860]); }
  for (const x of [455, 905]) { riempi(ctx, r(x - 8, 760, 54, 30, 8), ORO, o5); riempi(ctx, poli([x - 14, 740], [x + 52, 740], [x + 36, 660], [x + 2, 660]), '#ffe0a0', o5); alone(ctx, x + 19, 700, 220, '255,200,110', 0.55); }
  riempi(ctx, r(-10, 1230, 1420, 416), '#4a1a2c', { ombra: 12, luce: 9, linea: 6 }); for (let i = 0; i < 7; i++) { ctx.strokeStyle = ORO; ctx.lineWidth = 5; ctx.strokeRect(20 + i * 202, 1270, 166, 330); }
  lampadario(ctx, 700, 330, 0.95, t); tavolo(ctx, 235, 0, 1, t); tavolo(ctx, 1165, 2, 3, t + 2);
  pavimento(ctx, '#a8584a', '#3a1428'); riempi(ctx, poli([520, P0], [880, P0], [1120, H], [280, H]), '#8a1f3a', { ombra: 10, luce: 8, linea: 6 }); linea(ctx, ORO, 9, [545, P0], [330, H]); linea(ctx, ORO, 9, [855, P0], [1070, H]);
}

export const LUCIMAMME = { mammefiglie: '#ecdcec', stanzafiglia: '#e4d6f4', stireria: '#fff4e4', ingresso: '#f0dcd8', ristorante: '#e8d0d4' };
export function luciMamme(ctx, nome, t) {
  const v = 1 + 0.07 * Math.sin(t * 1.5); ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = LUCIMAMME[nome]; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
  if (nome === 'mammefiglie') { alone(ctx, 350, 900, 760, '255,190,110', 0.2 * v); alone(ctx, 1050, 700, 760, '220,90,255', 0.2 * v); pulviscolo(ctx, t, 0, 690, 600, 1100, 22, '255,230,170'); pulviscolo(ctx, t, 720, 660, 500, 1100, 18, '255,170,240'); }
  if (nome === 'stanzafiglia') { alone(ctx, 300, 600, 900, '255,80,170', 0.16 * v); alone(ctx, 1150, 800, 900, '80,150,255', 0.16 * v); pulviscolo(ctx, t, 0, W, 500, 1100, 34, '255,190,250'); }
  if (nome === 'stireria') { raggio(ctx, [90, 330], [450, 330], [420, 2150], [1250, 2150], '255,236,170', 0.26 * v); pulviscolo(ctx, t, 120, 1100, 500, 1100, 40, '255,255,230'); }
  if (nome === 'ingresso') { raggio(ctx, [540, 400], [660, 400], [60, 2100], [1140, 2100], '255,206,120', 0.2 * v); pulviscolo(ctx, t, 100, 1100, 500, 1200, 30, '255,232,170'); }
  if (nome === 'ristorante') { raggio(ctx, [540, 330], [860, 330], [20, 2150], [1380, 2150], '255,206,120', 0.19 * v); pulviscolo(ctx, t, 40, 1320, 420, 1400, 56, '255,226,150'); }
  ctx.restore();
}
