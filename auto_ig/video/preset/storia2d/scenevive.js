// PRESET storia2d — SCENE VIVE del format "primo appuntamento su Tinder" (Antonio, 2026-12-31: "leva l'effetto film dalle
// altre scene che non sia la prima… sfondi dettagliati, effetti di luce e particellari, oggetti in movimento che rendono la
// scena viva"). Solo `occhi` resta da cinema; tutti gli altri quadri stanno qui: personaggi dentro un posto pieno di cose,
// stile 2D di sempre (riempi: contorno, ombra netta), almeno una luce, un particellare e tre cose che si muovono.
import { P2, forma, dentro, tratto, sfuma, cuore, volto_lui } from './volti.js';
import { persona, riempi } from './persona.js';
import { fondale } from './fondali.js';
import { luci } from './festa.js';
import { fontana } from './vulcano.js';
import { r, gr, alone, raggio, pulviscolo } from './licei.js';
import { W, H, TAU, cl, out, pop, rnd, lin, con, testo, capo, CAPI, LEI, LEO, GIUSTO, cuoricini, lineeVento, fotoSchermo, pollice, chatSchermo, appSchermo, appVola, gonnaInFaccia, scarpaSulTelo, coppiaBacio, calotta, stelline } from './cinema.js';

const P0 = 1640;
export const mondo = (ctx, cx, cy, hv, f) => { const z = H / hv; ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cx, -cy); f(); ctx.restore(); };
export const luce = (ctx, f) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; f(); ctx.restore(); };

// === LA CAMERETTA VIVA: il set di sempre + tenda al vento, lucine, gatto sul letto, raggio del tramonto, polvere =============
function stanza(ctx, t) {
  fondale(ctx, 'cameretta', t);
  // fuori dalla finestra: un aereo piccolo con la scia
  ctx.save(); ctx.clip(r(920, 280, 380, 480)); const ax = 900 + (t * 34) % 460; tratto(ctx, [[ax - 130, 396], [ax, 380]], 'rgba(255,235,220,0.6)', 7); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(ax + 8, 379, 20, 6, -0.12, 0, TAU); ctx.fill();
  for (let i = 0; i < 9; i++) if (Math.sin(t * 0.9 + i * 2.3) > -0.4) { ctx.fillStyle = '#ffd27a'; ctx.fillRect(934 + (i % 6) * 66, 676 + (i % 3) * 26, 12, 14); }
  ctx.strokeStyle = '#f4ecdc'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(1110, 280); ctx.lineTo(1110, 760); ctx.stroke(); ctx.restore();
  for (const l of [-1, 1]) { const x = l < 0 ? 880 : 1340, w = Math.sin(t * 1.6 + l) * 22, c = P2((p) => { p.moveTo(x - 46, 236); p.lineTo(x + 46, 236); p.bezierCurveTo(x + 50, 480, x + 30 - l * 26 + w, 660, x + 44 - l * 34 + w * 1.6, 850); p.lineTo(x - 54 - l * 20 + w * 1.4, 850); p.bezierCurveTo(x - 40 + w, 640, x - 50, 480, x - 46, 236); p.closePath(); }); riempi(ctx, c, '#e98aa0', { ombra: 12, luce: 8, linea: 6 }); }
  tratto(ctx, [[820, 232], [1400, 232]], '#7a4b2a', 16);
  // lucine appese al muro
  const pt = (k) => [k * 1400, 130 + 200 * k * (1 - k) * (1 + 0.04 * Math.sin(t * 1.4))]; ctx.strokeStyle = '#1b2b38'; ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i <= 30; i++) ctx[i ? 'lineTo' : 'moveTo'](...pt(i / 30)); ctx.stroke();
  for (let i = 0; i < 15; i++) { const [x, y] = pt((i + 0.5) / 15), a = 0.55 + 0.45 * Math.sin(t * 3 + i * 1.8); luce(ctx, () => alone(ctx, x, y + 16, 90, '255,205,120', 0.5 * a)); ctx.fillStyle = `rgba(255,232,170,${0.6 + 0.4 * a})`; ctx.beginPath(); ctx.ellipse(x, y + 16, 11, 16, 0, 0, TAU); ctx.fill(); }
  // polaroid sul muro che si muovono con l'aria
  for (let i = 0; i < 4; i++) con(ctx, 90 + i * 118, 800 + (i % 2) * 26, 1, () => { riempi(ctx, r(-44, 0, 88, 106, 5), '#fdf8ee', { ombra: 5, luce: 0, linea: 4 }); ctx.fillStyle = ['#ff9a6a', '#7fb8e0', '#e98aa0', '#8fc07a'][i]; ctx.fillRect(-34, 10, 68, 66); ctx.fillStyle = 'rgba(40,20,40,0.75)'; ctx.beginPath(); ctx.arc(-10, 46, 13, 0, TAU); ctx.arc(14, 50, 12, 0, TAU); ctx.fill(); ctx.fillStyle = '#c8232c'; ctx.beginPath(); ctx.arc(0, 2, 8, 0, TAU); ctx.fill(); }, 0.06 * Math.sin(t * 1.9 + i));
  // il gatto sul letto: coda, orecchie, respiro
  con(ctx, 330, P0 - 300, 1, () => { const b = Math.sin(t * 2) * 4, q = Math.sin(t * 2.4) * 40; tratto(ctx, [[92, 26], [170, 20, 186 + q * 0.3, -60 + q]], '#5a2e12', 34); tratto(ctx, [[92, 26], [170, 20, 186 + q * 0.3, -60 + q]], '#e8964a', 24);
    riempi(ctx, P2((p) => p.ellipse(10, 14 - b / 2, 104, 54 + b, 0, 0, TAU)), '#e8964a', { ombra: 9, luce: 7, linea: 5 }); const m = Math.sin(t * 5) > 0.93 ? 8 : 0; for (const l of [-1, 1]) riempi(ctx, P2((p) => { p.moveTo(-78 + l * 44, -26); p.lineTo(-78 + l * 40, -86 + m); p.lineTo(-78 + l * 8, -54); p.closePath(); }), '#e8964a', { ombra: 4, luce: 3, linea: 5 });
    riempi(ctx, P2((p) => p.ellipse(-78, -14, 54, 46, 0, 0, TAU)), '#f0a45a', { ombra: 7, luce: 6, linea: 5 }); for (const l of [-1, 1]) { ctx.fillStyle = '#1c1210'; ctx.beginPath(); ctx.ellipse(-78 + l * 20, -18, 6, 10, 0, 0, TAU); ctx.fill(); for (const d of [-6, 6]) tratto(ctx, [[-78 + l * 24, 4 + d * 0.4], [-78 + l * 66, 2 + d]], '#5a2e12', 3); } ctx.fillStyle = '#c4505a'; ctx.beginPath(); ctx.arc(-78, 0, 6, 0, TAU); ctx.fill(); });
}
function luciStanza(ctx, t) {   // si passa SOPRA i personaggi: penombra, raggio del tramonto, polvere dorata
  ctx.save(); ctx.globalAlpha = 0.72; luci(ctx, 'cameretta', t); ctx.restore(); luce(ctx, () => { raggio(ctx, [930, 300], [1290, 760], [60, 1500], [620, 2050], '255,170,100', 0.15 + 0.03 * Math.sin(t * 1.3)); }); pulviscolo(ctx, t, 80, 1240, 560, 1240, 46, '255,226,170');
}
// il telefono in mano a lei, davanti alla stanza: lo schermo è quello vero, la stanza si vede tutto intorno
function telefonoInMano(ctx, T, schermo, sopra) {
  const { t, c } = T, S = 0.66, e = out(c / 0.35), x = 540 - 540 * S + Math.sin(t * 1.1) * 5, y = 96 + 260 * (1 - e) + Math.cos(t * 1.4) * 5, w = W * S, h = H * S;
  mondo(ctx, 720, 1060, 1760 - 90 * out(c / 3.5), () => { stanza(ctx, t); luciStanza(ctx, t); });
  luce(ctx, () => sfuma(ctx, 540, 830, 700, 980, '#8fb4ff', 0.3 + 0.04 * Math.sin(t * 6)));
  // polso e palmo dietro al telefono
  riempi(ctx, P2((p) => { p.moveTo(270, 1280); p.bezierCurveTo(290, 1520, 425, 1640, 455, 2000); p.lineTo(745, 2000); p.bezierCurveTo(760, 1660, 830, 1520, 850, 1280); p.closePath(); }), '#eab894', { ombra: 16, luce: 12, linea: 7 });
  riempi(ctx, r(425, 1850, 350, 120, 40), '#f4efe6', { ombra: 10, luce: 6, linea: 6 }); tratto(ctx, [[446, 1800], [600, 1834, 752, 1800]], '#8a5a12', 15); tratto(ctx, [[446, 1800], [600, 1834, 752, 1800]], '#ffd75a', 9);
  const f = r(x - 22, y - 22, w + 44, h + 44, 96); ctx.save(); ctx.shadowColor = 'rgba(20,5,30,0.55)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20; ctx.fillStyle = '#17101a'; ctx.fill(f); ctx.restore(); ctx.strokeStyle = '#6b5a78'; ctx.lineWidth = 5; ctx.stroke(f);
  ctx.save(); ctx.clip(r(x, y, w, h, 76)); ctx.translate(x, y); ctx.scale(S, S); schermo(); ctx.restore();
  ctx.save(); ctx.clip(f); ctx.fillStyle = `rgba(255,255,255,0.07)`; const g = (t * 90) % 1900 - 500; ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g + 180, 0); ctx.lineTo(g - 380, 1700); ctx.lineTo(g - 560, 1700); ctx.fill(); ctx.restore();   // riflesso che scorre sul vetro
  // dita con lo smalto che lo tengono dal bordo sinistro
  for (let i = 0; i < 4; i++) { const yy = 850 + i * 108 + Math.sin(t * 2 + i) * 3; riempi(ctx, r(x - 66, yy, 116, 90, 44), '#eab894', { ombra: 9, luce: 8, linea: 6 }); riempi(ctx, r(x + 2, yy + 18, 44, 54, 22), '#b3203f', { ombra: 5, luce: 6, linea: 4 }); }
  if (sopra) { ctx.save(); ctx.translate(x, y); ctx.scale(S, S); sopra(); ctx.restore(); }
}
function foto(ctx, q, T) { telefonoInMano(ctx, T, () => fotoSchermo(ctx, q, T), () => pollice(ctx, T)); if (T.da('match') >= 0) { cuoricini(ctx, T.t * 1.3, 18, 10, 1070, 60, 1700, 46); } }
function chat(ctx, q, T) { telefonoInMano(ctx, T, () => chatSchermo(ctx, q, T)); }
function app(ctx, q, T) { telefonoInMano(ctx, T, () => appSchermo(ctx, q, T)); appVola(ctx, q, T); }

const volaCapi = (ctx, t, c, n, forte = 1) => { for (let i = 0; i < n; i++) { const u = (c * 0.8 * forte + rnd(i)) % 1.1, l = i % 2 ? 1 : -1; capo(ctx, CAPI[i % CAPI.length], 700 + l * (110 + u * 400), 1300 - Math.sin(u * 2.8) * (430 + rnd(i + 4) * 260) + u * 260, 190 + rnd(i + 8) * 70, l * (t * 2.4 + i)); } };
const mucchio = (ctx) => [[-290, 1660, 0.5, 2], [290, 1666, -0.4, 4], [-190, 1730, 2.6, 8], [220, 1745, 1.2, 6]].forEach(([dx, y, ro, k]) => capo(ctx, CAPI[k], 700 + dx, y, 230, ro));

// lei legge il posto assurdo: in piedi in camera col telefono, sgrana gli occhi, i punti di domanda che salgono
function reazione(ctx, q, T) {
  const { t, c } = T, k = pop(c / 0.3);
  mondo(ctx, 720, 1120, 1330 - 120 * out(c / 2), () => { stanza(ctx, t);
    con(ctx, 720, P0 - 40 * Math.sin(cl(c / 0.3) * Math.PI), 1, () => persona(ctx, 0, 0, 1, LEI({ giacca: null, borsa: null, inMano: null }), { t, posa: 'pensa', espr: 'sorpresa', sguardo: [0.3, 0.7] }));
    con(ctx, 790, P0 - 742, 0.9, () => { riempi(ctx, r(-44, -84, 88, 160, 16), '#1d1626', { ombra: 5, luce: 4, linea: 5 }); for (const y of [-58, -40]) { ctx.fillStyle = '#6a86c8'; ctx.beginPath(); ctx.arc(-20, y, 7, 0, TAU); ctx.fill(); } }, 0.12);
    luciStanza(ctx, t); luce(ctx, () => alone(ctx, 760, 850, 300, '120,165,255', 0.2 + 0.04 * Math.sin(t * 7)));
    for (let i = 0; i < 3; i++) { const u = cl((c - i * 0.12) / 0.35), x = 720 + [-235, 235, 200][i], y = [930, 740, 1010][i] + Math.sin(t * 4 + i) * 10; if (u > 0) con(ctx, x, y, Math.max(0.01, pop(u)) * k, () => { ctx.font = '900 170px Lato, sans-serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 26; ctx.strokeStyle = '#4a1440'; ctx.strokeText('?', 0, 0); ctx.fillStyle = ['#ffd23f', '#ff7fa0', '#8fe0ff'][i]; ctx.fillText('?', 0, 0); }, [-0.2, 0.2, 0][i]); } });
}
// la furia: salta sul posto, vapore dalle orecchie, cuscino che esplode in piume, tutto l'armadio per aria, il gatto guarda
function furia(ctx, q, T) {
  const { t, c } = T, k = out(c / 0.35), sx = Math.sin(t * 61) * 7 * k, sy = Math.cos(t * 53) * 6 * k, salto = Math.abs(Math.sin(t * 9)) * 46 * k;
  mondo(ctx, 700 + sx, (q.testa ? 1010 : 1130) + sy, (q.testa ? 1640 : 1330) - 170 * out(c / 2.4), () => { stanza(ctx, t); volaCapi(ctx, t, c + 0.3, 12, 1.5);
    con(ctx, 700, P0 - salto, 1, () => { persona(ctx, 0, 0, 1, LEI({ giacca: null, borsa: null }), { t, posa: 'balla', espr: 'furiosa' });
      ctx.save(); ctx.globalCompositeOperation = 'multiply'; sfuma(ctx, 0, -872, 118, 122, '#ff4a3a', 0.55 * k); ctx.restore();
      for (const l of [-1, 1]) for (let i = 0; i < 5; i++) { const u = (t * 1.7 + i / 5) % 1; sfuma(ctx, l * (112 + u * 170), -872 - u * 90, 20 + u * 46, 18 + u * 40, '#ffffff', 0.95 * (1 - u)); }
      for (let i = 0; i < 3; i++) { const a = -0.7 + i * 0.7, R = 176 + 14 * Math.sin(t * 20 + i); tratto(ctx, [[Math.sin(a) * R, -880 - Math.cos(a) * R], [Math.sin(a + 0.1) * (R + 34), -880 - Math.cos(a + 0.1) * (R + 34)], [Math.sin(a - 0.05) * (R + 50), -880 - Math.cos(a - 0.05) * (R + 50)], [Math.sin(a + 0.04) * (R + 96), -880 - Math.cos(a + 0.04) * (R + 96)]], '#ffd23f', 13); } });
    if (q.testa) { const e = T.da('esplode'); if (e >= 0) fontana(ctx, 700, P0 - salto - 960, 430 * pop(e / 0.35), 62, t, 26); }   // la testa che erutta come un vulcano
    mucchio(ctx); luciStanza(ctx, t); luce(ctx, () => alone(ctx, 700, 900, 900, '255,40,30', 0.2 * k + 0.05 * Math.sin(t * 14)));
    for (let i = 0; i < 34; i++) { const u = (c * (0.35 + rnd(i) * 0.3) + rnd(i + 3)) % 1, x = 700 + (rnd(i + 7) - 0.5) * 1300 + Math.sin(t * 2 + i) * 40, y = 480 + u * 1350; con(ctx, x, y, 0.8 + rnd(i + 2) * 0.7, () => { const p = P2((p) => { p.moveTo(-26, 0); p.quadraticCurveTo(0, -17, 28, -2); p.quadraticCurveTo(0, 13, -26, 0); }); forma(ctx, p, '#fff8ee', '#b8a8b8', 3); tratto(ctx, [[-32, 2], [22, -2]], '#b8a8b8', 2); }, Math.sin(t * 2.4 + i) * 1.2); } });
}
function armadio(ctx, q, T) {
  const { t, c } = T;
  mondo(ctx, 700, 1230, 1480 - 90 * out(c / 3), () => { stanza(ctx, t); volaCapi(ctx, t, c, q.volano ?? 14); persona(ctx, 700, P0, 0.98, LEI(q.vesti), { t, posa: q.posa || 'fianchi', espr: q.espr || 'schifata', sguardo: [0, 0.2] }); mucchio(ctx); luciStanza(ctx, t); });
}
function trasforma(ctx, q, T) {
  const { t, c } = T, d = T.da('indossa'), k = d >= 0;
  mondo(ctx, 700, 1230, 1480 - 120 * out(c / 2.5), () => { stanza(ctx, t); if (k) luce(ctx, () => { alone(ctx, 700, 1100, 760, '255,210,120', 0.5 * Math.exp(-d * 0.7)); });
    persona(ctx, 700, P0, 0.98, k ? LEI(GIUSTO) : LEI({ giacca: null, borsa: null }), { t, posa: k ? 'fianchi' : 'fermo', espr: k ? 'felice' : 'sorpresa' }); luciStanza(ctx, t);
    if (k) for (let i = 0; i < 26; i++) { const u = (t * 0.5 + rnd(i)) % 1, a = u * 7 + i, R = 250 - 60 * u; ctx.fillStyle = `rgba(255,236,150,${Math.sin(u * Math.PI)})`; ctx.beginPath(); ctx.arc(700 + Math.cos(a) * R, P0 - u * 1050, 9, 0, TAU); ctx.fill(); } });
  if (!k) { const u = out(c / 0.6); capo(ctx, 'maglione_verde', 60 + 480 * u, 380 + 400 * u, 420 - 60 * u, (1 - u) * -1.5); capo(ctx, 'pantaloni_beige', 1020 - 480 * u, 1500 - 330 * u, 520 - 60 * u, (1 - u) * 1.5); } else stelline(ctx, d);
  if (k && d < 0.2) { ctx.fillStyle = `rgba(255,250,235,${0.9 * (1 - d / 0.2)})`; ctx.fillRect(0, 0, W, H); }
}

// === IL CIELO VIVO: sole, nuvole a strati, il paese che scorre sotto, aereo a elica, uccelli, altri paracadutisti ============
const ORE = { giorno: { c: ['#2a78d0', '#74baf0', '#d6efff'], terra: ['#8fc45a', '#6aa84a', '#d8c25a', '#a8d06a'], nub: '#ffffff', nubo: '#b8d4ec', luce: '255,246,200', mare: '#3f9ad0' }, tramonto: { c: ['#5a2f86', '#e8567a', '#ffa85c', '#ffe0a0'], terra: ['#8a6a4a', '#a8794a', '#6a5a5a', '#c08a4a'], nub: '#ffe6d6', nubo: '#e08a90', luce: '255,214,140', mare: '#d8788a' } };
export function nube(ctx, x, y, s, O, a = 1) {   // nuvola disegnata: sagoma a bolle, pancia in ombra netta
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s); const p = P2((p) => { p.moveTo(-210, 50); p.bezierCurveTo(-270, 40, -260, -40, -190, -40); p.bezierCurveTo(-180, -120, -70, -140, -40, -80); p.bezierCurveTo(-10, -170, 130, -150, 130, -60); p.bezierCurveTo(200, -80, 260, -10, 200, 50); p.closePath(); });
  ctx.fillStyle = O.nub; ctx.fill(p); ctx.save(); ctx.clip(p); ctx.fillStyle = O.nubo; ctx.globalAlpha *= 0.75; ctx.beginPath(); ctx.moveTo(-280, 60); ctx.lineTo(-280, 6); ctx.bezierCurveTo(-150, 40, -90, -20, 0, 14); ctx.bezierCurveTo(80, 44, 160, -20, 270, 4); ctx.lineTo(270, 60); ctx.fill(); ctx.restore(); ctx.restore();
}
function aeroplano(ctx, x, y, s, t, rot = 0) {
  con(ctx, x, y, s, () => { riempi(ctx, P2((p) => { p.moveTo(-250, -14); p.lineTo(-300, -110); p.lineTo(-236, -110); p.lineTo(-170, -30); p.closePath(); }), '#d6402c', { ombra: 8, luce: 6, linea: 6 });
    riempi(ctx, P2((p) => { p.moveTo(-262, -18); p.bezierCurveTo(-120, -66, 130, -84, 214, -40); p.bezierCurveTo(250, -20, 250, 24, 206, 36); p.bezierCurveTo(60, 60, -120, 40, -262, 6); p.closePath(); }), '#f7f2e6', { ombra: 12, luce: 8, linea: 7 }); tratto(ctx, [[-240, 2], [0, 34, 222, 14]], '#d6402c', 13);
    for (let i = 0; i < 4; i++) riempi(ctx, r(-110 + i * 58, -40, 36, 34, 10), '#8fd0f0', { ombra: 4, luce: 5, linea: 4 }); riempi(ctx, P2((p) => { p.moveTo(-60, 6); p.lineTo(70, 6); p.lineTo(20, 110); p.lineTo(-90, 110); p.closePath(); }), '#d6402c', { ombra: 8, luce: 6, linea: 6 });
    ctx.fillStyle = 'rgba(60,50,70,0.35)'; ctx.beginPath(); ctx.ellipse(250, 0, 12, 100, 0, 0, TAU); ctx.fill(); const a = Math.cos(t * 40) * 96; tratto(ctx, [[250, -a], [250, a]], '#2a2430', 12); if (Math.sin(t * 7) > 0) luce(ctx, () => alone(ctx, -290, -112, 60, '255,60,60', 0.9)); }, rot);
}
function uccelli(ctx, t, n, x0, y0, col) { for (let i = 0; i < n; i++) { const x = (x0 + i * 74 + (i % 2) * 20 + t * 70) % 1400 - 160, y = y0 + Math.abs(i - n / 2) * 30 + Math.sin(t * 2 + i) * 12, a = Math.sin(t * 9 + i) * 20; tratto(ctx, [[x - 34, y - a], [x - 14, y - 16, x, y], [x + 14, y - 16, x + 34, y - a]], col, 7); } }
function altroParacadute(ctx, x, y, s, cols, t, i) {
  con(ctx, x, y + Math.sin(t * 1.2 + i) * 16, s, () => { for (const d of [-150, -75, 0, 75, 150]) tratto(ctx, [[d, -300], [0, -70]], 'rgba(50,30,60,0.7)', 5);
    const p = P2((p) => { p.moveTo(-190, -290); p.bezierCurveTo(-180, -480, 180, -480, 190, -290); for (let k = 0; k < 5; k++) p.quadraticCurveTo(190 - 76 * k - 38, -330, 190 - 76 * (k + 1), -290); p.closePath(); }); riempi(ctx, p, cols[0], { ombra: 14, luce: 10, linea: 7 }); dentro(ctx, p, () => { ctx.fillStyle = cols[1]; for (const l of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -470); ctx.quadraticCurveTo(l * 130, -430, l * 114, -280); ctx.lineTo(l * 38, -280); ctx.quadraticCurveTo(l * 46, -420, 0, -470); ctx.fill(); } });
    con(ctx, 0, 120, 0.2, () => persona(ctx, 0, 0, 1, { capelli: ['corto', 'coda'][i % 2], pelle: 1 + i, sopra: 'felpa', colSopra: cols[0], sotto: 'tuta', colSotto: '#2c3550' }, { t: t + i, posa: 'balla', espr: 'felice' })); }, Math.sin(t * 1.1 + i) * 0.1);
}
function cielo(ctx, t, ora, { orizzonte = 1330, cade = 0, altri = true, sole = [800, 420], aereo = [260, 330] } = {}) {
  const O = ORE[ora]; ctx.fillStyle = lin(ctx, 0, 0, 0, orizzonte + 60, ...O.c); ctx.fillRect(0, 0, W, H);
  luce(ctx, () => { alone(ctx, ...sole, 620, O.luce, 0.5); ctx.translate(...sole); ctx.rotate(t * 0.05); ctx.fillStyle = `rgba(${O.luce},0.1)`; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 1700, i / 12 * TAU, i / 12 * TAU + 0.2); ctx.fill(); } }); ctx.fillStyle = `rgb(${O.luce})`; ctx.beginPath(); ctx.arc(...sole, 86, 0, TAU); ctx.fill(); ctx.fillStyle = '#fffdf0'; ctx.beginPath(); ctx.arc(...sole, 66, 0, TAU); ctx.fill();
  // il mare, le colline, i campi a toppe che scorrono, case e strada con le macchinine
  ctx.fillStyle = O.mare; ctx.fillRect(0, orizzonte, W, 90); for (let i = 0; i < 16; i++) { ctx.fillStyle = `rgba(${O.luce},${0.3 + 0.4 * Math.abs(Math.sin(t * 2 + i))})`; ctx.fillRect(560 + rnd(i) * 460, orizzonte + 8 + i * 4, 40 + rnd(i + 4) * 70, 4); }
  ctx.fillStyle = O.terra[1]; ctx.beginPath(); ctx.moveTo(0, orizzonte + 100); ctx.lineTo(0, orizzonte - 40); ctx.bezierCurveTo(140, orizzonte - 130, 260, orizzonte - 20, 380, orizzonte - 60); ctx.bezierCurveTo(500, orizzonte - 60, 560, orizzonte + 50, 760, orizzonte + 92); ctx.lineTo(W, orizzonte + 80); ctx.lineTo(W, orizzonte + 130); ctx.lineTo(0, orizzonte + 130); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.rect(0, orizzonte + 84, W, H); ctx.clip(); const sc = (t * (0.1 + cade * 0.25)) % 1;
  for (let j = -1; j < 9; j++) { const Y = (n) => orizzonte + 84 + 9 * Math.pow(Math.max(0, n), 2.05), y0 = Y(j + sc), y1 = Y(j + 1 + sc); for (let i = -6; i < 7; i++) { const g = Math.floor(t * (0.1 + cade * 0.25)), X = (n, y) => 540 + n * (90 + (y - orizzonte - 84) * 0.72) + Math.sin(j - g) * 30; ctx.fillStyle = O.terra[Math.abs((i * 7 + (j - g) * 5) % 4)]; ctx.beginPath(); ctx.moveTo(X(i, y0), y0); ctx.lineTo(X(i + 1, y0), y0); ctx.lineTo(X(i + 1, y1), y1); ctx.lineTo(X(i, y1), y1); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(50,60,30,0.28)'; ctx.lineWidth = 4; ctx.stroke();
      if ((i * 3 + (j - g) * 11) % 5 === 0 && y1 - y0 > 24) { const s = (y1 - y0) / 110, x = X(i + 0.5, y1); con(ctx, x, y1 - 20 * s, s, () => { ctx.fillStyle = '#fbf0dc'; ctx.fillRect(-34, -44, 68, 44); ctx.fillStyle = '#c8482c'; ctx.beginPath(); ctx.moveTo(-46, -42); ctx.lineTo(0, -84); ctx.lineTo(46, -42); ctx.fill(); ctx.fillStyle = '#4a7a3a'; ctx.beginPath(); ctx.arc(70, -34, 30, 0, TAU); ctx.fill(); }); } } }
  ctx.restore(); ctx.fillStyle = lin(ctx, 0, orizzonte - 60, 0, orizzonte + 260, `rgba(${O.luce},0)`, `rgba(${O.luce},0.45)`, `rgba(${O.luce},0)`); ctx.fillRect(0, orizzonte - 60, W, 320);
  for (let i = 0; i < 6; i++) { const v = 16 + rnd(i) * 26, y = cade ? H - ((t * cade * (420 + rnd(i) * 260) + rnd(i + 4) * 2300) % 2400) + 200 : 150 + i * 190, x = cade ? rnd(i + 9) * W : ((rnd(i + 9) * 1700 + t * v) % 1700) - 300; nube(ctx, x, y, 0.55 + rnd(i + 2) * 0.6, O, 0.95); }
  if (aereo) aeroplano(ctx, aereo[0] + Math.sin(t * 0.7) * 26 + (cade ? 0 : t * 6 % 80), aereo[1] + Math.sin(t * 1.3) * 12, 0.6, t, -0.06); uccelli(ctx, t, 6, 420, 620, ora === 'giorno' ? '#2c4a6a' : '#5a2448');
  if (altri) { altroParacadute(ctx, 160, 1010, 0.52, ['#3aa0d8', '#fff2d0'], t, 0); altroParacadute(ctx, 938, 900, 0.42, ['#ffc42e', '#e8552c'], t, 1); }
}
function vento(ctx, q, T) {   // quello che si immagina: caduta libera con la gonna in faccia, scarpe e borsa che volano via
  const { t, c } = T; cielo(ctx, t, 'giorno', { cade: 1, altri: true, orizzonte: 1360 }); lineeVento(ctx, t, 'rgba(255,255,255,0.7)', 22);
  con(ctx, 540, 700, 0.86, () => { ctx.translate(-540, -690); gonnaInFaccia(ctx, q, T); });
  capo(ctx, 'borsa_rosa', 190 + Math.sin(t * 4) * 26, 700 - c * 90, 190, t * 3); capo(ctx, 'decollete_bordeaux', 900 + Math.cos(t * 3) * 24, 560 - c * 110, 190, -t * 2.6);
  for (let i = 0; i < 2; i++) nube(ctx, [60, 1010][i], H + 260 - ((t * 1500 + i * 1300) % 2700), 1.5, ORE.giorno);   // nuvole vicine che sfrecciano
}
function tacchi(ctx, q, T) {   // il campo di volo: il telo steso sull'erba, l'istruttore si dispera, la manica a vento, l'aereo che gira
  const { t, c } = T, b = T.da('buca'), sc = b >= 0 && b < 0.35 ? Math.sin(t * 80) * 10 * (1 - b / 0.35) : 0; ctx.save(); ctx.translate(sc, 0);
  cielo(ctx, t, 'giorno', { orizzonte: 700, altri: false, aereo: null, sole: [180, 190] }); altroParacadute(ctx, 560, 420, 0.5, ['#3aa0d8', '#fff2d0'], t, 0);
  ctx.fillStyle = lin(ctx, 0, 800, 0, H, '#8fce5a', '#4f9a3a'); ctx.fillRect(-20, 800, W + 40, H);
  riempi(ctx, P2((p) => { p.moveTo(-30, 830); p.lineTo(-30, 560); p.quadraticCurveTo(120, 440, 290, 560); p.lineTo(290, 830); p.closePath(); }), '#c8d2dc', { ombra: 14, luce: 10, linea: 7 }); riempi(ctx, r(20, 640, 220, 190, 6), '#4a5870', { ombra: 6, luce: 0, linea: 6 }); testo(ctx, 'LANCI', 132, 612, 58, '#c8323c', { peso: 900, al: 'center' });   // hangar
  aeroplano(ctx, 410 + (c * 30), 790, 0.62, t); 
  tratto(ctx, [[1010, 850], [1010, 440]], '#4a3a4a', 15); const w = Math.sin(t * 5) * 18; riempi(ctx, P2((p) => { p.moveTo(1010, 440); p.bezierCurveTo(930, 430 + w, 860, 450 - w, 780, 470 + w); p.lineTo(784, 510 + w); p.bezierCurveTo(870, 510 - w, 930, 520 + w, 1010, 524); p.closePath(); }), '#ff7a1a', { ombra: 8, luce: 6, linea: 6 });
  con(ctx, 900, 1090, 0.5, () => persona(ctx, 0, 0, 1, { capelli: 'corto', colCapelli: '#3a2416', pelle: 2, barba: '#3a2416', sopra: 'felpa', colSopra: '#2f6fb8', sotto: 'tuta', colSotto: '#23304a', occhiali: true }, { t, posa: b >= 0 ? 'facepalm' : 'mostra', posa2: null, espr: b >= 0 ? 'deluso' : 'sorpresa', sguardo: [-1, 0.6] }));
  // il telo steso, gonfiato dal vento
  const y = (x) => 1010 + Math.sin(x * 0.006 + t * 2.2) * 18, tel = P2((p) => { p.moveTo(-60, y(0) + 40); for (let x = 0; x <= 1140; x += 60) p.lineTo(x, y(x)); p.lineTo(1300, H + 40); p.lineTo(-200, H + 40); p.closePath(); }); riempi(ctx, tel, '#ff8a2e', { ombra: 12, luce: 12, linea: 9 });
  dentro(ctx, tel, () => { for (let i = -5; i < 6; i++) if (i % 2) { ctx.fillStyle = '#fff0dc'; ctx.beginPath(); ctx.moveTo(540 + i * 110, 960); ctx.lineTo(540 + (i + 1) * 110, 960); ctx.lineTo(540 + (i + 1) * 260, H + 40); ctx.lineTo(540 + i * 260, H + 40); ctx.fill(); } for (let i = 0; i < 6; i++) tratto(ctx, [[-60, 1110 + i * 140], [400, 1080 + i * 140 + Math.sin(t * 2.4 + i) * 26, 1140, 1130 + i * 140]], 'rgba(110,35,0,0.24)', 13); });
  scarpaSulTelo(ctx, q, T);
  for (let i = 0; i < 26; i++) { const x = (rnd(i) * 1200 + t * (60 + rnd(i + 2) * 90)) % 1200 - 60, yy = 760 + rnd(i + 5) * 900 + Math.sin(t * 3 + i) * 24; con(ctx, x, yy, 1, () => { ctx.fillStyle = i % 3 ? 'rgba(110,170,60,0.95)' : '#fffbe0'; ctx.beginPath(); ctx.ellipse(0, 0, 13, 5, 0, 0, TAU); ctx.fill(); }, t * 4 + i); }
  luce(ctx, () => raggio(ctx, [40, 0], [360, 0], [420, 1500], [1100, 1500], '255,240,180', 0.24)); ctx.restore();
}

// === LA CABINA DELL'AEREO: portellone aperto sul tramonto, altri paracadutisti, caschi e ganci che dondolano, spia, reti ====
const TUTA = (col, x) => ({ sopra: 'felpa', colSopra: col, sotto: 'tuta', colSotto: '#2c3550', scarpe: 'sneaker', ...x });
function casco(ctx, x, y, s, col, a) { con(ctx, x, y, s, () => { tratto(ctx, [[0, -90], [0, 0]], '#1b2130', 7); riempi(ctx, P2((p) => { p.moveTo(-62, 74); p.bezierCurveTo(-84, -30, 84, -30, 62, 74); p.quadraticCurveTo(0, 92, -62, 74); p.closePath(); }), col, { ombra: 9, luce: 8, linea: 6 }); riempi(ctx, r(-50, 36, 100, 30, 14), '#2a3246', { ombra: 3, luce: 5, linea: 4 }); }, a); }
function zaino(ctx, x, y, s, col) { con(ctx, x, y, s, () => { riempi(ctx, r(-96, -210, 192, 216, 44), col, { ombra: 14, luce: 10, linea: 7 }); riempi(ctx, r(-66, -120, 132, 92, 18), col, { ombra: 8, luce: 8, linea: 5 }); for (const l of [-1, 1]) tratto(ctx, [[l * 60, -206], [l * 60, -130]], '#23222e', 16); tratto(ctx, [[-30, -206], [0, -250, 30, -206]], '#23222e', 13); riempi(ctx, r(-24, -90, 48, 24, 6), '#ffd23f', { ombra: 3, luce: 3, linea: 4 }); }); }
function cabina(ctx, t, { gente = true } = {}) {
  const O = ORE.tramonto, trema = Math.sin(t * 31) * 2; ctx.translate(0, trema);
  ctx.fillStyle = gr(ctx, 0, P0, [[0, '#4a5a7e'], [0.5, '#6a7ca2'], [1, '#4c5b7c']]); ctx.fillRect(-60, -60, 1520, P0 + 60);
  riempi(ctx, r(-60, -60, 1520, 250, 0), '#3c4a6a', { ombra: 12, luce: 0, linea: 7 });
  for (let i = 0; i < 6; i++) { const x = 20 + i * 250; riempi(ctx, r(x, 190, 44, P0 - 190, 6), '#7f92b8', { ombra: 9, luce: 7, linea: 5 }); for (let j = 0; j < 11; j++) { ctx.fillStyle = '#3a4662'; ctx.beginPath(); ctx.arc(x + 22, 250 + j * 130, 7, 0, TAU); ctx.fill(); } }
  // oblò con le nuvole che corrono
  for (const [k, x] of [[0, 160], [1, 410]]) { riempi(ctx, P2((p) => p.arc(x, 560, 98, 0, TAU)), '#c9d4e8', { ombra: 8, luce: 8, linea: 7 }); const v = P2((p) => p.arc(x, 560, 74, 0, TAU)); dentro(ctx, v, () => { ctx.fillStyle = gr(ctx, 480, 640, [[0, '#8a4a8e'], [0.6, '#ff8a6a'], [1, '#ffd890']]); ctx.fillRect(x - 80, 480, 160, 160); for (let i = 0; i < 2; i++) nube(ctx, x + 300 - ((t * 190 + i * 300 + k * 150) % 600), 590, 0.4, O); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.moveTo(x - 60, 640); ctx.lineTo(x + 10, 480); ctx.lineTo(x + 40, 480); ctx.lineTo(x - 30, 640); ctx.fill(); }); ctx.strokeStyle = '#2c3650'; ctx.lineWidth = 6; ctx.stroke(v); }
  // portellone aperto: tramonto, nuvole, la costa in basso, uno stormo
  const p = r(700, 330, 560, 1290, 110); dentro(ctx, p, () => { ctx.fillStyle = gr(ctx, 330, 1400, [[0, '#5a2f86'], [0.4, '#e8567a'], [0.75, '#ffa85c'], [1, '#ffe0a0']]); ctx.fillRect(690, 320, 600, 1320); luce(ctx, () => alone(ctx, 1080, 960, 460, O.luce, 0.8)); ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(1080, 960, 64, 0, TAU); ctx.fill();
    ctx.fillStyle = O.mare; ctx.fillRect(690, 1330, 600, 320); for (let i = 0; i < 9; i++) { const x = 1330 - ((t * 60 + i * 130) % 760); ctx.fillStyle = O.terra[i % 4]; ctx.beginPath(); ctx.ellipse(x, 1500 + (i % 3) * 46, 130, 40, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffe6c0'; ctx.fillRect(x - 20, 1470 + (i % 3) * 46, 16, 16); ctx.fillRect(x + 14, 1476 + (i % 3) * 46, 12, 12); }
    for (let i = 0; i < 5; i++) nube(ctx, 1500 - ((t * (150 + i * 46) + i * 260) % 1000), 520 + i * 190, 0.55 + (i % 3) * 0.2, O, 0.95); for (let i = 0; i < 4; i++) { const x = 1260 - ((t * 40 + i * 60) % 620), a = Math.sin(t * 9 + i) * 11; tratto(ctx, [[x - 20, 640 + i * 16 - a], [x, 640 + i * 16], [x + 20, 640 + i * 16 - a]], '#5a2448', 5); } });
  ctx.strokeStyle = '#26304a'; ctx.lineWidth = 46; ctx.stroke(p); ctx.strokeStyle = '#ffcf3a'; ctx.lineWidth = 30; ctx.stroke(p); ctx.save(); ctx.setLineDash([46, 46]); ctx.strokeStyle = '#1a1c26'; ctx.stroke(p); ctx.restore();
  // cavo coi ganci, caschi appesi, spia verde, cartello
  tratto(ctx, [[-60, 236], [1460, 236]], '#1b2130', 9); for (let i = 0; i < 5; i++) { const x = 90 + i * 130; con(ctx, x, 240, 1, () => { tratto(ctx, [[0, 0], [0, 96]], '#ffcf3a', 12); ctx.strokeStyle = '#d9dde6'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, 116, 20, 0, TAU); ctx.stroke(); }, Math.sin(t * 3 + i) * 0.22); }
  [['#e8452c', 285], ['#38b6c8', 545], ['#ffc42e', 30]].forEach(([c, x], i) => casco(ctx, x, 760, 0.95, c, Math.sin(t * 2.7 + i * 1.3) * 0.16));
  const on = Math.sin(t * 6) > -0.2; riempi(ctx, r(560, 306, 100, 176, 18), '#232a3c', { ombra: 6, luce: 5, linea: 6 }); ctx.fillStyle = '#5a2020'; ctx.beginPath(); ctx.arc(610, 352, 29, 0, TAU); ctx.fill(); ctx.fillStyle = on ? '#58ff86' : '#1c6a34'; ctx.beginPath(); ctx.arc(610, 434, 29, 0, TAU); ctx.fill(); if (on) luce(ctx, () => alone(ctx, 610, 434, 180, '80,255,130', 0.6));
  // pavimento a scaglie
  ctx.fillStyle = gr(ctx, P0, 2260, [[0, '#56627e'], [1, '#2c3448']]); ctx.fillRect(-60, P0, 1520, 700); ctx.strokeStyle = 'rgba(20,26,44,0.5)'; ctx.lineWidth = 7; for (let i = 0; i < 40; i++) { const x = (i % 10) * 150 + ((i / 10 | 0) % 2) * 75, y = P0 + 70 + (i / 10 | 0) * 110; ctx.beginPath(); ctx.moveTo(x - 20, y + 10); ctx.lineTo(x + 20, y - 10); ctx.stroke(); } ctx.save(); ctx.setLineDash([60, 60]); tratto(ctx, [[640, P0 + 12], [1320, P0 + 12]], '#ffcf3a', 26); ctx.restore();
  // panca: due paracadutisti e l'istruttore
  if (gente) { con(ctx, 110, 1590, 0.66, () => persona(ctx, 0, 0, 1, TUTA('#38a0b8', { capelli: 'coda', colCapelli: '#d8a04a', pelle: 0, seme: 3 }), { t, posa: gente.posa || 'fermo', espr: gente.espr || 'felice', sguardo: [1, 0] })); con(ctx, 330, 1590, 0.7, () => persona(ctx, 0, 0, 1, TUTA('#e8752c', { capelli: 'corto', colCapelli: '#1c120c', barba: '#2a1a12', pelle: 3, occhiali: true, seme: 6 }), { t: t + 1, posa: gente.posa2 || 'conserte', espr: gente.espr2 || 'sicuro', sguardo: [1, 0] })); }
  riempi(ctx, r(-60, 1480, 560, 60, 12), '#c8482c', { ombra: 10, luce: 8, linea: 7 }); for (const x of [20, 430]) riempi(ctx, r(x, 1540, 34, 104, 4), '#8a96b0', { ombra: 6, luce: 5, linea: 5 }); zaino(ctx, 190, 1660, 0.8, '#3f8a5a'); zaino(ctx, 20, 1668, 0.86, '#7a4ab0');
}
function luciCabina(ctx, t, rosa = 0) {
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#d8cbe6'; ctx.fillRect(-60, -60, 1520, 2400); ctx.restore();
  luce(ctx, () => { raggio(ctx, [700, 300], [1270, 300], [-200, 1750], [760, 2100], rosa ? '255,140,170' : '255,190,110', 0.17 + 0.03 * Math.sin(t * 4)); alone(ctx, 1000, 950, 900, rosa ? '255,110,150' : '255,170,90', 0.09); });
  pulviscolo(ctx, t * 5, 0, 1400, 380, 1500, 50, '255,232,180');
  for (let i = 0; i < 9; i++) { const u = (t * (1.3 + rnd(i)) + rnd(i + 3)) % 1, y = 520 + rnd(i + 6) * 900; tratto(ctx, [[1260 - u * 1200, y], [1160 - u * 1200, y + 8, 1040 - u * 1200, y]], `rgba(255,255,255,${0.5 * Math.sin(u * Math.PI)})`, 6); }   // l'aria che entra
}
const cinghie = (ctx) => { for (const l of [-1, 1]) { tratto(ctx, [[l * 62, -712], [l * 56, -600, l * 62, -486]], '#6b2406', 25); tratto(ctx, [[l * 62, -712], [l * 56, -600, l * 62, -486]], '#ff7a1a', 16); } tratto(ctx, [[-62, -606], [62, -606]], '#6b2406', 24); tratto(ctx, [[-62, -606], [62, -606]], '#ff7a1a', 15); forma(ctx, r(-20, -624, 40, 36, 7), '#d9dde6', '#474c5c', 5); };
function aereo(ctx, q, T) {
  const { t, c } = T, k = out(c / 1.1);
  mondo(ctx, 740, 1180, 1560 - 130 * out(c / 2.6), () => { cabina(ctx, t); con(ctx, 380 + 340 * k, P0 + 60, 1.04, () => { persona(ctx, 0, 0, 1, LEI({ ...GIUSTO, seme: 2 }), { t, posa: k < 0.97 ? 'cammina' : 'fianchi', passo: t * 8, espr: 'felice', sguardo: [0.6, 0] }); cinghie(ctx); }); luciCabina(ctx, t); });
}
function leoInCabina(ctx, T, o, cam) {   // Leo a mezzo busto, appoggiato alla pila di zaini, davanti al portellone
  const { t } = T; mondo(ctx, ...cam, () => { cabina(ctx, t, { gente: o.gente });
    luce(ctx, () => alone(ctx, 860, 860, 640, o.cuori ? '255,130,160' : '255,220,140', 0.35)); con(ctx, 860, 800 + Math.sin(t * 2) * 4, 0.8, () => volto_lui(ctx, { t, veste: 'camicia', vento: 1, imbrago: true, guarda: [-0.25, 0.1], ...o }));
    [[560, 1740, 1.25, '#e8452c'], [1170, 1744, 1.3, '#38a0b8'], [860, 1780, 1.5, '#ffb02e'], [420, 1900, 1.4, '#7a4ab0'], [700, 1960, 1.5, '#3f8a5a'], [1010, 1960, 1.5, '#e8752c'], [1300, 1930, 1.5, '#c8323c']].forEach((z) => zaino(ctx, ...z)); luciCabina(ctx, t, o.cuori ? 1 : 0); });
}
function lui(ctx, q, T) {
  const { t, c } = T; leoInCabina(ctx, T, { espr: q.espr || 'mezzo', gente: { espr: 'sorpresa', posa2: 'fermo', espr2: 'sorpresa' } }, [770, 1090, 1800 - 170 * out(c / 2.2)]);
  for (let i = 0; i < 9; i++) { const a = Math.abs(Math.sin(t * 2.4 + i * 1.7)), px = (i % 2 ? 40 : 850) + rnd(i) * 190, py = 180 + rnd(i + 5) * 760, R = 30 * a; tratto(ctx, [[px - R, py], [px + R, py]], `rgba(255,250,210,${a})`, 6); tratto(ctx, [[px, py - R], [px, py + R]], `rgba(255,250,210,${a})`, 6); }
}
function bava(ctx, q, T) {   // lei intera in cabina: la bava scende fino a terra, la pozza si allarga, gli altri guardano
  const { t, c } = T, d = T.da('bava'), k = d < 0 ? 0 : cl(d / 0.55), po = d < 0 ? 0 : out((d - 0.4) / 0.7);
  mondo(ctx, 640, 1170, 1400 - 130 * out(c / 2), () => { cabina(ctx, t, { gente: { espr: 'schifata', posa2: 'facepalm', espr2: 'deluso' } }); const x = 700, y = P0 + 60;
    if (po > 0) { riempi(ctx, P2((p) => p.ellipse(x + 10, y + 16, 250 * po + 6, 42 * po + 2, 0, 0, TAU)), '#9fdcff', { ombra: 6, luce: 6, linea: 5 }); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 5; const u = (t * 1.6) % 1; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.ellipse(x + 26, y + 16, 200 * u * po, 32 * u * po, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
    con(ctx, x, y, 1.04, () => { persona(ctx, 0, 0, 1, LEI({ ...GIUSTO, seme: 2 }), { t, posa: 'fermo', espr: 'sbava', sguardo: [0.7, 0] }); cinghie(ctx);
      if (k > 0) { const y1 = -800 + 800 * k, w = Math.sin(t * 5) * 12, p = P2((p) => { p.moveTo(-9, -806); p.bezierCurveTo(4 + w, -620, 12 - w, -380, 8, y1 - 22); p.bezierCurveTo(-4, y1 - 6, 2, y1 + 14, 14, y1 + 14); p.bezierCurveTo(27, y1 + 14, 31, y1 - 6, 19, y1 - 22); p.bezierCurveTo(20 - w, -380, 13 + w, -620, 9, -806); p.closePath(); }); ctx.save(); ctx.globalAlpha = 0.88; riempi(ctx, p, '#b8e6ff', { ombra: 2, luce: 3, linea: 3 }); ctx.restore(); } });
    cuoricini(ctx, t, 8, 440, 540, 480, 1100, 34); cuoricini(ctx, t + 0.5, 8, 870, 960, 480, 1100, 34); luciCabina(ctx, t); });
}
function cuori(ctx, q, T) {   // Leo cotto: cuori al posto degli occhi, la cabina diventa rosa, i due dietro applaudono
  const { t, c } = T, d = T.da('cuori'), b = d < 0 ? 0 : Math.max(0, Math.sin(t * 8)) * 26;
  leoInCabina(ctx, T, { espr: 'cotto', cuori: d >= 0, guarda: [0, 0], gente: { posa: 'balla', espr: 'felice', posa2: 'balla', espr2: 'felice' } }, [780, 1060, 1720 - 190 * out(c / 1.8) - b]);
  if (d >= 0) { cuoricini(ctx, t * 1.5, 14, 20, 270, 60, 1400, 50); cuoricini(ctx, t * 1.5 + 0.4, 14, 880, 1060, 60, 1400, 50); }
}

// === IL FINALE =============================================================================================================
export function petali(ctx, t, n) { for (let i = 0; i < n; i++) { const u = (t * (0.35 + rnd(i) * 0.4) + rnd(i + 3)) % 1, x = rnd(i + 7) * W + Math.sin(t * 2 + i) * 60; con(ctx, x, H - u * (H + 100) + 50, 0.8 + rnd(i) * 0.6, () => { const p = P2((p) => { p.moveTo(0, -20); p.bezierCurveTo(26, -18, 22, 16, 0, 22); p.bezierCurveTo(-20, 12, -22, -14, 0, -20); }); forma(ctx, p, i % 2 ? '#ff6f92' : '#ffd0da', '#a8284c', 3); }, t * 3 + i); } }
function bacio(ctx, q, T) {
  const { t, c } = T; cielo(ctx, t, 'tramonto', { cade: 0.8, orizzonte: 1300, sole: [540, 640], aereo: [230, 230] }); lineeVento(ctx, t, 'rgba(255,244,224,0.6)', 14);
  con(ctx, 540, 760, 0.7 + 0.06 * out(c / 2.4), () => { ctx.translate(-540, -830); coppiaBacio(ctx, T, 1.36); });
  const O = ORE.tramonto; for (let i = 0; i < 5; i++) nube(ctx, 30 + i * 260 + Math.sin(t * 1.4 + i) * 30, 1400 + (i % 2) * 50 + Math.cos(t * 2 + i) * 14, 1.35, O); ctx.fillStyle = O.nub; ctx.fillRect(0, 1450, W, H); for (let i = 0; i < 5; i++) nube(ctx, -20 + i * 280, 1760 + (i % 2) * 70, 1.7, O);
  petali(ctx, t, 26); cuoricini(ctx, t * 1.4, 9, 20, 190, 80, 1300, 40); cuoricini(ctx, t * 1.4 + 0.5, 9, 890, 1060, 80, 1300, 40); luce(ctx, () => alone(ctx, 540, 640, 760, '255,200,120', 0.2));
}
function paracadute(ctx, q, T) {
  const { t, c } = T, a = T.da('apri'), k = a < 0 ? 0 : pop(a / 0.55), dy = a < 0 ? c * 60 : -90 * (1 - out(a / 0.6)) + 30 * Math.sin(t * 1.4), z = (q.vicino ? 1.7 : 1) * (1 + 0.07 * out((q.vicino ? c : Math.max(0, a)) / 3));   // vicino: stacco stretto sulla coppia
  ctx.save(); ctx.translate(540, q.vicino ? 700 : 760); ctx.scale(z, z); ctx.translate(-540, q.vicino ? -960 : -760);
  cielo(ctx, t, 'tramonto', { cade: a < 0 ? 0.8 : 0, orizzonte: 1340, sole: [800, 980], aereo: [230, 210] }); if (a < 0) lineeVento(ctx, t, 'rgba(255,255,255,0.6)', 18);
  con(ctx, 540 + Math.sin(t * 1.1) * 34, 1200 + dy, 1, () => { if (k > 0.02) con(ctx, 0, -70, 1, () => calotta(ctx, t, k)); con(ctx, -92, 190, 0.68, () => persona(ctx, 0, 0, 1, LEO, { t, posa: 'fermo', espr: 'felice', sguardo: [1, 0] }), 0.06); con(ctx, 88, 190, 0.66, () => { persona(ctx, 0, 0, 1, LEI(GIUSTO), { t, posa: 'saluta', espr: 'felice', sguardo: [-1, 0] }); cinghie(ctx); }, -0.06); }, Math.sin(t * 1.1) * 0.06);
  if (a >= 0 && a < 2.6) for (let i = 0; i < 44; i++) { const q2 = rnd(i) * TAU, R = (200 + rnd(i + 5) * 620) * out(a / 0.9); con(ctx, 540 + Math.cos(q2) * R, 560 + Math.sin(q2) * R * 0.8 + a * a * 120, 1, () => { ctx.globalAlpha = cl((2.6 - a) * 1.4); ctx.fillStyle = ['#ffd23f', '#ff5b84', '#8fe0ff', '#fff'][i % 4]; ctx.fillRect(-11, -7, 22, 14); }, t * 6 + i); }
  petali(ctx, t, 16); cuoricini(ctx, t, 8, 30, 250, 150, 1300, 34); cuoricini(ctx, t + 0.5, 8, 830, 1050, 150, 1300, 34); ctx.restore();
}
export const VIVE = { foto, chat, app, reazione, furia, armadio, trasforma, vento, tacchi, aereo, lui, bava, cuori, bacio, paracadute };
