// PRESET blocchi — la Wallabee della storia delle Clarks in Giamaica (2026-12-04): modellata DETTAGLIATA, non a cubetti
// (Antonio 2026-11-30: "se si parla di un oggetto, quell'oggetto deve essere preciso, perfetto").
//   wallabee  la scarpa bassa a mocassino: tomaia di camoscio (texture con la peluria e la "sheen" del velluto), punta
//             tonda e gonfia, il GREMBIULE del mocassino sopra il piede col bordo rialzato e la cucitura a mano, due
//             occhielli per lato coi lacci di cuoio e il fiocco, la linguetta, la cucitura dietro al tallone, il bordo
//             del collo rifinito, e la SUOLA DI PARA spessa color miele con la superficie a bolle. Niente logo.
//             colore (camoscio, default miele "maple"), tinta (colore di `tingi`).  paio: true → due scarpe affiancate.
//             fai: gira | salta | tingi (il camoscio cambia colore con un lampo: le Wallabee tinte del rapper)
import { tono, tela, rnd } from './geometria.js';
import { easeOut, easeBack } from './pose.js';

const cl = (x) => Math.min(1, Math.max(0, x));
const sin = Math.sin, cos = Math.cos, PI = Math.PI;
const tempo = (x, d = 0) => (x && typeof x.al === 'number' ? x.al : d);
const liscio = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const tabella = (tab, u) => { for (let i = 1; i < tab.length; i++) if (u <= tab[i][0]) { const [u0, v0] = tab[i - 1], [u1, v1] = tab[i]; return v0 + (v1 - v0) * (u - u0) / (u1 - u0); } return tab[tab.length - 1][1]; };
const ombre = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

// --- la forma: u lungo il piede (0 tallone, 1 punta), th attorno alla sezione ---
function formaWallabee() {
  const Z0 = -1.75, L = 4.4;
  const eH = (u) => (u < 0.14 ? Math.sqrt(Math.max(0, 1 - ((0.14 - u) / 0.14) ** 2)) : 1);
  const eT = (u) => (u > 0.66 ? Math.sqrt(Math.max(0, 1 - ((u - 0.66) / 0.34) ** 2)) : 1);
  const W = (u) => 0.62 + 0.26 * liscio(0.12, 0.66, u);                    // pianta larga: punta tonda e piena
  const hw = (u) => W(u) * eH(u) * eT(u);
  const fondo = (u) => 0.07 * liscio(0.82, 1, u) ** 2;                     // la para è quasi piatta, appena un filo in punta
  const SP = 0.56;                                                          // spessore della suola di para
  const ySu = (u) => fondo(u) + SP;
  // altezza della tomaia sopra la suola: collo alto da polacchina dietro, collo del piede basso, punta gonfia
  const H = (u) => tabella([[0, 1.62], [0.2, 1.58], [0.38, 1.46], [0.48, 1.3], [0.58, 1.06], [0.7, 0.86], [0.82, 0.74], [0.92, 0.66], [1, 0.6]], u) * (0.5 + 0.5 * eT(u));
  const N = (u) => tabella([[0, 3.4], [0.45, 3.0], [0.75, 2.4], [1, 2.2]], u);
  const zOf = (u) => Z0 + L * u, uOf = (z) => (z - Z0) / L;
  const P = (u, th, v) => { const c = cos(th), s = sin(th), n = N(u); return v.set(hw(u) * Math.sign(c) * Math.abs(c) ** (2 / n), ySu(u) - 0.04 + H(u) * Math.abs(s) ** (2 / n), zOf(u)); };
  const quota = (x, z) => {
    const u = cl(uOf(z)), h = hw(u), n = N(u);
    if (Math.abs(x) >= h) return ySu(u) - 0.04;
    return ySu(u) - 0.04 + H(u) * (1 - (Math.abs(x) / Math.max(h, 1e-4)) ** n) ** (1 / n);
  };
  // il taglio del collo: dritto e alto, appena più basso ai lati della caviglia; davanti si chiude alla linguetta
  const UT = 0.45;
  const taglio = (u) => (u > UT ? Infinity : ySu(u) - 0.04 + tabella([[0, 1.5], [0.12, 1.44], [0.26, 1.36], [0.38, 1.32], [UT, 1.36]], u));
  return { Z0, L, eH, eT, W, hw, fondo, ySu, SP, H, N, zOf, uOf, P, quota, taglio, UT };
}

// camoscio: peluria fine a puntini, macchie morbide più scure e più chiare (il pelo spazzolato in versi diversi)
function telaCamoscio(THREE) {
  const t = tela(THREE, 512, 512, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
    const r = rnd(41);
    for (let i = 0; i < 70; i++) {
      const x = r() * w, y = r() * h, R = 20 + r() * 60, g = c.createRadialGradient(x, y, 0, x, y, R), sc = r() < 0.5;
      g.addColorStop(0, sc ? 'rgba(0,0,0,0.09)' : 'rgba(255,255,255,0.0)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fillRect(x - R, y - R, 2 * R, 2 * R);
    }
    for (let i = 0; i < 26000; i++) { const v = r(); c.fillStyle = v < 0.5 ? `rgba(0,0,0,${0.05 + 0.08 * r()})` : `rgba(255,255,255,${0.05 + 0.07 * r()})`; c.fillRect(r() * w, r() * h, 1.4, 1.4); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2);
  return t;
}

// para: bolle e fossette della gomma naturale (mappa di rilievo) e venature di miele più chiare e più scure
function telaPara(THREE) {
  const r = rnd(77);
  const col = tela(THREE, 512, 256, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, R = 6 + r() * 26; const g = c.createRadialGradient(x, y, 0, x, y, R);
      g.addColorStop(0, r() < 0.5 ? 'rgba(120,70,20,0.18)' : 'rgba(255,240,210,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - R, y - R, 2 * R, 2 * R); }
  });
  const bump = tela(THREE, 512, 256, (c, w, h) => {
    c.fillStyle = '#808080'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { const x = r() * w, y = r() * h, R = 2 + r() * 7; const g = c.createRadialGradient(x, y, 0, x, y, R);
      g.addColorStop(0, r() < 0.6 ? '#d8d8d8' : '#3a3a3a'); g.addColorStop(1, 'rgba(128,128,128,0)'); c.fillStyle = g; c.fillRect(x - R, y - R, 2 * R, 2 * R); }
  });
  bump.colorSpace = THREE.NoColorSpace;
  for (const t of [col, bump]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1); }
  return { col, bump };
}

function scarpa(THREE, d, mat) {
  const F = formaWallabee(), corpo = new THREE.Group();
  const { camoscio, cuciture, fodera, laccio, para } = mat;

  // tomaia: griglia con UV, poi si toglie l'apertura del collo
  const NU = 200, NT = 100, pos = [], uv = [], v = new THREE.Vector3();
  for (let i = 0; i <= NU; i++) for (let j = 0; j <= NT; j++) { F.P(i / NU, (j / NT) * PI, v); pos.push(v.x, v.y, v.z); uv.push(i / NU, j / NT); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const id = (i, j) => i * (NT + 1) + j, tutti = [];
  for (let i = 0; i < NU; i++) for (let j = 0; j < NT; j++) tutti.push([id(i, j), id(i + 1, j), id(i, j + 1)], [id(i + 1, j), id(i + 1, j + 1), id(i, j + 1)]);
  geo.setIndex(tutti.flat()); geo.computeVertexNormals();
  const nrm = geo.attributes.normal, giro = nrm.getY(id(Math.round(NU * 0.85), NT / 2)) < 0;
  const p = geo.attributes.position, resto = [];
  for (const t of tutti) {
    let y = 0, z = 0; for (const k of t) { y += p.getY(k) / 3; z += p.getZ(k) / 3; }
    if (y > F.taglio(F.uOf(z))) continue;
    resto.push(giro ? [t[0], t[2], t[1]] : t);
  }
  if (giro) for (let k = 0; k < nrm.count; k++) nrm.setXYZ(k, -nrm.getX(k), -nrm.getY(k), -nrm.getZ(k));
  geo.setIndex(resto.flat());
  corpo.add(ombre(new THREE.Mesh(geo, camoscio)), new THREE.Mesh(geo, fodera));

  // bordo del collo rifinito (bisezione dal centro dell'apertura), e il buio dentro la scarpa
  const zc = F.zOf(0.24), bordo = [];
  for (let k = 0; k < 140; k++) {
    const f = (k / 140) * 2 * PI, dx = cos(f), dz = sin(f); let a = 0, b = 2.4;
    for (let it = 0; it < 30; it++) { const m = (a + b) / 2, z = zc + dz * m; if (F.quota(dx * m, z) > F.taglio(F.uOf(z))) a = m; else b = m; }
    const z = zc + dz * a; bordo.push(new THREE.Vector3(dx * a, Math.min(F.taglio(F.uOf(z)), F.quota(dx * a, z)) + 0.01, z));
  }
  corpo.add(ombre(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bordo, true), 180, 0.05, 10, true), cuciture)));
  const buio = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(bordo.map((q) => new THREE.Vector2(q.x, -q.z))), 1), new THREE.MeshStandardMaterial({ color: '#1a120c', roughness: 1 }));
  buio.rotation.x = -PI / 2; buio.position.y = F.ySu(0.2) + 0.55; corpo.add(buio);

  // cucitura verticale dietro al tallone (le due metà del quartiere si chiudono lì)
  const dietro = []; for (let k = 0; k <= 16; k++) { const y = F.ySu(0) + 0.05 + (F.taglio(0) - F.ySu(0) - 0.1) * (k / 16); let z = F.Z0; for (let it = 0; it < 40; it++) { if (F.quota(0, z) < y) z += 0.004; else break; } dietro.push(new THREE.Vector3(0, y, z - 0.012)); }
  corpo.add(ombre(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(dietro), 30, 0.035, 8, false), cuciture)));

  const normale = (x, z) => { const e = 0.01, dx = (F.quota(x + e, z) - F.quota(x - e, z)) / (2 * e), dz = (F.quota(x, z + e) - F.quota(x, z - e)) / (2 * e); return new THREE.Vector3(-dx, 1, -dz).normalize(); };
  const sulla = (x, z, su = 0) => new THREE.Vector3(x, F.quota(x, z) + su, z);

  // il GREMBIULE del mocassino: la U che parte dalla gola, gira attorno alla punta e torna. Bordo rialzato (il cordone
  // della cucitura a mano) e i punti di filo a cavallo, uno ogni 0,13
  const zT = F.zOf(0.5), zF = F.zOf(0.955), U = [];
  const larg = (a, z) => { const c = cos(a); return -Math.sign(c) * Math.abs(c) ** 0.75 * Math.min(0.7 * F.W(F.uOf(z)), 0.8 * F.hw(F.uOf(z))); };
  for (let k = 0; k <= 60; k++) {
    const a = (k / 60) * PI, z = zT + (zF - zT) * Math.pow(sin(a), 0.4), x = larg(a, z);
    U.push(sulla(x, z, 0.02));
  }
  const curvaU = new THREE.CatmullRomCurve3(U);
  corpo.add(ombre(new THREE.Mesh(new THREE.TubeGeometry(curvaU, 160, 0.06, 10, false), camoscio)));
  const punto = new THREE.CapsuleGeometry(0.018, 0.07, 3, 6), lu = curvaU.getLength(), tg = new THREE.Vector3(), pt = new THREE.Vector3();
  for (let s = 0.02; s < 0.99; s += 0.13 / lu) {
    curvaU.getPointAt(s, pt); curvaU.getTangentAt(s, tg);
    const n = normale(pt.x, pt.z), lato = new THREE.Vector3().crossVectors(tg, n).normalize();
    const m = new THREE.Mesh(punto, cuciture); m.position.copy(pt).addScaledVector(n, 0.045);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), lato); corpo.add(m);
  }
  // il grembiule è un pezzo cucito sopra: una pelle appena più chiara e un filo più alta dentro la U
  const gr = new THREE.BufferGeometry(), gp = [], gi = [], NS = 60, NR = 14;
  for (let k = 0; k <= NS; k++) { const a = (k / NS) * PI, z = zT + (zF - zT) * Math.pow(sin(a), 0.4);
    for (let j = 0; j <= NR; j++) { const f = j / NR, x = larg(a, z) * (1 - f); gp.push(x, F.quota(x, z) + 0.018 + 0.02 * sin(f * PI), z); } }
  for (let k = 0; k < NS; k++) for (let j = 0; j < NR; j++) { const a = k * (NR + 1) + j; gi.push(a, a + 1, a + NR + 1, a + 1, a + NR + 2, a + NR + 1); }
  gr.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3)); gr.setIndex(gi); gr.computeVertexNormals();
  corpo.add(ombre(new THREE.Mesh(gr, mat.grembiule)));

  // linguetta: esce dalla gola sopra il grembiule e sale fino sopra il bordo del collo
  const zA = F.zOf(0.56), zB = F.zOf(0.4), giu = [];
  for (let k = 0; k <= 20; k++) { const z = zA + (zB - zA) * (k / 20); giu.push(new THREE.Vector3(0, F.quota(0, z) + 0.05, z)); }
  const yL = F.quota(0, zB); giu.push(new THREE.Vector3(0, yL + 0.12, zB - 0.08), new THREE.Vector3(0, yL + 0.22, zB - 0.16));
  const via = new THREE.CatmullRomCurve3(giu), lingua = new THREE.BufferGeometry(), lp = [], li = [], NL = 50, NW = 12, WL = 0.36;
  for (let i = 0; i <= NL; i++) { const c = via.getPoint(i / NL); for (let j = 0; j <= NW; j++) { const x = -WL + (2 * WL * j) / NW, r = x / WL; lp.push(x, c.y - 0.06 * r * r, c.z); } }
  for (let i = 0; i < NL; i++) for (let j = 0; j < NW; j++) { const a = i * (NW + 1) + j; li.push(a, a + NW + 1, a + 1, a + 1, a + NW + 1, a + NW + 2); }
  lingua.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); lingua.setIndex(li); lingua.computeVertexNormals();
  corpo.add(ombre(new THREE.Mesh(lingua, mat.lingua)));

  // due occhielli per lato (forati nel camoscio, senza anelli di metallo: solo il buco col bordo) e i lacci di cuoio
  const buco = new THREE.CircleGeometry(0.05, 16), nero = new THREE.MeshStandardMaterial({ color: '#160e08', roughness: 1 });
  const orlo = new THREE.TorusGeometry(0.06, 0.018, 6, 18), occ = { s: [], d: [] };
  const metti = (x, z) => { const n = normale(x, z), c = sulla(x, z, 0.012), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
    const h = new THREE.Mesh(buco, nero); h.position.copy(c).addScaledVector(n, 0.004); h.quaternion.copy(q); corpo.add(h);
    const o = new THREE.Mesh(orlo, cuciture); o.position.copy(c); o.quaternion.copy(q); corpo.add(o); return { c, n }; };
  for (const [u, x] of [[0.535, 0.4], [0.475, 0.43]]) { occ.s.push(metti(-x, F.zOf(u))); occ.d.push(metti(x, F.zOf(u))); }
  const tubo = (pts, r = 0.032) => ombre(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, r, 6, false), laccio));
  const ponte = (a, b, su = 0.06) => corpo.add(tubo([a.c, a.c.clone().add(b.c).multiplyScalar(0.5).addScaledVector(a.n.clone().add(b.n).normalize(), su), b.c]));
  ponte(occ.s[0], occ.d[0]); ponte(occ.s[0], occ.d[1], 0.1); ponte(occ.d[0], occ.s[1], 0.1);
  const n1 = occ.s[1].n.clone().add(occ.d[1].n).normalize(), top = occ.s[1].c.clone().add(occ.d[1].c).multiplyScalar(0.5).addScaledVector(n1, 0.1);
  corpo.add(tubo([occ.s[1].c, top]), tubo([occ.d[1].c, top]));
  const avanti = new THREE.Vector3(0, -n1.z, n1.y).normalize();
  for (const s of [-1, 1]) {                                  // fiocco: due anse e due capi che cadono sul grembiule
    const X = new THREE.Vector3(s, 0, 0);
    corpo.add(tubo([top, top.clone().addScaledVector(X, 0.22).addScaledVector(n1, 0.14), top.clone().addScaledVector(X, 0.42).addScaledVector(n1, 0.05).addScaledVector(avanti, 0.06),
      top.clone().addScaledVector(X, 0.24).addScaledVector(avanti, 0.12), top], 0.034));
    const capo = [top, top.clone().addScaledVector(X, 0.12).addScaledVector(n1, 0.06).addScaledVector(avanti, 0.25), sulla(s * 0.24, F.zOf(0.62), 0.06), sulla(s * 0.3, F.zOf(0.67), 0.04)];
    corpo.add(tubo(capo, 0.03));
  }
  const nodo = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), laccio); nodo.position.copy(top); corpo.add(nodo);

  // SUOLA DI PARA: un blocco spesso color miele, che sborda un filo dalla tomaia, con la cucitura sul bordo in alto
  const Zs = F.Z0 - 0.1, Ze = F.Z0 + F.L + 0.08;
  const ws = (z, extraW) => { const u = cl(F.uOf(z)), cH = z < Zs + 0.75 ? Math.sqrt(Math.max(0, 1 - ((Zs + 0.75 - z) / 0.75) ** 2)) : 1;
    const cT = z > Ze - 1.5 ? Math.sqrt(Math.max(0, 1 - ((z - (Ze - 1.5)) / 1.5) ** 2)) : 1; return (F.W(u) + extraW) * Math.max(0.05, cH) * Math.max(0.05, cT); };
  const sagoma = (extraW) => { const s = new THREE.Shape(), M = 120;
    for (let k = 0; k <= M; k++) { const z = Zs + (Ze - Zs) * (k / M); s[k ? 'lineTo' : 'moveTo'](ws(z, extraW), -z); }
    for (let k = M; k >= 0; k--) { const z = Zs + (Ze - Zs) * (k / M); s.lineTo(-ws(z, extraW), -z); } return s; };
  const piega = (g2, y0f, y1f) => { g2.rotateX(-PI / 2); const sp = g2.attributes.position;
    let lo = Infinity, hi = -Infinity; for (let k = 0; k < sp.count; k++) { lo = Math.min(lo, sp.getY(k)); hi = Math.max(hi, sp.getY(k)); }
    for (let k = 0; k < sp.count; k++) { const u = cl(F.uOf(sp.getZ(k))), yn = (sp.getY(k) - lo) / (hi - lo), y0 = y0f(u), y1 = y1f(u); sp.setY(k, F.fondo(u) + y0 + yn * (y1 - y0)); }
    // UV cilindriche (angolo attorno, altezza): la para ha le bolle anche sui fianchi
    const uvs = g2.attributes.uv; for (let k = 0; k < sp.count; k++) uvs.setXY(k, (Math.atan2(sp.getX(k), sp.getZ(k)) / PI + 1) * 3.5, sp.getY(k) * 2.2);
    g2.computeVertexNormals(); return g2; };
  corpo.add(ombre(new THREE.Mesh(piega(new THREE.ExtrudeGeometry(sagoma(0.1), { depth: 1, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 5, curveSegments: 4 }), () => 0.06, () => F.SP - 0.08), para)));
  // il bordo dove la tomaia è cucita sulla para: un cordino di camoscio e la cucitura a punti
  const giroS = [], NG = 160; for (let k = 0; k < NG; k++) { const a = (k / NG) * 2 * PI, z = (Zs + Ze) / 2 + ((Ze - Zs) / 2) * 0.999 * Math.cos(a); giroS.push(new THREE.Vector3(Math.sign(Math.sin(a)) * ws(z, 0.03) * Math.min(1, Math.abs(Math.sin(a)) * 6), F.ySu(cl(F.uOf(z))) - 0.02, z)); }
  corpo.add(ombre(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(giroS, true), 200, 0.045, 8, true), mat.guardolo)));

  return { corpo, F };
}

function wallabee(THREE, d) {
  const g = new THREE.Group();
  const col = d.colore || '#c68b4e', tinta = d.tinta || '#3f6fd8';
  const telaC = telaCamoscio(THREE), tp = telaPara(THREE);
  const camoscio = new THREE.MeshPhysicalMaterial({ color: col, map: telaC, roughness: 1, sheen: 1, sheenRoughness: 0.55, sheenColor: new THREE.Color(tono(col, 0.35)) });
  const grembiule = camoscio.clone(); grembiule.color = new THREE.Color(tono(col, 0.05));
  const lingua = camoscio.clone(); lingua.color = new THREE.Color(tono(col, -0.06));
  const mat = {
    camoscio, grembiule, lingua,
    cuciture: new THREE.MeshStandardMaterial({ color: tono(col, -0.38), roughness: 0.9 }),
    guardolo: new THREE.MeshPhysicalMaterial({ color: tono(col, -0.12), map: telaC, roughness: 1, sheen: 0.8, sheenColor: new THREE.Color(tono(col, 0.3)) }),
    fodera: new THREE.MeshStandardMaterial({ color: '#e8d6b8', roughness: 0.9, side: THREE.BackSide }),
    laccio: new THREE.MeshStandardMaterial({ color: '#6a3f20', roughness: 0.55 }),
    para: new THREE.MeshPhysicalMaterial({ color: '#d79b4f', map: tp.col, bumpMap: tp.bump, bumpScale: 2.2, roughness: 0.62, clearcoat: 0.25, clearcoatRoughness: 0.6, sheen: 0.3, sheenColor: new THREE.Color('#ffd9a0') }),
  };
  const uno = scarpa(THREE, d, mat), lista = [uno.corpo];
  g.add(uno.corpo);
  if (d.paio) { const due = uno.corpo.clone(); due.userData.dx = 1.15; due.userData.dz = -0.5; due.userData.ry = -0.12; g.add(due); lista.push(due); uno.corpo.userData.dx = -1.05; uno.corpo.userData.ry = 0.06; }
  const tinti = [camoscio, grembiule, lingua, mat.guardolo], base = tinti.map((m) => m.color.clone()), cuc0 = mat.cuciture.color.clone();
  const cT = new THREE.Color(tinta), cTc = new THREE.Color(tono(tinta, -0.4)), lampo = new THREE.Color('#ffffff');
  return {
    gruppo: g, punto: new THREE.Vector3(d.paio ? 0 : 0, d.mira ?? -0.6, 0.3),   // mira sotto la scarpa: sta nel terzo alto, sopra i sottotitoli 3D
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.rotation.y = d.ry ?? 0; g.scale.setScalar(d.scala || 1);
      let dy = 0, sy = 1 + 0.012 * sin(t * 2.2), ry = 0.06 * sin(t * 0.7), tin = 0, fl = 0;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'salta' && k < 0.75) {
          if (k < 0.1) sy *= 1 - 1.2 * k;
          else if (k < 0.6) { const v = (k - 0.1) / 0.5; dy = 1.5 * sin(v * PI); sy *= 1 + 0.08 * sin(v * PI); }
          else sy *= 1 - 0.12 * sin(((k - 0.6) / 0.15) * PI);
        }
        if (a.fai === 'gira') ry += 2 * PI * easeBack(Math.min(1, k / 0.8));
        if (a.fai === 'tingi') { tin = Math.max(tin, easeOut(cl(k / 0.45))); fl = Math.max(fl, k < 0.5 ? sin((k / 0.5) * PI) : 0); if (k < 0.35) sy *= 1 + 0.1 * sin((k / 0.35) * PI); }
      }
      tinti.forEach((m, i) => { m.color.copy(base[i]).lerp(i === 3 ? cTc : cT, tin).lerp(lampo, 0.55 * fl); m.sheenColor.copy(m.color).lerp(lampo, 0.35); });
      mat.cuciture.color.copy(cuc0).lerp(cTc, tin);
      for (const c of lista) {
        c.position.set(c.userData.dx || 0, dy, c.userData.dz || 0); c.rotation.set(0, ry + (c.userData.ry || 0), 0);
        c.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy));
      }
    },
  };
}

export const COSTRUISCI_CLARKS = { wallabee };
