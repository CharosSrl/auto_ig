// PRESET blocchi — oggetti della storia delle Dr. Martens (2026-12-02): modellati DETTAGLIATI, non a cubetti
// (Antonio 2026-11-30: "se si parla di un oggetto, quell'oggetto deve essere preciso, perfetto").
//   anfibio  lo stivaletto a 8 occhielli (tipo 1460): tomaia di pelle lucida (bordeaux di default), colletto imbottito,
//            linguetta che spunta, 8 occhielli per lato coi lacci incrociati e il fiocco, suola spessa a righine coi
//            bordi, guardolo con la cucitura gialla, linguetta dietro il tallone a strisce (senza scritte né logo).
//            paio: true → due stivali affiancati.  fai: gira | salta | aria (la suola diventa trasparente e mostra le
//            camere d'aria, lo stivale molleggia) | calpesta (si schiaccia a terra due volte)
//   sci      un paio di sci di legno con attacchi e due racchette.  fai: vola (saltano per aria girando) | scivola
// Tomaia: griglia parametrica come le Crocs (sezione a superellisse, più squadrata nel gambale), aperta in alto.
import { plastica, tono, tela } from './geometria.js';
import { easeOut, easeInOut, easeBack } from './pose.js';

const cl = (x) => Math.min(1, Math.max(0, x));
const sin = Math.sin, cos = Math.cos, PI = Math.PI;
const tempo = (x, d = 0) => (x && typeof x.al === 'number' ? x.al : d);
const liscio = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const tabella = (tab, u) => { for (let i = 1; i < tab.length; i++) if (u <= tab[i][0]) { const [u0, v0] = tab[i - 1], [u1, v1] = tab[i]; return v0 + (v1 - v0) * (u - u0) / (u1 - u0); } return tab[tab.length - 1][1]; };
const ombre = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

// --- la forma dello stivale: u lungo il piede (0 tallone, 1 punta), th attorno alla sezione ---
function formaAnfibio() {
  const Z0 = -1.75, L = 4.5, SPS = 0.5;                                     // tallone a z=-1.75, punta a z=+2.75
  const eH = (u) => (u < 0.15 ? Math.sqrt(Math.max(0, 1 - ((0.15 - u) / 0.15) ** 2)) : 1);
  const eT = (u) => (u > 0.68 ? Math.sqrt(Math.max(0, 1 - ((u - 0.68) / 0.32) ** 2)) : 1);   // punta tonda e piena
  const W = (u) => 0.74 + 0.17 * liscio(0.25, 0.66, u) - 0.03 * liscio(0.85, 1, u);
  const hw = (u) => W(u) * eH(u) * eT(u);
  const fondo = (u) => 0.18 * liscio(0.76, 1, u) ** 1.8;                    // la punta della suola sale un filo
  const ySu = (u) => fondo(u) + SPS;
  // altezza della tomaia sopra la suola: gambale alto, collo del piede in discesa, puntale tondo
  const H = (u) => tabella([[0, 2.95], [0.33, 2.95], [0.4, 2.78], [0.48, 2.2], [0.58, 1.5], [0.68, 1.18], [0.8, 1.04], [1, 0.95]], u) * (0.4 + 0.6 * eT(u));
  const N = (u) => tabella([[0, 4.2], [0.36, 4.2], [0.6, 2.6], [1, 2.3]], u);   // gambale squadrato, punta tonda
  const zOf = (u) => Z0 + L * u, uOf = (z) => (z - Z0) / L;
  const P = (u, th, v) => { const c = cos(th), s = sin(th), n = N(u); return v.set(hw(u) * Math.sign(c) * Math.abs(c) ** (2 / n), ySu(u) - 0.04 + H(u) * Math.abs(s) ** (2 / n), zOf(u)); };
  const quota = (x, z) => {
    const u = cl(uOf(z)), h = hw(u), n = N(u);
    if (Math.abs(x) >= h) return ySu(u) - 0.04;
    return ySu(u) - 0.04 + H(u) * (1 - (Math.abs(x) / Math.max(h, 1e-4)) ** n) ** (1 / n);
  };
  const COLLO = SPS - 0.04 + 2.95 - 0.17;                                  // dove è tagliato il gambale
  return { Z0, L, SPS, eH, eT, W, hw, fondo, ySu, H, N, zOf, uOf, P, quota, COLLO };
}

function stivale(THREE, col) {
  const F = formaAnfibio(), corpo = new THREE.Group();
  const pelle = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.34, metalness: 0, clearcoat: 0.85, clearcoatRoughness: 0.18 });
  const fodera = new THREE.MeshStandardMaterial({ color: '#2a201c', roughness: 0.9, side: THREE.BackSide });
  const scuro = new THREE.MeshPhysicalMaterial({ color: tono(col, -0.25), roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.25 });

  // tomaia: griglia completa, poi si toglie il "tetto" del gambale (l'apertura per il piede)
  const NU = 220, NT = 110, pos = [], v = new THREE.Vector3();
  for (let i = 0; i <= NU; i++) for (let j = 0; j <= NT; j++) { F.P(i / NU, (j / NT) * PI, v); pos.push(v.x, v.y, v.z); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const id = (i, j) => i * (NT + 1) + j, tutti = [];
  for (let i = 0; i < NU; i++) for (let j = 0; j < NT; j++) tutti.push([id(i, j), id(i + 1, j), id(i, j + 1)], [id(i + 1, j), id(i + 1, j + 1), id(i, j + 1)]);
  geo.setIndex(tutti.flat()); geo.computeVertexNormals();
  const nrm = geo.attributes.normal, giro = nrm.getY(id(Math.round(NU * 0.85), NT / 2)) < 0;   // normali verso fuori
  const p = geo.attributes.position, resto = [];
  for (const t of tutti) {
    let y = 0, z = 0; for (const k of t) { y += p.getY(k) / 3; z += p.getZ(k) / 3; }
    if (y > F.COLLO && F.uOf(z) < 0.46) continue;
    resto.push(giro ? [t[0], t[2], t[1]] : t);
  }
  if (giro) for (let k = 0; k < nrm.count; k++) nrm.setXYZ(k, -nrm.getX(k), -nrm.getY(k), -nrm.getZ(k));
  geo.setIndex(resto.flat());
  corpo.add(ombre(new THREE.Mesh(geo, pelle)), new THREE.Mesh(geo, fodera));

  // colletto imbottito: segue il bordo del taglio (trovato per bisezione sulla quota)
  const zc = F.zOf(0.19), bordo = [];
  for (let k = 0; k < 120; k++) {
    const f = (k / 120) * 2 * PI, dx = cos(f), dz = sin(f); let a = 0, b = 2.6;
    for (let it = 0; it < 30; it++) { const m = (a + b) / 2; if (F.quota(dx * m, zc + dz * m) > F.COLLO) a = m; else b = m; }
    bordo.push(new THREE.Vector3(dx * a, F.COLLO + 0.02, zc + dz * a));
  }
  const curvaBordo = new THREE.CatmullRomCurve3(bordo, true);
  corpo.add(ombre(new THREE.Mesh(new THREE.TubeGeometry(curvaBordo, 160, 0.13, 12, true), scuro)));
  const fori = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(bordo.map((q) => new THREE.Vector2(q.x, -q.z))), 1), new THREE.MeshStandardMaterial({ color: '#120d0b', roughness: 1 }));
  fori.rotation.x = -PI / 2; fori.position.y = F.COLLO - 0.35; corpo.add(fori);   // il buio dentro lo stivale

  // linguetta: striscia sopra il collo del piede, che spunta dal colletto davanti
  const zA = F.zOf(0.745), zB = F.zOf(0.41), giu = [];
  for (let k = 0; k <= 20; k++) { const z = zA + (zB - zA) * (k / 20); giu.push(new THREE.Vector3(0, F.quota(0, z) + 0.03, z)); }
  giu.push(new THREE.Vector3(0, F.COLLO + 0.12, zB - 0.06), new THREE.Vector3(0, F.COLLO + 0.36, zB - 0.16));
  const via = new THREE.CatmullRomCurve3(giu);
  const lingua = new THREE.BufferGeometry(), lp = [], li = [], NL = 60, NW = 10, WL = 0.36;
  for (let i = 0; i <= NL; i++) { const c = via.getPoint(i / NL); for (let j = 0; j <= NW; j++) { const x = -WL + (2 * WL * j) / NW, r = x / WL;
    const su = c.y > F.COLLO ? 0 : F.quota(x, c.z) - F.quota(0, c.z);                   // sul piede segue la tomaia
    const fine = liscio(0.8, 1, i / NL), xr = x * (1 - 0.35 * fine * fine), punta = 0.1 * fine * fine * r * r;   // punta tonda
    lp.push(xr, c.y + su - 0.04 * r * r * (c.y > F.COLLO ? 1 : 0) - punta + 0.005, c.z); } }
  for (let i = 0; i < NL; i++) for (let j = 0; j < NW; j++) { const a = i * (NW + 1) + j; li.push(a, a + NW + 1, a + 1, a + 1, a + NW + 1, a + NW + 2); }
  lingua.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); lingua.setIndex(li); lingua.computeVertexNormals();
  const matLingua = pelle.clone(); matLingua.side = THREE.DoubleSide; corpo.add(ombre(new THREE.Mesh(lingua, matLingua)));

  // occhielli: 8 per lato sui due lembi, con la normale della superficie
  const occ = { s: [], d: [] }, metallo = plastica(THREE, '#3a3532', { metalness: 0.75, roughness: 0.3 });
  const normale = (x, z) => { const e = 0.01, dx = (F.quota(x + e, z) - F.quota(x - e, z)) / (2 * e), dz = (F.quota(x, z + e) - F.quota(x, z - e)) / (2 * e); return new THREE.Vector3(-dx, 1, -dz).normalize(); };
  const anello = new THREE.TorusGeometry(0.06, 0.024, 8, 20), buco = new THREE.CircleGeometry(0.045, 16), nero = plastica(THREE, '#0c0a09');
  for (let i = 0; i < 8; i++) {
    const z = F.zOf(0.715 - i * 0.042);
    for (const [lato, lista] of [[-1, occ.s], [1, occ.d]]) {
      const x = lato * (0.4 - i * 0.008), n = normale(x, z), c = new THREE.Vector3(x, F.quota(x, z) + 0.012, z);
      const r = new THREE.Mesh(anello, metallo); r.position.copy(c); r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); corpo.add(r);
      const h = new THREE.Mesh(buco, nero); h.position.copy(c).addScaledVector(n, 0.004); h.quaternion.copy(r.quaternion); corpo.add(h);
      lista.push({ c, n });
    }
  }
  // lacci incrociati, una barretta in fondo, fiocco in cima
  const matLaccio = plastica(THREE, '#1b1512', { roughness: 0.85 });
  const laccio = (pts, r = 0.032) => corpo.add(ombre(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, r, 6, false), matLaccio)));
  const ponte = (a, b) => { const m = a.c.clone().add(b.c).multiplyScalar(0.5).addScaledVector(a.n.clone().add(b.n).normalize(), 0.07); laccio([a.c, m, b.c]); };
  ponte(occ.s[0], occ.d[0]);
  for (let i = 0; i < 7; i++) { ponte(occ.s[i], occ.d[i + 1]); ponte(occ.d[i], occ.s[i + 1]); }
  const top = occ.s[7].c.clone().add(occ.d[7].c).multiplyScalar(0.5).addScaledVector(occ.s[7].n, 0.08);
  laccio([occ.s[7].c, top]); laccio([occ.d[7].c, top]);
  const n7 = occ.s[7].n, avanti = new THREE.Vector3(0, -n7.z, n7.y).normalize().multiplyScalar(-1);   // giù lungo il collo del piede
  for (const s of [-1, 1]) {
    const X = new THREE.Vector3(s, 0, 0);
    laccio([top, top.clone().addScaledVector(X, 0.22).addScaledVector(n7, 0.16), top.clone().addScaledVector(X, 0.42).addScaledVector(n7, 0.06).addScaledVector(avanti, -0.08),
      top.clone().addScaledVector(X, 0.24).addScaledVector(avanti, -0.12), top], 0.036);                                      // asola
    laccio([top, top.clone().addScaledVector(X, 0.1).addScaledVector(n7, 0.1).addScaledVector(avanti, 0.2),
      top.clone().addScaledVector(X, 0.16 + 0.04 * s).addScaledVector(n7, 0.08).addScaledVector(avanti, 0.55)], 0.03);         // codino
  }
  const nodo = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), matLaccio); nodo.position.copy(top); corpo.add(nodo);

  // suola spessa a righine: sagoma un filo più larga della tomaia, estrusa e piegata con la punta che sale
  const Zs = F.Z0 - 0.1, Ze = F.Z0 + F.L + 0.1;
  const ws = (z, extra) => { const u = cl(F.uOf(z)), cH = z < Zs + 0.78 ? Math.sqrt(Math.max(0, 1 - ((Zs + 0.78 - z) / 0.78) ** 2)) : 1;
    const cT = z > Ze - 1.5 ? Math.sqrt(Math.max(0, 1 - ((z - (Ze - 1.5)) / 1.5) ** 2)) : 1; return (F.W(u) + extra) * Math.max(0.05, cH) * Math.max(0.05, cT); };
  const sagoma = (extra) => { const s = new THREE.Shape(), M = 100;
    for (let k = 0; k <= M; k++) { const z = Zs + (Ze - Zs) * (k / M); s[k ? 'lineTo' : 'moveTo'](ws(z, extra), -z); }
    for (let k = M; k >= 0; k--) { const z = Zs + (Ze - Zs) * (k / M); s.lineTo(-ws(z, extra), -z); } return s; };
  const piega = (g2, y0, y1) => { g2.rotateX(-PI / 2); const sp = g2.attributes.position;
    let lo = Infinity, hi = -Infinity; for (let k = 0; k < sp.count; k++) { lo = Math.min(lo, sp.getY(k)); hi = Math.max(hi, sp.getY(k)); }
    for (let k = 0; k < sp.count; k++) { const u = cl(F.uOf(sp.getZ(k))), yn = (sp.getY(k) - lo) / (hi - lo); sp.setY(k, F.fondo(u) + y0 + yn * (y1 - y0)); }
    g2.computeVertexNormals(); return g2; };
  const righe = tela(THREE, 64, 64, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#7a7a7a'; for (let y = 3; y < h; y += 11) c.fillRect(0, y, w, 3); });
  righe.wrapS = righe.wrapT = THREE.RepeatWrapping; righe.repeat.set(2, 1);
  const matSuola = new THREE.MeshStandardMaterial({ color: '#2b2623', roughness: 0.72, map: righe, transparent: true, opacity: 1 });
  const suola = ombre(new THREE.Mesh(piega(new THREE.ExtrudeGeometry(sagoma(0.1), { depth: 1, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 3, curveSegments: 4 }), 0, F.SPS - 0.13), matSuola));
  corpo.add(suola);
  // guardolo (il bordino sopra la suola) con la cucitura gialla
  corpo.add(ombre(new THREE.Mesh(piega(new THREE.ExtrudeGeometry(sagoma(0.13), { depth: 1, bevelEnabled: false, curveSegments: 4 }), F.SPS - 0.13, F.SPS - 0.02), new THREE.MeshStandardMaterial({ color: '#241c17', roughness: 0.6 }))));
  const punti = [];
  { const M = 400; for (let k = 0; k < M; k++) { const f = k / M, lato = f < 0.5 ? 1 : -1, ff = f < 0.5 ? f * 2 : (1 - f) * 2, z = Zs + 0.06 + (Ze - Zs - 0.12) * ff;
    punti.push(new THREE.Vector3(lato * Math.max(0, ws(z, 0.13) - 0.06), F.fondo(cl(F.uOf(z))) + F.SPS - 0.015, z)); } }
  const giroCucitura = new THREE.CatmullRomCurve3(punti, true), lunga = giroCucitura.getLength(), passo = 0.11, nPunti = Math.floor(lunga / passo);
  const cuc = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 0.025, 0.07), plastica(THREE, '#f2c02e', { roughness: 0.55 }), nPunti);
  const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), su = new THREE.Vector3(0, 0, 1);
  for (let k = 0; k < nPunti; k++) { const f = k / nPunti, pt = giroCucitura.getPointAt(f), tg = giroCucitura.getTangentAt(f); tg.y = 0; tg.normalize();
    q.setFromUnitVectors(su, tg); mm.compose(pt, q, new THREE.Vector3(1, 1, 1)); cuc.setMatrixAt(k, mm); }
  corpo.add(cuc);

  // linguetta dietro il tallone: nera con i bordi gialli (niente scritte)
  const yb = F.COLLO, zb = F.Z0;
  const viaT = new THREE.CatmullRomCurve3([[0, yb - 0.55, zb - 0.02], [0, yb - 0.1, zb - 0.05], [0, yb + 0.25, zb - 0.06], [0, yb + 0.36, zb + 0.06], [0, yb + 0.2, zb + 0.18], [0, yb - 0.12, zb + 0.18]].map((a) => new THREE.Vector3(...a)));
  const fascia = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w, -h); s.lineTo(w, -h); s.lineTo(w, h); s.lineTo(-w, h); s.closePath(); return s; };
  corpo.add(ombre(new THREE.Mesh(new THREE.ExtrudeGeometry(fascia(0.17, 0.03), { steps: 50, extrudePath: viaT, bevelEnabled: false }), plastica(THREE, '#f2c02e'))));
  corpo.add(new THREE.Mesh(new THREE.ExtrudeGeometry(fascia(0.1, 0.042), { steps: 50, extrudePath: viaT, bevelEnabled: false }), plastica(THREE, '#151312')));

  // camere d'aria dentro la suola (si vedono solo con "aria")
  const bolle = [], matBolla = plastica(THREE, '#bfe8ff', { transparent: true, opacity: 0.85, roughness: 0.15, emissive: '#5ab4e8', emissiveIntensity: 1.1 });
  for (let z = Zs + 0.45; z < Ze - 0.35; z += 0.34) for (let x = -0.9; x <= 0.9; x += 0.34) {
    const xx = x + ((Math.round((z - Zs) / 0.34) % 2) ? 0.17 : 0);
    if (Math.abs(xx) < ws(z, 0.1) - 0.22) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), matBolla); b.userData.fuoriInquadratura = true;
      b.position.set(xx, F.fondo(cl(F.uOf(z))) + (F.SPS - 0.13) / 2, z); b.scale.setScalar(0.001); b.visible = false; corpo.add(b); bolle.push(b);
    }
  }
  return { corpo, F, matSuola, bolle };
}

function anfibio(THREE, d) {
  const g = new THREE.Group(), col = d.colore || '#7a1e21';
  const uno = stivale(THREE, col), lista = [uno.corpo];
  g.add(uno.corpo);
  if (d.paio) { const due = uno.corpo.clone(); due.userData.dx = 2.35; due.userData.ry = -0.18; g.add(due); lista.push(due); uno.corpo.userData.dx = -0.15; }
  return {
    gruppo: g, punto: new THREE.Vector3(d.paio ? 0.9 : 0, 1.7, 0.3),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.rotation.y = d.ry ?? 0; g.scale.setScalar(d.scala || 1);
      let dy = 0, sy = 1 + 0.012 * sin(t * 2.2), ry = 0.06 * sin(t * 0.9), rx = 0, aria = 0;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'salta' && k < 0.75) {
          if (k < 0.1) sy *= 1 - 1.2 * k;                                        // anticipazione
          else if (k < 0.6) { const v = (k - 0.1) / 0.5; dy = 2.2 * sin(v * PI); sy *= 1 + 0.08 * sin(v * PI); }
          else sy *= 1 - 0.12 * sin(((k - 0.6) / 0.15) * PI);                    // atterraggio
        }
        if (a.fai === 'gira') ry += 2 * PI * easeBack(Math.min(1, k / 0.7));
        if (a.fai === 'calpesta' && k < 1.0) sy *= 1 - 0.13 * Math.max(0, sin(k * 2 * PI * 2));
        if (a.fai === 'aria') {
          const durata = a.durata ?? 2.2;
          const e = k < 0.3 ? easeOut(k / 0.3) : k < durata ? 1 : 1 - easeInOut((k - durata) / 0.4);
          aria = Math.max(aria, cl(e));
          dy += 0.9 * cl(e); rx -= 0.5 * cl(e);                                 // si alza e si inclina: la suola si vede
          if (k > 0.3 && k < durata) sy *= 1 - 0.07 * Math.max(0, sin((k - 0.3) * 8));   // molleggia sull'aria
        }
      }
      lista.forEach((c, i) => {
        c.position.set(c.userData.dx || 0, dy, 0); c.rotation.set(rx, ry + (c.userData.ry || 0), 0);
        c.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy));
      });
      uno.matSuola.opacity = 1 - 0.72 * aria; uno.matSuola.depthWrite = aria < 0.05;
      uno.bolle.forEach((b, i) => { const s = aria * (0.85 + 0.15 * sin(t * 7 + i)); b.visible = s > 0.01; b.scale.set(s, s * 0.7, s); });
      // le bolle del secondo stivale (clonate) seguono le stesse scale: sono gli stessi oggetti clonati in ordine
      if (lista[1]) { let i = 0; lista[1].traverse((m) => { if (m.userData.fuoriInquadratura && m.isMesh) { const b = uno.bolle[i++]; if (b) { m.visible = b.visible; m.scale.copy(b.scale); } } }); }
    },
  };
}

// --- gli sci: due assi di legno con la punta piegata, attacchi, e due racchette ---
function sci(THREE, d) {
  const g = new THREE.Group(), corpo = new THREE.Group(); g.add(corpo);
  const legno = new THREE.MeshPhysicalMaterial({ color: d.colore || '#c8432f', roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.2 });
  const bordo = plastica(THREE, '#efe6d2', { roughness: 0.5 }), met = plastica(THREE, '#b9bcc2', { metalness: 0.8, roughness: 0.25 });
  const L = 6.4;
  const asse = () => {
    const ge = new THREE.BoxGeometry(0.34, 0.07, L, 1, 1, 60), ps = ge.attributes.position;
    for (let k = 0; k < ps.count; k++) { const z = ps.getZ(k), f = cl((z - (L / 2 - 1.0)) / 1.0);
      ps.setY(k, ps.getY(k) + 0.55 * f * f - 0.03 * cos((z / L) * PI)); ps.setX(k, ps.getX(k) * (1 - 0.35 * f * f)); }
    ge.computeVertexNormals(); return ge;
  };
  const sg = asse();
  for (const s of [-1, 1]) {
    const a = new THREE.Group(); a.position.x = s * 0.32; corpo.add(a);
    a.add(ombre(new THREE.Mesh(sg, legno)));
    const filo = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.075, L - 1.2), bordo); filo.position.set(0, 0.005, -0.5); a.add(filo);
    const att = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.9), plastica(THREE, '#222428', { roughness: 0.5 })); att.position.set(0, 0.1, -0.3); a.add(ombre(att));
    const leva = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.3), met); leva.position.set(0, 0.2, -0.85); leva.rotation.x = 0.3; a.add(leva);
  }
  const racchette = [];
  for (const s of [-1, 1]) {
    const r = new THREE.Group(); r.position.set(s * 1.1, 0.06, 0.4); r.rotation.set(PI / 2 - 0.05, 0, s * 0.1); corpo.add(r);
    const asta = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3.6, 10), met); asta.position.y = 0; r.add(ombre(asta));
    const man = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.5, 12), plastica(THREE, '#1d1d1f')); man.position.y = -1.85; r.add(man);
    const rot = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 6, 20), plastica(THREE, '#1d1d1f')); rot.rotation.x = PI / 2; rot.position.y = 1.5; r.add(rot);
    racchette.push(r);
  }
  return {
    gruppo: g, punto: new THREE.Vector3(0, 0.3, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.rotation.y = d.ry ?? 0; g.scale.setScalar(d.scala || 1);
      let dy = 0, dz = 0, rx = 0, rz = 0;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'scivola') dz += (a.dist ?? 4) * easeOut(Math.min(1, k / 0.9));
        if (a.fai === 'vola' && k < 1.2) { const v = k / 1.2; dy += 3.2 * sin(v * PI); rx += 2 * PI * easeInOut(v); rz += 0.5 * sin(v * PI); }
      }
      corpo.position.set(0, dy, dz); corpo.rotation.set(rx, 0, rz);
    },
  };
}

export const COSTRUISCI_SCARPE = { anfibio, sci };
