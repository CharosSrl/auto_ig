// Scritte dipinte su cartelli, etichette, riviste, insegne e timbri dei reel 3D: UNA sola classe per tutte.
// Antonio, 2026-12-05: "i testi a volte vanno out of border e i cartelli sono praticamente vuoti… voglio che abbiano
// una classe solo loro per non ripetere mai più questi errori".
//
// Regole che la classe garantisce da sola (non si scrive più c.fillText a mano su un cartello):
//   1. il testo sta SEMPRE dentro il suo riquadro: va a capo sulle parole, il corpo scende dal massimo al minimo,
//      se non basta si stringe in orizzontale (fino al 72 %) e, solo come ultima spiaggia, l'ultima riga finisce
//      con "…". In ogni caso il disegno è ritagliato sul riquadro: niente esce dal bordo, mai.
//   2. ogni volta che deve stringere o troncare lascia un avviso in window.avvisiScritte: il build lo stampa come
//      "avviso scritta: …" e va sistemato (testo più corto nel copione) prima di consegnare.
//   3. un cartello non è mai vuoto: Riempi.* disegna righe di testo finte, codice a barre, prezzo, numero, figura,
//      così riviste, etichette e cartellini sembrano veri anche con un titolo di due parole.
//
//   const s = new Scritta(c, 'rivista');
//   s.scrivi('Primo uomo in copertina', { x, y, w, h }, { max: 90, min: 28, righe: 3, colore: '#111' });

const SANS = 'system-ui, "DejaVu Sans", sans-serif';
export const FONT = { sans: SANS, serif: 'Georgia, "DejaVu Serif", serif', corsivo: '"Brush Script MT", "Segoe Script", cursive' };

const AVVISI = (globalThis.avvisiScritte = globalThis.avvisiScritte || []);
function avvisa(msg) { if (!AVVISI.includes(msg)) AVVISI.push(msg); }

export class Scritta {
  /** c: contesto 2D della tela; nome: chi la usa (finisce negli avvisi: "rivista", "cartellino"…) */
  constructor(c, nome = 'scritta', { famiglia = SANS, peso = 900 } = {}) {
    this.c = c; this.nome = nome; this.famiglia = famiglia; this.peso = peso;
  }

  font(fs, peso = this.peso, famiglia = this.famiglia, stile = '') {
    this.c.font = `${stile ? stile + ' ' : ''}${peso} ${Math.round(fs)}px ${famiglia}`;
  }

  // a capo sulle parole con larghezza w; una parola più larga di w resta da sola sulla sua riga
  aCapo(parole, w) {
    const out = []; let cur = '';
    for (const p of parole) {
      const prova = cur ? cur + ' ' + p : p;
      if (cur && this.c.measureText(prova).width > w) { out.push(cur); cur = p; } else cur = prova;
    }
    if (cur) out.push(cur);
    return out;
  }

  /** Trova il corpo più grande che fa stare il testo nel riquadro. -> {righe, fs, sx, larghe} senza disegnare. */
  impagina(testo, box, o = {}) {
    const { max = box.h, min = 12, righe: nMax = 3, interlinea = 1.1, peso = this.peso, famiglia = this.famiglia, stile = '' } = o;
    const parole = String(testo).trim().split(/\s+/).filter(Boolean);
    if (!parole.length) return { righe: [], fs: max, sx: 1 };
    for (let fs = Math.min(max, box.h); fs >= min; fs -= Math.max(1, fs * 0.04)) {
      this.font(fs, peso, famiglia, stile);
      const r = this.aCapo(parole, box.w);
      const alto = fs * (1 + interlinea * (r.length - 1));
      if (r.length <= nMax && alto <= box.h && r.every((x) => this.c.measureText(x).width <= box.w)) return { righe: r, fs, sx: 1 };
    }
    // al minimo non ci sta: si stringe in orizzontale, poi si tronca. Sempre con avviso.
    const fs = Math.min(min, box.h); this.font(fs, peso, famiglia, stile);
    const nRighe = Math.max(1, Math.min(nMax, Math.floor((box.h / fs - 1) / interlinea) + 1));
    let r = this.aCapo(parole, box.w / 0.72);
    if (r.length > nRighe) {
      const resto = r.slice(nRighe - 1).join(' ');
      r = r.slice(0, nRighe - 1);
      let ult = resto; while (ult.length > 1 && this.c.measureText(ult + '…').width > box.w / 0.72) ult = ult.slice(0, -1);
      r.push(ult.trimEnd() + '…');
      avvisa(`${this.nome}: "${testo}" non ci sta, tagliato in "${r.join(' ')}": accorcia il testo`);
    }
    const larga = Math.max(...r.map((x) => this.c.measureText(x).width));
    const sx = Math.max(0.72, Math.min(1, box.w / larga));
    if (sx < 1) avvisa(`${this.nome}: "${testo}" stretto al ${Math.round(sx * 100)} %: meglio un testo più corto`);
    return { righe: r, fs, sx };
  }

  /** Disegna il testo dentro {x, y, w, h}. o: max, min, righe, interlinea, allinea (center|left|right),
   *  verticale (middle|top|bottom), colore (o gradiente), contorno {colore, spessore}, ombra {colore, dx, dy},
   *  maiuscolo, peso, famiglia, stile ('italic'), spaziatura (px tra le lettere). -> {righe, fs} */
  scrivi(testo, box, o = {}) {
    const c = this.c;
    if (testo == null || testo === '') return { righe: [], fs: 0 };
    const t = o.maiuscolo ? String(testo).toUpperCase() : String(testo);
    const { interlinea = 1.1, allinea = 'center', verticale = 'middle', peso = this.peso, famiglia = this.famiglia, stile = '' } = o;
    if (o.spaziatura) try { c.letterSpacing = `${o.spaziatura}px`; } catch { /* browser vecchi */ }
    const { righe, fs, sx } = this.impagina(t, box, o);
    this.font(fs, peso, famiglia, stile);
    const alto = fs * (1 + interlinea * (righe.length - 1));
    let y0 = verticale === 'top' ? box.y + fs / 2 : verticale === 'bottom' ? box.y + box.h - alto + fs / 2 : box.y + (box.h - alto) / 2 + fs / 2;
    const x = allinea === 'left' ? box.x : allinea === 'right' ? box.x + box.w : box.x + box.w / 2;
    c.save();
    c.beginPath(); c.rect(box.x - 2, box.y - 2, box.w + 4, box.h + 4); c.clip();       // garanzia finale: niente fuori dal bordo
    c.textAlign = allinea; c.textBaseline = 'middle';
    righe.forEach((r, i) => {
      const y = y0 + i * fs * interlinea + fs * 0.04;
      c.save(); c.translate(x, y); c.scale(sx, 1);
      if (o.ombra) { c.fillStyle = o.ombra.colore || 'rgba(0,0,0,0.35)'; c.fillText(r, o.ombra.dx ?? 3, o.ombra.dy ?? 4); }
      if (o.contorno) { c.lineJoin = 'round'; c.lineWidth = o.contorno.spessore || fs * 0.12; c.strokeStyle = o.contorno.colore || '#1d1420'; c.strokeText(r, 0, 0); }
      c.fillStyle = o.colore || '#1d1420'; c.fillText(r, 0, 0);
      c.restore();
    });
    c.restore();
    if (o.spaziatura) try { c.letterSpacing = '0px'; } catch { /* */ }
    return { righe, fs };
  }
}

/** Scorciatoia: una riga sola che riempie il riquadro (insegne, timbri, testate). */
export function scriviRiga(c, nome, testo, box, o = {}) { return new Scritta(c, nome).scrivi(testo, box, { righe: 1, ...o }); }

// ---------------------------------------------------------------------------------------- riempitivi
// Perché un cartello non sembri mai vuoto: dettagli finti ma credibili, piccoli e in secondo piano.
export const Riempi = {
  /** righe di testo finte (barrette grigie di lunghezza diversa), come le colonne di un giornale */
  righe(c, { x, y, w, h }, { colore = 'rgba(29,20,32,0.28)', passo = 14, spessore = 6, seme = 7 } = {}) {
    let s = seme;
    const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    c.save(); c.fillStyle = colore;
    for (let yy = y; yy + spessore <= y + h; yy += passo) {
      const ultima = yy + passo * 2 > y + h || r() < 0.15;
      c.fillRect(x, yy, w * (ultima ? 0.45 + r() * 0.3 : 0.86 + r() * 0.14), spessore);
    }
    c.restore();
  },
  /** codice a barre con le cifre sotto */
  barre(c, { x, y, w, h }, { colore = '#1d1420', seme = 3 } = {}) {
    let s = seme; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    c.save(); c.fillStyle = '#ffffff'; c.fillRect(x, y, w, h); c.fillStyle = colore;
    const hb = h * 0.72; let xx = x + w * 0.06;
    while (xx < x + w * 0.94) { const l = 1 + Math.floor(r() * 3) * (w / 110); c.fillRect(xx, y + h * 0.06, l, hb); xx += l + (1 + r() * 2) * (w / 110); }
    c.restore();
    new Scritta(c, 'barre', { peso: 500 }).scrivi('8 012345 678901', { x: x + w * 0.04, y: y + h * 0.8, w: w * 0.92, h: h * 0.19 }, { righe: 1, colore });
  },
  /** figura stilizzata in copertina (testa e spalle in controluce), quando non c'è una foto 3D */
  figura(c, { x, y, w, h }, { colore = '#1d1420', sfondo = ['#f2c6b6', '#c98d9b'] } = {}) {
    c.save();
    const gr = c.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, sfondo[0]); gr.addColorStop(1, sfondo[1]);
    c.fillStyle = gr; c.fillRect(x, y, w, h);
    const cx = x + w / 2, rt = Math.min(w, h) * 0.17;
    c.fillStyle = colore;
    c.beginPath(); c.ellipse(cx, y + h * 0.36, rt * 0.86, rt, 0, 0, Math.PI * 2); c.fill();                       // testa
    c.beginPath(); c.moveTo(cx - rt * 0.42, y + h * 0.36 + rt * 0.8); c.lineTo(cx + rt * 0.42, y + h * 0.36 + rt * 0.8);
    c.lineTo(cx + rt * 0.5, y + h * 0.62); c.lineTo(cx - rt * 0.5, y + h * 0.62); c.fill();                          // collo
    c.beginPath(); c.moveTo(x + w * 0.08, y + h); c.bezierCurveTo(x + w * 0.1, y + h * 0.68, cx - rt * 2, y + h * 0.6, cx, y + h * 0.6);
    c.bezierCurveTo(cx + rt * 2, y + h * 0.6, x + w * 0.9, y + h * 0.68, x + w * 0.92, y + h); c.closePath(); c.fill(); // spalle
    c.restore();
  },
  /** pallino del prezzo o del numero ("N° 12", "€ 4,90") */
  bollino(c, testo, cx, cy, r, { sfondo = '#e0332b', colore = '#ffffff' } = {}) {
    c.save(); c.fillStyle = sfondo; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill(); c.restore();
    new Scritta(c, 'bollino').scrivi(testo, { x: cx - r * 0.72, y: cy - r * 0.6, w: r * 1.44, h: r * 1.2 }, { righe: 2, colore });
  },
};
