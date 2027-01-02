// PRESET storia2d — fondali illustrati (mondo 1400 x 2200 px, pavimento a y = PAVIMENTO) e oggetti di scena.
// Ogni fondale ha la sua luce (skill illustrazione-2d: luce dall'alto a sinistra, ombre nette, colori pieni).
//   fondale(ctx, nome, t)            disegna il set intero nel mondo (la camera lo inquadra)
//   davanti(ctx, nome, t)            pezzi che stanno DAVANTI alle persone (il tavolo della giuria)
//   oggetto(ctx, o, t, disegnaPersona)  monitor, cartello, busta, paletta… (o = {tipo, x, y, s, ...})
import { riempi, scarpaLato, brilla, fitte, PELLI } from './persona.js';
import { festacasa, festamezza, telefono, lenticchie } from './festa.js';
import { aula, aulasupplente, corridoio, banchi, macchinetta } from './scuola.js';
import { pista } from './ghiaccio.js';
import { istituti, officina, matrimonio, negozio } from './tecnico.js';
import { italia, milano, vicolo, corso } from './sudnord.js';
import { coppiesingle, parcogita, festaamico } from './single.js';
import { mammefiglie, stanzafiglia, stireria, ingresso, ristorante, asse, calzini } from './mamme.js';
import { ricchipoveri, boutique, mercato, villa } from './ricchi.js';
import { licei, classico, scientifico, felpasola } from './licei.js';
import { ufficio, ascensore, areacaffe, scrivanie } from './ufficio.js';

export const MONDO = { w: 1400, h: 2200 };
export const PAVIMENTO = 1640;
const FONT = (px, w = 900) => `${w} ${px}px Lato, "DejaVu Sans", sans-serif`;
const r = (x, y, w, h, rad = 0) => { const p = new Path2D(); p.roundRect(x, y, w, h, rad); return p; };

function grad(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([k, c]) => g.addColorStop(k, c)); return g;
}
function fascio(ctx, x, y, w, h, colore, a = 0.22) {   // fascio di luce (riflettore, finestra)
  ctx.save(); const g = ctx.createLinearGradient(x, y, x, y + h); g.addColorStop(0, colore.replace('A', a)); g.addColorStop(1, colore.replace('A', 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 30, y); ctx.lineTo(x + 30, y); ctx.lineTo(x + w / 2, y + h); ctx.lineTo(x - w / 2, y + h); ctx.closePath(); ctx.fill(); ctx.restore();
}

// --- GIURIA: palco da talent, sipario rosso, riflettori, tavolo dei giudici davanti -------------------------
function giuria(ctx, t) {
  const { w, h } = MONDO;
  ctx.fillStyle = grad(ctx, 0, PAVIMENTO, [[0, '#1a0f2e'], [1, '#3a1d4a']]); ctx.fillRect(0, 0, w, PAVIMENTO);
  // sipario con pieghe
  for (let i = 0; i < 14; i++) {
    const x = i * 104 - 20, p = new Path2D();
    p.moveTo(x, 0); p.bezierCurveTo(x + 30, 500, x - 20, 1000, x + 10, PAVIMENTO - 60); p.lineTo(x + 110, PAVIMENTO - 60);
    p.bezierCurveTo(x + 80, 1000, x + 130, 500, x + 104, 0); p.closePath();
    riempi(ctx, p, i % 2 ? '#a3192d' : '#b8223a', { ombra: 26, luce: 18, linea: 0 });
  }
  // mantovana in alto con frange dorate
  riempi(ctx, r(-20, 0, w + 40, 230), '#8c1426', { ombra: 10, luce: 8, linea: 6 });
  ctx.fillStyle = '#e9b949'; for (let x = 0; x < w; x += 22) { ctx.beginPath(); ctx.moveTo(x, 228); ctx.lineTo(x + 11, 262); ctx.lineTo(x + 22, 228); ctx.fill(); }
  // insegna luminosa
  ctx.save(); ctx.shadowColor = '#ffd66b'; ctx.shadowBlur = 30; ctx.fillStyle = '#ffe9a8'; ctx.font = FONT(84); ctx.textAlign = 'center';
  ctx.fillText('★ IL VERDETTO ★', w / 2, 160); ctx.restore();
  // pavimento del palco: assi lucide
  ctx.fillStyle = grad(ctx, PAVIMENTO, h, [[0, '#5a3524'], [1, '#2e1a12']]); ctx.fillRect(0, PAVIMENTO, w, h - PAVIMENTO);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 4;
  for (let i = -10; i < 20; i++) { ctx.beginPath(); ctx.moveTo(w / 2 + i * 40, PAVIMENTO); ctx.lineTo(w / 2 + i * 160, h); ctx.stroke(); }
  // cerchio del riflettore sul palco
  ctx.save(); const g = ctx.createRadialGradient(700, PAVIMENTO + 40, 20, 700, PAVIMENTO + 40, 420);
  g.addColorStop(0, 'rgba(255,240,200,0.55)'); g.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(700, PAVIMENTO + 40, 420, 90, 0, 0, 7); ctx.fill(); ctx.restore();
  fascio(ctx, 700, 260, 760, PAVIMENTO - 220, 'rgba(255,236,190,A)', 0.2 + 0.03 * Math.sin(t * 3));
}
// il tavolo dei giudici, in primo piano (copre le gambe di chi ci sta dietro)
function tavoloGiuria(ctx) {
  const y = PAVIMENTO - 330;      // i giudici stanno dietro, in piedi a y = PAVIMENTO: il tavolo li copre dalla vita in giù
  riempi(ctx, r(-40, y, MONDO.w + 80, 400, 18), '#20123a', { ombra: 18, luce: 10, linea: 7 });
  riempi(ctx, r(-40, y - 30, MONDO.w + 80, 60, 20), '#e9b949', { ombra: 8, luce: 8, linea: 6 });
  ctx.save(); ctx.fillStyle = '#ffd66b'; ctx.globalAlpha = 0.85;
  for (let x = 40; x < MONDO.w; x += 70) { ctx.beginPath(); ctx.arc(x, y + 90, 10, 0, 7); ctx.fill(); }
  ctx.restore();
}

// --- LABORATORIO: studio di psicologia, parete azzurra, finestra con tende a lamelle, scrivania con monitor ------
function laboratorio(ctx, t) {
  const { w, h } = MONDO;
  ctx.fillStyle = grad(ctx, 0, PAVIMENTO, [[0, '#cfe3ee'], [1, '#b4cfdf']]); ctx.fillRect(0, 0, w, PAVIMENTO);
  // battiscopa e pavimento in linoleum
  ctx.fillStyle = grad(ctx, PAVIMENTO, h, [[0, '#9aa7b3'], [1, '#6f7c88']]); ctx.fillRect(0, PAVIMENTO, w, h - PAVIMENTO);
  ctx.fillStyle = '#5b6875'; ctx.fillRect(0, PAVIMENTO - 24, w, 24);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 3;
  for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(0, PAVIMENTO + i * 50); ctx.lineTo(w, PAVIMENTO + i * 50); ctx.stroke(); }
  // finestra con lamelle e luce che entra
  riempi(ctx, r(860, 360, 440, 600, 10), '#f2f6f8', { ombra: 8, luce: 0, linea: 7 });
  ctx.save(); ctx.clip(r(880, 380, 400, 560));
  ctx.fillStyle = grad(ctx, 380, 940, [[0, '#9fd4f5'], [1, '#d9f0fb']]); ctx.fillRect(880, 380, 400, 560);
  ctx.fillStyle = '#7fbf86'; ctx.beginPath(); ctx.ellipse(1000, 940, 220, 120, 0, 0, 7); ctx.fill();
  for (let y = 380; y < 940; y += 34) { ctx.fillStyle = 'rgba(245,248,250,0.9)'; ctx.fillRect(880, y, 400, 18); }
  ctx.restore();
  fascio(ctx, 1080, 940, 700, 700, 'rgba(255,255,240,A)', 0.18);
  // lavagna bianca con scritte a pennarello (dentro il mondo)
  riempi(ctx, r(120, 330, 600, 420, 12), '#fdfdfb', { ombra: 6, luce: 0, linea: 7 });
  ctx.save(); ctx.strokeStyle = '#2b62c9'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.font = FONT(46, 800); ctx.fillStyle = '#2b62c9'; ctx.fillText('ESPERIMENTO', 170, 420);
  ctx.fillStyle = '#d23a3a'; ctx.fillText('faccia + maglia', 170, 500); ctx.fillStyle = '#2b62c9'; ctx.fillText('= capace?', 170, 580);
  ctx.beginPath(); ctx.moveTo(170, 640); ctx.lineTo(560, 640); ctx.stroke();
  for (let i = 1; i <= 9; i++) { ctx.beginPath(); ctx.moveTo(170 + (i - 1) * 48.75, 625); ctx.lineTo(170 + (i - 1) * 48.75, 655); ctx.stroke(); }
  ctx.restore();
  // orologio
  riempi(ctx, (() => { const p = new Path2D(); p.arc(1080, 200, 70, 0, 7); return p; })(), '#ffffff', { ombra: 6, luce: 0, linea: 7 });
  ctx.save(); ctx.strokeStyle = '#2a2a33'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(1080, 200); ctx.lineTo(1080 + Math.cos(t * 0.6) * 46, 200 + Math.sin(t * 0.6) * 46); ctx.moveTo(1080, 200); ctx.lineTo(1080, 160); ctx.stroke(); ctx.restore();
  // pianta
  riempi(ctx, r(1210, PAVIMENTO - 170, 120, 170, 16), '#c96f43', { ombra: 8, luce: 6, linea: 6 });
  for (let i = 0; i < 7; i++) { const p = new Path2D(); const a = -1.9 + i * 0.4 + Math.sin(t * 1.3 + i) * 0.03;
    p.ellipse(1270 + Math.cos(a) * 110, PAVIMENTO - 230 + Math.sin(a) * 120, 34, 88, a + Math.PI / 2, 0, 7); riempi(ctx, p, i % 2 ? '#3f9a5c' : '#4fb06b', { ombra: 6, luce: 5, linea: 5 }); }
}
// scrivania del laboratorio (davanti alle persone sedute dietro)
function scrivania(ctx, x, y, w = 760) {
  riempi(ctx, r(x - w / 2, y, w, 44, 10), '#e7d4b5', { ombra: 6, luce: 6, linea: 6 });
  riempi(ctx, r(x - w / 2 + 30, y + 44, 40, PAVIMENTO - y - 44), '#8b97a3', { ombra: 6, luce: 4, linea: 5 });
  riempi(ctx, r(x + w / 2 - 70, y + 44, 40, PAVIMENTO - y - 44), '#8b97a3', { ombra: 6, luce: 4, linea: 5 });
  riempi(ctx, r(x - w / 2 + 20, y + 44, w - 40, 160, 6), '#d6c09c', { ombra: 8, luce: 0, linea: 5 });
}

// --- SALOTTO di Natale (pranzo di Capodanno a casa dei genitori): carta da parati, camino con le calze, finestra con la
// neve, albero con le lucine che brillano, festone scritto, tappeto. Luce calda da sinistra (il camino e la finestra).
function salotto(ctx, t, scritta = 'BUON ANNO!', regali = false) {
  const { w, h } = MONDO;
  ctx.fillStyle = grad(ctx, 0, PAVIMENTO, [[0, '#7a2a2a'], [1, '#5a1c22']]); ctx.fillRect(0, 0, w, PAVIMENTO);
  // carta da parati a righe con gigli
  for (let x = 0; x < w; x += 140) { ctx.fillStyle = 'rgba(255,215,160,0.07)'; ctx.fillRect(x, 0, 60, PAVIMENTO); }
  ctx.fillStyle = 'rgba(255,215,160,0.12)';
  for (let y = 120; y < PAVIMENTO - 300; y += 180) for (let x = 100 + ((y / 180) % 2) * 70; x < w; x += 140) {
    ctx.beginPath(); ctx.ellipse(x, y, 9, 20, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(x - 13, y + 8, 6, 13, -0.7, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 13, y + 8, 6, 13, 0.7, 0, 7); ctx.fill(); }
  // boiserie bassa
  riempi(ctx, r(-20, PAVIMENTO - 420, w + 40, 420), '#e8dcc4', { ombra: 6, luce: 4, linea: 6 });
  for (let x = 40; x < w; x += 230) { ctx.save(); ctx.strokeStyle = '#c7b796'; ctx.lineWidth = 6; ctx.strokeRect(x, PAVIMENTO - 370, 180, 300); ctx.restore(); }
  riempi(ctx, r(-20, PAVIMENTO - 440, w + 40, 34, 6), '#f4ecdc', { ombra: 5, luce: 4, linea: 5 });
  // finestra con la neve che cade
  riempi(ctx, r(500, 300, 400, 560, 12), '#f4ecdc', { ombra: 8, luce: 4, linea: 7 });
  ctx.save(); ctx.clip(r(520, 320, 360, 520));
  ctx.fillStyle = grad(ctx, 320, 840, [[0, '#b9cfe4'], [1, '#e9f1f8']]); ctx.fillRect(520, 320, 360, 520);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(700, 860, 300, 110, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#3d6b55'; for (const [x, k] of [[590, 1], [790, 0.8]]) { ctx.beginPath(); ctx.moveTo(x, 600 + 140 * (1 - k)); ctx.lineTo(x - 60 * k, 790); ctx.lineTo(x + 60 * k, 790); ctx.fill(); }
  for (let i = 0; i < 46; i++) { const x = 520 + ((i * 97) % 360), y = 320 + (((i * 61) + t * 70 * (0.6 + (i % 3) * 0.2)) % 520);
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(x + Math.sin(t + i) * 6, y, 4 + (i % 3), 0, 7); ctx.fill(); }
  ctx.restore();
  ctx.save(); ctx.strokeStyle = '#f4ecdc'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(700, 320); ctx.lineTo(700, 840); ctx.moveTo(520, 580); ctx.lineTo(880, 580); ctx.stroke(); ctx.restore();
  // tende
  for (const l of [-1, 1]) { const p = new Path2D(), x = 700 + l * 230;
    p.moveTo(x - 50, 260); p.lineTo(x + 50, 260); p.bezierCurveTo(x + 30 * l + 40, 560, x + 10, 800, x + 60 * l, 960); p.lineTo(x - 60 * l, 960);
    p.bezierCurveTo(x - 30, 700, x - 60, 500, x - 50, 260); p.closePath(); riempi(ctx, p, '#2f5d4a', { ombra: 12, luce: 8, linea: 6 }); }
  riempi(ctx, r(430, 240, 540, 34, 16), '#c9a54a', { ombra: 5, luce: 5, linea: 5 });
  // festone con le bandierine e la scritta
  const fest = [[60, 140], [1340, 140]];
  ctx.save(); ctx.strokeStyle = '#3b2618'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(fest[0][0], fest[0][1]); ctx.quadraticCurveTo(700, 290, fest[1][0], fest[1][1]); ctx.stroke(); ctx.restore();
  const lettere = [...scritta];
  lettere.forEach((L, i) => {
    if (L === ' ') return;
    const k = (i + 0.5) / lettere.length, x = 60 + k * 1280, y = 140 + 300 * k * (1 - k) * 1, a = Math.sin(t * 2 + i) * 0.05;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    const b = new Path2D(); b.moveTo(-52, 0); b.lineTo(52, 0); b.lineTo(0, 120); b.closePath();
    riempi(ctx, b, i % 2 ? '#e9b949' : '#c8232c', { ombra: 6, luce: 5, linea: 5 });
    ctx.fillStyle = i % 2 ? '#5a1c22' : '#fff4d6'; ctx.font = FONT(54); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(L, 0, 40); ctx.restore();
  });
  // camino a sinistra con fuoco e calze
  riempi(ctx, r(40, PAVIMENTO - 640, 380, 640, 8), '#c9b9a0', { ombra: 10, luce: 6, linea: 7 });
  riempi(ctx, r(10, PAVIMENTO - 680, 440, 60, 10), '#8a5a34', { ombra: 6, luce: 6, linea: 6 });
  riempi(ctx, r(110, PAVIMENTO - 430, 240, 430, 10), '#2a1612', { ombra: 4, luce: 0, linea: 6 });
  for (let i = 0; i < 3; i++) { const f = new Path2D(), x = 180 + i * 50, hh = 150 + Math.sin(t * 9 + i * 2) * 26;
    f.moveTo(x - 40, PAVIMENTO - 40); f.bezierCurveTo(x - 50, PAVIMENTO - 40 - hh * 0.6, x - 4, PAVIMENTO - 40 - hh * 0.7, x, PAVIMENTO - 40 - hh);
    f.bezierCurveTo(x + 6, PAVIMENTO - 40 - hh * 0.7, x + 50, PAVIMENTO - 40 - hh * 0.6, x + 40, PAVIMENTO - 40); f.closePath();
    riempi(ctx, f, i === 1 ? '#ffb02e' : '#f05a28', { ombra: 6, luce: 8, linea: 0 }); }
  ctx.save(); const gf = ctx.createRadialGradient(230, PAVIMENTO - 100, 20, 230, PAVIMENTO - 100, 520);
  gf.addColorStop(0, `rgba(255,170,70,${0.28 + 0.05 * Math.sin(t * 7)})`); gf.addColorStop(1, 'rgba(255,170,70,0)'); ctx.fillStyle = gf; ctx.fillRect(0, PAVIMENTO - 640, 760, 900); ctx.restore();
  // ghirlanda e calze sulla mensola
  ctx.save(); ctx.strokeStyle = '#2f6b45'; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(20, PAVIMENTO - 660); ctx.quadraticCurveTo(230, PAVIMENTO - 600, 440, PAVIMENTO - 660); ctx.stroke(); ctx.restore();
  ['#c8232c', '#f4ecdc', '#2f5d4a'].forEach((c, i) => { const x = 100 + i * 120, y = PAVIMENTO - 640, cz = new Path2D();
    cz.moveTo(x - 26, y); cz.lineTo(x + 26, y); cz.lineTo(x + 26, y + 120); cz.quadraticCurveTo(x + 30, y + 170, x - 10, y + 170); cz.lineTo(x - 50, y + 170);
    cz.quadraticCurveTo(x - 70, y + 130, x - 26, y + 120); cz.closePath(); riempi(ctx, cz, c, { ombra: 6, luce: 5, linea: 5 });
    riempi(ctx, r(x - 32, y - 6, 64, 32, 10), '#ffffff', { ombra: 3, luce: 0, linea: 4 }); });
  // albero di Natale a destra con le lucine che si accendono a turno
  const ax = 1180, ab = PAVIMENTO - 60;
  riempi(ctx, r(ax - 30, ab - 20, 60, 80), '#6b4226', { ombra: 6, luce: 4, linea: 5 });
  riempi(ctx, r(ax - 80, ab + 20, 160, 60, 10), '#c8232c', { ombra: 6, luce: 5, linea: 5 });
  for (let i = 0; i < 4; i++) { const y = ab - 40 - i * 200, lw = 260 - i * 50, p = new Path2D();
    p.moveTo(ax, y - 300); p.bezierCurveTo(ax + lw * 0.3, y - 180, ax + lw * 0.8, y - 40, ax + lw, y); p.quadraticCurveTo(ax, y + 40, ax - lw, y);
    p.bezierCurveTo(ax - lw * 0.8, y - 40, ax - lw * 0.3, y - 180, ax, y - 300); p.closePath(); riempi(ctx, p, i % 2 ? '#2f7a4c' : '#286b42', { ombra: 14, luce: 10, linea: 6 }); }
  const luci = ['#ffd23f', '#ff5a4f', '#7fd6ff', '#9dff8a'];
  for (let i = 0; i < 34; i++) { const yy = ab - 80 - (i / 34) * 820, lw = 230 * (1 - (i / 34) * 0.85), x = ax + Math.sin(i * 2.3) * lw * 0.8;
    const on = Math.sin(t * 4 + i * 1.7) > -0.2;
    ctx.save(); if (on) { ctx.shadowColor = luci[i % 4]; ctx.shadowBlur = 24; }
    ctx.fillStyle = on ? luci[i % 4] : '#4a4a4a'; ctx.beginPath(); ctx.arc(x, yy, 11, 0, 7); ctx.fill(); ctx.restore(); }
  for (let i = 0; i < 9; i++) { const yy = ab - 160 - (i / 9) * 640, x = ax + Math.cos(i * 2.1) * 160 * (1 - i / 11);
    const p = new Path2D(); p.arc(x, yy, 26, 0, 7); riempi(ctx, p, ['#c8232c', '#e9b949', '#3a6fd8'][i % 3], { ombra: 6, luce: 5, linea: 4 });
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(x - 8, yy - 8, 6, 0, 7); ctx.fill(); }
  ctx.save(); ctx.shadowColor = '#ffe27a'; ctx.shadowBlur = 40; const st = new Path2D();
  for (let i = 0; i < 10; i++) { const rr = i % 2 ? 26 : 60, a = -Math.PI / 2 + i * Math.PI / 5; st[i ? 'lineTo' : 'moveTo'](ax + Math.cos(a) * rr, ab - 940 + Math.sin(a) * rr); }
  st.closePath(); riempi(ctx, st, '#ffd23f', { ombra: 5, luce: 5, linea: 5 }); ctx.restore();
  if (regali) for (const [x, w0, h0, c, n] of [[1010, 150, 110, '#3a6fd8', '#e9b949'], [1160, 190, 150, '#e9b949', '#c8232c'], [1330, 130, 120, '#2f7a4c', '#f4ecdc'], [1250, 110, 80, '#c8232c', '#f4ecdc']])
    scatolaRegalo(ctx, x, PAVIMENTO + 40, w0, h0, c, n, 0);
  // pacchi sotto l'albero
  [[1040, '#3a6fd8', 120], [1300, '#e9b949', 100]].forEach(([x, c, z]) => { riempi(ctx, r(x - z / 2, PAVIMENTO - z + 40, z, z, 8), c, { ombra: 8, luce: 6, linea: 5 });
    ctx.fillStyle = '#c8232c'; ctx.fillRect(x - 9, PAVIMENTO - z + 40, 18, z); });
  // pavimento in legno e tappeto
  ctx.fillStyle = grad(ctx, PAVIMENTO, h, [[0, '#8a5a34'], [1, '#4e3020']]); ctx.fillRect(0, PAVIMENTO, w, h - PAVIMENTO);
  ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 4;
  for (let i = -10; i < 20; i++) { ctx.beginPath(); ctx.moveTo(w / 2 + i * 50, PAVIMENTO); ctx.lineTo(w / 2 + i * 180, h); ctx.stroke(); }
  const tap = new Path2D(); tap.ellipse(700, PAVIMENTO + 170, 560, 130, 0, 0, 7); riempi(ctx, tap, '#7a2440', { ombra: 10, luce: 6, linea: 6 });
  ctx.save(); ctx.strokeStyle = '#e9b949'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(700, PAVIMENTO + 170, 500, 100, 0, 0, 7); ctx.stroke(); ctx.restore();
  // luce calda dalla finestra
  fascio(ctx, 700, 840, 760, 800, 'rgba(255,244,220,A)', 0.14);
}
// tavolo del buffet davanti alle persone: tovaglia rossa, pentolone di curry di tacchino fumante, tacchino, bicchieri
function buffet(ctx, x, w = 900, t = 0) {
  const y = PAVIMENTO - 330;
  riempi(ctx, r(x - w / 2 + 40, y + 60, 34, PAVIMENTO - y), '#5a3524', { ombra: 4, luce: 3, linea: 5 });
  riempi(ctx, r(x + w / 2 - 74, y + 60, 34, PAVIMENTO - y), '#5a3524', { ombra: 4, luce: 3, linea: 5 });
  const tv = new Path2D(); tv.moveTo(x - w / 2, y); tv.lineTo(x + w / 2, y); tv.lineTo(x + w / 2 + 20, y + 200);
  for (let i = 0; i <= 12; i++) tv.quadraticCurveTo(x + w / 2 + 20 - (i + 0.5) * (w + 40) / 12, y + 230, x + w / 2 + 20 - (i + 1) * (w + 40) / 12, y + 200);
  tv.closePath(); riempi(ctx, tv, '#b8223a', { ombra: 12, luce: 8, linea: 6 });
  ctx.save(); ctx.fillStyle = '#f4ecdc'; ctx.fillRect(x - w / 2, y + 150, w, 14); ctx.restore();
  // pentolone del curry, con il fumo
  const px = x - w * 0.18;
  riempi(ctx, r(px - 120, y - 150, 240, 160, 24), '#c96f43', { ombra: 10, luce: 8, linea: 6 });
  const cur = new Path2D(); cur.ellipse(px, y - 150, 120, 26, 0, 0, 7); riempi(ctx, cur, '#e9a23b', { ombra: 4, luce: 6, linea: 5 });
  riempi(ctx, r(px - 150, y - 120, 40, 22, 8), '#8a4a2a', { ombra: 3, luce: 2, linea: 4 }); riempi(ctx, r(px + 110, y - 120, 40, 22, 8), '#8a4a2a', { ombra: 3, luce: 2, linea: 4 });
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const ox = px - 50 + i * 50, ph = t * 2 + i; ctx.beginPath(); ctx.moveTo(ox, y - 180);
    ctx.bezierCurveTo(ox + Math.sin(ph) * 24, y - 230, ox - Math.sin(ph) * 24, y - 270, ox + Math.sin(ph + 1) * 20, y - 320); ctx.stroke(); }
  ctx.restore();
  // tacchino arrosto sul vassoio
  const tx = x + w * 0.2;
  const vas = new Path2D(); vas.ellipse(tx, y - 6, 170, 30, 0, 0, 7); riempi(ctx, vas, '#e6e2da', { ombra: 4, luce: 4, linea: 5 });
  const tac = new Path2D(); tac.moveTo(tx - 130, y - 20); tac.bezierCurveTo(tx - 140, y - 150, tx + 120, y - 160, tx + 130, y - 20); tac.closePath();
  riempi(ctx, tac, '#b8692e', { ombra: 10, luce: 9, linea: 6 });
  for (const l of [-1, 1]) { const c = capsulaF(tx + l * 120, y - 60, tx + l * 175, y - 110, 26, 14); riempi(ctx, c, '#a85a26', { ombra: 5, luce: 5, linea: 5 });
    const o = new Path2D(); o.arc(tx + l * 182, y - 118, 14, 0, 7); riempi(ctx, o, '#ffffff', { ombra: 3, luce: 0, linea: 4 }); }
  // bicchieri
  for (const bx of [x - w / 2 + 70, x + w / 2 - 90]) { const g = new Path2D(); g.moveTo(bx - 22, y - 110); g.lineTo(bx + 22, y - 110); g.lineTo(bx + 14, y - 40); g.lineTo(bx - 14, y - 40); g.closePath();
    ctx.save(); ctx.fillStyle = 'rgba(220,240,255,0.5)'; ctx.fill(g); ctx.strokeStyle = '#5a6a7a'; ctx.lineWidth = 4; ctx.stroke(g);
    ctx.fillStyle = '#e9b949'; ctx.globalAlpha = 0.8; ctx.fillRect(bx - 16, y - 82, 32, 40); ctx.restore();
    ctx.save(); ctx.strokeStyle = '#5a6a7a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(bx, y - 40); ctx.lineTo(bx, y); ctx.moveTo(bx - 18, y); ctx.lineTo(bx + 18, y); ctx.stroke(); ctx.restore(); }
}
function capsulaF(ax, ay, bx, by, r1, r2) {
  const p = new Path2D(), a = Math.atan2(by - ay, bx - ax);
  p.arc(ax, ay, r1, a + Math.PI / 2, a - Math.PI / 2); p.arc(bx, by, r2, a - Math.PI / 2, a + Math.PI / 2); p.closePath(); return p;
}


// --- PIAZZA: Capodanno all'aperto, di notte. Palazzi con le finestre accese, torre con l'orologio a un minuto da
// mezzanotte, luminarie, albero grande, palco con lo striscione, folla che salta, sampietrini con la neve ai bordi.
function piazza(ctx, t) {
  const { w } = MONDO, P0 = PAVIMENTO;
  ctx.fillStyle = grad(ctx, 0, P0, [[0, '#070b26'], [0.55, '#1a1d4a'], [1, '#3a2a5c']]); ctx.fillRect(0, 0, w, P0);
  for (let i = 0; i < 70; i++) {   // stelle che brillano
    const x = (i * 137) % w, y = (i * 89) % 700, a = 0.35 + 0.35 * Math.sin(t * 2 + i);
    ctx.fillStyle = `rgba(255,255,240,${a})`; ctx.beginPath(); ctx.arc(x, y, 2 + (i % 3), 0, 7); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,250,235,0.92)'; ctx.beginPath(); ctx.arc(1180, 190, 62, 0, 7); ctx.fill();
  ctx.fillStyle = '#0b1030'; ctx.beginPath(); ctx.arc(1206, 176, 56, 0, 7); ctx.fill();
  // palazzi: facciate calde, tetti, finestre accese (qualcuna si spegne e si riaccende)
  const pal = [[-40, 760, 300, '#b86a4a'], [250, 520, 210, '#c98d52'], [450, 820, 260, '#a85b52'], [700, 700, 240, '#c7784c'], [930, 860, 300, '#9a5a5e'], [1220, 740, 220, '#b8804e']];
  pal.forEach(([x, y, ww, c], k) => {
    riempi(ctx, r(x, y, ww, P0 - y + 10), c, { ombra: 10, luce: 6, linea: 6 });
    riempi(ctx, r(x - 14, y - 26, ww + 28, 34, 6), '#5a3540', { ombra: 5, luce: 4, linea: 5 });
    for (let yy = y + 60; yy < P0 - 260; yy += 130) for (let xx = x + 30; xx < x + ww - 50; xx += 74) {
      const acc = ((xx * 7 + yy * 3 + k) % 5) !== 0 || Math.sin(t * 0.8 + xx) > 0.6;
      riempi(ctx, r(xx, yy, 44, 70, 6), acc ? '#ffd98a' : '#3a2f52', { ombra: 4, luce: 3, linea: 4 });
      if (acc) { ctx.fillStyle = 'rgba(255,210,120,0.10)'; ctx.beginPath(); ctx.arc(xx + 22, yy + 35, 60, 0, 7); ctx.fill(); }
    }
  });
  // torre con l'orologio: le lancette a un minuto da mezzanotte
  riempi(ctx, r(120, 260, 200, P0 - 250), '#8f5a48', { ombra: 10, luce: 6, linea: 7 });
  const tetto = new Path2D(); tetto.moveTo(100, 270); tetto.lineTo(220, 120); tetto.lineTo(340, 270); tetto.closePath();
  riempi(ctx, tetto, '#3f5a6e', { ombra: 9, luce: 6, linea: 6 });
  const oc = [220, 420], orc = new Path2D(); orc.arc(oc[0], oc[1], 78, 0, 7);
  riempi(ctx, orc, '#fff3d6', { ombra: 6, luce: 4, linea: 7 });
  ctx.save(); ctx.fillStyle = 'rgba(255,240,190,0.25)'; ctx.beginPath(); ctx.arc(oc[0], oc[1], 120, 0, 7); ctx.fill();
  ctx.strokeStyle = '#2a1a1e'; ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(oc[0] + Math.sin(a) * 62, oc[1] - Math.cos(a) * 62); ctx.lineTo(oc[0] + Math.sin(a) * 70, oc[1] - Math.cos(a) * 70); ctx.stroke(); }
  const am = -Math.PI / 30 * (1 - Math.min(1, t / 60));   // minuti: un tic prima delle 12
  ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(oc[0], oc[1]); ctx.lineTo(oc[0] + Math.sin(-0.02) * 40, oc[1] - Math.cos(-0.02) * 40); ctx.stroke();
  ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(oc[0], oc[1]); ctx.lineTo(oc[0] + Math.sin(am) * 60, oc[1] - Math.cos(am) * 60); ctx.stroke();
  ctx.fillStyle = '#2a1a1e'; ctx.beginPath(); ctx.arc(oc[0], oc[1], 9, 0, 7); ctx.fill(); ctx.restore();
  // palco con lo striscione e le casse
  riempi(ctx, r(470, 1180, 560, 300, 10), '#22243a', { ombra: 8, luce: 5, linea: 6 });
  riempi(ctx, r(440, 1450, 620, 70, 8), '#3a3550', { ombra: 6, luce: 4, linea: 6 });
  for (const x of [490, 950]) { riempi(ctx, r(x, 1240, 60, 200, 8), '#14151f', { ombra: 5, luce: 3, linea: 5 });
    for (const yy of [1290, 1380]) { const pp = new Path2D(); pp.arc(x + 30, yy, 20 + Math.abs(Math.sin(t * 8)) * 3, 0, 7); riempi(ctx, pp, '#4a4d63', { ombra: 3, luce: 3, linea: 3 }); } }
  for (let i = 0; i < 4; i++) fascio(ctx, 560 + i * 120, 1180, 60, 300, ['#ff4fb0', '#4fd2ff', '#ffe14f', '#8a5bff'][i], 0.06 + 0.04 * Math.sin(t * 3 + i));
  riempi(ctx, r(420, 1110, 660, 90, 10), '#d23a3a', { ombra: 7, luce: 5, linea: 6 });
  ctx.save(); ctx.fillStyle = '#fff3d6'; ctx.font = FONT(50); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('CAPODANNO IN PIAZZA', 750, 1158, 620); ctx.restore();
  // albero grande con le luci
  const ax = 1180;
  riempi(ctx, r(ax - 26, 1380, 52, 140, 6), '#5a3a26', { ombra: 5, luce: 4, linea: 5 });
  [[1380, 230, 260], [1180, 190, 230], [990, 150, 200], [820, 110, 170]].forEach(([b, lw, hh]) => {
    const pp = new Path2D(); pp.moveTo(ax, b - hh); pp.quadraticCurveTo(ax + lw * 0.5, b - hh * 0.4, ax + lw, b); pp.quadraticCurveTo(ax, b + 30, ax - lw, b); pp.quadraticCurveTo(ax - lw * 0.5, b - hh * 0.4, ax, b - hh); pp.closePath();
    riempi(ctx, pp, '#2f6b4e', { ombra: 12, luce: 8, linea: 6 });
  });
  for (let i = 0; i < 34; i++) { const yy = 700 + (i * 53) % 680, sp = (yy - 650) / 730 * 220, xx = ax + (((i * 71) % 100) / 50 - 1) * sp * 0.8;
    const a = 0.55 + 0.45 * Math.sin(t * 4 + i * 1.7); ctx.fillStyle = ['#ffd84f', '#ff5a5a', '#7fd6ff', '#ffffff'][i % 4];
    ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(xx, yy, 9, 0, 7); ctx.fill(); ctx.globalAlpha = a * 0.3; ctx.beginPath(); ctx.arc(xx, yy, 22, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  const st = new Path2D(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? 22 : 50; st[i ? 'lineTo' : 'moveTo'](ax + Math.cos(a) * rr, 690 + Math.sin(a) * rr); } st.closePath();
  riempi(ctx, st, '#ffd84f', { ombra: 5, luce: 4, linea: 5 });
  // luminarie: fili da un palazzo all'altro con le lampadine che brillano
  for (const [y0, cur] of [[640, 160], [880, 130]]) {
    ctx.save(); ctx.strokeStyle = '#1a1424'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, y0); ctx.quadraticCurveTo(w / 2, y0 + cur * 2, w, y0); ctx.stroke(); ctx.restore();
    for (let i = 1; i < 22; i++) { const u = i / 22, x = u * w, y = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * (y0 + cur * 2) + u * u * y0;
      const a = 0.6 + 0.4 * Math.sin(t * 5 + i * 2.1); ctx.fillStyle = ['#ffe36b', '#ff6b8a', '#7fe0ff'][i % 3];
      ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(x, y + 14, 11, 0, 7); ctx.fill(); ctx.globalAlpha = a * 0.25; ctx.beginPath(); ctx.arc(x, y + 14, 30, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  }
  // folla dietro che salta (sagome scure con le braccia su)
  for (let i = 0; i < 16; i++) {
    const x = 30 + i * 88 + (i % 2) * 20, hop = Math.abs(Math.sin(t * 6 + i * 1.3)) * 18, y = P0 - 120 - hop, c = ['#2a2246', '#33284f', '#241d3d'][i % 3];
    const pp = new Path2D(); pp.arc(x, y - 70, 30, 0, 7); riempi(ctx, pp, c, { ombra: 3, luce: 2, linea: 0 });
    riempi(ctx, r(x - 42, y - 40, 84, 200, 30), c, { ombra: 3, luce: 2, linea: 0 });
    if (i % 3 === 0) { ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 30, y - 20); ctx.lineTo(x - 50, y - 120 - hop); ctx.moveTo(x + 30, y - 20); ctx.lineTo(x + 50, y - 120 - hop); ctx.stroke(); ctx.restore(); }
  }
  // sampietrini con la neve ai bordi
  ctx.fillStyle = grad(ctx, P0, MONDO.h, [[0, '#4a4a66'], [1, '#2b2a40']]); ctx.fillRect(0, P0, w, MONDO.h - P0);
  ctx.strokeStyle = 'rgba(20,18,35,0.5)'; ctx.lineWidth = 4;
  for (let y = P0 + 40, k = 0; y < MONDO.h; y += 60 + k * 6, k++) for (let x = (k % 2) * 45; x < w; x += 90) { ctx.beginPath(); ctx.roundRect(x, y, 84, 52 + k * 5, 14); ctx.stroke(); }
  ctx.fillStyle = 'rgba(240,246,255,0.85)'; ctx.beginPath(); ctx.moveTo(0, P0 - 6);
  for (let x = 0; x <= w; x += 70) ctx.quadraticCurveTo(x + 35, P0 - 22 - (x % 140 ? 6 : 0), x + 70, P0 - 4); ctx.lineTo(w, P0 + 18); ctx.lineTo(0, P0 + 18); ctx.fill();
  // neve che scende
  for (let i = 0; i < 90; i++) { const x = (i * 97) % w, y = ((i * 211) + t * 80 * (0.6 + (i % 3) * 0.25)) % P0;
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(x + Math.sin(t + i) * 10, y, 3 + (i % 3) * 1.5, 0, 7); ctx.fill(); }
  // luce fredda blu dall'alto
  ctx.fillStyle = 'rgba(60,90,200,0.10)'; ctx.fillRect(0, 0, w, MONDO.h);
}

// scatola regalo (fondale e oggetto): base in x, y (fondo), larga w, alta h; k 0-1 = coperchio che si alza
function scatolaRegalo(ctx, x, y, w, h, col, nastro, k = 0) {
  riempi(ctx, r(x - w / 2, y - h, w, h, 6), col, { ombra: 10, luce: 6, linea: 6 });
  riempi(ctx, r(x - w * 0.08, y - h, w * 0.16, h), nastro, { ombra: 4, luce: 5, linea: 4 });
  if (k === 99) return;   // scatola senza coperchio
  const lift = k * h * 1.1, rot = -k * 0.5;
  ctx.save(); ctx.translate(x - w * 0.55, y - h - lift); ctx.rotate(rot); ctx.translate(-(x - w * 0.55), -(y - h));
  if (k > 0.05) {   // carta velina che esce dalla scatola aperta
    ctx.save(); ctx.globalAlpha = Math.min(1, k * 2); ctx.restore();
  }
  riempi(ctx, r(x - w * 0.56, y - h - h * 0.22, w * 1.12, h * 0.26, 6), col, { ombra: 8, luce: 8, linea: 6 });
  riempi(ctx, r(x - w * 0.08, y - h - h * 0.22, w * 0.16, h * 0.26), nastro, { ombra: 4, luce: 5, linea: 4 });
  // fiocco
  for (const l of [-1, 1]) { const f = new Path2D(), cx = x, cy = y - h - h * 0.22;
    f.moveTo(cx, cy); f.bezierCurveTo(cx + l * w * 0.32, cy - h * 0.5, cx + l * w * 0.42, cy + h * 0.02, cx, cy); f.closePath();
    riempi(ctx, f, nastro, { ombra: 5, luce: 6, linea: 4 }); }
  ctx.restore();
}

// pacco regalo che si apre sulla parola: {tipo:'pacco', x, y (fondo), s, col, nastro, apriAl} — da apriAl il coperchio
// vola via e dalla scatola spunta la manica del maglione (colManica)
function pacco(ctx, o, t) {
  const s = o.s || 1, w = 360 * s, h = 260 * s;
  const k = o.aperto ? 1 : o.apriAl != null ? Math.min(1, Math.max(0, (t - o.apriAl) / 0.5)) : 0;
  const e = 1 - Math.pow(1 - k, 3), sal = k < 1 ? Math.sin(t * 5) * 4 * s * (1 - k) : 0;
  ctx.save(); ctx.fillStyle = 'rgba(15,5,20,0.25)'; ctx.beginPath(); ctx.ellipse(o.x, o.y, w * 0.6, 22 * s, 0, 0, 7); ctx.fill(); ctx.restore();
  if (k > 0) {   // velina bianca e la manica che esce
    ctx.save(); ctx.translate(0, sal);
    const v = new Path2D(); v.moveTo(o.x - w * 0.45, o.y - h + 4); v.quadraticCurveTo(o.x - w * 0.3, o.y - h - 70 * s * e, o.x - w * 0.1, o.y - h - 20 * s * e);
    v.quadraticCurveTo(o.x + w * 0.1, o.y - h - 90 * s * e, o.x + w * 0.45, o.y - h + 4); v.closePath();
    riempi(ctx, v, '#f4f1ea', { ombra: 5, luce: 3, linea: 4 });
    // il maglione piegato che spunta: cupola di maglia rossa con la fascia di fiocchi bianchi
    const mc = o.colManica || '#c8232c', m = new Path2D(), top = o.y - h - 70 * s * e;
    m.moveTo(o.x - w * 0.42, o.y - h + 6); m.bezierCurveTo(o.x - w * 0.4, top, o.x + w * 0.4, top, o.x + w * 0.42, o.y - h + 6); m.closePath();
    riempi(ctx, m, mc, { ombra: 8, luce: 7, linea: 5 });
    ctx.save(); ctx.clip(m); ctx.fillStyle = '#f4ecdc';
    for (let x = o.x - w * 0.4; x < o.x + w * 0.4; x += 34 * s) { ctx.beginPath(); ctx.arc(x, o.y - h - 26 * s * e, 7 * s, 0, 7); ctx.fill(); }
    ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(o.x - w * 0.42, o.y - h - 44 * s * e); ctx.lineTo(o.x + w * 0.42, o.y - h - 44 * s * e); ctx.stroke(); ctx.restore();
    ctx.restore();
  }
  if (o.aperto) {   // aperto da prima: il coperchio sta appoggiato a terra, di lato
    ctx.save(); ctx.translate(o.x + w * 0.78, o.y); ctx.rotate(0.12);
    riempi(ctx, r(-w * 0.3, -h * 0.26, w * 0.6, h * 0.26, 6), o.col || '#c8232c', { ombra: 8, luce: 8, linea: 6 });
    riempi(ctx, r(-w * 0.05, -h * 0.26, w * 0.1, h * 0.26), o.nastro || '#e9b949', { ombra: 4, luce: 5, linea: 4 }); ctx.restore();
    scatolaRegalo(ctx, o.x, o.y, w, h, o.col || '#c8232c', o.nastro || '#e9b949', 99); return;
  }
  ctx.save(); ctx.translate(0, sal); scatolaRegalo(ctx, o.x, o.y, w, h, o.col || '#c8232c', o.nastro || '#e9b949', e * 1.4); ctx.restore();
}

// etichetta della taglia cucita nel colletto: {tipo:'etichetta', x, y (centro), s, testo:'M', sotto:'100% LANA', lampoAl}
function etichetta(ctx, o, t) {
  const s = o.s || 1, w = 300 * s, h = 380 * s, sw = Math.sin(t * 2.2) * 0.04;
  ctx.save(); ctx.translate(o.x, o.y - h / 2); ctx.rotate(sw);
  // pezzo di colletto in maglia
  riempi(ctx, r(-w * 0.9, -90 * s, w * 1.8, 110 * s, 30 * s), o.colMaglia || '#c8232c', { ombra: 8, luce: 6, linea: 6 });
  ctx.save(); ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 3 * s; for (let x = -w * 0.9; x < w * 0.9; x += 14 * s) { ctx.beginPath(); ctx.moveTo(x, -86 * s); ctx.lineTo(x, 16 * s); ctx.stroke(); } ctx.restore();
  const p = new Path2D(); p.moveTo(-w / 2, 0); p.lineTo(w / 2, 0); p.lineTo(w / 2, h - 30 * s); p.quadraticCurveTo(w / 2, h, w / 2 - 30 * s, h); p.lineTo(-w / 2 + 30 * s, h); p.quadraticCurveTo(-w / 2, h, -w / 2, h - 30 * s); p.closePath();
  riempi(ctx, p, '#f7f3ea', { ombra: 9, luce: 5, linea: 6 });
  // impunture
  ctx.save(); ctx.setLineDash([12 * s, 10 * s]); ctx.strokeStyle = '#b7ab95'; ctx.lineWidth = 3 * s; ctx.strokeRect(-w / 2 + 16 * s, 14 * s, w - 32 * s, h - 32 * s); ctx.restore();
  const lam = o.lampoAl != null ? Math.max(0, 1 - Math.abs(t - o.lampoAl - 0.3) / 0.6) : 0;
  ctx.save(); ctx.fillStyle = '#1d2233'; ctx.font = FONT(210 * s * (1 + 0.12 * lam)); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (lam) { ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 50 * lam; }
  ctx.fillText(o.testo || 'M', 0, h * 0.42); ctx.restore();
  ctx.save(); ctx.fillStyle = '#6a6252'; ctx.font = FONT(34 * s, 700); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(o.sotto || '100% LANA', 0, h * 0.78); ctx.fillText('30°', -w * 0.22, h * 0.9); ctx.fillText('▢', w * 0.22, h * 0.9); ctx.restore();
  ctx.restore();
}

// maglione steso in piano (vista dall'alto), centro cx, cy; L = mezza larghezza del corpo
function maglionePiatto(ctx, cx, cy, L, H, col, motivo) {
  const p = new Path2D(), sp = H * 0.12;
  p.moveTo(cx - L * 0.38, cy - H / 2);
  p.quadraticCurveTo(cx, cy - H / 2 + H * 0.1, cx + L * 0.38, cy - H / 2);
  p.lineTo(cx + L, cy - H / 2 + sp); p.lineTo(cx + L * 2.05, cy + H * 0.32); p.lineTo(cx + L * 1.72, cy + H * 0.44);
  p.lineTo(cx + L * 0.98, cy - H * 0.05); p.lineTo(cx + L * 0.96, cy + H / 2);
  p.quadraticCurveTo(cx, cy + H / 2 + 10, cx - L * 0.96, cy + H / 2);
  p.lineTo(cx - L * 0.98, cy - H * 0.05); p.lineTo(cx - L * 1.72, cy + H * 0.44); p.lineTo(cx - L * 2.05, cy + H * 0.32);
  p.lineTo(cx - L, cy - H / 2 + sp); p.closePath();
  riempi(ctx, p, col, { ombra: 10, luce: 7, linea: 6 });
  ctx.save(); ctx.clip(p);
  ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.fillRect(cx - L, cy + H / 2 - H * 0.09, L * 2, H * 0.09);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 2.5;
  for (let y = cy - H / 2; y < cy + H / 2; y += 18) for (let x = cx - L * 2.1; x < cx + L * 2.1; x += 18) { ctx.beginPath(); ctx.moveTo(x - 4, y - 3); ctx.lineTo(x, y + 3); ctx.lineTo(x + 4, y - 3); ctx.stroke(); }
  // fascia di fiocchi sul petto
  ctx.fillStyle = '#f4ecdc'; for (let x = cx - L; x < cx + L; x += L * 0.25) { ctx.beginPath(); ctx.arc(x + L * 0.12, cy - H * 0.12, Math.max(4, L * 0.04), 0, 7); ctx.fill(); }
  ctx.restore();
  // colletto a costina
  const c = new Path2D(); c.moveTo(cx - L * 0.38, cy - H / 2); c.quadraticCurveTo(cx, cy - H / 2 + H * 0.16, cx + L * 0.38, cy - H / 2); c.quadraticCurveTo(cx, cy - H / 2 + H * 0.06, cx - L * 0.38, cy - H / 2);
  riempi(ctx, c, col, { ombra: 14, luce: 0, linea: 5 });
}

// confronto di due maglioni "M" stesi uno accanto all'altro, con il metro da sarta che misura il petto:
// {tipo:'maglioni', x, y, s, a:{col, k}, b:{col, k}, testoA, testoB, misuraAl}. k = grandezza (1 = normale)
function maglioni(ctx, o, t) {
  const s = o.s || 1, m = o.misuraAl != null ? Math.min(1, Math.max(0, (t - o.misuraAl) / 0.9)) : (o.misurati ? 1 : 0);
  // tavolo/tappeto sotto
  riempi(ctx, r(o.x - 640 * s, o.y - 330 * s, 1280 * s, 660 * s, 30 * s), '#e8dcc4', { ombra: 8, luce: 4, linea: 6 });
  const dati = [[o.x - 300 * s, o.a || { col: '#2f5d4a', k: 1 }, o.testoA || 'M'], [o.x + 300 * s, o.b || { col: '#c8232c', k: 1.3 }, o.testoB || 'M']];
  for (const [cx, d, tt] of dati) {
    const L = 120 * s * d.k, H = 380 * s * d.k, cy = o.y + 10 * s;
    maglionePiatto(ctx, cx, cy, L, H, d.col);
    // etichetta nel colletto
    riempi(ctx, r(cx - 34 * s, cy - H / 2 + 14 * s, 68 * s, 76 * s, 6 * s), '#f7f3ea', { ombra: 4, luce: 3, linea: 4 });
    ctx.save(); ctx.fillStyle = '#1d2233'; ctx.font = FONT(50 * s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(tt, cx, cy - H / 2 + 54 * s); ctx.restore();
    // metro da sarta giallo da ascella ad ascella
    if (m > 0) {
      const x0 = cx - L * 0.98, x1 = x0 + (L * 1.96) * (1 - Math.pow(1 - m, 3)), y = cy - H * 0.02;
      riempi(ctx, r(x0, y - 18 * s, x1 - x0, 36 * s, 4 * s), '#ffd23f', { ombra: 4, luce: 4, linea: 4 });
      ctx.save(); ctx.strokeStyle = '#3a2a10'; ctx.lineWidth = 2.5 * s;
      for (let x = x0 + 10 * s, i = 0; x < x1; x += 10 * s, i++) { ctx.beginPath(); ctx.moveTo(x, y - 18 * s); ctx.lineTo(x, y - (i % 5 ? 8 : 0) * s); ctx.stroke(); }
      ctx.restore();
      if (m >= 1) for (const xx of [x0, x1]) { ctx.save(); ctx.fillStyle = '#c8232c'; ctx.beginPath(); ctx.arc(xx, y, 12 * s, 0, 7); ctx.fill(); ctx.restore(); }
    }
  }
  // freccia che dice "uno è più grande"
  if (m >= 1) { ctx.save(); ctx.fillStyle = '#c8232c'; ctx.font = FONT(120 * s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('≠', o.x, o.y - 40 * s); ctx.restore(); }
}

function vigilia(ctx, t) { salotto(ctx, t, 'BUON NATALE!', true); }

// --- STRADA: la via di casa alle due di notte dopo Capodanno. Vuota, serrande giù, un lampione che ronza, a terra
// coriandoli, stelle filanti, una bottiglia di spumante e i petardi bruciati; la croce verde della farmacia segna l'ora.
function strada(ctx, t) {
  const { w, h } = MONDO, P0 = PAVIMENTO;
  ctx.fillStyle = grad(ctx, 0, P0, [[0, '#04061a'], [0.6, '#11163a'], [1, '#1f2350']]); ctx.fillRect(0, 0, w, P0);
  for (let i = 0; i < 40; i++) { const x = (i * 151) % w, y = (i * 97) % 520, a = 0.3 + 0.3 * Math.sin(t * 1.7 + i);
    ctx.fillStyle = `rgba(255,255,240,${a})`; ctx.beginPath(); ctx.arc(x, y, 2 + (i % 2), 0, 7); ctx.fill(); }
  // ultimo fuoco d'artificio lontano, ogni tanto
  const u = (t * 0.35) % 1; if (u < 0.5) { ctx.save(); ctx.globalAlpha = 1 - u * 2; ctx.strokeStyle = '#ff8ad0'; ctx.lineWidth = 4;
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; ctx.beginPath(); ctx.moveTo(380 + Math.cos(a) * 30 * u * 4, 240 + Math.sin(a) * 30 * u * 4); ctx.lineTo(380 + Math.cos(a) * 60 * u * 4, 240 + Math.sin(a) * 60 * u * 4); ctx.stroke(); } ctx.restore(); }
  // palazzi in fila con quasi tutte le finestre spente (tutti a letto)
  const pal = [[-30, 360, 380, '#6e4a52'], [350, 300, 340, '#7a5a48'], [690, 400, 360, '#5e4a5e'], [1050, 330, 380, '#6a5040']];
  pal.forEach(([x, y, ww, c], k) => {
    riempi(ctx, r(x, y, ww, P0 - y + 10), c, { ombra: 10, luce: 5, linea: 6 });
    riempi(ctx, r(x - 12, y - 24, ww + 24, 30, 6), '#3a2a34', { ombra: 4, luce: 3, linea: 5 });
    for (let yy = y + 70; yy < P0 - 420; yy += 150) for (let xx = x + 40; xx < x + ww - 60; xx += 96) {
      const acc = ((xx * 13 + yy * 7 + k) % 9) === 0;
      riempi(ctx, r(xx, yy, 56, 90, 6), acc ? '#ffcf7a' : '#2a2540', { ombra: 4, luce: 2, linea: 4 });
      if (!acc) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let j = 0; j < 4; j++) ctx.fillRect(xx + 4, yy + 8 + j * 20, 48, 8); }   // persiane
      else { ctx.fillStyle = 'rgba(255,200,110,0.12)'; ctx.beginPath(); ctx.arc(xx + 28, yy + 45, 70, 0, 7); ctx.fill(); }
    }
    // negozio al piano terra con la serranda abbassata
    const sx = x + 40, sw = ww - 80, sy = P0 - 360;
    riempi(ctx, r(sx, sy, sw, 360), '#8b93a0', { ombra: 8, luce: 5, linea: 6 });
    ctx.save(); ctx.strokeStyle = 'rgba(30,30,45,0.45)'; ctx.lineWidth = 3; for (let yy = sy + 16; yy < P0; yy += 18) { ctx.beginPath(); ctx.moveTo(sx, yy); ctx.lineTo(sx + sw, yy); ctx.stroke(); } ctx.restore();
    riempi(ctx, r(sx - 10, sy - 60, sw + 20, 56, 6), ['#2f5d4a', '#7a2440', '#2c3550', '#8a5a34'][k], { ombra: 5, luce: 4, linea: 5 });
    ctx.save(); ctx.fillStyle = '#f4ecdc'; ctx.font = FONT(36); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(['BAR SPORT', 'PIZZERIA', 'CHIUSO', 'TABACCHI'][k], sx + sw / 2, sy - 31, sw - 20); ctx.restore();
  });
  // insegna della farmacia: croce verde che lampeggia e l'ora
  const fx = 1110, fy = 860;
  ctx.save(); ctx.shadowColor = '#3cff7a'; ctx.shadowBlur = 40 + 10 * Math.sin(t * 6);
  const cr = new Path2D(); cr.rect(fx - 30, fy - 90, 60, 180); cr.rect(fx - 90, fy - 30, 180, 60);
  ctx.fillStyle = Math.sin(t * 6) > -0.6 ? '#3cff7a' : '#1f9c4a'; ctx.fill(cr); ctx.restore();
  riempi(ctx, r(fx - 110, fy + 110, 220, 90, 12), '#14161e', { ombra: 4, luce: 2, linea: 5 });
  ctx.save(); ctx.fillStyle = '#ff5a3c'; ctx.shadowColor = '#ff5a3c'; ctx.shadowBlur = 14; ctx.font = FONT(66); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(Math.floor(t * 2) % 2 ? '02:07' : '02 07', fx, fy + 158); ctx.restore();
  // cartello della via
  riempi(ctx, r(150, 820, 300, 90, 10), '#f4ecdc', { ombra: 5, luce: 3, linea: 6 });
  ctx.save(); ctx.strokeStyle = '#2a2a3a'; ctx.lineWidth = 5; ctx.strokeRect(162, 832, 276, 66); ctx.fillStyle = '#2a2a3a'; ctx.font = FONT(44); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('VIA ROMA', 300, 866); ctx.restore();
  // stelle filanti appese ai balconi
  ['#ff5a8a', '#ffd23f', '#5ad1ff'].forEach((c, i) => { ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(400 + i * 260, 620 + i * 30);
    for (let k = 1; k < 10; k++) ctx.lineTo(400 + i * 260 + Math.sin(k * 1.3 + t) * 22, 620 + i * 30 + k * 34); ctx.stroke(); ctx.restore(); });
  // marciapiede, cordolo e strada con la riga tratteggiata
  ctx.fillStyle = grad(ctx, P0, P0 + 220, [[0, '#5a5870'], [1, '#45435a']]); ctx.fillRect(0, P0, w, 220);
  ctx.strokeStyle = 'rgba(20,18,35,0.45)'; ctx.lineWidth = 4; for (let x = 0; x < w; x += 120) { ctx.beginPath(); ctx.moveTo(x, P0); ctx.lineTo(x - 30, P0 + 220); ctx.stroke(); }
  riempi(ctx, r(-20, P0 + 210, w + 40, 34, 4), '#8d8ba0', { ombra: 4, luce: 4, linea: 5 });
  ctx.fillStyle = grad(ctx, P0 + 240, h, [[0, '#26253a'], [1, '#15141f']]); ctx.fillRect(0, P0 + 244, w, h - P0 - 244);
  ctx.fillStyle = '#e9e3d0'; for (let x = 20; x < w; x += 220) ctx.fillRect(x, P0 + 390, 120, 18);
  // lampione con la luce calda che cade sul marciapiede (ronza: la luce trema un poco)
  const lx = 920, fl = 0.85 + 0.15 * Math.sin(t * 31) * Math.sin(t * 7);
  riempi(ctx, r(lx - 14, 520, 28, P0 + 120 - 520), '#2a2a36', { ombra: 4, luce: 3, linea: 5 });
  riempi(ctx, r(lx - 14, 500, 170, 24, 10), '#2a2a36', { ombra: 4, luce: 3, linea: 5 });
  const lam = new Path2D(); lam.moveTo(lx + 120, 520); lam.lineTo(lx + 190, 520); lam.lineTo(lx + 210, 570); lam.lineTo(lx + 100, 570); lam.closePath();
  riempi(ctx, lam, '#3a3a48', { ombra: 4, luce: 3, linea: 5 });
  ctx.save(); ctx.globalAlpha = fl; ctx.fillStyle = '#ffe9a8'; ctx.shadowColor = '#ffd27a'; ctx.shadowBlur = 50; ctx.beginPath(); ctx.ellipse(lx + 155, 574, 52, 12, 0, 0, 7); ctx.fill(); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.16 * fl; const gl = ctx.createLinearGradient(0, 574, 0, P0 + 200); gl.addColorStop(0, '#ffe2a0'); gl.addColorStop(1, 'rgba(255,226,160,0)');
  ctx.fillStyle = gl; ctx.beginPath(); ctx.moveTo(lx + 105, 574); ctx.lineTo(lx + 205, 574); ctx.lineTo(lx + 560, P0 + 200); ctx.lineTo(lx - 250, P0 + 200); ctx.closePath(); ctx.fill(); ctx.restore();
  // a terra: coriandoli, bottiglia di spumante vuota rovesciata, petardi bruciati, un tappo
  for (let i = 0; i < 120; i++) { const x = (i * 83) % w, y = P0 + 10 + ((i * 47) % 200); ctx.fillStyle = ['#ff5a8a', '#ffd23f', '#5ad1ff', '#9dff8a', '#ffffff'][i % 5];
    ctx.save(); ctx.translate(x, y); ctx.rotate(i); ctx.fillRect(-5, -3, 10, 6); ctx.restore(); }
  ctx.save(); ctx.translate(260, P0 + 120); ctx.rotate(-0.25);
  riempi(ctx, (() => { const p = new Path2D(); p.moveTo(-90, -26); p.lineTo(40, -26); p.quadraticCurveTo(70, -26, 90, -10); p.lineTo(140, -10); p.lineTo(140, 10); p.lineTo(90, 10); p.quadraticCurveTo(70, 26, 40, 26); p.lineTo(-90, 26); p.closePath(); return p; })(), '#1f4a2e', { ombra: 6, luce: 6, linea: 5 });
  riempi(ctx, r(-60, -22, 70, 44, 4), '#e9d79a', { ombra: 3, luce: 2, linea: 3 }); riempi(ctx, r(110, -12, 34, 24, 4), '#e9b949', { ombra: 2, luce: 2, linea: 3 });
  ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-80, -18, 100, 6); ctx.restore();
  for (const [x, y, a] of [[620, P0 + 60, 0.4], [700, P0 + 150, -0.8], [1240, P0 + 90, 1.2]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    riempi(ctx, r(-30, -10, 60, 20, 6), '#c8232c', { ombra: 3, luce: 2, linea: 3 }); ctx.fillStyle = '#1a1210'; ctx.fillRect(14, -10, 16, 20); ctx.restore(); }
  // luce fredda di notte
  ctx.fillStyle = 'rgba(40,60,160,0.12)'; ctx.fillRect(0, 0, w, h);
}

// --- CAMERETTA: le sette di sera, ti prepari. Specchio lungo, letto, poster, finestra col tramonto viola, la
// sveglia digitale e la scatola delle scarpe nuove aperta sul tappeto.
const camerettamattina = (ctx, t) => cameretta(ctx, t, true);   // stessa stanza alle sette di mattina
function cameretta(ctx, t, mattina = false) {
  const { w, h } = MONDO, P0 = PAVIMENTO;
  ctx.fillStyle = grad(ctx, 0, P0, [[0, '#3f6f86'], [1, '#2c5468']]); ctx.fillRect(0, 0, w, P0);
  // finestra col tramonto
  riempi(ctx, r(900, 260, 420, 520, 12), '#f4ecdc', { ombra: 8, luce: 4, linea: 7 });
  ctx.save(); ctx.clip(r(920, 280, 380, 480));
  ctx.fillStyle = grad(ctx, 280, 760, mattina ? [[0, '#6a7fc8'], [0.6, '#ffb0a0'], [1, '#ffe6a0']] : [[0, '#3a2a6e'], [0.6, '#c45a8a'], [1, '#ffb05a']]); ctx.fillRect(920, 280, 380, 480);
  ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.arc(1180, 720, 50, 0, 7); ctx.fill();
  ctx.fillStyle = '#2a1e40'; for (let i = 0; i < 6; i++) ctx.fillRect(920 + i * 66, 640 - (i % 3) * 50, 56, 200);
  ctx.restore();
  ctx.save(); ctx.strokeStyle = '#f4ecdc'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(1110, 280); ctx.lineTo(1110, 760); ctx.stroke(); ctx.restore();
  // poster e mensola con le scarpe da ginnastica vecchie
  ctx.save(); ctx.translate(300, 500); ctx.rotate(-0.04);
  riempi(ctx, r(-150, -200, 300, 400, 6), '#ffd23f', { ombra: 8, luce: 4, linea: 6 });
  ctx.fillStyle = '#1d2233'; ctx.font = FONT(64); ctx.textAlign = 'center'; ctx.fillText('2026', 0, -100); ctx.font = FONT(40); ctx.fillText('PARTY', 0, -40);
  ctx.fillStyle = '#c8232c'; ctx.beginPath(); ctx.arc(0, 80, 80, 0, 7); ctx.fill(); ctx.restore();
  riempi(ctx, r(560, 640, 300, 28, 6), '#8a5a34', { ombra: 5, luce: 4, linea: 5 });
  // specchio lungo appoggiato al muro (cornice dorata, riflesso chiaro a strisce)
  riempi(ctx, r(560, 760, 300, 880, 20), '#c9a54a', { ombra: 8, luce: 7, linea: 7 });
  ctx.save(); ctx.clip(r(584, 784, 252, 832, 12)); ctx.fillStyle = grad(ctx, 784, 1616, [[0, '#cfe3ee'], [1, '#9fbccc']]); ctx.fillRect(584, 784, 252, 832);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.moveTo(600, 1100); ctx.lineTo(720, 800); ctx.lineTo(770, 800); ctx.lineTo(650, 1100); ctx.fill();
  ctx.beginPath(); ctx.moveTo(680, 1400); ctx.lineTo(820, 1050); ctx.lineTo(840, 1080); ctx.lineTo(710, 1400); ctx.fill(); ctx.restore();
  // letto a sinistra con piumone e cuscino, i vestiti scartati buttati sopra
  riempi(ctx, r(-40, P0 - 380, 120, 380, 10), '#8a5a34', { ombra: 6, luce: 4, linea: 6 });
  riempi(ctx, r(-40, P0 - 240, 520, 240, 24), '#f4ecdc', { ombra: 8, luce: 4, linea: 6 });
  const piu = new Path2D(); piu.moveTo(-40, P0 - 250); piu.quadraticCurveTo(200, P0 - 300, 480, P0 - 240); piu.lineTo(500, P0 - 60); piu.quadraticCurveTo(220, P0 - 30, -40, P0 - 60); piu.closePath();
  riempi(ctx, piu, '#c45a3a', { ombra: 12, luce: 8, linea: 6 });
  riempi(ctx, (() => { const p = new Path2D(); p.ellipse(60, P0 - 270, 90, 40, -0.1, 0, 7); return p; })(), '#ffffff', { ombra: 6, luce: 3, linea: 5 });
  riempi(ctx, (() => { const p = new Path2D(); p.moveTo(200, P0 - 270); p.quadraticCurveTo(260, P0 - 310, 330, P0 - 260); p.lineTo(310, P0 - 200); p.quadraticCurveTo(250, P0 - 230, 190, P0 - 210); p.closePath(); return p; })(), '#2f5d4a', { ombra: 6, luce: 5, linea: 5 });
  // comodino con la sveglia digitale che segna le sette
  riempi(ctx, r(480, P0 - 200, 160, 200, 8), '#a06a3e', { ombra: 6, luce: 4, linea: 6 });
  riempi(ctx, r(495, P0 - 290, 130, 86, 14), '#1a1c26', { ombra: 4, luce: 3, linea: 5 });
  ctx.save(); ctx.fillStyle = '#4fd2ff'; ctx.shadowColor = '#4fd2ff'; ctx.shadowBlur = 12; ctx.font = FONT(50); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText((mattina ? '07' : '19') + (Math.floor(t * 2) % 2 ? ':' : ' ') + (mattina ? '10' : '00'), 560, P0 - 246); ctx.restore();
  // lampada da scrivania accesa: luce calda
  ctx.save(); const gl = ctx.createRadialGradient(1180, 1000, 30, 1180, 1100, 700); gl.addColorStop(0, 'rgba(255,200,120,0.22)'); gl.addColorStop(1, 'rgba(255,200,120,0)');
  ctx.fillStyle = gl; ctx.fillRect(0, 0, w, h); ctx.restore();
  // pavimento in parquet e tappeto tondo
  ctx.fillStyle = grad(ctx, P0, h, [[0, '#a87446'], [1, '#6a4428']]); ctx.fillRect(0, P0, w, h - P0);
  ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 4; for (let y = P0 + 50; y < h; y += 70) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  const tap = new Path2D(); tap.ellipse(760, P0 + 160, 480, 110, 0, 0, 7); riempi(ctx, tap, '#e9b949', { ombra: 10, luce: 6, linea: 6 });
  ctx.save(); ctx.strokeStyle = '#c8232c'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(760, P0 + 160, 400, 80, 0, 0, 7); ctx.stroke(); ctx.restore();
}

// scarpe nuove di scena (prodotto, vista di lato): {tipo:'scarpe', x, y (terra), s, nuove, scatola, col}
function scarpe(ctx, o, t) {
  const s = o.s || 1, col = o.col || '#24202b';
  ctx.save(); ctx.fillStyle = 'rgba(15,5,20,0.28)'; ctx.beginPath(); ctx.ellipse(o.x, o.y + 4 * s, 360 * s, 28 * s, 0, 0, 7); ctx.fill(); ctx.restore();
  if (o.scatola) {   // scatola aperta col coperchio dietro e la carta velina
    riempi(ctx, r(o.x - 300 * s, o.y - 200 * s, 600 * s, 60 * s, 8 * s), '#e9e3d0', { ombra: 6, luce: 4, linea: 6 });
    ctx.save(); ctx.fillStyle = '#1d2233'; ctx.font = FONT(36 * s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.marca || 'NUMERO ' + (o.numero || 42), o.x, o.y - 170 * s); ctx.restore();
    riempi(ctx, r(o.x - 320 * s, o.y - 140 * s, 640 * s, 140 * s, 10 * s), '#2a2e3a', { ombra: 8, luce: 5, linea: 6 });
    const v = new Path2D(); v.moveTo(o.x - 310 * s, o.y - 130 * s); v.quadraticCurveTo(o.x - 200 * s, o.y - 210 * s, o.x - 60 * s, o.y - 150 * s); v.quadraticCurveTo(o.x + 100 * s, o.y - 220 * s, o.x + 310 * s, o.y - 130 * s); v.closePath();
    riempi(ctx, v, '#f7f3ea', { ombra: 5, luce: 3, linea: 4 });
  }
  if (o.vuota) return;
  const y0 = o.scatola ? o.y - 120 * s : o.y;
  scarpaLato(ctx, o.x - 330 * s, y0, 1.05 * s, { col, nuove: o.nuove, t });
  scarpaLato(ctx, o.x - 20 * s, y0 + 10 * s, 1.05 * s, { col, nuove: o.nuove, t: t + 0.4 });
}

// il piede dentro la scarpa, ai raggi X (vista di lato): alle sette entra giusto; sulla parola si GONFIA, preme sui
// bordi, diventa rosso e sul tallone spunta la vescica. {tipo:'piede', x, y (terra), s, testo (targhetta), gonfio | azione gonfia}
function piede(ctx, o, t) {
  const s = o.s || 1, k = o.gonfio ? 1 : o.gonfiaAl != null ? Math.min(1, Math.max(0, (t - o.gonfiaAl) / 1.2)) : 0;
  const e = 1 - Math.pow(1 - k, 3), x = o.x - 225 * s, y = o.y - 40 * s;
  ctx.save(); ctx.fillStyle = 'rgba(15,5,20,0.28)'; ctx.beginPath(); ctx.ellipse(o.x, o.y + 6 * s, 380 * s, 26 * s, 0, 0, 7); ctx.fill(); ctx.restore();
  // fondo: riquadro chiaro della lastra
  riempi(ctx, r(o.x - 330 * s, o.y - 620 * s, 660 * s, 640 * s, 30 * s), '#1d2a44', { ombra: 6, luce: 4, linea: 7 });
  ctx.save(); ctx.strokeStyle = 'rgba(120,180,255,0.15)'; ctx.lineWidth = 2; for (let gx = o.x - 310 * s; gx < o.x + 320 * s; gx += 40 * s) { ctx.beginPath(); ctx.moveTo(gx, o.y - 600 * s); ctx.lineTo(gx, o.y); ctx.stroke(); } ctx.restore();
  // il piede: caviglia, collo, dita. Gonfiandosi cresce in altezza e in larghezza oltre il bordo della scarpa
  const g = 1 + 0.09 * e, pel = o.pelle || PELLI[1];
  const pf = new Path2D(), S = 1.5 * s;
  const P = (px, py) => [x + (px * (1 + 0.05 * e)) * S, y + (py * g) * S];
  pf.moveTo(...P(40, -330)); pf.lineTo(...P(130, -330));
  pf.bezierCurveTo(...P(134, -230), ...P(150, -160), ...P(200, -120));
  pf.bezierCurveTo(...P(250, -96), ...P(296, -70), ...P(298, -42));
  pf.quadraticCurveTo(...P(300, -26), ...P(270, -26));
  pf.lineTo(...P(30, -26)); pf.bezierCurveTo(...P(0, -28), ...P(-4, -90), ...P(18, -130));
  pf.bezierCurveTo(...P(36, -170), ...P(40, -240), ...P(40, -330)); pf.closePath();
  const rosso = (a, b) => { const c1 = [parseInt(a.slice(1, 3), 16), parseInt(a.slice(3, 5), 16), parseInt(a.slice(5, 7), 16)], c2 = [224, 90, 80];
    return '#' + c1.map((v, i) => Math.round(v + (c2[i] - v) * b).toString(16).padStart(2, '0')).join(''); };
  riempi(ctx, pf, rosso(pel, 0.45 * e), { ombra: 9, luce: 6, linea: 6 });
  // dita (unghie) e osso della caviglia
  ctx.save(); ctx.clip(pf); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(...P(282, -50), 14 * S, 8 * S, 0.5, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.beginPath(); ctx.arc(...P(80, -190), 22 * S, 0, 7); ctx.fill(); ctx.restore();
  // la scarpa sopra, trasparente: il bordo tratteggiato resta della sua misura
  scarpaLato(ctx, x, y, S, { col: o.col || '#24202b', trasp: true });
  // punti dove preme: tallone, dorso, punta (rossi che pulsano) + la vescica sul tallone
  if (e > 0.05) {
    for (const [px, py] of [[10, -90], [190, -112], [292, -46]]) { const [cx, cy] = P(px, py), a = e * (0.45 + 0.3 * Math.sin(t * 6 + px));
      const gr = ctx.createRadialGradient(cx, cy, 2, cx, cy, 70 * S); gr.addColorStop(0, `rgba(255,40,40,${a})`); gr.addColorStop(1, 'rgba(255,40,40,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, 70 * S, 0, 7); ctx.fill(); }
    const [vx, vy] = P(14, -86), vr = 26 * S * Math.min(1, e * 1.4);
    const v = new Path2D(); v.ellipse(vx, vy, vr * 0.8, vr, 0.2, 0, 7);
    ctx.save(); ctx.fillStyle = 'rgba(255,236,220,0.9)'; ctx.fill(v); ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 4 * s; ctx.stroke(v);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(vx - vr * 0.3, vy - vr * 0.4, vr * 0.25, 0, 7); ctx.fill(); ctx.restore();
    fitte(ctx, ...P(150, -150), e, t, 1.2 * s);
  }
  if (o.testo) {   // targhetta dell'ora
    const tw = 300 * s, th = 92 * s, ty = o.y - 680 * s;
    riempi(ctx, r(o.x - tw / 2, ty - th / 2, tw, th, 18 * s), e > 0.5 ? '#c8232c' : '#2f5d4a', { ombra: 6, luce: 5, linea: 6 });
    ctx.save(); ctx.fillStyle = '#fff6e0'; ctx.font = FONT(58 * s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.testo, o.x, ty + 3 * s); ctx.restore();
  }
}


// --- BAR: il cocktail bar del primo appuntamento, sera. Muro verde bottiglia, mensole di bottiglie illuminate da
// dietro, insegna al neon rosa che sfarfalla, lampade a sospensione calde, lavagnetta del menu, mattoni a vista,
// pavimento a scacchi. Davanti, con sc.bancone {x, w}: il bancone di legno (chi sta dietro si vede dalla vita in su);
// con sc.tavolino {x}: il tavolino alto con due spritz.
function bar(ctx, t) {
  const { w, h } = MONDO, P0 = PAVIMENTO;
  ctx.fillStyle = grad(ctx, 0, P0, [[0, '#0f2a26'], [1, '#1c3d36']]); ctx.fillRect(0, 0, w, P0);
  // mattoni a vista sulla destra
  ctx.save(); ctx.beginPath(); ctx.rect(980, 0, 420, P0); ctx.clip();
  for (let yy = 0, r0 = 0; yy < P0; yy += 46, r0++) for (let xx = 980 - (r0 % 2) * 50; xx < w; xx += 100)
    riempi(ctx, r(xx + 3, yy + 3, 94, 40, 6), ['#8a4a36', '#7a4030', '#93533c'][(xx + yy) % 3 === 0 ? 0 : (xx * 7 + yy) % 3], { ombra: 4, luce: 3, linea: 0 });
  ctx.restore();
  // mensole con le bottiglie, illuminate da dietro (striscia di luce ambra)
  for (const [yy, k] of [[520, 0], [760, 1], [1000, 2]]) {
    ctx.save(); const gl = ctx.createLinearGradient(0, yy - 200, 0, yy); gl.addColorStop(0, 'rgba(255,180,90,0)'); gl.addColorStop(1, 'rgba(255,180,90,0.45)');
    ctx.fillStyle = gl; ctx.fillRect(80, yy - 200, 860, 200); ctx.restore();
    for (let i = 0; i < 11; i++) {
      const bx = 120 + i * 76 + (k % 2) * 30, alt = 130 + ((i * 37 + k * 11) % 5) * 14, larg = 26 + ((i + k) % 3) * 6;
      const col = ['#2f7a4a', '#c8862c', '#7a1f2b', '#d9e6ec', '#3a2a5a', '#e9b949', '#1f4a6e'][(i * 3 + k) % 7];
      const b = new Path2D(); b.moveTo(bx - larg, yy); b.lineTo(bx - larg, yy - alt * 0.62); b.quadraticCurveTo(bx - larg, yy - alt * 0.78, bx - 10, yy - alt * 0.84);
      b.lineTo(bx - 10, yy - alt); b.lineTo(bx + 10, yy - alt); b.lineTo(bx + 10, yy - alt * 0.84); b.quadraticCurveTo(bx + larg, yy - alt * 0.78, bx + larg, yy - alt * 0.62); b.lineTo(bx + larg, yy); b.closePath();
      ctx.save(); ctx.globalAlpha = 0.92; riempi(ctx, b, col, { ombra: 6, luce: 6, linea: 4 }); ctx.restore();
      riempi(ctx, r(bx - larg + 6, yy - alt * 0.5, larg * 2 - 12, alt * 0.22, 3), '#f4ecdc', { ombra: 2, luce: 0, linea: 2 });
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(bx - larg + 6, yy - alt * 0.6, 5, alt * 0.5);
    }
    riempi(ctx, r(70, yy, 880, 26, 6), '#6b4226', { ombra: 5, luce: 5, linea: 5 });
  }
  // insegna al neon in corsivo, rosa, che sfarfalla ogni tanto
  const on = (Math.sin(t * 23) > -0.92 || Math.sin(t * 3.1) < 0.6) ? 1 : 0.35;
  ctx.save(); ctx.globalAlpha = on; ctx.shadowColor = '#ff4fa0'; ctx.shadowBlur = 40; ctx.strokeStyle = '#ffd1e8'; ctx.lineWidth = 9;
  ctx.font = 'italic 900 150px "DejaVu Serif", Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.strokeText('Spritz', 520, 200); ctx.shadowBlur = 20; ctx.strokeStyle = '#ff6fb4'; ctx.lineWidth = 4; ctx.strokeText('Spritz', 520, 200);
  ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.18 * on; const gn = ctx.createRadialGradient(520, 200, 20, 520, 200, 520); gn.addColorStop(0, '#ff4fa0'); gn.addColorStop(1, 'rgba(255,79,160,0)');
  ctx.fillStyle = gn; ctx.fillRect(0, 0, 1100, 800); ctx.restore();
  // lavagnetta del menu sui mattoni
  ctx.save(); ctx.translate(1190, 560); ctx.rotate(0.03);
  riempi(ctx, r(-150, -190, 300, 380, 10), '#7a4b2a', { ombra: 6, luce: 5, linea: 6 });
  riempi(ctx, r(-128, -168, 256, 336, 6), '#1e2a24', { ombra: 4, luce: 0, linea: 4 });
  ctx.fillStyle = '#f4ecdc'; ctx.font = FONT(40); ctx.textAlign = 'center'; ctx.fillText('MENU', 0, -112);
  ctx.font = FONT(30, 700); ctx.textAlign = 'left';
  [['Spritz', '6'], ['Negroni', '8'], ['Birra', '5'], ['Patatine', '3']].forEach(([a, b], i) => { ctx.fillText(a, -108, -50 + i * 56); ctx.textAlign = 'right'; ctx.fillText(b + '€', 108, -50 + i * 56); ctx.textAlign = 'left'; });
  ctx.restore();
  // lampade a sospensione: cavo, cupola dorata, alone caldo
  for (const lx of [300, 700, 1100]) {
    ctx.strokeStyle = '#0a1412'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, 300); ctx.stroke();
    const cup = new Path2D(); cup.moveTo(lx - 22, 300); cup.lineTo(lx + 22, 300); cup.quadraticCurveTo(lx + 80, 320, lx + 90, 370); cup.lineTo(lx - 90, 370); cup.quadraticCurveTo(lx - 80, 320, lx - 22, 300); cup.closePath();
    riempi(ctx, cup, '#c9a54a', { ombra: 6, luce: 6, linea: 5 });
    ctx.save(); ctx.fillStyle = '#fff2c4'; ctx.shadowColor = '#ffcf7a'; ctx.shadowBlur = 40; ctx.beginPath(); ctx.ellipse(lx, 372, 60, 14, 0, 0, 7); ctx.fill(); ctx.restore();
    fascio(ctx, lx, 372, 560, 1100, 'rgba(255,214,150,A)', 0.13 + 0.02 * Math.sin(t * 2 + lx));
  }
  // pavimento a scacchi in prospettiva leggera
  ctx.fillStyle = '#2a1e1a'; ctx.fillRect(0, P0, w, h - P0);
  for (let row = 0; row < 8; row++) for (let col = -2; col < 16; col++) {
    if ((row + col) % 2) continue;
    const y0 = P0 + row * 70, y1 = y0 + 70, sx0 = 1 + row * 0.08, sx1 = 1 + (row + 1) * 0.08;
    const X = (c, k) => w / 2 + (c * 100 - w / 2) * k;
    ctx.fillStyle = '#e9dcc4'; ctx.beginPath(); ctx.moveTo(X(col, sx0), y0); ctx.lineTo(X(col + 1, sx0), y0); ctx.lineTo(X(col + 1, sx1), y1); ctx.lineTo(X(col, sx1), y1); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(20,10,5,0.35)'; ctx.fillRect(0, P0, w, h - P0);
  // battiscopa
  riempi(ctx, r(-20, P0 - 40, w + 40, 44, 4), '#0b1a17', { ombra: 3, luce: 3, linea: 5 });
  // luce calda generale
  ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = '#ffb060'; ctx.fillRect(0, 0, w, h); ctx.restore();
}
function banconeBar(ctx, x, w = 900, t = 0) {
  const y = PAVIMENTO - 440;
  riempi(ctx, r(x - w / 2, y + 40, w, PAVIMENTO - y - 40 + 6, 8), '#5a3320', { ombra: 12, luce: 8, linea: 7 });
  for (let i = 0; i < Math.floor(w / 110); i++) riempi(ctx, r(x - w / 2 + 30 + i * 110, y + 90, 80, PAVIMENTO - y - 140, 10), '#6b4226', { ombra: 6, luce: 6, linea: 4 });
  riempi(ctx, r(x - w / 2 - 30, y, w + 60, 50, 12), '#2a1612', { ombra: 6, luce: 8, linea: 6 });
  ctx.save(); ctx.strokeStyle = 'rgba(255,220,170,0.35)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - w / 2 - 10, y + 10); ctx.lineTo(x + w / 2 + 10, y + 10); ctx.stroke(); ctx.restore();
  riempi(ctx, r(x - w / 2, PAVIMENTO - 60, w, 30, 6), '#c9a54a', { ombra: 4, luce: 4, linea: 5 });   // poggiapiedi d'ottone
  // sul bancone: due spritz e una ciotola di patatine
  spritz(ctx, x + w * 0.22, y, 1, t); spritz(ctx, x + w * 0.3, y, 1, t + 1);
  const c = new Path2D(); c.ellipse(x - w * 0.25, y - 18, 70, 24, 0, 0, Math.PI); riempi(ctx, c, '#f4ecdc', { ombra: 4, luce: 3, linea: 4 });
  for (let i = 0; i < 6; i++) { ctx.fillStyle = '#e9b949'; ctx.beginPath(); ctx.ellipse(x - w * 0.25 - 40 + i * 16, y - 22 - (i % 2) * 8, 14, 8, i, 0, 7); ctx.fill(); }
}
function spritz(ctx, x, y, s = 1, t = 0) {   // calice a balloon arancione con la fetta d'arancia e la cannuccia
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = 'rgba(230,240,245,0.9)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -60); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -2, 28, 6, 0, 0, 7); ctx.stroke();
  const coppa = new Path2D(); coppa.moveTo(-40, -150); coppa.bezierCurveTo(-48, -90, -30, -60, 0, -60); coppa.bezierCurveTo(30, -60, 48, -90, 40, -150); coppa.closePath();
  const liq = new Path2D(); liq.moveTo(-44, -120); liq.bezierCurveTo(-44, -84, -28, -62, 0, -62); liq.bezierCurveTo(28, -62, 44, -84, 44, -120); liq.closePath();
  ctx.fillStyle = '#ff7a1f'; ctx.fill(liq);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill(coppa); ctx.strokeStyle = 'rgba(230,240,245,0.95)'; ctx.lineWidth = 4; ctx.stroke(coppa);
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(-30, -140, 6, 50);
  for (let i = 0; i < 3; i++) { const u = (t * 0.8 + i / 3) % 1; ctx.fillStyle = 'rgba(255,240,200,0.8)'; ctx.beginPath(); ctx.arc(-10 + i * 10, -70 - u * 48, 3, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#ffb02e'; ctx.beginPath(); ctx.arc(30, -146, 22, Math.PI * 0.9, Math.PI * 1.9); ctx.fill(); ctx.strokeStyle = '#d96a10'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = '#2f7a4a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-8, -90); ctx.lineTo(-30, -190); ctx.stroke();
  ctx.restore();
}
function sgabello(ctx, x) {   // sgabello alto da bar: seduta tonda imbottita, gambe di metallo, poggiapiedi
  const y = PAVIMENTO - 470;
  for (const l of [-1, 1]) { ctx.save(); ctx.strokeStyle = '#1a1412'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + l * 50, y + 30); ctx.lineTo(x + l * 90, PAVIMENTO - 6); ctx.stroke(); ctx.restore(); }
  riempi(ctx, r(x - 86, PAVIMENTO - 190, 172, 16, 6), '#c9a54a', { ombra: 3, luce: 3, linea: 4 });
  const sed = new Path2D(); sed.ellipse(x, y + 10, 110, 30, 0, 0, 7); riempi(ctx, sed, '#5a1a22', { ombra: 6, luce: 6, linea: 6 });
  riempi(ctx, r(x - 110, y + 10, 220, 34, 12), '#3a1016', { ombra: 4, luce: 2, linea: 5 });
  const sed2 = new Path2D(); sed2.ellipse(x, y + 8, 106, 26, 0, 0, 7); riempi(ctx, sed2, '#7a2430', { ombra: 5, luce: 7, linea: 5 });
}
function tavolinoAlto(ctx, x, t = 0) {
  const y = PAVIMENTO - 560;
  riempi(ctx, r(x - 16, y + 20, 32, PAVIMENTO - y - 30, 6), '#1a1412', { ombra: 4, luce: 3, linea: 5 });
  const base = new Path2D(); base.ellipse(x, PAVIMENTO - 8, 110, 20, 0, 0, 7); riempi(ctx, base, '#1a1412', { ombra: 4, luce: 3, linea: 5 });
  const top = new Path2D(); top.ellipse(x, y + 14, 190, 34, 0, 0, 7); riempi(ctx, top, '#7a4b2a', { ombra: 6, luce: 7, linea: 6 });
  spritz(ctx, x - 70, y + 14, 0.9, t); spritz(ctx, x + 70, y + 14, 0.9, t + 0.5);
  ctx.save(); ctx.fillStyle = '#fff2c4'; ctx.shadowColor = '#ffcf7a'; ctx.shadowBlur = 20; ctx.beginPath(); ctx.roundRect(x - 12, y - 30, 24, 40, 6); ctx.fill(); ctx.restore();   // candela
}

// --- SUPERMERCATO la sera della Vigilia: scaffali pieni, neon freddi, festoni e palline, cartello OGGI SI CHIUDE,
// numero della cassa acceso. Davanti: sc.cassa {x, w} nastro con la spesa; sc.panettoni {x} pila di scatole.
const COL_SPESA = ['#c8232c', '#e9b949', '#2f7a4a', '#2b62c9', '#e8772e', '#7a2440', '#f4ecdc', '#3f9ab0'];
function supermercato(ctx, t, feste = true) {
  const { w, h } = MONDO, P0 = PAVIMENTO;
  ctx.fillStyle = grad(ctx, 0, P0, [[0, '#d5e6e4'], [1, '#b4cfcd']]); ctx.fillRect(0, 0, w, P0);
  // soffitto coi neon
  ctx.fillStyle = '#8fb0ae'; ctx.fillRect(0, 0, w, 120);
  for (const x of [120, 560, 1000]) {
    ctx.save(); ctx.shadowColor = '#ffffff'; ctx.shadowBlur = 40; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(x, 70, 300, 24, 12); ctx.fill(); ctx.restore();
    fascio(ctx, x + 150, 94, 620, 1300, 'rgba(255,255,255,A)', 0.2);
  }
  // scaffali: due corsie con un corridoio che si perde in mezzo
  for (const [x0, L, seme] of [[-30, 610, 0], [820, 610, 5]]) {
    riempi(ctx, r(x0, 560, L, P0 - 560, 10), '#5e7f86', { ombra: 10, luce: 5, linea: 7 });
    for (let k = 0; k < 5; k++) {
      const y = 750 + k * 205;
      ctx.fillStyle = '#3c5960'; ctx.fillRect(x0 + 18, y - 178, L - 36, 178);
      let x = x0 + 30, i = 0;
      while (x < x0 + L - 70) {
        const n = (i * 7 + k * 5 + seme) % 8, lw = 48 + ((i * 5 + k + seme) % 3) * 14, lh = 96 + ((i * 3 + k * 2 + seme) % 4) * 16, c = COL_SPESA[n], m = (i + k + seme) % 3;
        const p = new Path2D();
        if (m === 0) p.roundRect(x, y - lh, lw, lh, 6);
        else if (m === 1) p.roundRect(x, y - lh * 0.72, lw, lh * 0.72, 16);
        else { p.moveTo(x, y); p.lineTo(x, y - lh * 0.6); p.quadraticCurveTo(x + 4, y - lh * 0.8, x + lw * 0.35, y - lh * 0.86); p.lineTo(x + lw * 0.35, y - lh - 8); p.lineTo(x + lw * 0.65, y - lh - 8); p.lineTo(x + lw * 0.65, y - lh * 0.86); p.quadraticCurveTo(x + lw - 4, y - lh * 0.8, x + lw, y - lh * 0.6); p.lineTo(x + lw, y); p.closePath(); }
        riempi(ctx, p, c, { ombra: 6, luce: 5, linea: 3.5 });
        ctx.fillStyle = n === 6 ? '#c8232c' : 'rgba(255,248,232,0.9)'; ctx.beginPath(); ctx.roundRect(x + 7, y - lh * 0.48, lw - 14, lh * 0.24, 4); ctx.fill();
        x += lw + 9; i++;
      }
      riempi(ctx, r(x0, y, L, 24, 4), '#e8f0ee', { ombra: 4, luce: 3, linea: 4.5 });
      for (let j = 0; j < 5; j++) { ctx.fillStyle = j % 2 ? '#ffd23f' : '#ffffff'; ctx.fillRect(x0 + 50 + j * 115, y + 4, 46, 16); ctx.fillStyle = '#c8232c'; ctx.fillRect(x0 + 57 + j * 115, y + 9, 30, 6); }
    }
  }
  ctx.fillStyle = 'rgba(205,226,224,0.26)'; ctx.fillRect(0, 560, w, P0 - 560);   // velo d'aria: gli scaffali restano dietro ai personaggi
  // corridoio in fondo: frigo illuminato
  riempi(ctx, r(580, 700, 240, P0 - 700, 6), '#dff3f7', { ombra: 8, luce: 0, linea: 6 });
  for (let k = 0; k < 6; k++) { ctx.fillStyle = '#9cc4cd'; ctx.fillRect(596, 850 + k * 135, 208, 9); for (let i = 0; i < 5; i++) { ctx.fillStyle = ['#ffffff', '#cfe0f2', '#f6d58a'][(i + k) % 3]; ctx.beginPath(); ctx.roundRect(604 + i * 40, 850 + k * 135 - 66, 32, 66, 6); ctx.fill(); } }
  ctx.fillStyle = '#5e8f9a'; ctx.fillRect(697, 706, 6, P0 - 712);
  // cartello appeso
  ctx.save(); ctx.translate(700, 120); ctx.rotate(Math.sin(t * 1.1) * 0.012);
  ctx.strokeStyle = '#4a6a68'; ctx.lineWidth = 6; for (const x of [-240, 240]) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 130); ctx.stroke(); }
  riempi(ctx, r(-330, 120, 660, 220, 22), '#c8232c', { ombra: 10, luce: 7, linea: 7 });
  ctx.fillStyle = '#fff6e4'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = FONT(76); ctx.fillText(feste ? 'VIGILIA' : 'LATTE', 0, 188); ctx.font = FONT(46); ctx.fillStyle = '#ffd23f'; ctx.fillText(feste ? 'OGGI SI CHIUDE PRESTO' : 'FRESCO OGNI MATTINA', 0, 272); ctx.restore();
  // festone verde con luci e palline
  ctx.save(); ctx.lineCap = 'round';
  for (let s0 = 0; s0 < (feste ? 4 : 0); s0++) {
    const a = s0 * 350, f = (k) => [a + 350 * k, 430 + Math.sin(k * Math.PI) * 90];
    for (let i = 0; i <= 44; i++) { const [x, y] = f(i / 44); ctx.strokeStyle = i % 2 ? '#2f7a4a' : '#1f5a38'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x - 12, y - 16 + (i % 3) * 4); ctx.lineTo(x + 10, y + 17); ctx.stroke(); }
    for (let i = 1; i < 6; i++) { const [x, y] = f(i / 6), on = Math.sin(t * 5 + i * 2 + s0) > -0.2; const p = new Path2D(); p.arc(x, y + 24, i % 2 ? 19 : 11, 0, 7);
      if (i % 2) riempi(ctx, p, ['#c8232c', '#e9b949', '#c8232c'][(i >> 1) % 3], { ombra: 5, luce: 5, linea: 4 });
      else { ctx.save(); ctx.fillStyle = on ? '#fff3b0' : '#b99a4a'; if (on) { ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 24; } ctx.fill(p); ctx.restore(); } }
  }
  ctx.restore();
  // pavimento lucido a piastrelle coi riflessi dei neon
  ctx.fillStyle = grad(ctx, P0, h, [[0, '#e6e0d2'], [1, '#b9b3a4']]); ctx.fillRect(0, P0, w, h - P0);
  ctx.strokeStyle = 'rgba(80,80,80,0.25)'; ctx.lineWidth = 4;
  for (let i = -4; i <= 18; i++) { ctx.beginPath(); ctx.moveTo(i * 100, P0); ctx.lineTo(700 + (i * 100 - 700) * 1.7, h); ctx.stroke(); }
  for (const y of [P0 + 60, P0 + 150, P0 + 280, P0 + 440]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,0.3)'; for (const x of [270, 710, 1150]) { ctx.beginPath(); ctx.ellipse(x, P0 + 210, 130, 34, 0, 0, 7); ctx.fill(); }
}
function cassaSuper(ctx, x, w = 760, t = 0) {   // nastro della cassa con la spesa e il numero acceso
  const y = PAVIMENTO - 330;
  riempi(ctx, r(x + w / 2 - 74, y - 560, 20, 570, 6), '#5e7f86', { ombra: 4, luce: 3, linea: 5 });
  ctx.save(); ctx.shadowColor = '#7dff9a'; ctx.shadowBlur = 26; riempi(ctx, r(x + w / 2 - 134, y - 690, 140, 140, 20), '#2f9a55', { ombra: 7, luce: 6, linea: 6 }); ctx.restore();
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = FONT(28); ctx.fillText('CASSA', x + w / 2 - 64, y - 656); ctx.font = FONT(80); ctx.fillText('2', x + w / 2 - 64, y - 596);
  // spesa: panettone, bottiglia, arance, pandoro
  scatolaPanettone(ctx, x - w * 0.3, y + 6, 0.8, '#7a2440');
  const b = new Path2D(); b.moveTo(x - 60, y + 6); b.lineTo(x - 60, y - 90); b.quadraticCurveTo(x - 58, y - 124, x - 40, y - 134); b.lineTo(x - 40, y - 186); b.lineTo(x - 16, y - 186); b.lineTo(x - 16, y - 134); b.quadraticCurveTo(x + 2, y - 124, x + 4, y - 90); b.lineTo(x + 4, y + 6); b.closePath();
  riempi(ctx, b, '#1f5a38', { ombra: 6, luce: 6, linea: 5 }); riempi(ctx, r(x - 56, y - 82, 56, 48, 4), '#f4ecdc', { ombra: 3, luce: 0, linea: 3 }); riempi(ctx, r(x - 42, y - 194, 28, 40, 6), '#e9b949', { ombra: 3, luce: 3, linea: 4 });
  for (const [dx, dy] of [[60, -22], [112, -22], [86, -62]]) { const a = new Path2D(); a.arc(x + dx, y + dy, 28, 0, 7); riempi(ctx, a, '#f08a24', { ombra: 6, luce: 6, linea: 4.5 }); }
  riempi(ctx, r(x - w / 2, y, w, 44, 10), '#2a2f36', { ombra: 5, luce: 4, linea: 6 });
  ctx.save(); ctx.clip(r(x - w / 2 + 6, y + 6, w - 12, 14)); ctx.strokeStyle = '#59636e'; ctx.lineWidth = 5; for (let i = -1; i < w / 50 + 1; i++) { const q = x - w / 2 + i * 50 + (t * 30) % 50; ctx.beginPath(); ctx.moveTo(q, y); ctx.lineTo(q + 12, y + 24); ctx.stroke(); } ctx.restore();
  riempi(ctx, r(x - w / 2 + 14, y + 44, w - 28, 286, 6), '#e8f0ee', { ombra: 12, luce: 6, linea: 7 });
  riempi(ctx, r(x - w / 2 + 14, y + 120, w - 28, 60, 0), '#c8232c', { ombra: 6, luce: 4, linea: 5 });
}
function scatolaPanettone(ctx, x, y, s, col) {   // scatola a trapezio col nastro in cima e il panettone stampato
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const p = new Path2D(); p.moveTo(-84, 0); p.lineTo(-96, -150); p.lineTo(-52, -196); p.lineTo(52, -196); p.lineTo(96, -150); p.lineTo(84, 0); p.closePath();
  riempi(ctx, p, col, { ombra: 10, luce: 8, linea: 6 });
  ctx.save(); ctx.strokeStyle = '#e9b949'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-95, -148); ctx.lineTo(95, -148); ctx.stroke();
  ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(-20, -210, 22, 12, 0.5, 0, 7); ctx.ellipse(20, -210, 22, 12, -0.5, 0, 7); ctx.stroke(); ctx.restore();
  const o = new Path2D(); o.ellipse(0, -76, 60, 54, 0, 0, 7); riempi(ctx, o, '#fff0d0', { ombra: 4, luce: 0, linea: 4 });
  riempi(ctx, r(-32, -76, 64, 36, 5), '#c98a3e', { ombra: 4, luce: 3, linea: 3.5 });
  const c = new Path2D(); c.moveTo(-40, -74); c.bezierCurveTo(-46, -120, 46, -120, 40, -74); c.closePath(); riempi(ctx, c, '#8a4a22', { ombra: 4, luce: 4, linea: 3.5 });
  ctx.fillStyle = '#ffd98a'; for (const [a, b] of [[-18, -88], [4, -98], [20, -84]]) { ctx.beginPath(); ctx.arc(a, b, 4, 0, 7); ctx.fill(); }
  ctx.restore();
}
function panettoni(ctx, x) {   // pila a piramide, alta fino al petto: ci si nasconde dietro
  const C = ['#7a2440', '#2b4f8a', '#c8232c', '#2f7a4a'];
  [[4, 0], [3, 1], [2, 2]].forEach(([n, k]) => { for (let i = 0; i < n; i++) scatolaPanettone(ctx, x + (i - (n - 1) / 2) * 182, PAVIMENTO + 20 - k * 196, 0.96, C[(i + k) % 4]); });
}

// --- CENA DAI SUOI (2026-12-23) -------------------------------------------------------------------------
// pianerottolo: muro verde, targhetta, zerbino, corona di Natale; la porta (al centro x 900) si apre nei primi 0,6 s
// e dietro si vede l'ingresso caldo di casa. Chi apre sta a x 900, chi suona a x ~420.
const PX = 900, PW = 470, PH = 1010;
function pianerottolo(ctx, t) {
  const { w, h } = MONDO, P0 = PAVIMENTO;
  ctx.fillStyle = grad(ctx, 0, P0, [[0, '#2f5a5a'], [1, '#4f8580']]); ctx.fillRect(0, 0, w, P0);
  riempi(ctx, r(-20, P0 - 420, w + 40, 420), '#e6d6b8', { ombra: 6, luce: 4, linea: 5 });
  riempi(ctx, r(-20, P0 - 440, w + 40, 26, 6), '#b98f56', { ombra: 4, luce: 4, linea: 5 });
  // ingresso di casa dietro la porta: carta da parati calda, quadro, lampada
  ctx.save(); ctx.clip(r(PX - PW / 2, P0 - PH, PW, PH));
  ctx.fillStyle = grad(ctx, P0 - PH, P0, [[0, '#ffd58a'], [1, '#e8965a']]); ctx.fillRect(PX - PW / 2, P0 - PH, PW, PH);
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; for (let i = 0; i < 6; i++) ctx.fillRect(PX - PW / 2 + 20 + i * 82, P0 - PH, 30, PH);
  riempi(ctx, r(PX + 90, P0 - 900, 120, 150, 6), '#7a4b2a', { ombra: 4, luce: 4, linea: 5 }); riempi(ctx, r(PX + 104, P0 - 886, 92, 122, 4), '#9fc4d8', { ombra: 4, luce: 3, linea: 3 });
  ctx.fillStyle = '#8a4a2a'; ctx.fillRect(PX - PW / 2, P0 - 30, PW, 30); ctx.restore();
  // telaio
  for (const f of [r(PX - PW / 2 - 44, P0 - PH - 44, 46, PH + 44, 4), r(PX + PW / 2 - 2, P0 - PH - 44, 46, PH + 44, 4), r(PX - PW / 2 - 60, P0 - PH - 60, PW + 120, 60, 6)]) riempi(ctx, f, '#6b3a24', { ombra: 6, luce: 6, linea: 6 });
  // campanello e targhetta con la famiglia
  riempi(ctx, r(560, P0 - 700, 76, 110, 12), '#d9a93a', { ombra: 5, luce: 5, linea: 5 }); const b = new Path2D(); b.arc(598, P0 - 630, 20, 0, 7); riempi(ctx, b, '#fff4e6', { ombra: 4, luce: 3, linea: 4 });
  riempi(ctx, r(480, P0 - 830, 160, 74, 8), '#f4ecdc', { ombra: 4, luce: 3, linea: 5 }); ctx.fillStyle = '#4a1f18'; ctx.font = FONT(32); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('I SUOI', 560, P0 - 792);
  // applique e finestra delle scale
  riempi(ctx, r(120, 520, 240, 400, 120), '#f4ecdc', { ombra: 6, luce: 5, linea: 7 }); ctx.save(); ctx.clip(r(142, 542, 196, 356, 98)); ctx.fillStyle = grad(ctx, 540, 900, [[0, '#1c2350'], [1, '#4a4a90']]); ctx.fillRect(142, 542, 196, 356);
  ctx.fillStyle = '#ffffff'; for (let i = 0; i < 22; i++) { ctx.beginPath(); ctx.arc(142 + (i * 53) % 196 + Math.sin(t + i) * 8, 542 + ((i * 71 + t * 60) % 356), 4 + i % 3, 0, 7); ctx.fill(); } ctx.restore();
  fascio(ctx, PX, P0 - PH - 20, 900, 1100, 'rgba(255,214,150,A)', 0.26);
  ctx.fillStyle = grad(ctx, P0, h, [[0, '#b9a890'], [1, '#75685a']]); ctx.fillRect(0, P0, w, h - P0);
  ctx.strokeStyle = 'rgba(60,40,30,0.3)'; ctx.lineWidth = 5; for (let i = -6; i < 14; i++) { ctx.beginPath(); ctx.moveTo(700 + (i - 4) * 150, P0); ctx.lineTo(700 + (i - 4) * 260, h); ctx.stroke(); }
  for (const yy of [P0 + 90, P0 + 230, P0 + 430]) { ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(w, yy); ctx.stroke(); }
  const z = new Path2D(); z.moveTo(660, P0 + 24); z.lineTo(1140, P0 + 24); z.lineTo(1190, P0 + 124); z.lineTo(610, P0 + 124); z.closePath(); riempi(ctx, z, '#7a4a2c', { ombra: 6, luce: 5, linea: 6 });
}
function portaCasa(ctx, t) {   // l'anta: cardini a destra, si apre e resta di taglio
  const u = Math.min(1, 0.25 + t / 0.7), k = 1 - (1 - u) ** 3, L = PW * (1 - 0.84 * k), x0 = PX + PW / 2 - L, y0 = PAVIMENTO - PH, s = 46 * k;
  const p = new Path2D(); p.moveTo(x0, y0 - s); p.lineTo(x0 + L, y0); p.lineTo(x0 + L, PAVIMENTO); p.lineTo(x0, PAVIMENTO + s); p.closePath();
  riempi(ctx, p, '#9b2f2f', { ombra: 10, luce: 8, linea: 7 });
  ctx.save(); ctx.clip(p); ctx.strokeStyle = '#6a1c20'; ctx.lineWidth = 7; ctx.strokeRect(x0 + L * 0.16, y0 + 80, L * 0.68, 360); ctx.strokeRect(x0 + L * 0.16, y0 + 540, L * 0.68, 380); ctx.restore();
  const m = new Path2D(); m.ellipse(x0 + L * 0.12, PAVIMENTO - 480, 16 * (1 - 0.5 * k), 18, 0, 0, 7); riempi(ctx, m, '#f2c84b', { ombra: 4, luce: 4, linea: 4 });
}
// pranzo: sala dei suoi, carta da parati a righe, credenza coi piatti, lampadario, foto di famiglia.
// Davanti, con sc.tavola {x, w}: tavola apparecchiata con la pastasciutta (chi sta dietro si vede dalla vita in su).
function pranzo(ctx, t) {
  const { w, h } = MONDO, P0 = PAVIMENTO;
  ctx.fillStyle = grad(ctx, 0, P0, [[0, '#2f5560'], [1, '#4b7d84']]); ctx.fillRect(0, 0, w, P0);
  ctx.fillStyle = 'rgba(255,240,205,0.12)'; for (let x = 0; x < w; x += 110) ctx.fillRect(x, 0, 50, P0);
  // foto di famiglia: la madre con lo stesso vestito a pois
  for (const [x, y, ww, hh, c] of [[150, 520, 210, 260, '#e9b949'], [420, 600, 170, 170, '#f4ecdc'], [660, 500, 180, 230, '#c97a4a']]) {
    riempi(ctx, r(x, y, ww, hh, 8), c, { ombra: 6, luce: 6, linea: 6 }); ctx.save(); ctx.clip(r(x + 20, y + 20, ww - 40, hh - 40, 4));
    ctx.fillStyle = '#cfe3ee'; ctx.fillRect(x, y, ww, hh); ctx.fillStyle = '#d3202f'; ctx.beginPath(); ctx.ellipse(x + ww / 2, y + hh, ww * 0.3, hh * 0.38, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#b98a5a'; ctx.beginPath(); ctx.arc(x + ww / 2, y + hh * 0.46, ww * 0.2, 0, 7); ctx.fill(); ctx.fillStyle = '#f3cba6'; ctx.beginPath(); ctx.arc(x + ww / 2, y + hh * 0.5, ww * 0.14, 0, 7); ctx.fill(); ctx.restore();
  }
  // credenza coi piatti e il vaso
  riempi(ctx, r(930, 560, 420, P0 - 560, 14), '#7a4528', { ombra: 12, luce: 8, linea: 7 }); riempi(ctx, r(900, 530, 480, 44, 10), '#5a3020', { ombra: 6, luce: 6, linea: 6 });
  riempi(ctx, r(966, 610, 348, 470, 8), '#3f2316', { ombra: 8, luce: 0, linea: 5 });
  for (const yy of [830, 1064]) { riempi(ctx, r(960, yy, 360, 20, 4), '#9a5e38', { ombra: 4, luce: 4, linea: 4 });
    for (let i = 0; i < 3; i++) { const c = new Path2D(); c.arc(1030 + i * 110, yy - 56, 50, 0, 7); riempi(ctx, c, '#f7efe0', { ombra: 6, luce: 4, linea: 5 }); ctx.strokeStyle = '#3a6ea8'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(1030 + i * 110, yy - 56, 33, 0, 7); ctx.stroke(); } }
  for (const x of [962, 1150]) { riempi(ctx, r(x, 1130, 168, 450, 8), '#8a5232', { ombra: 8, luce: 6, linea: 5 }); ctx.fillStyle = '#f2c84b'; ctx.beginPath(); ctx.arc(x + (x < 1000 ? 144 : 24), 1340, 11, 0, 7); ctx.fill(); }
  // lampadario a sospensione
  ctx.strokeStyle = '#2a1612'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(560, 0); ctx.lineTo(560, 230); ctx.stroke();
  const lam = new Path2D(); lam.moveTo(510, 230); lam.lineTo(610, 230); lam.quadraticCurveTo(720, 270, 740, 380); lam.lineTo(380, 380); lam.quadraticCurveTo(400, 270, 510, 230); lam.closePath(); riempi(ctx, lam, '#e08a3a', { ombra: 9, luce: 9, linea: 6 });
  fascio(ctx, 560, 380, 1200, 1250, 'rgba(255,220,150,A)', 0.27 + 0.02 * Math.sin(t * 2));
  riempi(ctx, r(-20, P0 - 50, w + 40, 54, 4), '#f0e2c4', { ombra: 4, luce: 3, linea: 5 });
  ctx.fillStyle = grad(ctx, P0, h, [[0, '#a5683e'], [1, '#5f3822']]); ctx.fillRect(0, P0, w, h - P0);
  ctx.strokeStyle = 'rgba(50,20,10,0.3)'; ctx.lineWidth = 5; for (let y = P0 + 60; y < h; y += 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
}
function tavola(ctx, x, w, t) {
  const y = PAVIMENTO - 400;
  for (const l of [-1, 1]) riempi(ctx, r(x + l * (w / 2 - 70) - 24, y + 80, 48, 400, 8), '#5a3020', { ombra: 6, luce: 5, linea: 6 });
  const tv = new Path2D(); tv.moveTo(x - w / 2, y); tv.lineTo(x + w / 2, y); tv.lineTo(x + w / 2 + 26, y + 250);
  for (let i = 0; i < 10; i++) tv.quadraticCurveTo(x + w / 2 + 26 - (i + 0.5) * (w + 52) / 10, y + 286, x + w / 2 + 26 - (i + 1) * (w + 52) / 10, y + 250);
  tv.closePath(); riempi(ctx, tv, '#fbf4e6', { ombra: 12, luce: 5, linea: 6 });
  ctx.save(); ctx.clip(tv); ctx.fillStyle = 'rgba(58,110,168,0.55)'; ctx.fillRect(x - w / 2 - 40, y + 196, w + 80, 16); ctx.fillRect(x - w / 2 - 40, y + 222, w + 80, 7); ctx.restore();
  // zuppiera di spaghetti al centro, col fumo
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const ox = x - 45 + i * 45, ph = t * 2 + i; ctx.beginPath(); ctx.moveTo(ox, y - 150); ctx.bezierCurveTo(ox + Math.sin(ph) * 22, y - 190, ox - Math.sin(ph) * 22, y - 220, ox + Math.sin(ph + 1) * 16, y - 255); ctx.stroke(); } ctx.restore();
  const sp = new Path2D(); sp.moveTo(x - 120, y - 74); sp.bezierCurveTo(x - 100, y - 160, x + 100, y - 160, x + 120, y - 74); sp.closePath(); riempi(ctx, sp, '#f0c050', { ombra: 8, luce: 7, linea: 5 });
  ctx.save(); ctx.clip(sp); ctx.strokeStyle = '#c98a24'; ctx.lineWidth = 5; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(x - 90 + i * 23, y - 82 - (i % 3) * 12, 26, 0, 5); ctx.stroke(); } ctx.restore();
  const su = new Path2D(); su.ellipse(x, y - 130, 58, 24, 0, 0, 7); riempi(ctx, su, '#c8232c', { ombra: 5, luce: 5, linea: 4 });
  const zu = new Path2D(); zu.moveTo(x - 140, y - 80); zu.lineTo(x + 140, y - 80); zu.quadraticCurveTo(x + 120, y + 6, x + 50, y + 8); zu.lineTo(x - 50, y + 8); zu.quadraticCurveTo(x - 120, y + 6, x - 140, y - 80); zu.closePath(); riempi(ctx, zu, '#3a6ea8', { ombra: 9, luce: 8, linea: 6 });
  for (const l of [-1, 1]) { const px = x + l * w * 0.34, c = new Path2D(); c.ellipse(px, y + 4, 92, 18, 0, 0, 7); riempi(ctx, c, '#ffffff', { ombra: 4, luce: 3, linea: 5 });
    const g = new Path2D(); g.moveTo(px - l * 128 - 20, y - 86); g.lineTo(px - l * 128 + 20, y - 86); g.lineTo(px - l * 128 + 15, y + 4); g.lineTo(px - l * 128 - 15, y + 4); g.closePath(); ctx.save(); ctx.fillStyle = 'rgba(220,240,255,0.6)'; ctx.fill(g); ctx.strokeStyle = '#5a6a7a'; ctx.lineWidth = 4; ctx.stroke(g); ctx.restore(); }
}
// bagno dei suoi: piastrelle rosa, specchio tondo con le lampadine, lavandino, asciugamani, paperella
function bagno(ctx, t) {
  const { w, h } = MONDO, P0 = PAVIMENTO;
  ctx.fillStyle = grad(ctx, 0, P0, [[0, '#7fc0c0'], [1, '#a9dcd6']]); ctx.fillRect(0, 0, w, P0);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 5; for (let x = 0; x < w; x += 100) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, P0); ctx.stroke(); } for (let y = 40; y < P0; y += 100) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  riempi(ctx, r(850, 520, 420, 560, 210), '#f2c84b', { ombra: 8, luce: 7, linea: 7 }); ctx.save(); ctx.clip(r(878, 548, 364, 504, 182)); ctx.fillStyle = grad(ctx, 548, 1052, [[0, '#e6f5fa'], [1, '#a9cbd8']]); ctx.fillRect(878, 548, 364, 504);
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.moveTo(900, 900); ctx.lineTo(1100, 560); ctx.lineTo(1170, 560); ctx.lineTo(960, 920); ctx.fill(); ctx.restore();
  for (let i = 0; i < 5; i++) { ctx.save(); ctx.fillStyle = '#fff3c4'; ctx.shadowColor = '#ffd27a'; ctx.shadowBlur = 30; ctx.beginPath(); ctx.arc(880 + i * 90, 480, 24, 0, 7); ctx.fill(); ctx.restore(); }
  riempi(ctx, r(1010, 1240, 100, 400, 20), '#f4f1ea', { ombra: 9, luce: 4, linea: 6 }); const l = new Path2D(); l.moveTo(830, 1160); l.lineTo(1290, 1160); l.quadraticCurveTo(1270, 1300, 1140, 1300); l.lineTo(980, 1300); l.quadraticCurveTo(850, 1300, 830, 1160); l.closePath(); riempi(ctx, l, '#ffffff', { ombra: 10, luce: 5, linea: 6 });
  riempi(ctx, r(1046, 1080, 26, 84, 10), '#c9ced6', { ombra: 4, luce: 5, linea: 5 }); riempi(ctx, r(980, 1080, 90, 24, 12), '#c9ced6', { ombra: 4, luce: 5, linea: 5 });
  const pa = new Path2D(); pa.ellipse(1200, 1136, 40, 26, 0, 0, 7); riempi(ctx, pa, '#ffd23f', { ombra: 5, luce: 5, linea: 5 }); const te = new Path2D(); te.arc(1176, 1100, 22, 0, 7); riempi(ctx, te, '#ffd23f', { ombra: 4, luce: 4, linea: 5 }); ctx.fillStyle = '#e8762a'; ctx.fillRect(1144, 1100, 16, 10);
  // scaffale con i flaconi, asciugamani appesi
  riempi(ctx, r(90, 720, 330, 24, 6), '#8a5a34', { ombra: 4, luce: 4, linea: 5 }); ['#e0476e', '#2f7a4a', '#f4ecdc', '#3a6ea8'].forEach((c, i) => { riempi(ctx, r(110 + i * 76, 610 - (i % 2) * 30, 52, 108 + (i % 2) * 30, 10), c, { ombra: 5, luce: 6, linea: 5 }); });
  riempi(ctx, r(80, 860, 350, 18, 8), '#c9ced6', { ombra: 3, luce: 4, linea: 4 }); riempi(ctx, r(110, 868, 130, 330, 8), '#d3202f', { ombra: 8, luce: 6, linea: 6 }); riempi(ctx, r(262, 868, 130, 270, 8), '#f4ecdc', { ombra: 8, luce: 5, linea: 6 });
  ctx.fillStyle = '#e9dcc4'; ctx.fillRect(0, P0, w, h - P0); for (let q = 0; q < 8; q++) for (let c = 0; c < 14; c++) if ((q + c) % 2) { ctx.fillStyle = '#5a9a98'; ctx.fillRect(c * 100, P0 + q * 70, 100, 70); }
  const ta = new Path2D(); ta.ellipse(560, P0 + 96, 330, 62, 0, 0, 7); riempi(ctx, ta, '#f7f0e4', { ombra: 9, luce: 5, linea: 6 });
  void t;
}
export const FONDALI = { mammefiglie, stanzafiglia, stireria, ingresso, ristorante, coppiesingle, parcogita, festaamico, superlatte: (ctx, t) => supermercato(ctx, t, false), ricchipoveri, boutique, mercato, villa, italia, milano, vicolo, corso, istituti, officina, matrimonio, negozio, licei, classico, scientifico, ufficio, ascensore, areacaffe, pista, aula, aulasupplente, corridoio, festacasa, festamezza, pianerottolo, pranzo, bagno, giuria, laboratorio, salotto, piazza, vigilia, strada, cameretta, camerettamattina, bar, supermercato };
export function fondale(ctx, nome, t) { (FONDALI[nome] || laboratorio)(ctx, t); }
export function davanti(ctx, nome, t, sc = {}) {
  if (nome === 'pianerottolo') portaCasa(ctx, t);
  if (sc.banchi) banchi(ctx, sc.banchi);
  if (sc.scrivanie) scrivanie(ctx, sc.scrivanie, t);
  if (nome === 'pranzo' && sc.tavola) tavola(ctx, sc.tavola.x ?? 700, sc.tavola.w ?? 1000, t);
  if (nome === 'giuria' && sc.tavolo !== false) tavoloGiuria(ctx);
  if ((nome === 'salotto' || nome === 'vigilia') && sc.buffet) buffet(ctx, sc.buffet.x ?? 700, sc.buffet.w, t);
  if (nome === 'bar' && sc.bancone) banconeBar(ctx, sc.bancone.x ?? 700, sc.bancone.w, t);
  if (nome === 'bar' && sc.tavolino) tavolinoAlto(ctx, sc.tavolino.x ?? 700, t);
  if (nome === 'bar' && sc.sgabelli) sc.sgabelli.forEach((x) => sgabello(ctx, x));
  if (nome === 'supermercato' && sc.cassa) cassaSuper(ctx, sc.cassa.x ?? 700, sc.cassa.w, t);
  if (nome === 'supermercato' && sc.panettoni) panettoni(ctx, sc.panettoni.x ?? 700);
  if (nome === 'laboratorio' && sc.scrivania) scrivania(ctx, sc.scrivania.x ?? 700, sc.scrivania.y ?? PAVIMENTO - 330, sc.scrivania.w);
}

// --- oggetti ---------------------------------------------------------------------------------------------
// monitor: mostra una persona (busto) con i vestiti di o.vesti e sotto la scala 1-9 col voto che scorre.
//   {tipo:'monitor', x, y (centro schermo), s, vesti:{...}, voto: 1-9, lampo: secondi dall'inizio, testo}
//   due: [{vesti, voto}, {vesti, voto}]  → schermo diviso con due persone
function monitor(ctx, o, t, P) {
  const s = o.s || 1, W = 620 * s, H = 470 * s, x0 = o.x - W / 2, y0 = o.y - H / 2;
  // piede e cornice
  riempi(ctx, r(o.x - 40 * s, y0 + H, 80 * s, 90 * s), '#3b4048', { ombra: 6, luce: 4, linea: 5 });
  riempi(ctx, r(o.x - 150 * s, y0 + H + 80 * s, 300 * s, 26 * s, 10), '#3b4048', { ombra: 6, luce: 4, linea: 5 });
  riempi(ctx, r(x0 - 22 * s, y0 - 22 * s, W + 44 * s, H + 44 * s, 24 * s), '#2a2e35', { ombra: 10, luce: 8, linea: 7 });
  const sch = r(x0, y0, W, H, 8);
  ctx.save(); ctx.clip(sch);
  ctx.fillStyle = grad(ctx, y0, y0 + H, [[0, '#f5f1ea'], [1, '#e6dfd2']]); ctx.fillRect(x0, y0, W, H);
  const casi = o.due || [{ vesti: o.vesti, voto: o.voto }];
  const visibile = o.lampo == null || ((t - o.lampo) % 1e9) < 0.5 || (t - o.lampo) < 0 ? true : true;
  casi.forEach((c, i) => {
    const sc = 0.92 * s * (casi.length > 1 ? 0.78 : 1), cx = x0 + W * (i + 0.5) / casi.length, base = y0 + 40 * s + 1010 * sc;
    if (visibile && c.vesti) P(ctx, cx, base, sc, c.vesti, { t, espr: 'neutra', posa: 'fermo' });
  });
  // barra del voto in basso
  ctx.fillStyle = 'rgba(25,20,35,0.82)'; ctx.fillRect(x0, y0 + H - 92 * s, W, 92 * s);
  casi.forEach((c, i) => {
    const bx = x0 + W * i / casi.length + 26 * s, bw = W / casi.length - 52 * s, by = y0 + H - 46 * s;
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 8 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + bw, by); ctx.stroke();
    if (c.voto != null) {
      const k = (c.voto - 1) / 8, col = c.voto >= 6 ? '#45d483' : c.voto >= 5 ? '#ffd23f' : '#ff5a4f';
      ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + bw * k, by); ctx.stroke();
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(bx + bw * k, by, 22 * s, 0, 7); ctx.fill();
      ctx.fillStyle = '#1b1420'; ctx.font = FONT(28 * s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(Math.round(c.voto)), bx + bw * k, by + 1);
    }
  });
  ctx.fillStyle = '#ffffff'; ctx.font = FONT(30 * s, 800); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(o.testo || 'CAPACE?', x0 + 24 * s, y0 + H - 70 * s);
  // lampo: lo schermo si accende per un attimo (la faccia vista per un lampo)
  if (o.lampo != null && t >= o.lampo && t < o.lampo + 0.35) { ctx.fillStyle = `rgba(255,255,255,${1 - (t - o.lampo) / 0.35})`; ctx.fillRect(x0, y0, W, H); }
  // riflesso sul vetro
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + W * 0.35, y0); ctx.lineTo(x0 + W * 0.1, y0 + H); ctx.lineTo(x0, y0 + H); ctx.fill();
  ctx.restore();
}

// cartello in mano o appeso: {tipo:'cartello', x, y, s, testo, colore}
function cartello(ctx, o) {
  const s = o.s || 1, righe = String(o.testo || '').split('\n'), W = 520 * s, H = (70 + righe.length * 74) * s;
  riempi(ctx, r(o.x - W / 2, o.y - H / 2, W, H, 16 * s), o.colore || '#fff8e6', { ombra: 8, luce: 6, linea: 7 });
  ctx.save(); ctx.fillStyle = o.inchiostro || '#d23a3a'; ctx.font = FONT(62 * s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  righe.forEach((l, i) => ctx.fillText(l, o.x, o.y - H / 2 + (70 + i * 74 + 40) * s - 22 * s)); ctx.restore();
}

// busta di soldi (premio): {tipo:'busta', x, y, s}
function busta(ctx, o, t) {
  const s = o.s || 1, b = Math.sin(t * 5) * 6 * s;
  ctx.save(); ctx.translate(o.x, o.y + b); ctx.rotate(-0.12);
  for (let i = 0; i < 3; i++) riempi(ctx, r(-150 * s + i * 14 * s, -120 * s - i * 26 * s, 260 * s, 120 * s, 10 * s), '#7ccf8a', { ombra: 6, luce: 6, linea: 5 });
  riempi(ctx, r(-170 * s, -60 * s, 340 * s, 200 * s, 14 * s), '#e8c27a', { ombra: 10, luce: 8, linea: 6 });
  ctx.fillStyle = '#5a3a12'; ctx.font = FONT(110 * s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, 46 * s);
  ctx.restore();
}


// fuochi d'artificio in cielo (sulla parola "mezzanotte"): {tipo:'fuochi', x, y, s} — scoppi a turno sopra la piazza
function fuochi(ctx, o, t) {
  const s = o.s || 1, cols = ['#ffd84f', '#ff5a8a', '#7fe0ff', '#b98aff', '#8affb0'];
  for (let k = 0; k < 5; k++) {
    const u = ((t + k * 0.37) % 1.6) / 1.6, cx = o.x + (((k * 337) % 900) - 450) * s, cy = o.y + (((k * 191) % 300) - 150) * s;
    if (u < 0.18) {   // la scia che sale
      ctx.save(); ctx.strokeStyle = 'rgba(255,240,200,0.8)'; ctx.lineWidth = 6 * s; ctx.beginPath(); ctx.moveTo(cx, cy + 500 * s * (1 - u / 0.18) + 40 * s); ctx.lineTo(cx, cy + 500 * s * (1 - u / 0.18)); ctx.stroke(); ctx.restore(); continue;
    }
    const v = (u - 0.18) / 0.82, R = (60 + 230 * Math.sqrt(v)) * s, a = 1 - v;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.fillStyle = cols[k % 5]; ctx.strokeStyle = cols[k % 5]; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
    for (let i = 0; i < 16; i++) { const an = i * Math.PI / 8 + k, x1 = cx + Math.cos(an) * R, y1 = cy + Math.sin(an) * R + v * v * 60 * s;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(an) * R * 0.7, cy + Math.sin(an) * R * 0.7 + v * v * 40 * s); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.beginPath(); ctx.arc(x1, y1, 7 * s, 0, 7); ctx.fill(); }
    ctx.restore();
  }
}

// lente d'ingrandimento sui fili del tessuto: {tipo:'lente', x, y, s, fibra:'cotone'|'lana', bagnaAl (secondi: da qui il
// sudore entra), bagnata: true (già piena), testo (targhetta sotto)}. Cotone: fili dritti e lisci, l'acqua sale e si
// mangia le bolle d'aria. Lana: fili ricci, anche bagnata le bolle d'aria restano chiuse tra i ricci.
function lente(ctx, o, t) {
  const s = o.s || 1, R = 300 * s, cx = o.x, cy = o.y, lana = o.fibra === 'lana';
  const k = o.bagnata ? 1 : o.bagnaAl != null ? Math.min(1, Math.max(0, (t - o.bagnaAl) / 1.6)) : 0;
  // manico
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(0.75);
  riempi(ctx, r(-34 * s, R - 6 * s, 68 * s, 250 * s, 30 * s), '#6b3f2a', { ombra: 8, luce: 6, linea: 6 });
  riempi(ctx, r(-44 * s, R - 20 * s, 88 * s, 50 * s, 12 * s), '#c9a54a', { ombra: 5, luce: 5, linea: 5 });
  ctx.restore();
  const vetro = new Path2D(); vetro.arc(cx, cy, R, 0, 7);
  ctx.save(); ctx.clip(vetro);
  ctx.fillStyle = lana ? '#f1e6cf' : '#aebdd0'; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  // bolle d'aria tra i fili (si vedono finché l'acqua non le riempie)
  const bolle = [[-150, -90], [40, -150], [150, 30], [-60, 80], [90, 170], [-170, 150], [-10, -20], [180, -130], [-120, -200]];
  bolle.forEach(([bx, by], i) => {
    const sotto = cy + by * s > cy + R - 2 * R * k;   // l'acqua è già salita fin qui
    if (!lana && sotto) return;
    const rr = (26 + (i % 3) * 10) * s * (1 + 0.05 * Math.sin(t * 3 + i));
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.strokeStyle = 'rgba(120,150,190,0.7)'; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.arc(cx + bx * s, cy + by * s, rr, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,1)'; ctx.beginPath(); ctx.arc(cx + bx * s - rr * 0.35, cy + by * s - rr * 0.35, rr * 0.25, 0, 7); ctx.fill();
  });
  // fili
  for (let i = 0; i < 7; i++) {
    const y0 = cy + (-260 + i * 86) * s, gonfio = lana ? 0 : k * 8;
    ctx.save(); ctx.lineCap = 'round';
    const tracc = () => { ctx.beginPath();
      for (let x = -R; x <= R; x += 8 * s) { const yy = lana ? y0 + Math.sin(x / (22 * s) + i) * 26 * s + Math.sin(x / (9 * s)) * 6 * s : y0 + (x * 0.18) + Math.sin(x / (90 * s) + i) * 10 * s;
        x === -R ? ctx.moveTo(cx + x, yy) : ctx.lineTo(cx + x, yy); } };
    const base = lana ? '#c99a5e' : (k > 0.5 ? '#c9d3de' : '#ffffff');
    tracc(); ctx.strokeStyle = lana ? '#7a5530' : '#7d8ca0'; ctx.lineWidth = (30 + gonfio) * s; ctx.stroke();
    tracc(); ctx.strokeStyle = base; ctx.lineWidth = (22 + gonfio) * s; ctx.stroke();
    tracc(); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 5 * s; ctx.stroke();
    ctx.restore();
  }
  // l'acqua del sudore: nel cotone sale e riempie tutto; sulla lana resta in gocce sui fili
  if (!lana && k > 0) {
    const top = cy + R - 2 * R * k;
    ctx.fillStyle = 'rgba(70,140,230,0.42)'; ctx.beginPath(); ctx.moveTo(cx - R, top);
    for (let x = -R; x <= R; x += 20 * s) ctx.lineTo(cx + x, top + Math.sin(x / (40 * s) + t * 4) * 10 * s);
    ctx.lineTo(cx + R, cy + R); ctx.lineTo(cx - R, cy + R); ctx.fill();
  }
  if (lana && k > 0) { ctx.globalAlpha = k; for (let i = 0; i < 12; i++) { const gx = cx + (((i * 137) % 500) - 250) * s, gy = cy + (((i * 89) % 500) - 250) * s;
    ctx.fillStyle = 'rgba(70,140,230,0.7)'; ctx.beginPath(); ctx.arc(gx, gy, 13 * s, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.ellipse(cx - R * 0.35, cy - R * 0.45, R * 0.45, R * 0.22, -0.6, 0, 7); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.lineWidth = 34 * s; ctx.strokeStyle = '#2b2f3a'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
  ctx.lineWidth = 8 * s; ctx.strokeStyle = '#6a7080'; ctx.beginPath(); ctx.arc(cx - 4 * s, cy - 4 * s, R - 6 * s, Math.PI * 0.9, Math.PI * 1.6); ctx.stroke(); ctx.restore();
  if (o.testo) {   // targhetta col nome del tessuto
    const tw = 330 * s, th = 92 * s, ty = cy - R - 70 * s;
    riempi(ctx, r(cx - tw / 2, ty - th / 2, tw, th, 18 * s), lana ? '#2f5d4a' : '#6f7480', { ombra: 6, luce: 5, linea: 6 });
    ctx.save(); ctx.fillStyle = '#fff6e0'; ctx.font = FONT(58 * s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.testo, cx, ty + 3 * s); ctx.restore();
  }
}

export // polaroid con due persone in posa: {tipo:'polaroid', x, y, s, a: vesti (con chi), b: vesti, testo}
function polaroid(ctx, o, t, P) {
  const s = o.s || 1;
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s, s); ctx.rotate(-0.04 + Math.sin(t * 2) * 0.008);
  riempi(ctx, r(-330, -390, 660, 780, 10), '#fffaf0', { ombra: 10, luce: 4, linea: 7 });
  ctx.save(); ctx.clip(r(-290, -350, 580, 570, 4)); ctx.fillStyle = grad(ctx, -350, 220, [[0, '#ffd58a'], [1, '#e8965a']]); ctx.fillRect(-290, -350, 580, 570);
  P(ctx, -138, 640, 0.92, o.a, { t: 0.5, posa: 'fermo', espr: 'deluso' }); P(ctx, 138, 640, 0.92, o.b, { t: 0.5, posa: 'fermo', espr: 'felice' });
  const k = Math.max(0, 1 - t / 0.5); if (k > 0) { ctx.fillStyle = `rgba(255,255,255,${k})`; ctx.fillRect(-290, -350, 580, 570); } ctx.restore();
  ctx.strokeStyle = '#4a1f18'; ctx.lineWidth = 5; ctx.strokeRect(-290, -350, 580, 570);
  ctx.fillStyle = '#7a2440'; ctx.font = 'italic 900 76px "DejaVu Serif", Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.testo || 'Le gemelle', 0, 306);
  ctx.restore();
}
const OGGETTI = { asse, calzini, felpasola, macchinetta, telefono, lenticchie, polaroid, monitor, cartello, busta, fuochi, lente, pacco, etichetta, maglioni, scarpe, piede };
export function oggetto(ctx, o, t, P) { const f = OGGETTI[o.tipo]; if (f) f(ctx, o, t, P); }
// scatola dell'oggetto nel mondo (per la camera dettaglio)
export function scatolaOggetto(o) {
  const s = o.s || 1;
  if (o.tipo === 'felpasola') return { x: o.x, y: o.y - 330 * s, w: 480 * s, h: 700 * s };
  if (o.tipo === 'macchinetta') return { x: o.x, y: o.y - 540 * s, w: 520 * s, h: 1090 * s };
  if (o.tipo === 'telefono') return { x: o.x, y: o.y, w: 620 * s, h: 1060 * s };
  if (o.tipo === 'lenticchie') return { x: o.x, y: o.y - 220 * s, w: 620 * s, h: 500 * s };
  if (o.tipo === 'monitor') return { x: o.x, y: o.y, w: 680 * s, h: 560 * s };
  if (o.tipo === 'polaroid') return { x: o.x, y: o.y, w: 680 * s, h: 800 * s };
  if (o.tipo === 'busta') return { x: o.x, y: o.y - 20 * s, w: 380 * s, h: 320 * s };
  if (o.tipo === 'lente') return { x: o.x + 30 * s, y: o.y + 40 * s, w: 760 * s, h: 900 * s };
  if (o.tipo === 'pacco') return { x: o.x + 60 * s, y: o.y - 200 * s, w: 620 * s, h: 560 * s };
  if (o.tipo === 'etichetta') return { x: o.x, y: o.y - 40 * s, w: 560 * s, h: 560 * s };
  if (o.tipo === 'maglioni') return { x: o.x, y: o.y, w: 1320 * s, h: 760 * s };
  if (o.tipo === 'scarpe') return { x: o.x, y: o.y - 110 * s, w: 820 * s, h: 360 * s };
  if (o.tipo === 'piede') return { x: o.x, y: o.y - 340 * s, w: 700 * s, h: 820 * s };
  if (o.tipo === 'fuochi') return { x: o.x, y: o.y, w: 1200 * s, h: 800 * s };
  return { x: o.x, y: o.y, w: 560 * s, h: 300 * s };
}
