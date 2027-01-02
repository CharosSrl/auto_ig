// PRESET storia2d — VOLTI DA CINEMA (Antonio, 2026-12-31, format "primo appuntamento su Tinder": "quasi un'inquadratura
// cinematografica", "un figo da paura"). Primi piani grandi e dettagliati di LEI (la protagonista fissa) e di LUI (Leo, il
// match fisso: moro mediterraneo, occhi verdi, barba di tre giorni). Tutti e due adulti. Bello per viso, luce e vestiti,
// mai scene sessuali. Coordinate: (0,0) = centro del viso, il viso di lei è largo circa 420.
const TAU = Math.PI * 2;
export const P2 = (f) => { const p = new Path2D(); f(p); return p; };
export function forma(ctx, p, fill, linea = null, lw = 5) {
  ctx.fillStyle = fill; ctx.fill(p);
  if (linea) { ctx.strokeStyle = linea; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(p); }
}
export function dentro(ctx, p, f) { ctx.save(); ctx.clip(p); f(); ctx.restore(); }
export function tratto(ctx, pts, col, lw, chiudi) {   // pts: [x,y] poi bezier di 6 numeri o quadratiche di 4
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (const q of pts.slice(1)) q.length === 6 ? ctx.bezierCurveTo(...q) : q.length === 4 ? ctx.quadraticCurveTo(...q) : ctx.lineTo(...q);
  if (chiudi) ctx.closePath();
  ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
}
export function sfuma(ctx, x, y, rx, ry, col, a = 1, rot = 0) {   // macchia morbida (senza filtri: veloce)
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, ry / rx); ctx.globalAlpha *= a;
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, col); g.addColorStop(0.45, col + 'aa'); g.addColorStop(1, col + '00');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill(); ctx.restore();
}
export function cuore(ctx, x, y, r, col, linea = null, lw = 4) {
  const p = P2((p) => { p.moveTo(x, y + r * 0.95); p.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.95, y - r * 1.15, x, y - r * 0.42);
    p.bezierCurveTo(x + r * 0.95, y - r * 1.15, x + r * 1.5, y - r * 0.1, x, y + r * 0.95); p.closePath(); });
  forma(ctx, p, col, linea, lw); return p;
}
const lin = (ctx, x0, y0, x1, y1, ...c) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); c.forEach((k, i) => g.addColorStop(i / (c.length - 1), k)); return g; };

// --- occhio: +x è sempre il lato esterno -------------------------------------------------------------------
function occhio(ctx, l, o) {
  const { x, y, w, h, iride, t = 0, lid = 0, guarda = [0, 0], donna, lucidi, riflesso, cuori, ira = 0 } = o;
  const batte = !cuori && !o.fisso && ((t * 0.31 + 0.35) % 2.6) < 0.05;
  ctx.save(); ctx.translate(l * x, y); ctx.scale(l, 1); ctx.rotate(donna ? -0.07 : -0.02);
  const a = P2((p) => { p.moveTo(-w, h * 0.34); p.bezierCurveTo(-w * 0.62, -h * 1.2, w * 0.42, -h * 1.42, w, -h * 0.2);
    p.bezierCurveTo(w * 0.6, h * 0.92, -w * 0.4, h * 1.12, -w, h * 0.34); p.closePath(); });
  if (batte) { tratto(ctx, [[-w, h * 0.34], [0, h * 1.1, w, -h * 0.05]], '#1c0e0c', donna ? 11 : 8); ctx.restore(); return; }
  forma(ctx, a, lin(ctx, 0, -h, 0, h, '#d9ccd0', '#fffaf6', '#f4e6e4'));
  dentro(ctx, a, () => {
    const gx = guarda[0] * w * 0.26 * l, gy = guarda[1] * h * 0.3 - h * 0.08, r = h * 0.98;
    if (cuori) {
      const b = 1 + 0.13 * Math.abs(Math.sin(t * 7)); cuore(ctx, gx, gy + 2, r * 0.98 * b, '#ff2e55', '#a30f2e', 4);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(gx - r * 0.42, gy - r * 0.36, r * 0.17, r * 0.24, 0.6, 0, TAU); ctx.fill();
    } else {
      const g = ctx.createRadialGradient(gx, gy + r * 0.45, r * 0.1, gx, gy, r);
      g.addColorStop(0, iride[0]); g.addColorStop(0.62, iride[1]); g.addColorStop(0.92, iride[2]); g.addColorStop(1, '#140a08');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(gx, gy, r, 0, TAU); ctx.fill();
      ctx.strokeStyle = iride[0]; ctx.globalAlpha = 0.45; ctx.lineWidth = 2;
      for (let i = 0; i < 22; i++) { const q = i / 22 * TAU; ctx.beginPath(); ctx.moveTo(gx + Math.cos(q) * r * 0.46, gy + Math.sin(q) * r * 0.46); ctx.lineTo(gx + Math.cos(q) * r * 0.82, gy + Math.sin(q) * r * 0.82); ctx.stroke(); }
      ctx.globalAlpha = 1; ctx.fillStyle = '#0a0506'; ctx.beginPath(); ctx.arc(gx, gy, r * (lucidi ? 0.52 : 0.42), 0, TAU); ctx.fill();
      if (riflesso) {   // lo schermo del telefono riflesso, col cuoricino del match
        ctx.save(); ctx.translate(gx + 2 * l, gy + r * 0.1); ctx.scale(l, 1); ctx.fillStyle = '#e9f3ff'; ctx.beginPath(); ctx.roundRect(-r * 0.24, -r * 0.4, r * 0.48, r * 0.8, 4); ctx.fill();
        cuore(ctx, 0, 0, r * 0.17, '#ff3b62'); ctx.restore();
      }
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(gx - r * 0.38 * l, gy - r * 0.42, r * 0.25, r * 0.2, -0.4, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(gx + r * 0.42 * l, gy + r * 0.4, r * 0.11, 0, TAU); ctx.fill();
    }
    if (lucidi) {   // lacrima che trema sul bordo basso e luccica
      const v = Math.sin(t * 5) * 2; ctx.fillStyle = 'rgba(214,238,255,0.72)'; ctx.beginPath(); ctx.moveTo(-w, h * 0.34);
      ctx.bezierCurveTo(-w * 0.4, h * 0.62 + v, w * 0.4, h * 0.42 - v, w, -h * 0.14); ctx.lineTo(w, h * 1.4); ctx.lineTo(-w, h * 1.4); ctx.fill();
      ctx.fillStyle = '#fff'; for (const [u, q] of [[-0.45, 4], [0.05, 6], [0.5, 4]]) { ctx.beginPath(); ctx.ellipse(u * w + v, h * 0.62 - Math.abs(u) * 9, q * 2, q, 0, 0, TAU); ctx.fill(); }
    }
    const g2 = lin(ctx, 0, -h * 1.1, 0, -h * 0.1, 'rgba(60,20,30,0.5)', 'rgba(60,20,30,0)'); ctx.fillStyle = g2; ctx.fillRect(-w, -h * 1.5, w * 2, h * 1.5);
    if (lid) { ctx.fillStyle = o.pelle2; ctx.beginPath(); ctx.moveTo(-w * 1.2, -h * 2); ctx.lineTo(w * 1.2, -h * 2); ctx.lineTo(w * 1.2, -h * 1.1 + h * 1.5 * lid - ira * h * 0.6); ctx.lineTo(-w * 1.2, -h * 1.1 + h * 1.5 * lid + ira * h * 0.8); ctx.fill(); }
  });
  const su = -h * 1.1 + h * 1.5 * lid;      // bordo della palpebra
  if (lid) tratto(ctx, [[-w * 0.92, Math.max(h * 0.1, su + ira * h * 0.8)], [w * 0.95, Math.min(-h * 0.1, su - ira * h * 0.4)]], '#1c0e0c', donna ? 11 : 9);
  else tratto(ctx, [[-w, h * 0.34], [-w * 0.62, -h * 1.2, w * 0.42, -h * 1.42, w, -h * 0.2]], '#1c0e0c', donna ? 11 : 8);
  if (donna) {
    tratto(ctx, [[w * 0.9, -h * 0.34], [w * 1.1, -h * 0.4, w * 1.36, -h * 0.82]], '#1c0e0c', 9);
    for (const [k, L] of [[0.1, 22], [0.36, 27], [0.6, 29], [0.82, 27]]) { const px = w * k, py = lid ? Math.min(su, -h * 0.3) : -h * (1.03 - 0.75 * k * k); tratto(ctx, [[px, py], [px + L * 0.3, py - L * 0.75, px + L * 0.95, py - L]], '#1c0e0c', 5); }
    tratto(ctx, [[-w * 0.6, h * 0.7], [0, h * 1.06, w * 0.8, h * 0.14]], 'rgba(60,20,20,0.55)', 3.5);
  } else tratto(ctx, [[-w * 0.7, h * 0.72], [0, h * 1.12, w * 0.8, h * 0.3]], 'rgba(70,30,20,0.6)', 4);
  if (!lid) tratto(ctx, [[-w * 0.75, -h * 0.82], [-w * 0.2, -h * 1.72, w * 0.5, -h * 1.72, w * 0.98, -h * 0.82]], 'rgba(120,50,40,0.55)', 4);
  ctx.restore();
}
function sopracciglio(ctx, l, { x, y, w, su = 0, giu = 0, spess, col }) {   // su: alza tutto; giu: abbassa la punta interna (rabbia)
  ctx.save(); ctx.translate(l * x, y - su); ctx.scale(l, 1);
  const p = P2((p) => { p.moveTo(-w, 12 + giu + spess * 0.3); p.bezierCurveTo(-w * 0.95, giu - spess * 0.7, w * 0.1, -spess * 1.7 - 6 - giu * 0.25, w * 1.08, -giu * 0.55 + 10);
    p.bezierCurveTo(w * 0.35, -spess * 0.4 - giu * 0.1, -w * 0.4, spess * 0.4 + giu * 0.4, -w, 12 + giu + spess * 0.3); p.closePath(); });
  forma(ctx, p, col, col, 3); ctx.restore();
}

// --- LEI ----------------------------------------------------------------------------------------------------
// o: { t, espr: 'sogno'|'urlo'|'bava'|'furia'|'felice', guarda, lucidi, riflesso, cuori, bava, rosso 0-1, luceSotto, maglia, vento }
export function volto_lei(ctx, o = {}) {
  const t = o.t || 0, E = { sogno: { su: 14, giu: -10, b: 'socchiusa' }, urlo: { su: -8, giu: 34, b: 'urlo', lid: 0.2, ira: 0.45 }, furia: { su: -10, giu: 36, b: 'denti', lid: 0.34, ira: 0.5 },
    bava: { su: 20, giu: -14, b: 'aperta' }, felice: { su: 10, giu: -6, b: 'sorriso' } }[o.espr || 'sogno'];
  const pelle = '#efbb97', scura = '#d08a68', linea = '#7a3324', cap = '#2a1810', capL = '#160b07', w = Math.sin(t * 1.4) * 8, V = o.vento || 0;
  // capelli dietro
  const dietro = P2((p) => { p.moveTo(-190, -210); p.bezierCurveTo(-330 - V * 60, -60, -270, 160, -330 + w - V * 90, 380); p.bezierCurveTo(-370 - V * 120, 520, -290 + w, 640, -340 - V * 160, 820);
    p.lineTo(340 + V * 160, 820); p.bezierCurveTo(300 + w, 640, 372 + V * 120, 520, 330 + w + V * 90, 380); p.bezierCurveTo(270, 160, 330 + V * 60, -60, 190, -210); p.closePath(); });
  forma(ctx, dietro, lin(ctx, 0, -200, 0, 800, '#22130c', '#3a2114', '#24130b'), capL, 6);
  // collo e spalle
  const collo = P2((p) => { p.moveTo(-84, 180); p.bezierCurveTo(-80, 320, -90, 350, -170, 392); p.bezierCurveTo(-300, 430, -400, 470, -430, 640); p.lineTo(-430, 900); p.lineTo(430, 900); p.lineTo(430, 640);
    p.bezierCurveTo(400, 470, 300, 430, 170, 392); p.bezierCurveTo(90, 350, 80, 320, 84, 180); p.closePath(); });
  forma(ctx, collo, pelle, linea, 5);
  dentro(ctx, collo, () => { sfuma(ctx, 0, 255, 170, 120, '#a85a42', 0.75); tratto(ctx, [[-30, 440], [-90, 425, -170, 436]], 'rgba(150,80,60,0.6)', 5); tratto(ctx, [[30, 440], [90, 425, 170, 436]], 'rgba(150,80,60,0.6)', 5); });
  const M = o.maglia || { tipo: 'crop', col: '#f4efe6', ombra: '#cbbfb2' };
  if (M.tipo === 'collo') {   // dolcevita (il look dell'app)
    const b = P2((p) => { p.moveTo(-124, 300); p.quadraticCurveTo(0, 350, 124, 300); p.lineTo(140, 392); p.bezierCurveTo(300, 430, 410, 470, 446, 640); p.lineTo(446, 900); p.lineTo(-446, 900); p.lineTo(-446, 640); p.bezierCurveTo(-410, 470, -300, 430, -140, 392); p.closePath(); });
    forma(ctx, b, lin(ctx, -300, 300, 300, 900, M.col, M.ombra), M.linea || '#0c4423', 6);
    dentro(ctx, b, () => { for (let i = -10; i <= 10; i++) tratto(ctx, [[i * 40, 400 + Math.abs(i) * 6], [i * 44, 900]], 'rgba(0,30,10,0.18)', 7); for (let i = -4; i <= 4; i++) tratto(ctx, [[i * 27, 318 + 10 - Math.abs(i) * 4], [i * 29, 396]], 'rgba(0,30,10,0.28)', 5); });
    tratto(ctx, [[-140, 392], [0, 446, 140, 392]], M.linea || '#0c4423', 5);
  } else {
    const b = P2((p) => { p.moveTo(-250, 430); p.bezierCurveTo(-215, 560, -90, 590, 0, 590); p.bezierCurveTo(90, 590, 215, 560, 250, 430); p.lineTo(320, 455); p.lineTo(400, 900); p.lineTo(-400, 900); p.lineTo(-320, 455); p.closePath(); });
    forma(ctx, b, lin(ctx, -300, 500, 300, 900, M.col, M.ombra), '#4a3036', 6);
    dentro(ctx, b, () => { for (let i = -9; i <= 9; i++) tratto(ctx, [[i * 40, 560], [i * 42, 900]], 'rgba(90,60,70,0.16)', 6); });
    tratto(ctx, [[-140, 402], [-90, 500, 0, 516], [90, 500, 140, 402]], '#d9a83a', 4); ctx.fillStyle = '#f2c84b'; ctx.beginPath(); ctx.arc(0, 522, 11, 0, TAU); ctx.fill();
  }
  // orecchini
  for (const l of [-1, 1]) { const y = 128, x = l * 226, a = Math.sin(t * 2.2 + l) * 5 * (1 + V * 3); ctx.lineWidth = 17; ctx.strokeStyle = '#7d5210'; ctx.beginPath(); ctx.arc(x + a, y + 44, 44, 0, TAU); ctx.stroke(); ctx.lineWidth = 10; ctx.strokeStyle = '#f1c243'; ctx.beginPath(); ctx.arc(x + a, y + 44, 44, 0, TAU); ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = '#fff3c0'; ctx.beginPath(); ctx.arc(x + a, y + 44, 45, 3.4, 4.6); ctx.stroke(); }
  // viso
  const ap = E.b === 'urlo' ? 34 : E.b === 'aperta' ? 14 : 0;   // la mandibola scende
  const v = P2((p) => { p.moveTo(0, -272); p.bezierCurveTo(140, -272, 212, -170, 210, -30); p.bezierCurveTo(208, 70, 178, 150, 116, 214 + ap * 0.7); p.bezierCurveTo(76, 256 + ap, 38, 278 + ap, 0, 278 + ap);
    p.bezierCurveTo(-38, 278 + ap, -76, 256 + ap, -116, 214 + ap * 0.7); p.bezierCurveTo(-178, 150, -208, 70, -210, -30); p.bezierCurveTo(-212, -170, -140, -272, 0, -272); p.closePath(); });
  forma(ctx, v, lin(ctx, -200, -200, 200, 260, '#fbd3b2', pelle, '#dc9c78'), linea, 5.5);
  dentro(ctx, v, () => {
    sfuma(ctx, 196, 60, 130, 250, scura, 0.75); sfuma(ctx, 0, 300 + ap, 170, 60, scura, 0.8); sfuma(ctx, 0, -210, 230, 110, '#9c5a3e', 0.6);
    for (const l of [-1, 1]) { sfuma(ctx, l * 132, 78, 74, 48, '#ee6f74', 0.5 + (o.rosso || 0) * 0.5); sfuma(ctx, l * 98, -40, 92, 52, '#a85848', 0.36); sfuma(ctx, l * 128, 46, 44, 18, '#fff0dc', 0.6, -0.3 * l); }
    if (o.rosso) sfuma(ctx, 0, -20, 330, 330, '#e8262a', 0.55 * o.rosso);
    if (o.luceSotto) { sfuma(ctx, 0, 330, 300, 170, o.luceSotto, 0.3); for (const l of [-1, 1]) sfuma(ctx, l * 118, 66, 90, 46, o.luceSotto, 0.3); }
  });
  // naso
  sfuma(ctx, 24, 70, 26, 60, '#b8684c', 0.5); sfuma(ctx, 0, 60, 13, 64, '#fff2e2', 0.75); sfuma(ctx, -2, 92, 15, 12, '#ffffff', 0.7);
  tratto(ctx, [[-31, 104], [-38, 122, -20, 124]], linea, 5); tratto(ctx, [[31, 104], [38, 122, 20, 124]], linea, 5); tratto(ctx, [[-10, 126], [0, 132, 10, 126]], 'rgba(122,51,36,0.7)', 4);
  // occhi
  for (const l of [-1, 1]) {
    occhio(ctx, l, { x: 97, y: -6, w: 62, h: 37, iride: ['#c98c4a', '#6b3e1c', '#2c160a'], donna: true, t, lid: E.lid || 0, ira: E.ira || 0, pelle2: '#c98468', guarda: o.guarda, lucidi: o.lucidi, riflesso: o.riflesso, cuori: o.cuori, fisso: o.fisso });
    sopracciglio(ctx, l, { x: 100, y: -84, w: 66, su: E.su, giu: E.giu, spess: 11, col: '#2a150d' });
  }
  if (E.ira) for (const l of [-1, 1]) tratto(ctx, [[l * 15, -92], [l * 9, -70, l * 14, -48]], 'rgba(122,40,30,0.7)', 5);
  bocca_lei(ctx, E.b, ap, t);
  if (o.bava) {   // filo di bava che scende dall'angolo della bocca e si allunga
    const k = Math.min(1, o.bava), L = 40 + 150 * k + Math.sin(t * 4) * 7;
    const x = 40 + Math.sin(t * 4) * 3, y = 204 + L, b = P2((p) => { p.moveTo(33, 202); p.bezierCurveTo(37, 226, x - 4, 210 + L * 0.4, x - 6, y); p.bezierCurveTo(x - 22, y + 34, x + 28, y + 34, x + 11, y); p.bezierCurveTo(x + 9, 210 + L * 0.4, 50, 226, 53, 196); p.closePath(); });
    forma(ctx, b, 'rgba(206,238,255,0.8)', '#7fb6d6', 3); tratto(ctx, [[42, 212], [44, 210 + L * 0.5, x + 2, y]], '#fff', 3.5);
  }
  // capelli davanti: riga di lato, due grandi onde
  const ciocca = (l) => P2((p) => { const x = (a) => l * a; p.moveTo(l > 0 ? 70 : -96, -290);
    p.bezierCurveTo(x(170), -300, x(268), -190, x(250), -40); p.bezierCurveTo(x(240), 60, x(312 + V * 70), 180, x(286 + V * 110) + w, 330); p.bezierCurveTo(x(262 + V * 130) + w, 470, x(340 + V * 160), 560, x(290 + V * 190) + w, 760);
    p.bezierCurveTo(x(230 + V * 120), 640, x(196 + V * 90) + w, 540, x(214 + V * 70) + w, 420); p.bezierCurveTo(x(236), 300, x(178), 190, x(204), 60);
    if (l > 0) p.bezierCurveTo(216, -80, 170, -190, 64, -236); else p.bezierCurveTo(-216, -60, -190, -150, 10, -226);
    p.closePath(); });
  for (const l of [1, -1]) { const c = ciocca(l); forma(ctx, c, lin(ctx, 0, -320, l * 60, 760, '#4a2a18', cap, '#4a2917', '#24130b'), capL, 6);
    dentro(ctx, c, () => { for (const [d, col, lw] of [[222, 'rgba(255,196,140,0.34)', 10], [244, 'rgba(10,4,2,0.45)', 6], [262, 'rgba(255,196,140,0.2)', 7]]) tratto(ctx, [[l * 90, -290], [l * (d - 10), -270, l * (d + 4), -120, l * d, -20], [l * (d - 8), 90, l * (d + 48 + V * 80), 200, l * (d + 26 + V * 110) + w, 350], [l * (d + 10 + V * 120) + w, 470, l * (d + 70 + V * 150), 560, l * (d + 40 + V * 180), 740]], col, lw); }); }
  const calotta = P2((p) => { p.moveTo(-252, -40); p.bezierCurveTo(-284, -250, -150, -372, 30, -364); p.bezierCurveTo(190, -360, 276, -250, 250, -40); p.bezierCurveTo(226, -150, 150, -226, 74, -262); p.bezierCurveTo(-40, -232, -190, -190, -206, -60); p.bezierCurveTo(-214, -30, -236, -10, -252, -40); p.closePath(); });
  forma(ctx, calotta, lin(ctx, 0, -370, 0, -60, '#3a2013', cap), capL, 6);
  dentro(ctx, calotta, () => { tratto(ctx, [[70, -258], [-90, -310, -222, -230, -236, -60]], 'rgba(255,200,146,0.45)', 16); tratto(ctx, [[74, -262], [-70, -330, -200, -290, -246, -130]], 'rgba(255,200,146,0.18)', 9); tratto(ctx, [[80, -260], [190, -290, 232, -200, 240, -90]], 'rgba(255,200,146,0.32)', 11); tratto(ctx, [[74, -264], [66, -310, 48, -360]], 'rgba(8,3,1,0.7)', 6); });
}
function bocca_lei(ctx, tipo, ap, t) {
  const R = '#c8324c', S = '#8f1a35', L = '#5e0f22', y = 192;
  if (tipo === 'socchiusa' || tipo === 'aperta') {
    const a = tipo === 'aperta' ? 40 : 15, f = P2((p) => { p.moveTo(-58, y); p.bezierCurveTo(-34, y - 24, -14, y - 34, 0, y - 24); p.bezierCurveTo(14, y - 34, 34, y - 24, 58, y); p.bezierCurveTo(36, y + 26 + a, -36, y + 26 + a, -58, y); p.closePath(); });
    forma(ctx, f, lin(ctx, 0, y - 30, 0, y + 50, S, R, '#e25a6c'), L, 4.5);
    const b = P2((p) => { p.moveTo(-42, y); p.quadraticCurveTo(0, y - 12, 42, y); p.quadraticCurveTo(0, y + a * 1.5, -42, y); p.closePath(); }); forma(ctx, b, '#3d0a16');
    dentro(ctx, b, () => { ctx.fillStyle = '#fff8f2'; ctx.fillRect(-28, y - 14, 56, 16); if (a > 20) { ctx.fillStyle = '#e06c78'; ctx.beginPath(); ctx.ellipse(0, y + a * 0.92, 30, 15, 0, 0, TAU); ctx.fill(); } });
    sfuma(ctx, -14, y + 14 + a * 0.6, 22, 7, '#ffffff', 0.75);
  } else if (tipo === 'urlo' || tipo === 'denti') {
    const a = tipo === 'urlo' ? 92 + Math.sin(t * 38) * 4 : 34, l = tipo === 'urlo' ? 70 : 74, y0 = y - (tipo === 'urlo' ? 26 : 8);
    const f = P2((p) => { p.moveTo(-l, y0 + a * 0.4); p.bezierCurveTo(-l * 0.8, y0 - 26, -20, y0 - 22, 0, y0 - 14); p.bezierCurveTo(20, y0 - 22, l * 0.8, y0 - 26, l, y0 + a * 0.4); p.bezierCurveTo(l * 0.9, y0 + a + 26, -l * 0.9, y0 + a + 26, -l, y0 + a * 0.4); p.closePath(); });
    forma(ctx, f, lin(ctx, 0, y0 - 20, 0, y0 + a + 20, S, R), L, 5);
    const b = P2((p) => { p.roundRect(-l + 15, y0, l * 2 - 30, a, [22, 22, 40, 40]); }); forma(ctx, b, '#3d0a16', L, 3);
    dentro(ctx, b, () => { ctx.fillStyle = '#fff8f2'; if (tipo === 'urlo') { ctx.fillRect(-l, y0, l * 2, 22); ctx.fillRect(-l, y0 + a - 13, l * 2, 16); ctx.fillStyle = '#e06c78'; ctx.beginPath(); ctx.ellipse(0, y0 + a - 8, 36, 26, 0, 0, TAU); ctx.fill(); }
      else { ctx.fillRect(-l, y0, l * 2, a); for (let i = -3; i <= 3; i++) tratto(ctx, [[i * 17, y0], [i * 17, y0 + a]], '#c9a9a4', 3); tratto(ctx, [[-l, y0 + a / 2], [l, y0 + a / 2]], '#a37a78', 4); } });
  } else {
    const f = P2((p) => { p.moveTo(-72, y - 14); p.bezierCurveTo(-30, y - 14, -14, y - 22, 0, y - 15); p.bezierCurveTo(14, y - 22, 30, y - 14, 72, y - 14); p.bezierCurveTo(44, y + 50, -44, y + 50, -72, y - 14); p.closePath(); });
    forma(ctx, f, R, L, 4.5); const b = P2((p) => { p.moveTo(-56, y - 6); p.quadraticCurveTo(0, y + 4, 56, y - 6); p.quadraticCurveTo(0, y + 46, -56, y - 6); }); forma(ctx, b, '#fffaf5', L, 3);
  }
}

// --- LUI: Leo -------------------------------------------------------------------------------------------------
// o: { t, veste: 'camicia'|'canotta'|'tshirt'|'giacca', espr: 'mezzo'|'sorriso'|'cotto', guarda, cuori, vento, imbrago, bagnato, luce }
export function volto_lui(ctx, o = {}) {
  const t = o.t || 0, pelle = '#d99a6c', scura = '#a9623e', linea = '#5c2814', cap = '#1d110c', V = o.vento || 0, w = Math.sin(t * 3.1) * 6 * (1 + V * 2);
  // collo, trapezi, spalle larghe, pettorali
  const corpo = P2((p) => { p.moveTo(-118, 150); p.bezierCurveTo(-118, 290, -130, 324, -220, 354); p.bezierCurveTo(-330, 380, -452, 400, -484, 540); p.bezierCurveTo(-510, 680, -500, 800, -480, 960); p.lineTo(-300, 1200); p.lineTo(300, 1200); p.lineTo(480, 960);
    p.bezierCurveTo(500, 800, 510, 680, 484, 540); p.bezierCurveTo(452, 400, 330, 380, 220, 354); p.bezierCurveTo(130, 324, 118, 290, 118, 150); p.closePath(); });
  forma(ctx, corpo, lin(ctx, -400, 300, 420, 1000, '#ecb486', pelle, '#b8744a'), linea, 6);
  dentro(ctx, corpo, () => {
    sfuma(ctx, 0, 262, 190, 110, '#7c3c22', 0.8);
    tratto(ctx, [[-104, 250], [-70, 340, -24, 402]], 'rgba(110,50,25,0.6)', 8); tratto(ctx, [[104, 250], [70, 340, 24, 402]], 'rgba(110,50,25,0.6)', 8);   // sternocleidomastoidei
    tratto(ctx, [[-30, 418], [-130, 392, -270, 412]], 'rgba(110,50,25,0.6)', 8); tratto(ctx, [[30, 418], [130, 392, 270, 412]], 'rgba(110,50,25,0.6)', 8);   // clavicole
    // pettorali
    for (const l of [-1, 1]) { sfuma(ctx, l * 150, 545, 150, 105, '#f6c69a', 0.65); sfuma(ctx, l * 150, 678, 190, 46, '#8a4526', 0.75);
      tratto(ctx, [[l * 12, 640], [l * 70, 712, l * 230, 716, l * 300, 588]], 'rgba(92,40,20,0.75)', 8); sfuma(ctx, l * 330, 560, 34, 150, '#8a4526', 0.55); }
    sfuma(ctx, 0, 580, 24, 150, '#8a4526', 0.8);
    for (let r = 0; r < 3; r++) for (const l of [-1, 1]) { sfuma(ctx, l * 62, 800 + r * 104, 62, 46, '#f3be90', 0.5); tratto(ctx, [[l * 14, 850 + r * 104], [l * 66, 862 + r * 104, l * 122, 838 + r * 104]], 'rgba(92,40,20,0.55)', 7); }
    tratto(ctx, [[0, 700], [0, 1150]], 'rgba(92,40,20,0.55)', 7);
    if (o.bagnato) for (let i = 0; i < 16; i++) { const x = ((i * 97) % 520) - 260, y = 430 + ((i * 173 + t * 60) % 640); ctx.fillStyle = 'rgba(235,250,255,0.85)'; ctx.beginPath(); ctx.ellipse(x, y, 5, 9, 0, 0, TAU); ctx.fill(); }
  });
  veste_lui(ctx, o, t, V);
  if (o.imbrago) imbrago(ctx, o.colImbrago);
  // capelli dietro + orecchie
  for (const l of [-1, 1]) { const e = P2((p) => p.ellipse(l * 214, 6, 28, 48, l * 0.16, 0, TAU)); forma(ctx, e, '#cf8d60', linea, 5); tratto(ctx, [[l * 222, -20], [l * 232, 8, l * 214, 28]], 'rgba(92,40,20,0.6)', 5); }
  // viso: mascella squadrata, mento forte
  const v = P2((p) => { p.moveTo(0, -270); p.bezierCurveTo(140, -270, 214, -180, 210, -30); p.bezierCurveTo(210, 40, 204, 100, 184, 160); p.bezierCurveTo(170, 206, 112, 262, 66, 286); p.bezierCurveTo(36, 298, -36, 298, -66, 286);
    p.bezierCurveTo(-112, 262, -170, 206, -184, 160); p.bezierCurveTo(-204, 100, -210, 40, -210, -30); p.bezierCurveTo(-214, -180, -140, -270, 0, -270); p.closePath(); });
  forma(ctx, v, lin(ctx, -200, -200, 220, 260, '#f2bd90', pelle, '#b9764c'), linea, 6);
  dentro(ctx, v, () => {
    sfuma(ctx, 200, 40, 120, 260, scura, 0.8); sfuma(ctx, 0, -220, 240, 100, '#7c3c22', 0.7);
    for (const l of [-1, 1]) { sfuma(ctx, l * 138, 128, 40, 110, '#8f4c2c', 0.6, l * 0.5); sfuma(ctx, l * 138, 48, 62, 20, '#ffdcb4', 0.7, -l * 0.35); sfuma(ctx, l * 92, -34, 84, 40, '#8a4526', 0.5); if (o.cuori) sfuma(ctx, l * 134, 84, 74, 42, '#ee4a4a', 0.65); }
    // barba di tre giorni: ombra + puntini
    const barba = P2((p) => { p.moveTo(-214, 30); p.bezierCurveTo(-176, 120, -120, 126, -84, 134); p.bezierCurveTo(-50, 118, 50, 118, 84, 134); p.bezierCurveTo(120, 126, 176, 120, 214, 30); p.lineTo(214, 320); p.lineTo(-214, 320); p.closePath(); });
    ctx.fillStyle = lin(ctx, 0, 40, 0, 190, 'rgba(44,24,18,0)', 'rgba(44,24,18,0.34)'); ctx.fill(barba);
    dentro(ctx, barba, () => { ctx.fillStyle = 'rgba(30,14,10,0.34)'; for (let i = 0; i < 700; i++) { const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 24634.6345; ctx.fillRect(((a - Math.floor(a)) * 420) - 210, 60 + (b - Math.floor(b)) * 240, 2.4, 4); } });
    sfuma(ctx, 0, 232, 40, 26, '#e6ab7e', 0.6); tratto(ctx, [[0, 262], [0, 282]], 'rgba(70,30,18,0.65)', 6);   // fossetta
  });
  // naso dritto
  sfuma(ctx, 26, 40, 24, 90, '#8f4c2c', 0.6); sfuma(ctx, -2, 30, 14, 86, '#ffe4c4', 0.8);
  tratto(ctx, [[-22, -40], [-18, 30, -36, 84], [-46, 108, -24, 110]], 'rgba(110,50,28,0.55)', 5); tratto(ctx, [[36, 86], [46, 108, 24, 110]], linea, 5); tratto(ctx, [[-14, 112], [0, 120, 14, 112]], linea, 5);
  const cotto = o.espr === 'cotto';
  for (const l of [-1, 1]) {
    occhio(ctx, l, { x: 94, y: -14, w: cotto ? 60 : 54, h: cotto ? 40 : 25, iride: ['#b9e6a0', '#4f9a5c', '#1f4a30'], t: t + 0.8, lid: 0, pelle2: '#b57650', guarda: o.guarda, cuori: o.cuori, fisso: o.fisso });
    sopracciglio(ctx, l, { x: 96, y: -72, w: 68, su: cotto ? 26 : (l > 0 ? 12 : 0), giu: cotto ? -10 : 6, spess: 17, col: cap });
  }
  // bocca
  const y = 178;
  if (o.espr === 'mezzo' || !o.espr) {
    tratto(ctx, [[-54, y + 2], [-10, y + 12, 34, y + 8, 66, y - 18]], linea, 7); tratto(ctx, [[-30, y + 32], [0, y + 42, 34, y + 28]], 'rgba(150,70,60,0.9)', 9); tratto(ctx, [[-42, y - 6], [-14, y - 18, 0, y - 10], [18, y - 20, 50, y - 14]], 'rgba(150,70,60,0.7)', 6); tratto(ctx, [[76, y - 34], [90, y - 16, 80, y + 4]], 'rgba(92,40,20,0.7)', 6);
  } else {
    const a = cotto ? 62 : 48, f = P2((p) => { p.moveTo(-76, y - 16); p.quadraticCurveTo(0, y + 2, 76, y - 16); p.bezierCurveTo(56, y + a, -56, y + a, -76, y - 16); p.closePath(); });
    forma(ctx, f, '#5a1620', '#4a1510', 6); dentro(ctx, f, () => { ctx.fillStyle = '#fffaf4'; ctx.beginPath(); ctx.moveTo(-80, y - 20); ctx.quadraticCurveTo(0, y, 80, y - 20); ctx.lineTo(66, y + 14); ctx.quadraticCurveTo(0, y + 26, -66, y + 14); ctx.fill(); if (cotto) { ctx.fillStyle = '#e06c78'; ctx.beginPath(); ctx.ellipse(0, y + 46, 32, 15, 0, 0, TAU); ctx.fill(); } });
    for (const l of [-1, 1]) tratto(ctx, [[l * 92, y - 40], [l * 106, y - 16, l * 92, y + 10]], 'rgba(92,40,20,0.7)', 6);
  }
  // capelli mossi all'indietro, con ciuffo che cade
  const c = P2((p) => { p.moveTo(-222, 8); p.bezierCurveTo(-258, -110, -262, -250, -160, -318 - V * 14); p.bezierCurveTo(-110, -390 + w, 10, -400, 70, -366 + w); p.bezierCurveTo(170, -386, 262, -290 + w, 240, -170); p.bezierCurveTo(256, -100, 236, -40, 220, 8);
    p.bezierCurveTo(204, -60, 206, -110, 176, -150); p.bezierCurveTo(140, -200, 80, -196, 30, -214); p.bezierCurveTo(-20, -190, -60, -160 + w * 0.6, -86, -122 + w); p.bezierCurveTo(-96, -160, -88, -186, -70, -212); p.bezierCurveTo(-140, -196, -190, -120, -198, -62); p.bezierCurveTo(-204, -40, -210, -20, -222, 8); p.closePath(); });
  forma(ctx, c, lin(ctx, -100, -390, 60, -80, '#4d2f20', cap, '#2c1a12'), '#0d0604', 6);
  dentro(ctx, c, () => { for (const [x, d, col, lw] of [[-150, 0, 'rgba(255,196,150,0.32)', 13], [-90, 10, 'rgba(255,196,150,0.24)', 9], [-20, 0, 'rgba(0,0,0,0.5)', 7], [50, 14, 'rgba(255,196,150,0.28)', 12], [120, 0, 'rgba(0,0,0,0.45)', 7], [170, 8, 'rgba(255,196,150,0.2)', 9]]) tratto(ctx, [[x * 0.55 - 14, -200], [x - 34, -270, x + 34, -310 - d, x + 76, -372 + w]], col, lw); });
}
function veste_lui(ctx, o, t, V) {
  const ve = o.veste || 'camicia', sv = Math.sin(t * 5) * 16 * V;
  if (ve === 'camicia') for (const l of [-1, 1]) {   // camicia di lino aperta: due lembi e il colletto
    const c = P2((p) => { p.moveTo(l * 132, 300); p.bezierCurveTo(l * 260, 350, l * 470, 380, l * 512, 540); p.bezierCurveTo(l * 546, 760, l * 530, 980, l * 520, 1200); p.lineTo(l * (270 + V * 90) + sv, 1200); p.bezierCurveTo(l * (240 + V * 80) + sv, 960, l * (250 + V * 30) + sv * 0.5, 720, l * 196, 560); p.bezierCurveTo(l * 170, 470, l * 128, 390, l * 132, 300); p.closePath(); });
    const col = o.colVeste || '#fbf7f0'; forma(ctx, c, lin(ctx, l * 150, 300, l * 520, 1100, col, col, o.colOmbra || '#c4bccb'), '#4b4358', 6);
    dentro(ctx, c, () => { for (const [a, b] of [[300, 330], [380, 420], [450, 470]]) tratto(ctx, [[l * a, 430], [l * (b - 30), 700, l * b + sv * 0.4, 1200]], 'rgba(90,80,120,0.28)', 10); });
    const k = P2((p) => { p.moveTo(l * 112, 250); p.lineTo(l * 206, 330); p.lineTo(l * 214, 470); p.lineTo(l * 128, 392); p.closePath(); }); forma(ctx, k, col, '#4b4358', 6);
  } else if (ve === 'canotta') {
    const c = P2((p) => { p.moveTo(-250, 372); p.bezierCurveTo(-226, 520, -130, 600, 0, 600); p.bezierCurveTo(130, 600, 226, 520, 250, 372); p.lineTo(318, 388); p.bezierCurveTo(330, 560, 360, 640, 392, 720); p.lineTo(330, 1200); p.lineTo(-330, 1200); p.lineTo(-392, 720); p.bezierCurveTo(-360, 640, -330, 560, -318, 388); p.closePath(); });
    forma(ctx, c, lin(ctx, -300, 400, 320, 1100, '#3d4152', '#262a38', '#171a26'), '#0c0e16', 6);
    dentro(ctx, c, () => { for (const l of [-1, 1]) { sfuma(ctx, l * 150, 640, 130, 60, '#7d86a6', 0.4); tratto(ctx, [[l * 20, 730], [l * 130, 786, l * 290, 760]], 'rgba(0,0,0,0.5)', 9); } });
  } else {
    const col = o.colVeste || '#ffffff', c = P2((p) => { p.moveTo(-134, 318); p.quadraticCurveTo(0, 440, 134, 318); p.bezierCurveTo(300, 366, 470, 384, 506, 540); p.lineTo(560, 860); p.lineTo(430, 890); p.lineTo(420, 1200); p.lineTo(-420, 1200); p.lineTo(-430, 890); p.lineTo(-560, 860); p.lineTo(-506, 540); p.bezierCurveTo(-470, 384, -300, 366, -134, 318); p.closePath(); });
    forma(ctx, c, lin(ctx, -400, 350, 420, 1100, col, col, o.colOmbra || '#bfc4d6'), '#3c3f52', 6);
    dentro(ctx, c, () => { for (const l of [-1, 1]) { tratto(ctx, [[l * 30, 720], [l * 150, 780, l * 310, 730]], 'rgba(60,60,100,0.3)', 11); tratto(ctx, [[l * 418, 560], [l * 400, 740, l * 428, 900]], 'rgba(60,60,100,0.35)', 8); } });
  }
}
export function imbrago(ctx, col = '#ff7a1a') {   // cinghie del paracadute con fibbia sul petto
  for (const l of [-1, 1]) { const s = P2((p) => { p.moveTo(l * 210, 346); p.lineTo(l * 292, 366); p.bezierCurveTo(l * 300, 640, l * 262, 900, l * 210, 1200); p.lineTo(l * 128, 1200); p.bezierCurveTo(l * 190, 900, l * 216, 640, l * 210, 346); p.closePath(); }); forma(ctx, s, col, '#6b2406', 6);
    dentro(ctx, s, () => tratto(ctx, [[l * 250, 350], [l * 256, 640, l * 226, 900, l * 170, 1200]], 'rgba(255,255,255,0.45)', 6)); }
  const f = P2((p) => p.roundRect(-226, 660, 452, 54, 10)); forma(ctx, f, col, '#6b2406', 6);
  const b = P2((p) => p.roundRect(-52, 640, 104, 94, 16)); forma(ctx, b, '#d9dde6', '#474c5c', 6); const b2 = P2((p) => p.roundRect(-28, 664, 56, 46, 8)); forma(ctx, b2, '#8a92a6', '#474c5c', 4);
}
