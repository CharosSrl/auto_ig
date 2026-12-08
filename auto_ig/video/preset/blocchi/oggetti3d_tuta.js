// PRESET blocchi — la tuta gialla di Bruce Lee (2026-12-08): modellata DETTAGLIATA, non a cubetti (Antonio
// 2026-11-30: "se si parla di un oggetto, quell'oggetto deve essere preciso, perfetto").
// La storia: Bruce Lee gira i combattimenti di "Game of Death" con una tuta intera gialla con la riga nera sui
// fianchi; muore a metà delle riprese e il film lo finiscono due controfigure. Tanto tempo dopo Tarantino veste
// Uma Thurman con la stessa tuta in "Kill Bill" (Wikipedia "Game of Death").
//   tutaGialla  la tuta intera (jumpsuit) appesa alla gruccia di Cintre: busto con la zip davanti e il tiretto, collo
//               a fascetta, maniche lunghe e gambe dritte un filo svasate, una riga nera larga lungo i fianchi, le
//               braccia e le gambe, polsini e caviglie neri, tessuto elasticizzato con un filo di lucido e le pieghe.
//               Niente logo. fai: gira | sventola | salta | brilla (un riflesso di luce passa sul tessuto)
//               opzioni: colore (default giallo '#f5c518'), riga (default nero)
import { plastica, tono, tela } from './geometria.js';
import { easeBack } from './pose.js';
import { gruccia } from './oggetti3d_carta.js';

const cl = (x) => Math.min(1, Math.max(0, x));
const sin = Math.sin, cos = Math.cos, PI = Math.PI;
const tempo = (x, d = 0) => (x && typeof x.al === 'number' ? x.al : d);
const sstep = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const ombre = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

function superficie(THREE, NU, NV, f, { chiusaV = false } = {}) {
  const pos = [], uv = [], idx = [], v3 = new THREE.Vector3(), nv = chiusaV ? NV : NV + 1;
  for (let i = 0; i <= NU; i++) for (let j = 0; j < nv; j++) { f(i / NU, j / NV, v3); pos.push(v3.x, v3.y, v3.z); uv.push(i / NU, j / NV); }
  const id = (i, j) => i * nv + (chiusaV ? j % NV : j);
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) idx.push(id(i, j), id(i + 1, j), id(i, j + 1), id(i + 1, j), id(i + 1, j + 1), id(i, j + 1));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}

// tessuto: colore pieno con trama fine e le righe nere dove servono. `righe` = posizioni in v (0..1) attorno al tubo.
function texTessuto(THREE, col, riga, righe, larg, { zip = null, seme = 1 } = {}) {
  return tela(THREE, 512, 256, (c, w, h) => {
    c.fillStyle = col; c.fillRect(0, 0, w, h);
    let s = seme; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 2600; i++) { c.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.07)'; c.fillRect(r() * w, r() * h, 2, 1); }
    for (let i = 0; i < 16; i++) {                                          // pieghe morbide lungo il tubo
      const x = r() * w, gr = c.createLinearGradient(x - 20, 0, x + 20, 0);
      gr.addColorStop(0, 'rgba(120,70,0,0)'); gr.addColorStop(0.5, 'rgba(120,70,0,0.05)'); gr.addColorStop(1, 'rgba(120,70,0,0)');
      c.fillStyle = gr; c.fillRect(x - 20, 0, 40, h);
    }
    c.fillStyle = riga;
    for (const v of righe) { const y = v * h, m = larg * h; c.fillRect(0, y - m / 2, w, m); if (v === 0) c.fillRect(0, h - m / 2, w, m); }
    if (zip !== null) {                                                    // la zip: nastro scuro con i dentini
      const y = zip * h; c.fillStyle = tono(col, -0.4); c.fillRect(0, y - 5, w, 10);
      c.fillStyle = '#c9ccd1'; for (let x = 0; x < w; x += 6) c.fillRect(x, y - 3, 3, 6);
    }
  });
}

function tutaGialla(THREE, d) {
  const g = new THREE.Group(), perno = new THREE.Group(), corpo = new THREE.Group(); g.add(perno); perno.add(corpo);
  const col = d.colore || '#ffdb2a', riga = d.riga || '#141414';
  const stoffa = (map) => new THREE.MeshPhysicalMaterial({ color: '#ffffff', map, roughness: 0.62, sheen: 0.3, sheenColor: new THREE.Color(tono(col, 0.3)), side: THREE.DoubleSide, emissive: '#000000', emissiveIntensity: 0 });
  // busto: u = giro (0 = fianco destro, 0.25 = davanti con la zip, 0.5 = fianco sinistro), v = altezza
  const matBusto = stoffa(texTessuto(THREE, col, riga, [], 0, { zip: null, seme: 3 }));
  const texB = tela(THREE, 512, 256, (c, w, h) => {
    c.drawImage(matBusto.map.image, 0, 0);
    c.fillStyle = riga; for (const u of [0, 0.5, 1]) c.fillRect(u * w - 18, 0, 36, h);                 // riga nera sui fianchi
    c.fillStyle = tono(col, -0.4); c.fillRect(0.25 * w - 4, h * 0.0, 8, h);                             // nastro della zip
    c.fillStyle = '#c9ccd1'; for (let y = 0; y < h; y += 5) c.fillRect(0.25 * w - 2, y, 4, 2.5);
  });
  matBusto.map = texB;
  const Y0 = -0.95, A0 = 0.95, B0 = 0.5;
  const spalla = (x) => 1.12 - 0.3 * Math.abs(x) ** 1.6;
  const punto = (th, v, o) => {
    const x0 = A0 * cos(th), ytop = spalla(x0), y = Y0 + v * (ytop - Y0);
    const chiudi = sstep(0.76, 1, v), vita = 1 - 0.07 * Math.exp(-(((v - 0.38) / 0.16) ** 2)) + 0.03 * (1 - v) - 0.16 * (1 - sstep(0, 0.32, v));   // in fondo il busto si stringe e sparisce dentro le gambe
    const a = A0 * vita * (1 - 0.05 * chiudi), b = B0 * vita * (1 - 0.85 * chiudi);
    const pieghe = 1 + 0.012 * sin(v * 27 + th * 3) + 0.008 * sin(th * 9 + v * 13);
    o.set(a * cos(th) * pieghe, y, b * sin(th) * pieghe);
  };
  // th: u*2π, ma la texture mette la zip a u 0.25 = th π/2 (davanti, +z)
  corpo.add(ombre(new THREE.Mesh(superficie(THREE, 96, 40, (u, v, o) => punto(u * 2 * PI, v, o), {}), matBusto)));
  // collo a fascetta nero, il tiretto della zip in alto
  const fascetta = superficie(THREE, 48, 4, (u, v, o) => { const a = u * 2 * PI, r = 0.36 + 0.02 * v; o.set(r * cos(a), 1.08 + 0.18 * v, r * 0.85 * sin(a)); });
  corpo.add(ombre(new THREE.Mesh(fascetta, plastica(THREE, riga, { roughness: 0.6, side: THREE.DoubleSide }))));
  const pz = new THREE.Vector3(); punto(PI / 2, 0.9, pz);
  const tiretto = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.22, 0.04), new THREE.MeshPhysicalMaterial({ color: '#d7d9dd', metalness: 0.9, roughness: 0.2 }));
  tiretto.position.set(0, pz.y - 0.05, pz.z + 0.04); corpo.add(tiretto);
  // tubi per maniche e gambe: la riga nera sta sul lato esterno (v = 0 della texture punta verso fuori)
  const matTubo = stoffa(texTessuto(THREE, col, riga, [0], 0.16, { seme: 7 }));
  const nero = plastica(THREE, riga, { roughness: 0.6, side: THREE.DoubleSide });
  const tubo = (S, C, r0, r1, lato, { svasa = 0, onde = 1 } = {}) => {
    const ax = C.clone().sub(S), L = ax.length(); ax.normalize();
    let b1 = new THREE.Vector3(0, 0, 1).cross(ax).normalize(); if (b1.x * lato < 0) b1.negate();
    const b2 = ax.clone().cross(b1).normalize();
    const geo = superficie(THREE, 70, 28, (u, v, o) => {
      const a = 2 * PI * v, rb = r0 + (r1 - r0) * u + svasa * sstep(0.7, 1, u);
      const pieghe = 1 + onde * (0.03 * sin(u * 24 + 1.3 * cos(a)) * sstep(0.45, 0.95, u) + 0.015 * sin(u * 8 + a * 2));
      o.copy(S).addScaledVector(ax, u * L).addScaledVector(b1, rb * pieghe * cos(a)).addScaledVector(b2, rb * pieghe * sin(a));
    }, { chiusaV: true });
    corpo.add(ombre(new THREE.Mesh(geo, matTubo)));
    const fine = r1 + svasa, pol = ombre(new THREE.Mesh(new THREE.CylinderGeometry(fine * 1.02, fine * 1.02, 0.2, 28, 1, true), nero));
    pol.position.copy(C).addScaledVector(ax, -0.1); pol.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), ax); corpo.add(pol);
    const buco = new THREE.Mesh(new THREE.CircleGeometry(fine * 0.96, 24), plastica(THREE, '#1a1408')); buco.position.copy(C).addScaledVector(ax, 0.004); buco.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), ax); corpo.add(buco);
  };
  for (const lato of [-1, 1]) {
    tubo(new THREE.Vector3(lato * 0.88, 0.82, 0), new THREE.Vector3(lato * 1.3, -1.45, 0.06), 0.34, 0.26, lato);          // manica
    tubo(new THREE.Vector3(lato * 0.42, 0.05, 0), new THREE.Vector3(lato * 0.54, -4.1, 0.02), 0.44, 0.34, lato, { svasa: 0.05 });   // gamba
  }
  // cavallo: un ponte di stoffa tra le gambe, così non si vede il buco sotto il busto
  const cav = superficie(THREE, 24, 12, (u, v, o) => { const x = (u - 0.5) * 1.5, a = PI * v; o.set(x, -0.62 - 0.22 * sin(a) * (1 - (2 * u - 1) ** 2), 0.42 * cos(a)); });
  corpo.add(ombre(new THREE.Mesh(cav, matBusto)));
  const gr = new THREE.Group(); gr.position.y = 1.18; perno.add(gr); gruccia(THREE, gr);
  const mats = [matBusto, matTubo];

  return {
    gruppo: g, punto: new THREE.Vector3(0, -1.2, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 4.5, 0]; g.position.set(x, y, z); g.scale.setScalar(d.scala || 1);
      let ry = (d.ry ?? 0) + 0.14 * sin(t * 0.8), rz = 0.035 * sin(t * 1.3), dy = 0.08 * sin(t * 1.7), luce = 0;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'gira') ry += 2 * PI * easeBack(cl(k / 0.75));
        if (a.fai === 'sventola' && k < 1.6) rz += 0.3 * Math.exp(-k * 2) * sin(k * 14);
        if (a.fai === 'salta' && k < 0.7) dy += 0.7 * sin(PI * cl(k / 0.55));
        if (a.fai === 'brilla' && k < 1.2) luce += 0.35 * sin(PI * cl(k / 1.0));
      }
      for (const m of mats) { m.emissive.set(luce > 0 ? '#ffe9a0' : '#000000'); m.emissiveIntensity = luce * 0.6; }
      perno.rotation.set(0, 0, rz); g.rotation.y = ry; g.position.y += dy;
    },
  };
}

export const COSTRUISCI_TUTA = { tutaGialla };
