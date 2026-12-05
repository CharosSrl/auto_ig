// PRESET blocchi — oggetti della storia del piumino (2026-12-01): modellati DETTAGLIATI, non a cubetti
// (Antonio 2026-11-30: "se si parla di un oggetto, quell'oggetto deve essere preciso, perfetto").
//   piumino     giubbotto imbottito sulla gruccia di Cintre: canali trapuntati veri (uno per uno, gonfi), maniche
//               a segmenti, collo alto, zip con cursore, toppa tonda sulla manica (senza logo).
//               fai: gira | gonfia | sventola | indossa (verso: avatar → vola sul petto e ci sparisce dentro)
//   saccoAPelo  sacco a pelo a mummia trapuntato, con l'apertura del cappuccio e la zip sul fianco.  fai: srotola | salta
//   tenda       tenda a cupola con i paleria a croce (struttura telescopica), porta con la zip, tiranti e picchetti.
//               fai: monta (si alza da piegata) | trema
//   cartellino  cartellino del prezzo appeso a un filo (testo libero, default "€€€€").  fai: dondola
// Ogni superficie è una griglia parametrica (superficie()), non una somma di scatole.
import { plastica, tono, rnd, tela } from './geometria.js';
import { Scritta, Riempi } from './scritte.js';
import { easeOut, easeInOut, easeBack } from './pose.js';

const cl = (x) => Math.min(1, Math.max(0, x));
const sin = Math.sin, cos = Math.cos, PI = Math.PI;
const tempo = (x, d = 0) => (x && typeof x.al === 'number' ? x.al : d);
const fraz = (x) => x - Math.floor(x);
const sgnPow = (x, p) => Math.sign(x) * Math.abs(x) ** p;

// Griglia NU × NV di punti f(u, v, out) con u, v in [0, 1]; chiusaV = la v gira su sé stessa (tubo senza cucitura)
function superficie(THREE, NU, NV, f, { chiusaV = false } = {}) {
  const pos = [], uv = [], idx = [], v3 = new THREE.Vector3(), nv = chiusaV ? NV : NV + 1;
  for (let i = 0; i <= NU; i++) for (let j = 0; j < nv; j++) { f(i / NU, j / NV, v3); pos.push(v3.x, v3.y, v3.z); uv.push(i / NU, j / NV); }
  const id = (i, j) => i * nv + (chiusaV ? j % NV : j);
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) idx.push(id(i, j), id(i + 1, j), id(i, j + 1), id(i + 1, j), id(i + 1, j + 1), id(i, j + 1));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const nylon = (THREE, c, ex = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.32, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.22, ...ex });
const ombre = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

// la gruccia di Cintre (legno + gancio d'oro), come sulla maglietta
function gruccia(THREE, g, y = 1.12) {
  const legno = plastica(THREE, '#b9824a', { roughness: 0.45 }), oro = plastica(THREE, '#e0b64a', { metalness: 0.7, roughness: 0.25 });
  const arco = new THREE.CatmullRomCurve3([[-1.05, y - 0.22, 0], [-0.55, y + 0.02, 0], [0, y + 0.1, 0], [0.55, y + 0.02, 0], [1.05, y - 0.22, 0]].map((p) => new THREE.Vector3(...p)));
  g.add(ombre(new THREE.Mesh(new THREE.TubeGeometry(arco, 40, 0.09, 12, false), legno)));
  const gancio = new THREE.CatmullRomCurve3([[0, y + 0.1, 0], [0, y + 0.55, 0], [0.05, y + 0.8, 0], [0.24, y + 0.92, 0], [0.4, y + 0.82, 0], [0.4, y + 0.66, 0]].map((p) => new THREE.Vector3(...p)));
  g.add(ombre(new THREE.Mesh(new THREE.TubeGeometry(gancio, 32, 0.045, 8, false), oro)));
}

// --- il piumino ---
// Busto: 6 canali orizzontali per lato (la zip li divide in due), ognuno un "salsicciotto" con sezione a
// superellisse: gonfio al centro, schiacciato contro il vicino. Il primo canale segue la pendenza della spalla.
function piumino(THREE, d, mondo) {
  const g = new THREE.Group(), perno = new THREE.Group(), corpo = new THREE.Group(); g.add(perno); perno.add(corpo);
  const col = d.colore || '#22304e', mat = nylon(THREE, col), scuro = tono(col, -0.35);
  const Y0 = -1.3, YT = 0.86, N = 6, HZ = 0.4, GAP = 0.05;
  const hw = (y) => 0.98 - 0.05 * Math.exp(-(((y + 0.3) / 0.5) ** 2)) + 0.03 * cl((Y0 + 0.3 - y) / 0.3);   // vita appena stretta
  const spalla = (x) => 1.2 - 0.3 * Math.abs(x) ** 1.6;                                                          // la linea della spalla
  const bordi = Array.from({ length: N + 1 }, (_, i) => Y0 + ((YT - Y0) * i) / N);
  for (let i = 0; i < N; i++) for (const lato of [-1, 1]) {
    const ya = bordi[i], ultima = i === N - 1;
    const geo = superficie(THREE, 40, 28, (u, v, o) => {
      const yb0 = ultima ? null : bordi[i + 1];
      // x dal bordo della zip al fianco; agli estremi il canale si chiude tondo
      const xMax = hw(ya + 0.2), x = GAP + u * (xMax - GAP);
      const yb = ultima ? spalla(x) : yb0, yc = (ya + yb) / 2, hy = (yb - ya) / 2 + 0.015;
      const capo = Math.sqrt(cl(Math.min(u / 0.06, (1 - u) / 0.1)));              // chiusura tonda alle due punte
      // lo specchio (lato −1) inverte il verso delle facce: la v gira al contrario
      const a = 2 * PI * (lato > 0 ? 1 - v : v), rz = HZ * (0.55 + 0.45 * capo), ry = hy * (0.75 + 0.25 * capo);
      o.set(lato * x, yc + ry * sgnPow(cos(a), 0.55), rz * sgnPow(sin(a), 0.8));
    }, { chiusaV: true });
    corpo.add(ombre(new THREE.Mesh(geo, mat)));
  }
  // i fianchi tra davanti e dietro sono già chiusi dai salsicciotti; dentro un'anima scura che non fa vedere il vuoto
  const anima = new THREE.Mesh(new THREE.BoxGeometry(1.8, YT - Y0 + 0.2, 0.5), nylon(THREE, tono(col, -0.15))); anima.position.y = (YT + Y0) / 2; corpo.add(anima);

  // maniche: tubo a segmenti gonfi, dalla spalla al polsino (pendono un po' in fuori)
  for (const lato of [-1, 1]) {
    const S = new THREE.Vector3(lato * 0.9, 0.82, 0), C = new THREE.Vector3(lato * 1.55, -1.08, 0.08), ax = C.clone().sub(S), L = ax.length(); ax.normalize();
    const b1 = new THREE.Vector3(0, 0, 1).cross(ax).normalize(), b2 = ax.clone().cross(b1).normalize();
    const NS = 5;
    const geo = superficie(THREE, 90, 28, (u, v, o) => {
      const rb = 0.44 - 0.1 * u, seg = sin(PI * fraz(u * NS)) ** 0.5, capo = Math.sqrt(cl(u / 0.05));
      const r = rb * (0.83 + 0.17 * seg) * (0.7 + 0.3 * capo), a = 2 * PI * v;
      o.copy(S).addScaledVector(ax, u * L).addScaledVector(b1, r * cos(a)).addScaledVector(b2, r * sin(a) * 0.95);
    }, { chiusaV: true });
    corpo.add(ombre(new THREE.Mesh(geo, mat)));
    // polsino elastico a coste + buco della mano
    const pol = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 24, 1, true), plastica(THREE, scuro, { roughness: 0.9, side: THREE.DoubleSide, map: tela(THREE, 128, 16, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#9a9a9a'; for (let x = 0; x < w; x += 6) c.fillRect(x, 0, 3, h); }) }));
    pol.position.copy(C).addScaledVector(ax, 0.06); pol.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), ax); corpo.add(pol);
    const buco = new THREE.Mesh(new THREE.CircleGeometry(0.25, 24), plastica(THREE, '#0d0f14')); buco.position.copy(C).addScaledVector(ax, 0.15);
    buco.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), ax); corpo.add(buco);
    // la toppa tonda sulla manica sinistra di chi lo indossa (a destra per chi guarda): feltro, senza logo
    if (lato > 0) {
      const p = S.clone().addScaledVector(ax, L * 0.2), n = b1.clone().multiplyScalar(-1).add(new THREE.Vector3(0, 0, 0.9)).normalize();
      const toppa = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.04, 28), [plastica(THREE, '#f2f0ea'), plastica(THREE, '#f2f0ea', { map: tela(THREE, 128, 128, (c, w) => { c.fillStyle = '#f2f0ea'; c.fillRect(0, 0, w, w); c.strokeStyle = '#2a4fb0'; c.lineWidth = 14; c.beginPath(); c.arc(w / 2, w / 2, w / 2 - 10, 0, 7); c.stroke(); c.strokeStyle = '#d23a32'; c.lineWidth = 6; c.beginPath(); c.arc(w / 2, w / 2, w / 2 - 24, 0, 7); c.stroke(); }) }), plastica(THREE, '#f2f0ea')]);
      toppa.position.copy(p).addScaledVector(n, 0.42); toppa.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); corpo.add(toppa);
    }
  }
  // collo alto imbottito, aperto davanti per la zip
  const collo = superficie(THREE, 60, 20, (u, v, o) => {
    const f = 0.22 + u * (2 * PI - 0.44), a = 2 * PI * v, rr = 0.13 * (0.75 + 0.25 * Math.sqrt(cl(Math.min(u, 1 - u) / 0.05)));
    const rx = 0.44 + rr * 0.7 * cos(a), rzz = 0.36 + rr * 0.7 * cos(a);
    o.set(rx * sin(f), 1.36 + 0.2 * sin(a), rzz * cos(f));
  }, { chiusaV: true });
  corpo.add(ombre(new THREE.Mesh(collo, mat)));
  // zip: nastro scuro coi dentini, cursore e linguetta di metallo
  const dentini = tela(THREE, 32, 512, (c, w, h) => { c.fillStyle = '#1a1a1c'; c.fillRect(0, 0, w, h); c.fillStyle = '#8c8f96'; for (let y = 0; y < h; y += 8) { c.fillRect(6, y, 10, 4); c.fillRect(16, y + 4, 10, 4); } });
  const zip = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 2.75), plastica(THREE, '#ffffff', { map: dentini, metalness: 0.3, roughness: 0.4 }));
  zip.position.set(0, 0.07, 0.25); corpo.add(zip);
  const met = plastica(THREE, '#c9ccd2', { metalness: 0.85, roughness: 0.22 });
  const cursore = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.2, 0.07), met); cursore.position.set(0, 1.18, 0.33); corpo.add(cursore);
  const tiretto = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.26, 0.03), met); tiretto.position.set(0, 1.0, 0.37); corpo.add(tiretto);
  gruccia(THREE, perno, 1.12);

  const tmp = new THREE.Vector3(), da = new THREE.Vector3();
  return {
    gruppo: g, punto: new THREE.Vector3(0, 0.1, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 3.5, 0]; g.position.set(x, y, z); g.scale.setScalar(d.scala || 1);
      let ry = (d.ry ?? 0) + 0.2 * sin(t * 0.8), rz = 0.05 * sin(t * 1.3), dy = 0.12 * sin(t * 1.7), sc = 1, gx = 1, gz = 1;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'gira') ry += 2 * PI * easeBack(cl(k / 0.75));
        if (a.fai === 'sventola' && k < 1.6) rz += 0.3 * Math.exp(-k * 2) * sin(k * 14);
        if (a.fai === 'gonfia' && k < 1.2) { const s = 0.3 * Math.exp(-k * 4) * sin(k * 18) + (k < 0.12 ? 0.3 * (k / 0.12) : 0); gx += s * 0.6; gz += s; }
        if (a.fai === 'indossa' && a.verso && mondo.avatar(a.verso)) {
          const av = mondo.avatar(a.verso), e = easeInOut(cl(k / 0.55));
          av.root.updateMatrixWorld(true); av.testaMondo(tmp); tmp.y -= 1.6; tmp.z += 0.4;
          da.set(x, y, z); g.position.lerpVectors(da, tmp, e); g.position.y += 1.5 * sin(e * PI);
          sc = 1 - e; ry += 3 * e;
        }
      }
      corpo.scale.set(gx, 1 + (gx - 1) * 0.3, gz);
      perno.rotation.set(0, 0, rz); g.rotation.y = ry; g.position.y += dy * sc;
      g.scale.multiplyScalar(Math.max(0.001, sc));
    },
  };
}

// --- il sacco a pelo a mummia ---  lungo l'asse x: testa a -x, piedi a +x; trapuntato a canali trasversali
function saccoAPelo(THREE, d) {
  const g = new THREE.Group(), sacco = new THREE.Group(), corpo = new THREE.Group(); g.add(sacco); sacco.add(corpo);
  const col = d.colore || '#d0472f', mat = nylon(THREE, col, { roughness: 0.45, clearcoat: 0.35 }), L = 4.2;
  const larg = (u) => 0.62 + 0.24 * Math.sin(PI * cl(u / 0.5)) ** 0.6 * (u < 0.25 ? 1 : 1) - 0.36 * cl((u - 0.3) / 0.7) ** 1.2;
  const P = (u, v, o) => {
    const capo = Math.sqrt(cl(Math.min(u / 0.05, (1 - u) / 0.07)));
    const puff = u > 0.08 ? 0.93 + 0.07 * sin(PI * fraz((u - 0.08) * 10)) ** 0.5 : 1;
    const w = larg(u) * puff * (0.35 + 0.65 * capo), h = 0.3 * puff * (0.4 + 0.6 * capo), a = 2 * PI * v, s = sin(a);
    o.set(-L / 2 + u * L, h + (s > 0 ? h * 0.95 * s : h * 0.85 * s), w * cos(a));
  };
  corpo.add(ombre(new THREE.Mesh(superficie(THREE, 120, 32, P, { chiusaV: true }), mat)));
  // apertura del cappuccio: ovale scuro con il bordo e il cordino
  const buco = new THREE.Mesh(new THREE.CircleGeometry(1, 32), plastica(THREE, '#3a2a26', { roughness: 0.95 }));
  buco.scale.set(0.42, 0.3, 1); buco.position.set(-L / 2 + 0.42, 0.56, 0); buco.rotation.set(0, -PI / 2 + 0.0, 0); buco.rotateX(-0.95); corpo.add(buco);
  const bordo = new THREE.Mesh(new THREE.TorusGeometry(1, 0.08, 10, 40), mat); bordo.scale.set(0.42, 0.3, 1); bordo.position.copy(buco.position); bordo.quaternion.copy(buco.quaternion); corpo.add(bordo);
  const cord = plastica(THREE, '#f2f0ea');
  for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), cord); c.position.set(-L / 2 + 0.55, 0.62, s * 0.36); corpo.add(c); }
  // zip sul fianco (+z), dal petto ai piedi, che segue la superficie
  const pz = [], v3 = new THREE.Vector3();
  for (let k = 0; k <= 30; k++) { P(0.16 + (k / 30) * 0.74, 0.02, v3); pz.push(v3.clone().add(new THREE.Vector3(0, 0, 0.02))); }
  corpo.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pz), 60, 0.025, 6, false), plastica(THREE, '#1d1d1f')));
  // il rotolo (quando è ancora arrotolato)
  const rot = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.3, 28), mat); rot.rotation.x = PI / 2; rot.castShadow = true; g.add(rot);
  const cinghia = plastica(THREE, '#2a2a2e');
  for (const s of [-0.35, 0.35]) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.035, 8, 28), cinghia); c.position.z = s; rot.add(c); c.rotation.x = PI / 2; }
  const arrotolato = (d.azioni || []).some((a) => a.fai === 'srotola');
  return {
    gruppo: g, punto: new THREE.Vector3(0, 0.4, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.rotation.y = d.ry ?? 0; g.scale.setScalar(d.scala || 1);
      let e = arrotolato ? 0 : 1, dy = 0, sq = 1;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'srotola') e = easeOut(cl(k / 0.6));
        if (a.fai === 'salta' && k < 0.7) { const v = cl(k / 0.7); dy = 1.4 * sin(v * PI); sq = 1 + 0.12 * sin(v * PI); }
      }
      // si srotola dai piedi verso la testa: la parte stesa cresce, il rotolo rimpicciolisce e rotola
      const s = Math.max(0.02, e);
      corpo.scale.set(s, 1, 1); corpo.position.x = (L / 2) * (1 - s);
      corpo.visible = e > 0.02;
      rot.visible = e < 0.98; rot.scale.setScalar(Math.max(0.3, 1 - e * 0.7));
      rot.position.set(L / 2 - s * L, 0.55 * rot.scale.x, 0); rot.rotation.set(PI / 2, 0, e * 6);
      sacco.position.y = dy; sacco.scale.y = sq; rot.position.y += dy;
    },
  };
}

// --- la tenda a cupola ---  base quadrata 2A × 2A, due archi incrociati sulle diagonali
function tenda(THREE, d) {
  const g = new THREE.Group(), su = new THREE.Group(); g.add(su);
  const A = 1.7, H = 1.95, col = d.colore || '#f08a24', col2 = d.colore2 || '#ffd23f';
  const alt = (s, t) => H * (1 - s * s) ** 0.6 * (1 - t * t) ** 0.6;
  const tex = tela(THREE, 512, 512, (c, w, h) => {
    const px = (s) => ((s + 1) / 2) * w, py = (t) => ((1 - t) / 2) * h;   // la tela si gira (flipY): t = +1 è in alto
    for (let j = 0; j < h; j += 2) for (let i = 0; i < w; i += 2) {                    // davanti/dietro col, fianchi col2
      const s = (i / w) * 2 - 1, t = 1 - (j / h) * 2; c.fillStyle = Math.abs(t) > Math.abs(s) ? col : col2; c.fillRect(i, j, 2, 2);
    }
    c.strokeStyle = tono(col, -0.3); c.lineWidth = 4;                                  // cuciture sulle diagonali
    c.beginPath(); c.moveTo(0, 0); c.lineTo(w, h); c.moveTo(w, 0); c.lineTo(0, h); c.stroke();
    // la porta a D sul davanti (t → +1), con la zip a filo
    c.fillStyle = tono(col, -0.18); c.beginPath(); c.moveTo(px(-0.45), py(0.98)); c.quadraticCurveTo(px(-0.48), py(0.25), px(0), py(0.22)); c.quadraticCurveTo(px(0.48), py(0.25), px(0.45), py(0.98)); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(px(-0.45), py(0.98)); c.quadraticCurveTo(px(-0.48), py(0.25), px(0), py(0.22)); c.quadraticCurveTo(px(0.48), py(0.25), px(0.45), py(0.98));   // la zip solo sull'arco
    c.strokeStyle = '#2a2a2e'; c.lineWidth = 5; c.setLineDash([6, 4]); c.stroke(); c.setLineDash([]);
  });
  const tessuto = new THREE.Mesh(superficie(THREE, 60, 60, (u, v, o) => { const s = u * 2 - 1, t = v * 2 - 1; o.set(A * s, alt(s, t) - 0.04 * sin(PI * u) * sin(PI * v) * 0, A * t); }),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, side: THREE.DoubleSide }));
  // la griglia ha z = A·t con t da -1 a +1: la faccia "davanti" della texture (t → +1) guarda +z
  ombre(tessuto); su.add(tessuto);
  const pav = new THREE.Mesh(new THREE.PlaneGeometry(2 * A + 0.1, 2 * A + 0.1), plastica(THREE, '#55595f')); pav.rotation.x = -PI / 2; pav.position.y = 0.015; su.add(pav);
  // i due pali telescopici, appena sopra il tessuto, con i giunti
  const metallo = plastica(THREE, '#9aa0a8', { metalness: 0.7, roughness: 0.3 });
  for (const q of [1, -1]) {
    const pts = []; for (let k = 0; k <= 40; k++) { const s = -1 + (2 * k) / 40; pts.push(new THREE.Vector3(A * s, alt(s, q * s) + 0.05, A * q * s)); }
    su.add(ombre(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.035, 8, false), metallo)));
    for (const s of [-0.6, -0.2, 0.2, 0.6]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.12, 10), plastica(THREE, '#3a3d44')); m.position.set(A * s, alt(s, q * s) + 0.05, A * q * s); su.add(m); }
  }
  // tiranti e picchetti
  const filo = plastica(THREE, '#e9e6de'), picc = plastica(THREE, '#c9ccd2', { metalness: 0.6, roughness: 0.3 });
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const a = new THREE.Vector3(A * 0.62 * sx, alt(0.62, 0.62) + 0.05, A * 0.62 * sz), b = new THREE.Vector3(A * 1.55 * sx, 0.05, A * 1.55 * sz);
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 1, 0.012, 5, false), filo); m.userData.fuoriInquadratura = true; su.add(m);   // fili sottili: la camera non si allontana per loro
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.01, 0.35, 6), picc); p.position.copy(b); p.position.y = 0.1; p.rotation.z = 0.3 * sx; p.userData.fuoriInquadratura = true; su.add(p);
  }
  // da piegata: la sacca della tenda
  const sacca = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.5, 22), nylon(THREE, col, { roughness: 0.5, clearcoat: 0.2 })); sacca.rotation.z = PI / 2; sacca.position.y = 0.4; sacca.castShadow = true; g.add(sacca);
  const piegata = (d.azioni || []).some((a) => a.fai === 'monta');
  return {
    gruppo: g, punto: new THREE.Vector3(0, 0.9, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.rotation.y = d.ry ?? 0; g.scale.setScalar(d.scala || 1);
      let e = piegata ? 0 : 1, rz = 0;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'monta') e = cl(k / 0.65);
        if (a.fai === 'trema') rz += 0.06 * Math.exp(-k * 5) * sin(k * 30);
      }
      const eb = easeBack(e);
      su.visible = e > 0.01; su.scale.set(0.5 + 0.5 * easeOut(e), Math.max(0.01, eb), 0.5 + 0.5 * easeOut(e)); su.rotation.z = rz;
      sacca.visible = e < 0.35; sacca.scale.setScalar(1 - e * 2);
    },
  };
}

// --- il cartellino del prezzo, appeso a un filo ---
function cartellino(THREE, d) {
  const g = new THREE.Group(), perno = new THREE.Group(); g.add(perno);
  const sag = new THREE.Shape(); const W = 1.1, H = 1.7, r = 0.22;
  sag.moveTo(-W / 2, -H / 2 + r); sag.lineTo(-W / 2, H / 2 - 0.35); sag.lineTo(-0.2, H / 2); sag.lineTo(0.2, H / 2); sag.lineTo(W / 2, H / 2 - 0.35);
  sag.lineTo(W / 2, -H / 2 + r); sag.quadraticCurveTo(W / 2, -H / 2, W / 2 - r, -H / 2); sag.lineTo(-W / 2 + r, -H / 2); sag.quadraticCurveTo(-W / 2, -H / 2, -W / 2, -H / 2 + r);
  const foro = new THREE.Path(); foro.absarc(0, H / 2 - 0.2, 0.07, 0, 2 * PI, true); sag.holes.push(foro);
  const geo = new THREE.ExtrudeGeometry(sag, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2 });
  geo.translate(0, -H / 2 - 0.5, 0);
  const tex = tela(THREE, 256, 400, (c, w, h) => {
    c.fillStyle = '#fbf8f1'; c.fillRect(0, 0, w, h);
    // la faccia visibile va da y≈0.24 (sotto il foro) al fondo: tutto sta in riquadri, il testo lungo va a capo
    const s = new Scritta(c, 'cartellino'), M = 26;
    c.fillStyle = d.colore || '#d23a32'; c.fillRect(0, h * 0.24, w, h * 0.1);
    s.scrivi(d.sopra ?? (/[\d€$]/.test(d.testo || '€') ? 'PREZZO' : 'CNTR'), { x: M, y: h * 0.245, w: w - 2 * M, h: h * 0.09 }, { righe: 1, max: 30, peso: 800, colore: '#ffffff', maiuscolo: true, spaziatura: 2 });
    s.scrivi(d.testo || '€ 99,90', { x: M, y: h * 0.36, w: w - 2 * M, h: h * 0.34 }, { righe: 4, max: 70, min: 18, colore: '#1d1420', interlinea: 1.05 });
    c.strokeStyle = '#1d1420'; c.lineWidth = 2; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(M, h * 0.73); c.lineTo(w - M, h * 0.73); c.stroke(); c.setLineDash([]);
    Riempi.barre(c, { x: M + 10, y: h * 0.76, w: w - 2 * M - 20, h: h * 0.16 }, { seme: String(d.testo || '').length + 5 });
  });
  // UV della faccia davanti: proiezione piana
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + W / 2) / W, (pos.getY(i) + H + 0.5) / H);
  const m = ombre(new THREE.Mesh(geo, plastica(THREE, '#ffffff', { map: tex, roughness: 0.8 }))); perno.add(m);
  const filo = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.6, 0.015], [0.04, 0.1, 0.02], [0, -0.7, 0.03]].map((p) => new THREE.Vector3(...p))), 20, 0.015, 6, false), plastica(THREE, '#e0b64a', { metalness: 0.4, roughness: 0.4 }));
  perno.add(filo);
  return {
    gruppo: g, punto: new THREE.Vector3(0, -1.3, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 4, 0]; g.position.set(x, y, z); g.rotation.y = d.ry ?? 0; g.scale.setScalar(d.scala || 1);
      let rz = 0.06 * sin(t * 1.6), ry = 0.25 * sin(t * 0.9);
      for (const a of d.azioni || []) { const k = lt - tempo(a); if (k >= 0 && a.fai === 'dondola') rz += 0.45 * Math.exp(-k * 2.2) * sin(k * 9); }
      perno.rotation.set(0, ry, rz);
    },
  };
}

export const COSTRUISCI_MONTAGNA = { piumino, saccoAPelo, tenda, cartellino };
