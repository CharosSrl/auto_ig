// PRESET blocchi — la scarpa da corsa della storia del "buco in più" (2026-12-04): modellata DETTAGLIATA, non a
// cubetti (Antonio 2026-11-30: "se si parla di un oggetto, quell'oggetto deve essere preciso, perfetto").
//   sneaker  scarpa da running bassa: tomaia in mesh traforata (texture), contrafforte del tallone e puntale di
//            rinforzo, colletto imbottito, linguetta imbottita che spunta, 6 occhielli per lato coi lacci incrociati
//            e il fiocco, + l'OCCHIELLO IN PIÙ in alto, staccato dagli altri (quello del "heel lock"), intersuola
//            alta bianca con il drop e la punta che sale, battistrada a spina di pesce. Niente logo.
//            colore / colore2 (rinforzi).  piede: true → un calzino bianco dentro (caviglia e tallone).
//            fai: gira | salta | scivola (il tallone esce e rientra a ogni passo, `volte`) | vescica (bollino rosso
//            che pulsa sul tallone) | brilla (l'occhiello in più si illumina) | asola (il laccio passa nell'occhiello
//            in più, fa l'asola e si incrocia: poi il tallone resta bloccato, niente più scivola) | suda (gocce di
//            sudore scendono sui fianchi e fanno la pozza sotto; 2026-12-08) | puzza (gas verde dal collo della scarpa)
//            `sudata: true` / `puzzolente: true` = già così dall'inizio
//            `sporca: true` (2026-12-09) = fango secco sui bordi e sulla punta, intersuola e lacci ingrigiti
import { plastica, tono, tela } from './geometria.js';
import { easeOut, easeInOut, easeBack } from './pose.js';
import { effettiScarpa } from './oggetti3d_puzza.js';

const cl = (x) => Math.min(1, Math.max(0, x));
const sin = Math.sin, cos = Math.cos, PI = Math.PI;
const tempo = (x, d = 0) => (x && typeof x.al === 'number' ? x.al : d);
const liscio = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const tabella = (tab, u) => { for (let i = 1; i < tab.length; i++) if (u <= tab[i][0]) { const [u0, v0] = tab[i - 1], [u1, v1] = tab[i]; return v0 + (v1 - v0) * (u - u0) / (u1 - u0); } return tab[tab.length - 1][1]; };
const ombre = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

// --- la forma: u lungo il piede (0 tallone, 1 punta), th attorno alla sezione (0 = lato +x giù, PI = lato -x giù) ---
function formaCorsa() {
  const Z0 = -1.7, L = 4.4;
  const eH = (u) => (u < 0.13 ? Math.sqrt(Math.max(0, 1 - ((0.13 - u) / 0.13) ** 2)) : 1);
  const eT = (u) => (u > 0.7 ? Math.sqrt(Math.max(0, 1 - ((u - 0.7) / 0.3) ** 2)) : 1);
  const W = (u) => 0.6 + 0.26 * liscio(0.15, 0.68, u) - 0.05 * liscio(0.85, 1, u);
  const hw = (u) => W(u) * eH(u) * eT(u);
  const fondo = (u) => 0.3 * liscio(0.74, 1, u) ** 1.7;                    // la punta sale (rocker)
  const mid = (u) => 0.46 + 0.2 * (1 - liscio(0.25, 0.75, u));             // intersuola: più alta al tallone (drop)
  const ySu = (u) => fondo(u) + mid(u);
  // altezza della tomaia sopra l'intersuola: tallone, collo del piede in discesa, punta bassa
  const H = (u) => tabella([[0, 1.14], [0.3, 1.14], [0.42, 1.1], [0.52, 1.0], [0.64, 0.85], [0.78, 0.67], [0.9, 0.55], [1, 0.5]], u) * (0.45 + 0.55 * eT(u));
  const N = (u) => tabella([[0, 3.2], [0.4, 3.0], [0.7, 2.4], [1, 2.2]], u);
  const zOf = (u) => Z0 + L * u, uOf = (z) => (z - Z0) / L;
  const P = (u, th, v) => { const c = cos(th), s = sin(th), n = N(u); return v.set(hw(u) * Math.sign(c) * Math.abs(c) ** (2 / n), ySu(u) - 0.03 + H(u) * Math.abs(s) ** (2 / n), zOf(u)); };
  const quota = (x, z) => {
    const u = cl(uOf(z)), h = hw(u), n = N(u);
    if (Math.abs(x) >= h) return ySu(u) - 0.03;
    return ySu(u) - 0.03 + H(u) * (1 - (Math.abs(x) / Math.max(h, 1e-4)) ** n) ** (1 / n);
  };
  // il taglio del collo: più alto dietro (tallone), basso ai lati della caviglia; davanti finisce alla linguetta
  const UT = 0.46;
  const taglio = (u) => (u > UT ? Infinity : ySu(u) - 0.03 + tabella([[0, 1.04], [0.1, 0.99], [0.24, 0.8], [0.36, 0.78], [UT, 0.84]], u));
  return { Z0, L, eH, eT, W, hw, fondo, mid, ySu, H, N, zOf, uOf, P, quota, taglio, UT };
}

// la tomaia in mesh: colori e trafori disegnati su una tela (u in orizzontale, th in verticale)
function telaTomaia(THREE, col, col2, sporca = 0) {
  return tela(THREE, 1024, 512, (c, w, h) => {
    c.fillStyle = col; c.fillRect(0, 0, w, h);
    // traforo a nido d'ape
    c.fillStyle = tono(col, -0.32);
    for (let y = 4, r = 0; y < h; y += 9, r++) for (let x = (r % 2) * 5; x < w; x += 10) { c.beginPath(); c.ellipse(x, y, 2.6, 2.2, 0, 0, 2 * PI); c.fill(); }
    // sella laterale (rinforzo morbido dai lacci all'intersuola), simmetrica sui due lati
    c.fillStyle = tono(col, 0.22);
    for (const lato of [0, 1]) {
      c.beginPath(); const y0 = lato ? h * 0.97 : h * 0.03, y1 = lato ? h * 0.66 : h * 0.34, s = lato ? -1 : 1;
      c.moveTo(w * 0.44, y0); c.bezierCurveTo(w * 0.5, y1 - s * 10, w * 0.6, y1 - s * 30, w * 0.7, y1);
      c.lineTo(w * 0.74, y1 + s * 6); c.bezierCurveTo(w * 0.66, y1 + s * 30, w * 0.58, y0 + s * 40, w * 0.56, y0); c.closePath(); c.fill();
    }
    // contrafforte del tallone e puntale: il colore dei rinforzi, bordo curvo
    c.fillStyle = col2;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(w * 0.15, 0); c.bezierCurveTo(w * 0.19, h * 0.15, w * 0.12, h * 0.32, w * 0.07, h * 0.5);
    c.bezierCurveTo(w * 0.12, h * 0.68, w * 0.19, h * 0.85, w * 0.15, h); c.lineTo(0, h); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(w, 0); c.lineTo(w * 0.86, 0); c.bezierCurveTo(w * 0.9, h * 0.2, w * 0.93, h * 0.35, w * 0.95, h * 0.5);
    c.bezierCurveTo(w * 0.93, h * 0.65, w * 0.9, h * 0.8, w * 0.86, h); c.lineTo(w, h); c.closePath(); c.fill();
    // cuciture lungo i rinforzi
    c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 2; c.setLineDash([7, 6]);
    c.beginPath(); c.moveTo(w * 0.15 + 8, 0); c.bezierCurveTo(w * 0.19 + 8, h * 0.15, w * 0.12 + 8, h * 0.32, w * 0.07 + 8, h * 0.5);
    c.bezierCurveTo(w * 0.12 + 8, h * 0.68, w * 0.19 + 8, h * 0.85, w * 0.15 + 8, h); c.stroke();
    // strisce catarifrangenti sul tallone
    c.setLineDash([]); c.fillStyle = 'rgba(235,240,245,0.85)';
    c.fillRect(w * 0.01, h * 0.44, w * 0.06, h * 0.035); c.fillRect(w * 0.01, h * 0.525, w * 0.06, h * 0.035);
    if (sporca) fango(c, w, h, sporca);
  });
}

// scarpa sporca (2026-12-09, reel del colloquio): fango secco lungo il bordo basso e sulla punta, schizzi, aloni grigi
// e pieghe scure sulla punta. Seme fisso: la stessa scarpa in ogni fotogramma.
function fango(c, w, h, k) {
  let sm = 11; const r = () => ((sm = (sm * 16807) % 2147483647) / 2147483647);
  const macchia = (x, y, rx, ry, col, a) => {
    c.globalAlpha = a; c.fillStyle = col; c.beginPath();
    for (let i = 0; i <= 14; i++) { const an = (i / 14) * 2 * PI, q = 0.65 + 0.45 * r(); c.lineTo(x + cos(an) * rx * q, y + sin(an) * ry * q); }
    c.closePath(); c.fill();
  };
  // alone grigio diffuso (polvere) su tutta la tomaia
  for (let i = 0; i < 40 * k; i++) macchia(r() * w, r() * h, 30 + r() * 60, 20 + r() * 40, '#6b6152', 0.10);
  // fango lungo i due bordi bassi (vicino all'intersuola) e più fitto sulla punta
  for (const lato of [0, 1]) for (let i = 0; i < 70 * k; i++) {
    const x = Math.pow(r(), 0.7) * w, bordo = lato ? h - r() * h * 0.16 : r() * h * 0.16;
    const punta = x > w * 0.75 ? 1.5 : 1;
    macchia(x, bordo, (10 + r() * 26) * punta, 6 + r() * 14, r() < 0.5 ? '#5a4330' : '#7a5d3e', 0.55 + 0.35 * r());
  }
  for (let i = 0; i < 26 * k; i++) macchia(w * (0.82 + r() * 0.18), r() * h, 14 + r() * 30, 10 + r() * 24, '#4e3a28', 0.5);
  // schizzi piccoli più in alto
  for (let i = 0; i < 120 * k; i++) macchia(r() * w, r() * h, 2 + r() * 5, 2 + r() * 4, '#4a3624', 0.7);
  // pieghe scure sulla punta (la scarpa è vecchia)
  c.globalAlpha = 0.45; c.strokeStyle = '#3b2f24'; c.lineWidth = 3;
  for (let i = 0; i < 6; i++) { const y = h * (0.25 + 0.1 * i); c.beginPath(); c.moveTo(w * 0.74, y); c.quadraticCurveTo(w * 0.78, y + 14, w * 0.82, y - 6); c.stroke(); }
  c.globalAlpha = 1;
}

function scarpa(THREE, d) {
  const F = formaCorsa(), corpo = new THREE.Group();
  const col = d.colore || '#2c6bed', col2 = d.colore2 || '#16203a';
  const tomaia = new THREE.MeshStandardMaterial({ map: telaTomaia(THREE, col, col2, d.sporca ? 1 : 0), roughness: d.sporca ? 0.9 : 0.78 });
  const fodera = new THREE.MeshStandardMaterial({ color: tono(col2, 0.1), roughness: 0.95, side: THREE.BackSide });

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
  corpo.add(ombre(new THREE.Mesh(geo, tomaia)), new THREE.Mesh(geo, fodera));

  // colletto imbottito sul bordo del taglio (bisezione)
  const zc = F.zOf(0.22), bordo = [];
  for (let k = 0; k < 140; k++) {
    const f = (k / 140) * 2 * PI, dx = cos(f), dz = sin(f); let a = 0, b = 2.4;
    for (let it = 0; it < 30; it++) { const m = (a + b) / 2, z = zc + dz * m; if (F.quota(dx * m, z) > F.taglio(F.uOf(z))) a = m; else b = m; }
    const z = zc + dz * a; bordo.push(new THREE.Vector3(dx * a, Math.min(F.taglio(F.uOf(z)), F.quota(dx * a, z)) + 0.02, z));
  }
  const matColletto = new THREE.MeshStandardMaterial({ color: col2, roughness: 0.85 });
  const curvaBordo = new THREE.CatmullRomCurve3(bordo, true);
  corpo.add(ombre(new THREE.Mesh(new THREE.TubeGeometry(curvaBordo, 180, 0.11, 12, true), matColletto)));
  const buio = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(bordo.map((q) => new THREE.Vector2(q.x, -q.z))), 1), new THREE.MeshStandardMaterial({ color: '#0e1016', roughness: 1 }));
  buio.rotation.x = -PI / 2; buio.position.y = F.ySu(0.2) + 0.35; corpo.add(buio);
  // linguetta del tallone (per infilarla), alta dietro
  const tab = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.32, 6, 12), matColletto);
  tab.position.set(0, F.taglio(0) + 0.08, F.Z0 + 0.04); tab.rotation.x = -0.25; tab.scale.set(1.3, 0.6, 0.45); corpo.add(ombre(tab));

  // linguetta imbottita: dal collo del piede fino sopra il colletto
  const zA = F.zOf(0.79), zB = F.zOf(0.42), giu = [];
  for (let k = 0; k <= 20; k++) { const z = zA + (zB - zA) * (k / 20); giu.push(new THREE.Vector3(0, F.quota(0, z) + 0.04, z)); }
  const yL = F.quota(0, zB);
  giu.push(new THREE.Vector3(0, yL + 0.16, zB - 0.1), new THREE.Vector3(0, yL + 0.3, zB - 0.2));
  const via = new THREE.CatmullRomCurve3(giu);
  const lingua = new THREE.BufferGeometry(), lp = [], li = [], NL = 60, NW = 12, WL = 0.4;
  for (let i = 0; i <= NL; i++) { const c = via.getPoint(i / NL); for (let j = 0; j <= NW; j++) { const x = -WL + (2 * WL * j) / NW, r = x / WL;
    const fine = liscio(0.86, 1, i / NL), xr = x * (1 - 0.18 * fine * fine), punta = 0.1 * fine * fine * r * r;
    lp.push(xr, c.y - 0.07 * r * r - punta + 0.08 * (1 - r * r) * liscio(0.6, 0.9, i / NL), c.z); } }
  for (let i = 0; i < NL; i++) for (let j = 0; j < NW; j++) { const a = i * (NW + 1) + j; li.push(a, a + NW + 1, a + 1, a + 1, a + NW + 1, a + NW + 2); }
  lingua.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); lingua.setIndex(li); lingua.computeVertexNormals();
  corpo.add(ombre(new THREE.Mesh(lingua, new THREE.MeshStandardMaterial({ color: tono(col, 0.12), roughness: 0.8, side: THREE.DoubleSide }))));

  // occhielli: 6 per lato sulla fascia di rinforzo + l'occhiello in più, staccato in alto
  const normale = (x, z) => { const e = 0.01, dx = (F.quota(x + e, z) - F.quota(x - e, z)) / (2 * e), dz = (F.quota(x, z + e) - F.quota(x, z - e)) / (2 * e); return new THREE.Vector3(-dx, 1, -dz).normalize(); };
  const matRinf = plastica(THREE, col2, { roughness: 0.55 }), nero = plastica(THREE, '#07080b');
  const anello = new THREE.TorusGeometry(0.055, 0.022, 8, 20), buco = new THREE.CircleGeometry(0.045, 16);
  const occ = { s: [], d: [] }, extra = [], luci = [];
  const metti = (x, z, grande) => {
    const n = normale(x, z), c = new THREE.Vector3(x, F.quota(x, z) + 0.012, z), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
    const r = new THREE.Mesh(anello, matRinf); r.position.copy(c); r.quaternion.copy(q); if (grande) r.scale.setScalar(1.15); corpo.add(r);
    const h = new THREE.Mesh(buco, nero); h.position.copy(c).addScaledVector(n, 0.004); h.quaternion.copy(q); corpo.add(h);
    return { c, n, q };
  };
  for (let i = 0; i < 6; i++) {
    const z = F.zOf(0.755 - i * 0.046);
    occ.s.push(metti(-(0.34 - i * 0.004), z)); occ.d.push(metti(0.34 - i * 0.004, z));
  }
  const matLuce = new THREE.MeshStandardMaterial({ color: '#ffe066', emissive: '#ffcf1a', emissiveIntensity: 0, transparent: true, opacity: 0, depthWrite: false });
  for (const s of [-1, 1]) {
    const e = metti(s * 0.47, F.zOf(0.47), true); extra.push(e);
    const l = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.04, 8, 28), matLuce); l.position.copy(e.c).addScaledVector(e.n, 0.01); l.quaternion.copy(e.q); corpo.add(l); luci.push(l);
  }
  // lacci: incrociati sui primi 6, poi due versioni della cima: fiocco normale / heel lock con l'asola
  const matLaccio = plastica(THREE, d.sporca ? '#c9bc9f' : '#f3f1ea', { roughness: 0.8 });
  const tubo = (pts, r = 0.033, chiuso = false) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, chiuso), 32, r, 6, chiuso), matLaccio);
  const ponte = (a, b, su = 0.07) => { const m = a.c.clone().add(b.c).multiplyScalar(0.5).addScaledVector(a.n.clone().add(b.n).normalize(), su); corpo.add(ombre(tubo([a.c, m, b.c]))); };
  ponte(occ.s[0], occ.d[0]);
  for (let i = 0; i < 5; i++) { ponte(occ.s[i], occ.d[i + 1]); ponte(occ.d[i], occ.s[i + 1]); }
  const fiocco = (g, top, n, avanti) => {
    for (const s of [-1, 1]) {
      const X = new THREE.Vector3(s, 0, 0);
      g.add(ombre(tubo([top, top.clone().addScaledVector(X, 0.2).addScaledVector(n, 0.16), top.clone().addScaledVector(X, 0.4).addScaledVector(n, 0.06).addScaledVector(avanti, -0.08),
        top.clone().addScaledVector(X, 0.22).addScaledVector(avanti, -0.12), top], 0.035)));
      g.add(ombre(tubo([top, top.clone().addScaledVector(X, 0.1).addScaledVector(n, 0.1).addScaledVector(avanti, 0.2),
        top.clone().addScaledVector(X, 0.15 + 0.05 * s).addScaledVector(n, 0.07).addScaledVector(avanti, 0.6)], 0.03)));
    }
    const nodo = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 8), matLaccio); nodo.position.copy(top); g.add(nodo);
  };
  const a5 = occ.s[5], b5 = occ.d[5], n5 = a5.n.clone().add(b5.n).normalize(), avanti5 = new THREE.Vector3(0, -n5.z, n5.y).normalize().multiplyScalar(-1);
  // cima normale: i due capi salgono al centro e fanno il fiocco
  const normaleG = new THREE.Group(); corpo.add(normaleG);
  const top = a5.c.clone().add(b5.c).multiplyScalar(0.5).addScaledVector(n5, 0.08);
  normaleG.add(ombre(tubo([a5.c, top]))); normaleG.add(ombre(tubo([b5.c, top])));
  fiocco(normaleG, top, n5, avanti5);
  // heel lock: ogni capo sale nell'occhiello in più dello stesso lato (asola), poi passa nell'asola dell'altro lato
  const asolaG = new THREE.Group(); asolaG.visible = false; corpo.add(asolaG);
  const pezzi = [], asole = [];
  for (const [a, e] of [[a5, extra[0]], [b5, extra[1]]]) {
    const dentro = new THREE.Vector3(-Math.sign(a.c.x), 0, 0);
    const m1 = a.c.clone().lerp(e.c, 0.5).addScaledVector(a.n, 0.3).addScaledVector(dentro, 0.1);
    const anse = tubo([a.c, m1, e.c], 0.034); pezzi.push(anse); asolaG.add(ombre(anse));
    asole.push(m1);
  }
  const C = top.clone().addScaledVector(avanti5, -0.3).addScaledVector(n5, 0.32);       // il nodo nuovo, più in alto
  for (const [da, verso] of [[asole[0], asole[1]], [asole[1], asole[0]]]) {
    const croce = tubo([da, da.clone().lerp(verso, 0.5).addScaledVector(n5, 0.12), C], 0.033); pezzi.push(croce); asolaG.add(ombre(croce));
  }
  const fG = new THREE.Group(); asolaG.add(fG); fiocco(fG, C, n5, avanti5); fG.scale.setScalar(0.001);
  const fGpos = C.clone(); fG.position.copy(fGpos); fG.children.forEach((m) => m.position.sub(fGpos));

  // intersuola alta in schiuma bianca, battistrada scuro sotto
  const Zs = F.Z0 - 0.12, Ze = F.Z0 + F.L + 0.08;
  const ws = (z, extraW) => { const u = cl(F.uOf(z)), cH = z < Zs + 0.7 ? Math.sqrt(Math.max(0, 1 - ((Zs + 0.7 - z) / 0.7) ** 2)) : 1;
    const cT = z > Ze - 1.4 ? Math.sqrt(Math.max(0, 1 - ((z - (Ze - 1.4)) / 1.4) ** 2)) : 1; return (F.W(u) + extraW) * Math.max(0.05, cH) * Math.max(0.05, cT); };
  const sagoma = (extraW) => { const s = new THREE.Shape(), M = 110;
    for (let k = 0; k <= M; k++) { const z = Zs + (Ze - Zs) * (k / M); s[k ? 'lineTo' : 'moveTo'](ws(z, extraW), -z); }
    for (let k = M; k >= 0; k--) { const z = Zs + (Ze - Zs) * (k / M); s.lineTo(-ws(z, extraW), -z); } return s; };
  const piega = (g2, y0f, y1f) => { g2.rotateX(-PI / 2); const sp = g2.attributes.position;
    let lo = Infinity, hi = -Infinity; for (let k = 0; k < sp.count; k++) { lo = Math.min(lo, sp.getY(k)); hi = Math.max(hi, sp.getY(k)); }
    for (let k = 0; k < sp.count; k++) { const u = cl(F.uOf(sp.getZ(k))), yn = (sp.getY(k) - lo) / (hi - lo), y0 = y0f(u), y1 = y1f(u); sp.setY(k, F.fondo(u) + y0 + yn * (y1 - y0)); }
    g2.computeVertexNormals(); return g2; };
  const schiuma = new THREE.MeshPhysicalMaterial({ color: d.sporca ? '#b9ab8e' : '#f4f2ec', roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.5 });
  corpo.add(ombre(new THREE.Mesh(piega(new THREE.ExtrudeGeometry(sagoma(0.14), { depth: 1, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.07, bevelSegments: 4, curveSegments: 4 }), () => 0.13, (u) => F.mid(u) - 0.02), schiuma)));
  // una scanalatura colorata a metà intersuola
  const fascia = new THREE.Mesh(piega(new THREE.ExtrudeGeometry(sagoma(0.215), { depth: 1, bevelEnabled: false, curveSegments: 4 }), (u) => 0.3 + 0.08 * (1 - liscio(0.25, 0.75, u)), (u) => 0.34 + 0.08 * (1 - liscio(0.25, 0.75, u))), plastica(THREE, tono(col, -0.1)));
  corpo.add(fascia);
  const tread = tela(THREE, 128, 128, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#555'; c.lineWidth = 7;
    for (let y = -16; y < h + 16; y += 16) { c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= w; x += 16) c.lineTo(x, y + ((x / 16) % 2 ? 9 : 0)); c.stroke(); } });
  tread.wrapS = tread.wrapT = THREE.RepeatWrapping; tread.repeat.set(1.5, 5);
  corpo.add(ombre(new THREE.Mesh(piega(new THREE.ExtrudeGeometry(sagoma(0.13), { depth: 1, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.04, bevelSegments: 2, curveSegments: 4 }), () => 0, () => 0.12),
    new THREE.MeshStandardMaterial({ color: '#4a4d57', roughness: 0.9, map: tread }))));

  // il calzino dentro (facoltativo): caviglia che esce dal colletto e tallone, su un perno vicino alla punta
  let piede = null, vescica = null;
  if (d.piede) {
    piede = new THREE.Group(); const perno = new THREE.Vector3(0, F.ySu(0.8) + 0.25, F.zOf(0.8)); piede.position.copy(perno); corpo.add(piede);
    const maglia = tela(THREE, 64, 128, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#e6e6e2'; for (let x = 0; x < w; x += 6) c.fillRect(x, 0, 3, h); });
    const calza = new THREE.MeshStandardMaterial({ color: '#f6f5f1', roughness: 0.95, map: maglia });
    const loc = (x, y, z) => new THREE.Vector3(x, y, z).sub(perno);
    const zt = F.zOf(0.2), yt = F.ySu(0.2);
    // caviglia: calzino fino al polsino, poi la gamba che sfuma nel nulla (niente taglio netto)
    const pr = []; for (let k = 0; k <= 16; k++) { const t = k / 16; pr.push(new THREE.Vector2(0.4 + 0.03 * sin(t * PI) - 0.04 * t, t * 1.25)); }
    const cav = new THREE.Mesh(new THREE.LatheGeometry(pr, 32), calza); cav.position.copy(loc(0, yt + 0.25, zt + 0.1)); cav.rotation.x = 0.12; cav.scale.set(1, 1, 1.12); piede.add(ombre(cav));
    const polsino = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.045, 10, 32), calza); polsino.rotation.x = PI / 2; polsino.position.set(0, 1.25, 0); cav.add(polsino);
    const sfuma = tela(THREE, 8, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#000'); gr.addColorStop(0.75, '#fff'); gr.addColorStop(1, '#fff'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
    sfuma.colorSpace = THREE.NoColorSpace;
    const pg = []; for (let k = 0; k <= 12; k++) { const t = k / 12; pg.push(new THREE.Vector2(0.34 + 0.05 * t, 1.22 + t * 1.3)); }
    const gamba = new THREE.Mesh(new THREE.LatheGeometry(pg, 32), new THREE.MeshStandardMaterial({ color: d.pelle || '#d8a47f', roughness: 0.7, transparent: true, alphaMap: sfuma, depthWrite: false }));
    gamba.userData.fuoriInquadratura = true; cav.add(gamba);   // la camera inquadra la scarpa, non la gamba che sfuma
    const tallone = new THREE.Mesh(new THREE.SphereGeometry(0.5, 28, 18), calza); tallone.scale.set(1.0, 1.0, 1.15); tallone.position.copy(loc(0, yt + 0.42, F.Z0 + 0.62)); piede.add(tallone);
    const avampiede = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 16), calza); avampiede.scale.set(1.2, 0.7, 2.4); avampiede.position.copy(loc(0, F.ySu(0.6) + 0.35, F.zOf(0.55))); piede.add(avampiede);
    vescica = new THREE.Mesh(new THREE.SphereGeometry(0.21, 20, 12), new THREE.MeshStandardMaterial({ color: '#e0323a', emissive: '#ff2a2a', emissiveIntensity: 0, transparent: true, opacity: 0, roughness: 0.4, depthWrite: false }));
    vescica.position.copy(loc(0, yt + 0.42 + 0.38, F.Z0 + 0.62 - 0.4)); vescica.rotation.x = -0.9; vescica.scale.set(1.2, 1, 0.35); piede.add(vescica);
  }
  return { corpo, normaleG, asolaG, pezzi, fG, luci, matLuce, piede, vescica };
}

function sneaker(THREE, d) {
  const g = new THREE.Group(), s = scarpa(THREE, d), fx = effettiScarpa(THREE, formaCorsa());
  g.add(s.corpo); g.add(fx.g);
  const tot = s.pezzi.map((m) => m.geometry.index.count);
  return {
    gruppo: g, punto: new THREE.Vector3(0, d.mira ?? -0.9, 0.3),     // mira sotto la scarpa: la scarpa sta nel terzo alto, sopra i sottotitoli 3D
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.rotation.y = d.ry ?? 0; g.scale.setScalar(d.scala || 1);
      let dy = 0, sy = 1 + 0.01 * sin(t * 2.4), ry = 0.05 * sin(t * 0.8), rx = 0, alza = 0, ves = 0, luce = 0, asola = -1, bloccato = false;
      let suda = d.sudata ? 1 : 0, puzza = d.puzzolente ? 1 : 0;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'salta' && k < 0.75) {
          if (k < 0.1) sy *= 1 - 1.2 * k;
          else if (k < 0.6) { const v = (k - 0.1) / 0.5; dy = 1.6 * sin(v * PI); sy *= 1 + 0.08 * sin(v * PI); }
          else sy *= 1 - 0.12 * sin(((k - 0.6) / 0.15) * PI);
        }
        if (a.fai === 'gira') ry += 2 * PI * easeBack(Math.min(1, k / 0.8));
        if (a.fai === 'asola') { asola = Math.max(asola, k); bloccato = bloccato || k > 0.9; }
        if (a.fai === 'scivola') {                                   // il tallone esce e ricade a ogni passo
          const per = a.periodo ?? 0.5, n = a.volte ?? 5, c = k / per;
          if (c < n) alza = Math.max(alza, Math.max(0, sin(c * PI)) ** 0.7);
        }
        if (a.fai === 'suda') suda = Math.max(suda, easeOut(Math.min(1, k / 0.5)));
        if (a.fai === 'puzza') puzza = Math.max(puzza, easeOut(Math.min(1, k / 0.6)));
        if (a.fai === 'vescica') ves = Math.max(ves, easeOut(Math.min(1, k / 0.35)));
        if (a.fai === 'brilla' && k < (a.durata ?? 2.0)) luce = Math.max(luce, Math.min(1, k / 0.15) * (0.6 + 0.4 * sin(k * 12)));
      }
      alza = Math.max(alza, 0.75 * ves);                            // con la vescica il tallone resta su: si vede
      if (bloccato) alza = 0;
      // laccio: l'asola si disegna mentre la voce lo dice, poi uno strattone e il fiocco nuovo
      const r = asola < 0 ? 0 : easeInOut(Math.min(1, asola / 0.8));
      s.normaleG.visible = asola < 0.05; s.asolaG.visible = asola >= 0.05;
      s.pezzi.forEach((m, i) => { const f = i < 2 ? cl(r * 2) : cl(r * 2 - 1); m.geometry.setDrawRange(0, Math.floor((tot[i] * f) / 6) * 6); });
      const fk = asola - 0.8; s.fG.scale.setScalar(fk < 0 ? 0.001 : 0.001 + easeBack(Math.min(1, fk / 0.3)));
      if (asola > 0.8 && asola < 1.1) sy *= 1 - 0.06 * sin(((asola - 0.8) / 0.3) * PI);                 // strattone
      s.matLuce.opacity = luce > 0 ? 0.6 + 0.4 * luce : 0; s.matLuce.emissiveIntensity = luce > 0 ? 3 + 3 * luce : 0; s.luci.forEach((l) => l.scale.setScalar(1 + 0.25 * luce));
      if (s.piede) s.piede.rotation.x = 0.15 * alza;
      if (s.vescica) { const pul = ves * (0.75 + 0.25 * sin(t * 9)); s.vescica.material.opacity = ves; s.vescica.material.emissiveIntensity = 1.6 * pul; s.vescica.scale.set(1.2 * (0.6 + 0.4 * ves), 0.6 + 0.4 * ves, 0.35); s.vescica.visible = ves > 0.01; }
      s.corpo.position.set(0, dy, 0); s.corpo.rotation.set(rx, ry, 0);
      fx.g.position.set(0, dy, 0); fx.g.rotation.set(rx, ry, 0); fx.aggiorna(suda, puzza, t);
      s.corpo.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy));
    },
  };
}

export const COSTRUISCI_CORSA = { sneaker };
