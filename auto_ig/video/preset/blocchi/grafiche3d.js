// PRESET blocchi — grafiche a schermo sopra la scena 3D: numeroni che salgono, parole che sbattono, barre che crescono.
// Antonio, 2026-12-06: "le persone non rimangono… le grafiche erano tutte statiche, bruttine. Ci vuole qualcosa di più
// dinamico, in cui ci sono i numeroni che crescono". Stile fumetto come il 3D (post.js): contorno scuro spesso, luce a
// bande, ombra piena spostata, raggi da vignetta dietro quando il numero arriva. Stanno sotto i sottotitoli 3D (52-61 %),
// a y 73 %, così non coprono mai la faccia di primi piani e mezzi busti (che camera.js mette in alto).
//
// Nel copione (scena3d.grafiche, ognuna parte su una parola come tutto il resto):
//   {"tipo": "numero", "parola": "casino", "da": 0, "a": 600, "unita": " milioni", "etichetta": "paia vendute",
//    "durata": 1.4, "colore": "#ffd23f"}      il numero sale (rallenta alla fine) e arriva con un colpo. Numeri corti:
//    600 + " milioni", non 600000000 (le cifre lunghe che girano non si leggono); "testo" = come appare all'arrivo
//   {"tipo": "parola", "parola": "soldo", "testo": "0 €", "colore": "#ff3b3b"}   timbro che sbatte e trema
//   {"tipo": "barra", "parola": "...", "voci": [{"testo": "Lui", "valore": 1}, {"testo": "Converse", "valore": 100}]}
//   {"tipo": "scelta", "lettera": "B", "testo": "Jeans, camicia bianca e sneakers", "y": 0.45, "vinta": 0.6, "persa": 0.6}
//    la card del voto nella serie (2026-12-16, Antonio: "non è qualcosa di superfluo ma funzionale"): pannello scuro con
//    le strisce di sicurezza gialle e nere, lettera grande (A rossa, B azzurra) e la scelta. `vinta` = s dopo l'uscita in
//    cui si accende col bordo giallo e la spunta ✓; `persa` = s dopo cui si spegne e si fa grigia.
//   comuni: "fino" (s dopo la partenza in cui esce; di base resta fino alla fine della frase), "y" (0..1 dell'altezza)
// Suoni: regia3d.py dà a ogni grafica il suo (salita per numero e barra, timbro per parola, ding all'arrivo del numero).
import { W, H, FONT, clamp, easeOut, pop } from '../grafica2d.js';

export const TIPI_GRAFICA = ['numero', 'parola', 'barra', 'scelta'];
const INCHIOSTRO = '#1b0f14', CX = W * (0.12 + 0.83) / 2, LARGO = W * 0.66;

const fmt = (n, dec = 0) => {
  const s = Math.abs(n).toFixed(dec).split('.');
  s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (n < 0 ? '-' : '') + s.join(',');
};
const schiarisci = (hex, k) => {
  const n = parseInt(hex.slice(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (255 - v) * k));
  return `rgb(${c.join(',')})`;
};

// scritta da fumetto: ombra piena, contorno spesso, riempimento con la banda chiara in alto (luce a bande come post.js)
function scrittaFumetto(ctx, str, x, y, px, colore, { maxW = LARGO } = {}) {
  ctx.font = FONT(px, 900);
  const w = ctx.measureText(str).width;
  if (w > maxW) { px = Math.floor(px * maxW / w); ctx.font = FONT(px, 900); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const o = px * 0.07;
  ctx.lineWidth = px * 0.2; ctx.strokeStyle = INCHIOSTRO; ctx.fillStyle = INCHIOSTRO;
  ctx.strokeText(str, x + o, y + o); ctx.fillText(str, x + o, y + o);          // ombra piena
  ctx.strokeText(str, x, y);
  const g = ctx.createLinearGradient(0, y - px * 0.5, 0, y + px * 0.5);
  g.addColorStop(0, schiarisci(colore, 0.55)); g.addColorStop(0.42, schiarisci(colore, 0.55));
  g.addColorStop(0.43, colore); g.addColorStop(1, colore);
  ctx.fillStyle = g; ctx.fillText(str, x, y);
  return px;
}

// raggi da vignetta dietro (si aprono e girano piano)
function raggi(ctx, x, y, r, k, t, colore) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.35);
  const n = 14;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, b = a + Math.PI / n * 0.9, rr = r * k * (i % 2 ? 0.78 : 1);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); ctx.lineTo(Math.cos(b) * rr, Math.sin(b) * rr); ctx.closePath();
    ctx.fillStyle = colore; ctx.globalAlpha = 0.85 * Math.min(1, k); ctx.fill();
  }
  ctx.restore(); ctx.globalAlpha = 1;
}

// scintille che schizzano fuori all'arrivo
function scintille(ctx, x, y, k, colore) {
  if (k <= 0 || k >= 1) return;
  for (let i = 0; i < 12; i++) {
    const a = i * 0.52 + 0.3, d = 120 + 260 * easeOut(k), s = 16 * (1 - k);
    ctx.save(); ctx.translate(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7); ctx.rotate(a);
    ctx.fillStyle = i % 2 ? colore : '#fff'; ctx.strokeStyle = INCHIOSTRO; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.rect(-s, -s * 0.35, s * 2, s * 0.7); ctx.fill(); ctx.stroke(); ctx.restore();
  }
}

function etichetta(ctx, testo, x, y, k) {
  if (!testo || k <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(k * 2);
  ctx.font = FONT(44, 900); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = Math.min(LARGO, ctx.measureText(testo).width + 56), h = 70;
  ctx.translate(x, y + (1 - easeOut(k)) * 30); ctx.rotate(-0.03);
  ctx.fillStyle = INCHIOSTRO; ctx.fillRect(-w / 2 + 7, -h / 2 + 7, w, h);
  ctx.fillStyle = '#fff'; ctx.strokeStyle = INCHIOSTRO; ctx.lineWidth = 6; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = INCHIOSTRO; ctx.fillText(testo, 0, 2, w - 30);
  ctx.restore();
}

function numero(ctx, g, k, t) {
  const dur = g.durata ?? 1.4, u = clamp(k / dur), arrivo = k - dur;
  const v = (g.da ?? 0) + ((g.a ?? 100) - (g.da ?? 0)) * (1 - Math.pow(1 - u, 3));
  const str = (g.prima || '') + (u >= 1 && g.testo ? g.testo : fmt(v, g.decimali || 0)) + (g.unita || '');
  const y = H * (g.y ?? 0.27), col = g.colore || '#ffd23f';
  raggi(ctx, (g.cx != null ? W * g.cx : CX), y, 360, clamp(arrivo / 0.18), t, 'rgba(255,255,255,0.9)');
  // entra a molla, mentre sale vibra un filo, all'arrivo un colpo (si gonfia e torna)
  const s = pop(clamp(k / 0.35)) * (1 + (u < 1 ? 0.025 * Math.sin(k * 60) : 0) + (arrivo > 0 ? 0.22 * Math.exp(-arrivo * 9) : 0));
  ctx.save(); ctx.translate((g.cx != null ? W * g.cx : CX), y); ctx.rotate(-0.05 + 0.02 * Math.sin(t * 2)); ctx.scale(s, s);
  scrittaFumetto(ctx, str, 0, 0, g.px || 200, col, { maxW: W * (g.cx != null ? 0.5 : 0.7) });
  ctx.restore();
  scintille(ctx, (g.cx != null ? W * g.cx : CX), y, clamp(arrivo / 0.5), col);
  etichetta(ctx, g.etichetta, (g.cx != null ? W * g.cx : CX), y + (g.px || 200) * 0.72, clamp((k - 0.2) / 0.4));
}

function parola(ctx, g, k, t) {
  const y = H * (g.y ?? 0.27), col = g.colore || '#ff3b3b';
  const e = clamp(k / 0.16), s = e < 1 ? 2.4 - 1.4 * e * e : 1 + 0.12 * Math.exp(-(k - 0.16) * 10) * Math.cos((k - 0.16) * 40);
  const tr = k < 0.5 ? 14 * Math.exp(-k * 9) : 0;                          // trema appena sbatte
  raggi(ctx, (g.cx != null ? W * g.cx : CX), y, 300, clamp((k - 0.12) / 0.15), t, '#fff3b0');
  ctx.save(); ctx.globalAlpha = clamp(k / 0.08);
  ctx.translate((g.cx != null ? W * g.cx : CX) + tr * Math.sin(k * 90), y + tr * Math.cos(k * 70)); ctx.rotate(g.ruota ?? -0.09); ctx.scale(s, s);
  scrittaFumetto(ctx, g.testo || '', 0, 0, g.px || 220, col, { maxW: W * (g.cx != null ? 0.5 : 0.7) });
  ctx.restore(); ctx.globalAlpha = 1;
  scintille(ctx, (g.cx != null ? W * g.cx : CX), y, clamp((k - 0.12) / 0.5), col);
}

function barra(ctx, g, k, t) {
  const voci = g.voci || [], max = Math.max(1e-9, ...voci.map((v) => +v.valore || 0));
  const y0 = H * (g.y ?? 0.2), passo = 150, x0 = W * 0.14, lmax = W * 0.62;
  voci.forEach((v, i) => {
    const kk = clamp((k - i * 0.35) / 0.9), l = Math.max(18, lmax * ((+v.valore || 0) / max) * easeOut(kk)), y = y0 + i * passo;
    if (kk <= 0) return;
    const col = v.colore || (i === voci.length - 1 ? g.colore || '#ffd23f' : '#9fd3ff');
    ctx.save(); ctx.globalAlpha = clamp(kk * 3);
    ctx.font = FONT(42, 900); ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
    ctx.lineWidth = 10; ctx.strokeStyle = INCHIOSTRO; ctx.strokeText(v.testo || '', x0, y - 8); ctx.fillStyle = '#fff'; ctx.fillText(v.testo || '', x0, y - 8);
    ctx.fillStyle = INCHIOSTRO; ctx.fillRect(x0 + 8, y + 8, l, 64);
    ctx.fillStyle = col; ctx.fillRect(x0, y, l, 64);
    ctx.fillStyle = schiarisci(col, 0.5); ctx.fillRect(x0, y, l, 22);
    ctx.lineWidth = 7; ctx.strokeRect(x0, y, l, 64);
    if (v.etichetta || v.valore != null) {
      const s = v.etichetta || fmt((+v.valore || 0) * easeOut(kk));
      ctx.font = FONT(44, 900); ctx.textBaseline = 'middle';
      const tx = Math.min(x0 + l + 18, W * 0.83 - ctx.measureText(s).width);
      ctx.lineWidth = 10; ctx.strokeText(s, tx, y + 34); ctx.fillStyle = '#fff'; ctx.fillText(s, tx, y + 34);
    }
    ctx.restore();
  });
}

// card del voto A/B nella serie (studio @paralisisaldormir, 2026-12-16): entra di lato con una molla
function strisce(ctx, x, y, w, h) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = '#ffcc1f'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#16161a';
  for (let i = -h; i < w + h; i += 34) { ctx.beginPath(); ctx.moveTo(x + i, y + h); ctx.lineTo(x + i + 17, y + h); ctx.lineTo(x + i + 17 + h, y); ctx.lineTo(x + i + h, y); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function scelta(ctx, g, k, t) {
  const w = W * 0.78, h = 250, x = W * 0.11, y = H * (g.y ?? 0.4) - h / 2;
  const e = clamp(k / 0.35), dx = (1 - easeOut(e)) * (g.lettera === 'B' ? 1 : -1) * W * 0.9;
  const kv = g.vinta != null ? clamp((k - g.vinta) / 0.25) : 0, kp = g.persa != null ? clamp((k - g.persa) / 0.3) : 0;
  const s = 1 + 0.07 * kv * Math.exp(-Math.max(0, k - g.vinta - 0.25) * 6);
  ctx.save(); ctx.globalAlpha = clamp(k / 0.12) * (1 - 0.55 * kp);
  ctx.translate(x + w / 2 + dx, y + h / 2); ctx.scale(s, s); ctx.translate(-w / 2, -h / 2);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(10, 12, w, h);                         // ombra
  ctx.fillStyle = kp > 0 ? '#3a3a40' : '#1d1f27'; ctx.fillRect(0, 0, w, h);
  strisce(ctx, 0, 0, w, 22); strisce(ctx, 0, h - 22, w, 22);
  if (kv > 0) { ctx.lineWidth = 12; ctx.strokeStyle = `rgba(255,214,40,${kv})`; ctx.strokeRect(-6, -6, w + 12, h + 12); }
  const colL = kp > 0 ? '#8a8a90' : g.lettera === 'B' ? '#3fa9ff' : '#ff3b3b';
  ctx.font = FONT(150, 900); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 16; ctx.strokeStyle = INCHIOSTRO; ctx.strokeText(g.lettera || 'A', 105, h / 2 + 6);
  ctx.fillStyle = colL; ctx.fillText(g.lettera || 'A', 105, h / 2 + 6);
  // la scelta su una o due righe, sempre dentro
  const testo = String(g.testo || ''), maxW = w - 250; let px = 56, righe;
  for (;;) {
    ctx.font = FONT(px, 900); righe = []; let r = '';
    for (const p of testo.split(' ')) { const pr = r ? r + ' ' + p : p; if (ctx.measureText(pr).width > maxW && r) { righe.push(r); r = p; } else r = pr; }
    righe.push(r); if (righe.length <= 2 || px <= 34) break; px -= 4;
  }
  ctx.textAlign = 'left'; ctx.fillStyle = kp > 0 ? '#b8b8be' : '#ffffff';
  righe.forEach((r, i) => ctx.fillText(r, 205, h / 2 + (i - (righe.length - 1) / 2) * px * 1.15));
  if (kv > 0) {                                                                                   // spunta ✓
    const cx = w - 10, cy = 10, R = 46 * pop(kv);
    ctx.fillStyle = '#ffd628'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = INCHIOSTRO; ctx.stroke();
    ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - R * 0.45, cy); ctx.lineTo(cx - R * 0.1, cy + R * 0.35); ctx.lineTo(cx + R * 0.5, cy - R * 0.35); ctx.stroke();
  }
  ctx.restore(); ctx.globalAlpha = 1;
}

const DISEGNA = { numero, parola, barra, scelta };

// lt = secondi dall'inizio della frase, dur = durata della frase, t = tempo assoluto (per i movimenti continui)
// Dove stanno: in fondo alla scena, appena sopra i sottotitoli (71-82 % dal 2026-12-08), che prima erano al centro.
// In alto coprivano la faccia di primi piani e mezzi busti (palestra 2026-12-06). `y` nel copione forza.
export const Y_GRAFICA = 0.61, Y_BARRA = 0.63;
export function disegnaGrafiche(ctx, lista, lt, dur, t) {
  for (const g0 of lista || []) {
    const g = g0.y != null ? g0 : { ...g0, y: g0.tipo === 'barra' ? Y_BARRA : Y_GRAFICA };
    const k = lt - (g.al ?? 0);
    if (k < 0 || !DISEGNA[g.tipo]) continue;
    const fino = g.fino ?? dur - (g.al ?? 0), esce = clamp((k - fino) / 0.18);
    if (esce >= 1) continue;
    ctx.save();
    if (esce > 0) { ctx.globalAlpha = 1 - esce; ctx.translate(0, -60 * esce); }
    DISEGNA[g.tipo](ctx, g, k, t);
    ctx.restore();
  }
}
