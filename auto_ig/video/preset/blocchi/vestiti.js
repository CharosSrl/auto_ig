// PRESET blocchi — vestiti dipinti sulle facce dei blocchi (busto, braccia, gambe) + pezzi 3D (cappuccio, gonna).
//   materialiVestiti(THREE, ricetta) -> { busto:[6], braccio:{s:[6], d:[6]}, gamba:{s:[6], d:[6]} }
//   SOPRA: tshirt, canotta, felpa, camicia, giacca, tuta, maglione, piumino (2026-12-01: canali trapuntati lucidi + collo alto),
//          bomber (2026-12-03: MA-1, nylon con le pieghe, coste in vita/polsi/collo, zip, tasche a patta, taschino sulla
//          manica; colore2 = coste; `rovescio: true` = messo al contrario, arancione fuori, senza tasche)        stampa: logo, cuore, stella, righe, smile, numero, fulmine
//   SOTTO: jeans, pantaloni, tuta, pantaloncini, gonna, cargo (pantaloncini: `corti: true` = attillati anni '80 a metà
//          coscia, `lungo: true` = da basket larghi fino al ginocchio con guscio 3D, 2026-12-05); SOPRA `numero` = il numero
//          della stampa 'numero' (default 23)
//   Settecento (2026-12-04, sanculotti): SOPRA marsina (giacca lunga coi bottoni, gilet colore2, paramani, falde 3D e
//   jabot di pizzo) e carmagnola (giacchetta corta da lavoro); SOTTO culotte (calzoni al ginocchio con la fascia
//   abbottonata, sotto le calze `calze`) e pantaloni `righe: true` (righe verticali colore2)
import { FACCE, tela, tono, plastica, boxTondo } from './geometria.js';

export const SOPRA = ['tshirt', 'canotta', 'felpa', 'camicia', 'giacca', 'tuta', 'maglione'];   // piumino solo nelle ricette, non nelle comparse
export const SOTTO = ['jeans', 'pantaloni', 'tuta', 'pantaloncini', 'gonna', 'cargo'];
export const STAMPE = ['logo', 'cuore', 'stella', 'righe', 'smile', 'numero', 'fulmine'];
const PX = 128;   // pixel per unità

function rumore(ctx, w, h, colore, alfa = 0.06, n = 0.5) {   // trama del tessuto (deterministica)
  ctx.fillStyle = colore; let s = 7;
  for (let i = 0; i < w * h * n / 20; i++) {
    s = (s * 16807) % 2147483647; const x = s % w; s = (s * 16807) % 2147483647; const y = s % h;
    ctx.globalAlpha = alfa; ctx.fillRect(x, y, 2, 1);
  }
  ctx.globalAlpha = 1;
}
function cucitura(ctx, x1, y1, x2, y2, col) {
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.setLineDash([6, 5]);
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
}
function tondoRett(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

function stampa(ctx, cx, cy, s, tipo, col, col2, num = '23') {
  ctx.save(); ctx.translate(cx, cy);
  ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineJoin = 'round';
  switch (tipo) {
    case 'logo':
      ctx.font = `900 ${s * 0.46}px system-ui, "DejaVu Sans", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('CNTR', 0, 0); ctx.fillRect(-s * 0.55, s * 0.32, s * 1.1, s * 0.07); break;
    case 'cuore':
      ctx.beginPath(); ctx.moveTo(0, s * 0.35);
      ctx.bezierCurveTo(-s * 0.7, -s * 0.1, -s * 0.35, -s * 0.6, 0, -s * 0.22);
      ctx.bezierCurveTo(s * 0.35, -s * 0.6, s * 0.7, -s * 0.1, 0, s * 0.35); ctx.fill(); break;
    case 'stella':
      ctx.beginPath();
      for (let i = 0; i < 10; i++) { const r = i % 2 ? s * 0.2 : s * 0.48, a = -Math.PI / 2 + i * Math.PI / 5; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      ctx.closePath(); ctx.fill(); break;
    case 'smile':
      ctx.beginPath(); ctx.arc(0, 0, s * 0.42, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = col2; ctx.beginPath(); ctx.ellipse(-s * 0.14, -s * 0.1, s * 0.05, s * 0.09, 0, 0, 7); ctx.ellipse(s * 0.14, -s * 0.1, s * 0.05, s * 0.09, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = col2; ctx.lineWidth = s * 0.06; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, s * 0.24, 0.3, Math.PI - 0.3); ctx.stroke(); break;
    case 'numero':
      ctx.font = `900 ${s * 0.75}px system-ui, "DejaVu Sans", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = s * 0.06; ctx.strokeStyle = col2; ctx.strokeText(num, 0, 0); ctx.fillText(num, 0, 0); break;
    case 'fulmine':
      ctx.beginPath(); [[0.1, -0.5], [-0.3, 0.05], [-0.02, 0.05], [-0.12, 0.5], [0.3, -0.08], [0.02, -0.08]].forEach(([x, y]) => ctx.lineTo(x * s, y * s));
      ctx.closePath(); ctx.fill(); break;
  }
  ctx.restore();
}

// ---------- busto ----------
// canali trapuntati del piumino: ogni canale è più chiaro in alto e più scuro verso la cucitura (sembra gonfio)
function canali(ctx, w, h, c, n, fine = h) {
  const bh = fine / n;
  for (let i = 0; i < n; i++) {
    const gr = ctx.createLinearGradient(0, i * bh, 0, (i + 1) * bh);
    gr.addColorStop(0, tono(c, -0.3)); gr.addColorStop(0.3, tono(c, 0.22)); gr.addColorStop(0.55, c); gr.addColorStop(1, tono(c, -0.4));
    ctx.fillStyle = gr; ctx.fillRect(0, i * bh, w, bh);
    ctx.fillStyle = tono(c, -0.55); ctx.fillRect(0, (i + 1) * bh - 2, w, 3);
  }
}

function busto(ctx, w, h, faccia, r) {
  const so = r.sopra, c = so.colore, c2 = so.colore2 || tono(c, -0.35), scuro = tono(c, -0.28), pelle = r.pelleHex;
  const sotto = r.sotto, cp = sotto.colore;
  ctx.fillStyle = c; ctx.fillRect(0, 0, w, h);
  if (so.tipo === 'piumino' && faccia !== 'sopra' && faccia !== 'sotto') canali(ctx, w, h, c, 6, h * 0.86);
  if (so.tipo === 'maglione') {                       // trama a trecce
    ctx.strokeStyle = tono(c, -0.12); ctx.lineWidth = 3;
    for (let x = 10; x < w; x += 22) for (let y = 0; y < h; y += 16) { ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x, y + 8); ctx.lineTo(x + 6, y); ctx.stroke(); }
  }
  if (so.stampa === 'righe' && faccia !== 'sopra' && faccia !== 'sotto') {
    ctx.fillStyle = c2; for (let y = 18; y < h; y += 44) ctx.fillRect(0, y, w, 18);
  }
  rumore(ctx, w, h, '#000', 0.05);
  const front = faccia === 'davanti', back = faccia === 'dietro';
  if (faccia === 'sopra') {                             // spalle: scollo visto dall'alto
    if (so.tipo !== 'felpa' && so.tipo !== 'piumino' && so.tipo !== 'bomber') { ctx.fillStyle = pelle; tondoRett(ctx, w * 0.36, h * 0.18, w * 0.28, h * 0.64, 18); ctx.fill(); }
    if (so.tipo === 'canotta') { ctx.fillStyle = pelle; ctx.fillRect(0, 0, w * 0.2, h); ctx.fillRect(w * 0.8, 0, w * 0.2, h); }
    return;
  }
  if (faccia === 'sotto') { ctx.fillStyle = cp; ctx.fillRect(0, 0, w, h); return; }
  // vita: i pantaloni salgono sul busto (12%), con la cintura per jeans/pantaloni/cargo
  const vita = h * 0.86;
  if (sotto.tipo !== 'gonna' || true) {
    ctx.fillStyle = sotto.tipo === 'gonna' ? sotto.colore : cp; ctx.fillRect(0, vita, w, h - vita);
    if (['jeans', 'pantaloni', 'cargo'].includes(sotto.tipo)) {
      ctx.fillStyle = '#2a1d17'; ctx.fillRect(0, vita, w, h * 0.045);
      if (front) { ctx.fillStyle = '#d9b25a'; tondoRett(ctx, w / 2 - 14, vita - 2, 28, h * 0.06, 3); ctx.fill(); ctx.fillStyle = '#2a1d17'; ctx.fillRect(w / 2 - 7, vita + 3, 14, h * 0.025); }
    } else if (sotto.tipo === 'tuta' || sotto.tipo === 'pantaloncini') {
      ctx.fillStyle = tono(cp, -0.18); ctx.fillRect(0, vita, w, h * 0.04);
      if (front) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w / 2 - 8, vita + 4); ctx.lineTo(w / 2 - 12, vita + 22); ctx.moveTo(w / 2 + 8, vita + 4); ctx.lineTo(w / 2 + 12, vita + 22); ctx.stroke(); }
    }
  }
  // orlo della maglia
  ctx.fillStyle = scuro; ctx.fillRect(0, vita - 8, w, 8);
  // cuciture (2026-12-01, studio Roblox: tessuti con le impunture): sopra l'orlo e la cucitura laterale
  if (so.tipo !== 'piumino' && so.tipo !== 'bomber') {
    cucitura(ctx, 4, vita - 15, w - 4, vita - 15, tono(c, -0.32));
    if (faccia === 'destra' || faccia === 'sinistra') cucitura(ctx, w / 2, 6, w / 2, vita - 18, tono(c, -0.25));
  }
  if (so.tipo === 'felpa' || so.tipo === 'maglione') { ctx.fillStyle = tono(c, -0.12); ctx.fillRect(0, vita - 26, w, 18); ctx.strokeStyle = tono(c, -0.22); ctx.lineWidth = 2; for (let x = 4; x < w; x += 8) { ctx.beginPath(); ctx.moveTo(x, vita - 26); ctx.lineTo(x, vita - 8); ctx.stroke(); } }
  if (!front && !back) return;
  // scollo
  if (front) {
    ctx.fillStyle = pelle;
    if (so.tipo === 'tshirt' || so.tipo === 'maglione') { ctx.beginPath(); ctx.ellipse(w / 2, 0, w * 0.17, h * 0.1, 0, 0, Math.PI); ctx.fill(); ctx.strokeStyle = scuro; ctx.lineWidth = 7; ctx.stroke(); }
    if (so.tipo === 'canotta') { ctx.beginPath(); ctx.ellipse(w / 2, 0, w * 0.24, h * 0.2, 0, 0, Math.PI); ctx.fill(); ctx.fillRect(0, 0, w * 0.12, h * 0.4); ctx.fillRect(w * 0.88, 0, w * 0.12, h * 0.4); }
  }
  if (so.tipo === 'felpa') {
    if (front) {
      ctx.fillStyle = pelle; ctx.beginPath(); ctx.ellipse(w / 2, 0, w * 0.16, h * 0.08, 0, 0, Math.PI); ctx.fill();
      ctx.strokeStyle = scuro; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(w / 2, 0, w * 0.2, h * 0.11, 0, 0, Math.PI); ctx.stroke();
      // cordini
      ctx.strokeStyle = '#f4f1ea'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(w / 2 + s * 18, h * 0.1); ctx.lineTo(w / 2 + s * 22, h * 0.34); ctx.stroke(); }
      // tasca a marsupio
      ctx.fillStyle = tono(c, -0.08); ctx.beginPath();
      ctx.moveTo(w * 0.22, vita - 26); ctx.lineTo(w * 0.3, h * 0.56); ctx.lineTo(w * 0.7, h * 0.56); ctx.lineTo(w * 0.78, vita - 26); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = scuro; ctx.lineWidth = 3; ctx.stroke();
    }
  }
  if (so.tipo === 'camicia' && front) {
    ctx.fillStyle = pelle; ctx.beginPath(); ctx.moveTo(w * 0.4, 0); ctx.lineTo(w / 2, h * 0.16); ctx.lineTo(w * 0.6, 0); ctx.fill();
    ctx.fillStyle = c2; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(w / 2, h * 0.16); ctx.lineTo(w / 2 + s * w * 0.12, 0); ctx.lineTo(w / 2 + s * w * 0.26, 0); ctx.lineTo(w / 2 + s * w * 0.2, h * 0.12); ctx.closePath(); ctx.fill(); ctx.strokeStyle = scuro; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.strokeStyle = scuro; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(w / 2, h * 0.16); ctx.lineTo(w / 2, vita - 8); ctx.stroke();
    ctx.fillStyle = '#f7f3ea'; for (let y = h * 0.26; y < vita - 20; y += h * 0.15) { ctx.beginPath(); ctx.arc(w / 2 + 6, y, 4.5, 0, 7); ctx.fill(); }
    ctx.strokeStyle = scuro; ctx.strokeRect(w * 0.62, h * 0.3, w * 0.16, h * 0.14);
  }
  if (so.tipo === 'marsina' && front) {               // gilet colorato abbottonato tra i due lembi della giacca lunga
    const gi = so.colore2 || '#f2e2b0';
    ctx.fillStyle = gi; ctx.beginPath(); ctx.moveTo(w * 0.32, 0); ctx.lineTo(w * 0.68, 0); ctx.lineTo(w * 0.62, vita - 4); ctx.lineTo(w * 0.38, vita - 4); ctx.fill();
    ctx.strokeStyle = tono(gi, -0.3); ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#d9b25a'; for (let y = h * 0.2; y < vita - 10; y += h * 0.11) { ctx.beginPath(); ctx.arc(w / 2, y, 5, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#d9b25a'; ctx.lineWidth = 5;                 // galloni dorati sui bordi della giacca
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(w / 2 + s * w * 0.18, 0); ctx.lineTo(w / 2 + s * w * 0.14, vita); ctx.stroke(); }
    return;
  }
  if ((so.tipo === 'giacca' || so.tipo === 'carmagnola') && front) {
    const sotto2 = so.colore2 || '#f4f1ea';
    ctx.fillStyle = sotto2; ctx.beginPath(); ctx.moveTo(w * 0.36, 0); ctx.lineTo(w * 0.64, 0); ctx.lineTo(w * 0.56, vita - 8); ctx.lineTo(w * 0.44, vita - 8); ctx.fill();
    ctx.fillStyle = scuro; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(w / 2 + s * w * 0.14, 0); ctx.lineTo(w / 2 + s * w * 0.3, 0); ctx.lineTo(w / 2 + s * w * 0.08, h * 0.45); ctx.closePath(); ctx.fill(); }
    if (so.cravatta) {                                  // 2026-12-15, serie "la cena": la cravatta sulla camicia, nodo e punta a lancia
      const cv = so.cravatta, yP = Math.min(h * 0.44, vita - 16);
      ctx.fillStyle = cv; ctx.beginPath(); ctx.moveTo(w / 2 - 9, 3); ctx.lineTo(w / 2 + 9, 3); ctx.lineTo(w / 2 + 6, 17); ctx.lineTo(w / 2 - 6, 17); ctx.closePath(); ctx.fill();   // nodo
      ctx.beginPath(); ctx.moveTo(w / 2 - 6, 17); ctx.lineTo(w / 2 + 6, 17); ctx.lineTo(w / 2 + 13, yP - 12); ctx.lineTo(w / 2, yP); ctx.lineTo(w / 2 - 13, yP - 12); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = tono(cv, -0.4); ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = tono(cv, 0.25); ctx.lineWidth = 2.5;                  // righine regimental
      for (let y = 26; y < yP - 14; y += 13) { ctx.beginPath(); ctx.moveTo(w / 2 - 9, y + 5); ctx.lineTo(w / 2 + 9, y - 5); ctx.stroke(); }
    }
    if (so.bottoni) {                                   // 2026-12-10, reel dell'ultimo bottone: due bottoni veri
      // 'sopra' = giusto: chiuso quello alto, sotto i lembi si aprono a V. 'tutti' = sbagliato: chiuso anche quello basso,
      // il tessuto tira e fa la X di pieghe dai bottoni verso i fianchi e le spalle
      const yA = vita * 0.5, yB = vita * 0.78, tutti = so.bottoni === 'tutti';
      ctx.fillStyle = sotto2; ctx.beginPath(); ctx.moveTo(w / 2, yA + 6);
      if (tutti) { ctx.lineTo(w * 0.47, vita - 8); ctx.lineTo(w * 0.53, vita - 8); } else { ctx.lineTo(w * 0.3, vita - 8); ctx.lineTo(w * 0.7, vita - 8); }
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = scuro; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w / 2, yA); ctx.lineTo(tutti ? w * 0.47 : w * 0.3, vita - 8); ctx.moveTo(w / 2, yA); ctx.lineTo(tutti ? w * 0.53 : w * 0.7, vita - 8); ctx.stroke();
      if (tutti) {
        ctx.lineCap = 'round';
        for (const [x0, y0, x1, y1, lw] of [[0.5, yB, 0.08, vita * 0.98, 5], [0.5, yB, 0.92, vita * 0.98, 5], [0.5, yB, 0.14, yB - vita * 0.22, 4], [0.5, yB, 0.86, yB - vita * 0.22, 4],
          [0.5, yA, 0.18, yA - vita * 0.2, 3], [0.5, yA, 0.82, yA - vita * 0.2, 3], [0.5, yB, 0.3, vita - 6, 3], [0.5, yB, 0.7, vita - 6, 3]]) {
          for (const [col, k, dy] of [['rgba(255,255,255,0.32)', 1.0, -4], [tono(c, -0.55), 1.6, 0]]) {      // luce sopra, ombra sotto: la piega in rilievo
            ctx.strokeStyle = col; ctx.lineWidth = lw * k; ctx.beginPath(); ctx.moveTo(w * x0, y0 + dy); ctx.quadraticCurveTo(w * (x0 + x1) / 2, (y0 + y1) / 2 + 6 + dy, w * x1, y1 + dy); ctx.stroke();
          }
        }
        ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 3;
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(w / 2 + s * 10, yB + 4); ctx.quadraticCurveTo(w / 2 + s * w * 0.2, yB + 20, w / 2 + s * w * 0.4, vita - 4); ctx.stroke(); }
      }
      for (const [y, chiuso] of [[yA, true], [yB, tutti]]) {
        ctx.fillStyle = '#1c1c1e'; ctx.beginPath(); ctx.arc(chiuso ? w / 2 : w * 0.34, y, 7, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc((chiuso ? w / 2 : w * 0.34) - 2, y - 2, 2.5, 0, 7); ctx.fill();
      }
    } else { ctx.fillStyle = '#2b2b2b'; ctx.beginPath(); ctx.arc(w * 0.6, h * 0.62, 5, 0, 7); ctx.fill(); }
    if (so.stampa) stampa(ctx, w / 2, h * 0.3, w * 0.14, so.stampa === 'righe' ? 'logo' : so.stampa, c, sotto2);
    return;
  }
  if (so.tipo === 'bomber') {                          // MA-1: sbuffo sopra la fascia a coste, zip, tasche con la patta
    const rib = c2;
    ctx.fillStyle = rib; ctx.fillRect(0, vita - 30, w, 26);
    ctx.strokeStyle = tono(rib, -0.25); ctx.lineWidth = 2; for (let x = 3; x < w; x += 7) { ctx.beginPath(); ctx.moveTo(x, vita - 30); ctx.lineTo(x, vita - 4); ctx.stroke(); }
    const gr = ctx.createLinearGradient(0, vita - 62, 0, vita - 30); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.10)'); gr.addColorStop(1, 'rgba(0,0,0,0.28)');
    ctx.fillStyle = gr; ctx.fillRect(0, vita - 62, w, 32);                    // lo sbuffo che ricade sulla fascia
    ctx.strokeStyle = tono(c, -0.22); ctx.lineWidth = 2.5; ctx.globalAlpha = 0.55;
    for (const [x0, y0, x1, y1] of [[0.12, 0.62, 0.3, 0.7], [0.7, 0.7, 0.88, 0.62], [0.15, 0.3, 0.32, 0.36], [0.68, 0.36, 0.86, 0.3]]) { ctx.beginPath(); ctx.moveTo(w * x0, h * y0); ctx.quadraticCurveTo(w * (x0 + x1) / 2, h * (y0 + y1) / 2 + 6, w * x1, h * y1); ctx.stroke(); }
    ctx.globalAlpha = 1;
    if (front) {
      ctx.fillStyle = '#2b2d2a'; ctx.fillRect(w / 2 - 4, 0, 8, vita - 30);
      ctx.fillStyle = '#c9ccd2'; tondoRett(ctx, w / 2 - 6, h * 0.08, 12, 18, 3); ctx.fill();
      ctx.strokeStyle = '#c9ccd2'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(w / 2, h * 0.08 + 26, 6, 0, 7); ctx.stroke();
      if (!so.rovescio) for (const sx of [-1, 1]) {
        ctx.save(); ctx.translate(w / 2 + sx * w * 0.26, h * 0.6); ctx.rotate(sx * -0.38);
        ctx.fillStyle = tono(c, -0.1); tondoRett(ctx, -w * 0.12, -10, w * 0.24, 22, 4); ctx.fill();
        ctx.strokeStyle = tono(c, -0.35); ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#c9ccd2'; ctx.beginPath(); ctx.arc(0, 4, 3.5, 0, 7); ctx.fill(); ctx.restore();
      }
    }
    return;
  }
  if (so.tipo === 'piumino' && front) {                 // zip centrale col cursore
    ctx.fillStyle = '#1a1a1c'; ctx.fillRect(w / 2 - 4, 0, 8, vita - 8);
    ctx.fillStyle = '#c9ccd2'; tondoRett(ctx, w / 2 - 7, h * 0.05, 14, 24, 3); ctx.fill();
    return;
  }
  if (so.tipo === 'tuta' && front) {
    ctx.strokeStyle = '#d9d9d9'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, vita - 8); ctx.stroke();
    ctx.fillStyle = c2; ctx.fillRect(w * 0.34, 0, w * 0.32, h * 0.07);
    ctx.fillStyle = '#e8e8e8'; tondoRett(ctx, w / 2 - 5, h * 0.08, 10, 22, 3); ctx.fill();
  }
  if (so.stampa && so.stampa !== 'righe' && front && so.tipo !== 'camicia') {
    stampa(ctx, w / 2, so.tipo === 'felpa' ? h * 0.33 : h * 0.42, w * 0.34, so.stampa, so.colore2 || '#ffffff', c, so.numero);
  }
  if (back && so.stampa === 'numero') stampa(ctx, w / 2, h * 0.42, w * 0.5, 'numero', so.colore2 || '#fff', c, so.numero);
}

// ---------- braccio ----------
function braccio(ctx, w, h, faccia, r, lato) {
  const so = r.sopra, c = so.colore, c2 = so.colore2 || tono(c, -0.35), pelle = r.pelleHex, scuro = tono(c, -0.28);
  ctx.fillStyle = pelle; ctx.fillRect(0, 0, w, h);
  if (faccia === 'sotto') return;
  const lunga = ['felpa', 'camicia', 'giacca', 'tuta', 'maglione', 'piumino', 'bomber', 'marsina', 'carmagnola'].includes(so.tipo);
  const fine = so.tipo === 'canotta' ? 0 : lunga ? h * 0.82 : h * 0.36;
  if (faccia === 'sopra') { if (fine) { ctx.fillStyle = c; ctx.fillRect(0, 0, w, h); } return; }
  if (so.tipo === 'marsina' && faccia !== 'sotto') {   // paramano largo rivoltato, gallone e pizzo che esce dal polso
    ctx.fillStyle = c; ctx.fillRect(0, 0, w, fine); rumore(ctx, w, fine, '#000', 0.04);
    ctx.fillStyle = so.colore2 || '#f2e2b0'; ctx.fillRect(0, fine - 46, w, 46);
    ctx.fillStyle = '#d9b25a'; ctx.fillRect(0, fine - 50, w, 6);
    ctx.fillStyle = '#f8f5ee'; ctx.fillRect(0, fine, w, 14); for (let x = 0; x < w; x += 12) { ctx.beginPath(); ctx.arc(x + 6, fine + 14, 6, 0, Math.PI); ctx.fill(); }
    return;
  }
  if (!fine) return;
  ctx.fillStyle = c; ctx.fillRect(0, 0, w, fine);
  if (so.tipo === 'piumino') canali(ctx, w, h, c, 5, fine - 16);
  if (so.stampa === 'righe') { ctx.fillStyle = c2; for (let y = 18; y < fine; y += 44) ctx.fillRect(0, y, w, 18); }
  rumore(ctx, w, fine, '#000', 0.05);
  ctx.fillStyle = scuro; ctx.fillRect(0, fine - (lunga ? 16 : 8), w, lunga ? 16 : 8);   // polsino / orlo
  if (so.tipo !== 'piumino') cucitura(ctx, 3, fine - (lunga ? 24 : 14), w - 3, fine - (lunga ? 24 : 14), tono(c, -0.32));
  if (so.tipo === 'tuta') {                              // doppia riga sul lato esterno
    const esterno = (lato < 0 && faccia === 'sinistra') || (lato > 0 && faccia === 'destra');
    if (esterno) { ctx.fillStyle = c2; ctx.fillRect(w * 0.2, 0, w * 0.18, fine - 16); ctx.fillRect(w * 0.55, 0, w * 0.18, fine - 16); }
  }
  if (so.tipo === 'giacca' || so.tipo === 'camicia') { ctx.fillStyle = tono(c, -0.12); ctx.fillRect(0, fine - 28, w, 12); }
  if (so.tipo === 'bomber') {                          // polsino a coste alto, pieghe a fisarmonica, taschino portapenne a sinistra
    ctx.fillStyle = c2; ctx.fillRect(0, fine - 26, w, 26); ctx.strokeStyle = tono(c2, -0.25); ctx.lineWidth = 2; for (let x = 3; x < w; x += 7) { ctx.beginPath(); ctx.moveTo(x, fine - 26); ctx.lineTo(x, fine); ctx.stroke(); }
    ctx.strokeStyle = tono(c, -0.25); ctx.globalAlpha = 0.5; ctx.lineWidth = 2.5; for (let y = fine - 70; y < fine - 30; y += 12) { ctx.beginPath(); ctx.moveTo(2, y); ctx.quadraticCurveTo(w / 2, y + 7, w - 2, y); ctx.stroke(); } ctx.globalAlpha = 1;
    const esterno = (lato > 0 && faccia === 'destra') || (lato > 0 && faccia === 'davanti');
    if (esterno && !so.rovescio) {
      ctx.fillStyle = tono(c, -0.08); tondoRett(ctx, w * 0.2, h * 0.14, w * 0.6, h * 0.2, 5); ctx.fill(); ctx.strokeStyle = tono(c, -0.35); ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#2b2d2a'; ctx.fillRect(w * 0.25, h * 0.15, w * 0.5, 4);
      ctx.fillStyle = tono(c, -0.3); for (const k of [0.32, 0.5, 0.68]) ctx.fillRect(w * k - 3, h * 0.08, 6, h * 0.07);
    }
  }
}

// ---------- gamba ----------
function gamba(ctx, w, h, faccia, r, lato) {
  const so = r.sotto, c = so.colore, c2 = so.colore2 || '#ffffff', pelle = r.pelleHex, scuro = tono(c, -0.3);
  ctx.fillStyle = pelle; ctx.fillRect(0, 0, w, h);
  if (faccia === 'sotto') { ctx.fillStyle = '#333'; ctx.fillRect(0, 0, w, h); return; }
  if (so.tipo === 'gonna') return;                         // le gambe restano pelle (o calze), la gonna è 3D
  const fine = so.tipo === 'pantaloncini' ? h * (so.lungo ? 0.62 : so.corti ? 0.2 : 0.42) : so.tipo === 'culotte' ? h * 0.52 : h;
  if (faccia === 'sopra') { ctx.fillStyle = c; ctx.fillRect(0, 0, w, h); return; }
  if (so.tipo === 'culotte') {                           // calze di seta dal ginocchio in giù, con un filo di lucido
    const cz = so.calze || '#f3efe6', gc = ctx.createLinearGradient(0, 0, w, 0);
    gc.addColorStop(0, tono(cz, -0.1)); gc.addColorStop(0.45, tono(cz, 0.08)); gc.addColorStop(1, tono(cz, -0.14));
    ctx.fillStyle = gc; ctx.fillRect(0, fine, w, h - fine);
  }
  ctx.fillStyle = c; ctx.fillRect(0, 0, w, fine);
  if (so.righe && faccia !== 'sotto') { ctx.fillStyle = c2; for (let x = 6; x < w; x += 26) ctx.fillRect(x, 0, 11, fine); }
  if (so.tipo === 'culotte') {                           // seta lucida: riflesso sulla coscia, fascia al ginocchio coi bottoni
    const gl = ctx.createLinearGradient(0, 0, w, 0); gl.addColorStop(0, 'rgba(255,255,255,0)'); gl.addColorStop(0.5, 'rgba(255,255,255,0.22)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gl; ctx.fillRect(0, 0, w, fine - 16);
    ctx.fillStyle = tono(c, -0.22); ctx.fillRect(0, fine - 18, w, 18);
    const esterno = (lato < 0 && faccia === 'sinistra') || (lato > 0 && faccia === 'destra');
    if (esterno) { ctx.fillStyle = '#d9b25a'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(w * 0.5, fine - 26 - k * 22, 4.5, 0, 7); ctx.fill(); } }
    if (faccia === 'davanti') { ctx.fillStyle = '#e6e8ec'; ctx.fillRect(w * 0.38, fine - 16, w * 0.24, 14); ctx.fillStyle = tono(c, -0.22); ctx.fillRect(w * 0.44, fine - 12, w * 0.12, 6); }   // fibbia d'argento
    return;
  }
  if (so.tipo === 'jeans') {
    rumore(ctx, w, fine, '#ffffff', 0.09, 1.2); rumore(ctx, w, fine, '#000', 0.08, 1);
    ctx.strokeStyle = tono(c, 0.25); ctx.globalAlpha = 0.35; ctx.lineWidth = 2;
    for (let y = 0; y < fine; y += 5) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y + 6); ctx.stroke(); }
    ctx.globalAlpha = 1;
    if (faccia === 'davanti') {
      cucitura(ctx, lato < 0 ? w * 0.85 : w * 0.15, 0, lato < 0 ? w * 0.6 : w * 0.4, h * 0.16, '#d9a441');
      // sbiaditura sulle cosce e sul ginocchio
      const g = ctx.createRadialGradient(w / 2, h * 0.45, 4, w / 2, h * 0.45, w * 0.6);
      g.addColorStop(0, 'rgba(255,255,255,0.18)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    }
    if (faccia === 'destra' || faccia === 'sinistra') cucitura(ctx, w / 2, 0, w / 2, fine, '#d9a441');
    ctx.fillStyle = tono(c, 0.12); ctx.fillRect(0, fine - 22, w, 22); ctx.fillStyle = scuro; ctx.fillRect(0, fine - 22, w, 3);   // risvolto
  } else if (so.tipo === 'pantaloni' || so.tipo === 'cargo') {
    rumore(ctx, w, fine, '#000', 0.05);
    if (faccia === 'davanti') { ctx.strokeStyle = scuro; ctx.lineWidth = 2; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(w / 2, h * 0.1); ctx.lineTo(w / 2, fine); ctx.stroke(); ctx.globalAlpha = 1; }
    if (so.tipo === 'cargo' && ((lato < 0 && faccia === 'sinistra') || (lato > 0 && faccia === 'destra'))) {
      ctx.fillStyle = tono(c, -0.1); tondoRett(ctx, w * 0.12, h * 0.38, w * 0.76, h * 0.22, 6); ctx.fill();
      ctx.strokeStyle = scuro; ctx.lineWidth = 3; ctx.stroke(); ctx.fillRect(w * 0.12, h * 0.38, w * 0.76, h * 0.05);
    }
  } else if (so.tipo === 'tuta' || so.tipo === 'pantaloncini') {
    rumore(ctx, w, fine, '#000', 0.04);
    const esterno = (lato < 0 && faccia === 'sinistra') || (lato > 0 && faccia === 'destra');
    if (esterno) { ctx.fillStyle = c2; ctx.fillRect(w * 0.18, 0, w * 0.16, fine); ctx.fillRect(w * 0.5, 0, w * 0.16, fine); }
    if (so.tipo === 'tuta') { ctx.fillStyle = scuro; ctx.fillRect(0, fine - 18, w, 18); }
    else { ctx.fillStyle = scuro; ctx.fillRect(0, fine - 8, w, 8); }
  }
}

function seiFacce(THREE, wu, hu, du, fn, ex = {}) {
  const dim = { destra: [du, hu], sinistra: [du, hu], sopra: [wu, du], sotto: [wu, du], davanti: [wu, hu], dietro: [wu, hu] };
  return FACCE.map((f) => {
    const [a, b] = dim[f];
    return plastica(THREE, '#ffffff', { map: tela(THREE, Math.round(a * PX), Math.round(b * PX), (ctx, w, h) => fn(ctx, w, h, f)), ...ex });
  });
}

export function materialiVestiti(THREE, r, M) {
  const lucido = r.sopra.tipo === 'piumino' ? { roughness: 0.3 } : r.sopra.tipo === 'bomber' ? { roughness: 0.42, ...(r.sopra.rovescio ? { emissive: r.sopra.colore, emissiveIntensity: 0.12 } : {}) } : {};     // il nylon del piumino luccica
  return {
    busto: seiFacce(THREE, M.busto.w, M.busto.h, M.busto.d, (c, w, h, f) => busto(c, w, h, f, r), lucido),
    braccio: { s: seiFacce(THREE, M.braccio.w, M.braccio.h, M.braccio.d, (c, w, h, f) => braccio(c, w, h, f, r, -1), lucido),
               d: seiFacce(THREE, M.braccio.w, M.braccio.h, M.braccio.d, (c, w, h, f) => braccio(c, w, h, f, r, 1), lucido) },
    gamba: { s: seiFacce(THREE, M.gamba.w, M.gamba.h, M.gamba.d, (c, w, h, f) => gamba(c, w, h, f, r, -1)),
             d: seiFacce(THREE, M.gamba.w, M.gamba.h, M.gamba.d, (c, w, h, f) => gamba(c, w, h, f, r, 1)) },
  };
}

// Pezzi 3D dei vestiti: cappuccio della felpa (dietro il collo), gonna a campana sui fianchi, zaino
export function pezziVestiti(THREE, r, av) {
  const out = [];
  if (r.sopra.tipo === 'felpa') {
    const col = tono(r.sopra.colore, -0.06);
    const g = new THREE.TorusGeometry(0.5, 0.2, 12, 24, Math.PI);
    const m = new THREE.Mesh(g, plastica(THREE, col));
    m.rotation.set(-Math.PI / 2 + 0.25, 0, Math.PI); m.position.set(0, 2.05, -0.28); m.scale.set(1.25, 1, 0.9);
    av.busto.add(m); out.push(m);
  }
  if (r.sopra.tipo === 'piumino') {                    // collo alto imbottito intorno al collo
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.17, 14, 32), plastica(THREE, r.sopra.colore, { roughness: 0.3 }));
    m.rotation.x = Math.PI / 2; m.scale.set(1.15, 0.85, 1.6); m.position.set(0, 2.08, 0); m.castShadow = true;
    av.busto.add(m); out.push(m);
  }
  if (r.sopra.tipo === 'bomber') {                     // collo a coste del MA-1
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.13, 10, 32), plastica(THREE, r.sopra.colore2 || tono(r.sopra.colore, -0.35), { roughness: 0.95 }));
    m.rotation.x = Math.PI / 2; m.scale.set(1.15, 0.85, 1.35); m.position.set(0, 2.06, 0); m.castShadow = true; m.userData.vestito = true;
    av.busto.add(m); out.push(m);
  }
  if (r.sopra.tipo === 'marsina') {                   // falde della giacca lunga (aperte davanti) e jabot di pizzo al collo
    const fg = new THREE.CylinderGeometry(1.1, 1.3, 1.3, 32, 1, true, Math.PI * 0.3, Math.PI * 1.4);
    const f = new THREE.Mesh(fg, plastica(THREE, r.sopra.colore, { side: THREE.DoubleSide, roughness: 0.5 }));
    f.scale.z = 0.64; f.position.set(0, -0.52, 0); f.castShadow = true; av.anca.add(f); out.push(f);
    const pizzo = plastica(THREE, '#fbf8f1', { roughness: 0.8 });
    for (let i = 0; i < 3; i++) { const j = new THREE.Mesh(new THREE.ConeGeometry(0.2 - i * 0.03, 0.34, 10, 1, true), pizzo); j.position.set(0, 1.86 - i * 0.2, 0.53); j.rotation.x = -0.5; av.busto.add(j); out.push(j); }
  }
  if (r.sotto.tipo === 'pantaloncini' && r.sotto.lungo) {   // pantaloncini da basket larghi (2026-12-05): un guscio più largo
    const so = r.sotto, raso = plastica(THREE, so.colore, { roughness: 0.38 }), bordo = plastica(THREE, so.colore2 || '#ffffff', { roughness: 0.4 });
    for (const [lato, gr] of [[-1, av.gambaS], [1, av.gambaD]]) {
      const m = new THREE.Mesh(boxTondo(THREE, 1.16, 1.3, 1.18, 0.1), raso); m.position.set(lato * 0.03, -0.62, 0); m.castShadow = true; gr.add(m); out.push(m);
      const fascia = new THREE.Mesh(boxTondo(THREE, 0.05, 1.26, 0.34, 0.02), bordo); fascia.position.set(lato * 0.6, -0.62, 0); gr.add(fascia); out.push(fascia);
      const orlo = new THREE.Mesh(boxTondo(THREE, 1.2, 0.1, 1.22, 0.04), bordo); orlo.position.set(lato * 0.03, -1.24, 0); gr.add(orlo); out.push(orlo);
    }
  }
  if (r.sotto.tipo === 'gonna') {
    const g = new THREE.CylinderGeometry(1.08, 1.4, 1.0, 32, 1, false);
    const m = new THREE.Mesh(g, plastica(THREE, r.sotto.colore));
    m.scale.z = 0.62; m.position.set(0, -0.35, 0); av.anca.add(m); out.push(m);
    const orlo = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.04, 6, 40), plastica(THREE, tono(r.sotto.colore, -0.3)));
    orlo.rotation.x = Math.PI / 2; orlo.scale.y = 0.62; orlo.position.y = -0.85; av.anca.add(orlo); out.push(orlo);
  }
  return out;
}
