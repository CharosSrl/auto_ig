// PRESET — I genitori (mamma e papà): personaggi secondari riutilizzabili per le storie in 3D.
// Derivano dalla modella Cintre (stesso stile toon, stesse pose e umori) con aspetto da adulti:
// capelli corti/raccolti e brizzolati, occhiali, baffi per il papà, corporatura più robusta, abiti sobri.
//
//   const mamma = creaGenitore(THREE, { ruolo: 'mamma' });   const papa = creaGenitore(THREE, { ruolo: 'papa' });
//   scene.add(mamma.root);
//   ogni fotogramma:  mamma.gesti.rimprovera(t);  mamma.tick(t);
//   gesti: bracciaConserte, rimprovera (dito che fa no), copriOcchi, applaude, pollice, maniAlViso (stupore)
//   + tutte le pose e gli umori della modella (mamma.pose.fermo(t), mamma.setMood('felice'), ...)
// Piedi a y = 0, guarda verso +z.

import { creaModella } from './modella.js';

export const GENITORI = {
  mamma: {
    aspetto: { pelle: '#e9b590', capelli: '#6b4a3a', occhi: '#5a3a26', labbra: '#a8505e' },
    outfit: { tipo: 'pantaloni', top: '#7f9472', bottom: '#3a3f55', scarpe: '#3b2219',
      capi: { sopra: 'maglione', sotto: 'pantaloni', scarpe: 'mocassini' } },
    scala: 0.95, larghezza: 1.06,
  },
  papa: {
    aspetto: { pelle: '#e2a986', capelli: '#8d8a86', occhi: '#4a3626', labbra: '#b27c6c' },
    outfit: { tipo: 'pantaloni', top: '#9fbcd8', bottom: '#4a4a52', scarpe: '#2b1a12',
      capi: { sopra: 'camicia', sotto: 'pantaloni', scarpe: 'mocassini' } },
    scala: 1.03, larghezza: 1.16,
  },
};

export function creaGenitore(THREE, { ruolo = 'mamma', aspetto = {}, outfit = {} } = {}) {
  const base = GENITORI[ruolo] || GENITORI.mamma;
  const o = creaModella(THREE, { aspetto: { ...base.aspetto, ...aspetto }, outfit: { ...base.outfit, ...outfit } });
  const { head, body } = o;
  const P = o.parti;
  const mc = P.materialeCapelli;
  const grad = (() => {
    const d = new Uint8Array([90, 170, 255]);
    const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat);
    t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
  })();
  const toon = (c) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad });
  const add = (parent, geo, mat, x = 0, y = 0, z = 0, contorno = 0) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; parent.add(m);
    if (contorno) { const s = new THREE.Mesh(geo, P.contorno); s.scale.setScalar(1 + contorno); m.add(s); }
    o.mesh.push(m); return m;
  };

  // corporatura: più larga e un po' più bassa/alta; la testa resta proporzionata
  o.root.scale.setScalar(base.scala);
  body.scale.x = base.larghezza; body.scale.z = 1 + (base.larghezza - 1) * 0.8;
  head.scale.x = 1 / base.larghezza; head.scale.z = 1 / body.scale.z;

  // capelli: tiene la calotta della modella, toglie ciocche lunghe e frangia
  P.capelli.children.forEach((c, k) => { c.visible = k === 0; });
  const calotta = P.capelli.children[0];
  // niente ciglia lunghe (restano gli occhi), sopracciglia più folte
  P.ciuffiCiglia.forEach((c) => (c.visible = false));
  P.sopracciglia.forEach((b) => { b.scale.x = 1.15; b.position.z += 0.004; });

  // ciocca (guscio) intorno alla testa con un'apertura davanti per il viso
  const guscio = (r, t0, t1, apertura) => new THREE.SphereGeometry(r, 32, 16,
    Math.PI / 2 + apertura / 2, Math.PI * 2 - apertura, t0, t1 - t0);
  if (ruolo === 'papa') {
    calotta.scale.set(0.95, 0.9, 0.98); calotta.rotation.x = -0.45;
    const lati = add(P.capelli, guscio(0.25, Math.PI * 0.3, Math.PI * 0.55, Math.PI * 0.95), mc, 0, 0.19, -0.02, 0.03);
    lati.scale.set(0.97, 1.05, 1.02);
    // baffi
    const baffi = new THREE.Group(); baffi.position.set(0, 0.1, 0.226); head.add(baffi);
    for (const s of [-1, 1]) {
      const b = add(baffi, new THREE.CapsuleGeometry(0.02, 0.05, 4, 10), toon('#6d6862'), s * 0.035, 0, 0);
      b.rotation.z = s * 1.25; b.scale.set(1, 1, 0.6);
    }
    P.labbra.color.set(base.aspetto.labbra);
  } else {
    // caschetto all'altezza del mento + chignon
    const bob = add(P.capelli, guscio(0.27, Math.PI * 0.18, Math.PI * 0.6, Math.PI * 0.75), mc, 0, 0.2, -0.015, 0.03);
    bob.scale.set(1.0, 1.1, 1.05);
    add(P.capelli, new THREE.SphereGeometry(0.1, 18, 14), mc, 0, 0.42, -0.2, 0.04);
  }
  // occhiali (montatura scura, lenti appena visibili)
  const occhiali = new THREE.Group(); occhiali.position.set(0, 0.185, 0.235); head.add(occhiali);
  const montatura = toon(ruolo === 'papa' ? '#2b2b2b' : '#7a2a3a');
  const lente = new THREE.MeshBasicMaterial({ color: '#dfefff', transparent: true, opacity: 0.18, depthWrite: false });
  for (const s of [-1, 1]) {
    const r = add(occhiali, new THREE.TorusGeometry(0.058, 0.007, 8, 28), montatura, s * 0.087, 0, 0);
    r.scale.set(1.05, 0.85, 1);
    const l = new THREE.Mesh(new THREE.CircleGeometry(0.056, 24), lente); l.position.set(s * 0.087, 0, -0.002); l.scale.set(1.05, 0.85, 1); occhiali.add(l);
    const asta = add(occhiali, new THREE.BoxGeometry(0.006, 0.006, 0.2), montatura, s * 0.15, 0.005, -0.1);
    asta.rotation.y = s * 0.12;
  }
  add(occhiali, new THREE.TorusGeometry(0.02, 0.006, 6, 12, Math.PI), montatura, 0, 0.004, 0);

  // --- gesti (si appoggiano a pose.fermo, poi ridefiniscono braccia e testa) -------------------
  const { bL, bR } = o.articolazioni;
  const S = Math.sin;
  const gesti = {
    bracciaConserte(t) {
      o.pose.fermo(t);
      bL.spalla.rotation.set(-0.45, 0, 0.12); bR.spalla.rotation.set(-0.45, 0, -0.12);
      bL.gomito.rotation.set(-1.75, 0, 1.0); bR.gomito.rotation.set(-1.75, 0, -1.0);
      head.rotation.y += S(t * 7) * 0.12;                       // scuote la testa
    },
    rimprovera(t) {                                             // mano sul fianco + indice che fa no
      o.pose.fermo(t);
      bL.spalla.rotation.set(0.15, 0, -0.55); bL.gomito.rotation.set(0, 0, 2.0);
      bR.spalla.rotation.set(-1.25, 0, 0.05); bR.gomito.rotation.set(-0.9, 0, S(t * 10) * 0.35);
      head.rotation.set(0.05, 0, S(t * 10) * 0.06);
      body.rotation.x = 0.05;
    },
    copriOcchi(t) {                                             // non ci vuole guardare
      o.pose.fermo(t);
      bL.spalla.rotation.set(-1.4, 0, 0.3); bR.spalla.rotation.set(-1.4, 0, -0.3);
      bL.gomito.rotation.set(-1.85, 0, 0.3); bR.gomito.rotation.set(-1.85, 0, -0.3);
      head.rotation.set(0.12, S(t * 6) * 0.2, 0);
      body.rotation.x = 0.08;
    },
    maniAlViso(t) {                                             // stupore: mani sulle guance
      o.pose.fermo(t);
      bL.spalla.rotation.set(-0.9, 0, 0.18); bR.spalla.rotation.set(-0.9, 0, -0.18);
      bL.gomito.rotation.set(-2.15, 0, 0.55); bR.gomito.rotation.set(-2.15, 0, -0.55);
      head.rotation.set(-0.05, 0, S(t * 2) * 0.04);
    },
    applaude(t) {
      o.pose.fermo(t);
      const k = Math.abs(S(t * 11));
      bL.spalla.rotation.set(-0.85, 0, -0.05); bR.spalla.rotation.set(-0.85, 0, 0.05);
      bL.gomito.rotation.set(-1.25, 0, 0.12 + k * 0.28); bR.gomito.rotation.set(-1.25, 0, -0.12 - k * 0.28);
      body.position.y = Math.abs(S(t * 5.5)) * 0.03;
      head.rotation.set(-0.05, S(t * 1.5) * 0.05, S(t * 3) * 0.04);
    },
    pollice(t) {                                                // pollice in su, braccio in avanti
      o.pose.fermo(t);
      bR.spalla.rotation.set(-1.3, 0, -0.1); bR.gomito.rotation.set(-0.7, 0, 0);
      bR.mano.rotation.set(0, 0, 1.4);
      bL.spalla.rotation.set(0.15, 0, -0.55); bL.gomito.rotation.set(0, 0, 2.0);
      body.position.y = Math.abs(S(t * 4)) * 0.02;
      head.rotation.set(-0.06, 0, 0.08);
    },
  };

  return { ...o, ruolo, gesti, occhiali,
    get mood() { return o.mood; }, get indosso() { return o.indosso; } };
}
