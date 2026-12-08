// Proposte di mascotte 3D di Cintre (Antonio, 2026-12-08: "fammi le proposte", dopo lo studio di Paglietta,
// scrittura/studi/2026-12-08-paglietta-mascotte.md). Meccanismo copiato da ciò che funziona: personaggio piccolo,
// faccia a schermo (occhi e bocca disegnati, la bocca si apre col parlato), un gesto per frase, un dettaglio che lo
// rende riconoscibile. L'aspetto è nostro: niente robot col cappello.
//
//   creaMascotte(THREE, {modello: 'rocchetto' | 'cartellino' | 'felpa'}) -> {gruppo, posa(nome), faccia(espr), altezza}
//   pose: fermo, saluta, indica, braccia, pensa      espressioni: neutra, parla, felice, sorpresa, pensa

const PI = Math.PI;

function mat(THREE, color, o = {}) { return new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0, ...o }); }

function rettangoloTondo(THREE, w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

// ---------- lo schermo-faccia ----------
function schermo(THREE, colOcchi = '#e9fbff') {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 384;
  const g = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  function pill(cx, cy, w, h) {
    const r = Math.min(w, h) / 2; g.beginPath(); g.moveTo(cx - w / 2 + r, cy - h / 2);
    g.arcTo(cx + w / 2, cy - h / 2, cx + w / 2, cy + h / 2, r); g.arcTo(cx + w / 2, cy + h / 2, cx - w / 2, cy + h / 2, r);
    g.arcTo(cx - w / 2, cy + h / 2, cx - w / 2, cy - h / 2, r); g.arcTo(cx - w / 2, cy - h / 2, cx + w / 2, cy - h / 2, r); g.fill();
  }
  function disegna(espr) {
    const W = cv.width, H = cv.height;
    const bg = g.createRadialGradient(W / 2, H * 0.45, 20, W / 2, H / 2, W * 0.7);
    bg.addColorStop(0, '#1d2633'); bg.addColorStop(1, '#0b0f15'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    // righe dello schermo, appena visibili
    g.fillStyle = 'rgba(255,255,255,0.025)'; for (let y = 0; y < H; y += 6) g.fillRect(0, y, W, 2);
    g.save(); g.fillStyle = colOcchi; g.strokeStyle = colOcchi; g.shadowColor = colOcchi; g.shadowBlur = 26;
    g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 26;
    const ey = H * 0.42, ex = W * 0.2;
    if (espr === 'felice') {
      for (const s of [-1, 1]) { g.beginPath(); g.arc(W / 2 + s * ex, ey + 22, 42, PI * 1.12, PI * 1.88); g.stroke(); }
      g.beginPath(); g.moveTo(W / 2 - 78, H * 0.66); g.quadraticCurveTo(W / 2, H * 0.66, W / 2 + 78, H * 0.66);
      g.quadraticCurveTo(W / 2 + 70, H * 0.86, W / 2, H * 0.87); g.quadraticCurveTo(W / 2 - 70, H * 0.86, W / 2 - 78, H * 0.66); g.fill();
    } else if (espr === 'sorpresa') {
      for (const s of [-1, 1]) { g.beginPath(); g.arc(W / 2 + s * ex, ey, 46, 0, 2 * PI); g.fill(); }
      g.fillStyle = '#0b0f15'; g.shadowBlur = 0;
      for (const s of [-1, 1]) { g.beginPath(); g.arc(W / 2 + s * ex + 10, ey - 12, 13, 0, 2 * PI); g.fill(); }
      g.fillStyle = colOcchi; g.shadowBlur = 26; g.beginPath(); g.ellipse(W / 2, H * 0.76, 26, 34, 0, 0, 2 * PI); g.fill();
    } else if (espr === 'pensa') {
      pill(W / 2 - ex, ey, 48, 92);
      g.beginPath(); g.moveTo(W / 2 + ex - 40, ey + 4); g.lineTo(W / 2 + ex + 40, ey - 10); g.stroke();
      g.beginPath(); g.moveTo(W / 2 - 50, H * 0.76); g.lineTo(W / 2 + 40, H * 0.72); g.stroke();
    } else {                                       // neutra / parla
      for (const s of [-1, 1]) pill(W / 2 + s * ex, ey, 52, 104);
      g.fillStyle = '#0b0f15'; g.shadowBlur = 0;
      for (const s of [-1, 1]) { g.beginPath(); g.arc(W / 2 + s * ex + 8, ey - 22, 11, 0, 2 * PI); g.fill(); }
      g.fillStyle = colOcchi; g.shadowBlur = 26;
      if (espr === 'parla') { g.beginPath(); g.ellipse(W / 2, H * 0.76, 56, 40, 0, 0, 2 * PI); g.fill(); }
      else { g.beginPath(); g.arc(W / 2, H * 0.62, 60, PI * 0.2, PI * 0.8); g.stroke(); }
    }
    g.restore(); tex.needsUpdate = true;
  }
  disegna('neutra');
  const m = new THREE.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.85,
    roughness: 0.25, metalness: 0.1 });
  return { mat: m, disegna };
}

// ---------- braccia e gambe comuni ----------
function braccio(THREE, lato, coloreManica, coloreMano, lung = 0.62, r = 0.1) {
  const p = new THREE.Group();
  const man = new THREE.Mesh(new THREE.CapsuleGeometry(r, lung - 2 * r, 6, 14), mat(THREE, coloreManica));
  man.position.y = -lung / 2; man.castShadow = true; p.add(man);
  const mano = new THREE.Mesh(new THREE.SphereGeometry(r * 1.45, 20, 14), mat(THREE, coloreMano, { roughness: 0.4 }));
  mano.position.y = -lung - r * 0.6; mano.scale.set(1, 1.05, 0.85); mano.castShadow = true; p.add(mano);
  const pollice = new THREE.Mesh(new THREE.SphereGeometry(r * 0.6, 12, 10), mano.material);
  pollice.position.set(lato * -r * 0.9, -lung - r * 0.2, r * 0.7); p.add(pollice);
  p.userData.lato = lato; return p;
}
function gamba(THREE, colore, coloreScarpa, lung = 0.42, r = 0.11) {
  const p = new THREE.Group();
  const g = new THREE.Mesh(new THREE.CapsuleGeometry(r, lung - r, 6, 14), mat(THREE, colore)); g.position.y = -lung / 2; g.castShadow = true; p.add(g);
  const sc = new THREE.Group(); sc.position.y = -lung - 0.02; p.add(sc);
  const suola = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.2, 6, 14), mat(THREE, '#f4f1ea', { roughness: 0.7 }));
  suola.rotation.x = PI / 2; suola.scale.set(1.15, 1, 0.55); suola.position.set(0, -0.04, 0.07); suola.castShadow = true; sc.add(suola);
  const tom = new THREE.Mesh(new THREE.SphereGeometry(0.15, 18, 12, 0, 2 * PI, 0, PI / 2), mat(THREE, coloreScarpa));
  tom.scale.set(0.9, 0.75, 1.35); tom.position.set(0, -0.01, 0.06); tom.castShadow = true; sc.add(tom);
  return p;
}

// ---------- 1. Rocchetto: un rocchetto di filo con l'ago infilato in testa ----------
function rocchetto(THREE) {
  const G = new THREE.Group(), legno = mat(THREE, '#d39a5f', { roughness: 0.7 });
  const flangia = () => {
    const prof = [[0, -0.08], [0.56, -0.08], [0.62, -0.05], [0.64, 0], [0.62, 0.05], [0.56, 0.08], [0, 0.08]].map(([x, y]) => new THREE.Vector2(x, y));
    const m = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), legno); m.castShadow = true; m.receiveShadow = true; return m;
  };
  // filo avvolto: texture a righe sottili
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 512; const g = cv.getContext('2d');
  g.fillStyle = '#a8213a'; g.fillRect(0, 0, 64, 512);
  for (let y = 0; y < 512; y += 8) { g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(0, y, 64, 3); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, y + 5, 64, 2); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(8, 1);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.0, 48), mat(THREE, '#ffffff', { map: t, roughness: 0.8 }));
  core.position.y = 0.58; core.castShadow = true; G.add(core);
  const giu = flangia(); giu.position.y = 0.04; G.add(giu);
  const su = flangia(); su.position.y = 1.12; G.add(su);
  const buco = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 24), mat(THREE, '#4a2e17')); buco.position.y = 1.205; G.add(buco);
  // schermo curvo dentro il filo
  const sc = schermo(THREE);
  const vetro = new THREE.Mesh(new THREE.CylinderGeometry(0.512, 0.512, 0.6, 40, 1, true, -0.78, 1.56), sc.mat);
  vetro.position.y = 0.6; vetro.rotation.y = 0; G.add(vetro);
  const cornice = new THREE.Mesh(new THREE.CylinderGeometry(0.508, 0.508, 0.68, 40, 1, true, -0.85, 1.7), mat(THREE, '#1a1d24', { side: THREE.DoubleSide }));
  cornice.position.y = 0.6; G.add(cornice);
  // l'ago infilato in testa, col filo che scende fino al rocchetto: il dettaglio riconoscibile
  const acciaio = mat(THREE, '#d8dde3', { metalness: 0.9, roughness: 0.22 });
  const ago = new THREE.Group(); ago.position.set(0.05, 1.2, -0.05); ago.rotation.z = -0.32; G.add(ago);
  const fusto = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.006, 0.78, 16), acciaio); fusto.position.y = 0.39; fusto.castShadow = true; ago.add(fusto);
  const cruna = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 8, 20), acciaio); cruna.position.y = 0.79; cruna.scale.set(0.7, 1.3, 1); ago.add(cruna);
  const occhiello = new THREE.Vector3(); ago.updateMatrixWorld(); G.updateMatrixWorld();
  const pAgo = cruna.getWorldPosition(occhiello).clone();
  const filo = new THREE.CatmullRomCurve3([pAgo, pAgo.clone().add(new THREE.Vector3(0.22, 0.12, 0.05)),
    new THREE.Vector3(0.62, 1.05, 0.1), new THREE.Vector3(0.52, 0.9, 0.12), new THREE.Vector3(0.5, 0.86, 0.1)]);
  G.add(new THREE.Mesh(new THREE.TubeGeometry(filo, 40, 0.014, 8), mat(THREE, '#a8213a')));
  const bS = braccio(THREE, -1, '#d39a5f', '#f3e6d3'), bD = braccio(THREE, 1, '#d39a5f', '#f3e6d3');
  bS.position.set(-0.53, 0.82, 0); bD.position.set(0.53, 0.82, 0);
  const gS = gamba(THREE, '#d39a5f', '#a8213a'), gD = gamba(THREE, '#d39a5f', '#a8213a');
  gS.position.set(-0.22, 0, 0); gD.position.set(0.22, 0, 0);
  const corpo = new THREE.Group(); corpo.add(...G.children.slice()); corpo.position.y = 0.46;
  const R = new THREE.Group(); R.add(corpo); corpo.add(bS, bD); R.add(gS, gD); gS.position.y = gD.position.y = 0.48;
  return { gruppo: R, bS, bD, faccia: sc, altezza: 2.5, testa: corpo };
}

// ---------- 2. Cartellino: l'etichetta del prezzo, col cordino bordeaux ----------
function cartellino(THREE) {
  const corpo = new THREE.Group();
  const w = 1.15, h = 1.5, s = new THREE.Shape(), x = -w / 2, y = -h / 2, r = 0.1, t = 0.32;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - t);
  s.lineTo(x + w - t, y + h); s.lineTo(x + t, y + h); s.lineTo(x, y + h - t); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const buco = new THREE.Path(); buco.absarc(0, y + h - 0.17, 0.065, 0, 2 * PI, true); s.holes.push(buco);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 5, curveSegments: 24 });
  geo.translate(0, 0, -0.08);
  const carta = new THREE.Mesh(geo, mat(THREE, '#f3ead6', { roughness: 0.85 })); carta.castShadow = true; carta.receiveShadow = true; corpo.add(carta);
  const anello = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.018, 10, 28), mat(THREE, '#c9a24a', { metalness: 0.8, roughness: 0.3 }));
  anello.position.set(0, y + h - 0.17, 0.135); corpo.add(anello);
  // schermo
  const sc = schermo(THREE);
  const vetro = new THREE.Mesh(new THREE.ShapeGeometry(rettangoloTondo(THREE, 0.86, 0.66, 0.12), 12), sc.mat);
  const uv = vetro.geometry.attributes.uv, pos = vetro.geometry.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 0.86 + 0.5, pos.getY(i) / 0.66 + 0.5);
  vetro.position.set(0, -0.02, 0.137); corpo.add(vetro);
  const bordo = new THREE.Mesh(new THREE.ShapeGeometry(rettangoloTondo(THREE, 0.92, 0.72, 0.14), 12), mat(THREE, '#1a1d24'));
  bordo.position.set(0, -0.02, 0.134); corpo.add(bordo);
  // riga del "prezzo" sotto lo schermo, solo come segno grafico
  for (const [yy, ww] of [[-0.5, 0.5], [-0.6, 0.32]]) {
    const l = new THREE.Mesh(new THREE.ShapeGeometry(rettangoloTondo(THREE, ww, 0.045, 0.02)), mat(THREE, '#b9ab90'));
    l.position.set(0, yy, 0.136); corpo.add(l);
  }
  // cordino che esce dal buco e fa un'asola in alto: il dettaglio riconoscibile
  const by = y + h - 0.17;
  const c = new THREE.CatmullRomCurve3([new THREE.Vector3(0, by, 0.14), new THREE.Vector3(0.05, by + 0.12, 0.12), new THREE.Vector3(0.2, by + 0.45, 0.04),
    new THREE.Vector3(0.05, by + 0.72, -0.02), new THREE.Vector3(-0.18, by + 0.55, 0), new THREE.Vector3(-0.04, by + 0.14, -0.1), new THREE.Vector3(0, by, -0.14)]);
  const cord = new THREE.Mesh(new THREE.TubeGeometry(c, 60, 0.028, 10), mat(THREE, '#a8213a', { roughness: 0.75 })); cord.castShadow = true; corpo.add(cord);
  const nodo = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), cord.material); nodo.position.set(0.04, by + 0.11, 0.12); corpo.add(nodo);
  const bS = braccio(THREE, -1, '#f3ead6', '#f3ead6', 0.58, 0.09), bD = braccio(THREE, 1, '#f3ead6', '#f3ead6', 0.58, 0.09);
  bS.position.set(-0.6, 0.1, 0); bD.position.set(0.6, 0.1, 0); corpo.add(bS, bD);
  corpo.position.y = 0.48 + 0.8;
  const gS = gamba(THREE, '#2b2f38', '#a8213a'), gD = gamba(THREE, '#2b2f38', '#a8213a');
  gS.position.set(-0.24, 0.5, 0); gD.position.set(0.24, 0.5, 0);
  const R = new THREE.Group(); R.add(corpo, gS, gD);
  return { gruppo: R, bS, bD, faccia: sc, altezza: 2.8, testa: corpo };
}

// ---------- 3. Felpa: un omino-schermo col cappuccio su e i laccetti ----------
function felpa(THREE) {
  const colF = '#e2a72e', R = new THREE.Group(), corpo = new THREE.Group();
  const stoffa = mat(THREE, colF, { roughness: 0.9 });
  const busto = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.36, 8, 24), stoffa); busto.scale.set(1.05, 1, 0.82);
  busto.position.y = 0.42; busto.castShadow = true; corpo.add(busto);
  const tasca = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.38, 6, 16), mat(THREE, '#cf9622', { roughness: 0.9 }));
  tasca.rotation.z = PI / 2; tasca.scale.set(1, 1, 0.45); tasca.position.set(0, 0.28, 0.33); corpo.add(tasca);
  const polsino = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.06, 10, 32), mat(THREE, '#cf9622', { roughness: 0.9 }));
  polsino.rotation.x = PI / 2; polsino.scale.set(1.08, 0.86, 1); polsino.position.y = 0.06; corpo.add(polsino);
  // testa-schermo
  const testa = new THREE.Group(); testa.position.y = 1.18; corpo.add(testa);
  const sh = rettangoloTondo(THREE, 0.86, 0.68, 0.2);
  const tg = new THREE.ExtrudeGeometry(sh, { depth: 0.42, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 6, curveSegments: 20 });
  tg.translate(0, 0, -0.21);
  const scocca = new THREE.Mesh(tg, mat(THREE, '#2b2f38', { roughness: 0.4 })); scocca.castShadow = true; testa.add(scocca);
  const sc = schermo(THREE, '#fff6dc');
  const vetro = new THREE.Mesh(new THREE.ShapeGeometry(rettangoloTondo(THREE, 0.8, 0.6, 0.16), 12), sc.mat);
  const uv = vetro.geometry.attributes.uv, pos = vetro.geometry.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 0.8 + 0.5, pos.getY(i) / 0.6 + 0.5);
  vetro.position.z = 0.292; testa.add(vetro);
  // cappuccio: una mezza sfera aperta davanti, attorno alla testa
  const capG = new THREE.SphereGeometry(0.68, 44, 30, PI * 0.3, PI * 1.4, 0, PI * 0.78);
  capG.rotateY(PI / 2);                                   // il buco (phi = 0, verso -x) guarda avanti (+z)
  const cap = new THREE.Mesh(capG, mat(THREE, colF, { roughness: 0.9, side: THREE.DoubleSide }));
  cap.scale.set(1.0, 0.98, 0.92); cap.position.set(0, 0.04, -0.04); cap.castShadow = true; testa.add(cap);
  const bordoCap = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.045, 12, 40), stoffa); bordoCap.scale.set(0.95, 0.98, 1);
  bordoCap.position.set(0, 0.0, 0.3); testa.add(bordoCap);
  // laccetti con i puntali: il dettaglio
  for (const s of [-1, 1]) {
    const c = new THREE.CatmullRomCurve3([new THREE.Vector3(s * 0.14, 0.76, 0.4), new THREE.Vector3(s * 0.15, 0.64, 0.39), new THREE.Vector3(s * 0.17, 0.5, 0.38)]);
    corpo.add(new THREE.Mesh(new THREE.TubeGeometry(c, 16, 0.02, 8), mat(THREE, '#f4f1ea')));
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.022, 0.09, 12), mat(THREE, '#c8ccd2', { metalness: 0.8, roughness: 0.3 }));
    p.position.set(s * 0.17, 0.45, 0.38); corpo.add(p);
  }
  const bS = braccio(THREE, -1, colF, '#2b2f38', 0.62, 0.11), bD = braccio(THREE, 1, colF, '#2b2f38', 0.62, 0.11);
  bS.position.set(-0.47, 0.68, 0); bD.position.set(0.47, 0.68, 0); corpo.add(bS, bD);
  corpo.position.y = 0.46;
  const gS = gamba(THREE, '#3a4150', '#f4f1ea'), gD = gamba(THREE, '#3a4150', '#f4f1ea');
  gS.position.set(-0.2, 0.5, 0); gD.position.set(0.2, 0.5, 0);
  R.add(corpo, gS, gD);
  return { gruppo: R, bS, bD, faccia: sc, altezza: 2.5, testa };
}

const MODELLI = { rocchetto, cartellino, felpa };

// pose: [rotazione z, rotazione x] di braccio sinistro e destro (lato visto da chi guarda la mascotte di fronte)
const POSE = {
  fermo: { s: [-0.12, 0], d: [0.12, 0] },
  saluta: { s: [-0.12, 0], d: [2.5, 0.0], polso: 0.3 },
  indica: { s: [-0.1, 0], d: [1.25, -0.9] },
  braccia: { s: [-2.35, 0], d: [2.35, 0] },
  pensa: { s: [-0.3, -0.6], d: [0.6, -2.1] },
};

export function creaMascotte(THREE, d = {}) {
  const m = (MODELLI[d.modello] || rocchetto)(THREE);
  // posa(a) oppure posa(a, b, k): da a verso b, k in [0, 1] (per i passaggi morbidi tra un gesto e l'altro)
  function posa(a, b = null, k = 0) {
    const A = POSE[a] || POSE.fermo, B = POSE[b] || A, mix = (x, y) => x + (y - x) * k;
    m.bS.rotation.set(mix(A.s[1], B.s[1]), 0, mix(A.s[0], B.s[0])); m.bD.rotation.set(mix(A.d[1], B.d[1]), 0, mix(A.d[0], B.d[0]));
    const inc = (n) => n === 'pensa' ? 0.08 : n === 'saluta' ? -0.05 : 0;
    m.testa.rotation.z = mix(inc(a), inc(b || a));
  }
  posa('fermo');
  const bb = new THREE.Box3().setFromObject(m.gruppo); m.gruppo.position.y -= bb.min.y;   // piedi a terra
  const radice = new THREE.Group(); radice.add(m.gruppo);
  return { gruppo: radice, posa, faccia: (e) => m.faccia.disegna(e), altezza: m.altezza };
}
export const MODELLI_MASCOTTE = Object.keys(MODELLI);
