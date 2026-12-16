// PRESET blocchi — ambienti low-poly a colori pieni (città, aula, cameretta, negozio, parco, tg).
//   const set = creaAmbiente(THREE, scene, renderer, 'citta', {insegna:'CNTR'})
//   set.gruppo, set.posti = {centro, sinistra, destra, ...} (dove mettere i personaggi), set.aggiorna(t)
// I personaggi stanno intorno all'origine e guardano verso +z (verso la camera).
import { boxTondo, plastica, tono, tela, rnd } from './geometria.js';
import { Scritta } from './scritte.js';

export const AMBIENTI = ['citta', 'aula', 'cameretta', 'negozio', 'parco', 'tg', 'montagna', 'laboratorio', 'macro', 'quiz', 'nave', 'fabbrica', 'pista', 'bosco', 'base', 'parigi', 'ufficio', 'londra', 'kingston', 'newyork', 'deposito', 'palazzetto', 'maui', 'sanfrancisco', 'spogliatoio', 'pagoda', 'colloquio', 'matrimonio', 'metgala', 'casaLei'];

function luci(THREE, scene, renderer, { cielo = '#9fd3ff', terra = '#7cbf5a', sole = 2.6, caldo = false } = {}) {
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const hemi = new THREE.HemisphereLight(cielo, terra, 1.35);
  const sun = new THREE.DirectionalLight(caldo ? '#ffe6c8' : '#fff6e6', sole);
  sun.position.set(14, 26, 18); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.03; sun.shadow.radius = 3;
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 110 });
  const fill = new THREE.DirectionalLight('#dfe9ff', 0.55); fill.position.set(-12, 8, 14);
  scene.add(hemi, sun, sun.target, fill);
  return { hemi, sun, fill };
}

const P = (THREE, c, ex) => plastica(THREE, c, ex);
const PI = Math.PI, sin = Math.sin, cos = Math.cos;
function cubo(THREE, g, w, h, d, c, x, y, z, { r = 0.06, ex, ombra = true } = {}) {
  const m = new THREE.Mesh(r ? boxTondo(THREE, w, h, d, r, 2) : new THREE.BoxGeometry(w, h, d), Array.isArray(c) || (c && c.isMaterial) ? c : P(THREE, c, ex));
  m.position.set(x, y, z); m.castShadow = ombra; m.receiveShadow = true; g.add(m); return m;
}
function pavimento(THREE, g, w, d, c, y = 0, tex) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), P(THREE, c, tex ? { map: tex } : {}));
  m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; g.add(m); return m;
}
// Prato vero invece del verde piatto (palestra 2026-12-03: nei dettagli a terra metà schermo era un verde tutto
// uguale). Macchie larghe più chiare e più scure + fili d'erba corti, in tinta col colore del set; si ripete ogni
// `passo` unità. `ciuffi` aggiunge ciuffi 3D bassi (instanziati, leggeri) fuori dal centro della scena.
function texErba(THREE, col, passo = 7, seme = 3) {
  const t = tela(THREE, 512, 512, (c, w, h) => {
    c.fillStyle = col; c.fillRect(0, 0, w, h); const r = rnd(seme);
    for (let i = 0; i < 26; i++) {                                    // macchie: si ripetono anche ai bordi (tile)
      const x = r() * w, y = r() * h, rr = 40 + r() * 90, k = (r() - 0.5) * 0.16;
      for (const [dx, dy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) {
        const gr = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, rr);
        gr.addColorStop(0, tono(col, k)); gr.addColorStop(1, tono(col, k) + '00'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      }
    }
    c.lineCap = 'round';
    for (let i = 0; i < 2600; i++) {                                  // fili d'erba
      const x = r() * w, y = r() * h, l = 5 + r() * 9, a = -Math.PI / 2 + (r() - 0.5) * 0.9;
      c.strokeStyle = tono(col, (r() - 0.55) * 0.34); c.lineWidth = 1.2 + r() * 1.4;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(400 / passo, 400 / passo); t.anisotropy = 8; return t;
}
function prato(THREE, g, col, opz = {}) {
  const m = pavimento(THREE, g, 400, 400, '#ffffff', 0, texErba(THREE, col, opz.passo, opz.seme));
  if (opz.ciuffi !== false) ciuffi(THREE, g, col, opz);
  return m;
}
function ciuffi(THREE, g, col, { n = 520, da = 4.5, a = 34, evita = () => false, seme = 7 } = {}) {
  const r = rnd(seme), pos = [];
  for (let k = 0; pos.length < n && k < n * 8; k++) {
    const ang = r() * Math.PI * 2, d = da + Math.sqrt(r()) * (a - da), x = Math.cos(ang) * d, z = Math.sin(ang) * d;
    if (!evita(x, z)) pos.push([x, z, 0.6 + r() * 0.7, r() * 6.28]);
  }
  const filo = new THREE.ConeGeometry(0.09, 0.62, 3); filo.translate(0, 0.31, 0);
  const mat = P(THREE, '#ffffff', { flatShading: true });
  // vicino alla camera un ciuffo diventerebbe un filo gigante davanti all'obiettivo: sotto i 5 m si rimpicciolisce a 0
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 cIst = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        transformed *= smoothstep(5.0, 9.0, distance(cIst, cameraPosition));
      #endif`);
  };
  const m = new THREE.InstancedMesh(filo, mat, pos.length * 3);
  const o = new THREE.Object3D(), c = new THREE.Color(); let i = 0;
  for (const [x, z, sc, ry] of pos) for (let f = 0; f < 3; f++) {
    o.position.set(x + (f - 1) * 0.09, 0, z + ((f * 7) % 3 - 1) * 0.06); o.rotation.set((f - 1) * 0.35, ry + f * 2.1, (f - 1) * 0.25);
    o.scale.set(1, sc * (0.8 + f * 0.15), 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i++, c.set(tono(col, -0.08 + f * 0.07)));
  }
  m.receiveShadow = true; m.userData.fuoriInquadratura = true; g.add(m); return m;
}
function texParquet(THREE, col) {
  const t = tela(THREE, 512, 512, (c, w, h) => {
    c.fillStyle = col; c.fillRect(0, 0, w, h); const r = rnd(9);
    for (let y = 0; y < h; y += 64) for (let x = -((y / 64) % 2) * 120; x < w; x += 240) {
      c.fillStyle = tono(col, (r() - 0.5) * 0.12); c.fillRect(x + 2, y + 2, 236, 60);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 6); return t;
}
function texScritta(THREE, testo, { w = 512, h = 160, sfondo = '#d8262f', colore = '#fff', font = 900 } = {}) {
  return tela(THREE, w, h, (c) => {
    c.fillStyle = sfondo; c.fillRect(0, 0, w, h);
    new Scritta(c, `insegna "${testo}"`, { peso: font }).scrivi(testo, { x: w * 0.05, y: h * 0.12, w: w * 0.9, h: h * 0.76 }, { righe: 1, max: h * 0.62, min: 12, colore });
  });
}
function insegna(THREE, g, testo, x, y, z, w = 6, h = 1.6, colori = {}) {
  const tex = texScritta(THREE, testo, colori);
  const fronte = P(THREE, '#fff', { map: tex }), lato = P(THREE, tono(colori.sfondo || '#d8262f', -0.2));
  return cubo(THREE, g, w, h, 0.3, [lato, lato, lato, lato, fronte, lato], x, y, z, { r: 0.05 });
}

function finestra(THREE, g, x, y, z, w = 1.6, h = 2, { luce = false, ruota = 0 } = {}) {
  const f = new THREE.Group(); f.position.set(x, y, z); f.rotation.y = ruota; g.add(f);
  cubo(THREE, f, w + 0.3, h + 0.3, 0.2, '#f6f1e6', 0, 0, 0, { r: 0.04 });
  const vetro = luce ? P(THREE, '#ffe9a8', { emissive: '#ffcf6a', emissiveIntensity: 0.7 }) : P(THREE, '#1f2a3f', { roughness: 0.15 });
  cubo(THREE, f, w, h, 0.22, vetro, 0, 0, 0.02, { r: 0, ombra: false });
  cubo(THREE, f, 0.08, h, 0.24, '#f6f1e6', 0, 0, 0.03, { r: 0 }); cubo(THREE, f, w, 0.08, 0.24, '#f6f1e6', 0, 0, 0.03, { r: 0 });
  return f;
}

function casa(THREE, g, x, z, { w = 9, h = 9, d = 8, col = '#7fb2e5', tetto = '#c8503c', ry = 0, seed = 1, scritta } = {}) {
  const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c);
  cubo(THREE, c, w, h, d, col, 0, h / 2, 0, { r: 0.1 });
  // tetto a capanna (prisma) con un po' di sporgenza
  const s = new THREE.Shape(); s.moveTo(-w / 2 - 0.5, 0); s.lineTo(0, h * 0.38); s.lineTo(w / 2 + 0.5, 0); s.closePath();
  const tg = new THREE.ExtrudeGeometry(s, { depth: d + 1, bevelEnabled: false }); tg.translate(0, 0, -(d + 1) / 2);
  const t = new THREE.Mesh(tg, P(THREE, tetto)); t.position.y = h; t.castShadow = true; c.add(t);
  const r = rnd(seed), piani = Math.max(1, Math.floor(h / 4));
  for (let p = 0; p < piani; p++) for (const fx of [-w * 0.27, w * 0.27]) {
    if (p === 0 && fx > 0) continue;
    finestra(THREE, c, fx, 2.6 + p * 3.6, d / 2 + 0.05, 1.7, 2.0, { luce: r() < 0.35 });
  }
  cubo(THREE, c, 1.8, 3.2, 0.3, tono(col, -0.45), w * 0.27, 1.6, d / 2 + 0.05, { r: 0.05 });         // porta
  cubo(THREE, c, 0.18, 0.18, 0.2, '#e8b84a', w * 0.27 + 0.6, 1.6, d / 2 + 0.25, { r: 0.03 });
  if (scritta) insegna(THREE, c, scritta, 0, h - 1.2, d / 2 + 0.2, Math.min(w - 1, 7), 1.5);
  return c;
}

// Palazzo parigino del Settecento (2026-12-04, sanculotti): pietra chiara a filari, tetto a mansarda d'ardesia con gli
// abbaini, finestre alte con le persiane, balconcini in ferro, botteghe ad arco al piano terra, bandiera tricolore.
function texPietra(THREE, col, seme = 2) {
  const t = tela(THREE, 256, 256, (c, w, h) => {
    c.fillStyle = col; c.fillRect(0, 0, w, h); const r = rnd(seme);
    for (let y = 0; y < h; y += 32) for (let x = -((y / 32) % 2) * 40; x < w; x += 80) { c.fillStyle = tono(col, (r() - 0.5) * 0.09); c.fillRect(x + 1, y + 1, 78, 30); }
    c.strokeStyle = tono(col, -0.16); c.lineWidth = 2; for (let y = 0; y <= h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function palazzo(THREE, g, x, z, { w = 10, piani = 4, col = '#e6d8bd', persiane = '#4f6f6a', ry = 0, seed = 1, bandiera = false, bottega, croce = false } = {}) {
  const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c);
  const H = 1.2 + piani * 3.4, d = 8, r = rnd(seed), tex = texPietra(THREE, col, seed); tex.repeat.set(w / 5, H / 5);
  cubo(THREE, c, w, H, d, P(THREE, '#ffffff', { map: tex }), 0, H / 2, 0, { r: 0.05 });
  cubo(THREE, c, w + 0.3, 0.35, d + 0.3, tono(col, -0.12), 0, 4.2, 0, { r: 0.05, ombra: false });   // cornicione del piano terra
  cubo(THREE, c, w + 0.5, 0.45, d + 0.5, tono(col, -0.1), 0, H, 0, { r: 0.08 });                    // cornicione in cima
  // mansarda d'ardesia: tronco di piramide con gli abbaini
  const ard = '#56606f', man = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1, 3.2, 4, 1), P(THREE, ard, { roughness: 0.45, flatShading: true }));
  man.rotation.y = Math.PI / 4; man.scale.set((w + 0.4) / Math.SQRT2, 1, (d + 0.4) / Math.SQRT2); man.position.y = H + 1.6; man.castShadow = true; c.add(man);
  const nAb = Math.max(2, Math.round(w / 3.6));
  for (let i = 0; i < nAb; i++) {
    const ax = -w / 2 + (i + 0.5) * (w / nAb), ab = new THREE.Group(); ab.position.set(ax, H + 1.3, d / 2 - 0.35); c.add(ab);
    cubo(THREE, ab, 1.3, 1.5, 1.2, '#f2ece0', 0, 0, 0, { r: 0.05 }); cubo(THREE, ab, 0.8, 1.0, 0.1, '#2a3346', 0, -0.05, 0.6, { r: 0.02 });
    const tt = new THREE.Mesh(new THREE.ConeGeometry(1.05, 0.8, 4), P(THREE, ard, { flatShading: true })); tt.rotation.y = Math.PI / 4; tt.position.y = 1.15; tt.scale.z = 0.8; ab.add(tt);
  }
  cubo(THREE, c, 0.9, 2.2, 0.9, tono(col, -0.06), w * 0.3, H + 3.4, -1, { r: 0.05 });                // comignolo
  // finestre alte con le persiane aperte e il balconcino di ferro
  const nF = Math.max(2, Math.round(w / 3.3));
  for (let p = 0; p < piani; p++) for (let i = 0; i < nF; i++) {
    const fx = -w / 2 + (i + 0.5) * (w / nF), fy = 5.9 + p * 3.4;
    finestra(THREE, c, fx, fy, d / 2 + 0.05, 1.3, 2.3, { luce: r() < 0.2 });
    for (const s of [-1, 1]) { const ps = cubo(THREE, c, 0.62, 2.5, 0.1, persiane, fx + s * 1.05, fy, d / 2 + 0.2, { r: 0.02 }); ps.rotation.y = s * 0.5; }
    if (p === 0 || (p === 1 && i % 2 === 0)) {
      cubo(THREE, c, 1.9, 0.12, 0.7, '#2b2d33', fx, fy - 1.3, d / 2 + 0.4, { r: 0.02 });
      for (let k = 0; k < 7; k++) cubo(THREE, c, 0.05, 0.75, 0.05, '#2b2d33', fx - 0.85 + k * 0.28, fy - 0.9, d / 2 + 0.72, { r: 0, ombra: false });
      cubo(THREE, c, 1.9, 0.07, 0.07, '#2b2d33', fx, fy - 0.5, d / 2 + 0.72, { r: 0, ombra: false });
    }
  }
  // piano terra: botteghe con l'arco scuro e la tenda
  const nB = Math.max(1, Math.round(w / 5));
  for (let i = 0; i < nB; i++) {
    const bx = -w / 2 + (i + 0.5) * (w / nB);
    cubo(THREE, c, 2.8, 3.0, 0.2, '#3a2c24', bx, 1.5, d / 2 + 0.05, { r: 0.04 });
    const arco = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.22, 24, 1, false, -Math.PI / 2, Math.PI), P(THREE, '#3a2c24')); arco.rotation.x = Math.PI / 2; arco.rotation.z = Math.PI / 2; arco.position.set(bx, 3.0, d / 2 + 0.05); c.add(arco);
    cubo(THREE, c, 0.7, 1.6, 0.12, '#c9a46a', bx + 0.6, 1.2, d / 2 + 0.18, { r: 0.03 });
  }
  if (bottega) insegna(THREE, c, bottega, 0, 4.85, d / 2 + 0.3, Math.min(w - 2, 5.4), 0.9, { sfondo: '#2f3b33', colore: '#e8c66a' });
  if (bandiera) {                                                                                     // tricolore appeso all'asta
    const asta = cubo(THREE, c, 0.12, 0.12, 3.2, '#6b4a2f', -w * 0.3, 9.6, d / 2 + 1.5, { r: 0.03 }); asta.rotation.x = -0.5;
    const tb = croce                                                                                // croce di San Giorgio (Inghilterra)
      ? tela(THREE, 96, 64, (cc, ww, hh) => { cc.fillStyle = '#f4f1ea'; cc.fillRect(0, 0, ww, hh); cc.fillStyle = '#c8202e'; cc.fillRect(ww * 0.42, 0, ww * 0.16, hh); cc.fillRect(0, hh * 0.38, ww, hh * 0.24); })
      : tela(THREE, 96, 64, (cc, ww, hh) => { ['#2a4fb0', '#f4f1ea', '#d8262f'].forEach((co, k) => { cc.fillStyle = co; cc.fillRect(k * ww / 3, 0, ww / 3 + 1, hh); }); });
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6, 8, 1), P(THREE, '#fff', { map: tb, side: THREE.DoubleSide }));
    fl.position.set(-w * 0.3 + 1.2, 9.2, d / 2 + 2.9); fl.castShadow = true; c.add(fl); c.userData.bandiere = (c.userData.bandiere || []).concat(fl);
  }
  return c;
}
function lampioneAntico(THREE, g, x, z) {                                   // lampione a lanterna, ferro nero
  const l = new THREE.Group(); l.position.set(x, 0, z); g.add(l);
  cubo(THREE, l, 0.26, 6.4, 0.26, '#26272c', 0, 3.2, 0, { r: 0.05 });
  cubo(THREE, l, 0.9, 0.12, 0.9, '#26272c', 0, 6.4, 0, { r: 0.03 });
  cubo(THREE, l, 0.7, 0.95, 0.7, P(THREE, '#ffe9b0', { emissive: '#ffcc70', emissiveIntensity: 0.8 }), 0, 6.95, 0, { r: 0.06 });
  const t = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.55, 4), P(THREE, '#26272c', { flatShading: true })); t.rotation.y = Math.PI / 4; t.position.y = 7.7; l.add(t);
}
function albero(THREE, g, x, z, s = 1, seed = 1) {
  const a = new THREE.Group(); a.position.set(x, 0, z); a.scale.setScalar(s); g.add(a);
  cubo(THREE, a, 0.8, 3.4, 0.8, '#8a5a3a', 0, 1.7, 0, { r: 0.1 });
  const r = rnd(seed), verdi = ['#4fa34a', '#5cb85a', '#3f8f45'];
  for (let i = 0; i < 4; i++) cubo(THREE, a, 3.2 - i * 0.5, 1.6, 3.2 - i * 0.5, verdi[i % 3], (r() - 0.5) * 0.5, 4 + i * 1.2, (r() - 0.5) * 0.5, { r: 0.3 });
  return a;
}
function lampione(THREE, g, x, z) {
  const l = new THREE.Group(); l.position.set(x, 0, z); g.add(l);
  cubo(THREE, l, 0.3, 7, 0.3, '#2d2f36', 0, 3.5, 0, { r: 0.05 });
  cubo(THREE, l, 0.8, 1.0, 0.8, P(THREE, '#fff4cf', { emissive: '#ffe08a', emissiveIntensity: 0.6 }), 0, 7.3, 0, { r: 0.1 });
  cubo(THREE, l, 1.0, 0.2, 1.0, '#2d2f36', 0, 7.9, 0, { r: 0.05 });
  return l;
}
function panchina(THREE, g, x, z, ry = 0) {
  const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = ry; g.add(b);
  cubo(THREE, b, 5, 0.3, 1.4, '#a8693f', 0, 1.6, 0); cubo(THREE, b, 5, 1.2, 0.25, '#a8693f', 0, 2.5, -0.6);
  for (const s of [-2, 2]) cubo(THREE, b, 0.25, 1.6, 1.2, '#3b3d44', s, 0.8, 0);
  return b;
}
function stender(THREE, g, x, z, colori, ry = 0) {                 // appendiabiti con magliette
  const s = new THREE.Group(); s.position.set(x, 0, z); s.rotation.y = ry; g.add(s);
  for (const k of [-3, 3]) cubo(THREE, s, 0.15, 6, 0.15, '#c9ccd3', k, 3, 0, { r: 0.04, ex: { metalness: 0.7, roughness: 0.3 } });
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 6.4, 10), P(THREE, '#c9ccd3', { metalness: 0.7, roughness: 0.3 }));
  bar.rotation.z = Math.PI / 2; bar.position.y = 5.9; s.add(bar);
  colori.forEach((c, i) => {
    const x2 = -2.5 + i * (5 / Math.max(1, colori.length - 1));
    cubo(THREE, s, 0.5, 3.2, 2.2, c, x2, 4.1, 0, { r: 0.12 });
  });
  return s;
}

// --- riempitivi (2026-12-01, studio del reel Roblox: set "vissuti", pieni di cose) ---------------------------
function pianta(THREE, g, x, z, s = 1, seed = 3) {
  const a = new THREE.Group(); a.position.set(x, 0, z); a.scale.setScalar(s); g.add(a);
  const vaso = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.5, 1.2, 16), P(THREE, '#c8693f')); vaso.position.y = 0.6; vaso.castShadow = true; a.add(vaso);
  const r = rnd(seed);
  for (let i = 0; i < 7; i++) {
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), P(THREE, ['#3f8f4e', '#4ea35b', '#367d44'][i % 3]));
    f.scale.set(0.6, 1.3, 0.35); const an = (i / 7) * 6.28; f.position.set(Math.cos(an) * 0.35, 1.9 + r() * 0.5, Math.sin(an) * 0.35);
    f.rotation.set(Math.sin(an) * 0.6, an, Math.cos(an) * 0.6); f.castShadow = true; a.add(f);
  }
  return a;
}
function quadro(THREE, g, x, y, z, { w = 2.4, h = 3, ry = 0, seed = 1 } = {}) {
  const r = rnd(seed), c1 = ['#f2b632', '#5aa7e8', '#e9463c', '#8fd6b4', '#c7a6f0'][Math.floor(r() * 5)], c2 = ['#2b3a67', '#f6f1e6', '#1d1d1f'][Math.floor(r() * 3)];
  const tex = tela(THREE, 128, 160, (c, W, H) => { c.fillStyle = c2; c.fillRect(0, 0, W, H); c.fillStyle = c1; c.beginPath(); c.arc(W * (0.3 + r() * 0.4), H * (0.35 + r() * 0.3), W * 0.28, 0, 7); c.fill(); c.fillStyle = tono(c1, -0.3); c.fillRect(0, H * 0.72, W, H * 0.28); });
  const q = new THREE.Group(); q.position.set(x, y, z); q.rotation.y = ry; g.add(q);
  cubo(THREE, q, w + 0.3, h + 0.3, 0.16, '#6b4a2e', 0, 0, 0, { r: 0.04 });
  const t = new THREE.Mesh(new THREE.PlaneGeometry(w, h), P(THREE, '#fff', { map: tex, roughness: 0.8 })); t.position.z = 0.09; q.add(t);
  return q;
}
function tende(THREE, g, x, y, z, w = 4, h = 5, col = '#e9b6a0') {   // tende morbide ai lati della finestra
  for (const s of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, h + 0.6, 12, 1, false, 0, Math.PI), P(THREE, col, { side: THREE.DoubleSide, roughness: 0.95 }));
    m.scale.set(1.1, 1, 0.5); m.position.set(x + s * (w / 2 + 0.5), y - 0.1, z + 0.35); m.rotation.y = Math.PI; m.castShadow = true; g.add(m);
  }
  cubo(THREE, g, w + 2.6, 0.16, 0.16, '#6b4a2e', x, y + h / 2 + 0.45, z + 0.4, { r: 0.05 });
}
function lampadaAccesa(THREE, g, x, y, z, col = '#ffcf8a') {        // abat-jour acceso: luce calda vera
  const a = new THREE.Group(); a.position.set(x, y, z); g.add(a);
  cubo(THREE, a, 0.8, 0.2, 0.8, '#3a2c22', 0, 0.1, 0); cubo(THREE, a, 0.12, 1.2, 0.12, '#3a2c22', 0, 0.8, 0, { r: 0.04 });
  const par = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.75, 0.8, 18, 1, true), P(THREE, '#fff1d6', { emissive: col, emissiveIntensity: 1.6, side: THREE.DoubleSide }));
  par.position.y = 1.6; a.add(par);
  const l = new THREE.PointLight(col, 22, 14, 2); l.position.y = 1.5; a.add(l);
  return a;
}
function libreria(THREE, g, x, z, ry = 0, seed = 5) {
  const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = ry; g.add(b);
  cubo(THREE, b, 4.4, 7, 1.4, '#8a5a3a', 0, 3.5, 0, { r: 0.05 });
  const r = rnd(seed), cols = ['#e9463c', '#2f6fd1', '#f6d36b', '#2f8f6b', '#f6f1e6', '#7a3b6b', '#e98a3c'];
  for (let k = 0; k < 3; k++) {
    cubo(THREE, b, 4.0, 0.14, 1.2, '#6b4a2e', 0, 1.2 + k * 2.1, 0.12, { r: 0.02 });
    let xx = -1.85;
    while (xx < 1.7) { const w = 0.22 + r() * 0.18, h = 1.2 + r() * 0.55; cubo(THREE, b, w, h, 0.9, cols[Math.floor(r() * cols.length)], xx + w / 2, 1.3 + k * 2.1 + h / 2, 0.2, { r: 0.03 }); xx += w + 0.03; }
  }
  return b;
}
function cassa(THREE, g, x, z, s = 1, ry = 0, y = 0) {                 // cassa di legno con le assi
  const c = new THREE.Group(); c.position.set(x, y, z); c.rotation.y = ry; c.scale.setScalar(s); g.add(c);
  cubo(THREE, c, 2, 2, 2, '#b48552', 0, 1, 0, { r: 0.05 });
  for (const yy of [0.35, 1.0, 1.65]) for (const zz of [-1.02, 1.02]) cubo(THREE, c, 2.05, 0.14, 0.06, '#8a5f36', 0, yy, zz, { r: 0.02 });
  return c;
}
function barile(THREE, g, x, z, col = '#6b4a2e') {
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 2.2, 20), P(THREE, col)); b.position.set(x, 1.1, z); b.castShadow = true; g.add(b);
  for (const y of [0.35, 1.85]) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.87, 0.06, 6, 24), P(THREE, '#4a4d57', { metalness: 0.6, roughness: 0.4 })); c.rotation.x = Math.PI / 2; c.position.set(x, y, z); g.add(c); }
}
function lanterna(THREE, g, x, y, z) {
  const a = new THREE.Group(); a.position.set(x, y, z); g.add(a);
  cubo(THREE, a, 0.6, 0.9, 0.6, P(THREE, '#ffe2a8', { emissive: '#ffb45a', emissiveIntensity: 2.2 }), 0, 0, 0, { r: 0.05 });
  cubo(THREE, a, 0.75, 0.12, 0.75, '#2d2f36', 0, 0.5, 0, { r: 0.03 }); cubo(THREE, a, 0.75, 0.12, 0.75, '#2d2f36', 0, -0.5, 0, { r: 0.03 });
  const l = new THREE.PointLight('#ffb45a', 14, 10, 2); a.add(l);
}


// --- zona industriale all'alba d'inverno (2026-12-05, storia di ASOS e dell'esplosione di Buncefield) --------------
// magazzino di lamiera ondulata con le baie di carico, un portone aperto e acceso con i pacchi dentro, l'albero di
// Natale vicino alla porta degli uffici, i furgoni, la rete di recinzione e, dietro, i serbatoi bianchi del deposito.
function texOndulata(THREE, col) {
  const t = tela(THREE, 256, 64, (c, w, h) => { for (let x = 0; x < w; x += 16) { const gr = c.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, tono(col, -0.22)); gr.addColorStop(0.5, tono(col, 0.12)); gr.addColorStop(1, tono(col, -0.22)); c.fillStyle = gr; c.fillRect(x, 0, 16, h); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function texSerranda(THREE) {
  return tela(THREE, 128, 256, (c, w, h) => { c.fillStyle = '#b8bec4'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 10) { c.fillStyle = 'rgba(60,66,72,0.5)'; c.fillRect(0, y, w, 2); c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(0, y + 2, w, 1); } });
}
function furgone(THREE, g, x, z, ry = 0, col = '#f2f2ee') {
  const f = new THREE.Group(); f.position.set(x, 0, z); f.rotation.y = ry; g.add(f);
  cubo(THREE, f, 2.4, 2.6, 4.2, col, 0, 1.9, -0.6, { r: 0.15 });                                        // cassone
  cubo(THREE, f, 2.3, 1.7, 1.8, col, 0, 1.45, 2.3, { r: 0.25 });                                        // cabina
  cubo(THREE, f, 2.1, 0.8, 0.1, P(THREE, '#233247', { roughness: 0.1 }), 0, 1.85, 3.18, { r: 0.05, ombra: false });   // parabrezza
  for (const [xx, zz] of [[-1.15, 2.2], [1.15, 2.2], [-1.15, -1.6], [1.15, -1.6]]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.35, 18), P(THREE, '#1c1d20')); r.rotation.z = Math.PI / 2; r.position.set(xx, 0.5, zz); f.add(r); }
  for (const xx of [-0.8, 0.8]) cubo(THREE, f, 0.4, 0.22, 0.08, P(THREE, '#fff6d8', { emissive: '#ffe9b0', emissiveIntensity: 1.2 }), xx, 1.0, 3.22, { r: 0.04, ombra: false });
  return f;
}
function alberoNatale(THREE, g, x, z, s = 1) {
  const a = new THREE.Group(); a.position.set(x, 0, z); a.scale.setScalar(s); g.add(a);
  cubo(THREE, a, 1.2, 0.9, 1.2, '#b5302a', 0, 0.45, 0, { r: 0.08 });                                    // vaso
  cubo(THREE, a, 0.4, 0.8, 0.4, '#6b4428', 0, 1.2, 0, { r: 0.05 });
  const r = rnd(23), cols = ['#ffd23f', '#ff4d4d', '#4dc3ff', '#ffffff'];
  for (let i = 0; i < 4; i++) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(2.0 - i * 0.42, 1.9, 9), P(THREE, ['#1f5a36', '#236640', '#28734a', '#2d7f52'][i], { flatShading: true })); c.position.y = 2.2 + i * 1.05; c.castShadow = true; a.add(c);
    for (let k = 0; k < 7 - i; k++) {                                                                     // lucine
      const an = r() * 6.28, rr = (2.0 - i * 0.42) * 0.62, b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), P(THREE, cols[k % 4], { emissive: cols[k % 4], emissiveIntensity: 2.2 }));
      b.position.set(rr * Math.cos(an), 1.9 + i * 1.05, rr * Math.sin(an)); a.add(b);
    }
  }
  const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.35), P(THREE, '#ffd23f', { emissive: '#ffb800', emissiveIntensity: 2 })); st.position.y = 6.2; a.add(st);
  const l = new THREE.PointLight('#ffcf8a', 10, 9, 2); l.position.y = 3.5; a.add(l);
  return a;
}
function serbatoioLontano(THREE, g, x, z, R = 5, H = 6) {
  const s = new THREE.Group(); s.position.set(x, 0, z); g.add(s);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 40), P(THREE, '#e4e7e8', { roughness: 0.5, metalness: 0.2 })); m.position.y = H / 2; m.castShadow = true; m.receiveShadow = true; s.add(m);
  const t = new THREE.Mesh(new THREE.SphereGeometry(R * 1.6, 40, 8, 0, Math.PI * 2, 0, 0.66), P(THREE, '#cfd4d6', { roughness: 0.5 })); t.position.y = H - R * 1.6 * Math.cos(0.66); s.add(t);
  for (const y of [H * 0.33, H * 0.66]) { const a = new THREE.Mesh(new THREE.TorusGeometry(R + 0.02, 0.04, 6, 48), P(THREE, '#a7adb2')); a.rotation.x = Math.PI / 2; a.position.y = y; s.add(a); }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R - 0.1, 0.05, 6, 48), P(THREE, '#f2c02e')); ring.rotation.x = Math.PI / 2; ring.position.y = H + 0.9; s.add(ring);
  return s;
}
function lampioneSodio(THREE, g, x, z, ry = 0) {
  const l = new THREE.Group(); l.position.set(x, 0, z); l.rotation.y = ry; g.add(l);
  cubo(THREE, l, 0.25, 9, 0.25, '#4a4f57', 0, 4.5, 0, { r: 0.04 });
  cubo(THREE, l, 0.16, 0.16, 2.2, '#4a4f57', 0, 9, 1.0, { r: 0.04 });
  cubo(THREE, l, 0.7, 0.25, 1.1, P(THREE, '#ffb45a', { emissive: '#ff9a2e', emissiveIntensity: 2.4 }), 0, 8.85, 2.0, { r: 0.06, ombra: false });
  return l;
}

// --- Giamaica e New York (2026-12-04, storia delle Clarks) -------------------------------------------------------
// palma: tronco ad anelli che si piega, ciuffo di foglie a pettine che ricadono, noci di cocco
function palma(THREE, g, x, z, { h = 9, piega = 1.4, ry = 0, seed = 1 } = {}) {
  const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = ry; g.add(p);
  const pts = []; for (let k = 0; k <= 10; k++) { const t = k / 10; pts.push(new THREE.Vector3(piega * t * t, h * t, 0)); }
  const via = new THREE.CatmullRomCurve3(pts), tronco = P(THREE, '#8d6a48', { roughness: 0.95 }), anello = P(THREE, '#6f5136');
  const tr = new THREE.Mesh(new THREE.TubeGeometry(via, 20, 0.34, 10), tronco); tr.castShadow = true; p.add(tr);
  for (let k = 1; k < 14; k++) { const q = via.getPointAt(k / 14), r = new THREE.Mesh(new THREE.TorusGeometry(0.36 - k * 0.006, 0.05, 6, 14), anello); r.position.copy(q); r.rotation.x = Math.PI / 2; p.add(r); }
  const cima = via.getPointAt(1), r = rnd(seed), foglia = P(THREE, '#3e8a3a', { side: THREE.DoubleSide, roughness: 0.7 }), foglia2 = P(THREE, '#5aa845', { side: THREE.DoubleSide, roughness: 0.7 });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + r() * 0.3, L = 3.6 + r() * 1.2, curva = [];
    for (let k = 0; k <= 8; k++) { const t = k / 8; curva.push(new THREE.Vector3(Math.cos(a) * L * t, 0.9 * Math.sin(t * Math.PI * 0.8) - 2.2 * t * t, Math.sin(a) * L * t)); }
    // la foglia: una striscia che segue la curva, larga al centro, con il bordo frastagliato a pettine
    const fg = new THREE.BufferGeometry(), pos = [], idx = [], lat = new THREE.Vector3(-Math.sin(a), 0, Math.cos(a));
    for (let k = 0; k <= 8; k++) { const c = curva[k], w = 0.7 * Math.sin((k / 8) * Math.PI) + 0.05, dent = k % 2 ? 0.75 : 1;
      pos.push(c.x - lat.x * w * dent, c.y - 0.12, c.z - lat.z * w * dent, c.x, c.y + 0.06, c.z, c.x + lat.x * w * dent, c.y - 0.12, c.z + lat.z * w * dent); }
    for (let k = 0; k < 8; k++) { const b = k * 3; idx.push(b, b + 3, b + 1, b + 1, b + 3, b + 4, b + 1, b + 4, b + 2, b + 2, b + 4, b + 5); }
    fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); fg.setIndex(idx); fg.computeVertexNormals();
    const m = new THREE.Mesh(fg, i % 2 ? foglia : foglia2); m.position.copy(cima); m.castShadow = true; p.add(m);
  }
  for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), P(THREE, '#5b3d22')); c.position.copy(cima).add(new THREE.Vector3(Math.cos(i * 2.1) * 0.35, -0.35, Math.sin(i * 2.1) * 0.35)); p.add(c); }
  return p;
}
// casetta caraibica: muri pastello, tetto di lamiera ondulata a una falda, veranda con le colonnine e le persiane
function casetta(THREE, g, x, z, { w = 8, h = 4.6, d = 6, col = '#7fd3c4', ry = 0, scritta, seed = 1 } = {}) {
  const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c);
  cubo(THREE, c, w, h, d, col, 0, h / 2, 0, { r: 0.08 });
  const lam = tela(THREE, 256, 64, (cc, ww, hh) => { for (let i = 0; i < ww; i += 8) { const gr = cc.createLinearGradient(i, 0, i + 8, 0); gr.addColorStop(0, '#8f969c'); gr.addColorStop(0.5, '#d4d8db'); gr.addColorStop(1, '#8f969c'); cc.fillStyle = gr; cc.fillRect(i, 0, 8, hh); } cc.fillStyle = 'rgba(150,80,40,0.25)'; cc.fillRect(0, hh * 0.7, ww, hh * 0.3); });
  lam.wrapS = THREE.RepeatWrapping; lam.repeat.set(3, 1);
  const tetto = cubo(THREE, c, w + 1.2, 0.12, d + 3.4, P(THREE, '#fff', { map: lam, metalness: 0.3, roughness: 0.5 }), 0, h + 0.35, 1.0, { r: 0 }); tetto.rotation.x = 0.12;
  for (const sx of [-w / 2 + 0.3, -w / 6, w / 6, w / 2 - 0.3]) cubo(THREE, c, 0.22, h - 0.2, 0.22, '#f4efe2', sx, (h - 0.2) / 2, d / 2 + 2.4, { r: 0.04 });
  cubo(THREE, c, w + 0.4, 0.3, 3.0, '#d9cbb0', 0, 0.15, d / 2 + 1.5, { r: 0.04 });                                     // veranda
  const pers = tono(col, -0.35);
  for (const fx of [-w * 0.3, w * 0.3]) { cubo(THREE, c, 1.5, 1.8, 0.16, pers, fx, h * 0.55, d / 2 + 0.06, { r: 0.03 }); for (let k = 0; k < 6; k++) cubo(THREE, c, 1.4, 0.05, 0.2, tono(pers, -0.25), fx, h * 0.55 - 0.75 + k * 0.3, d / 2 + 0.1, { r: 0, ombra: false }); }
  cubo(THREE, c, 1.4, 2.8, 0.2, tono(col, -0.5), 0, 1.4, d / 2 + 0.06, { r: 0.04 });
  if (scritta) insegna(THREE, c, scritta, 0, h + 1.3, d / 2 + 2.5, Math.min(w - 0.5, 7), 1.3, { sfondo: '#1f8a3e', colore: '#ffd23f' });
  return c;
}
// il sound system della festa: casse di legno dipinte coi coni, una sull'altra, e il pannello in cima
function soundSystem(THREE, g, x, z, ry = 0) {
  const s = new THREE.Group(); s.position.set(x, 0, z); s.rotation.y = ry; g.add(s);
  const cono = (cx, cy, r) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.55, 0.3, 24, 1, true), P(THREE, '#2b2b30', { side: THREE.DoubleSide })); b.rotation.x = Math.PI / 2; b.position.set(cx, cy, 0.86); s.add(b);
    const cu = new THREE.Mesh(new THREE.SphereGeometry(r * 0.28, 14, 10), P(THREE, '#6b6e78', { roughness: 0.3 })); cu.position.set(cx, cy, 0.78); s.add(cu);
    const o = new THREE.Mesh(new THREE.TorusGeometry(r, 0.06, 8, 24), P(THREE, '#c9c9cf', { metalness: 0.6, roughness: 0.3 })); o.position.set(cx, cy, 1.0); s.add(o); };
  [[-1.6, 0, 3.2, 3.0], [1.6, 0, 3.2, 3.0], [-1.6, 3.0, 3.2, 2.2], [1.6, 3.0, 3.2, 2.2]].forEach(([cx, y0, w, h], i) => {
    cubo(THREE, s, w - 0.1, h - 0.1, 1.8, i % 2 ? '#e8c53a' : '#1f8a3e', cx, y0 + h / 2, 0, { r: 0.08 });
    cubo(THREE, s, w - 0.5, h - 0.5, 0.1, '#17171a', cx, y0 + h / 2, 0.88, { r: 0.04 });
    if (h > 2.5) cono(cx, y0 + h / 2, 1.05); else { cono(cx - 0.7, y0 + h / 2, 0.55); cono(cx + 0.7, y0 + h / 2, 0.55); }
  });
  insegna(THREE, s, 'SOUND SYSTEM', 0, 6.0, 0.5, 6.6, 1.1, { sfondo: '#17171a', colore: '#ffd23f' });
  return s;
}
// palazzo di mattoni di New York: tetto piatto, finestre a griglia, scala antincendio nera, a volte il serbatoio
function palazzoNY(THREE, g, x, z, { w = 10, h = 18, d = 10, col = '#a4553d', seed = 1, serbatoio = false, scritta } = {}) {
  const c = new THREE.Group(); c.position.set(x, 0, z); g.add(c);
  const mattoni = tela(THREE, 256, 256, (cc, ww, hh) => { cc.fillStyle = tono(col, -0.25); cc.fillRect(0, 0, ww, hh); const r = rnd(seed);
    for (let y = 0; y < hh; y += 16) for (let x2 = -((y / 16) % 2) * 16; x2 < ww; x2 += 32) { cc.fillStyle = tono(col, (r() - 0.5) * 0.18); cc.fillRect(x2 + 1, y + 1, 30, 14); } });
  mattoni.wrapS = mattoni.wrapT = THREE.RepeatWrapping; mattoni.repeat.set(w / 3, h / 3);
  cubo(THREE, c, w, h, d, P(THREE, '#fff', { map: mattoni }), 0, h / 2, 0, { r: 0.04 });
  cubo(THREE, c, w + 0.4, 0.6, d + 0.4, tono(col, 0.25), 0, h, 0, { r: 0.04 });
  const r = rnd(seed + 5);
  for (let y = 3; y < h - 1; y += 3.2) for (let fx = -w / 2 + 1.6; fx < w / 2 - 1; fx += 2.6) finestra(THREE, c, fx, y, d / 2 + 0.05, 1.3, 1.9, { luce: r() < 0.3 });
  const ferro = P(THREE, '#1d1e22', { roughness: 0.5 });
  for (let y = 4.5; y < h - 2; y += 3.2) { cubo(THREE, c, w * 0.45, 0.1, 1.2, ferro, w * 0.2, y, d / 2 + 0.7, { r: 0 }); cubo(THREE, c, w * 0.45, 0.8, 0.06, ferro, w * 0.2, y + 0.45, d / 2 + 1.3, { r: 0 }); }
  if (serbatoio) { const sb = new THREE.Group(); sb.position.set(-w * 0.2, h + 0.3, 0); c.add(sb);
    for (const [lx, lz] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) cubo(THREE, sb, 0.15, 2, 0.15, ferro, lx, 1, lz, { r: 0 });
    const cil = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 2.8, 20), P(THREE, '#8a6a48', { roughness: 0.9 })); cil.position.y = 3.4; cil.castShadow = true; sb.add(cil);
    const cono = new THREE.Mesh(new THREE.ConeGeometry(1.55, 1.1, 20), P(THREE, '#5a4a3a')); cono.position.y = 5.35; sb.add(cono); }
  if (scritta) insegna(THREE, c, scritta, -w * 0.15, 3.4, d / 2 + 0.25, Math.min(w - 2, 6), 1.3, { sfondo: '#1d1d1f', colore: '#ffd23f' });
  return c;
}

const COSTRUTTORI = {
  citta(THREE, g, o) {
    prato(THREE, g, '#6dbb4c', { evita: (x, z) => z < 5 });
    cubo(THREE, g, 400, 0.2, 8, '#d9d6cf', 0, 0.1, 0, { r: 0, ombra: false });               // marciapiede
    cubo(THREE, g, 400, 0.12, 12, '#4a4d57', 0, 0.06, -10, { r: 0, ombra: false });           // strada
    for (let x = -100; x < 100; x += 6) cubo(THREE, g, 3, 0.14, 0.35, '#f2c230', x, 0.08, -10, { r: 0, ombra: false });
    cubo(THREE, g, 400, 0.2, 8, '#d9d6cf', 0, 0.1, -20, { r: 0, ombra: false });
    const col = ['#7fb2e5', '#f29ab8', '#f6d36b', '#8fd6b4', '#c7a6f0', '#f5a66b'];
    for (let i = -4; i <= 4; i++) casa(THREE, g, i * 11, -30, { col: col[(i + 8) % 6], h: 8 + ((i * 7 + 20) % 3) * 3, seed: i + 9, scritta: i === 0 ? o.insegna || 'CNTR' : null });
    for (let i = -4; i <= 4; i++) casa(THREE, g, i * 11 + 5, 38, { col: col[(i + 11) % 6], h: 9 + ((i * 5 + 20) % 2) * 3, ry: Math.PI, seed: i + 30 });
    for (const x of [-14, 14]) lampione(THREE, g, x, -3.2);
    for (const x of [-24, 26]) albero(THREE, g, x, -2, 1.1, x);
    panchina(THREE, g, -8, -3.2, 0); panchina(THREE, g, 19, -3.2, 0);
    for (const x of [-18, -4, 9, 22]) pianta(THREE, g, x, -3.4, 1.1, x + 40);
    for (let i = -4; i <= 4; i++) if (i % 2 === 0) {                                      // tende da sole a strisce sui negozi
      const t = tela(THREE, 64, 32, (c, w, h) => { for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? '#ffffff' : ['#e9463c', '#2f8f6b', '#2f6fd1'][(i + 8) % 3]; c.fillRect(k * w / 8, 0, w / 8 + 1, h); } });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.2), P(THREE, '#fff', { map: t, side: THREE.DoubleSide })); m.position.set(i * 11, 4.6, -24.9); m.rotation.x = -0.9; m.castShadow = true; g.add(m);
    }
    return { cielo: '#8fd0ff', nebbia: ['#cde9ff', 60, 160] };
  },
  parco(THREE, g) {
    prato(THREE, g, '#69b84a', { evita: (x, z) => { const d = Math.hypot(x, z); return (d > 8.4 && d < 14.6) || Math.hypot(x, z + 14) < 5.6 || (z < -4 && z > -8 && Math.abs(Math.abs(x) - 8.5) < 2.5); } });
    const sent = new THREE.Mesh(new THREE.RingGeometry(9, 14, 48), P(THREE, '#e3cf9e')); sent.rotation.x = -Math.PI / 2; sent.position.y = 0.03; sent.receiveShadow = true; g.add(sent);
    const r = rnd(4);
    for (let i = 0; i < 18; i++) { const a = r() * Math.PI * 2, d = 20 + r() * 30; if (Math.sin(a) > 0.5 && d < 32) continue; albero(THREE, g, Math.cos(a) * d, -Math.abs(Math.sin(a) * d) + (r() - 0.5) * 6, 1 + r() * 0.5, i); }
    panchina(THREE, g, -8, -6, 0.3); panchina(THREE, g, 9, -6, -0.3);
    const vasca = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.8, 1.2, 32), P(THREE, '#cfc8bb')); vasca.position.set(0, 0.6, -14); vasca.castShadow = vasca.receiveShadow = true; g.add(vasca);
    const acqua = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 0.1, 32), P(THREE, '#5ab3e8', { roughness: 0.1 })); acqua.position.set(0, 1.15, -14); g.add(acqua);
    cubo(THREE, g, 0.8, 3, 0.8, '#cfc8bb', 0, 2, -14);
    for (let i = 0; i < 10; i++) cubo(THREE, g, 2.2, 1.4, 2.2, '#4f9e48', -30 + i * 6.5, 0.7, -24, { r: 0.5 });
    return { cielo: '#92d2ff', nebbia: ['#d4ecff', 50, 140] };
  },
  aula(THREE, g, o) {
    pavimento(THREE, g, 34, 34, '#ffffff', 0, texParquet(THREE, '#c9935a'));
    cubo(THREE, g, 34, 16, 0.5, '#f3e6c8', 0, 8, -14, { r: 0 });                               // parete di fondo
    cubo(THREE, g, 0.5, 16, 34, '#efdcb4', -17, 8, 3, { r: 0 }); cubo(THREE, g, 0.5, 16, 34, '#efdcb4', 17, 8, 3, { r: 0 });
    cubo(THREE, g, 34, 1.4, 0.6, '#b98a5a', 0, 0.7, -13.8, { r: 0 });                           // battiscopa
    // lavagna con la scritta
    const lav = tela(THREE, 1024, 512, (c, w, h) => {
      c.fillStyle = '#2f5a45'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,0.08)'; const rr = rnd(2); for (let i = 0; i < 40; i++) c.fillRect(rr() * w, rr() * h, 120, 2);
      c.fillStyle = '#f4f4ea'; c.font = '700 72px "Comic Sans MS", system-ui, sans-serif'; c.textAlign = 'center';
      c.fillText(o.lavagna || 'Lezione di oggi:', w / 2, h * 0.36); c.font = '700 60px "Comic Sans MS", system-ui, sans-serif'; c.fillText(o.lavagna2 || 'moda e stile', w / 2, h * 0.62);
    });
    cubo(THREE, g, 14, 6, 0.3, [P(THREE, '#8a5a3a'), P(THREE, '#8a5a3a'), P(THREE, '#8a5a3a'), P(THREE, '#8a5a3a'), P(THREE, '#fff', { map: lav, roughness: 0.9 }), P(THREE, '#8a5a3a')], 0, 8, -13.6, { r: 0.05 });
    for (const x of [-12, 12]) finestra(THREE, g, x, 8.5, -13.6, 4, 5);
    // orologio
    const or = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.2, 32), P(THREE, '#ffffff')); or.rotation.x = Math.PI / 2; or.position.set(8.5, 12.8, -13.6); g.add(or);
    // banchi
    for (const x of [-8, 0, 8]) for (const z of [-4, -10]) {
      cubo(THREE, g, 5, 0.3, 3, '#d9a86a', x, 3.2, z); for (const sx of [-2.2, 2.2]) cubo(THREE, g, 0.25, 3.1, 0.25, '#55575f', x + sx, 1.55, z);
    }
    return { cielo: '#f3e6c8' };
  },
  cameretta(THREE, g, o) {
    pavimento(THREE, g, 30, 60, '#ffffff', 0, texParquet(THREE, '#d2a26c'));   // 2026-12-15: lungo verso la camera, i campi larghi non vedono più il vuoto
    cubo(THREE, g, 30, 16, 0.5, o.parete || '#c9b8f0', 0, 8, -12, { r: 0 });
    cubo(THREE, g, 0.5, 16, 30, tono(o.parete || '#c9b8f0', -0.08), -15, 8, 3, { r: 0 }); cubo(THREE, g, 0.5, 16, 30, tono(o.parete || '#c9b8f0', -0.08), 15, 8, 3, { r: 0 });
    const tap = new THREE.Mesh(new THREE.CircleGeometry(6, 40), P(THREE, '#f29ab8')); tap.rotation.x = -Math.PI / 2; tap.position.set(0, 0.03, -1); tap.receiveShadow = true; g.add(tap);
    // letto
    cubo(THREE, g, 7, 1.6, 11, '#8a5a3a', -10, 0.8, -5); cubo(THREE, g, 6.6, 1, 10.4, '#ffffff', -10, 2.1, -5, { r: 0.3 });
    cubo(THREE, g, 6.7, 0.9, 6.5, '#5aa7e8', -10, 2.4, -3, { r: 0.3 }); cubo(THREE, g, 4, 0.9, 2, '#fff7e8', -10, 3, -9, { r: 0.4 });
    cubo(THREE, g, 7, 4.4, 0.6, '#8a5a3a', -10, 2.2, -10.7);
    // armadio
    cubo(THREE, g, 7, 12, 3.4, '#f6f1e6', 10, 6, -10);
    for (const s of [-1, 1]) { cubo(THREE, g, 3.3, 11.4, 0.2, '#fffaf0', 10 + s * 1.72, 6, -8.2); cubo(THREE, g, 0.18, 1.4, 0.3, '#c9a23c', 10 + s * 0.4, 6, -8.0); }
    // poster e finestra
    const post = tela(THREE, 512, 720, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ff6b6b'); gr.addColorStop(1, '#ffd23f'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#1d1418'; c.font = '900 120px system-ui, sans-serif'; c.textAlign = 'center'; c.fillText('VIBE', w / 2, h * 0.55); });
    cubo(THREE, g, 3.4, 4.8, 0.1, P(THREE, '#fff', { map: post }), 1.5, 9, -11.7, { r: 0 });
    finestra(THREE, g, -5, 9, -11.7, 4, 4.5);
    tende(THREE, g, -5, 9, -11.7, 4, 4.5, '#f2c9a8');
    quadro(THREE, g, 5.2, 10.2, -11.7, { w: 2.2, h: 2.6, seed: 2 }); quadro(THREE, g, -14.7, 9, -4, { w: 3, h: 2.2, ry: Math.PI / 2, seed: 7 });
    pianta(THREE, g, 5.8, -9.8, 1.1, 4); pianta(THREE, g, -13.2, 6, 0.9, 9);
    cubo(THREE, g, 2.2, 2.6, 2, '#8a5a3a', -5.4, 1.3, -9.8); lampadaAccesa(THREE, g, -5.4, 2.6, -9.8);   // comodino con l'abat-jour
    libreria(THREE, g, 13, 2, -Math.PI / 2, 3);
    cubo(THREE, g, 2.6, 2.2, 1.0, '#2f6fd1', 7.2, 1.1, -6.5, { r: 0.35 });                               // lo zaino buttato lì
    return { cielo: '#d8cdf5' };
  },
  negozio(THREE, g, o) {
    pavimento(THREE, g, 40, 40, '#ffffff', 0, texParquet(THREE, '#e8d8c0'));
    cubo(THREE, g, 40, 16, 0.5, '#fbfaf7', 0, 8, -14, { r: 0 });
    cubo(THREE, g, 0.5, 16, 40, '#f1eee8', -18, 8, 4, { r: 0 }); cubo(THREE, g, 0.5, 16, 40, '#f1eee8', 18, 8, 4, { r: 0 });
    insegna(THREE, g, o.insegna || 'SALDI -50%', 0, 12, -13.6, 10, 2.4, { sfondo: '#e2262f' });
    stender(THREE, g, -9, -9, ['#e9463c', '#2f6fd1', '#f6d36b', '#1d1d1f', '#8fd6b4']);
    stender(THREE, g, 9, -9, ['#f29ab8', '#ffffff', '#3e5f95', '#c7a6f0', '#f5a66b']);
    cubo(THREE, g, 8, 3.6, 3, '#1d1d1f', 11, 1.8, -2); cubo(THREE, g, 8.2, 0.25, 3.2, '#d9b25a', 11, 3.7, -2, { ex: { metalness: 0.6, roughness: 0.3 } });
    cubo(THREE, g, 1.6, 1.2, 1.2, '#3b3d44', 12, 4.4, -2);
    const spec = new THREE.Mesh(new THREE.PlaneGeometry(4, 10), P(THREE, '#cfe3f0', { metalness: 0.9, roughness: 0.05 })); spec.position.set(-17.7, 5.5, 2); spec.rotation.y = Math.PI / 2; g.add(spec);
    return { cielo: '#fbfaf7' };
  },
  tg(THREE, g, o) {
    pavimento(THREE, g, 60, 60, '#1b2a4a');
    const fondo = tela(THREE, 1024, 576, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#1e5bd8'); gr.addColorStop(1, '#0b1f4a'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(255,255,255,0.12)'; c.lineWidth = 2; for (let x = 0; x < w; x += 48) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y < h; y += 48) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      c.fillStyle = '#fff'; c.font = '900 110px system-ui, sans-serif'; c.textAlign = 'center'; c.fillText(o.titoloTg || 'CNTR NEWS', w / 2, h * 0.56);
    });
    const sch = new THREE.Mesh(new THREE.PlaneGeometry(30, 16.9), new THREE.MeshBasicMaterial({ map: fondo })); sch.position.set(0, 9, -12); g.add(sch);
    cubo(THREE, g, 14, 3.6, 4, '#eef2fa', 0, 1.8, 2.2, { r: 0.3 }); cubo(THREE, g, 14.6, 0.3, 4.6, '#1e5bd8', 0, 3.75, 2.2, { r: 0.1 });
    insegna(THREE, g, o.insegna || 'CNTR', 0, 2.1, 4.25, 5, 1.2, { sfondo: '#1e5bd8' });
    return { cielo: '#0b1f4a', interno: true };
  },
  // 2026-11-28 (reel velcro): sentiero di montagna con i cespugli di palline spinose
  montagna(THREE, g) {
    prato(THREE, g, '#78bf55', { evita: (x, z) => Math.abs(z - 1.5) < 3 });
    const sent = new THREE.Mesh(new THREE.PlaneGeometry(200, 5), P(THREE, '#d9c08a')); sent.rotation.x = -Math.PI / 2; sent.position.set(0, 0.03, 1.5); sent.receiveShadow = true; g.add(sent);
    const r = rnd(21);
    for (const [x, z, s, h] of [[-40, -70, 26, 34], [-8, -85, 34, 46], [30, -75, 28, 38], [62, -90, 30, 40], [-70, -95, 30, 42]]) {
      const m = new THREE.Mesh(new THREE.ConeGeometry(s, h, 7), P(THREE, '#7f93ad', { flatShading: true })); m.position.set(x, h / 2 - 1, z); g.add(m);
      const n = new THREE.Mesh(new THREE.ConeGeometry(s * 0.36, h * 0.36, 7), P(THREE, '#ffffff', { flatShading: true })); n.position.set(x, h - 1 - h * 0.18 + 0.2, z); g.add(n);
    }
    const pino = (x, z, s = 1) => {
      const a = new THREE.Group(); a.position.set(x, 0, z); a.scale.setScalar(s); g.add(a);
      cubo(THREE, a, 0.7, 2, 0.7, '#7a4b2a', 0, 1, 0, { r: 0.1 });
      for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(2.4 - i * 0.6, 2.6, 7), P(THREE, ['#2f7d4a', '#378c52', '#41995a'][i], { flatShading: true })); c.position.y = 2.6 + i * 1.5; c.castShadow = true; a.add(c); }
    };
    for (let i = 0; i < 16; i++) pino(-46 + i * 6.2 + r() * 2, -14 - r() * 18, 1 + r() * 0.8);
    for (const x of [-16, 18, 26]) pino(x, -6 - r() * 3, 1.2);
    // cespugli di bardana: tondi verdi con le palline marroni
    for (const [x, z] of [[-6, -1.8], [-1.5, -2.6], [4.5, -2.0], [9, -2.4], [-10, -2.2]]) {
      const c = new THREE.Group(); c.position.set(x, 0, z); g.add(c);
      for (let i = 0; i < 4; i++) cubo(THREE, c, 2.2 - i * 0.3, 1.6, 2, ['#4f9a3c', '#5aa847', '#468c36'][i % 3], (r() - 0.5) * 1.6, 0.8 + i * 0.35, (r() - 0.5) * 0.6, { r: 0.6 });
      for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 0), P(THREE, '#8d7a2c', { flatShading: true })); b.position.set((r() - 0.5) * 2.4, 0.8 + r() * 1.6, 0.6 + r() * 0.5); c.add(b); }
    }
    for (let i = 0; i < 6; i++) { const n = new THREE.Group(); n.position.set(-40 + i * 16, 26 + r() * 8, -60); g.add(n); for (let k = 0; k < 3; k++) cubo(THREE, n, 6 - k, 2.2, 3, '#ffffff', k * 3 - 3, k === 1 ? 1 : 0, 0, { r: 0.9, ombra: false }); }
    return { cielo: '#a9dcff', nebbia: ['#d4ecff', 70, 190] };
  },
  // lo studio di casa: tavolo da lavoro, lampada, libreria, finestra sulle montagne
  laboratorio(THREE, g) {
    pavimento(THREE, g, 34, 34, '#ffffff', 0, texParquet(THREE, '#b98652'));
    cubo(THREE, g, 34, 16, 0.5, '#e9dcc2', 0, 8, -12, { r: 0 });
    cubo(THREE, g, 0.5, 16, 34, '#e0d0b2', -16, 8, 4, { r: 0 }); cubo(THREE, g, 0.5, 16, 34, '#e0d0b2', 16, 8, 4, { r: 0 });
    cubo(THREE, g, 34, 1.4, 0.6, '#8a5a3a', 0, 0.7, -11.6, { r: 0.05 });
    const lib = new THREE.Group(); lib.position.set(-10, 0, -10.2); g.add(lib);
    cubo(THREE, lib, 7, 11, 2.2, '#8a5a3a', 0, 5.5, 0);
    const r = rnd(5), col = ['#d8262f', '#2f6fd1', '#f6d36b', '#2f8f6b', '#c7a6f0', '#f5a66b'];
    for (let p = 0; p < 4; p++) { cubo(THREE, lib, 6.6, 0.2, 2.0, '#6b4329', 0, 1.6 + p * 2.6, 0.2); for (let k = 0; k < 8; k++) cubo(THREE, lib, 0.55, 1.6 + r() * 0.5, 1.6, col[(k + p) % 6], -2.8 + k * 0.78, 2.6 + p * 2.6, 0.3, { r: 0.04 }); }
    finestra(THREE, g, 7, 9, -11.7, 6, 5);
    const vista = tela(THREE, 512, 420, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9fd3ff'); gr.addColorStop(1, '#e6f4ff'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#7f93ad'; c.beginPath(); c.moveTo(0, h); c.lineTo(w * 0.3, h * 0.35); c.lineTo(w * 0.55, h * 0.7); c.lineTo(w * 0.78, h * 0.25); c.lineTo(w, h); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(w * 0.72, h * 0.36); c.lineTo(w * 0.78, h * 0.25); c.lineTo(w * 0.84, h * 0.36); c.fill(); });
    const v = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 4.6), new THREE.MeshBasicMaterial({ map: vista })); v.position.set(7, 9, -11.55); g.add(v);
    return { cielo: '#e9dcc2', interno: true };
  },
  // 2026-11-29 (quiz della maglietta): studio di un quiz in tv, fondo a raggi viola, pedana tonda con il bordo che si accende
  quiz(THREE, g) {
    pavimento(THREE, g, 90, 90, '#1e0d2e');
    const raggi = tela(THREE, 1024, 640, (c, w, h) => {
      c.fillStyle = '#2c0f48'; c.fillRect(0, 0, w, h);
      const cx = w / 2, cy = h * 0.62;
      for (let i = 0; i < 24; i++) { const a0 = (i / 24) * Math.PI * 2, a1 = a0 + Math.PI / 24; c.fillStyle = i % 2 ? '#4a1a78' : '#3a1462'; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, w, a0, a1); c.fill(); }
      const gr = c.createRadialGradient(cx, cy, 10, cx, cy, w * 0.45); gr.addColorStop(0, 'rgba(255,120,210,0.55)'); gr.addColorStop(1, 'rgba(255,120,210,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = '#ffd23f'; c.strokeStyle = '#7a1f5c'; c.lineWidth = 14; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = '900 150px system-ui, "DejaVu Sans", sans-serif'; c.strokeText('QUIZ', cx, h * 0.2); c.fillText('QUIZ', cx, h * 0.2);
    });
    const fondo = new THREE.Mesh(new THREE.PlaneGeometry(64, 40), new THREE.MeshBasicMaterial({ map: raggi })); fondo.position.set(0, 14, -16); g.add(fondo);
    const pedana = new THREE.Mesh(new THREE.CylinderGeometry(10, 10.4, 0.12, 64), P(THREE, '#3b1a5a', { roughness: 0.3 })); pedana.position.y = 0.0; pedana.receiveShadow = true; g.add(pedana);
    const bordo = new THREE.Mesh(new THREE.TorusGeometry(10.2, 0.12, 8, 96), new THREE.MeshStandardMaterial({ color: '#ff7ad1', emissive: '#ff4fbf', emissiveIntensity: 1.6 })); bordo.rotation.x = Math.PI / 2; bordo.position.y = 0.08; g.add(bordo);
    for (const s of [-1, 1]) {                                       // colonne di luci ai lati
      const col = new THREE.Group(); col.position.set(s * 15, 0, -9); g.add(col);
      cubo(THREE, col, 1.6, 16, 1.6, '#24103a', 0, 8, 0);
      for (let k = 0; k < 9; k++) cubo(THREE, col, 1.7, 0.35, 1.7, k % 2 ? '#ffd23f' : '#ff7ad1', 0, 1.2 + k * 1.7, 0, { r: 0.05, ex: { emissive: k % 2 ? '#ffb000' : '#ff3fb0', emissiveIntensity: 1.2 }, ombra: false });
    }
    const pl = new THREE.PointLight('#ff8ad8', 40, 40, 2); pl.position.set(-8, 9, 6); g.add(pl);
    const pl2 = new THREE.PointLight('#8ad8ff', 30, 40, 2); pl2.position.set(9, 8, 5); g.add(pl2);
    return { cielo: '#1e0d2e', interno: true };
  },
  // 2026-11-29: ponte di una nave di legno sul mare, parapetto bianco, albero con la bandiera, salvagente
  nave(THREE, g) {
    const mare = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), P(THREE, '#2f86c9', { roughness: 0.35, map: tela(THREE, 256, 256, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#b9dcf5'; c.lineWidth = 5; for (let y = 10; y < h; y += 32) { c.beginPath(); for (let x = 0; x <= w; x += 8) c.lineTo(x, y + 5 * Math.sin(x / 18 + y)); c.stroke(); } }) }));
    mare.material.map.wrapS = mare.material.map.wrapT = THREE.RepeatWrapping; mare.material.map.repeat.set(60, 60);
    mare.rotation.x = -Math.PI / 2; mare.position.y = -2.5; g.add(mare);
    pavimento(THREE, g, 40, 22, '#ffffff', 0, texParquet(THREE, '#c48f58')).position.z = 2;
    cubo(THREE, g, 40, 2.5, 22, '#f4f1ea', 0, -1.3, 2, { r: 0 });                // la fiancata sotto il ponte
    cubo(THREE, g, 40.2, 0.5, 22.2, '#1f2f5a', 0, -2.2, 2, { r: 0 });
    for (let x = -19; x <= 19; x += 2.4) cubo(THREE, g, 0.22, 2.2, 0.22, '#ffffff', x, 1.1, -8.8, { r: 0.05 });   // parapetto
    cubo(THREE, g, 40, 0.3, 0.4, '#ffffff', 0, 2.25, -8.8, { r: 0.1 }); cubo(THREE, g, 40, 0.16, 0.2, '#ffffff', 0, 1.2, -8.8, { r: 0.05 });
    const salv = tela(THREE, 256, 32, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#e0332b'; c.fillRect((i * w) / 8, 0, w / 8 + 1, h); } });
    for (const x of [-9, 7]) { const sg = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.3, 14, 32), P(THREE, '#ffffff', { map: salv })); sg.position.set(x, 1.4, -8.5); sg.castShadow = true; g.add(sg); }
    const albero = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 22, 14), P(THREE, '#9a6a3c')); albero.position.set(-13, 11, -5); albero.castShadow = true; g.add(albero);
    cubo(THREE, g, 9, 0.3, 0.3, '#9a6a3c', -13, 16, -5, { r: 0.1 });
    const bandiera = new THREE.Mesh(new THREE.PlaneGeometry(3, 2, 8, 2), P(THREE, '#ffffff', { side: THREE.DoubleSide, map: tela(THREE, 256, 170, (c, w, h) => { c.fillStyle = '#1f2f5a'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.fillRect(0, h * 0.4, w, h * 0.2); c.fillRect(w * 0.3, 0, w * 0.16, h); }) }));
    bandiera.position.set(-11.4, 20.6, -5); g.add(bandiera);
    const cab = new THREE.Group(); cab.position.set(10, 0, -5); g.add(cab);
    cubo(THREE, cab, 8, 5.5, 5, '#fbfaf7', 0, 2.75, 0); cubo(THREE, cab, 8.4, 0.5, 5.4, '#1f2f5a', 0, 5.6, 0);
    cubo(THREE, cab, 1.6, 3, 1.6, '#e0332b', 1.5, 7.3, 0); cubo(THREE, cab, 1.7, 0.6, 1.7, '#1d1d1f', 1.5, 8.9, 0);
    for (const x of [-2.6, -0.6, 1.4]) { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.2, 20), P(THREE, '#1f2a3f', { roughness: 0.15 })); o.rotation.x = Math.PI / 2; o.position.set(x, 3.6, 2.55); cab.add(o); const b = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.09, 8, 20), P(THREE, '#d9b25a', { metalness: 0.6, roughness: 0.3 })); b.position.set(x, 3.6, 2.62); cab.add(b); }
    const r = rnd(31);
    for (let i = 0; i < 6; i++) { const n = new THREE.Group(); n.position.set(-50 + i * 20, 22 + r() * 8, -80); g.add(n); for (let k = 0; k < 3; k++) cubo(THREE, n, 6 - k, 2.2, 3, '#ffffff', k * 3 - 3, k === 1 ? 1 : 0, 0, { r: 0.9, ombra: false }); }
    return { cielo: '#9fd6ff', nebbia: ['#cfe9ff', 80, 300] };
  },
  // 2026-12-01 (reel del piumino): la piccola fabbrica in un paesino di montagna, tutto innevato
  fabbrica(THREE, g) {
    pavimento(THREE, g, 400, 400, '#eef3f9');
    const r = rnd(41), neve = P(THREE, '#ffffff', { roughness: 0.85 });
    const sent = new THREE.Mesh(new THREE.PlaneGeometry(6, 60), P(THREE, '#d7dfe8')); sent.rotation.x = -Math.PI / 2; sent.position.set(0, 0.02, -20); sent.receiveShadow = true; g.add(sent);
    for (const [x, z, s, h] of [[-50, -80, 30, 44], [-14, -95, 38, 56], [26, -85, 30, 46], [60, -100, 34, 50], [-80, -100, 32, 44]]) {
      const m = new THREE.Mesh(new THREE.ConeGeometry(s, h, 7), P(THREE, '#8a9bb5', { flatShading: true })); m.position.set(x, h / 2 - 1, z); g.add(m);
      const n = new THREE.Mesh(new THREE.ConeGeometry(s * 0.55, h * 0.55, 7), P(THREE, '#ffffff', { flatShading: true })); n.position.set(x, h - 1 - h * 0.275 + 0.3, z); g.add(n);
    }
    const pino = (x, z, s = 1) => {
      const a = new THREE.Group(); a.position.set(x, 0, z); a.scale.setScalar(s); g.add(a);
      cubo(THREE, a, 0.7, 2, 0.7, '#7a4b2a', 0, 1, 0, { r: 0.1 });
      for (let i = 0; i < 3; i++) {
        const c = new THREE.Mesh(new THREE.ConeGeometry(2.4 - i * 0.6, 2.6, 7), P(THREE, ['#2f6d4a', '#357a52', '#3d875a'][i], { flatShading: true })); c.position.y = 2.6 + i * 1.5; c.castShadow = true; a.add(c);
        const k = new THREE.Mesh(new THREE.ConeGeometry((2.4 - i * 0.6) * 0.62, 1.1, 7), neve); k.position.y = 3.3 + i * 1.5; a.add(k);   // neve sui rami
      }
    };
    for (let i = 0; i < 14; i++) pino(-48 + i * 7 + r() * 2, -24 - r() * 16, 1 + r() * 0.8);
    for (const [x, z] of [[-13, -4], [14, -6], [19, 2], [-18, 3]]) pino(x, z, 1.3);
    // la fabbrica: capannone di mattoni con il tetto innevato, la ciminiera e l'insegna
    const f = casa(THREE, g, 0, -13, { w: 16, h: 6.5, d: 9, col: '#b5734f', tetto: '#5a6470', seed: 5, scritta: 'FABBRICA' });
    cubo(THREE, f, 17.2, 0.5, 10.2, '#ffffff', 0, 6.5 + 6.5 * 0.38 - 0.1, 0, { r: 0.2 }).scale.set(1, 1, 1);
    cubo(THREE, f, 1.4, 6, 1.4, '#8f5a3f', 5.5, 9.5, -1.5, { r: 0.05 });
    cubo(THREE, f, 1.6, 0.4, 1.6, '#ffffff', 5.5, 12.6, -1.5, { r: 0.1 });
    for (let i = 0; i < 4; i++) { const fumo = new THREE.Mesh(new THREE.SphereGeometry(0.9 + i * 0.35, 12, 10), P(THREE, '#e9edf2', { transparent: true, opacity: 0.85 - i * 0.15 })); fumo.position.set(5.5 + i * 0.9, 13.6 + i * 1.3, -1.5); f.add(fumo); }
    // la vita intorno alla fabbrica: casse, barili, legna accatastata, lanterne accese, uno slittino
    cassa(THREE, g, -7.5, -7.6, 1, 0.2); cassa(THREE, g, -9.6, -7.2, 0.9, -0.3); cassa(THREE, g, -8.5, -7.4, 0.8, 0.5, 1.95);
    barile(THREE, g, 7.6, -7.4); barile(THREE, g, 9.4, -7.9, '#7a5534');
    for (let k = 0; k < 9; k++) { const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 3, 10), P(THREE, '#8a5f3a')); tr.rotation.z = Math.PI / 2; tr.position.set(12.5, 0.32 + Math.floor(k / 3) * 0.6, -8.4 + (k % 3) * 0.66 + (Math.floor(k / 3) % 2) * 0.33); tr.castShadow = true; g.add(tr); }
    lanterna(THREE, g, -3.2, 4.2, -8.3); lanterna(THREE, g, 3.2, 4.2, -8.3);
    cubo(THREE, g, 1.6, 0.25, 3.4, '#c8322c', -12, 0.55, 3.5, { r: 0.1 }); for (const s2 of [-0.7, 0.7]) cubo(THREE, g, 0.12, 0.45, 3.8, '#3a3d44', -12 + s2, 0.22, 3.5, { r: 0.05 });
    // cumuli di neve
    for (let i = 0; i < 14; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(1 + r() * 1.4, 14, 10), neve); c.scale.y = 0.35; c.position.set(-22 + r() * 44, 0, -8 + r() * 14); if (Math.abs(c.position.x) < 6 && c.position.z > -6) continue; c.receiveShadow = true; g.add(c); }
    return { cielo: '#bcd6ee', nebbia: ['#dde9f5', 60, 170] };
  },
  // 2026-12-02 (reel delle Dr. Martens): pista da sci in alta montagna, con le bandierine dello slalom, lo skilift e la baita
  pista(THREE, g) {
    pavimento(THREE, g, 400, 400, '#f1f5fa');
    const r = rnd(57), neve = P(THREE, '#ffffff', { roughness: 0.85 });
    for (const [x, z, s, h] of [[-60, -90, 34, 56], [-18, -110, 44, 70], [28, -95, 36, 60], [70, -110, 40, 64], [-95, -105, 36, 50]]) {
      const m = new THREE.Mesh(new THREE.ConeGeometry(s, h, 7), P(THREE, '#8796b3', { flatShading: true })); m.position.set(x, h / 2 - 1, z); g.add(m);
      const n = new THREE.Mesh(new THREE.ConeGeometry(s * 0.62, h * 0.62, 7), P(THREE, '#ffffff', { flatShading: true })); n.position.set(x, h - 1 - h * 0.31 + 0.3, z); g.add(n);
    }
    // la pista battuta che scende verso di noi, con i segni degli sci
    const pista = new THREE.Mesh(new THREE.PlaneGeometry(12, 90), P(THREE, '#e4ebf3', { roughness: 0.7 })); pista.rotation.x = -Math.PI / 2; pista.position.set(0, 0.02, -30); pista.receiveShadow = true; g.add(pista);
    for (let k = 0; k < 6; k++) { const s2 = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 70), P(THREE, '#cfd9e6')); s2.rotation.x = -Math.PI / 2; s2.rotation.z = (r() - 0.5) * 0.08; s2.position.set(-3 + k * 1.2 + r(), 0.03, -25); g.add(s2); }
    const pino = (x, z, sc = 1) => {
      const a = new THREE.Group(); a.position.set(x, 0, z); a.scale.setScalar(sc); g.add(a);
      cubo(THREE, a, 0.7, 2, 0.7, '#7a4b2a', 0, 1, 0, { r: 0.1 });
      for (let i = 0; i < 3; i++) {
        const c = new THREE.Mesh(new THREE.ConeGeometry(2.4 - i * 0.6, 2.6, 7), P(THREE, ['#2f6d4a', '#357a52', '#3d875a'][i], { flatShading: true })); c.position.y = 2.6 + i * 1.5; c.castShadow = true; a.add(c);
        const k = new THREE.Mesh(new THREE.ConeGeometry((2.4 - i * 0.6) * 0.62, 1.1, 7), neve); k.position.y = 3.3 + i * 1.5; a.add(k);
      }
    };
    for (let i = 0; i < 16; i++) { const x = -52 + i * 7 + r() * 2; if (Math.abs(x) < 8) continue; pino(x, -20 - r() * 20, 1 + r() * 0.8); }
    for (const [x, z] of [[-14, -2], [15, -4], [20, 4], [-19, 5]]) pino(x, z, 1.3);
    // bandierine dello slalom, rosse e blu
    for (let k = 0; k < 8; k++) {
      const x = (k % 2 ? 3.2 : -3.2) + (r() - 0.5), z = -6 - k * 6, col = k % 2 ? '#2f6fd1' : '#e0392f';
      cubo(THREE, g, 0.1, 2.2, 0.1, '#f4f4f4', x, 1.1, z, { r: 0.02 });
      const b = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.8), P(THREE, col, { side: THREE.DoubleSide })); b.position.set(x + 0.6, 1.7, z); g.add(b);
    }
    // skilift: piloni con il cavo e i seggiolini
    for (const z of [-10, -32, -54]) { cubo(THREE, g, 0.6, 9, 0.6, '#5a6470', 11, 4.5, z, { r: 0.05 }); cubo(THREE, g, 4, 0.4, 0.5, '#5a6470', 11, 9, z, { r: 0.05 }); }
    for (const dx of [-1.8, 1.8]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 50, 6), P(THREE, '#2b2f36')); c.rotation.x = Math.PI / 2; c.position.set(11 + dx, 8.8, -32); g.add(c); }
    for (const [dx, z] of [[-1.8, -18], [1.8, -26], [-1.8, -42], [1.8, -48]]) { const s3 = new THREE.Group(); s3.position.set(11 + dx, 8.8, z); g.add(s3); cubo(THREE, s3, 0.08, 2.2, 0.08, '#2b2f36', 0, -1.1, 0); cubo(THREE, s3, 1.6, 0.2, 0.8, '#e0392f', 0, -2.2, 0, { r: 0.08 }); }
    // la baita col tetto innevato e le lanterne accese
    const b = casa(THREE, g, -12, -14, { w: 9, h: 5, d: 7, col: '#8a5a3a', tetto: '#4a3a30', seed: 9 });
    cubo(THREE, b, 10, 0.5, 8, '#ffffff', 0, 5 + 5 * 0.38 - 0.1, 0, { r: 0.2 });
    lanterna(THREE, g, -9, 3.6, -10.3);
    for (const [x, z] of [[-7.5, -9.5], [-6.6, -9.8]]) { cubo(THREE, g, 0.18, 2.4, 0.08, '#c8432f', x, 1.2, z, { r: 0.04 }); }   // sci appoggiati alla baita
    for (let i = 0; i < 12; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(1 + r() * 1.4, 14, 10), neve); c.scale.y = 0.35; c.position.set(-22 + r() * 44, 0, -8 + r() * 14); if (Math.abs(c.position.x) < 7 && c.position.z > -8) continue; c.receiveShadow = true; g.add(c); }
    return { cielo: '#b8d6f2', nebbia: ['#e2ecf7', 60, 180] };
  },
  // Parigi alla fine del Settecento (2026-12-04, sanculotti): piazza col selciato, palazzi di pietra con la mansarda,
  // tricolori ai balconi, lanterne, un carretto e i barili. Pomeriggio dorato.
  parigi(THREE, g, o = {}) {
    pavimento(THREE, g, 400, 400, '#b9a58a');
    const sel = tela(THREE, 512, 512, (c, w, h) => {
      c.fillStyle = '#8d8478'; c.fillRect(0, 0, w, h); const r = rnd(12);
      for (let y = 0; y < h; y += 26) for (let x = -((y / 26) % 2) * 17; x < w; x += 34) {
        c.fillStyle = tono('#b8ad9c', (r() - 0.5) * 0.2); c.beginPath(); c.ellipse(x + 17, y + 13, 15, 11, 0, 0, 7); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.12)'; c.beginPath(); c.ellipse(x + 13, y + 9, 7, 4, 0, 0, 7); c.fill();
      }
    });
    sel.wrapS = sel.wrapT = THREE.RepeatWrapping; sel.repeat.set(14, 10);
    pavimento(THREE, g, 70, 50, '#ffffff', 0.02, sel).position.z = -4;
    const cols = ['#e9dcc2', '#e2d2b2', '#efe5d0', '#dccbad', '#e7d9bf'], pers = ['#4f6f6a', '#3f5876', '#6b4f3a', '#556b4a'];
    [-24, -12, 0, 12, 24].forEach((x, i) => palazzo(THREE, g, x, -22, { w: 11.4, piani: 3 + (i % 2), col: cols[i], persiane: pers[i % 4], seed: i + 3, bandiera: i % 2 === 1, croce: !!o.inglese }));
    [[-30, -6], [-30, 7]].forEach(([x, z], i) => palazzo(THREE, g, x, z, { w: 12, piani: 3, col: cols[(i + 2) % 5], persiane: pers[(i + 1) % 4], ry: Math.PI / 2, seed: i + 11, bandiera: i === 0, croce: !!o.inglese }));
    [[30, -6], [30, 7]].forEach(([x, z], i) => palazzo(THREE, g, x, z, { w: 12, piani: 3, col: cols[(i + 4) % 5], persiane: pers[(i + 2) % 4], ry: -Math.PI / 2, seed: i + 21, bandiera: i === 1, croce: !!o.inglese }));
    for (const [x, z] of [[-11, -8], [11, -8], [-18, 6], [18, 6]]) lampioneAntico(THREE, g, x, z);
    // carretto di legno con le ruote e i barili
    const car = new THREE.Group(); car.position.set(-13, 0, -3); car.rotation.y = 0.5; g.add(car);
    cubo(THREE, car, 4.2, 0.3, 2.4, '#8a5f3a', 0, 1.5, 0); for (const s of [-1, 1]) cubo(THREE, car, 4.2, 0.8, 0.15, '#7a5232', 0, 2.0, s * 1.15);
    for (const s of [-1, 1]) { const ru = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.12, 8, 20), P(THREE, '#5b3d24')); ru.position.set(0.3, 0.95, s * 1.4); car.add(ru); const mo = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.3, 10), P(THREE, '#5b3d24')); mo.rotation.x = Math.PI / 2; mo.position.set(0.3, 0.95, s * 1.4); car.add(mo); }
    cubo(THREE, car, 0.15, 0.15, 3.4, '#7a5232', -2.9, 1.2, 0.6).rotation.y = 0.2;
    const barile = (x, z, s = 1) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.62 * s, 0.62 * s, 1.5 * s, 16), P(THREE, '#9a6a3e')); b.position.set(x, 0.75 * s, z); b.castShadow = b.receiveShadow = true; g.add(b); for (const y of [-0.45, 0.45]) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.64 * s, 0.05, 6, 20), P(THREE, '#3b3d44')); c.rotation.x = Math.PI / 2; c.position.set(x, (0.75 + y) * s, z); g.add(c); } };
    barile(13, -5); barile(14.4, -4.2, 0.9); barile(13.6, -3.1, 0.85);
    return { cielo: '#9cc8f0', nebbia: ['#f0d6b4', 55, 150] };
  },
  // 2026-12-04 (storia delle Clarks): Kingston, cortile di una strada al tramonto: terra battuta, casette caraibiche
  // col tetto di lamiera, palme, il sound system della festa, le lucine tirate e la bandiera giamaicana
  kingston(THREE, g) {
    const terra = tela(THREE, 512, 512, (c, w, h) => { c.fillStyle = '#c9a979'; c.fillRect(0, 0, w, h); const r = rnd(31);
      for (let i = 0; i < 900; i++) { c.fillStyle = tono('#c9a979', (r() - 0.5) * 0.22); c.beginPath(); c.ellipse(r() * w, r() * h, 2 + r() * 8, 1 + r() * 5, r() * 3, 0, 7); c.fill(); } });
    terra.wrapS = terra.wrapT = THREE.RepeatWrapping; terra.repeat.set(40, 40);
    pavimento(THREE, g, 400, 400, '#ffffff', 0, terra);
    const cols = ['#7fd3c4', '#f6d36b', '#f29ab8', '#9cc6ea', '#f5a66b', '#c7e88a'];
    [-26, -16, -6, 6, 16, 26].forEach((x, i) => casetta(THREE, g, x, -22, { col: cols[i], w: 8.5, h: 4.4 + (i % 2) * 0.6, seed: i + 2, scritta: i === 3 ? 'KINGSTON' : null }));
    [[-27, 4], [27, 4]].forEach(([x, z], i) => casetta(THREE, g, x, z, { col: cols[(i + 2) % 6], ry: i ? -Math.PI / 2 : Math.PI / 2, seed: i + 9 }));
    soundSystem(THREE, g, -13, -11, 0.35);
    for (const [x, z, h, pg, ry] of [[-21, -12, 10, 1.6, 0.4], [20, -13, 11, 1.8, 2.6], [-24, 8, 9, 1.4, -0.3], [23, 9, 10, 1.5, 3.4], [9, -17, 12, 1.2, 2.2]]) palma(THREE, g, x, z, { h, piega: pg, ry, seed: x });
    // lucine della festa tirate tra due pali
    const palo = (x, z) => cubo(THREE, g, 0.22, 7.5, 0.22, '#6b4a2e', x, 3.75, z, { r: 0.04 });
    palo(-17, -6); palo(17, -6);
    const colL = ['#ffd23f', '#ff6b4a', '#5ad1ff', '#7dff8a'];
    for (let k = 0; k <= 26; k++) { const t = k / 26, x = -17 + 34 * t, y = 7.3 - 2.4 * Math.sin(t * Math.PI);
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), P(THREE, colL[k % 4], { emissive: colL[k % 4], emissiveIntensity: 1.6 })); b.position.set(x, y, -6); g.add(b); }
    // bandiera giamaicana: croce di Sant'Andrea gialla, triangoli verdi sopra e sotto, neri ai lati
    const tb = tela(THREE, 192, 96, (c, w, h) => { c.fillStyle = '#009b3a'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; for (const [a, b] of [[0, w * 0.5], [w, w * 0.5]]) { c.beginPath(); c.moveTo(a, 0); c.lineTo(b, h / 2); c.lineTo(a, h); c.fill(); }
      c.strokeStyle = '#fed100'; c.lineWidth = h * 0.18; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, h); c.moveTo(w, 0); c.lineTo(0, h); c.stroke(); });
    cubo(THREE, g, 0.18, 9, 0.18, '#d9d9d9', 13, 4.5, -10, { r: 0.04 });
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6, 8, 1), P(THREE, '#fff', { map: tb, side: THREE.DoubleSide })); fl.scale.set(1.35, 1.1, 1);
    fl.position.set(14.65, 8.1, -10); fl.castShadow = true; g.add(fl); g.userData.bandiere = [fl];
    for (const [x, z] of [[-6, -14], [7, -13]]) cassa(THREE, g, x, z, 1, 0.3);
    return { cielo: '#9cc8f0', nebbia: ['#f2c9a0', 50, 150] };
  },
  // 2026-12-05 (storia dei jeans tirati dai muli): Paia, paese di piantagione a Maui negli anni '40. Strada di terra
  // rossa, l'emporio di legno con la veranda e l'insegna, casette di legno, la canna da zucchero alta dietro lo
  // steccato, palme, il vulcano verde sullo sfondo, barili e casse. Pomeriggio caldo.
  maui(THREE, g) {
    const terra = tela(THREE, 512, 512, (c, w, h) => { c.fillStyle = '#b9784f'; c.fillRect(0, 0, w, h); const r = rnd(17);
      for (let i = 0; i < 900; i++) { c.fillStyle = tono('#b9784f', (r() - 0.5) * 0.24); c.beginPath(); c.ellipse(r() * w, r() * h, 2 + r() * 8, 1 + r() * 5, r() * 3, 0, 7); c.fill(); } });
    terra.wrapS = terra.wrapT = THREE.RepeatWrapping; terra.repeat.set(40, 40);
    pavimento(THREE, g, 400, 400, '#ffffff', 0, terra);
    // l'emporio al centro e le casette di legno ai lati
    casetta(THREE, g, 0, -22, { col: '#efe6cf', w: 14, h: 5.6, d: 7, seed: 3, scritta: 'PAIA STORE' });
    [[-17, '#9cc79a'], [-30, '#e9d27a'], [17, '#c9e0ef'], [30, '#f0b48a']].forEach(([x, col], i) => casetta(THREE, g, x, -21, { col, w: 9, h: 4.4 + (i % 2) * 0.5, seed: i + 5 }));
    // il vulcano verde sullo sfondo (Haleakala) con le nuvole basse
    const monte = new THREE.Mesh(new THREE.ConeGeometry(70, 30, 40, 1, true), P(THREE, '#5f8f5a', { roughness: 1 })); monte.scale.z = 0.5; monte.position.set(10, 13, -130); g.add(monte);
    const monte2 = new THREE.Mesh(new THREE.ConeGeometry(45, 18, 32, 1, true), P(THREE, '#6f9d64', { roughness: 1 })); monte2.scale.z = 0.5; monte2.position.set(-60, 8, -110); g.add(monte2);
    for (const [x, y, z, sx] of [[-20, 22, -118, 14], [30, 25, -122, 18], [-70, 15, -100, 10]]) { const n = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), P(THREE, '#ffffff', { roughness: 1 })); n.scale.set(sx, 3, 4); n.position.set(x, y, z); g.add(n); }
    // la canna da zucchero dietro lo steccato: file di canne verdi alte con le foglie in cima (instanziate)
    const r = rnd(23), canna = new THREE.CylinderGeometry(0.09, 0.11, 1, 6), foglia = new THREE.ConeGeometry(0.5, 1.6, 4);
    const mC = P(THREE, '#8fae4a'), mF = P(THREE, '#4f8f3a', { side: THREE.DoubleSide });
    const posC = []; for (let x = -60; x <= 60; x += 0.9) for (let z = -34; z >= -60; z -= 1.3) { if (Math.abs(x) < 40 && z > -28) continue; posC.push([x + (r() - 0.5) * 0.6, z + (r() - 0.5) * 0.8, 3.2 + r() * 1.6, r()]); }
    const ic = new THREE.InstancedMesh(canna, mC, posC.length), ifo = new THREE.InstancedMesh(foglia, mF, posC.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
    posC.forEach(([x, z, h, a], i) => { M.compose(new THREE.Vector3(x, h / 2, z), Q.setFromEuler(E.set(0.05 * (a - 0.5), 0, 0.08 * (a - 0.5))), new THREE.Vector3(1, h, 1)); ic.setMatrixAt(i, M);
      M.compose(new THREE.Vector3(x, h + 0.5, z), Q.setFromEuler(E.set(0.3 * (a - 0.5), a * 6, 0.4 * (a - 0.5))), new THREE.Vector3(1.4, 1, 0.3)); ifo.setMatrixAt(i, M); });
    ic.castShadow = ifo.castShadow = true; g.add(ic, ifo);
    // steccato di legno davanti alla canna
    for (let x = -58; x <= 58; x += 2.4) { if (Math.abs(x) < 38) continue; cubo(THREE, g, 0.18, 1.6, 0.18, '#d8c9a8', x, 0.8, -30, { r: 0.03 }); }
    for (const sx of [-1, 1]) for (const y of [0.6, 1.25]) cubo(THREE, g, 20, 0.12, 0.08, '#d8c9a8', sx * 48, y, -30, { r: 0.02 });
    for (const [x, z, h, pg, ry] of [[-24, -10, 11, 1.6, 0.4], [23, -12, 12, 1.8, 2.6], [-26, 9, 10, 1.4, -0.3], [25, 8, 11, 1.5, 3.4], [-9, -30, 13, 1.2, 2.2], [11, -31, 12, 1.4, 0.9]]) palma(THREE, g, x, z, { h, piega: pg, ry, seed: x + 40 });
    // barili e casse davanti all'emporio, un carretto
    for (const [x, z, s, ry] of [[-8, -13, 1, 0.3], [-6.4, -12.6, 0.8, 0.9], [9, -13.5, 1, -0.2]]) cassa(THREE, g, x, z, s, ry);
    for (const [x, z] of [[7, -12], [8.2, -11.4]]) barile(THREE, g, x, z, '#7a5232');
    return { cielo: '#8fc4ef', nebbia: ['#f3d2a8', 60, 170] };
  },
  // l'ufficio dell'azienda a San Francisco (2026-12-05, storia dei jeans): lo stesso ufficio con la parete sabbia e
  // l'insegna della città, senza il nome dell'azienda (è il segreto del video)
  sanfrancisco(THREE, g, o) { return COSTRUTTORI.ufficio(THREE, g, { ...o, insegna: 'SAN FRANCISCO', parete: '#d8c7a0', scaffale: 'jeans' }); },
  // 2026-12-04: New York, marciapiede davanti ai palazzi di mattoni con la scala antincendio, il taxi giallo, l'idrante
  newyork(THREE, g) {
    pavimento(THREE, g, 400, 400, '#55585f');
    cubo(THREE, g, 400, 0.24, 9, '#bdb8b0', 0, 0.12, -1, { r: 0, ombra: false });
    for (let x = -100; x < 100; x += 2.2) cubo(THREE, g, 0.05, 0.25, 9, '#a8a39b', x, 0.13, -1, { r: 0, ombra: false });
    cubo(THREE, g, 400, 0.1, 14, '#3e4148', 0, 0.05, 12, { r: 0, ombra: false });
    for (let x = -100; x < 100; x += 6) cubo(THREE, g, 3, 0.12, 0.3, '#f2c230', x, 0.1, 12, { r: 0, ombra: false });
    const cols = ['#a4553d', '#8f4a36', '#b8694a', '#7d4433', '#a25f48'];
    [-26, -14, -2, 10, 22].forEach((x, i) => palazzoNY(THREE, g, x, -11, { w: 11.4, h: 15 + (i % 3) * 3, col: cols[i], seed: i + 4, serbatoio: i % 2 === 0, scritta: i === 2 ? 'NEW YORK' : i === 4 ? 'DELI' : null }));
    // taxi giallo parcheggiato
    const tx = new THREE.Group(); tx.position.set(16, 0, 9); tx.rotation.y = Math.PI / 2 + 0.1; g.add(tx);
    cubo(THREE, tx, 2.4, 1.1, 5.4, '#f4c21b', 0, 1.0, 0, { r: 0.3 }); cubo(THREE, tx, 2.1, 0.9, 2.8, '#f4c21b', 0, 1.9, -0.2, { r: 0.25 });
    cubo(THREE, tx, 2.15, 0.6, 2.6, P(THREE, '#1c2430', { roughness: 0.15 }), 0, 1.95, -0.2, { r: 0.2 }); cubo(THREE, tx, 0.9, 0.35, 0.4, '#f6f1e6', 0, 2.5, -0.2, { r: 0.08 });
    cubo(THREE, tx, 2.46, 0.18, 5.0, '#1d1d1f', 0, 1.0, 0, { r: 0.04 });
    for (const [sx, sz] of [[-1.1, 1.7], [1.1, 1.7], [-1.1, -1.7], [1.1, -1.7]]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.4, 18), P(THREE, '#141414')); r.rotation.z = Math.PI / 2; r.position.set(sx, 0.55, sz); tx.add(r); }
    // idrante rosso e lampioni
    const idr = new THREE.Group(); idr.position.set(-8, 0.24, 2.6); g.add(idr);
    const fusto = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 1.3, 14), P(THREE, '#c8262e')); fusto.position.y = 0.65; idr.add(fusto);
    const testa = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 10), P(THREE, '#c8262e')); testa.position.y = 1.32; idr.add(testa);
    const bocca = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.9, 10), P(THREE, '#a51f26')); bocca.rotation.z = Math.PI / 2; bocca.position.y = 0.85; idr.add(bocca);
    for (const x of [-15, 13]) lampione(THREE, g, x, 3.0);
    return { cielo: '#9cc8f0', nebbia: ['#f0d0b0', 55, 160] };
  },
  // 2026-12-04 (storia del nero vietato): piazza inglese del Seicento, la stessa di parigi con la croce di San Giorgio
  londra(THREE, g, o) { return COSTRUTTORI.parigi(THREE, g, { ...o, inglese: true }); },
  // ufficio della ditta della carta negli anni Sessanta (2026-12-04, storia del vestito di carta): pareti verde
  // acqua, l'insegna della marca (inventata: niente Scott), la scrivania col telefono a disco e la macchina da
  // scrivere, lo scaffale pieno di rotoli, la finestra con le tende arancioni, il pannello di legno sotto.
  ufficio(THREE, g, o) {
    pavimento(THREE, g, 40, 40, '#ffffff', 0, texParquet(THREE, '#c89a64'));
    const parete = o.parete || '#8fcfc0';
    cubo(THREE, g, 40, 16, 0.5, parete, 0, 8, -12, { r: 0 });
    cubo(THREE, g, 40, 3.2, 0.3, '#8a5f3a', 0, 1.6, -11.6, { r: 0.04 });                          // boiserie
    for (const s of [-1, 1]) cubo(THREE, g, 0.5, 16, 40, tono(parete, -0.08), s * 18, 8, 6, { r: 0 });
    insegna(THREE, g, o.insegna || 'CARTA SOFFICE', -6, 11.5, -11.6, 9, 2.0, { sfondo: '#e0332b' });
    finestra(THREE, g, 6, 8.6, -11.7, 5, 4.5); tende(THREE, g, 6, 8.6, -11.7, 5, 4.5, '#f0a24a');
    // orologio da parete
    const or = new THREE.Group(); or.position.set(13.5, 11, -11.6); g.add(or);
    const qd = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.2, 32), P(THREE, '#fbf6ea')); qd.rotation.x = Math.PI / 2; or.add(qd);
    const gh = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.12, 8, 32), P(THREE, '#3b3d44')); or.add(gh);
    for (const [l, a] of [[0.75, 0.4], [0.5, 2.2]]) { const la = cubo(THREE, or, 0.08, l, 0.06, '#1d1d1f', 0, 0, 0.15, { r: 0 }); la.geometry.translate(0, l / 2, 0); la.rotation.z = a; }
    // scrivania di legno con telefono a disco, macchina da scrivere e lampada
    cubo(THREE, g, 8, 0.4, 3.6, '#9a6a3e', 8, 3.0, -6.5); cubo(THREE, g, 2.6, 2.8, 3.4, '#8a5f3a', 5.2, 1.4, -6.5); cubo(THREE, g, 2.6, 2.8, 3.4, '#8a5f3a', 10.8, 1.4, -6.5);
    for (let i = 0; i < 3; i++) cubo(THREE, g, 0.6, 0.14, 0.1, '#e0b64a', 5.2, 2.2 - i * 0.8, -4.75, { r: 0.03 });
    cubo(THREE, g, 1.6, 0.6, 1.2, '#1d1d1f', 6.0, 3.5, -6.2, { r: 0.2 }); cubo(THREE, g, 1.8, 0.25, 0.4, '#1d1d1f', 6.0, 4.0, -6.2, { r: 0.12 });
    const disco = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.06, 20), P(THREE, '#e9e4d8')); disco.position.set(6.0, 3.83, -5.9); disco.rotation.x = 0.5; g.add(disco);
    cubo(THREE, g, 2.4, 0.8, 1.8, '#4f7d6a', 9.2, 3.6, -6.4, { r: 0.15 }); cubo(THREE, g, 2.2, 0.9, 0.12, '#fbf8f1', 9.2, 4.3, -6.9, { r: 0.02 });
    lampadaAccesa(THREE, g, 11.2, 3.2, -7.4);
    // scaffale pieno di rotoli di carta, impilati a piramide
    const sc = new THREE.Group(); sc.position.set(-12.5, 0, -9.5); g.add(sc);
    cubo(THREE, sc, 6.4, 9, 0.3, '#8a5f3a', 0, 4.5, -1.2); for (const y of [0.2, 3.1, 6.0, 8.9]) cubo(THREE, sc, 6.4, 0.22, 2.4, '#9a6a3e', 0, y, 0);
    for (const s of [-1, 1]) cubo(THREE, sc, 0.25, 9, 2.4, '#8a5f3a', s * 3.1, 4.5, 0);
    if (o.scaffale === 'jeans') {   // pile di jeans piegati, coi risvolti chiari
      const den = ['#2d4a7c', '#3a5d94', '#26406c'];
      for (const y0 of [0.31, 3.21, 6.11]) for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) {
        const c = den[(i + k) % 3]; cubo(THREE, sc, 1.3, 0.34, 1.6, c, -2.2 + i * 1.45, y0 + 0.17 + k * 0.36, 0.3, { r: 0.1 });
        cubo(THREE, sc, 1.32, 0.08, 0.3, '#b7c3db', -2.2 + i * 1.45, y0 + 0.22 + k * 0.36, 1.0, { r: 0.03 });
      }
    } else {
    const bianco = P(THREE, '#f7f5ef', { roughness: 0.95 }), buco = P(THREE, '#9a6a3e');
    const rot = new THREE.CylinderGeometry(0.62, 0.62, 1.1, 24), foro = new THREE.CylinderGeometry(0.24, 0.24, 1.12, 14);
    for (const y0 of [0.31, 3.21, 6.11]) for (let i = 0; i < 4; i++) {
      const r = new THREE.Mesh(rot, bianco); r.position.set(-2.1 + i * 1.4, y0 + 0.55, 0.3); r.castShadow = r.receiveShadow = true; sc.add(r);
      const f = new THREE.Mesh(foro, buco); f.position.copy(r.position); f.position.y += 0.001; f.scale.y = 1.001; sc.add(f);
      if (i < 3) { const r2 = r.clone(); r2.position.set(-1.4 + i * 1.4, y0 + 1.66, 0.3); sc.add(r2); }
    }
    }
    pianta(THREE, g, 15.5, -9.6, 1.1, 6); pianta(THREE, g, -16, 4, 0.9, 2);
    quadro(THREE, g, -17.7, 8.5, -2, { w: 3, h: 2.4, ry: Math.PI / 2, seed: 4 });
    return { cielo: '#d7efe8' };
  },
  // la stanza dei colloqui di un'azienda di oggi (2026-12-09, reel "impara a vestirti"): pareti grigio chiaro, la
  // vetrata sulla città con i palazzi, la scrivania bianca col portatile, la tazza e la pila di curriculum, due
  // sedie per il candidato, la poltrona girevole, l'insegna (inventata), lo scaffale coi raccoglitori colorati,
  // l'erogatore d'acqua, piante e quadri. Aperto verso +z, il centro (-6..6, -4..6) resta libero per il cast.
  colloquio(THREE, g, o) {
    pavimento(THREE, g, 40, 40, '#ffffff', 0, texParquet(THREE, '#b9a58a'));
    const parete = o.parete || '#e4e6ea';
    cubo(THREE, g, 40, 16, 0.5, parete, 0, 8, -12, { r: 0 });
    for (const s of [-1, 1]) cubo(THREE, g, 0.5, 16, 40, tono(parete, -0.06), s * 18, 8, 6, { r: 0 });
    cubo(THREE, g, 40, 0.5, 0.3, '#b8bcc4', 0, 0.25, -11.7, { r: 0 });                                   // battiscopa
    insegna(THREE, g, o.insegna || 'RISORSE UMANE', -9.5, 12.6, -11.6, 7.5, 1.4, { sfondo: '#1f2f5a', colore: '#ffffff' });
    // vetrata sulla città: cielo di giorno, palazzi in controluce, montanti neri
    const vt = new THREE.Group(); vt.position.set(6.5, 7.6, -11.68); g.add(vt);
    const cielo = tela(THREE, 512, 320, (c, W, H) => {
      const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#8fc4f0'); gr.addColorStop(1, '#e6f2fb'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
      const r = rnd(21);
      for (let x = 0; x < W;) { const bw = 30 + r() * 50, bh = H * (0.25 + r() * 0.5); c.fillStyle = ['#7d8ea6', '#93a3b8', '#6c7d95'][Math.floor(r() * 3)];
        c.fillRect(x, H - bh, bw, bh); c.fillStyle = 'rgba(255,255,255,0.35)';
        for (let yy = H - bh + 8; yy < H - 6; yy += 12) for (let xx = x + 5; xx < x + bw - 6; xx += 10) c.fillRect(xx, yy, 5, 6);
        x += bw + 4; }
    });
    const vetro = new THREE.Mesh(new THREE.PlaneGeometry(13, 8), new THREE.MeshStandardMaterial({ map: cielo, emissive: '#ffffff', emissiveMap: cielo, emissiveIntensity: 0.55, roughness: 0.2 }));
    vt.add(vetro);
    cubo(THREE, vt, 13.4, 0.3, 0.3, '#22252b', 0, 4.1, 0.1, { r: 0 }); cubo(THREE, vt, 13.4, 0.3, 0.3, '#22252b', 0, -4.1, 0.1, { r: 0 });
    for (const x of [-6.6, -2.2, 2.2, 6.6]) cubo(THREE, vt, 0.25, 8.4, 0.3, '#22252b', x, 0, 0.1, { r: 0 });
    // scrivania bianca, gambe metalliche, portatile aperto, tazza, pila di curriculum, poltrona girevole
    const sx = 9.5, sz = -6.5;
    cubo(THREE, g, 7, 0.3, 3.2, '#f4f4f2', sx, 3.0, sz, { r: 0.05 });
    for (const dx of [-3.2, 3.2]) cubo(THREE, g, 0.2, 2.9, 2.8, '#9aa0aa', sx + dx, 1.45, sz, { r: 0.03 });
    cubo(THREE, g, 2.0, 0.08, 1.4, '#2a2d33', sx + 0.6, 3.2, sz + 0.2, { r: 0.03 });
    const sch = cubo(THREE, g, 2.0, 1.3, 0.08, '#2a2d33', sx + 0.6, 3.85, sz - 0.5, { r: 0.03 }); sch.rotation.x = -0.25;
    const lum = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.1), new THREE.MeshStandardMaterial({ color: '#cfe4ff', emissive: '#9cc8ff', emissiveIntensity: 0.6 }));
    lum.position.set(sx + 0.6, 3.86, sz - 0.45); lum.rotation.x = -0.25; g.add(lum);
    const tz = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.45, 16), P(THREE, '#e9463c')); tz.position.set(sx - 2.2, 3.38, sz + 0.5); tz.castShadow = true; g.add(tz);
    for (let i = 0; i < 6; i++) cubo(THREE, g, 1.1, 0.05, 1.5, i % 2 ? '#fbfbf7' : '#f1efe6', sx - 1.4 + (i % 3) * 0.03, 3.18 + i * 0.05, sz + 0.1, { r: 0.01, ombra: false });
    lampadaAccesa(THREE, g, sx + 2.8, 3.15, sz - 0.8, '#fff1d6');
    const pol = new THREE.Group(); pol.position.set(sx, 0, sz - 2.8); g.add(pol);
    cubo(THREE, pol, 2.0, 0.4, 1.9, '#1d1d1f', 0, 2.0, 0, { r: 0.15 }); cubo(THREE, pol, 2.0, 2.4, 0.35, '#1d1d1f', 0, 3.3, -0.8, { r: 0.15 });
    cubo(THREE, pol, 0.2, 1.7, 0.2, '#8a9099', 0, 0.95, 0, { r: 0.05 }); cubo(THREE, pol, 1.8, 0.15, 0.2, '#8a9099', 0, 0.12, 0, { r: 0.05 }); cubo(THREE, pol, 0.2, 0.15, 1.8, '#8a9099', 0, 0.12, 0, { r: 0.05 });
    // scaffale coi raccoglitori colorati e le piante, a sinistra contro il muro
    const sc = new THREE.Group(); sc.position.set(-12.5, 0, -10.2); g.add(sc);
    cubo(THREE, sc, 7, 8.6, 0.25, '#d9d4cb', 0, 4.3, -1.0); for (const y of [0.2, 2.9, 5.6, 8.4]) cubo(THREE, sc, 7, 0.2, 2.0, '#e8e3d9', 0, y, 0);
    for (const s of [-1, 1]) cubo(THREE, sc, 0.2, 8.6, 2.0, '#d9d4cb', s * 3.4, 4.3, 0);
    const rac = ['#2f5fa8', '#e9463c', '#f2b632', '#2f8f6b', '#1d1d1f', '#7a5aa8'], rr = rnd(9);
    for (const y0 of [0.3, 3.0]) for (let i = 0; i < 9; i++) cubo(THREE, sc, 0.55, 2.2, 1.6, rac[Math.floor(rr() * 6)], -2.9 + i * 0.68, y0 + 1.1, 0.1, { r: 0.06 });
    pianta(THREE, sc, 1.6, 0, 0.6, 4); sc.children[sc.children.length - 1].position.y = 5.7;
    for (let i = 0; i < 4; i++) cubo(THREE, sc, 1.0, 1.2, 1.2, '#c9a77a', -2.5 + i * 1.1, 6.3, 0.1, { r: 0.08 });
    // erogatore d'acqua
    const er = new THREE.Group(); er.position.set(15.5, 0, -8.5); g.add(er);
    cubo(THREE, er, 1.6, 4.2, 1.6, '#f2f2f0', 0, 2.1, 0, { r: 0.1 });
    const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 2.0, 20), new THREE.MeshPhysicalMaterial({ color: '#8fc8f2', transparent: true, opacity: 0.7, roughness: 0.1 }));
    bt.position.y = 5.2; er.add(bt);
    // due sedie per il candidato davanti alla scrivania
    for (const x of [-13.5, -10.8]) { const se = new THREE.Group(); se.position.set(x, 0, -4.5); se.rotation.y = 0.6; g.add(se);
      cubo(THREE, se, 1.8, 0.3, 1.8, '#2f5fa8', 0, 1.9, 0, { r: 0.1 }); cubo(THREE, se, 1.8, 2.0, 0.25, '#2f5fa8', 0, 3.0, -0.8, { r: 0.1 });
      for (const [a, b] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) cubo(THREE, se, 0.14, 1.8, 0.14, '#8a9099', a, 0.9, b, { r: 0.03 }); }
    // orologio, quadri e piante
    const or = new THREE.Group(); or.position.set(-2.5, 12.2, -11.6); g.add(or);
    const qd = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.2, 32), P(THREE, '#ffffff')); qd.rotation.x = Math.PI / 2; or.add(qd);
    or.add(new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.1, 8, 32), P(THREE, '#1d1d1f')));
    for (const [l, a] of [[0.7, 0.9], [0.45, 3.4]]) { const la = cubo(THREE, or, 0.08, l, 0.06, '#1d1d1f', 0, 0, 0.15, { r: 0 }); la.geometry.translate(0, l / 2, 0); la.rotation.z = a; }
    quadro(THREE, g, -17.7, 8.5, 0, { w: 3, h: 2.4, ry: Math.PI / 2, seed: 7 }); quadro(THREE, g, 17.7, 8.5, 1, { w: 2.6, h: 3, ry: -Math.PI / 2, seed: 3 });
    pianta(THREE, g, 15.8, -2.5, 1.2, 8); pianta(THREE, g, -16, 3, 1.0, 2); pianta(THREE, g, 2.2, -10.6, 0.9, 5);
    return { cielo: '#e6eef6' };
  },
  // casa dei genitori di lei, di sera (2026-12-16, serie "La cena dai genitori di lei", parte 2): una stanza sola,
  // a sinistra l'INGRESSO (porta d'entrata aperta sulla notte col lampione, attaccapanni coi cappotti, specchio tondo,
  // mobiletto con la ciotola delle chiavi e l'abat-jour, scarpiera, passatoia rossa), a destra la SALA DA PRANZO
  // (tavola apparecchiata con tovaglia, piatti, bicchieri, bottiglia, candele accese e pane, lampadario caldo,
  // credenza con le foto di famiglia, finestra con le tende, quadri, piante). Sedie alte 1,5 come le panche dello
  // spogliatoio, ma il seduto ha le gambe dritte in avanti a y 1,5-2,5 per 2 unità e le braccia arrivano a 1 davanti:
  // chi è `seduto` sta a z -7,3 dietro il tavolo (x 7 e 13, un avatar è largo 4) o in testa, a x 2,4 (ry π/2) e 17,6 (ry -π/2).
  // Il pavimento è lungo verso la camera (30x60) come la cameretta, così i campi larghi non vedono il vuoto.
  casaLei(THREE, g, o) {
    pavimento(THREE, g, 40, 60, '#ffffff', 0, texParquet(THREE, '#9c6b45'));
    const parete = o.parete || '#efe0c4';
    const carta = tela(THREE, 256, 256, (c, w, h) => {                  // carta da parati a righe sottili
      c.fillStyle = parete; c.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 32) { c.fillStyle = tono(parete, -0.05); c.fillRect(x, 0, 12, h); c.fillStyle = tono(parete, 0.04); c.fillRect(x + 14, 0, 3, h); }
    });
    carta.wrapS = carta.wrapT = THREE.RepeatWrapping; carta.repeat.set(8, 3);
    cubo(THREE, g, 40, 16, 0.5, P(THREE, '#fff', { map: carta }), 0, 8, -12, { r: 0 });
    for (const s of [-1, 1]) cubo(THREE, g, 0.5, 16, 40, tono(parete, -0.08), s * 20, 8, 8, { r: 0 });
    cubo(THREE, g, 40, 3.2, 0.2, '#7a4e32', 0, 1.6, -11.7, { r: 0 });                                  // boiserie bassa di legno
    cubo(THREE, g, 40, 0.18, 0.3, '#5e3a24', 0, 3.25, -11.6, { r: 0 });
    // --- INGRESSO (x -18..-1) ---
    const px = -7;                                                                            // la porta d'entrata
    const notte = tela(THREE, 256, 512, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0d1430'); gr.addColorStop(1, '#2a3560'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      const r = rnd(4); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.6})`; c.fillRect(r() * w, r() * h * 0.5, 2, 2); }
      const l = c.createRadialGradient(w * 0.72, h * 0.32, 4, w * 0.72, h * 0.32, 90); l.addColorStop(0, 'rgba(255,214,140,1)'); l.addColorStop(1, 'rgba(255,214,140,0)'); c.fillStyle = l; c.fillRect(0, 0, w, h);
      c.fillStyle = '#141414'; c.fillRect(w * 0.715, h * 0.34, 6, h * 0.66);                    // il palo del lampione
      c.fillStyle = '#1c2236'; c.fillRect(0, h * 0.86, w, h * 0.14);                            // il marciapiede
    });
    const buio = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 7.4), new THREE.MeshStandardMaterial({ map: notte, emissive: '#ffffff', emissiveMap: notte, emissiveIntensity: 0.7 }));
    buio.position.set(px, 3.7, -11.72); g.add(buio);
    for (const s of [-1, 1]) cubo(THREE, g, 0.4, 7.8, 0.6, '#f4efe6', px + s * 2.0, 3.9, -11.6, { r: 0.04 });   // stipiti
    cubo(THREE, g, 4.4, 0.4, 0.6, '#f4efe6', px, 7.8, -11.6, { r: 0.04 });
    const cern = new THREE.Group(); cern.position.set(px - 1.8, 0, -11.5); cern.rotation.y = -1.15; g.add(cern);   // anta aperta verso dentro
    cubo(THREE, cern, 3.6, 7.4, 0.25, '#7a3a2a', 1.8, 3.7, 0, { r: 0.05 });
    for (const [yy, hh] of [[5.4, 2.6], [2.0, 2.8]]) cubo(THREE, cern, 2.6, hh, 0.32, '#6a3022', 1.8, yy, 0, { r: 0.08 });   // pannelli
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), P(THREE, '#d9b25a', { metalness: 0.8, roughness: 0.3 })); pom.position.set(3.2, 3.6, 0.25); cern.add(pom);
    const zerbino = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), P(THREE, '#8a6a42', { roughness: 1 })); zerbino.rotation.x = -PI / 2; zerbino.position.set(px, 0.03, -10.2); g.add(zerbino);
    const pass = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 12), P(THREE, '#9c2a2a', { roughness: 1 })); pass.rotation.x = -PI / 2; pass.position.set(px + 0.6, 0.025, -3.2); pass.receiveShadow = true; g.add(pass);
    const bordoP = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 11.6), P(THREE, '#c9a54a', { roughness: 1 })); bordoP.rotation.x = -PI / 2; bordoP.position.set(px + 0.6, 0.028, -3.2); g.add(bordoP);
    const centroP = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 11.3), P(THREE, '#9c2a2a', { roughness: 1 })); centroP.rotation.x = -PI / 2; centroP.position.set(px + 0.6, 0.031, -3.2); g.add(centroP);
    // attaccapanni a muro coi cappotti e la sciarpa
    cubo(THREE, g, 5, 0.4, 0.4, '#6b4a2e', -14, 8.4, -11.6, { r: 0.05 });
    [['#3b3f4a', -15.6], ['#a8643a', -14.2], ['#2f4a6b', -12.8]].forEach(([c, x], i) => {
      cubo(THREE, g, 1.3, 3.6, 0.7, c, x, 6.3, -11.2, { r: 0.35 }); cubo(THREE, g, 0.12, 0.5, 0.3, '#d9b25a', x, 8.2, -11.4, { r: 0.03 });
      if (i === 1) cubo(THREE, g, 0.4, 3.2, 0.74, '#d84a3a', x + 0.35, 6.0, -10.9, { r: 0.15 });
    });
    // scarpiera con le scarpe di famiglia sopra e sotto
    cubo(THREE, g, 5.0, 2.2, 1.6, '#e8dcc6', -14, 1.1, -10.6, { r: 0.06 });
    for (const s of [-1, 1]) cubo(THREE, g, 2.3, 1.8, 0.1, '#f4ecdc', -14 + s * 1.2, 1.1, -9.78, { r: 0.03 });
    [['#2a1b14', -15.6], ['#c8232c', -14.6], ['#f2f2f2', -13.2], ['#5b3720', -12.4]].forEach(([c, x]) => { cubo(THREE, g, 0.45, 0.4, 1.1, c, x, 2.4, -10.6, { r: 0.18 }); cubo(THREE, g, 0.45, 0.4, 1.1, c, x + 0.5, 2.4, -10.5, { r: 0.18 }); });
    // mobiletto con lo specchio tondo, la ciotola delle chiavi e l'abat-jour
    cubo(THREE, g, 4.2, 0.25, 1.4, '#7a4e32', -1.8, 3.0, -11.0, { r: 0.04 });
    for (const s of [-1, 1]) cubo(THREE, g, 0.22, 2.9, 1.2, '#7a4e32', -1.8 + s * 1.9, 1.45, -11.0, { r: 0.03 });
    const sp = new THREE.Group(); sp.position.set(-1.8, 6.6, -11.65); g.add(sp);
    sp.add(new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.16, 10, 40), P(THREE, '#c9a54a', { metalness: 0.7, roughness: 0.35 })));
    const vetroS = new THREE.Mesh(new THREE.CircleGeometry(1.4, 40), new THREE.MeshStandardMaterial({ color: '#c9d6e3', metalness: 0.9, roughness: 0.08 })); vetroS.position.z = -0.02; sp.add(vetroS);
    const ciot = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 8, 0, PI * 2, PI / 2, PI / 2), P(THREE, '#3f6f8f', { side: THREE.DoubleSide })); ciot.rotation.x = PI; ciot.position.set(-2.6, 3.62, -10.9); g.add(ciot);
    lampadaAccesa(THREE, g, -0.6, 3.12, -11.0, '#ffc77a');
    pianta(THREE, g, -17.6, -7.5, 1.1, 6);
    quadro(THREE, g, -19.7, 8.5, -4, { w: 3.2, h: 2.4, ry: PI / 2, seed: 12 });
    // --- SALA DA PRANZO (x 2..18) ---
    const tx = 10, tz = -3.5;
    const tav = new THREE.Group(); tav.position.y = 0.4; g.add(tav);   // tutto il tavolo 0,4 più su: sotto passano le gambe dritte di chi è seduto
    cubo(THREE, tav, 12, 0.3, 4.2, '#6b4228', tx, 2.75, tz, { r: 0.05 });
    for (const [a, b] of [[-5.2, -1.85], [5.2, -1.85], [-5.2, 1.85], [5.2, 1.85]]) cubo(THREE, tav, 0.3, 3.0, 0.3, '#5a3620', tx + a, 1.1, tz + b, { r: 0.05 });
    cubo(THREE, tav, 12.4, 0.06, 4.6, '#fbf8f1', tx, 2.93, tz, { r: 0.02, ombra: false });                 // tovaglia
    cubo(THREE, tav, 12.4, 0.7, 0.05, '#fbf8f1', tx, 2.6, tz + 2.3, { r: 0.02, ombra: false });   // la tovaglia che scende (solo davanti: dietro ci sono le gambe di chi è seduto)
    cubo(THREE, tav, 11.0, 0.02, 0.9, '#c8232c', tx, 2.97, tz, { r: 0, ombra: false });                    // runner rosso al centro
    const posti = [[-3.0, -1.3], [3.0, -1.3], [-5.1, 0], [5.1, 0], [-3.0, 1.4], [3.0, 1.4]];
    for (const [a, b] of posti) {
      const pi = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.5, 0.08, 24), P(THREE, '#ffffff', { roughness: 0.3 })); pi.position.set(tx + a, 3.0, tz + b); pi.castShadow = true; tav.add(pi);
      const pi2 = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.36, 0.06, 24), P(THREE, '#f1ead8', { roughness: 0.3 })); pi2.position.set(tx + a, 3.07, tz + b); tav.add(pi2);
      const bic = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.1, 0.5, 14), new THREE.MeshPhysicalMaterial({ color: '#dfeef5', transparent: true, opacity: 0.55, roughness: 0.05 }));
      bic.position.set(tx + a + 0.6, 3.22, tz + b - Math.sign(b || 1) * 0.45); tav.add(bic);
      for (const s of [-1, 1]) cubo(THREE, tav, 0.06, 0.02, 0.8, '#c9ccd2', tx + a + s * 0.82, 2.98, tz + b, { r: 0, ombra: false });   // posate
    }
    const bott = new THREE.Group(); bott.position.set(tx + 0.6, 2.96, tz - 0.1); tav.add(bott);
    const vetroB = P(THREE, '#2d4a2a', { roughness: 0.15, metalness: 0.1 });
    const bc = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.0, 16), vetroB); bc.position.y = 0.5; bc.castShadow = true; bott.add(bc);
    const bn = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.2, 0.5, 14), vetroB); bn.position.y = 1.25; bott.add(bn);
    cubo(THREE, bott, 0.5, 0.36, 0.5, '#f1e4c0', 0, 0.5, 0, { r: 0.2, ombra: false });
    for (const dx of [-1.6, -1.0]) {                                                          // candele accese
      const ca = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.9, 12), P(THREE, '#fbf3e0')); ca.position.set(tx + dx, 3.42, tz); tav.add(ca);
      const fi = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), P(THREE, '#ffd27a', { emissive: '#ffb347', emissiveIntensity: 3 })); fi.scale.y = 1.8; fi.position.set(tx + dx, 3.98, tz); tav.add(fi);
    }
    const luceC = new THREE.PointLight('#ffb866', 10, 9, 2); luceC.position.set(tx - 1.3, 4.4, tz); tav.add(luceC);
    const pane = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.9, 6, 12), P(THREE, '#c98a4a', { roughness: 0.9 })); pane.rotation.z = PI / 2; pane.position.set(tx + 1.8, 3.2, tz + 0.1); pane.castShadow = true; tav.add(pane);
    const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.5, 0.4, 24), P(THREE, '#e9dcc4')); ins.position.set(tx + 2.8, 3.16, tz - 0.05); tav.add(ins);   // la ciotola dell'insalata
    for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), P(THREE, i % 3 ? '#5f9b3a' : '#d8423a')); f.position.set(tx + 2.8 + Math.cos(i) * 0.4, 3.42, tz - 0.05 + Math.sin(i * 1.7) * 0.4); tav.add(f); }
    // sedie: due dietro il tavolo (x 8 e 12, z -6), una in testa a sinistra (x 4.4), seduta a 1,5
    // la seduta è un filo più bassa delle cosce (gonne comprese) e lo schienale sta 1,5 dietro: i capelli lunghi non ci entrano
    const sedia = (x, z, ry, h = 1.3) => { const se = new THREE.Group(); se.position.set(x, 0, z); se.rotation.y = ry; g.add(se);
      cubo(THREE, se, 1.9, 0.3, 2.6, '#7a4a2c', 0, h - 0.2, -0.4, { r: 0.08 }); cubo(THREE, se, 1.7, 0.1, 2.4, '#c8a87a', 0, h, -0.4, { r: 0.04 });
      cubo(THREE, se, 1.9, 2.8, 0.25, '#7a4a2c', 0, h + 1.4, -1.6, { r: 0.08 });
      for (const [a, b] of [[-0.8, -1.5], [0.8, -1.5], [-0.8, 0.7], [0.8, 0.7]]) cubo(THREE, se, 0.18, h - 0.3, 0.18, '#5a3620', a, (h - 0.3) / 2, b, { r: 0.04 }); };
    sedia(tx - 3, tz - 3.8, 0); sedia(tx + 3, tz - 3.8, 0); sedia(tx - 7.6, tz, PI / 2); sedia(tx + 7.6, tz, -PI / 2, 1.0);
    // lampadario sopra il tavolo
    cubo(THREE, g, 0.08, 4.5, 0.08, '#2a2420', tx, 13.8, tz, { r: 0 });
    const par = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.2, 24, 1, true), P(THREE, '#e8c890', { emissive: '#ffb866', emissiveIntensity: 1.2, side: THREE.DoubleSide }));
    par.position.set(tx, 11.0, tz); g.add(par);
    const luceL = new THREE.PointLight('#ffcf8a', 30, 18, 2); luceL.position.set(tx, 10.3, tz); g.add(luceL);
    // credenza con le foto di famiglia, finestra con le tende, quadri e piante
    cubo(THREE, g, 7, 3.4, 1.6, '#6b4228', 12.5, 1.7, -10.9, { r: 0.06 });
    for (let i = 0; i < 3; i++) cubo(THREE, g, 2.1, 2.6, 0.1, '#7a4e32', 10.3 + i * 2.2, 1.7, -10.06, { r: 0.04 });
    [[10.2, '#d9b25a', 1.0], [11.6, '#c9ccd2', 1.3], [13.4, '#6b4a2e', 0.9], [14.8, '#d9b25a', 1.1]].forEach(([x, c, h], i) => {
      const f = new THREE.Group(); f.position.set(x, 3.4 + h / 2, -11.0); f.rotation.x = -0.12; g.add(f);
      cubo(THREE, f, h * 0.8, h, 0.1, c, 0, 0, 0, { r: 0.03 });
      const foto = tela(THREE, 64, 80, (cc, w, hh) => { cc.fillStyle = ['#bcd6ea', '#f2d9b8', '#cfe3c4', '#e8c4c4'][i]; cc.fillRect(0, 0, w, hh); cc.fillStyle = '#5a4030'; cc.beginPath(); cc.arc(w * 0.4, hh * 0.45, 9, 0, 7); cc.arc(w * 0.65, hh * 0.5, 8, 0, 7); cc.fill(); cc.fillRect(w * 0.25, hh * 0.6, w * 0.55, hh * 0.4); });
      const im = new THREE.Mesh(new THREE.PlaneGeometry(h * 0.62, h * 0.8), P(THREE, '#fff', { map: foto })); im.position.z = 0.06; f.add(im);
    });
    const vaso = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.25, 1.0, 16), P(THREE, '#2f6f8f')); vaso.position.set(16, 3.9, -10.9); g.add(vaso);
    for (let i = 0; i < 7; i++) { const fl = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), P(THREE, ['#f6c3cf', '#ffffff', '#f2b632'][i % 3])); fl.position.set(16 + Math.cos(i * 0.9) * 0.4, 4.8 + (i % 3) * 0.25, -10.9 + Math.sin(i * 0.9) * 0.3); g.add(fl); }
    finestra(THREE, g, 6.5, 8.6, -11.7, 4, 4.6);
    tende(THREE, g, 6.5, 8.6, -11.7, 4, 4.6, '#b8453a');
    quadro(THREE, g, 15.5, 9.2, -11.7, { w: 3.4, h: 2.6, seed: 4 });
    quadro(THREE, g, 19.7, 8.5, -2, { w: 3, h: 3.6, ry: -PI / 2, seed: 9 });
    pianta(THREE, g, 18, -8.5, 1.3, 3); pianta(THREE, g, 2.4, -10.4, 0.9, 8);
    return { cielo: '#e9dcc8' };
  },
  // matrimonio in giardino al tramonto (2026-12-10, reel dell'ultimo bottone): prato, arco di fiori in fondo, file di
  // sedie bianche coi fiocchi ai lati, tavoli tondi con la tovaglia, i centrotavola e i bicchieri, la torta a tre piani,
  // pali con le lucine tra un palo e l'altro. Il centro (x -6..6, z -4..8) resta libero per il cast.
  matrimonio(THREE, g, o) {
    prato(THREE, g, '#6c9b4a');
    const bianco = '#f7f4ee', r = rnd(41);
    const pavim = new THREE.Mesh(new THREE.PlaneGeometry(9, 26), P(THREE, '#efe6d6')); pavim.rotation.x = -PI / 2; pavim.position.set(0, 0.03, -2); pavim.receiveShadow = true; g.add(pavim);   // passerella chiara
    // arco di fiori in fondo
    const ar = new THREE.Group(); ar.position.set(0, 0, -12); g.add(ar);
    const curva = new THREE.EllipseCurve(0, 0, 4.2, 7.5, 0, PI, false), pts = curva.getPoints(40).map((q) => new THREE.Vector3(q.x, q.y, 0));
    ar.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.22, 8, false), P(THREE, '#e9dcc4')));
    const fiori = ['#f6c3cf', '#ffffff', '#f19bb0', '#fde3a7', '#d97a9a'];
    for (let i = 0; i < 160; i++) { const q = pts[Math.floor(r() * pts.length)], m = new THREE.Mesh(new THREE.SphereGeometry(0.28 + r() * 0.25, 10, 8), P(THREE, fiori[i % 5], { roughness: 0.8 }));
      m.position.set(q.x + (r() - 0.5) * 0.9, q.y + (r() - 0.5) * 0.9, (r() - 0.5) * 0.8); m.castShadow = true; ar.add(m); }
    for (let i = 0; i < 40; i++) { const q = pts[Math.floor(r() * pts.length)], f = new THREE.Mesh(new THREE.SphereGeometry(0.3, 6, 5), P(THREE, '#5f8f45', { flatShading: true })); f.scale.set(1.3, 0.6, 1); f.position.set(q.x + (r() - 0.5), q.y + (r() - 0.5), (r() - 0.5) * 0.9); ar.add(f); }
    // file di sedie bianche ai lati della passerella, coi fiocchi
    for (const sx of [-1, 1]) for (let fila = 0; fila < 4; fila++) for (let k = 0; k < 3; k++) {
      const se = new THREE.Group(); se.position.set(sx * (6.5 + k * 2.2), 0, -9 + fila * 2.6); g.add(se);
      cubo(THREE, se, 1.5, 0.2, 1.4, bianco, 0, 1.7, 0, { r: 0.05 }); cubo(THREE, se, 1.5, 1.8, 0.15, bianco, 0, 2.7, -0.65, { r: 0.05 });
      for (const [a, b] of [[-0.6, -0.55], [0.6, -0.55], [-0.6, 0.55], [0.6, 0.55]]) cubo(THREE, se, 0.12, 1.7, 0.12, bianco, a, 0.85, b, { r: 0.03 });
      if (k === 0) { const fi = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.08, 6, 12), P(THREE, '#f19bb0')); fi.position.set(-sx * 0.78, 2.4, -0.55); fi.rotation.y = PI / 2; se.add(fi); }
    }
    // tavoli tondi del ricevimento davanti, ai lati
    const tavolo = (x, z, torta = false) => {
      const t = new THREE.Group(); t.position.set(x, 0, z); g.add(t);
      const tov = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.45, 2.7, 32), P(THREE, bianco, { roughness: 0.95 })); tov.position.y = 1.35; tov.castShadow = true; tov.receiveShadow = true; t.add(tov);
      if (torta) { [[1.1, 0.9], [0.8, 0.8], [0.5, 0.7]].reduce((y, [rr, h]) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, h, 28), P(THREE, '#fbf6ec', { roughness: 0.7 })); p.position.y = y + h / 2; p.castShadow = true; t.add(p);
          const nastro = new THREE.Mesh(new THREE.TorusGeometry(rr + 0.01, 0.06, 6, 28), P(THREE, '#f19bb0')); nastro.rotation.x = PI / 2; nastro.position.y = y + 0.12; t.add(nastro); return y + h; }, 2.7);
        const top = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), P(THREE, '#f6c3cf')); top.position.y = 5.3; t.add(top); return; }
      const vaso = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.2, 0.7, 14), new THREE.MeshPhysicalMaterial({ color: '#dff0ff', transparent: true, opacity: 0.6, roughness: 0.1 })); vaso.position.y = 3.05; t.add(vaso);
      for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), P(THREE, fiori[i % 5])); m.position.set((r() - 0.5) * 0.6, 3.5 + r() * 0.35, (r() - 0.5) * 0.6); t.add(m); }
      for (let i = 0; i < 6; i++) { const a = i * PI / 3, bi = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.05, 0.5, 10), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, roughness: 0.05 })); bi.position.set(cos(a) * 1.6, 2.95, sin(a) * 1.6); t.add(bi);
        const pi2 = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 20), P(THREE, '#ffffff')); pi2.position.set(cos(a) * 1.2, 2.72, sin(a) * 1.2); t.add(pi2); }
    };
    tavolo(-12, 6); tavolo(12, 5); tavolo(-15.5, -1); tavolo(14.5, -2, true);
    // pali con le lucine calde tra i pali
    const pali = [[-9, -12], [-10, 2], [-9, 12], [9, -12], [10, 2], [9, 12]];
    for (const [x, z] of pali) cubo(THREE, g, 0.25, 9, 0.25, '#7a5a3a', x, 4.5, z, { r: 0.05 });
    const lampadine = new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffcf7a', emissiveIntensity: 2.2 });
    const filo = (a, b) => { const A = new THREE.Vector3(a[0], 8.8, a[1]), B = new THREE.Vector3(b[0], 8.8, b[1]), M = A.clone().lerp(B, 0.5); M.y -= 1.6;
      const cu = new THREE.QuadraticBezierCurve3(A, M, B); g.add(new THREE.Mesh(new THREE.TubeGeometry(cu, 30, 0.025, 4, false), P(THREE, '#2a2a2a')));
      for (let i = 1; i < 14; i++) { const q = cu.getPoint(i / 14), l = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), lampadine); l.position.copy(q); l.position.y -= 0.15; g.add(l); } };
    for (const s of [0, 3]) { filo(pali[s], pali[s + 1]); filo(pali[s + 1], pali[s + 2]); }
    filo(pali[0], pali[3]); filo(pali[1], pali[4]); filo(pali[2], pali[5]);
    // siepe e alberi in fondo
    for (let x = -30; x <= 30; x += 2.4) cubo(THREE, g, 2.6, 3 + r() * 0.6, 2, ['#3f6f33', '#477a39'][Math.round(r())], x, 1.5, -18, { r: 0.5 });
    for (const [x, z, s] of [[-22, -24, 1.6], [-14, -26, 1.3], [16, -25, 1.5], [24, -22, 1.2]]) albero(THREE, g, x, z, s, Math.round(x));
    return { cielo: '#ffcf9c' };
  },
  // red carpet di gala di notte (2026-12-10, reel del mantello giallo al Met Gala): la facciata di un museo con le
  // colonne illuminate in fondo, la scalinata, il tappeto chiaro lungo che scende fino allo spiazzo, i paletti col
  // cordone di velluto, i fotografi dietro le transenne ai lati coi flash che scattano di continuo. Lo spiazzo
  // (x -6..6, z -8..8) è piatto, così lo strascico del mantello ci sta tutto dietro la star.
  metgala(THREE, g, o) {
    pavimento(THREE, g, 80, 80, '#3a3a40');
    const pietra = '#e8e0d0', r = rnd(77);
    // scalinata (da z -9 a -19) e facciata
    for (let i = 0; i < 10; i++) cubo(THREE, g, 40, 0.45 * (i + 1), 1.1, tono(pietra, -0.04 - (i % 2) * 0.03), 0, 0.225 * (i + 1), -9.5 - i * 1.0, { r: 0.02 });
    const yS = 4.5, zF = -21;
    cubo(THREE, g, 44, 18, 2, tono(pietra, -0.08), 0, yS + 9, zF - 1, { r: 0 });
    for (let i = -5; i <= 5; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.9, 13, 20), P(THREE, pietra, { roughness: 0.7 })); c.position.set(i * 3.8, yS + 6.5, zF + 0.8); c.castShadow = true; c.receiveShadow = true; g.add(c);
      cubo(THREE, g, 2.0, 0.6, 2.0, pietra, i * 3.8, yS + 13.2, zF + 0.8); }
    cubo(THREE, g, 44, 2.4, 2.6, pietra, 0, yS + 14.6, zF + 0.6);
    for (let i = -4; i <= 4; i += 2) insegna(THREE, g, 'GALA', i * 3.8 + 1.9, yS + 8, zF + 1.8, 2.4, 6.5, { sfondo: '#1a2a5a', colore: '#f2d38a' });   // stendardi tra le colonne
    // luci calde che salgono sulla facciata
    for (let i = -5; i <= 5; i += 2) { const l = new THREE.PointLight('#ffd9a0', 30, 16, 2); l.position.set(i * 3.8, yS + 1.5, zF + 3); g.add(l); }
    // tappeto chiaro che scende dalla scalinata allo spiazzo
    const tap = '#efe3cf';
    for (let i = 0; i < 10; i++) cubo(THREE, g, 8, 0.05, 1.1, tap, 0, 0.45 * (i + 1) + 0.03, -9.5 - i * 1.0, { r: 0, ombra: false });
    const tp = new THREE.Mesh(new THREE.PlaneGeometry(14, 20), P(THREE, tap, { roughness: 0.95 })); tp.rotation.x = -PI / 2; tp.position.set(0, 0.04, 1); tp.receiveShadow = true; g.add(tp);
    // paletti dorati col cordone di velluto
    const oro = P(THREE, '#d9b25a', { metalness: 0.8, roughness: 0.25 }), vel = P(THREE, '#7a1426', { roughness: 0.8 });
    for (const sx of [-1, 1]) { const zz = [-8, -3, 2, 7, 11];
      zz.forEach((z, i) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.4, 12), oro); p.position.set(sx * 8, 1.2, z); g.add(p); const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), oro); b.position.set(sx * 8, 2.5, z); g.add(b);
        const ba = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 0.15, 16), oro); ba.position.set(sx * 8, 0.08, z); g.add(ba);
        if (i < zz.length - 1) { const A = new THREE.Vector3(sx * 8, 2.2, z), B = new THREE.Vector3(sx * 8, 2.2, zz[i + 1]), M = A.clone().lerp(B, 0.5); M.y -= 0.6;
          g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A, M, B), 20, 0.1, 6, false), vel)); } }); }
    // fotografi dietro le transenne, ai lati: sagome a blocchi scure con la macchina e il flash che scatta
    const flash = [];
    for (const sx of [-1, 1]) {
      cubo(THREE, g, 0.3, 1.6, 26, '#9aa0aa', sx * 10.5, 0.8, 0, { r: 0.05 });
      for (let i = 0; i < 9; i++) for (let fila = 0; fila < 2; fila++) {
        const x = sx * (11.8 + fila * 1.9), z = -10 + i * 3 + fila * 1.3, h = 1 + r() * 0.3, f = new THREE.Group(); f.position.set(x, fila * 0.6, z); f.rotation.y = -sx * PI / 2 + (r() - 0.5) * 0.4; g.add(f);
        const vest = ['#1b1b20', '#2a2a33', '#24242c', '#3a3330'][Math.floor(r() * 4)];
        cubo(THREE, f, 1.6, 2 * h, 0.9, vest, 0, 2 + h, 0, { r: 0.1 }); cubo(THREE, f, 1.0, 1.0, 1.0, ['#e0b18a', '#a8724a', '#6b4429', '#f0c9a4'][Math.floor(r() * 4)], 0, 3.6 + 2 * h - 1.9, 0, { r: 0.25 });
        for (const s of [-0.45, 0.45]) cubo(THREE, f, 0.5, 1.8, 0.6, vest, s, 0.9, 0, { r: 0.08 });
        cubo(THREE, f, 0.9, 0.6, 0.6, '#111114', 0, 3.6 + 2 * h - 1.9, 0.8, { r: 0.08 });
        const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.3), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 })); fl.position.set(0, 3.6 + 2 * h - 1.45, 1.12); f.add(fl);
        flash.push({ fl, k: r() * 10, v: 0.7 + r() * 1.4 });
      }
    }
    const luce = new THREE.PointLight('#ffffff', 0, 30, 2); luce.position.set(0, 6, 6); g.add(luce);
    const fa = new THREE.Group(); fa.userData.anima = (t) => {
      let tot = 0;
      for (const q of flash) { const u = (t * q.v + q.k) % 1.7, on = u < 0.07 ? 1 - u / 0.07 : 0; q.fl.material.opacity = on; tot += on; }
      luce.intensity = Math.min(60, tot * 18);
    };
    g.add(fa);
    // limousine nera lontana a destra e lampioni
    const li = new THREE.Group(); li.position.set(24, 0, 10); g.add(li); cubo(THREE, li, 4, 1.6, 12, '#0d0d10', 0, 1.2, 0, { r: 0.4 }); cubo(THREE, li, 3.6, 1.2, 6, '#1a1d24', 0, 2.5, 0.5, { r: 0.4 });
    for (const z of [-4, 6]) lampioneAntico(THREE, g, -20, z);
    return { cielo: '#0e1430' };
  },
  // bosco fitto di pini con una radura (2026-12-03, storia del bomber): il pilota caduto in mezzo agli alberi.
  // Pini instanziati (tanti, leggeri), un ventaglio aperto verso +z così la camera da terra vede la radura,
  // sassi, un tronco caduto, felci. Visto dall'alto il verde del bomber si perde tra gli alberi.
  bosco(THREE, g) {
    prato(THREE, g, '#4f7d36', { ciuffi: false });
    const radura = new THREE.Mesh(new THREE.CircleGeometry(7, 40), P(THREE, '#6f9b45')); radura.rotation.x = -Math.PI / 2; radura.position.y = 0.02; radura.receiveShadow = true; g.add(radura);
    const r = rnd(31), pos = [];
    for (let x = -66; x <= 66; x += 3.4) for (let z = -70; z <= 40; z += 3.4) {
      const px = x + (r() - 0.5) * 2.6, pz = z + (r() - 0.5) * 2.6, d = Math.hypot(px, pz);
      if (d < 7.5) continue;
      if (pz > -3 && Math.abs(px) < 6 + (pz + 3) * 1.1) continue;                    // ventaglio aperto verso la camera
      pos.push([px, pz, 1.1 + r() * 1.1, r() * 6.28]);
    }
    const dummy = new THREE.Object3D(), col = new THREE.Color();
    const tronco = new THREE.InstancedMesh(boxTondo(THREE, 0.7, 2.2, 0.7, 0.1, 2), P(THREE, '#6b4428'), pos.length); tronco.castShadow = true; g.add(tronco);
    const verdi = [['#24573a', '#2c6a43', '#35784b'], ['#2a5f3a', '#326f45', '#3d8250'], ['#1f4f35', '#286241', '#2f6f47']];
    const strati = [0, 1, 2].map((i) => { const m = new THREE.InstancedMesh(new THREE.ConeGeometry(2.5 - i * 0.62, 2.8, 8), P(THREE, '#ffffff', { flatShading: true }), pos.length); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; });
    pos.forEach(([x, z, s, ry], k) => {
      dummy.position.set(x, 1.1 * s, z); dummy.rotation.set(0, ry, 0); dummy.scale.setScalar(s); dummy.updateMatrix(); tronco.setMatrixAt(k, dummy.matrix);
      const v = verdi[k % 3];
      strati.forEach((m, i) => { dummy.position.set(x, (2.8 + i * 1.6) * s, z); dummy.updateMatrix(); m.setMatrixAt(k, dummy.matrix); m.setColorAt(k, col.set(v[i])); });
    });
    // il corridoio e il sottobosco: cespugli bassi e felci (non coprono la radura)
    const cesp = (x, z, s) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.scale.setScalar(s); g.add(c); for (let i = 0; i < 4; i++) cubo(THREE, c, 1.6 - i * 0.2, 1.1, 1.4, ['#3f7a30', '#4a8a39', '#37702b'][i % 3], (r() - 0.5) * 1.4, 0.5 + i * 0.22, (r() - 0.5) * 0.6, { r: 0.45 }); };
    for (let i = 0; i < 26; i++) { const z = 2 + r() * 30, sx = r() < 0.5 ? -1 : 1, x = sx * (6 + (z + 3) * 1.1 - r() * 2.5); cesp(x, z, 0.6 + r() * 0.7); }   // ai bordi del ventaglio
    const felce = (x, z) => { const f = new THREE.Group(); f.position.set(x, 0, z); g.add(f); for (let i = 0; i < 6; i++) { const fo = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.3, 4), P(THREE, '#5c9a3c', { flatShading: true })); fo.position.set(0, 0.45, 0); fo.rotation.set(0.9, i * 1.05, 0); fo.translateY(0.35); f.add(fo); } };
    for (let i = 0; i < 18; i++) { const a = r() * 6.28, d = 4.5 + r() * 2.8; felce(Math.cos(a) * d, Math.sin(a) * d); }
    // sassi e un tronco caduto ai bordi della radura
    for (const [x, z, s] of [[-5.2, -2.5, 1.1], [4.8, -3.6, 0.8], [-3.6, 3.6, 0.6], [6, 1.5, 0.7]]) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), P(THREE, '#8b8f86', { flatShading: true })); m.position.set(x, s * 0.5, z); m.scale.y = 0.65; m.castShadow = true; m.receiveShadow = true; g.add(m); }
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 7, 12), P(THREE, '#6b4428')); log.rotation.set(0, 0.5, Math.PI / 2); log.position.set(-2, 0.55, -5.4); log.castShadow = true; g.add(log);
    // colline lontane
    for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(30 + r() * 20, 16, 10), P(THREE, '#3f6b3a', { flatShading: true })); m.scale.y = 0.4; m.position.set(-120 + i * 40, -4, -140 - r() * 30); g.add(m); }
    return { cielo: '#a9d4ff', nebbia: ['#cfe3d6', 45, 170] };
  },
  // base aerea al mattino (2026-12-03): piazzale di cemento coi giunti, pista con le strisce, hangar a botte,
  // torre di controllo, manica a vento, fusti e coni. Il jet si mette come oggetto.
  base(THREE, g) {
    pavimento(THREE, g, 400, 400, '#8aa85a');
    const giunti = tela(THREE, 512, 512, (c, w, h) => { c.fillStyle = '#b3b4b0'; c.fillRect(0, 0, w, h); const r2 = rnd(5); for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(0,0,0,${0.03 + r2() * 0.05})`; c.fillRect(r2() * w, r2() * h, 3, 3); } c.strokeStyle = 'rgba(60,60,60,0.45)'; c.lineWidth = 3; for (let k = 0; k <= w; k += 128) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k, h); c.moveTo(0, k); c.lineTo(w, k); c.stroke(); } });
    giunti.wrapS = giunti.wrapT = THREE.RepeatWrapping; giunti.repeat.set(10, 7);
    pavimento(THREE, g, 80, 56, '#ffffff', 0.02, giunti).position.z = -8;
    // la pista: asfalto scuro con la mezzeria tratteggiata, lungo x
    const pista = new THREE.Mesh(new THREE.PlaneGeometry(400, 16), P(THREE, '#3d4045', { roughness: 0.9 })); pista.rotation.x = -Math.PI / 2; pista.position.set(0, 0.03, -46); pista.receiveShadow = true; g.add(pista);
    for (let x = -190; x < 190; x += 10) { const s = new THREE.Mesh(new THREE.PlaneGeometry(5, 0.5), P(THREE, '#f4f4f0')); s.rotation.x = -Math.PI / 2; s.position.set(x, 0.04, -46); g.add(s); }
    // linea gialla di rullaggio sul piazzale
    const gialla = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 50), P(THREE, '#f2c02e')); gialla.rotation.x = -Math.PI / 2; gialla.position.set(-3, 0.05, -10); g.add(gialla);
    // hangar a botte con le lamiere ondulate e il portone aperto
    const ondulato = tela(THREE, 256, 64, (c, w, h) => { for (let x = 0; x < w; x += 16) { const gr = c.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, '#6f7c6a'); gr.addColorStop(0.5, '#a3b09c'); gr.addColorStop(1, '#6f7c6a'); c.fillStyle = gr; c.fillRect(x, 0, 16, h); } });
    ondulato.wrapS = ondulato.wrapT = THREE.RepeatWrapping; ondulato.repeat.set(1, 14);
    const H = new THREE.Group(); H.position.set(-20, 0, -24); g.add(H);
    const arco = new THREE.Mesh(new THREE.CylinderGeometry(10, 10, 24, 40, 1, true, Math.PI / 2, Math.PI), P(THREE, '#ffffff', { map: ondulato, side: THREE.DoubleSide, roughness: 0.6, metalness: 0.2 }));
    arco.rotation.x = Math.PI / 2; arco.castShadow = true; arco.receiveShadow = true; H.add(arco);
    const retro = new THREE.Shape(); retro.absarc(0, 0, 10, 0, Math.PI, false);
    const mr = new THREE.Mesh(new THREE.ShapeGeometry(retro, 24), P(THREE, '#8c9886', { side: THREE.DoubleSide })); mr.position.z = -12; H.add(mr);
    const fronte = new THREE.Shape(); fronte.absarc(0, 0, 10, 0, Math.PI, false); fronte.lineTo(-10, 0);
    const buco = new THREE.Path(); buco.moveTo(-6.5, 0); buco.lineTo(-6.5, 6.5); buco.lineTo(6.5, 6.5); buco.lineTo(6.5, 0); buco.lineTo(-6.5, 0); fronte.holes.push(buco);
    const muro = new THREE.Mesh(new THREE.ShapeGeometry(fronte, 24), P(THREE, '#8c9886', { side: THREE.DoubleSide })); muro.position.z = 12; muro.castShadow = true; H.add(muro);
    const dentro = new THREE.Mesh(new THREE.PlaneGeometry(13, 6.5), P(THREE, '#1c1f22')); dentro.position.set(0, 3.25, 8); H.add(dentro);
    // torre di controllo
    cubo(THREE, g, 4, 11, 4, '#e8e2d6', 18, 5.5, -28, { r: 0.08 });
    cubo(THREE, g, 6.4, 0.5, 6.4, '#5a5f66', 18, 11.2, -28, { r: 0.05 });
    cubo(THREE, g, 6, 2.6, 6, P(THREE, '#3b5f78', { roughness: 0.1, metalness: 0.3 }), 18, 12.8, -28, { r: 0.05 });
    cubo(THREE, g, 6.6, 0.4, 6.6, '#5a5f66', 18, 14.3, -28, { r: 0.05 });
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3, 6), P(THREE, '#3a3d42')); ant.position.set(19.5, 16, -27); g.add(ant);
    // manica a vento a strisce
    const mv = new THREE.Group(); mv.position.set(10, 0, -12); g.add(mv);
    cubo(THREE, mv, 0.15, 6, 0.15, '#d9d9d9', 0, 3, 0, { r: 0.03 });
    for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.55 - i * 0.08, 0.47 - i * 0.08, 0.7, 14, 1, true), P(THREE, i % 2 ? '#ffffff' : '#ff6a12', { side: THREE.DoubleSide })); c.rotation.z = Math.PI / 2 - 0.15; c.position.set(0.6 + i * 0.68, 5.7 - i * 0.1, 0); mv.add(c); }
    // fusti, casse e coni
    for (const [x, z] of [[11.5, -4], [13.2, -4.6], [12.3, -6]]) barile(THREE, g, x, z, '#4f5d3c');
    cassa(THREE, g, -11, -3, 0.9, 0.3); cassa(THREE, g, -12.6, -5, 0.7, -0.2);
    for (const [x, z] of [[-6, 3], [6, 3], [-7, -14], [7, -14]]) { const k = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.9, 12), P(THREE, '#ff6a12')); k.position.set(x, 0.45, z); k.castShadow = true; g.add(k); }
    // colline e alberi lontani
    const r = rnd(41);
    for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(28 + r() * 18, 16, 10), P(THREE, '#6f8f55', { flatShading: true })); m.scale.y = 0.35; m.position.set(-150 + i * 42, -3, -120 - r() * 30); g.add(m); }
    for (let i = 0; i < 20; i++) { const a = new THREE.Group(); a.position.set(-90 + i * 9 + r() * 4, 0, -64 - r() * 10); g.add(a); cubo(THREE, a, 0.6, 2, 0.6, '#6b4428', 0, 1, 0); const c = new THREE.Mesh(new THREE.ConeGeometry(2, 5, 7), P(THREE, '#3d6b3a', { flatShading: true })); c.position.y = 4; a.add(c); }
    return { cielo: '#a9d4ff', nebbia: ['#f0dcc4', 70, 220] };
  },
  // spogliatoio d'epoca (2026-12-05, Chuck Taylor che fa provare le scarpe ai giocatori; Antonio: "nella prima scena si
  // devono trovare negli spogliatoi"): pavimento a piastrelle, parete di armadietti di metallo verdi con le feritoie e
  // i numeri (due aperti, con la maglia e l'asciugamano dentro), panche di legno alte 1,5 (l'avatar `seduto` ha le
  // cosce a y 1,5: chi si siede sta a z 0 sulla panca davanti, o a z -5 su quella dietro), lavagna con lo schema di
  // gioco, asciugamani appesi, cesto dei palloni, scatole delle scarpe, lampade industriali accese. Aperto verso +z.
  spogliatoio(THREE, g, o) {
    const pias = tela(THREE, 512, 512, (c, w, h) => {
      const r = rnd(5); c.fillStyle = '#6f7d86'; c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) { c.fillStyle = tono('#c9d3d6', (r() - 0.5) * 0.08); c.fillRect(x + 2, y + 2, 60, 60); }
    });
    pias.wrapS = pias.wrapT = THREE.RepeatWrapping; pias.repeat.set(14, 14);
    pavimento(THREE, g, 44, 44, '#ffffff', 0, pias);
    const muro = tela(THREE, 512, 512, (c, w, h) => {                                   // mattonelle bianche fino a metà, poi crema
      c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h);
      const r = rnd(8); for (let y = h * 0.55; y < h; y += 32) for (let x = 0; x < w; x += 48) { c.fillStyle = tono('#f4f6f2', (r() - 0.5) * 0.05); c.fillRect(x + 1.5, y + 1.5, 45, 29); }
      c.fillStyle = '#2f5d4a'; c.fillRect(0, h * 0.53, w, h * 0.025);
    });
    for (const [w, x, z, ry] of [[44, 0, -12, 0], [44, -18, 6, PI / 2], [44, 18, 6, -PI / 2]]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 16), P(THREE, '#ffffff', { map: muro, roughness: 0.8 })); m.position.set(x, 8, z); m.rotation.y = ry; m.receiveShadow = true; g.add(m);
    }
    // armadietti: fila sulla parete di fondo e sul lato sinistro
    const verde = o.armadietti || '#3f6b58';
    const anta = tela(THREE, 128, 512, (c, w, h) => {
      c.fillStyle = verde; c.fillRect(0, 0, w, h);
      c.fillStyle = tono(verde, -0.35); for (let i = 0; i < 6; i++) { c.fillRect(w * 0.22, 26 + i * 16, w * 0.56, 7); c.fillRect(w * 0.22, h - 120 + i * 16, w * 0.56, 7); }
      c.strokeStyle = tono(verde, 0.18); c.lineWidth = 4; c.strokeRect(6, 6, w - 12, h - 12);
    });
    const metallo = P(THREE, '#ffffff', { map: anta, metalness: 0.35, roughness: 0.45 }), fianco = P(THREE, tono(verde, -0.15), { metalness: 0.3, roughness: 0.5 });
    const armadietto = (gr, x, z, ry, n, aperto) => {
      const a = new THREE.Group(); a.position.set(x, 0, z); a.rotation.y = ry; gr.add(a);
      cubo(THREE, a, 1.9, 6.4, 1.8, fianco, 0, 3.6, 0, { r: 0.03 });
      cubo(THREE, a, 1.9, 0.4, 1.9, '#2a2f33', 0, 0.2, 0, { r: 0.02 });                           // zoccolo
      const targa = tela(THREE, 96, 64, (c, w, h) => { c.fillStyle = '#e8d9a8'; c.fillRect(0, 0, w, h); new Scritta(c, 'armadietto').scrivi(String(n), { x: 6, y: 6, w: w - 12, h: h - 12 }, { righe: 1, colore: '#2a2f33' }); });
      const porta = new THREE.Group(); porta.position.set(-0.92, 0, 0.92); a.add(porta);            // cerniera a sinistra
      const pm = cubo(THREE, porta, 1.82, 6.2, 0.08, [fianco, fianco, fianco, fianco, metallo, fianco], 0.91, 3.6, 0, { r: 0.01 });
      cubo(THREE, porta, 0.5, 0.33, 0.04, P(THREE, '#fff', { map: targa }), 0.91, 5.6, 0.06, { r: 0, ombra: false });
      cubo(THREE, porta, 0.12, 0.7, 0.14, '#c9ccd1', 1.55, 3.4, 0.08, { r: 0.04, ex: { metalness: 0.8, roughness: 0.25 } });
      if (aperto) {
        porta.rotation.y = -1.9;
        cubo(THREE, a, 1.7, 6.0, 0.05, '#1f2a24', 0, 3.6, -0.86, { r: 0, ombra: false });          // fondo buio
        cubo(THREE, a, 1.1, 1.6, 0.25, aperto, 0, 4.6, -0.3, { r: 0.12 });                        // maglia appesa
        cubo(THREE, a, 0.5, 0.5, 0.26, '#ffffff', 0, 4.8, -0.15, { r: 0.08, ombra: false });       // il numero
        cubo(THREE, a, 0.4, 1.4, 0.3, '#f4f1e8', 0.55, 2.4, 0.2, { r: 0.12 });                      // asciugamano
      }
      return pm;
    };
    for (let i = 0; i < 11; i++) armadietto(g, -9.5 + i * 1.95, -11.0, 0, 11 + i, i === 3 ? '#c8232c' : i === 8 ? '#2f6fd1' : null);
    for (let i = 0; i < 7; i++) armadietto(g, -17.0, -7.5 + i * 1.95, PI / 2, 31 + i, null);
    insegna(THREE, g, o.insegna || 'SPOGLIATOIO', 0, 11.6, -11.6, 8, 1.5, { sfondo: '#2f5d4a' });
    // panche di legno sulle gambe di ferro: la panca davanti è dove si siedono i giocatori (z 0), l'altra dietro (z -5)
    const legno = P(THREE, '#b9824c', { roughness: 0.6 }), ferro = P(THREE, '#3b3f45', { metalness: 0.6, roughness: 0.4 });
    for (const [z, lung] of [[0, 14], [-5.5, 16]]) {
      cubo(THREE, g, lung, 0.28, 1.5, legno, 0, 1.36, z, { r: 0.08 });
      for (const x of [-lung / 2 + 0.8, 0, lung / 2 - 0.8]) cubo(THREE, g, 0.22, 1.22, 1.1, ferro, x, 0.61, z, { r: 0.04 });
    }
    // sulla panca di dietro: scatole delle scarpe, asciugamano piegato, borsa
    for (const [x, c] of [[-6, '#c8232c'], [-4.6, '#f4f1e8'], [5.2, '#c8232c']]) { cubo(THREE, g, 1.3, 0.6, 0.8, c, x, 1.8, -5.5, { r: 0.05 }); cubo(THREE, g, 1.36, 0.14, 0.86, tono(c, -0.2), x, 2.12, -5.5, { r: 0.03 }); }
    cubo(THREE, g, 1.6, 0.35, 1.0, '#f4f1e8', 2.0, 1.68, -5.5, { r: 0.12 });
    cubo(THREE, g, 2.0, 1.0, 1.0, '#6b4428', 7.6, 2.0, -5.5, { r: 0.35 });
    // lavagna con lo schema di gioco (X, O e frecce)
    const lav = tela(THREE, 512, 340, (c, w, h) => {
      c.fillStyle = '#29372f'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(240,240,230,0.85)'; c.lineWidth = 5; c.lineCap = 'round';
      c.strokeRect(30, 30, w - 60, h - 60); c.beginPath(); c.arc(w / 2, 30, 70, 0, PI); c.stroke();
      const X = (x, y) => { c.beginPath(); c.moveTo(x - 14, y - 14); c.lineTo(x + 14, y + 14); c.moveTo(x + 14, y - 14); c.lineTo(x - 14, y + 14); c.stroke(); };
      const O = (x, y) => { c.beginPath(); c.arc(x, y, 15, 0, 2 * PI); c.stroke(); };
      [[140, 120], [370, 120], [256, 210], [120, 260], [390, 260]].forEach(([x, y]) => X(x, y));
      [[180, 160], [330, 160], [256, 150], [160, 230], [350, 230]].forEach(([x, y]) => O(x, y));
      c.setLineDash([12, 10]); c.beginPath(); c.moveTo(120, 260); c.quadraticCurveTo(160, 160, 240, 90); c.stroke(); c.setLineDash([]);
      c.beginPath(); c.moveTo(240, 90); c.lineTo(222, 92); c.moveTo(240, 90); c.lineTo(234, 107); c.stroke();
    });
    const lv = new THREE.Group(); lv.position.set(17.6, 7.5, -3); lv.rotation.y = -PI / 2; g.add(lv);
    cubo(THREE, lv, 6.4, 4.4, 0.2, '#8a5f3a', 0, 0, 0, { r: 0.04 });
    const lm = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), P(THREE, '#fff', { map: lav, roughness: 0.95 })); lm.position.z = 0.12; lv.add(lm);
    // asciugamani appesi ai ganci sulla parete destra
    for (let i = 0; i < 4; i++) { cubo(THREE, g, 0.3, 0.3, 0.6, '#c9ccd1', 17.6, 6.2, 4 + i * 2.2, { r: 0.08 }); cubo(THREE, g, 0.25, 2.6, 1.3, ['#f4f1e8', '#c8232c', '#f4f1e8', '#2f6fd1'][i], 17.5, 4.9, 4 + i * 2.2, { r: 0.12 }); }
    // cesto di ferro coi palloni
    const cesto = new THREE.Group(); cesto.position.set(12.5, 0, -7.5); g.add(cesto);
    for (const x of [-1.6, 1.6]) for (const z of [-0.7, 0.7]) cubo(THREE, cesto, 0.12, 2.6, 0.12, ferro, x, 1.3, z, { r: 0.03 });
    cubo(THREE, cesto, 3.4, 0.12, 1.6, ferro, 0, 1.0, 0, { r: 0.03 }); cubo(THREE, cesto, 3.4, 0.12, 0.12, ferro, 0, 2.5, 0.75, { r: 0.03 });
    const palla = P(THREE, '#d8682a', { roughness: 0.65 });
    for (const [x, y, z] of [[-1, 1.6, 0], [0.05, 1.6, 0.1], [1.05, 1.6, -0.05], [-0.5, 2.5, 0], [0.55, 2.5, 0.05]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14), palla); b.position.set(x, y, z); b.castShadow = true; cesto.add(b); }
    // lampade industriali accese appese dall'alto: coni di metallo e lampadina calda
    for (const x of [-8, 8]) {
      cubo(THREE, g, 0.06, 3, 0.06, '#2a2f33', x, 15.5, -3, { r: 0, ombra: false });
      const cono = new THREE.Mesh(new THREE.ConeGeometry(1.1, 0.9, 20, 1, true), P(THREE, '#2f5d4a', { side: THREE.DoubleSide, metalness: 0.4 })); cono.position.set(x, 13.8, -3); g.add(cono);
      const bulbo = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), P(THREE, '#fff2cf', { emissive: '#ffd890', emissiveIntensity: 2.2 })); bulbo.position.set(x, 13.35, -3); g.add(bulbo);
      const l = new THREE.PointLight('#ffd9a0', 30, 26, 2); l.position.set(x, 13.0, -3); g.add(l);
    }
    return { cielo: '#efe6cf', interno: true };
  },
  // pagoda (2026-12-08, la tuta gialla di Bruce Lee): il piano di legno della pagoda dei combattimenti, ricostruito in
  // un teatro di posa. Pavimento di assi scure lucide, colonne laccate rosse con base e capitello oro, pareti di
  // carta di riso nei telai di legno (shoji) illuminate da dietro, travi a vista, lanterne di carta rosse accese,
  // un pannello dipinto con le montagne (senza scritte), rastrelliera con i bastoni. Sul lato aperto (+z, fuori
  // dalla pagoda) la troupe: cinepresa sul cavalletto, faro da set acceso, sedia da regista. Aperto verso +z.
  pagoda(THREE, g, o) {
    const assi = tela(THREE, 512, 512, (c, w, h) => {
      const r = rnd(21); c.fillStyle = '#5a3420'; c.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 64) { c.fillStyle = tono('#6b3d24', (r() - 0.5) * 0.18); c.fillRect(x + 1, 0, 62, h); for (let k = 0; k < 18; k++) { c.strokeStyle = 'rgba(30,14,6,0.25)'; c.lineWidth = 1; const xx = x + 4 + r() * 56; c.beginPath(); c.moveTo(xx, 0); c.bezierCurveTo(xx + 6, h * 0.3, xx - 6, h * 0.6, xx + 3, h); c.stroke(); } }
    });
    assi.wrapS = assi.wrapT = THREE.RepeatWrapping; assi.repeat.set(5, 10);
    const pav = new THREE.Mesh(new THREE.PlaneGeometry(44, 90), P(THREE, '#ffffff', { map: assi, roughness: 0.68, metalness: 0 })); pav.position.z = 23; pav.rotation.x = -PI / 2; pav.receiveShadow = true; g.add(pav);
    // pareti shoji: telaio di legno scuro a griglia, carta calda illuminata da dietro
    const shoji = tela(THREE, 512, 512, (c, w, h) => {
      const gr = c.createRadialGradient(w / 2, h * 0.45, 30, w / 2, h / 2, w * 0.75); gr.addColorStop(0, '#fff3d6'); gr.addColorStop(1, '#e8c890'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = '#3a2214'; for (let x = 0; x <= w; x += w / 4) c.fillRect(x - 6, 0, 12, h); for (let y = 0; y <= h; y += h / 6) c.fillRect(0, y - 5, w, 10);
    });
    const carta = P(THREE, '#ffffff', { map: shoji, emissive: '#ffcf8a', emissiveIntensity: 0.25, roughness: 0.9 });
    for (const [w, x, z, ry] of [[40, 0, -12, 0], [36, -18, 6, PI / 2], [36, 18, 6, -PI / 2]]) {
      const n = Math.round(w / 5);
      for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w / n - 0.1, 9), carta); const d = -w / 2 + (i + 0.5) * (w / n); m.position.set(x + (ry === 0 ? d : 0), 4.5, z + (ry === 0 ? 0 : -d * Math.sign(ry))); m.rotation.y = ry; g.add(m); }
      const fascia = new THREE.Mesh(new THREE.PlaneGeometry(w, 5), P(THREE, '#7a2018', { roughness: 0.5 })); fascia.position.set(x, 11.5, z); fascia.rotation.y = ry; if (ry !== 0) fascia.position.x += -Math.sign(ry) * 0.05; else fascia.position.z += 0.05; g.add(fascia);
    }
    // pannello dipinto al centro del fondo: montagne nella nebbia e un pino (niente scritte)
    const dip = tela(THREE, 512, 640, (c, w, h) => {
      c.fillStyle = '#efe3c4'; c.fillRect(0, 0, w, h);
      for (const [y, col, a] of [[0.55, '#9aa3a0', 0.5], [0.7, '#5f6a66', 0.7], [0.85, '#2f3634', 0.9]]) { c.fillStyle = col; c.globalAlpha = a; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 16) c.lineTo(x, h * y - 70 * Math.abs(Math.sin(x * 0.012 + y * 7)) - 40 * Math.sin(x * 0.031)); c.lineTo(w, h); c.fill(); }
      c.globalAlpha = 1; c.fillStyle = '#b8262a'; c.beginPath(); c.arc(w * 0.72, h * 0.22, 46, 0, 2 * PI); c.fill();
      c.strokeStyle = '#2a1a10'; c.lineWidth = 10; c.beginPath(); c.moveTo(w * 0.2, h); c.quadraticCurveTo(w * 0.28, h * 0.6, w * 0.18, h * 0.38); c.stroke();
      c.fillStyle = '#2f4a36'; for (const [x, y] of [[0.18, 0.38], [0.27, 0.48], [0.12, 0.5], [0.24, 0.62]]) { c.beginPath(); c.ellipse(w * x, h * y, 60, 18, -0.2, 0, 2 * PI); c.fill(); }
    });
    const quadro = new THREE.Group(); quadro.position.set(0, 5.4, -11.8); g.add(quadro);
    cubo(THREE, quadro, 7.4, 8.4, 0.25, '#3a2214', 0, 0, 0, { r: 0.04 });
    const qm = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 7.8), P(THREE, '#fff', { map: dip, roughness: 0.95 })); qm.position.z = 0.14; quadro.add(qm);
    // colonne laccate rosse con base e capitello oro, travi a vista
    const lacca = P(THREE, '#b3201e', { roughness: 0.28, metalness: 0.05 }), oro = P(THREE, '#d4a53a', { metalness: 0.7, roughness: 0.3 }), trave = P(THREE, '#3a2214', { roughness: 0.6 });
    for (const [x, z] of [[-12, -9], [12, -9], [-15, 2], [15, 2], [-15, 12], [15, 12]]) {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 13, 24), lacca); c.position.set(x, 6.5, z); c.castShadow = true; g.add(c);
      for (const y of [0.25, 12.6]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.5, 24), oro); b.position.set(x, y, z); g.add(b); }
    }
    for (const z of [-9, 2, 12]) cubo(THREE, g, 34, 0.9, 0.9, trave, 0, 13.4, z, { r: 0.05 });
    for (const x of [-15, -12, 12, 15]) cubo(THREE, g, 0.9, 0.9, 24, trave, x, 13.9, 1.5, { r: 0.05 });
    // lanterne di carta rosse accese, appese alle travi
    const lant = P(THREE, '#e0352b', { emissive: '#ff5a2a', emissiveIntensity: 1.1, roughness: 0.7 });
    for (const [x, z] of [[-8, -9], [8, -9], [-11, 2], [11, 2]]) {
      const a = new THREE.Group(); a.position.set(x, 10.6, z); g.add(a);
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.9, 20, 14), lant); s.scale.y = 1.2; a.add(s);
      for (const y of [1.05, -1.05]) { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.2, 16), oro); k.position.y = y; a.add(k); }
      cubo(THREE, a, 0.04, 2.3, 0.04, '#1a1a1a', 0, 2.2, 0, { r: 0, ombra: false });
      const nappa = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.8, 8), P(THREE, '#d4a53a')); nappa.position.y = -1.6; nappa.rotation.x = PI; a.add(nappa);
      const l = new THREE.PointLight('#ff8a4a', 10, 12, 2); a.add(l);
      a.userData.anima = (t) => { a.rotation.z = 0.04 * sin(t * 1.1 + x); };
    }
    // rastrelliera coi bastoni sul lato sinistro
    const rast = new THREE.Group(); rast.position.set(-16.6, 0, -4); rast.rotation.y = PI / 2; g.add(rast);
    for (const x of [-2, 2]) cubo(THREE, rast, 0.3, 6, 0.4, trave, x, 3, 0, { r: 0.04 });
    for (const y of [1.6, 4.6]) cubo(THREE, rast, 4.6, 0.3, 0.5, trave, 0, y, 0, { r: 0.04 });
    for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 5.6, 10), P(THREE, '#c9935a', { roughness: 0.5 })); b.position.set(-1.5 + i * 0.75, 3.1, 0.35); b.rotation.z = 0.08; b.castShadow = true; rast.add(b); }
    // la troupe sul lato aperto, a destra in fondo: cinepresa sul cavalletto, faro acceso, sedia da regista
    const cin = new THREE.Group(); cin.position.set(12.5, 0, 7.5); cin.rotation.y = -2.4; g.add(cin);
    const nero = P(THREE, '#1c1c20', { metalness: 0.4, roughness: 0.4 });
    for (let k = 0; k < 3; k++) { const gm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.4, 8), nero); const a = k * 2.1; gm.position.set(0.6 * Math.cos(a), 2.1, 0.6 * Math.sin(a)); gm.rotation.set(0.14 * Math.sin(a), 0, -0.14 * Math.cos(a)); cin.add(gm); }
    cubo(THREE, cin, 1.0, 1.0, 1.8, nero, 0, 4.7, 0, { r: 0.1 });
    for (const z of [-0.5, 0.5]) { const bob = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.25, 24), nero); bob.rotation.z = PI / 2; bob.position.set(0, 5.75, z); cin.add(bob); }
    const ob = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.8, 18), nero); ob.rotation.x = PI / 2; ob.position.set(0, 4.75, 1.25); cin.add(ob);
    const faro = new THREE.Group(); faro.position.set(-12, 0, 9); faro.rotation.y = 2.5; g.add(faro);
    const fm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 6, 8), nero); fm.position.y = 3; faro.add(fm);
    const cono = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.7, 1.2, 20), nero); cono.rotation.x = PI / 2; cono.position.set(0, 6.2, 0); faro.add(cono);
    const vetro = new THREE.Mesh(new THREE.CircleGeometry(0.85, 20), P(THREE, '#fff6dd', { emissive: '#fff0c8', emissiveIntensity: 2.5 })); vetro.position.set(0, 6.2, 0.61); faro.add(vetro);
    const sedia = new THREE.Group(); sedia.position.set(-14.5, 0, 12.5); sedia.rotation.y = 2.6; g.add(sedia);
    for (const x of [-0.8, 0.8]) { cubo(THREE, sedia, 0.15, 2.6, 0.15, trave, x, 1.3, 0.6, { r: 0.03 }); cubo(THREE, sedia, 0.15, 2.6, 0.15, trave, x, 1.3, -0.6, { r: 0.03 }); }
    cubo(THREE, sedia, 1.8, 0.1, 1.3, '#1c1c20', 0, 1.7, 0, { r: 0.02 }); cubo(THREE, sedia, 1.8, 0.9, 0.08, '#1c1c20', 0, 3.0, -0.65, { r: 0.02 });
    return { cielo: '#2a1a12', interno: true };
  },
  // palazzetto (2026-12-05, i pantaloncini lunghi di Jordan): il campo da basket visto dalla lunetta. Scala vera
  // (2,6 unità = 1 m, l'avatar è alto ~2 m): il ferro a 7,9 sopra la linea di fondo, l'area dipinta dal fondo (z -15)
  // alla lunetta (z 0, dove stanno i personaggi), l'arco da tre; dietro i cartelloni LED, le tribune piene che si
  // muovono, gli stendardi appesi. Luce da arena: fari bianchi caldi dall'alto, fondo scuro.
  palazzetto(THREE, g) {
    const U = 25.6, Z0 = -15, W = 40, D = 80;                                   // pixel per unità; il campo va da z -15 a 65
    const campo = tela(THREE, 1024, 2048, (c, w, h) => {
      const r = rnd(12), zpx = (z) => (z - Z0) * U, xpx = (x) => (x + W / 2) * U;
      for (let x = 0; x < w; x += 22) {                                         // listelli d'acero, giunte sfalsate
        c.fillStyle = tono('#d9a463', (r() - 0.5) * 0.12); c.fillRect(x, 0, 22, h);
        c.fillStyle = 'rgba(80,40,10,0.18)'; c.fillRect(x, 0, 1.5, h);
        for (let y = r() * 300; y < h; y += 260 + r() * 200) c.fillRect(x, y, 22, 1.5);
      }
      c.globalAlpha = 0.06; for (let i = 0; i < 9000; i++) { c.fillStyle = r() < 0.5 ? '#000' : '#fff'; c.fillRect(r() * w, r() * h, 3, 1); } c.globalAlpha = 1;
      const pista = '#b31d2b';
      // area dipinta e lunetta
      c.fillStyle = pista; c.fillRect(xpx(-6.35), zpx(-15), 12.7 * U, 15.1 * U);
      c.strokeStyle = '#ffffff'; c.lineWidth = 9;
      c.strokeRect(xpx(-6.35), zpx(-15), 12.7 * U, 15.1 * U);
      c.beginPath(); c.arc(xpx(0), zpx(0.1), 4.7 * U, 0, PI); c.stroke();
      c.setLineDash([26, 22]); c.beginPath(); c.arc(xpx(0), zpx(0.1), 4.7 * U, PI, 2 * PI); c.stroke(); c.setLineDash([]);
      // arco da tre (dal ferro, z -10,9) con i due tratti dritti vicino al fondo
      c.beginPath(); c.moveTo(xpx(-17.2), zpx(-15)); c.lineTo(xpx(-17.2), zpx(-7.3));
      c.arc(xpx(0), zpx(-10.9), 17.55 * U, PI - 0.21, 0.21, true); c.lineTo(xpx(17.2), zpx(-15)); c.stroke();
      // semicerchio sotto canestro, linea di fondo, linee laterali, metà campo e cerchio centrale
      c.beginPath(); c.arc(xpx(0), zpx(-10.9), 3.25 * U, 0, PI); c.stroke();
      c.lineWidth = 12; c.strokeRect(xpx(-19.4), zpx(-15), 38.8 * U, h);
      c.beginPath(); c.moveTo(0, zpx(21.4)); c.lineTo(w, zpx(21.4)); c.stroke();
      c.fillStyle = pista; c.beginPath(); c.arc(xpx(0), zpx(21.4), 4.7 * U, 0, 2 * PI); c.fill(); c.stroke();
      c.fillStyle = '#ffffff'; c.font = '900 120px system-ui, "DejaVu Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CNTR', xpx(0), zpx(21.4));
    });
    const pav = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshPhysicalMaterial({ map: campo, roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.35 }));
    pav.rotation.x = -PI / 2; pav.position.set(0, 0.01, Z0 + D / 2); pav.receiveShadow = true; g.add(pav);
    pavimento(THREE, g, 140, 140, '#2a2c35', 0);                                 // fuori dal campo: pavimento scuro
    // il canestro: base imbottita, braccio, tabellone di vetro col bordo e il quadrato, ferro arancione e retina
    const blu = '#1d2b4f';
    cubo(THREE, g, 2.6, 3.2, 3.4, blu, 0, 1.6, -19.2, { r: 0.4 });
    cubo(THREE, g, 0.7, 11.6, 0.7, '#cfd3da', 0, 5.8, -19.8, { r: 0.1 });
    const braccio = cubo(THREE, g, 0.5, 0.5, 7.4, '#cfd3da', 0, 10.6, -16.3, { r: 0.08 }); braccio.rotation.x = -0.18;
    const vetro = new THREE.Mesh(new THREE.BoxGeometry(4.7, 2.75, 0.08), new THREE.MeshPhysicalMaterial({ color: '#dff1ff', roughness: 0.05, transmission: 0.6, transparent: true, opacity: 0.45, metalness: 0 }));
    vetro.position.set(0, 9.2, -12.1); g.add(vetro);
    const bianco = P(THREE, '#ffffff', { roughness: 0.4 });
    for (const [w, h, x, y] of [[4.8, 0.12, 0, 10.56], [4.8, 0.12, 0, 7.84], [0.12, 2.8, -2.38, 9.2], [0.12, 2.8, 2.38, 9.2],
      [1.6, 0.09, 0, 9.27], [1.6, 0.09, 0, 8.13], [0.09, 1.2, -0.76, 8.7], [0.09, 1.2, 0.76, 8.7]]) cubo(THREE, g, w, h, 0.1, bianco, x, y, -12.04, { r: 0.02, ombra: false });
    const arancio = P(THREE, '#ff6a1a', { metalness: 0.4, roughness: 0.35 });
    const ferro = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 10, 40), arancio); ferro.rotation.x = PI / 2; ferro.position.set(0, 7.9, -11.3); ferro.castShadow = true; g.add(ferro);
    cubo(THREE, g, 0.3, 0.18, 0.6, arancio, 0, 7.86, -11.9, { r: 0.03 });
    const rete = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.36, 1.15, 14, 4, true), new THREE.MeshBasicMaterial({ color: '#ffffff', wireframe: true, transparent: true, opacity: 0.85 }));
    rete.position.set(0, 7.3, -11.3); g.add(rete);
    // cartelloni LED a bordo campo dietro il fondo
    const led = tela(THREE, 1024, 64, (c, w, h) => {
      const col = ['#ce1141', '#1d2b4f', '#f2c230', '#1f7a4a'];
      for (let i = 0; i < 8; i++) { c.fillStyle = col[i % 4]; c.fillRect(i * w / 8, 0, w / 8, h); c.fillStyle = '#ffffff'; c.font = '900 40px system-ui, "DejaVu Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i % 2 ? '★ ★ ★' : 'CNTR', i * w / 8 + w / 16, h / 2); }
    });
    led.wrapS = THREE.RepeatWrapping; led.repeat.set(3, 1);
    const tabella = new THREE.Mesh(new THREE.BoxGeometry(60, 1.5, 0.4), [P(THREE, '#111'), P(THREE, '#111'), P(THREE, '#111'), P(THREE, '#111'), new THREE.MeshStandardMaterial({ map: led, emissive: '#ffffff', emissiveMap: led, emissiveIntensity: 0.9 }), P(THREE, '#111')]);
    tabella.position.set(0, 0.75, -21.5); g.add(tabella);
    tabella.userData.anima = (t) => { led.offset.x = -t * 0.08; };
    // tribune: gradoni che salgono dietro il fondo e sui lati, piene di tifosi (instanziati, si muovono)
    const gradone = P(THREE, '#3a3f4f'), seduta = P(THREE, '#1d2b4f');
    const tifosi = [];
    const tribuna = (cx, cz, ry, lungo, file) => {
      const t = new THREE.Group(); t.position.set(cx, 0, cz); t.rotation.y = ry; g.add(t);
      for (let i = 0; i < file; i++) {
        cubo(THREE, t, lungo, 1.3 + i * 1.3, 2.2, gradone, 0, (1.3 + i * 1.3) / 2, -i * 2.2, { r: 0, ombra: false });
        cubo(THREE, t, lungo, 0.25, 0.7, seduta, 0, 1.4 + i * 1.3, -i * 2.2 + 0.5, { r: 0.05, ombra: false });
        for (let x = -lungo / 2 + 0.9; x < lungo / 2 - 0.5; x += 1.35) tifosi.push({ t, x: x + (i % 2) * 0.5, y: 1.3 + i * 1.3, z: -i * 2.2 - 0.1, i: tifosi.length });
      }
    };
    tribuna(0, -24, 0, 64, 9);
    tribuna(-27, 4, PI / 2, 50, 8);
    tribuna(27, 4, -PI / 2, 50, 8);
    const r = rnd(31), n = tifosi.length;
    const corpi = new THREE.InstancedMesh(boxTondo(THREE, 1.0, 1.3, 0.7, 0.12, 2), P(THREE, '#ffffff', { roughness: 0.7 }), n);
    const teste = new THREE.InstancedMesh(new THREE.SphereGeometry(0.36, 12, 10), P(THREE, '#ffffff', { roughness: 0.6 }), n);
    const magl = ['#ce1141', '#ce1141', '#ffffff', '#1d1d1f', '#f2c230', '#1d2b4f', '#e9463c', '#7fb2e5'], pelli = ['#ffdcc0', '#f6c7a0', '#e3aa7c', '#c98d5e', '#9c6743', '#6e4429'];
    const fase = [];
    tifosi.forEach((q, i) => { corpi.setColorAt(i, new THREE.Color(magl[Math.floor(r() * magl.length)])); teste.setColorAt(i, new THREE.Color(pelli[Math.floor(r() * pelli.length)])); fase.push([r() * 6.28, 0.6 + r() * 1.4, r() < 0.3]); });
    g.add(corpi, teste);
    const M4 = new THREE.Matrix4(), v = new THREE.Vector3();
    const muovi = (tt) => {
      tifosi.forEach((q, i) => {
        const [f, vel, salta] = fase[i];
        const dy = salta ? Math.max(0, sin(tt * 5 * vel + f)) * 0.35 : 0.06 * sin(tt * 2 * vel + f);
        v.set(q.x, q.y + 0.85 + dy, q.z); q.t.localToWorld(v);
        M4.makeTranslation(v.x, v.y, v.z); corpi.setMatrixAt(i, M4);
        M4.makeTranslation(v.x, v.y + 0.95, v.z); teste.setMatrixAt(i, M4);
      });
      corpi.instanceMatrix.needsUpdate = true; teste.instanceMatrix.needsUpdate = true;
    };
    g.updateMatrixWorld(true); muovi(0);
    corpi.userData.anima = muovi; corpi.frustumCulled = false; teste.frustumCulled = false;
    // stendardi dei campionati appesi sopra le tribune: rossi col bordo d'oro e le stelle
    const stend = tela(THREE, 128, 256, (c, w, h) => {
      c.fillStyle = '#ce1141'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8c35a'; c.fillRect(0, 0, w, 10); c.fillRect(0, h - 14, w, 14); c.fillRect(0, 0, 8, h); c.fillRect(w - 8, 0, 8, h);
      c.font = '900 44px system-ui, "DejaVu Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('★', w / 2, h * 0.32); c.fillText('★ ★', w / 2, h * 0.6);
    });
    for (const x of [-21, -14, -7, 7, 14, 21]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 6.4), P(THREE, '#ffffff', { map: stend, side: THREE.DoubleSide })); b.position.set(x, 21, -30); g.add(b); }
    // fari dell'arena: pannelli accesi in alto
    const faro = P(THREE, '#ffffff', { emissive: '#fff4dc', emissiveIntensity: 2.4 });
    for (const x of [-24, -12, 0, 12, 24]) for (const z of [-14, 6]) cubo(THREE, g, 4, 0.4, 2, faro, x, 30, z, { r: 0.05, ombra: false });
    return { cielo: '#12141c', nebbia: ['#1a1c26', 70, 170], interno: true };
  },
  deposito(THREE, g) {
    // asfalto con le strisce dei parcheggi e qualche chiazza bagnata (luce dell'alba che ci si specchia)
    const asf = tela(THREE, 1024, 1024, (c, w, h) => {
      c.fillStyle = '#4b4f56'; c.fillRect(0, 0, w, h); const r2 = rnd(4);
      for (let i = 0; i < 14000; i++) { const k = 60 + r2() * 40; c.fillStyle = `rgba(${k},${k},${k + 6},0.5)`; c.fillRect(r2() * w, r2() * h, 2, 2); }
      for (let i = 0; i < 10; i++) { c.fillStyle = 'rgba(30,34,42,0.35)'; c.beginPath(); c.ellipse(r2() * w, r2() * h, 30 + r2() * 70, 12 + r2() * 30, r2() * 3, 0, 6.28); c.fill(); }
    });
    asf.wrapS = asf.wrapT = THREE.RepeatWrapping; asf.repeat.set(14, 14);
    const suolo = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: '#ffffff', map: asf, roughness: 0.75, metalness: 0.05 })); suolo.rotation.x = -Math.PI / 2; suolo.receiveShadow = true; g.add(suolo);
    for (let i = 0; i < 9; i++) { const st = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 5), P(THREE, '#e9e3cf')); st.rotation.x = -Math.PI / 2; st.position.set(-16 + i * 3.2, 0.02, 7); g.add(st); }
    // il magazzino: lamiera ondulata azzurro-grigia, tetto, baie di carico con le serrande, una aperta e accesa
    const M = new THREE.Group(); M.position.set(-7, 0, -13); g.add(M);
    const ond = texOndulata(THREE, '#7f93a8'); ond.repeat.set(12, 1);
    cubo(THREE, M, 26, 9, 12, P(THREE, '#ffffff', { map: ond, roughness: 0.55, metalness: 0.2 }), 0, 4.5, 0, { r: 0.05 });
    cubo(THREE, M, 26.6, 0.5, 12.6, '#5b6572', 0, 9.2, 0, { r: 0.05 });
    cubo(THREE, M, 26, 1.0, 0.3, '#e2e4e6', 0, 8.3, 6.05, { r: 0.04 });                                     // fascia in alto
    insegna(THREE, M, 'MAGAZZINO', -6, 7.2, 6.25, 7.5, 1.5, { sfondo: '#1f3550', colore: '#ffffff' });
    const ser = texSerranda(THREE);
    for (const [k, x] of [[0, 2], [1, 6.5], [2, 11]]) {
      cubo(THREE, M, 4.0, 4.6, 0.2, '#3a4048', x, 2.3 + 1.1, 6.02, { r: 0.03 });                             // telaio
      if (k === 1) {                                                                                       // aperta: dentro acceso coi pacchi
        cubo(THREE, M, 3.6, 4.3, 0.1, P(THREE, '#ffe2b0', { emissive: '#ffc77a', emissiveIntensity: 0.9 }), x, 3.35, 5.9, { r: 0, ombra: false });
        for (let j = 0; j < 6; j++) cubo(THREE, M, 1.0, 0.8, 0.8, '#c49a64', x - 1.1 + (j % 3) * 1.1, 1.6 + Math.floor(j / 3) * 0.85, 5.6, { r: 0.04 });
        cubo(THREE, M, 3.6, 0.9, 0.12, P(THREE, '#ffffff', { map: ser }), x, 5.2, 6.15, { r: 0.02 });       // serranda alzata
      } else cubo(THREE, M, 3.6, 4.3, 0.12, P(THREE, '#ffffff', { map: ser, metalness: 0.3, roughness: 0.5 }), x, 3.35, 6.1, { r: 0.02 });
      cubo(THREE, M, 4.2, 1.2, 1.6, '#8c8f93', x, 0.6, 6.9, { r: 0.04 });                                  // banchina
      cubo(THREE, M, 0.3, 1.0, 0.3, '#f2c02e', x - 1.9, 1.4, 7.6, { r: 0.04 }); cubo(THREE, M, 0.3, 1.0, 0.3, '#f2c02e', x + 1.9, 1.4, 7.6, { r: 0.04 });
    }
    // porta degli uffici con le finestre accese e l'albero di Natale (mancano due settimane)
    cubo(THREE, M, 2.0, 3.0, 0.2, P(THREE, '#ffe9b8', { emissive: '#ffd08a', emissiveIntensity: 0.7 }), -10, 1.5, 6.1, { r: 0.03 });
    finestra(THREE, M, -6.2, 2.4, 6.1, 2.4, 1.6, { luce: true }); finestra(THREE, M, -2.6, 2.4, 6.1, 2.4, 1.6, { luce: false });
    alberoNatale(THREE, g, -14.5, -4.2, 0.85);
    // pallet coi pacchi e i furgoni
    for (const [x, z] of [[3.5, -4.2], [5.8, -4.6]]) { cubo(THREE, g, 2.0, 0.25, 1.6, '#a77d4c', x, 0.13, z, { r: 0.02 }); for (let j = 0; j < 4; j++) cubo(THREE, g, 0.9, 0.7, 0.7, '#c49a64', x - 0.45 + (j % 2) * 0.92, 0.6 + Math.floor(j / 2) * 0.72, z, { r: 0.03 }); }
    furgone(THREE, g, -19, -2, 0.3); furgone(THREE, g, 13, -3, -0.5, '#dfe6ee');
    // recinzione con la rete: pali e rete semitrasparente, dietro il magazzino
    const rete = tela(THREE, 128, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = 'rgba(200,205,210,0.8)'; c.lineWidth = 2; for (let k = -h; k < w; k += 16) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + h, h); c.moveTo(k + h, 0); c.lineTo(k, h); c.stroke(); } });
    rete.wrapS = rete.wrapT = THREE.RepeatWrapping; rete.repeat.set(40, 1.5);
    const mr = new THREE.Mesh(new THREE.PlaneGeometry(140, 3.4), new THREE.MeshStandardMaterial({ map: rete, transparent: true, side: THREE.DoubleSide, depthWrite: false })); mr.position.set(10, 1.7, -24); g.add(mr);
    for (let x = -60; x <= 80; x += 6) cubo(THREE, g, 0.15, 3.6, 0.15, '#7a8088', x, 1.8, -24, { r: 0.03 });
    // il deposito dietro: serbatoi bianchi, tubi su rastrelliere
    for (const [x, z, R, H] of [[14, -40, 5.5, 6.5], [28, -36, 4.5, 5.5], [40, -48, 6, 7], [-2, -52, 5, 6], [22, -58, 6.5, 7.5], [54, -40, 5, 6]]) serbatoioLontano(THREE, g, x, z, R, H);
    for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 60, 12), P(THREE, '#9aa1a8', { metalness: 0.5, roughness: 0.4 })); t.rotation.z = Math.PI / 2; t.position.set(25, 1.6 + i * 0.8, -29); g.add(t); }
    for (let x = -4; x <= 54; x += 6) cubo(THREE, g, 0.3, 3.4, 0.3, '#6c727a', x, 1.7, -29, { r: 0.03 });
    // lampioni al sodio accesi (è ancora quasi buio)
    for (const [x, z, ry] of [[-17, 3, 0.3], [8, 4, -0.3], [20, -8, -0.6], [-26, -6, 0.6]]) lampioneSodio(THREE, g, x, z, ry);
    for (const [x, z] of [[8, 6], [-17, 5]]) { const l = new THREE.PointLight('#ff9a3c', 26, 16, 1.8); l.position.set(x, 8.2, z); g.add(l); }
    // colline basse e alberi spogli lontani
    const r = rnd(43);
    for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(28 + r() * 18, 16, 10), P(THREE, '#3e4a5e', { flatShading: true })); m.scale.y = 0.3; m.position.set(-150 + i * 42, -3, -120 - r() * 30); g.add(m); }
    for (let i = 0; i < 18; i++) { const a = new THREE.Group(); a.position.set(-80 + i * 9 + r() * 4, 0, -70 - r() * 10); g.add(a); cubo(THREE, a, 0.4, 4, 0.4, '#3b3430', 0, 2, 0); for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 2.4, 5), P(THREE, '#3b3430')); b.position.set((k - 1) * 0.6, 4.4, 0); b.rotation.z = (k - 1) * 0.6; a.add(b); } }
    return { cielo: '#2a3352', nebbia: ['#59607e', 50, 190] };
  },
  // il mondo visto al microscopio: fondo scuro con un alone e bollicine che galleggiano
  macro(THREE, g) {
    const fondo = tela(THREE, 512, 512, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h * 0.45, 20, w / 2, h / 2, w * 0.7); gr.addColorStop(0, '#3b5f7a'); gr.addColorStop(0.6, '#16283d'); gr.addColorStop(1, '#070d18'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
    const s = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), new THREE.MeshBasicMaterial({ map: fondo, side: THREE.BackSide })); g.add(s);
    const r = rnd(8);
    for (let i = 0; i < 40; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.05 + r() * 0.12, 8, 6), new THREE.MeshBasicMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.25 + r() * 0.3 })); b.position.set((r() - 0.5) * 30, r() * 14, -6 - r() * 14); g.add(b); }
    return { cielo: '#0b1626', interno: true };
  },
};

// --- ORA DEL GIORNO per set (2026-12-01, studio del reel Roblox: "luce da film") ---------------------------------
// sole basso e caldo (ombre lunghe), cielo a gradiente, cielo freddo che riempie le ombre; `post` va a post.js.
// sole: [colore, intensità, posizione]; cielo: [alto, orizzonte]; hemi: [cielo, terra, intensità]; fill: [colore, int.]
const TRAMONTO = { sole: ['#ffb76a', 4.2, [-26, 13, 26]], cielo: ['#5d84c4', '#ffcf9c'], hemi: ['#7f9fd8', '#b98a5c', 0.78], fill: ['#8fa8ff', 0.4], contro: ['#ffd9a8', 1.8],
  nebbia: '#f2c9a0', post: { caldo: 0.85, freddo: 0.45, bloom: 0.5 } };
const INTERNO = { sole: ['#ffc27e', 3.6, [-22, 15, 22]], hemi: ['#ffe2c0', '#a87a52', 0.82], fill: ['#a9bbff', 0.36], contro: ['#ffe0b8', 1.4],
  post: { caldo: 0.8, freddo: 0.3, bloom: 0.5 } };
export const UMORI = {
  citta: TRAMONTO, parco: TRAMONTO, nave: { ...TRAMONTO, nebbia: '#f6d2ab' },
  montagna: { sole: ['#ffd9a6', 4.0, [26, 15, 12]], cielo: ['#6aa2dc', '#dcebf7'], hemi: ['#a8c6ec', '#6faf52', 0.65], fill: ['#a0bbff', 0.3], contro: ['#ffe6c4', 1.6],
    nebbia: '#d9e9f7', post: { caldo: 0.6, freddo: 0.5 } },
  fabbrica: { sole: ['#ffc98c', 3.6, [-26, 12, 16]], cielo: ['#6f9ad3', '#f7d6b4'], hemi: ['#9fbbe6', '#dfe6ef', 0.55], fill: ['#9bb6ff', 0.35], contro: ['#ffe1bd', 1.6],
    nebbia: '#ead6c2', post: { caldo: 0.8, freddo: 0.7, soglia: 1.05, bloom: 0.45, esposizione: 1.05 } },
  pista: { sole: ['#ffe2b8', 3.8, [24, 16, 18]], cielo: ['#4f8fdc', '#e8f1fb'], hemi: ['#a9c8f0', '#e6edf5', 0.6], fill: ['#a0bbff', 0.35], contro: ['#fff0d8', 1.5],
    nebbia: '#e6eef8', post: { caldo: 0.55, freddo: 0.6, soglia: 1.05, bloom: 0.45, esposizione: 1.02 } },
  // bosco: pomeriggio tardo, sole basso di lato che filtra tra i pini; base: mattino dorato (2026-12-03)
  bosco: { sole: ['#ffd49a', 4.0, [24, 14, 14]], cielo: ['#5e93d0', '#e8eccf'], hemi: ['#a9c6e8', '#4f7d36', 0.7], fill: ['#9fb8ff', 0.35], contro: ['#ffe0b0', 1.6],
    nebbia: '#cfe0c8', post: { caldo: 0.7, freddo: 0.45, bloom: 0.45 } },
  base: { sole: ['#ffd6a2', 4.1, [-24, 14, 22]], cielo: ['#5b8fd6', '#ffe0bc'], hemi: ['#9fbbe6', '#9c8f78', 0.72], fill: ['#a0b8ff', 0.38], contro: ['#ffe0b8', 1.7],
    nebbia: '#f0dcc4', post: { caldo: 0.75, freddo: 0.4, bloom: 0.5 } },
  parigi: { ...TRAMONTO, nebbia: '#f0d6b4' }, londra: { ...TRAMONTO, nebbia: '#e8d2b8' },
  // deposito: alba d'inverno, le 6 di mattina di dicembre: cielo blu scuro che diventa rosa-arancio sull'orizzonte,
  // sole bassissimo e freddo, i lampioni al sodio ancora accesi
  deposito: { sole: ['#ffb898', 2.4, [-30, 7, -26]], cielo: ['#1c2747', '#f0946a'], hemi: ['#7d8fc4', '#3b3d47', 0.85], fill: ['#9fb4ff', 0.55], contro: ['#ffb07a', 1.9],
    nebbia: '#6c6a86', post: { caldo: 0.55, freddo: 0.85, bloom: 0.7, esposizione: 1.1 } },
  kingston: { ...TRAMONTO, sole: ['#ffae5e', 4.4, [-26, 12, 24]], nebbia: '#f6c896', post: { caldo: 0.95, freddo: 0.4, bloom: 0.55 } }, newyork: { ...TRAMONTO, nebbia: '#efcfb0' },
  // palazzetto: fari d'arena bianchi e caldi dall'alto davanti, controluce dalle tribune, fondo scuro, bagliore sui LED
  maui: { ...TRAMONTO, sole: ['#ffc27a', 4.3, [-24, 15, 24]], cielo: ['#4f8fd6', '#ffd7a8'], nebbia: '#f3d2a8', post: { caldo: 0.85, freddo: 0.4, bloom: 0.5 } },
  palazzetto: { sole: ['#fff0d8', 3.0, [-10, 30, 22]], cielo: ['#0e1018', '#2a2433'], hemi: ['#ffe9cc', '#5a3e2a', 0.75], fill: ['#a9bbff', 0.35], contro: ['#ffe0b8', 1.8],
    nebbia: '#1a1c26', post: { caldo: 0.7, freddo: 0.35, bloom: 0.45, vignetta: 0.35, esposizione: 0.9 } },
  spogliatoio: { ...INTERNO, post: { caldo: 0.55, freddo: 0.45, bloom: 0.45, vignetta: 0.3 } },
  // pagoda: sera nel teatro di posa, lanterne calde, carta di riso illuminata, un faro bianco caldo di lato
  pagoda: { ...INTERNO, sole: ['#ffd2a0', 3.4, [20, 16, 22]], hemi: ['#ffd8b0', '#5a2a18', 0.75], post: { caldo: 0.85, freddo: 0.35, bloom: 0.55, vignetta: 0.35 } },
  casaLei: { ...INTERNO, sole: ['#ffc58a', 3.2, [-20, 15, 22]], hemi: ['#ffdcb4', '#7a4e32', 0.8], post: { caldo: 0.9, freddo: 0.3, bloom: 0.6, vignetta: 0.3 } },
  matrimonio: { ...TRAMONTO, post: { caldo: 0.9, freddo: 0.35, bloom: 0.65 } },
  metgala: { sole: ['#c9d6ff', 1.6, [18, 22, 18]], cielo: ['#070b1f', '#1d2350'], hemi: ['#6f7fc0', '#3a2a22', 0.55], fill: ['#ffd9a0', 0.55], contro: ['#9fb4ff', 2.0],
    post: { caldo: 0.55, freddo: 0.6, bloom: 0.9, vignetta: 0.4 } },
  colloquio: { ...INTERNO, sole: ['#fff1dc', 3.4, [20, 16, 22]], hemi: ['#eef3ff', '#9c8a72', 0.85], post: { caldo: 0.45, freddo: 0.4, bloom: 0.4 } },
  cameretta: INTERNO, aula: INTERNO, ufficio: INTERNO, sanfrancisco: INTERNO, laboratorio: INTERNO, negozio: { ...INTERNO, post: { caldo: 0.6, freddo: 0.3, bloom: 0.45 } },
  tg: { post: { caldo: 0.2, freddo: 0.3, bloom: 0.55, vignetta: 0.25 } }, quiz: { post: { caldo: 0.3, bloom: 0.6 } }, macro: { post: { caldo: 0.2, bloom: 0.6 } },
};

// particelle vive: neve che cade (fabbrica) o pulviscolo dorato che galleggia nella luce (tramonto, interni).
// Posizioni deterministiche dal tempo t (render fotogramma per fotogramma): niente Math.random.
function particelle(THREE, scene, { n = 500, colore = '#ffffff', size = 0.12, box = [-26, 26, 0, 20, -24, 16], cade = 1.6, deriva = 0.5, opacita = 0.95 } = {}) {
  const r = rnd(77), pos = new Float32Array(n * 3), base = [];
  for (let i = 0; i < n; i++) base.push([box[0] + r() * (box[1] - box[0]), box[2] + r() * (box[3] - box[2]), box[4] + r() * (box[5] - box[4]), r() * 6.28, 0.6 + r() * 0.8]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const tex = tela(THREE, 32, 32, (c, w) => { const gr = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, w); });
  const m = new THREE.Points(g, new THREE.PointsMaterial({ color: colore, size, map: tex, transparent: true, opacity: opacita, depthWrite: false, sizeAttenuation: true }));
  m.frustumCulled = false; scene.add(m);
  const H = box[3] - box[2];
  return (t) => {
    for (let i = 0; i < n; i++) {
      const [x, y, z, f, v] = base[i];
      pos[i * 3] = x + Math.sin(t * 0.7 * v + f) * deriva;
      pos[i * 3 + 1] = box[2] + ((((y - box[2] - t * cade * v) % H) + H) % H);
      pos[i * 3 + 2] = z + Math.cos(t * 0.5 * v + f) * deriva * 0.6;
    }
    g.attributes.position.needsUpdate = true;
  };
}

function cieloGradiente(THREE, alto, basso) {
  const t = tela(THREE, 8, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, alto); gr.addColorStop(0.62, tono(alto, 0.25)); gr.addColorStop(1, basso); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  return t;
}

export function creaAmbiente(THREE, scene, renderer, nome = 'citta', o = {}) {
  const g = new THREE.Group(); g.name = 'ambiente:' + nome; scene.add(g);
  const info = (COSTRUTTORI[nome] || COSTRUTTORI.citta)(THREE, g, o) || {};
  scene.background = new THREE.Color(info.cielo || '#9fd3ff');
  if (info.nebbia) scene.fog = new THREE.Fog(info.nebbia[0], info.nebbia[1], info.nebbia[2]);
  const L = luci(THREE, scene, renderer, { cielo: nome === 'tg' ? '#9fb8ff' : '#bfe3ff', terra: ['citta', 'parco', 'montagna', 'bosco', 'base'].includes(nome) ? '#7cbf5a' : ['fabbrica', 'pista'].includes(nome) ? '#e8eef5' : '#c9a37a', sole: info.interno ? 1.8 : 2.6 });
  const U = o.luce === 'piatta' ? null : UMORI[nome];
  if (U) {
    if (U.sole) { L.sun.color.set(U.sole[0]); L.sun.intensity = U.sole[1]; L.sun.position.set(...U.sole[2]); }
    if (U.hemi) { L.hemi.color.set(U.hemi[0]); L.hemi.groundColor.set(U.hemi[1]); L.hemi.intensity = U.hemi[2]; }
    if (U.fill) { L.fill.color.set(U.fill[0]); L.fill.intensity = U.fill[1]; }
    if (U.contro) {                                  // controluce caldo da dietro: il bordo luminoso che stacca i personaggi
      const c = new THREE.DirectionalLight(U.contro[0], U.contro[1]); c.position.set(-U.sole[2][0] * 0.4, 14, -30); scene.add(c, c.target); L.contro = c;
    }
    if (U.cielo) scene.background = cieloGradiente(THREE, ...U.cielo);
    if (U.nebbia && scene.fog) scene.fog.color.set(U.nebbia);
    scene.userData.post = U.post || {};
  }
  // particelle vive (2026-12-01): neve che cade davvero, pulviscolo dorato nella luce calda
  const vive = [];
  if (U && o.particelle !== false) {
    if (nome === 'fabbrica' || nome === 'pista') vive.push(particelle(THREE, scene, { n: 900, size: 0.16, cade: 1.4, deriva: 0.6 }));
    else if (nome === 'deposito') vive.push(particelle(THREE, scene, { n: 240, colore: '#d6defa', size: 0.06, cade: 0.25, deriva: 0.8, opacita: 0.5, box: [-20, 20, 0.5, 12, -12, 14] }));   // pulviscolo freddo dell'alba
    else if (U === TRAMONTO || U === UMORI.nave || nome === 'bosco' || nome === 'base' || nome === 'parigi' || nome === 'londra' || nome === 'kingston' || nome === 'maui' || nome === 'newyork') vive.push(particelle(THREE, scene, { n: 260, colore: '#ffd9a0', size: 0.07, cade: -0.08, deriva: 0.9, opacita: 0.55, box: [-20, 20, 0.5, 12, -12, 14] }));
    else if (U.post && INTERNO.post === U.post || nome === 'negozio' || nome === 'spogliatoio' || nome === 'pagoda') vive.push(particelle(THREE, scene, { n: 220, colore: '#ffe2b0', size: 0.06, cade: -0.05, deriva: 0.7, opacita: 0.5, box: [-12, 12, 1, 12, -10, 12] }));
  }
  if (nome === 'palazzetto' && U && o.particelle !== false) vive.push(particelle(THREE, scene, { n: 220, colore: '#fff0d0', size: 0.06, cade: -0.05, deriva: 0.8, opacita: 0.5, box: [-16, 16, 1, 14, -12, 12] }));
  g.traverse((x) => { if (x.userData.anima) vive.push(x.userData.anima); });   // animazioni del set (tifosi, LED)
  // bandiere che sventolano (parigi): l'onda cresce verso il bordo libero, deterministica dal tempo
  g.traverse((o) => (o.userData.bandiere || []).forEach((fl) => {
    const pa = fl.geometry.attributes.position, x0 = pa.array.slice();
    vive.push((t) => { for (let i = 0; i < pa.count; i++) { const x = x0[i * 3], k = (x + 1.2) / 2.4; pa.setZ(i, Math.sin(t * 5 - x * 2.6) * 0.22 * k); } pa.needsUpdate = true; fl.geometry.computeVertexNormals(); });
  }));
  const posti = { centro: [0, 2], sinistra: [-3.2, 2], destra: [3.2, 2], dietro: [0, -4], lontano: [10, -2] };
  if (nome === 'tg') Object.assign(posti, { centro: [0, -0.6], sinistra: [-3.2, -0.6], destra: [3.2, -0.6] });
  return { gruppo: g, luci: L, posti, nome, aggiorna(t) { vive.forEach((f) => f(t)); } };
}
