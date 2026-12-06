// PRESET blocchi — la sneaker di tela alta col puntale di gomma (forma delle Chuck Taylor All Star alte), 2026-12-06.
// Antonio: "in questo video si parla di Converse, ma il prodotto deve essere sempre presente, sempre in massima qualità,
// con un render perfetto". Modellata dettagliata come l'anfibio (griglia parametrica a superellisse), mai a cubetti:
//   - tomaia di tela con la trama vera (texture + rilievo), fodera chiara dentro, colletto ribattuto;
//   - fascia di gomma bianca tutta intorno (foxing) con le righine colorate, puntale di gomma che sale sulla punta col
//     bordino a rombi in basso, suola bianca;
//   - 9 occhielli di metallo per lato, lacci bianchi piatti incrociati col fiocco, linguetta di tela;
//   - cuciture sul collo del piede e lungo i lembi dei lacci, due forellini d'aria sul lato interno;
//   - toppa tonda alla caviglia sul lato interno e targhetta dietro il tallone, SENZA logo né scritte (regola: la forma
//     sì, il logo no).
// Opzioni: colore (tela, default nero), strisce (colori delle righine, default ['#1c1c1e'] sul nero, rossa e blu sul
// bianco), paio: true (due scarpe), scala, dove, ry. fai: gira | salta | calpesta | brilla (si accende un attimo e si gonfia un filo).
import { plastica, tono, tela } from './geometria.js';
import { easeOut, easeBack } from './pose.js';

const cl = (x) => Math.min(1, Math.max(0, x));
const sin = Math.sin, cos = Math.cos, PI = Math.PI;
const tempo = (x, d = 0) => (x && typeof x.al === 'number' ? x.al : d);
const liscio = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const tabella = (tab, u) => { for (let i = 1; i < tab.length; i++) if (u <= tab[i][0]) { const [u0, v0] = tab[i - 1], [u1, v1] = tab[i]; return v0 + (v1 - v0) * (u - u0) / (u1 - u0); } return tab[tab.length - 1][1]; };
const ombre = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

// --- la forma: u lungo il piede (0 tallone, 1 punta), th attorno alla sezione (0 = lato esterno x+, PI = lato x-) ---
function forma() {
  const Z0 = -1.8, L = 4.6, SPS = 0.4;
  const eH = (u) => (u < 0.14 ? Math.sqrt(Math.max(0, 1 - ((0.14 - u) / 0.14) ** 2)) : 1);
  const eT = (u) => (u > 0.7 ? Math.sqrt(Math.max(0, 1 - ((u - 0.7) / 0.3) ** 2)) : 1);
  const W = (u) => 0.7 + 0.15 * liscio(0.22, 0.66, u) - 0.04 * liscio(0.86, 1, u);
  const hw = (u) => W(u) * eH(u) * eT(u);
  const fondo = (u) => 0.13 * liscio(0.8, 1, u) ** 1.8;
  const ySu = (u) => fondo(u) + SPS;
  // gambale alto fino alla caviglia, collo del piede lungo e basso, punta piatta e tonda (sta sotto il puntale)
  const H = (u) => tabella([[0, 2.7], [0.3, 2.7], [0.38, 2.5], [0.46, 1.95], [0.56, 1.32], [0.66, 0.98], [0.78, 0.8], [0.9, 0.66], [1, 0.58]], u) * (0.45 + 0.55 * eT(u));
  const N = (u) => tabella([[0, 3.4], [0.36, 3.2], [0.6, 2.5], [1, 2.2]], u);
  const zOf = (u) => Z0 + L * u, uOf = (z) => (z - Z0) / L;
  const P = (u, th, v) => { const c = cos(th), s = sin(th), n = N(u); return v.set(hw(u) * Math.sign(c) * Math.abs(c) ** (2 / n), ySu(u) - 0.04 + H(u) * Math.abs(s) ** (2 / n), zOf(u)); };
  const quota = (x, z) => {
    const u = cl(uOf(z)), h = hw(u), n = N(u);
    if (Math.abs(x) >= h) return ySu(u) - 0.04;
    return ySu(u) - 0.04 + H(u) * (1 - (Math.abs(x) / Math.max(h, 1e-4)) ** n) ** (1 / n);
  };
  const COLLO = SPS - 0.04 + 2.7 - 0.14;
  return { Z0, L, SPS, eH, eT, W, hw, fondo, ySu, H, N, zOf, uOf, P, quota, COLLO };
}

// trama della tela: fili fitti incrociati, un po' irregolari, e il rilievo per la luce
function trama(THREE, col) {
  const disegna = (chiaro) => (c, w, h) => {
    c.fillStyle = chiaro ? '#808080' : col; c.fillRect(0, 0, w, h);
    let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let y = 0; y < h; y += 4) { c.fillStyle = chiaro ? '#a8a8a8' : tono(col, 0.1); c.fillRect(0, y, w, 2); }
    for (let x = 0; x < w; x += 4) { c.fillStyle = chiaro ? 'rgba(40,40,40,0.55)' : `rgba(0,0,0,${0.12})`; c.fillRect(x, 0, 1.5, h); }
    for (let k = 0; k < 900; k++) { c.fillStyle = chiaro ? `rgba(255,255,255,${r() * 0.3})` : `rgba(255,255,255,${r() * 0.05})`; c.fillRect(r() * w, r() * h, 2, 1); }
  };
  const map = tela(THREE, 256, 256, disegna(false)), bump = tela(THREE, 256, 256, disegna(true));
  for (const t of [map, bump]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 1); }
  bump.colorSpace = THREE.NoColorSpace;
  return { map, bump };
}

function scarpa(THREE, d) {
  const F = forma(), corpo = new THREE.Group();
  const col = d.colore || '#1d1d20', chiara = parseInt(col.slice(1), 16) > 0xb0b0b0;
  const strisce = d.strisce || (chiara ? ['#c8322c', '#1f3b73'] : ['#1d1d20']);
  const T = trama(THREE, col);
  const telaM = new THREE.MeshStandardMaterial({ color: '#ffffff', map: T.map, bumpMap: T.bump, bumpScale: 1.2, roughness: 0.93 });
  const fodera = new THREE.MeshStandardMaterial({ color: '#ece6da', roughness: 0.95, side: THREE.BackSide });
  const gomma = new THREE.MeshPhysicalMaterial({ color: '#f4f1e8', roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.5 });
  const metallo = new THREE.MeshStandardMaterial({ color: '#cfd3d8', metalness: 0.9, roughness: 0.28 });
  const lacci = plastica(THREE, '#f6f4ee', { roughness: 0.85 });

  // superficie con le uv (trama della tela) e le normali verso fuori
  const NU = 220, NT = 110, pos = [], uv = [], v = new THREE.Vector3();
  for (let i = 0; i <= NU; i++) for (let j = 0; j <= NT; j++) { F.P(i / NU, (j / NT) * PI, v); pos.push(v.x, v.y, v.z); uv.push((i / NU) * 9, (j / NT) * 5); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const id = (i, j) => i * (NT + 1) + j, tutti = [];
  for (let i = 0; i < NU; i++) for (let j = 0; j < NT; j++) tutti.push([id(i, j), id(i + 1, j), id(i, j + 1)], [id(i + 1, j), id(i + 1, j + 1), id(i, j + 1)]);
  geo.setIndex(tutti.flat()); geo.computeVertexNormals();
  const nrm = geo.attributes.normal, giro = nrm.getY(id(Math.round(NU * 0.85), NT / 2)) < 0;
  if (giro) for (let k = 0; k < nrm.count; k++) nrm.setXYZ(k, -nrm.getX(k), -nrm.getY(k), -nrm.getZ(k));
  const p = geo.attributes.position, alto = (t) => { let y = 0, z = 0; for (const k of t) { y += p.getY(k) / 3; z += p.getZ(k) / 3; } return { y, u: F.uOf(z) }; };
  const orienta = (t) => (giro ? [t[0], t[2], t[1]] : t);
  // la tela: tutto tranne l'apertura del gambale
  const tomaia = geo.clone();
  tomaia.setIndex(tutti.filter((t) => { const a = alto(t); return !(a.y > F.COLLO && a.u < 0.46); }).map(orienta).flat());
  corpo.add(ombre(new THREE.Mesh(tomaia, telaM)), new THREE.Mesh(tomaia, fodera));

  // la gomma: fascia bassa tutto intorno + puntale che sale sulla punta (bordo curvo), un filo sopra la tela
  const cap = (u) => (u > 0.76 ? 0.27 + 0.36 * liscio(0.76, 0.97, u) : 0.27);
  // griglia propria con il bordo liscio: per ogni u, th da 0 a thc(u) (lato x+) e da PI-thc a PI (lato x-), dove
  // thc è l'angolo a cui la superficie arriva all'altezza del bordo (sulla punta copre tutto: puntale)
  const thc = (u) => { const H = F.H(u), n = F.N(u); return H <= cap(u) ? PI / 2 : Math.asin(Math.min(1, (cap(u) / H) ** (n / 2))); };
  const striscia = (lato) => {
    const MU = 220, MT = 26, gp = [], gi = [], w = new THREE.Vector3(), e = 0.003;
    const punto = (u, f) => { const t = lato > 0 ? f * thc(u) : PI - f * thc(u); F.P(u, t, w);
      // spostato in fuori lungo la normale (stimata con le differenze), così sta sopra la tela
      const a = F.P(Math.min(1, u + e), t, new THREE.Vector3()).sub(F.P(Math.max(0, u - e), t, new THREE.Vector3()));
      const b = F.P(u, t + e, new THREE.Vector3()).sub(F.P(u, t - e, new THREE.Vector3()));
      const nn = a.cross(b).normalize(); if (nn.dot(new THREE.Vector3(w.x, w.y - 1.2, w.z - (F.Z0 + F.L * 0.5))) < 0) nn.negate();
      return w.clone().addScaledVector(nn, 0.035); };
    for (let i = 0; i <= MU; i++) for (let j = 0; j <= MT; j++) { const q = punto(i / MU, j / MT); gp.push(q.x, q.y, q.z); }
    for (let i = 0; i < MU; i++) for (let j = 0; j < MT; j++) { const k = i * (MT + 1) + j; const t1 = [k, k + MT + 1, k + 1], t2 = [k + 1, k + MT + 1, k + MT + 2];
      gi.push(...(lato > 0 ? t1 : [t1[0], t1[2], t1[1]]), ...(lato > 0 ? t2 : [t2[0], t2[2], t2[1]])); }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3)); gg.setIndex(gi); gg.computeVertexNormals();
    // le normali vanno verso fuori: si controlla un vertice a metà fianco
    const nn = gg.attributes.normal, k0 = Math.round(MU * 0.5) * (MT + 1) + Math.round(MT * 0.3);
    if (nn.getX(k0) * lato < 0) { for (let k = 0; k < nn.count; k++) nn.setXYZ(k, -nn.getX(k), -nn.getY(k), -nn.getZ(k)); const ix = gg.index.array; for (let k = 0; k < ix.length; k += 3) { const t = ix[k + 1]; ix[k + 1] = ix[k + 2]; ix[k + 2] = t; } }
    return gg;
  };
  const matG = gomma.clone(); matG.side = THREE.DoubleSide;
  for (const lato of [1, -1]) corpo.add(ombre(new THREE.Mesh(striscia(lato), matG)));

  // punto sulla superficie a quota h sopra la suola, lato +1 (x+) o -1 (x-), con la normale verso fuori
  const sulla = (u, h, lato, off = 0) => {
    const n = F.N(u), H = F.H(u), s = Math.min(1, Math.max(0, h / H)) ** (n / 2), th0 = Math.asin(Math.min(1, s)), th = lato > 0 ? th0 : PI - th0;
    const a = F.P(u, th, new THREE.Vector3()), du = F.P(Math.min(1, u + 0.002), th, new THREE.Vector3()).sub(F.P(Math.max(0, u - 0.002), th, new THREE.Vector3()));
    const dt = F.P(u, th + 0.004, new THREE.Vector3()).sub(F.P(u, th - 0.004, new THREE.Vector3()));
    const nn = du.cross(dt).normalize(); if (nn.x * lato < 0 || (Math.abs(nn.x) < 0.2 && nn.z > 0 && u < 0.3)) nn.negate();
    return { c: a.addScaledVector(nn, off), n: nn };
  };
  // le righine colorate sulla fascia: dal puntale, giro dietro al tallone, fino al puntale dall'altra parte
  strisce.forEach((sc, k) => {
    const h = 0.2 - k * 0.075, pts = [];
    for (let i = 0; i <= 60; i++) pts.push(sulla(0.74 - (0.74 - 0.02) * (i / 60), h, 1, 0.045).c);
    for (let i = 0; i <= 60; i++) pts.push(sulla(0.02 + (0.74 - 0.02) * (i / 60), h, -1, 0.045).c);
    corpo.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, 0.022, 6, false), plastica(THREE, sc, { roughness: 0.5 })));
  });
  // bordino a rombi in basso sul puntale (una fila di rombetti in rilievo)
  const rombo = new THREE.OctahedronGeometry(0.045, 0), matR = new THREE.MeshPhysicalMaterial({ color: '#e7e2d6', roughness: 0.6 });
  for (const lato of [1, -1]) for (let i = 0; i < 16; i++) {
    const u = 0.82 + (0.995 - 0.82) * (i / 15), s = sulla(u, 0.09, lato, 0.05), m = new THREE.Mesh(rombo, matR);
    m.position.copy(s.c); m.scale.set(1, 1.4, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), s.n); corpo.add(m);
  }

  // colletto ribattuto in cima al gambale
  const zc = F.zOf(0.19), bordo = [];
  for (let k = 0; k < 120; k++) {
    const f = (k / 120) * 2 * PI, dx = cos(f), dz = sin(f); let a = 0, b = 2.6;
    for (let it = 0; it < 30; it++) { const m = (a + b) / 2; if (F.quota(dx * m, zc + dz * m) > F.COLLO) a = m; else b = m; }
    bordo.push(new THREE.Vector3(dx * a, F.COLLO + 0.01, zc + dz * a));
  }
  corpo.add(ombre(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bordo, true), 160, 0.07, 10, true), plastica(THREE, tono(col, chiara ? -0.08 : 0.06), { roughness: 0.9 }))));
  const buio = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(bordo.map((q) => new THREE.Vector2(q.x, -q.z))), 1), new THREE.MeshStandardMaterial({ color: '#2b2620', roughness: 1 }));
  buio.rotation.x = -PI / 2; buio.position.y = F.COLLO - 0.45; corpo.add(buio);

  // linguetta di tela che spunta dal colletto
  const zA = F.zOf(0.75), zB = F.zOf(0.41), giu = [];
  for (let k = 0; k <= 20; k++) { const z = zA + (zB - zA) * (k / 20); giu.push(new THREE.Vector3(0, F.quota(0, z) + 0.025, z)); }
  giu.push(new THREE.Vector3(0, F.COLLO + 0.1, zB - 0.06), new THREE.Vector3(0, F.COLLO + 0.3, zB - 0.14));
  const via = new THREE.CatmullRomCurve3(giu), lingua = new THREE.BufferGeometry(), lp = [], lu = [], li = [], NL = 60, NW = 10, WL = 0.34;
  for (let i = 0; i <= NL; i++) { const c = via.getPoint(i / NL); for (let j = 0; j <= NW; j++) { const x = -WL + (2 * WL * j) / NW, r = x / WL;
    const su = c.y > F.COLLO ? 0 : F.quota(x, c.z) - F.quota(0, c.z), fine = liscio(0.8, 1, i / NL);
    lp.push(x * (1 - 0.3 * fine * fine), c.y + su - 0.08 * fine * fine * r * r + 0.004, c.z); lu.push(j / NW, (i / NL) * 4); } }
  for (let i = 0; i < NL; i++) for (let j = 0; j < NW; j++) { const a = i * (NW + 1) + j; li.push(a, a + NW + 1, a + 1, a + 1, a + NW + 1, a + NW + 2); }
  lingua.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); lingua.setAttribute('uv', new THREE.Float32BufferAttribute(lu, 2));
  lingua.setIndex(li); lingua.computeVertexNormals();
  const matL = telaM.clone(); matL.side = THREE.DoubleSide; corpo.add(ombre(new THREE.Mesh(lingua, matL)));

  // 9 occhielli di metallo per lato
  const normale = (x, z) => { const e = 0.01, dx = (F.quota(x + e, z) - F.quota(x - e, z)) / (2 * e), dz = (F.quota(x, z + e) - F.quota(x, z - e)) / (2 * e); return new THREE.Vector3(-dx, 1, -dz).normalize(); };
  const occ = { s: [], d: [] }, anello = new THREE.TorusGeometry(0.055, 0.02, 8, 20), foro = new THREE.CircleGeometry(0.04, 16), nero = plastica(THREE, '#141210');
  for (let i = 0; i < 9; i++) {
    const z = F.zOf(0.725 - i * 0.037);
    for (const [lato, lista] of [[-1, occ.s], [1, occ.d]]) {
      const x = lato * (0.37 - i * 0.006), n = normale(x, z), c = new THREE.Vector3(x, F.quota(x, z) + 0.01, z);
      const r = new THREE.Mesh(anello, metallo); r.position.copy(c); r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); corpo.add(r);
      const h = new THREE.Mesh(foro, nero); h.position.copy(c).addScaledVector(n, 0.003); h.quaternion.copy(r.quaternion); corpo.add(h);
      lista.push({ c, n });
    }
  }
  // lacci bianchi piatti, incrociati, col fiocco
  const laccio = (pts, r = 0.034) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, r, 8, false), lacci); corpo.add(ombre(m)); };
  const ponte = (a, b) => laccio([a.c, a.c.clone().add(b.c).multiplyScalar(0.5).addScaledVector(a.n.clone().add(b.n).normalize(), 0.06), b.c]);
  ponte(occ.s[0], occ.d[0]);
  for (let i = 0; i < 8; i++) { ponte(occ.s[i], occ.d[i + 1]); ponte(occ.d[i], occ.s[i + 1]); }
  const top = occ.s[8].c.clone().add(occ.d[8].c).multiplyScalar(0.5).addScaledVector(occ.s[8].n, 0.07);
  laccio([occ.s[8].c, top]); laccio([occ.d[8].c, top]);
  const n8 = occ.s[8].n, avanti = new THREE.Vector3(0, -n8.z, n8.y).normalize().multiplyScalar(-1);
  for (const s of [-1, 1]) {
    const X = new THREE.Vector3(s, 0, 0);
    laccio([top, top.clone().addScaledVector(X, 0.22).addScaledVector(n8, 0.14), top.clone().addScaledVector(X, 0.4).addScaledVector(n8, 0.05).addScaledVector(avanti, -0.08),
      top.clone().addScaledVector(X, 0.22).addScaledVector(avanti, -0.12), top]);
    laccio([top, top.clone().addScaledVector(X, 0.12).addScaledVector(n8, 0.08).addScaledVector(avanti, 0.25),
      top.clone().addScaledVector(X, 0.2 + 0.05 * s).addScaledVector(n8, 0.02).addScaledVector(avanti, 0.7)], 0.03);
  }
  const nodo = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 8), lacci); nodo.position.copy(top); corpo.add(nodo);

  // cuciture: sul collo del piede (dove la tela del puntale incontra i lembi) e lungo i due lembi dei lacci
  const matC = plastica(THREE, chiara ? tono(col, -0.3) : tono(col, 0.35), { roughness: 0.8 }), dash = new THREE.BoxGeometry(0.028, 0.02, 0.07);
  const cuci = (curva, off = 0.012) => {
    const L = curva.getLength(), n = Math.floor(L / 0.1), im = new THREE.InstancedMesh(dash, matC, n), mm = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (let k = 0; k < n; k++) { const f = (k + 0.5) / n, pt = curva.getPointAt(f), tg = curva.getTangentAt(f); q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tg); mm.compose(pt.clone().add(new THREE.Vector3(0, off, 0)), q, new THREE.Vector3(1, 1, 1)); im.setMatrixAt(k, mm); }
    corpo.add(im);
  };
  for (const r of [0, 0.07]) {
    const arco = []; for (let k = 0; k <= 40; k++) { const th = 0.16 * PI + 0.68 * PI * (k / 40); arco.push(F.P(0.77 + r * 0.25, th, new THREE.Vector3()).multiplyScalar(1).add(new THREE.Vector3(0, 0.01, 0))); }
    cuci(new THREE.CatmullRomCurve3(arco), 0.005);
  }
  for (const s of [-1, 1]) for (const dx of [0.52, 0.58]) {
    const pts = []; for (let k = 0; k <= 30; k++) { const z = F.zOf(0.75 - 0.34 * (k / 30)), x = s * dx; pts.push(new THREE.Vector3(x, F.quota(x, z) + 0.008, z)); }
    cuci(new THREE.CatmullRomCurve3(pts), 0.004);
  }
  // due forellini d'aria sul lato interno (x-)
  for (const h of [0.5, 0.75]) { const s = sulla(0.53, F.H(0.53) * h, -1, 0.012), r = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.016, 8, 16), metallo); r.position.copy(s.c); r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), s.n); corpo.add(r); }

  // toppa tonda alla caviglia (lato interno), senza logo: disco bianco, anello scuro, anello colorato, centro chiaro
  const tp = sulla(0.21, F.H(0.21) * 0.6, -1, 0.02), toppa = new THREE.Group();
  toppa.position.copy(tp.c); toppa.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tp.n); corpo.add(toppa);
  const disco = (r, colore, z) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshPhysicalMaterial({ color: colore, roughness: 0.4, clearcoat: 0.6 })); m.position.z = z; toppa.add(m); };
  disco(0.44, '#f3f0e8', 0); disco(0.36, '#1f2a4d', 0.004); disco(0.3, '#f3f0e8', 0.008); disco(0.27, '#c8322c', 0.012); disco(0.235, '#f3f0e8', 0.016);
  toppa.add(new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.02, 6, 48), plastica(THREE, '#d9d4c8')));

  // targhetta dietro il tallone (rettangolo scuro bordato di bianco, senza scritte)
  const tg = new THREE.Group(); tg.position.set(0, F.SPS + 0.42, F.Z0 - 0.05); tg.rotation.y = PI; corpo.add(tg);
  tg.add(ombre(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.2, 0.03), plastica(THREE, '#f3f0e8'))));
  const tgIn = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.13, 0.034), plastica(THREE, '#1d1d20')); tg.add(tgIn);

  // suola bianca: sagoma un filo più larga, estrusa e piegata con la punta che sale
  const Zs = F.Z0 - 0.06, Ze = F.Z0 + F.L + 0.06;
  const ws = (z, extra) => { const u = cl(F.uOf(z)), cH = z < Zs + 0.72 ? Math.sqrt(Math.max(0, 1 - ((Zs + 0.72 - z) / 0.72) ** 2)) : 1;
    const cT = z > Ze - 1.4 ? Math.sqrt(Math.max(0, 1 - ((z - (Ze - 1.4)) / 1.4) ** 2)) : 1; return (F.W(u) + extra) * Math.max(0.05, cH) * Math.max(0.05, cT); };
  const sag = (extra) => { const s = new THREE.Shape(), M = 100;
    for (let k = 0; k <= M; k++) { const z = Zs + (Ze - Zs) * (k / M); s[k ? 'lineTo' : 'moveTo'](ws(z, extra), -z); }
    for (let k = M; k >= 0; k--) { const z = Zs + (Ze - Zs) * (k / M); s.lineTo(-ws(z, extra), -z); } return s; };
  const g2 = new THREE.ExtrudeGeometry(sag(0.07), { depth: 1, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3, curveSegments: 4 });
  g2.rotateX(-PI / 2); const sp = g2.attributes.position; let lo = Infinity, hi = -Infinity;
  for (let k = 0; k < sp.count; k++) { lo = Math.min(lo, sp.getY(k)); hi = Math.max(hi, sp.getY(k)); }
  for (let k = 0; k < sp.count; k++) { const u = cl(F.uOf(sp.getZ(k))), yn = (sp.getY(k) - lo) / (hi - lo); sp.setY(k, F.fondo(u) + yn * (F.SPS - 0.02)); }
  g2.computeVertexNormals();
  corpo.add(ombre(new THREE.Mesh(g2, gomma)));
  // battistrada scuro appena visibile sotto
  const fondoM = new THREE.Mesh(new THREE.ShapeGeometry(sag(0.05), 4), plastica(THREE, '#b9b2a4', { roughness: 0.95 }));
  fondoM.rotation.x = -PI / 2; fondoM.position.y = -0.005; corpo.add(fondoM);

  // bagliore (fai: brilla): tela e gomma si accendono un attimo, come un riflesso da vetrina
  const lucide = [telaM, gomma, matL];
  for (const m of lucide) m.emissive = new THREE.Color('#ffffff');
  return { corpo, lucide, F };
}

function chuck(THREE, d) {
  const g = new THREE.Group(), uno = scarpa(THREE, d), lista = [uno.corpo];
  g.add(uno.corpo);
  if (d.paio) { const due = uno.corpo.clone(); due.scale.x = -1; due.userData.dx = 2.2; due.userData.ry = -0.2; g.add(due); lista.push(due); uno.corpo.userData.dx = -0.2; }
  return {
    gruppo: g, punto: new THREE.Vector3(d.paio ? 0.9 : 0, 1.5, 0.3),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.rotation.y = d.ry ?? 0; g.scale.setScalar(d.scala || 1);
      let dy = 0, sy = 1 + 0.01 * sin(t * 2.2), ry = 0.07 * sin(t * 0.8), lampo = -1;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'salta' && k < 0.75) {
          if (k < 0.1) sy *= 1 - 1.2 * k;
          else if (k < 0.6) { const v = (k - 0.1) / 0.5; dy = 2.0 * sin(v * PI); sy *= 1 + 0.08 * sin(v * PI); }
          else sy *= 1 - 0.12 * sin(((k - 0.6) / 0.15) * PI);
        }
        if (a.fai === 'gira') ry += 2 * PI * easeBack(Math.min(1, k / 0.7));
        if (a.fai === 'calpesta' && k < 1.0) sy *= 1 - 0.12 * Math.max(0, sin(k * 2 * PI * 2));
        if (a.fai === 'brilla' && k < 0.7) lampo = easeOut(k / 0.7);
      }
      lista.forEach((c) => {
        c.position.set(c.userData.dx || 0, dy, 0); c.rotation.set(0, ry + (c.userData.ry || 0), 0);
        const sx = c.scale.x < 0 ? -1 : 1; c.scale.set(sx / Math.sqrt(sy), sy, 1 / Math.sqrt(sy));
      });
      const e = lampo >= 0 ? sin(lampo * PI) : 0;
      for (const m of uno.lucide) m.emissiveIntensity = 0.1 * e;   // un riflesso, non un cambio di colore (a 0,35 il nero diventava bianco)
      if (e > 0) lista.forEach((c) => c.scale.multiplyScalar(1 + 0.06 * e));
    },
  };
}

export const COSTRUISCI_CHUCK = { chuck };
