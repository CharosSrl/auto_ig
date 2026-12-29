// PRESET storia2d — la scuola (reel del 2026-12-25, primo giorno in una scuola nuova): aula all'alba e corridoio con le
// macchinette. Luce d'atmosfera: sole basso dalle finestre col pulviscolo che luccica, neon da scuola che sfarfalla,
// distributore acceso nel corridoio buio.
//   fondali: aula (lavagna con la prima ora), aulasupplente (sulla lavagna c'è "SUPPLENTE"), corridoio
//   {tipo: 'macchinetta', x, y (a terra), s, vuota}  distributore; vuota: true = resta solo una bottiglietta d'acqua
import { riempi } from './persona.js';
const W = 1400, H = 2200, P0 = 1640;
const FONT = (px, w = 900) => `${w} ${px}px Lato, "DejaVu Sans", sans-serif`;
const r = (x, y, w, h, rad = 0) => { const p = new Path2D(); p.roundRect(x, y, w, h, rad); return p; };
const gr = (ctx, y0, y1, st) => { const g = ctx.createLinearGradient(0, y0, 0, y1); st.forEach(([k, c]) => g.addColorStop(k, c)); return g; };
function alone(ctx, x, y, R, rgb, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - R, y - R, 2 * R, 2 * R);
}
const tubo = (t) => ((Math.sin(t * 27) > -0.85 || Math.sin(t * 2.3) < 0.35) ? 1 : 0.3);   // il neon rotto della scuola

function neonSoffitto(ctx, x, y, w, on) {
  alone(ctx, x + w / 2, y + 20, 420, '210,240,255', 0.32 * on);
  riempi(ctx, r(x - 20, y - 22, w + 40, 34, 8), '#59657a', { ombra: 5, luce: 5, linea: 5 });
  ctx.fillStyle = on > 0.5 ? '#f4fdff' : '#8fa6b8'; ctx.fill(r(x, y + 8, w, 20, 10));
}
function pavimento(ctx, a, b, riga) {
  ctx.fillStyle = gr(ctx, P0, H, [[0, a], [1, b]]); ctx.fillRect(0, P0, W, H - P0);
  ctx.strokeStyle = riga; ctx.lineWidth = 4;
  for (let i = -8; i < 9; i++) { ctx.beginPath(); ctx.moveTo(700 + i * 120, P0); ctx.lineTo(700 + i * 290, H); ctx.stroke(); }
  for (const y of [60, 150, 280, 450]) { ctx.beginPath(); ctx.moveTo(0, P0 + y); ctx.lineTo(W, P0 + y); ctx.stroke(); }
}

export function aula(ctx, t, supplente = false) {
  ctx.fillStyle = gr(ctx, 0, P0, [[0, '#2b3a5c'], [0.55, '#4c6580'], [1, '#5d7488']]); ctx.fillRect(0, 0, W, P0);
  ctx.fillStyle = gr(ctx, 1080, P0, [[0, '#2f7f7c'], [1, '#1f5a60']]); ctx.fillRect(0, 1080, W, P0 - 1080);   // zoccolo lucido da scuola
  riempi(ctx, r(-20, 1066, W + 40, 20), '#e9b949', { ombra: 4, luce: 4, linea: 4 });
  // finestrone sull'alba
  riempi(ctx, r(30, 330, 420, 700, 10), '#d9dee6', { ombra: 9, luce: 7, linea: 7 });
  ctx.save(); ctx.clip(r(56, 356, 368, 648, 4));
  ctx.fillStyle = gr(ctx, 356, 1004, [[0, '#5a4a9a'], [0.45, '#f0708a'], [0.8, '#ffc45e'], [1, '#ffe9a0']]); ctx.fillRect(56, 356, 368, 648);
  alone(ctx, 250, 850, 330, '255,240,170', 0.95); ctx.fillStyle = '#fffbe0'; ctx.beginPath(); ctx.arc(250, 850, 46, 0, 7); ctx.fill();
  for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(255,215,215,0.55)'; const x = ((i * 170 + t * 9) % 560) - 40; ctx.beginPath(); ctx.ellipse(x, 470 + i * 74, 90, 15, 0, 0, 7); ctx.fill(); }
  for (let i = 0; i < 7; i++) { const h = 70 + (i * 53) % 90; ctx.fillStyle = i % 2 ? '#4a2f62' : '#5b3a70'; ctx.fillRect(50 + i * 56, 1004 - h, 58, h); ctx.fillStyle = '#ffd97a'; ctx.fillRect(66 + i * 56, 1022 - h, 10, 14); ctx.fillRect(86 + i * 56, 1044 - h, 10, 14); }
  ctx.restore();
  riempi(ctx, r(228, 350, 22, 660), '#d9dee6', { ombra: 4, luce: 3, linea: 5 }); riempi(ctx, r(50, 600, 380, 18), '#d9dee6', { ombra: 4, luce: 3, linea: 5 });
  riempi(ctx, r(10, 1016, 460, 30, 6), '#eef0f4', { ombra: 6, luce: 0, linea: 6 });
  // lavagna di ardesia col gesso
  riempi(ctx, r(500, 380, 640, 400, 12), '#a86a3a', { ombra: 9, luce: 8, linea: 7 });
  ctx.fillStyle = gr(ctx, 400, 760, [[0, '#1f4a40'], [1, '#17382f']]); ctx.fillRect(524, 404, 592, 352);
  ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.ellipse(760, 600, 230, 60, -0.3, 0, 7); ctx.fill();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#f4f1e2'; ctx.save(); ctx.translate(820, 0); ctx.rotate(-0.012);
  if (supplente) { ctx.font = FONT(50, 700); ctx.fillText('1ª ora: italiano', 0, 490); ctx.fillStyle = '#ffe07a'; ctx.font = FONT(88); ctx.fillText('SUPPLENTE', 0, 620);
    ctx.strokeStyle = '#ff8fa0'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(0, 620, 278, 74, -0.03, 0.2, 6.6); ctx.stroke(); }
  else { ctx.font = FONT(76); ctx.fillText('BUONGIORNO', 0, 520); ctx.font = FONT(50, 700); ctx.fillText('1ª ora: italiano', 0, 640); }
  ctx.restore(); ctx.textBaseline = 'alphabetic';
  riempi(ctx, r(560, 776, 520, 18, 6), '#c98a50', { ombra: 4, luce: 3, linea: 5 }); for (const [x, c] of [[620, '#fff'], [670, '#ffd23f'], [720, '#ff9fb0']]) riempi(ctx, r(x, 766, 34, 11, 4), c, { ombra: 2, luce: 0, linea: 3 });
  // orologio, disegni appesi, porta
  const o = new Path2D(); o.arc(1250, 430, 72, 0, 7); riempi(ctx, o, '#f7f4ea', { ombra: 8, luce: 0, linea: 8 });
  ctx.strokeStyle = '#2a2436'; ctx.lineCap = 'round'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(1250, 430); ctx.lineTo(1226, 408); ctx.stroke(); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(1250, 430); ctx.lineTo(1250, 376); ctx.stroke();
  ctx.strokeStyle = '#d3202f'; ctx.lineWidth = 3; const as = Math.floor(t) * Math.PI / 30; ctx.beginPath(); ctx.moveTo(1250, 430); ctx.lineTo(1250 + 56 * Math.sin(as), 430 - 56 * Math.cos(as)); ctx.stroke();
  riempi(ctx, r(1160, 640, 270, 1000, 8), '#7a4a2c', { ombra: 8, luce: 6, linea: 7 }); riempi(ctx, r(1186, 668, 230, 972, 4), '#c9853f', { ombra: 12, luce: 9, linea: 6 });
  riempi(ctx, r(1236, 730, 130, 250, 6), '#ffe2a0', { ombra: 6, luce: 0, linea: 6 }); riempi(ctx, r(1200, 1160, 50, 16, 8), '#e8e4dc', { ombra: 3, luce: 0, linea: 4 });
  [[540, '#ffb02e'], [700, '#ff8fb0'], [860, '#7fd0e8'], [1010, '#b0e08a']].forEach(([x, c], i) => { ctx.save(); ctx.translate(x + 50, 930); ctx.rotate([-0.06, 0.05, -0.03, 0.07][i] + Math.sin(t * 1.3 + i) * 0.012); riempi(ctx, r(-54, -76, 108, 144, 4), '#fbf6ea', { ombra: 5, luce: 0, linea: 4 }); ctx.fillStyle = c; ctx.beginPath(); if (i % 2) ctx.arc(0, -18, 32, 0, 7); else { ctx.moveTo(-36, 14); ctx.lineTo(0, -54); ctx.lineTo(36, 14); } ctx.fill(); ctx.fillStyle = '#b9b2a6'; ctx.fillRect(-36, 30, 72, 6); ctx.fillRect(-36, 44, 50, 6); ctx.restore(); });
  neonSoffitto(ctx, 150, 200, 420, 1); neonSoffitto(ctx, 830, 200, 420, tubo(t));
  pavimento(ctx, '#9a7a68', '#4a3a4e', 'rgba(40,20,40,0.25)');
  riempi(ctx, r(-20, P0 - 26, W + 40, 30), '#1a4248', { ombra: 4, luce: 4, linea: 5 });
  // sole sul pavimento
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,180,90,0.22)'; for (const x of [330, 640]) { ctx.beginPath(); ctx.moveTo(x, P0 + 40); ctx.lineTo(x + 230, P0 + 40); ctx.lineTo(x + 420, P0 + 430); ctx.lineTo(x + 110, P0 + 430); ctx.fill(); } ctx.restore();
}
export const aulasupplente = (ctx, t) => aula(ctx, t, true);

// banchi davanti ai compagni: scena {banchi: [x, …]}
const COL_LIBRI = [['#e0476e', '#ffd23f'], ['#2b8fd0', '#ff8a5c'], ['#6abf69', '#8a5cc8']];
export function banchi(ctx, xs) {
  xs.forEach((x, i) => {
    riempi(ctx, r(x - 116, 1330, 232, 290, 6), '#4aa3a0', { ombra: 14, luce: 8, linea: 6 });
    for (const l of [-1, 1]) riempi(ctx, r(x + l * 110 - 11, 1320, 22, 340, 6), '#59657a', { ombra: 4, luce: 4, linea: 5 });
    riempi(ctx, r(x - 136, 1296, 272, 38, 8), '#f0c47a', { ombra: 9, luce: 6, linea: 6 });
    const [a, b] = COL_LIBRI[i % 3];
    riempi(ctx, r(x - 112, 1274, 120, 22, 4), a, { ombra: 5, luce: 4, linea: 4 }); riempi(ctx, r(x - 104, 1254, 104, 20, 4), b, { ombra: 5, luce: 4, linea: 4 });
    riempi(ctx, r(x + 28, 1262, 88, 34, 16), i % 2 ? '#ffb02e' : '#3a4a8a', { ombra: 6, luce: 5, linea: 4 });
  });
}

export function corridoio(ctx, t) {
  ctx.fillStyle = gr(ctx, 0, P0, [[0, '#141a38'], [0.6, '#28325c'], [1, '#33406a']]); ctx.fillRect(0, 0, W, P0);
  ctx.fillStyle = gr(ctx, 1080, P0, [[0, '#5a2f6a'], [1, '#3a1f4c']]); ctx.fillRect(0, 1080, W, P0 - 1080);
  riempi(ctx, r(-20, 1066, W + 40, 18), '#ffb02e', { ombra: 4, luce: 4, linea: 4 });
  // finestra con la pioggia
  riempi(ctx, r(690, 380, 330, 560, 10), '#8a94b0', { ombra: 8, luce: 6, linea: 7 });
  ctx.save(); ctx.clip(r(714, 404, 282, 512, 4)); ctx.fillStyle = gr(ctx, 404, 916, [[0, '#4a5f8a'], [1, '#a8bcd0']]); ctx.fillRect(714, 404, 282, 512);
  for (let i = 0; i < 4; i++) { const x = 740 + i * 76; ctx.fillStyle = '#3a4a6a'; ctx.beginPath(); ctx.ellipse(x, 900, 60, 90 + (i % 2) * 50, 0, 0, 7); ctx.fill(); }
  ctx.strokeStyle = 'rgba(230,245,255,0.6)'; ctx.lineWidth = 3; for (let i = 0; i < 36; i++) { const y = 380 + ((i * 97 + t * 900) % 560), x = 700 + (i * 61) % 320; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 44); ctx.stroke(); } ctx.restore();
  riempi(ctx, r(846, 396, 18, 528), '#8a94b0', { ombra: 3, luce: 3, linea: 5 });
  // porta della 3B con la luce accesa
  riempi(ctx, r(1100, 560, 270, 1080, 8), '#2a1d3c', { ombra: 6, luce: 4, linea: 7 }); riempi(ctx, r(1124, 586, 222, 1054, 4), '#3f7fb0', { ombra: 12, luce: 8, linea: 6 });
  riempi(ctx, r(1170, 660, 130, 230, 6), '#ffd98a', { ombra: 6, luce: 0, linea: 6 }); alone(ctx, 1235, 770, 300, '255,200,110', 0.35);
  riempi(ctx, r(1165, 950, 140, 84, 8), '#fff3d6', { ombra: 5, luce: 0, linea: 5 }); ctx.fillStyle = '#7a1f4a'; ctx.font = FONT(60); ctx.textAlign = 'center'; ctx.fillText('3ª B', 1235, 1013);
  // bacheca coi fogli
  riempi(ctx, r(710, 1120, 300, 230, 8), '#c98a50', { ombra: 8, luce: 6, linea: 6 }); [[735, 1140, '#fff3d6'], [830, 1150, '#ffd23f'], [915, 1138, '#9fe0f0'], [780, 1240, '#ff9fb0'], [880, 1246, '#fff3d6']].forEach(([x, y, c], i) => { riempi(ctx, r(x, y, 74, 84, 3), c, { ombra: 4, luce: 0, linea: 3 }); ctx.fillStyle = 'rgba(40,20,50,0.4)'; ctx.fillRect(x + 12, y + 24, 50, 6); ctx.fillRect(x + 12, y + 40, 38, 6); void i; });
  neonSoffitto(ctx, 120, 200, 460, 1); neonSoffitto(ctx, 820, 200, 440, tubo(t));
  pavimento(ctx, '#3f3a68', '#191430', 'rgba(0,0,0,0.25)');
  riempi(ctx, r(-20, P0 - 26, W + 40, 30), '#1c1230', { ombra: 4, luce: 4, linea: 5 });
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; alone(ctx, 310, P0 + 130, 420, '90,220,255', 0.35); ctx.restore();   // riflesso del distributore
}

const SNACK = ['#ff5f5f', '#ffd23f', '#6fdc8a', '#ff9f43', '#b58cff', '#5fc8ff'];
export function macchinetta(ctx, o, t) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s || 1, o.s || 1);
  alone(ctx, 0, -560, 620, '90,220,255', 0.34);
  riempi(ctx, r(-250, -1070, 500, 1050, 26), '#d3264a', { ombra: 18, luce: 10, linea: 8 });
  for (const x of [-210, 150]) riempi(ctx, r(x, -26, 60, 28, 4), '#241a30', { ombra: 3, luce: 0, linea: 4 });
  riempi(ctx, r(-220, -1044, 440, 96, 14), '#fff3d6', { ombra: 6, luce: 0, linea: 5 }); ctx.fillStyle = '#d3264a'; ctx.font = FONT(62); ctx.textAlign = 'center'; ctx.fillText('MERENDE', 0, -974);
  riempi(ctx, r(-220, -926, 330, 700, 10), '#142848', { ombra: 0, luce: 0, linea: 7 });
  ctx.fillStyle = gr(ctx, -926, -226, [[0, '#bff4ff'], [0.25, '#5fb8e0'], [1, '#2f6a9a']]); ctx.fill(r(-212, -918, 314, 684, 6));
  for (let j = 0; j < 4; j++) {
    const y = -768 + j * 170;
    for (let i = 0; i < 4; i++) {
      const x = -174 + i * 78, acqua = j === 1 && i === 2;
      if (o.vuota && !acqua) { ctx.strokeStyle = 'rgba(20,40,72,0.6)'; ctx.lineWidth = 5; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(x, y - 34 - k * 4, 22 - k * 4, 26 - k * 4, 0, 0, 7); ctx.stroke(); } continue; }
      if (acqua) { if (o.vuota) alone(ctx, x, y - 60, 130, '255,255,255', 0.8 + 0.2 * Math.sin(t * 6)); riempi(ctx, r(x - 10, y - 124, 20, 18, 4), '#2b62c9', { ombra: 2, luce: 0, linea: 3 });
        const b = new Path2D(); b.moveTo(x - 9, y - 106); b.lineTo(x + 9, y - 106); b.quadraticCurveTo(x + 25, y - 88, x + 24, y - 70); b.lineTo(x + 24, y); b.lineTo(x - 24, y); b.lineTo(x - 24, y - 70); b.quadraticCurveTo(x - 25, y - 88, x - 9, y - 106); riempi(ctx, b, '#d8f4ff', { ombra: 6, luce: 5, linea: 4 }); ctx.fillStyle = '#2b62c9'; ctx.fillRect(x - 22, y - 62, 44, 28); continue; }
      const c = SNACK[(i + j * 2) % 6]; riempi(ctx, r(x - 29, y - 100, 58, 98, 8), c, { ombra: 7, luce: 6, linea: 4 }); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.ellipse(x, y - 54, 18, 13, -0.3, 0, 7); ctx.fill();
    }
    riempi(ctx, r(-212, y, 314, 12), '#e8eef6', { ombra: 3, luce: 0, linea: 3 });
  }
  ctx.fillStyle = 'rgba(255,255,255,0.13)'; ctx.beginPath(); ctx.moveTo(-190, -234); ctx.lineTo(-40, -918); ctx.lineTo(20, -918); ctx.lineTo(-130, -234); ctx.fill();
  riempi(ctx, r(134, -860, 92, 60, 6), '#10201a', { ombra: 0, luce: 0, linea: 4 }); ctx.fillStyle = o.vuota ? '#ff6a5a' : '#7affb0'; ctx.font = FONT(24); ctx.fillText(o.vuota ? 'FINITO' : '1,00 €', 180, -821);
  for (let i = 0; i < 9; i++) riempi(ctx, r(138 + (i % 3) * 30, -770 + Math.floor(i / 3) * 34, 24, 26, 4), '#f4ecdc', { ombra: 3, luce: 0, linea: 3 });
  riempi(ctx, r(160, -640, 40, 12, 4), '#241a30', { ombra: 0, luce: 0, linea: 3 }); riempi(ctx, r(-210, -190, 310, 120, 10), '#241a30', { ombra: 6, luce: 0, linea: 6 });
  ctx.restore();
}

// luci sopra le persone
export function luciScuola(ctx, nome, t) {
  ctx.save(); ctx.globalCompositeOperation = 'multiply';
  if (nome === 'corridoio') {
    ctx.fillStyle = '#b4b4e6'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
    alone(ctx, 330, 1050, 900, '80,210,255', 0.24); alone(ctx, 1235, 900, 700, '255,180,90', 0.2); alone(ctx, 1040, 400, 800, '200,220,255', 0.12 * tubo(t));
  } else {
    ctx.fillStyle = '#d6bcd8'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
    alone(ctx, 250, 820, 1100, '255,150,70', 0.3); alone(ctx, 1040, 300, 800, '190,225,255', 0.12 * tubo(t));
    for (const [x, w] of [[90, 130], [270, 130]]) { const g = ctx.createLinearGradient(x, 400, x + 900, 1700); g.addColorStop(0, 'rgba(255,210,130,0.3)'); g.addColorStop(1, 'rgba(255,180,100,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, 370); ctx.lineTo(x + w, 370); ctx.lineTo(x + w + 900, 1800); ctx.lineTo(x + 480, 1800); ctx.closePath(); ctx.fill(); }
    for (let i = 0; i < 46; i++) { const x = 90 + (i * 211 + t * 14) % 1150, y = 420 + (i * 137 + Math.sin(t * 0.7 + i) * 40 + t * 9) % 1100, a = 0.25 + 0.5 * Math.max(0, Math.sin(t * 2.6 + i * 1.9)); ctx.fillStyle = `rgba(255,232,170,${a})`; ctx.beginPath(); ctx.arc(x, y, 3 + (i % 3) * 1.6, 0, 7); ctx.fill(); }
  }
  ctx.restore();
}
