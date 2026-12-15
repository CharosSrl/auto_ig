// PRESET blocchi — OGGETTI di scena animati, uno per ogni cosa che la voce nomina (regia "frase per frase",
// Antonio 2026-11-28: "ogni frase deve avere una animazione ad-hoc").
//   const o = creaOggetto(THREE, def, mondo); scene.add(o.gruppo); o.aggiorna(lt, t)
//   def = {tipo, id, dove:[x,y,z] | [x,z], ry, scala, entra:{al, come:'pop'|'cade'|'vola'}, azioni:[{al, fai}], ...}
//   lt = secondi dall'inizio della frase, t = tempo assoluto. Ogni `al` è già il tempo VERO della parola detta
//   (lo calcola auto_ig/regia3d.py dai tempi di whisper: nel copione si scrive {parola: "spinose"}).
//   mondo = {avatar(chi), oggetto(id)}: per gli oggetti che seguono qualcuno (le palline spinose che si attaccano).
// TIPI: cane, pallina, palline, microscopio, ganci, scarpaVelcro, tavolo, lampada,
//       maglietta (t-shirt sulla gruccia di Cintre), cartelli (quiz A/B/C), ciak (2026-11-29, quiz della maglietta),
//       crocs (zoccolo gigante: salta, gira, suola, acqua), rivista (copertina + timbro) (2026-11-30)
//       piumino, saccoAPelo, tenda, cartellino (2026-12-01, oggetti3d_montagna.js)
//       bomber, jet, elicottero (2026-12-03, oggetti3d_volo.js)
import { boxTondo, plastica, tono, rnd, tela } from './geometria.js';
import { Scritta, Riempi, FONT } from './scritte.js';
import { easeOut, easeInOut, easeBack } from './pose.js';
import { COSTRUISCI_MONTAGNA } from './oggetti3d_montagna.js';
import { COSTRUISCI_SCARPE } from './oggetti3d_scarpe.js';
import { COSTRUISCI_VOLO } from './oggetti3d_volo.js';
import { COSTRUISCI_CORSA } from './oggetti3d_corsa.js';
import { COSTRUISCI_RIVOLUZIONE } from './oggetti3d_rivoluzione.js';
import { COSTRUISCI_CARTA } from './oggetti3d_carta.js';
import { COSTRUISCI_NERO } from './oggetti3d_nero.js';
import { COSTRUISCI_CLARKS } from './oggetti3d_clarks.js';
import { COSTRUISCI_DEPOSITO } from './oggetti3d_deposito.js';
import { COSTRUISCI_NYLON } from './oggetti3d_nylon.js';
import { COSTRUISCI_BASKET } from './oggetti3d_basket.js';
import { COSTRUISCI_JEANS } from './oggetti3d_jeans.js';
import { COSTRUISCI_CHUCK } from './oggetti3d_chuck.js';
import { COSTRUISCI_TUTA } from './oggetti3d_tuta.js';
import { COSTRUISCI_PUZZA } from './oggetti3d_puzza.js';
import { COSTRUISCI_LAVAGNA } from './oggetti3d_lavagna.js';
import { COSTRUISCI_UMIDO } from './oggetti3d_umido.js';
import { COSTRUISCI_GALA } from './oggetti3d_gala.js';
import { COSTRUISCI_SERIE } from './oggetti3d_serie.js';

export const OGGETTI = ['cane', 'pallina', 'palline', 'microscopio', 'ganci', 'scarpaVelcro', 'tavolo', 'lampada', 'maglietta', 'cartelli', 'ciak', 'crocs', 'rivista', 'piumino', 'saccoAPelo', 'tenda', 'cartellino', 'anfibio', 'sci', 'bomber', 'jet', 'elicottero', 'sneaker', 'calzoni', 'vestitoCarta', 'rotolo', 'buste', 'legno', 'drappo', 'tinozza', 'martelletto', 'serbatoio', 'scatoloni', 'giaccaPelle', 'gamba', 'vetrina', 'paracadute', 'pantaloncini', 'pallone', 'jeans', 'tiro', 'mulo', 'assegno', 'pezza', 'chuck', 'tutaGialla', 'batteri', 'lavagna', 'stendino', 'muffa', 'giaccaAbito', 'mantello', 'telefono'];

const cl = (x) => Math.min(1, Math.max(0, x));
const sin = Math.sin, PI = Math.PI;
const tempo = (x, d = 0) => (x && typeof x.al === 'number' ? x.al : d);

function blocco(THREE, g, w, h, d, c, x, y, z, { r = 0.08, ex } = {}) {
  const m = new THREE.Mesh(boxTondo(THREE, w, h, d, r, 2), typeof c === 'string' ? plastica(THREE, c, ex) : c);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}

// pallina spinosa (la bardana): un nucleo con tante punte, una geometria sola
export function geoPallina(THREE, r = 0.32, punta = 1.9) {
  const base = new THREE.IcosahedronGeometry(r, 1).toNonIndexed(), p = base.attributes.position, out = [];
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), cen = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    cen.copy(a).add(b).add(c).multiplyScalar(1 / 3);
    const ap = cen.clone().normalize().multiplyScalar(r * punta);           // la punta, verso fuori
    for (const [u, v] of [[a, b], [b, c], [c, a]]) out.push(u.x, u.y, u.z, v.x, v.y, v.z, ap.x, ap.y, ap.z);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
  g.computeVertexNormals(); return g;
}
function matPallina(THREE, i = 0) {
  return plastica(THREE, ['#8d7a2c', '#7a8a2e', '#9a6f2a'][i % 3], { flatShading: true, roughness: 0.8 });
}

// entrata: pop (scala con rimbalzo), cade (dall'alto, rimbalza a terra), vola (arco di lato)
function entrata(lt, e) {
  if (!e) return { s: 1, dy: 0, dx: 0, vis: true };
  const k = (lt - tempo(e)) / (e.durata || 0.45);
  if (k < 0) return { s: 0, dy: 0, dx: 0, vis: false };
  if (e.come === 'cade') {
    const v = cl(k), alt = e.altezza ?? 7;
    const dy = v < 0.7 ? alt * (1 - (v / 0.7) ** 2) : alt * 0.08 * sin(((v - 0.7) / 0.3) * PI);
    return { s: 1, sy: v > 0.68 && v < 0.85 ? 0.82 : 1, dy, dx: 0, vis: true };
  }
  if (e.come === 'vola') {
    const v = easeOut(k); return { s: Math.min(1, k * 3), dy: 3 * sin(v * PI) * (1 - v), dx: (e.da ?? -8) * (1 - v), vis: true };
  }
  return { s: easeBack(k), dy: 0, dx: 0, vis: true };
}

// --- cane a blocchi: cammina (zampe in diagonale), scodinzola, abbaia, si scuote; si riempie di palline ---
function cane(THREE, d) {
  const g = new THREE.Group(), col = d.colore || '#d9a25a', chiaro = '#fff1dc', scuro = tono(col, -0.45);
  const corpo = new THREE.Group(); corpo.position.y = 1.55; g.add(corpo);
  const busto = blocco(THREE, corpo, 1.55, 1.25, 2.7, col, 0, 0, 0, { r: 0.3 });
  blocco(THREE, corpo, 1.2, 0.9, 0.5, chiaro, 0, -0.1, 1.2, { r: 0.22 });           // petto chiaro
  const testa = new THREE.Group(); testa.position.set(0, 0.95, 1.45); corpo.add(testa);
  blocco(THREE, testa, 1.35, 1.25, 1.3, col, 0, 0.1, 0, { r: 0.32 });
  const muso = new THREE.Group(); muso.position.set(0, -0.15, 0.75); testa.add(muso);
  blocco(THREE, muso, 0.8, 0.32, 0.7, chiaro, 0, 0.06, 0.1, { r: 0.14 });          // muso sopra
  const mascella = blocco(THREE, muso, 0.72, 0.2, 0.62, chiaro, 0, -0.2, 0.06, { r: 0.09 });
  const lingua = blocco(THREE, muso, 0.34, 0.06, 0.4, '#ff7a93', 0, -0.13, 0.18, { r: 0.03 }); lingua.visible = false;
  blocco(THREE, muso, 0.34, 0.24, 0.2, '#1d1416', 0, 0.2, 0.46, { r: 0.09, ex: { roughness: 0.25 } });   // naso lucido
  for (const s of [-1, 1]) {                                                         // occhioni vivi
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), plastica(THREE, '#ffffff', { roughness: 0.3 }));
    o.position.set(s * 0.34, 0.32, 0.6); testa.add(o);
    const pu = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), plastica(THREE, '#1b120c', { roughness: 0.15 }));
    pu.position.set(0, 0, 0.1); o.add(pu);
    const lu = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
    lu.position.set(0.04, 0.05, 0.09); pu.add(lu);
  }
  const orecchie = [-1, 1].map((s) => {
    const p = new THREE.Group(); p.position.set(s * 0.68, 0.55, -0.05); testa.add(p);
    blocco(THREE, p, 0.3, 0.95, 0.62, scuro, 0, -0.42, 0, { r: 0.13 }); return p;
  });
  const coda = new THREE.Group(); coda.position.set(0, 0.45, -1.3); corpo.add(coda);
  blocco(THREE, coda, 0.28, 0.28, 1.05, col, 0, 0, -0.45, { r: 0.12 }); coda.rotation.x = -0.75;
  const zampe = [[-0.45, 0.9], [0.45, 0.9], [-0.45, -0.9], [0.45, -0.9]].map(([x, z]) => {
    const p = new THREE.Group(); p.position.set(x, 1.15, z); g.add(p);
    blocco(THREE, p, 0.46, 1.2, 0.5, col, 0, -0.55, 0, { r: 0.14 });
    blocco(THREE, p, 0.5, 0.22, 0.6, chiaro, 0, -1.08, 0.05, { r: 0.09 });          // zampetta chiara
    return p;
  });
  // punti dove si attaccano le palline (sul pelo): coordinate del corpo
  // sulla superficie: fianchi e schiena del corpo, poi fronte e orecchie della testa (si vedono nel primo piano)
  const r = rnd(77), ancore = [];
  for (let i = 0; i < 16; i++) {
    if (i % 3 === 2) ancore.push({ su: testa, v: new THREE.Vector3((r() - 0.5) * 1.1, 0.1 + r() * 0.6, 0.7) });
    else if (i % 3 === 1) ancore.push({ su: corpo, v: new THREE.Vector3((r() - 0.5) * 1.2, 0.68, -1.0 + r() * 2.0) });
    else ancore.push({ su: corpo, v: new THREE.Vector3((r() < 0.5 ? -1 : 1) * 0.82, -0.3 + r() * 0.8, -1.1 + r() * 2.2) });
  }
  const PASSO = 1.5;
  return {
    gruppo: g, corpo, ancore,
    ancora(i, v) { const p = ancore[i % ancore.length]; g.updateMatrixWorld(true); return p.su.localToWorld(v.copy(p.v)); },
    aggiorna(lt, t) {
      let x, z, ry = d.ry ?? 0, fase = 0, amp = 0;
      const dove = d.dove || [0, 0];
      if (d.da && d.a) {
        const t0 = d.parte?.al ?? 0, tc = d.durata ?? 2.2, k = easeInOut((lt - t0) / tc);
        const dx = d.a[0] - d.da[0], dz = d.a[1] - d.da[1], L = Math.hypot(dx, dz);
        x = d.da[0] + dx * k; z = d.da[1] + dz * k;
        if (k > 0 && k < 1) { ry = Math.atan2(dx, dz); fase = (L * k) / PASSO * PI; amp = Math.min(1, 0.4 + (1 - Math.abs(2 * k - 1)) * 0.9); }
        else ry = d.ry ?? Math.atan2(dx, dz);
      } else { x = dove[0]; z = dove[dove.length - 1]; }
      g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(d.scala || 1);
      // zampe in diagonale (anteriore sx con posteriore dx), corpo che rimbalza due volte per ciclo
      zampe.forEach((p, i) => { p.rotation.x = 0.55 * amp * sin(fase + (i === 0 || i === 3 ? 0 : PI)); });
      corpo.position.y = 1.55 + 0.1 * amp * Math.abs(sin(fase)) + 0.02 * sin(t * 2.4);
      // azioni
      let abbaia = 0, scuoti = 0, felice = d.felice ?? true, seduto = 0;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a);
        if (k < 0) continue;
        if (a.fai === 'abbaia' && k < 0.5) abbaia = Math.max(abbaia, Math.max(0, sin((k / 0.22) * PI)));
        if (a.fai === 'scuoti' && k < 1.0) scuoti = Math.exp(-k * 2.2) * sin(k * 34);
        if (a.fai === 'triste') felice = false;
        if (a.fai === 'siede') seduto = easeOut(k / 0.35);
      }
      testa.rotation.x = -0.35 * abbaia + 0.05 * sin(t * 1.7);
      testa.rotation.y = 0.12 * sin(t * 0.9);
      mascella.position.y = -0.2 - 0.22 * abbaia; lingua.visible = abbaia > 0.2 || (felice && amp > 0.3);
      corpo.rotation.z = 0.32 * scuoti; testa.rotation.z = -0.4 * scuoti;
      corpo.rotation.x = -0.35 * seduto; zampe[2].rotation.x -= 1.1 * seduto; zampe[3].rotation.x -= 1.1 * seduto;
      corpo.position.y -= 0.45 * seduto;
      orecchie.forEach((p, i) => { p.rotation.z = (i ? -1 : 1) * (0.15 + 0.5 * Math.abs(scuoti) + 0.1 * amp * sin(fase * 2)); p.rotation.x = -0.4 * abbaia; });
      coda.rotation.y = (felice ? 0.65 : 0.12) * sin(t * (felice ? 15 : 4)); coda.rotation.x = felice ? -0.75 : -0.1;
    },
  };
}

// --- palline spinose che volano dai cespugli e si attaccano: a gambe di avatar e al pelo del cane ---
//   {tipo:'palline', al (parola), verso:['inventore','cane'], n, passo, da:[[x,y,z]...]}
function palline(THREE, d, mondo) {
  const g = new THREE.Group(), n = d.n || 14, passo = d.passo ?? 0.07, r = rnd(d.seme || 5);
  const geo = geoPallina(THREE, 0.2), parti = [];
  const fonti = d.da || [[-5, 1.2, -2], [5, 1.2, -2], [0, 1.0, -4]];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(geo, matPallina(THREE, i)); m.castShadow = true; g.add(m);
    const chi = (d.verso || ['tu'])[i % (d.verso || ['tu']).length];
    parti.push({ m, chi, i, da: new THREE.Vector3(...fonti[i % fonti.length]).add(new THREE.Vector3((r() - 0.5) * 2, r() * 0.8, (r() - 0.5) * 1.5)),
      off: new THREE.Vector3((r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.1), -0.4 - r() * 1.2, 0.35 + r() * 0.2), gamba: r() < 0.5 ? 'gambaS' : 'gambaD', rot: r() * 6 });
  }
  const v = new THREE.Vector3(), w = new THREE.Vector3();
  const bersaglio = (p, out) => {
    const o = mondo.oggetto(p.chi);
    if (o && o.ancora) return o.ancora(p.i, out);
    const av = mondo.avatar(p.chi); av.root.updateMatrixWorld(true);
    return av[p.gamba].localToWorld(out.copy(p.off).setX(p.off.x * 0.6));
  };
  return {
    gruppo: g,
    aggiorna(lt, t) {
      for (const p of parti) {
        const k = (lt - tempo(d) - p.i * passo) / 0.35;
        p.m.visible = k > 0; if (!p.m.visible) continue;
        bersaglio(p, w);
        if (k < 1) { const e = easeOut(k); v.lerpVectors(p.da, w, e); v.y += 2.2 * sin(e * PI); p.m.position.copy(v); p.m.rotation.set(t * 9 + p.rot, t * 7, 0); p.m.scale.setScalar(0.6 + 0.4 * e); }
        else { const a = k - 1; p.m.position.copy(w); p.m.scale.setScalar(1 + 0.35 * Math.exp(-a * 8) * sin(a * 30)); p.m.rotation.set(p.rot, p.rot * 2, 0); }
      }
    },
  };
}

// --- microscopio da tavolo, con la pallina sul vetrino e la lucina che si accende ---
function microscopio(THREE, d) {
  const g = new THREE.Group(), met = '#2c3140', bianco = '#f1f1ee', oro = '#d9b44a';
  blocco(THREE, g, 2.0, 0.35, 2.4, met, 0, 0.18, 0, { r: 0.12 });
  const luce = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.1, 24), new THREE.MeshStandardMaterial({ color: '#fff6c8', emissive: '#ffe27a', emissiveIntensity: 0 }));
  luce.position.set(0, 0.42, 0.25); g.add(luce);
  blocco(THREE, g, 0.5, 2.6, 0.55, bianco, 0, 1.6, -0.8, { r: 0.15 });                 // braccio
  blocco(THREE, g, 1.5, 0.12, 1.3, met, 0, 1.25, 0.25, { r: 0.05 });                   // piatto
  blocco(THREE, g, 0.9, 0.04, 0.4, '#cfe8ff', 0, 1.33, 0.25, { r: 0.02, ex: { transparent: true, opacity: 0.7 } });
  const pal = new THREE.Mesh(geoPallina(THREE, 0.12), matPallina(THREE, 1)); pal.position.set(0, 1.45, 0.25); g.add(pal);
  const tubo = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 2.0, 24), plastica(THREE, bianco)); tubo.position.set(0, 3.0, 0.05); tubo.rotation.x = 0.35; g.add(tubo);
  const ob = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.5, 18), plastica(THREE, met)); ob.position.set(0, 1.95, 0.35); g.add(ob);
  const oc = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.55, 18), plastica(THREE, met)); oc.position.set(0, 4.05, -0.3); oc.rotation.x = 0.35; g.add(oc);
  const anello = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.05, 8, 24), plastica(THREE, oro, { metalness: 0.6, roughness: 0.3 })); anello.position.copy(tubo.position); anello.rotation.x = PI / 2 + 0.35; g.add(anello);
  const vite = [-1, 1].map((s) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.18, 20), plastica(THREE, met)); m.rotation.z = PI / 2; m.position.set(s * 0.38, 1.9, -0.8); g.add(m); return m; });
  return {
    gruppo: g, punto: new THREE.Vector3(0, 4.2, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.rotation.y = d.ry ?? 0; g.scale.setScalar(d.scala || 1);
      const acc = d.accendi ? cl((lt - tempo(d.accendi)) / 0.2) : 1;
      luce.material.emissiveIntensity = 1.6 * acc;
      vite.forEach((m) => { m.rotation.x = 0.9 * sin(t * 1.1); });                   // la messa a fuoco gira piano
    },
  };
}

// --- i ganci visti al microscopio: uncini della pallina che afferrano i peli (anelli) ---
//   {tipo:'ganci', aggancia:{al}, tira:{al}}
function ganci(THREE, d) {
  const g = new THREE.Group(), legno = '#a07a36', pelo = '#f4e2b8';
  const base = new THREE.Mesh(new THREE.SphereGeometry(9, 48, 24, 0, PI * 2, 0, 0.45), plastica(THREE, tono(legno, -0.15), { roughness: 0.85 }));
  base.position.y = -8.1; base.receiveShadow = true; g.add(base);
  const curva = new THREE.CatmullRomCurve3([[0, 0, 0], [0, 1.4, 0], [0.05, 2.1, 0], [0.4, 2.45, 0], [0.8, 2.3, 0], [0.92, 1.85, 0]].map((p) => new THREE.Vector3(...p)));
  const geo = new THREE.TubeGeometry(curva, 40, 0.12, 10, false);
  const punta = new THREE.SphereGeometry(0.13, 12, 10), mat = plastica(THREE, legno, { roughness: 0.5 });
  const uncini = [], anelli = [], r = rnd(11);
  const geoAnello = new THREE.TorusGeometry(0.62, 0.075, 10, 32), matA = plastica(THREE, pelo, { roughness: 0.7 });
  for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) {
    const u = new THREE.Group(); u.position.set(i * 1.6 + (j % 2) * 0.5, 0.75, j * 1.6); u.rotation.y = (r() - 0.5) * 0.6; g.add(u);
    const m = new THREE.Mesh(geo, mat); m.castShadow = true; u.add(m);
    const pp = new THREE.Mesh(punta, mat); pp.position.set(0.92, 1.85, 0); u.add(pp);
    uncini.push(u);
    // l'anello (un pelo del cane) scende e passa sotto la punta dell'uncino
    const a = new THREE.Mesh(geoAnello, matA); a.castShadow = true; g.add(a);
    anelli.push({ a, u, ritardo: r() * 0.35, giro: (r() - 0.5) * 0.4 });
  }
  const tmp = new THREE.Vector3();
  return {
    gruppo: g,
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.scale.setScalar(d.scala || 1);
      const tA = tempo(d.aggancia, 0.6), tT = tempo(d.tira, tA + 1.2);
      for (const { a, u, ritardo, giro } of anelli) {
        const k = easeOut((lt - tA - ritardo) / 0.55), tira = easeInOut((lt - tT - ritardo * 0.5) / 0.5);
        u.updateMatrixWorld(true);
        u.localToWorld(tmp.set(0.45, 2.45, 0)); g.worldToLocal(tmp);            // la cima dell'uncino
        a.position.set(tmp.x, tmp.y + 0.5 + 5.5 * (1 - k), tmp.z);                 // l'anello ci resta appeso sopra
        a.rotation.set(0, u.rotation.y + PI / 2 + giro, 0.25 * sin(t * 2 + ritardo * 9) * (1 - k));
        // quando tira, l'uncino si piega un po' ma tiene
        u.rotation.z = -0.18 * tira * (1 + 0.15 * sin(t * 18) * (1 - tira));
        u.position.y = 0.75 + 0.25 * tira;
      }
    },
  };
}

// --- la scarpa col velcro gigante: le strisce si aprono (strappo) e si chiudono ---
//   {tipo:'scarpaVelcro', aperta:false, azioni:[{al, fai:'apri'|'chiudi'}], colore, colore2}
function scarpaVelcro(THREE, d) {
  const g = new THREE.Group(), col = d.colore || '#f7f7f7', c2 = d.colore2 || '#e9463c', grigio = '#bfc3c9';
  blocco(THREE, g, 2.3, 0.4, 4.6, '#fbfbf6', 0, 0.2, 0.2, { r: 0.16 });                // suola
  blocco(THREE, g, 2.32, 0.12, 4.62, tono(c2, -0.1), 0, 0.06, 0.2, { r: 0.05 });
  blocco(THREE, g, 2.1, 1.35, 3.6, col, 0, 1.0, -0.1, { r: 0.45 });                    // tomaia
  blocco(THREE, g, 2.0, 0.8, 1.3, tono(col, 0.1), 0, 0.72, 1.85, { r: 0.4 });          // punta
  blocco(THREE, g, 1.7, 1.1, 0.5, c2, 0, 1.8, -1.6, { r: 0.2 });                       // tallone
  for (const s of [-1, 1]) blocco(THREE, g, 0.06, 0.35, 2.4, c2, s * 1.06, 0.85, 0.1, { r: 0.03 });
  const fasce = [0.75, -0.25].map((zz) => {
    blocco(THREE, g, 1.5, 0.05, 0.62, grigio, 0.1, 1.71, zz, { r: 0.02, ex: { roughness: 1 } });   // il "pelo" del velcro
    const p = new THREE.Group(); p.position.set(-1.05, 1.72, zz); g.add(p);
    const m = blocco(THREE, p, 2.25, 0.13, 0.7, c2, 1.1, 0.06, 0, { r: 0.05 });
    blocco(THREE, m, 1.5, 0.03, 0.6, tono(grigio, -0.15), 0, -0.08, 0, { r: 0.01, ex: { roughness: 1 } });
    return p;
  });
  const pel = [], r = rnd(3);                                                           // pelucchi che volano allo strappo
  for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), plastica(THREE, '#ffffff')); g.add(m); pel.push({ m, v: [r() - 0.3, 0.6 + r(), (r() - 0.5)], f: i % 2 }); }
  return {
    gruppo: g, punto: new THREE.Vector3(0, 1.6, 0.3),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.rotation.y = d.ry ?? 0; g.scale.setScalar(d.scala || 1);
      let ap = d.aperta ? 1 : 0, ultimo = -1;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'apri') { ap = easeOut(k / 0.3); ultimo = tempo(a); }
        if (a.fai === 'chiudi') ap = 1 - easeBack(k / 0.28);
      }
      fasce.forEach((p, i) => { p.rotation.z = Math.max(0, ap - i * 0.08) * 2.35 + 0.02 * sin(t * 3 + i); });
      const k = ultimo >= 0 ? lt - ultimo : -1;
      pel.forEach(({ m, v, f }) => {
        m.visible = k > 0 && k < 0.9; if (!m.visible) return;
        m.position.set(0.3 + v[0] * k * 3, 1.85 + v[1] * k * 3 - 4 * k * k, (f ? 0.75 : -0.25) + v[2] * k * 2); m.rotation.set(k * 9, k * 7, 0);
      });
    },
  };
}

// --- la Crocs (2026-11-30, rifatta lo stesso giorno: Antonio "quell'oggetto deve essere preciso, perfetto") ---
//   Modello fedele del Classic Clog, NON a blocchi: tomaia a superficie curva (loft a superellisse), apertura per il
//   piede con bordo arrotolato, 13 buchi veri sulla punta + 4 per lato (forati, con il bordino), cinturino piatto sui
//   rivetti, suola con la punta che sale e il battistrada, plantare coi nodini. Niente logo.
//   {tipo:'crocs', colore, azioni:[{al, fai:'salta'|'gira'|'suola'|'acqua'}]}
//   salta = saltello con schiacciamento; gira = un giro con rimbalzo; suola = si inclina e mostra la suola che non
//   scivola, poi torna; acqua = gocce che escono dai buchi e cadono (per ~1.8 s). Sempre viva: respira piano.
const liscio = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const tabella = (tab, u) => { for (let i = 1; i < tab.length; i++) if (u <= tab[i][0]) { const [u0, v0] = tab[i - 1], [u1, v1] = tab[i]; return v0 + (v1 - v0) * (u - u0) / (u1 - u0); } return tab[tab.length - 1][1]; };
function formaCrocs() {
  const Z0 = -2.4, L = 5.0, N = 2.05;                                   // tallone a z=-2.4, punta a z=+2.6
  const eH = (u) => (u < 0.16 ? Math.sqrt(Math.max(0, 1 - ((0.16 - u) / 0.16) ** 2)) : 1);   // tallone tondo
  const eT = (u) => (u > 0.76 ? Math.sqrt(Math.max(0, 1 - ((u - 0.76) / 0.24) ** 2)) : 1);   // punta a bulbo
  const W = (u) => 0.8 + 0.25 * liscio(0.15, 0.7, u);
  const hw = (u) => W(u) * eH(u) * eT(u);                              // mezza larghezza della tomaia
  const molla = (u) => 0.42 * liscio(0.62, 1.0, u) ** 1.6 + 0.07 * liscio(0.1, 0, u);   // punta (e tallone) che salgono
  const spess = (u) => 0.42 - 0.1 * liscio(0.3, 0.9, u);
  const ySu = (u) => molla(u) + spess(u);                              // piano della suola
  const H = (u) => tabella([[0, 1.0], [0.3, 1.04], [0.55, 1.2], [0.8, 1.16], [1, 1.08]], u) * (0.55 + 0.45 * eH(u)) * (0.42 + 0.58 * eT(u));
  const zOf = (u) => Z0 + L * u, uOf = (z) => (z - Z0) / L;
  const P = (u, th, v) => { const c = Math.cos(th), s = Math.sin(th); return v.set(hw(u) * Math.sign(c) * Math.abs(c) ** (2 / N), ySu(u) - 0.04 + H(u) * Math.abs(s) ** (2 / N), zOf(u)); };
  const quota = (x, z) => { const u = cl(uOf(z)), h = hw(u); return ySu(u) - 0.04 + H(u) * Math.max(0, 1 - (Math.abs(x) / Math.max(h, 1e-4)) ** N) ** (1 / N); };
  const AP = { a: 0.7, zc: -0.9, b: 1.3 };                             // apertura per il piede (vista dall'alto)
  return { Z0, L, N, eH, eT, W, hw, molla, spess, ySu, H, zOf, uOf, P, quota, AP };
}
function crocs(THREE, d) {
  const g = new THREE.Group(), corpo = new THREE.Group(); g.add(corpo);
  const F = formaCrocs(), col = d.colore || '#7cc242';
  const gomma = new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 });                         // Croslite: opaca, morbida
  const dentro = new THREE.MeshStandardMaterial({ color: tono(col, -0.3), roughness: 0.85, side: THREE.BackSide });
  const foro = new THREE.MeshStandardMaterial({ color: tono(col, -0.5), roughness: 0.9, side: THREE.DoubleSide });
  const ombra = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

  // tomaia: griglia (u lungo la scarpa, th attorno alla sezione), poi si tolgono apertura e buchi
  const NU = 240, NT = 120, pos = [], v = new THREE.Vector3();
  for (let i = 0; i <= NU; i++) for (let j = 0; j <= NT; j++) { F.P(i / NU, (j / NT) * PI, v); pos.push(v.x, v.y, v.z); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const id = (i, j) => i * (NT + 1) + j, tutti = [];
  for (let i = 0; i < NU; i++) for (let j = 0; j < NT; j++) tutti.push([id(i, j), id(i + 1, j), id(i, j + 1)], [id(i + 1, j), id(i + 1, j + 1), id(i, j + 1)]);
  geo.setIndex(tutti.flat()); geo.computeVertexNormals();
  const nrm = geo.attributes.normal, vc = id(Math.round(NU * 0.8), NT / 2);
  const giro = nrm.getY(vc) < 0;                                       // le normali devono guardare fuori
  // buchi: 13 sopra (4-5-4, come il Classic) e 4 per lato; centro e normale sulla superficie
  const buchi = [], ANG = (f, lato) => (lato < 0 ? PI - Math.acos(f ** (F.N / 2)) : Math.acos(f ** (F.N / 2)));
  const metti = (z, th, r) => {
    const u = F.uOf(z), c = F.P(u, th, new THREE.Vector3()), du = F.P(u + 0.002, th, new THREE.Vector3()).sub(c), dt = F.P(u, th + 0.004, new THREE.Vector3()).sub(c);
    const n = new THREE.Vector3().crossVectors(dt, du).normalize(); if (n.dot(new THREE.Vector3(c.x, c.y - F.ySu(u) - 0.3, 0)) < 0) n.negate();
    buchi.push({ c, n, r });
  };
  for (const [z, xs] of [[0.82, [-0.6, -0.2, 0.2, 0.6]], [1.28, [-0.76, -0.38, 0, 0.38, 0.76]], [1.74, [-0.58, -0.2, 0.2, 0.58]]])
    for (const x of xs) { const u = F.uOf(z); metti(z, ANG(Math.abs(x) / F.hw(u), Math.sign(x) || 1), 0.1); }
  for (const lato of [-1, 1]) for (const z of [0.5, 0.95, 1.4, 1.85]) { const th = Math.asin(0.62 ** (F.N / 2)); metti(z, lato > 0 ? th : PI - th, 0.085); }
  const p = geo.attributes.position, ce = new THREE.Vector3(), { a, zc, b } = F.AP, resto = [];
  for (const t of tutti) {
    ce.set(0, 0, 0); for (const k of t) ce.x += p.getX(k) / 3, ce.y += p.getY(k) / 3, ce.z += p.getZ(k) / 3;
    if ((ce.x / a) ** 2 + ((ce.z - zc) / b) ** 2 < 1 && ce.y > F.ySu(cl(F.uOf(ce.z))) + 0.15) continue;   // l'apertura
    if (buchi.some((h) => h.c.distanceTo(ce) < h.r)) continue;                                           // i buchi
    resto.push(giro ? [t[0], t[2], t[1]] : t);
  }
  if (giro) for (let k = 0; k < nrm.count; k++) nrm.setXYZ(k, -nrm.getX(k), -nrm.getY(k), -nrm.getZ(k));
  geo.setIndex(resto.flat());
  corpo.add(ombra(new THREE.Mesh(geo, gomma)), new THREE.Mesh(geo, dentro));

  const suY = new THREE.Vector3(0, 1, 0), suZ = new THREE.Vector3(0, 0, 1);
  const tubo = new THREE.CylinderGeometry(1, 0.9, 1, 20, 1, true), anello = new THREE.TorusGeometry(1, 0.13, 8, 28);
  for (const h of buchi) {                                             // parete del foro + bordino arrotondato
    const w = new THREE.Mesh(tubo, foro); w.scale.set(h.r, 0.2, h.r); w.quaternion.setFromUnitVectors(suY, h.n); w.position.copy(h.c).addScaledVector(h.n, -0.08); corpo.add(w);
    const r = ombra(new THREE.Mesh(anello, gomma)); r.scale.setScalar(h.r + 0.01); r.scale.z = 0.6 * (h.r + 0.01); r.quaternion.setFromUnitVectors(suZ, h.n); r.position.copy(h.c); corpo.add(r);
  }
  // bordo arrotolato attorno all'apertura
  const bordo = [];
  for (let k = 0; k < 160; k++) { const f = (k / 160) * 2 * PI, x = a * Math.cos(f), z = zc + b * Math.sin(f); bordo.push(new THREE.Vector3(x, F.quota(x, z) - 0.01, z)); }
  corpo.add(ombra(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bordo, true), 200, 0.075, 12, true), gomma)));

  // suola: sagoma un filo più larga della tomaia, estrusa e piegata con la punta che sale
  const Zs = F.Z0 - 0.07, Ls = F.L + 0.14, uS = (z) => cl((z - Zs) / Ls);
  const hwS = (u) => (F.W(u) + 0.07) * Math.max(0.12, F.eH(u)) * Math.max(0.12, F.eT(u));
  const sag = new THREE.Shape(), M = 90;
  for (let k = 0; k <= M; k++) { const u = k / M; sag[k ? 'lineTo' : 'moveTo'](hwS(u), -(Zs + Ls * u)); }
  for (let k = M; k >= 0; k--) { const u = k / M; sag.lineTo(-hwS(u), -(Zs + Ls * u)); }
  const sg = new THREE.ExtrudeGeometry(sag, { depth: 1, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 4, curveSegments: 4 });
  sg.rotateX(-PI / 2);
  const sp = sg.attributes.position;
  for (let k = 0; k < sp.count; k++) { const u = uS(sp.getZ(k)), yN = (sp.getY(k) + 0.08) / 1.16; sp.setY(k, F.molla(cl(u)) + yN * (F.spess(cl(u)) + 0.02)); }
  sg.computeVertexNormals();
  corpo.add(ombra(new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ color: tono(col, -0.06), roughness: 0.72 }))));
  // battistrada: tasselli sfalsati sotto la suola
  const tass = [];
  for (let z = Zs + 0.22; z < Zs + Ls - 0.18; z += 0.2) { const u = uS(z), r = Math.round((z - Zs) / 0.2) % 2 ? 0.1 : 0;
    for (let x = -1.2 + r; x <= 1.2; x += 0.2) if (Math.abs(x) < hwS(u) - 0.16) tass.push([x, F.molla(u) - 0.02, z]); }
  const tg = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.08, 0.06, 10), new THREE.MeshStandardMaterial({ color: tono(col, -0.18), roughness: 0.9 }), tass.length);
  const mm = new THREE.Matrix4(); tass.forEach(([x, y, z], k) => tg.setMatrixAt(k, mm.makeTranslation(x, y, z))); corpo.add(tg);
  // plantare coi nodini massaggianti (si vede dall'apertura)
  const pl = new THREE.Shape();
  for (let k = 0; k <= M; k++) { const u = k / M; pl[k ? 'lineTo' : 'moveTo'](F.hw(u) * 0.9, -F.zOf(u)); }
  for (let k = M; k >= 0; k--) { const u = k / M; pl.lineTo(-F.hw(u) * 0.9, -F.zOf(u)); }
  const pg = new THREE.ShapeGeometry(pl, 4); pg.rotateX(-PI / 2);
  const pp = pg.attributes.position; for (let k = 0; k < pp.count; k++) pp.setY(k, F.ySu(cl(F.uOf(pp.getZ(k)))) + 0.025);
  pg.computeVertexNormals();
  const planta = new THREE.Mesh(pg, new THREE.MeshStandardMaterial({ color: tono(col, -0.14), roughness: 0.8 })); planta.receiveShadow = true; corpo.add(planta);
  const nod = [];
  for (let z = -1.9; z < 0.5; z += 0.17) for (let x = -0.6; x <= 0.6; x += 0.17) { const xx = x + ((Math.round(z / 0.17) % 2) ? 0.085 : 0);
    if ((xx / (a - 0.08)) ** 2 + ((z - zc) / (b - 0.08)) ** 2 < 1 && Math.abs(xx) < F.hw(F.uOf(z)) * 0.8) nod.push([xx, F.ySu(F.uOf(z)) + 0.03, z]); }
  const ng = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshStandardMaterial({ color: tono(col, -0.1), roughness: 0.7 }), nod.length);
  nod.forEach(([x, y, z], k) => ng.setMatrixAt(k, mm.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.6, 1)))); corpo.add(ng);

  // cinturino: fascia piatta che gira dietro il tallone, sui due rivetti (perno = asse dei rivetti)
  const zr = -0.55, yr = F.ySu(F.uOf(zr)) + 0.45, perno = new THREE.Group(); perno.position.set(0, yr, zr); corpo.add(perno);
  const via = [];
  for (let k = 0; k <= 40; k++) { const be = (k / 40) * PI, c = Math.cos(be), s = Math.sin(be);
    via.push(new THREE.Vector3(1.0 * Math.sign(c) * Math.abs(c) ** 0.8, -0.28 * s, -1.98 * s ** 0.8)); }
  const fascia = new THREE.Shape(); { const w = 0.036, h = 0.17, r = 0.03;
    fascia.moveTo(-w, -h + r); fascia.lineTo(-w, h - r); fascia.quadraticCurveTo(-w, h, -w + r, h); fascia.lineTo(w - r, h); fascia.quadraticCurveTo(w, h, w, h - r);
    fascia.lineTo(w, -h + r); fascia.quadraticCurveTo(w, -h, w - r, -h); fascia.lineTo(-w + r, -h); fascia.quadraticCurveTo(-w, -h, -w, -h + r); }
  perno.add(ombra(new THREE.Mesh(new THREE.ExtrudeGeometry(fascia, { steps: 80, extrudePath: new THREE.CatmullRomCurve3(via), bevelEnabled: false }), gomma)));
  const riv = new THREE.MeshStandardMaterial({ color: tono(col, 0.08), roughness: 0.45 });
  for (const s of [-1, 1]) {
    const r = new THREE.Group(); r.position.set(s * 1.05, yr, zr); r.rotation.z = -s * PI / 2; corpo.add(r);
    r.add(ombra(new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.22, 0.07, 32), riv)));
    const an = ombra(new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 8, 32), riv)); an.rotation.x = PI / 2; an.position.y = 0.04; r.add(an);
    const bo = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 12), riv); bo.scale.y = 0.35; bo.position.y = 0.04; r.add(bo);
  }

  // l'acqua che esce dai buchi
  const gm = plastica(THREE, '#7fd0ff', { transparent: true, opacity: 0.85, roughness: 0.1 }), gocce = [], rr = rnd(11);
  for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.09 + rr() * 0.06, 10, 8), gm); m.scale.y = 1.4; m.userData.fuoriInquadratura = true; g.add(m); gocce.push({ m, b: buchi[i % buchi.length].c, f: rr() * 0.9, v: [(rr() - 0.5) * 1.6, 0.5 + rr() * 1.2, (rr() - 0.5) * 1.2] }); }
  const pozza = new THREE.Mesh(new THREE.CircleGeometry(1, 28), plastica(THREE, '#7fd0ff', { transparent: true, opacity: 0.55, roughness: 0.05 }));
  pozza.userData.fuoriInquadratura = true;   // schizzi e pozza non contano per la camera (camera.js → scatola)
  pozza.rotation.x = -PI / 2; pozza.position.y = 0.03; pozza.scale.setScalar(0.001); g.add(pozza);
  return {
    gruppo: g, punto: new THREE.Vector3(0, 1.2, 0.3),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.rotation.y = d.ry ?? 0; g.scale.setScalar(d.scala || 1);
      let dy = 0, sy = 1 + 0.015 * sin(t * 2.4), ry = 0.06 * sin(t * 0.9), rx = 0, acq = -1;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'salta' && k < 0.75) {
          if (k < 0.1) sy *= 1 - 1.2 * k;                                        // anticipazione: si schiaccia
          else if (k < 0.6) { const v = (k - 0.1) / 0.5; dy = 2.2 * sin(v * PI); sy *= 1 + 0.08 * sin(v * PI); }
          else sy *= 1 - 0.12 * sin(((k - 0.6) / 0.15) * PI);                    // atterraggio
        }
        if (a.fai === 'gira') ry += 2 * PI * easeBack(Math.min(1, k / 0.6));
        if (a.fai === 'suola') { const e = k < 1.3 ? easeOut(Math.min(1, k / 0.35)) : 1 - easeInOut(Math.min(1, (k - 1.3) / 0.35)); rx = -1.25 * e; dy += 1.4 * e; }
        if (a.fai === 'acqua') acq = k;
      }
      corpo.position.y = dy; corpo.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy)); corpo.rotation.set(rx, ry, 0);
      perno.rotation.x = -0.25 * sin(Math.min(1, Math.max(0, dy / 2.2)) * PI) + 0.05 * sin(t * 2);   // il cinturino arriva in ritardo
      gocce.forEach(({ m, b, f, v }) => {
        const k = acq - f, ciclo = acq >= 0 && acq < 1.9 ? k % 0.9 : -1;
        m.visible = ciclo > 0 && k > 0; if (!m.visible) return;
        const p = b.clone(); corpo.localToWorld(p); g.worldToLocal(p);
        m.position.set(p.x + v[0] * ciclo, p.y + v[1] * ciclo - 6 * ciclo * ciclo, p.z + v[2] * ciclo);
        if (m.position.y < 0.05) m.visible = false;
      });
      pozza.scale.setScalar(acq > 0 ? 0.001 + 2.4 * easeOut(Math.min(1, acq / 1.4)) : 0.001); pozza.scale.y = pozza.scale.x * 0.8;
    },
  };
}

// --- la rivista: copertina inventata (niente logo vero) con testata, titolo, strilli, figura, codice a barre, timbro ---
//   {tipo:'rivista', testata:'MODA', titolo, strilli:['…','…'], numero:'N° 12 · € 4,90', timbro, colore,
//    foto:'crocs'|false, azioni:[{al, fai:'timbro'|'trema'}]}
//   Tutte le scritte passano da Scritta (scritte.js): stanno sempre dentro il loro riquadro e la copertina non è mai
//   vuota (Antonio 2026-12-05). Con foto:false al posto dello zoccolo c'è la figura del modello in copertina.
function rivista(THREE, d) {
  const g = new THREE.Group(), lib = new THREE.Group(); g.add(lib);
  const conFoto = (d.foto ?? 'crocs') === 'crocs', acc = d.colore || '#e0332b';
  const cop = tela(THREE, 512, 680, (c, w, h) => {
    const s = new Scritta(c, 'rivista'), M = 34;                        // M = margine dentro la cornice
    c.fillStyle = '#fbf7ee'; c.fillRect(0, 0, w, h);
    if (!conFoto) Riempi.figura(c, { x: 20, y: 250, w: w - 40, h: h - 270 }, { colore: '#2a1d2c', sfondo: ['#f6d7c3', tono(acc, 0.35)] });
    c.fillStyle = acc; c.fillRect(0, 0, w, 150);                         // la fascia della testata
    s.scrivi(d.testata || 'TOP 50', { x: M, y: 18, w: w - 2 * M, h: 100 }, { righe: 1, max: 96, colore: '#ffffff', famiglia: FONT.serif, maiuscolo: true, spaziatura: 4 });
    s.scrivi(d.numero || 'N° 12 · DICEMBRE · € 4,90', { x: M, y: 118, w: w - 2 * M, h: 26 }, { righe: 1, max: 22, peso: 700, colore: '#ffffff' });
    const titolo = d.titolo || 'PEGGIORI INVENZIONI';
    s.scrivi(titolo, { x: M, y: 160, w: w - 2 * M, h: conFoto ? 150 : 120 }, { righe: 3, max: 62, min: 22, maiuscolo: true, colore: '#1d1420', interlinea: 1.0 });
    const strilli = d.strilli || (conFoto ? ['La classifica', 'che fa ridere'] : ['Esclusivo', 'Lo stile', 'che divide']);
    if (conFoto) {
      Riempi.righe(c, { x: M, y: 330, w: 150, h: 120 }, {});
      strilli.slice(0, 2).forEach((x, i) => s.scrivi(x, { x: w - M - 170, y: 330 + i * 44, w: 170, h: 38 }, { righe: 1, max: 30, allinea: 'right', colore: i ? acc : '#1d1420' }));
    } else {
      strilli.slice(0, 3).forEach((x, i) => {
        const y = 400 + i * 62;
        c.fillStyle = i === 0 ? acc : 'rgba(255,255,255,0.88)'; c.fillRect(M - 6, y - 4, 172, 50);
        s.scrivi(x, { x: M, y, w: 160, h: 42 }, { righe: 1, max: 32, allinea: 'left', colore: i === 0 ? '#ffffff' : '#1d1420' });
      });
    }
    Riempi.barre(c, { x: w - M - 118, y: h - M - 80, w: 118, h: 78 }, { seme: (titolo.length * 31) | 0 });
    c.fillStyle = acc; c.fillRect(0, 0, w, 20); c.fillRect(0, h - 20, w, 20); c.fillRect(0, 0, 20, h); c.fillRect(w - 20, 0, 20, h);   // cornice
  });
  const bianco = plastica(THREE, '#f4f1ea'), fr = new THREE.MeshStandardMaterial({ map: cop, roughness: 0.4 });
  const tav = new THREE.Mesh(boxTondo(THREE, 3.0, 4.0, 0.22, 0.04, 2), [bianco, bianco, bianco, bianco, fr, bianco]); tav.castShadow = true; tav.position.y = 2.0; lib.add(tav);
  const tim = tela(THREE, 512, 220, (c, w, h) => {
    c.strokeStyle = '#e0332b'; c.lineWidth = 18; c.strokeRect(14, 14, w - 28, h - 28);
    new Scritta(c, 'timbro della rivista').scrivi(d.timbro || 'BOCCIATE', { x: 44, y: 34, w: w - 88, h: h - 68 }, { righe: 2, max: 110, min: 30, maiuscolo: true, colore: '#e0332b', interlinea: 0.95 });
  });
  const stampo = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.12), new THREE.MeshBasicMaterial({ map: tim, transparent: true, depthWrite: false }));
  // in copertina c'è la Crocs vera (lo stesso modello 3D, di lato e schiacciato come una foto: niente disegno a parte)
  const foto = (d.foto ?? 'crocs') === 'crocs' ? crocs(THREE, { dove: [0.05, 0.75, 0.34], ry: PI / 2, scala: 0.46 }) : null;
  if (foto) lib.add(foto.gruppo);
  stampo.position.set(0, 1.55, 0.62); stampo.rotation.z = 0.22; stampo.visible = false; lib.add(stampo);
  return {
    gruppo: g, punto: new THREE.Vector3(0, 2.0, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.rotation.y = d.ry ?? 0; g.scale.setScalar(d.scala || 1);
      let rz = 0.03 * sin(t * 1.3), sc = 1, ts = -1;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'timbro') ts = k;
        if (a.fai === 'trema') rz += 0.12 * Math.exp(-k * 5) * sin(k * 38);
      }
      stampo.visible = ts >= 0;
      if (ts >= 0) { const s = ts < 0.14 ? 2.2 - 1.2 * (ts / 0.14) : 1 + 0.05 * Math.exp(-(ts - 0.14) * 8) * sin((ts - 0.14) * 40); stampo.scale.setScalar(s); sc = ts < 0.3 ? 1 - 0.05 * sin((ts / 0.3) * PI) : 1; }
      if (foto) { foto.aggiorna(0, t); foto.gruppo.scale.x *= 0.3; }
      lib.rotation.set(-0.08, 0.05 * sin(t * 0.7), rz); lib.scale.setScalar(sc); lib.position.y = 0.08 * sin(t * 1.8);
    },
  };
}

function tavolo(THREE, d) {
  const g = new THREE.Group(), c = d.colore || '#a8693f';
  blocco(THREE, g, d.largo || 8, 0.4, d.fondo || 4.2, c, 0, 3.4, 0, { r: 0.1 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) blocco(THREE, g, 0.35, 3.2, 0.35, tono(c, -0.25), sx * ((d.largo || 8) / 2 - 0.5), 1.6, sz * ((d.fondo || 4.2) / 2 - 0.4));
  return { gruppo: g, aggiorna() { const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.rotation.y = d.ry ?? 0; } };
}

function lampada(THREE, d) {
  const g = new THREE.Group();
  blocco(THREE, g, 1.0, 0.2, 1.0, '#2c3140', 0, 0.1, 0);
  blocco(THREE, g, 0.16, 2.4, 0.16, '#2c3140', 0, 1.3, 0, { r: 0.05 });
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.9, 20, 1, true), plastica(THREE, '#e9463c', { side: THREE.DoubleSide })); cap.position.set(0.3, 2.6, 0.3); cap.rotation.z = -0.5; g.add(cap);
  const bulbo = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), new THREE.MeshStandardMaterial({ color: '#fff6c8', emissive: '#ffd36a', emissiveIntensity: 2 })); bulbo.position.set(0.42, 2.4, 0.3); g.add(bulbo);
  const luce = new THREE.PointLight('#ffd9a0', 18, 14, 2); luce.position.set(0.6, 2.2, 0.5); g.add(luce);
  return { gruppo: g, aggiorna() { const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.rotation.y = d.ry ?? 0; } };
}

function pallina(THREE, d) {
  const g = new THREE.Group(), m = new THREE.Mesh(geoPallina(THREE, d.raggio || 0.35), matPallina(THREE, 0)); m.castShadow = true; g.add(m);
  return { gruppo: g, punto: new THREE.Vector3(), aggiorna(lt, t) { const [x, y, z] = d.dove || [0, 1, 0]; g.position.set(x, y + 0.08 * sin(t * 2.2), z); m.rotation.set(t * 0.4, t * 0.6, 0); } };
}

// --- la maglietta bianca (t-shirt) appesa alla gruccia di Cintre (legno + gancio dorato) ---
//   {tipo:'maglietta', gruccia:true, colore, azioni:[{al, fai:'gira'|'sventola'|'sotto', verso:'marinaio'}]}
//   gira = un giro su sé stessa con rimbalzo; sventola = ondeggia come al vento; sotto = vola sul petto di `verso`
//   e ci sparisce dentro (la maglietta che si mette SOTTO la divisa). Sempre viva: galleggia e dondola piano.
export function sagomaMaglietta(THREE) {
  const s = new THREE.Shape();
  s.moveTo(-0.42, 1.24);
  s.bezierCurveTo(-0.3, 1.02, 0.3, 1.02, 0.42, 1.24);              // scollo tondo
  s.bezierCurveTo(0.62, 1.22, 0.86, 1.18, 1.02, 1.1);              // spalla che scende
  s.bezierCurveTo(1.28, 0.98, 1.52, 0.8, 1.7, 0.56);               // manica che si apre
  s.bezierCurveTo(1.6, 0.42, 1.46, 0.32, 1.32, 0.26);              // orlo della manica
  s.bezierCurveTo(1.18, 0.36, 1.04, 0.46, 0.93, 0.5);              // sotto il braccio
  s.bezierCurveTo(0.9, 0.0, 0.9, -0.7, 0.97, -1.22);               // fianco che stringe appena
  s.bezierCurveTo(0.4, -1.3, -0.4, -1.3, -0.97, -1.22);            // orlo morbido
  s.bezierCurveTo(-0.9, -0.7, -0.9, 0.0, -0.93, 0.5);
  s.bezierCurveTo(-1.04, 0.46, -1.18, 0.36, -1.32, 0.26);
  s.bezierCurveTo(-1.46, 0.32, -1.6, 0.42, -1.7, 0.56);
  s.bezierCurveTo(-1.52, 0.8, -1.28, 0.98, -1.02, 1.1);
  s.bezierCurveTo(-0.86, 1.18, -0.62, 1.22, -0.42, 1.24);
  return s;
}
function maglietta(THREE, d, mondo) {
  const g = new THREE.Group(), perno = new THREE.Group(); g.add(perno);
  const col = d.colore || '#f7f5ef', spess = 0.26;
  const geo = new THREE.ExtrudeGeometry(sagomaMaglietta(THREE), { depth: spess, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.08, bevelSegments: 4, curveSegments: 28 });
  geo.translate(0, 0, -spess / 2);
  const corpo = new THREE.Mesh(geo, plastica(THREE, col, { roughness: 0.93 })); corpo.castShadow = true; corpo.receiveShadow = true; perno.add(corpo);
  const fronte = spess / 2 + 0.1, cuc = plastica(THREE, tono(col, -0.1), { roughness: 0.95 });
  const linea = (pts, r = 0.035) => {                               // costina e cuciture: tubicini appena più scuri
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, fronte))), 32, r, 8, false), cuc);
    perno.add(m); return m;
  };
  linea([[-0.42, 1.2], [-0.2, 1.07], [0, 1.04], [0.2, 1.07], [0.42, 1.2]], 0.06);           // costina del collo
  linea([[-0.34, 1.12], [-0.16, 1.0], [0, 0.97], [0.16, 1.0], [0.34, 1.12]], 0.022);
  for (const s of [-1, 1]) linea([[s * 1.6, 0.47], [s * 1.45, 0.38], [s * 1.3, 0.33]], 0.025); // orlo delle maniche
  linea([[-0.92, -1.1], [-0.4, -1.17], [0.4, -1.17], [0.92, -1.1]], 0.022);                  // cucitura dell'orlo
  for (const s of [-1, 1]) linea([[s * 0.98, 1.08], [s * 0.94, 0.8], [s * 0.93, 0.52]], 0.018); // giro manica
  if (d.gruccia !== false) {                                         // la gruccia di Cintre: legno e gancio d'oro
    const legno = plastica(THREE, '#b9824a', { roughness: 0.45 }), oro = plastica(THREE, '#e0b64a', { metalness: 0.7, roughness: 0.25 });
    const arco = new THREE.CatmullRomCurve3([[-1.28, 0.98, 0], [-0.7, 1.24, 0], [0, 1.36, 0], [0.7, 1.24, 0], [1.28, 0.98, 0]].map((p) => new THREE.Vector3(...p)));
    const a = new THREE.Mesh(new THREE.TubeGeometry(arco, 40, 0.1, 12, false), legno); a.castShadow = true; perno.add(a);
    for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), legno); c.position.set(s * 1.28, 0.98, 0); perno.add(c); }
    const gancio = new THREE.CatmullRomCurve3([[0, 1.36, 0], [0, 1.72, 0], [0.05, 1.98, 0], [0.24, 2.1, 0], [0.4, 2.0, 0], [0.4, 1.84, 0]].map((p) => new THREE.Vector3(...p)));
    const h = new THREE.Mesh(new THREE.TubeGeometry(gancio, 32, 0.045, 8, false), oro); h.castShadow = true; perno.add(h);
    perno.position.y = -0.5;                                         // il perno è sul gancio: dondola da lì
  }
  const tmp = new THREE.Vector3(), da = new THREE.Vector3();
  return {
    gruppo: g, punto: new THREE.Vector3(0, 0.2, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 3, 0]; g.position.set(x, y, z); g.scale.setScalar(d.scala || 1);
      let ry = (d.ry ?? 0) + 0.22 * sin(t * 0.8), rz = 0.06 * sin(t * 1.3), dy = 0.12 * sin(t * 1.7), sc = 1;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'gira') ry += 2 * PI * easeBack(k / 0.75);
        if (a.fai === 'sventola' && k < 1.6) rz += 0.3 * Math.exp(-k * 2) * sin(k * 14);
        if (a.fai === 'sotto' && a.verso) {
          const av = mondo.avatar(a.verso), e = easeInOut(k / 0.55);
          av.root.updateMatrixWorld(true); av.testaMondo(tmp); tmp.y -= 1.5; tmp.z += 0.4;
          da.set(x, y, z); g.position.lerpVectors(da, tmp, e); g.position.y += 1.5 * sin(e * PI);
          sc = 1 - e; ry += 3 * e;
        }
      }
      perno.rotation.set(0, 0, rz); g.rotation.y = ry; g.position.y += dy * sc;
      g.scale.multiplyScalar(Math.max(0.001, sc));
    },
  };
}

// --- i cartelli del quiz: tre podi A / B / C con il cartello che si gira e mostra la risposta ---
//   {tipo:'cartelli', opzioni:['Divisa da marinaio', ...], aperti:false, passo, pedana (altezza del gradino),
//    azioni:[{al, fai:'mostra'|'trema'|'giusta', indice}]}
//   mostra = il cartello fa una capriola e da "?" diventa la risposta; giusta = quello giusto sale e si accende di
//   verde, gli altri si spengono e si piegano; trema = scossa (sul conto alla rovescia).
const COL_QUIZ = ['#e9463c', '#2f6fd1', '#f2b632'];
function texCartello(THREE, lettera, testo, col, { giusta = false } = {}) {
  return tela(THREE, 512, 388, (c, w, h) => {
    c.fillStyle = giusta ? '#e9fbe9' : '#fffaf2'; c.fillRect(0, 0, w, h);
    c.strokeStyle = giusta ? '#2fb45a' : col; c.lineWidth = 22; c.strokeRect(11, 11, w - 22, h - 22);
    const r = testo ? 62 : 120, cx = testo ? 96 : w / 2, cy = testo ? 92 : h / 2 - 6;
    c.fillStyle = giusta ? '#2fb45a' : col; c.beginPath(); c.arc(cx, cy, r, 0, 2 * PI); c.fill();
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `900 ${r * 1.25}px system-ui, "DejaVu Sans", sans-serif`; c.fillText(giusta ? '✓' : lettera, cx, cy + r * 0.06);
    if (!testo) { c.fillStyle = col; c.font = '900 120px system-ui, "DejaVu Sans", sans-serif'; c.fillText('?', w - 92, h - 84); return; }
    new Scritta(c, 'cartello del quiz').scrivi(testo, { x: 36, y: 168, w: w - 72, h: h - 200 }, { righe: 3, max: 72, min: 26, maiuscolo: true, colore: '#1d1420', interlinea: 1.02 });
  });
}
function cartelli(THREE, d) {
  const g = new THREE.Group(), sp = d.passo || 4.2, op = d.opzioni || ['', '', ''];
  if (d.pedana) blocco(THREE, g, (op.length - 1) * sp + 4.4, d.pedana, 3.0, '#24103a', 0, -d.pedana / 2, 0, { r: 0.12 });   // gradino sotto i podi
  const podi = op.map((testo, i) => {
    const p = new THREE.Group(); p.position.x = (i - (op.length - 1) / 2) * sp; g.add(p);
    const col = COL_QUIZ[i % 3], lett = 'ABC'[i];
    blocco(THREE, p, 3.0, 2.4, 2.0, '#2b2236', 0, 1.2, 0, { r: 0.18 });
    blocco(THREE, p, 2.6, 1.7, 0.1, col, 0, 1.25, 1.02, { r: 0.04, ex: { emissive: col, emissiveIntensity: 0.25 } });
    const lampadine = [];
    for (let j = 0; j < 7; j++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffd36a', emissiveIntensity: 1 }));
      m.position.set(-1.2 + j * 0.4, 2.5, 1.0); p.add(m); lampadine.push(m);
    }
    const asta = blocco(THREE, p, 0.22, 1.6, 0.22, '#c9c3cf', 0, 3.1, 0, { r: 0.06, ex: { metalness: 0.5, roughness: 0.3 } });
    const cart = new THREE.Group(); cart.position.y = 4.9; p.add(cart);
    const fronte = new THREE.MeshStandardMaterial({ map: texCartello(THREE, lett, '', col), roughness: 0.5 });
    const lato = plastica(THREE, tono(col, -0.15));
    const tav = new THREE.Mesh(boxTondo(THREE, 3.4, 2.6, 0.26, 0.08, 2), [lato, lato, lato, lato, fronte, lato]); tav.castShadow = true; cart.add(tav);
    const tex = { domanda: fronte.map, risposta: texCartello(THREE, lett, testo, col), giusta: texCartello(THREE, lett, testo, col, { giusta: true }) };
    return { p, cart, fronte, lato, lampadine, tex, col, asta };
  });
  const grigio = new THREE.Color('#77707e');
  return {
    gruppo: g, punto: new THREE.Vector3(0, 4.9, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.rotation.y = d.ry ?? 0; g.scale.setScalar(d.scala || 1);
      const az = (d.azioni || []).filter((a) => lt >= tempo(a));
      const giusta = az.find((a) => a.fai === 'giusta');
      podi.forEach((P, i) => {
        const mia = (f) => az.filter((a) => a.fai === f && (a.indice ?? 0) === i);
        const m = mia('mostra').pop();
        let rx = 0, stato = d.aperti ? 'risposta' : 'domanda', sc = 1;
        if (m) {
          const k = (lt - tempo(m)) / 0.5, e = easeOut(k);
          rx = -2 * PI * e; sc = 1 + 0.18 * sin(cl(k) * PI);
          stato = e > 0.25 ? 'risposta' : 'domanda';
        }
        let rz = 0.03 * sin(t * 1.6 + i * 2), dy = 0.08 * sin(t * 2 + i), luce = 0;
        for (const tr of mia('trema')) { const k = lt - tempo(tr); rz += 0.14 * Math.exp(-k * 6) * sin(k * 40); sc *= 1 + 0.12 * Math.exp(-k * 8); }
        P.fronte.color.set('#ffffff'); P.lato.color.set(tono(P.col, -0.15));
        let ry = 0, dyp = 0;
        if (giusta) {
          const k = lt - tempo(giusta);
          if ((giusta.indice ?? 0) === i) {
            stato = 'giusta'; dy += 0.9 * easeBack(k / 0.45); sc *= 1 + 0.18 * easeBack(k / 0.45); ry = 0.12 * sin(t * 3);
            luce = 0.6 + 0.4 * sin(t * 9);
          } else {
            const e = easeOut(k / 0.5); rz += (i < giusta.indice ? 0.32 : -0.32) * e; dyp = -0.9 * e;
            P.fronte.color.lerp(grigio, 0.65 * e); P.lato.color.lerp(grigio, 0.6 * e);
          }
        }
        if (P.fronte.map !== P.tex[stato]) { P.fronte.map = P.tex[stato]; P.fronte.needsUpdate = true; }
        P.cart.rotation.set(rx, ry, rz); P.cart.position.y = 4.9 + dy; P.cart.scale.setScalar(sc);
        P.p.position.y = dyp;
        P.lampadine.forEach((b, j) => {
          const on = giusta ? ((giusta.indice ?? 0) === i ? 1 : 0.05) : (sin(t * 7 - j * 0.9 - i * 1.3) > 0 ? 1 : 0.25);
          b.material.emissiveIntensity = 1.6 * on; b.material.emissive.set(giusta && (giusta.indice ?? 0) === i ? '#4dff7c' : '#ffd36a');
        });
        P.fronte.emissive = P.fronte.emissive || new THREE.Color(); P.fronte.emissive.set('#3dff6e'); P.fronte.emissiveIntensity = 0.35 * luce;
      });
    },
  };
}

// --- il ciak del film: lavagnetta nera con l'asta a strisce che si chiude (batti) ---
//   {tipo:'ciak', azioni:[{al, fai:'batti'}], testo:'SCENA 1'}
function ciak(THREE, d) {
  const g = new THREE.Group();
  const strisce = tela(THREE, 512, 96, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#16141a'; for (let x = -h; x < w + h; x += 128) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + h, 0); c.lineTo(x + h + 64, 0); c.lineTo(x + 64, h); c.fill(); } });
  const lav = tela(THREE, 512, 360, (c, w, h) => {
    c.fillStyle = '#1d1b22'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f4f1ea'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(20, h * 0.42); c.lineTo(w - 20, h * 0.42); c.moveTo(20, h * 0.72); c.lineTo(w - 20, h * 0.72); c.moveTo(w / 2, h * 0.42); c.lineTo(w / 2, h * 0.72); c.stroke();
    c.fillStyle = '#f4f1ea'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 92px system-ui, "DejaVu Sans", sans-serif';
    new Scritta(c, 'ciak').scrivi(d.testo || 'CNTR', { x: 30, y: h * 0.06, w: w - 60, h: h * 0.32 }, { righe: 1, max: 92, colore: '#f4f1ea' }); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#f4f1ea'; c.font = '800 54px system-ui, "DejaVu Sans", sans-serif';
    c.fillText('SCENA', w * 0.25, h * 0.57); c.fillText('CIAK', w * 0.75, h * 0.57); c.fillText('1', w * 0.25, h * 0.86); c.fillText('1', w * 0.75, h * 0.86);
  });
  const nero = plastica(THREE, '#1d1b22'), fr = new THREE.MeshStandardMaterial({ map: lav, roughness: 0.55 });
  const tav = new THREE.Mesh(boxTondo(THREE, 2.6, 1.85, 0.16, 0.05, 2), [nero, nero, nero, nero, fr, nero]); tav.castShadow = true; tav.position.y = 0.92; g.add(tav);
  const sm = new THREE.MeshStandardMaterial({ map: strisce, roughness: 0.5 });
  const base = new THREE.Mesh(boxTondo(THREE, 2.6, 0.38, 0.18, 0.04, 2), [nero, nero, nero, nero, sm, nero]); base.position.y = 2.04; g.add(base);
  const cerniera = new THREE.Group(); cerniera.position.set(-1.3, 2.25, 0); g.add(cerniera);
  const asta = new THREE.Mesh(boxTondo(THREE, 2.6, 0.38, 0.18, 0.04, 2), [nero, nero, nero, nero, sm, nero]); asta.position.set(1.3, 0.2, 0); asta.castShadow = true; cerniera.add(asta);
  return {
    gruppo: g, punto: new THREE.Vector3(0, 1.3, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.rotation.y = d.ry ?? 0; g.scale.setScalar(d.scala || 1);
      let ang = 0.55 + 0.04 * sin(t * 2.2);
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0 || a.fai !== 'batti') continue;
        ang = k < 0.12 ? 0.55 * (1 - (k / 0.12) ** 2) : 0.12 * Math.exp(-(k - 0.12) * 9) * Math.abs(sin((k - 0.12) * 30));
      }
      cerniera.rotation.z = ang; g.rotation.z = 0.05 * sin(t * 1.1);
    },
  };
}

const COSTRUISCI = { cane, palline, microscopio, ganci, scarpaVelcro, tavolo, lampada, pallina, maglietta, cartelli, ciak, crocs, rivista, ...COSTRUISCI_MONTAGNA, ...COSTRUISCI_SCARPE, ...COSTRUISCI_VOLO, ...COSTRUISCI_CORSA, ...COSTRUISCI_RIVOLUZIONE, ...COSTRUISCI_CARTA, ...COSTRUISCI_NERO, ...COSTRUISCI_CLARKS, ...COSTRUISCI_DEPOSITO, ...COSTRUISCI_NYLON, ...COSTRUISCI_BASKET, ...COSTRUISCI_JEANS, ...COSTRUISCI_CHUCK, ...COSTRUISCI_TUTA, ...COSTRUISCI_PUZZA, ...COSTRUISCI_LAVAGNA, ...COSTRUISCI_UMIDO, ...COSTRUISCI_GALA, ...COSTRUISCI_SERIE };

// def.dove a 2 numeri = [x, z] a terra; a 3 = [x, y, z]
export function creaOggetto(THREE, def, mondo) {
  const d = { ...def };
  if (Array.isArray(d.dove) && d.dove.length === 2 && d.tipo !== 'cane') d.dove = [d.dove[0], 0, d.dove[1]];
  const o = (COSTRUISCI[d.tipo] || pallina)(THREE, d, mondo);
  o.gruppo.name = 'oggetto:' + (d.id || d.tipo);
  const agg = o.aggiorna.bind(o);
  o.aggiorna = (lt, t) => {                                   // entrata comune a tutti gli oggetti
    agg(lt, t);
    const e = entrata(lt, d.entra);
    o.gruppo.visible = e.vis;
    if (e.vis && d.entra) { o.gruppo.position.y += e.dy; o.gruppo.position.x += e.dx; o.gruppo.scale.multiplyScalar(e.s); if (e.sy) o.gruppo.scale.y *= e.sy; }
  };
  o.mondoPunto = (v) => { o.gruppo.updateMatrixWorld(true); return o.gruppo.localToWorld(v.copy(o.punto || new THREE.Vector3(0, 1, 0))); };
  return o;
}
