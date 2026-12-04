// PRESET blocchi — oggetti della storia dei pantaloncini lunghi di Michael Jordan (2026-12-05): modellati DETTAGLIATI,
// non a cubetti (Antonio 2026-11-30: "se si parla di un oggetto, quell'oggetto deve essere preciso, perfetto").
// La storia (Wikipedia "Basketball uniform"; UNC General Alumni Association "Carolina's favorite son"): negli anni '80 i
// pantaloncini da basket sono cortissimi e attillati; nel 1984 Jordan chiede pantaloncini più lunghi, perché sotto quelli
// dei Bulls porta a ogni partita i pantaloncini di North Carolina, il suo portafortuna. Da lì vanno di moda quelli lunghi.
//   pantaloncini  i pantaloncini da basket appesi alla gruccia di Cintre con le mollette: raso lucido con la trama a
//                 rombi, elastico alto in vita col cordino bianco e i puntali, fascia laterale bianca con il filetto
//                 scuro, orlo bordato e lo spacchetto a V sul lato. Due vite nello stesso oggetto:
//                 lungo 1 = larghi fino al ginocchio (anni '90, quelli di oggi); lungo 0 = cortissimi e attillati, a
//                 metà coscia (anni '80). `sotto: true` = dentro ci sono i pantaloncini azzurro Carolina (corti, bordo
//                 bianco e blu notte), che si vedono solo con `svela`.
//                 fai: allunga | accorcia (le gambe crescono o rientrano con un lampo, ~0,7 s) | svela (il raso rosso
//                 diventa trasparente e sotto si accendono gli azzurri, ~0,6 s) | gira | sventola | salta | trema | brilla
//                 opzioni: lungo 0|1, colore (il raso), bordo (fascia e orlo), sotto, svelato: true (già trasparenti)
//   pallone       il pallone da basket: arancione bucciato con le 8 spicchi e le cuciture nere (equatore, meridiano e
//                 le due curve). `palleggia: true` = rimbalza da solo dal fotogramma 0 (vivo); `alto` = altezza.
//                 fai: palleggia (da quella parola) | ferma | gira | salta | tiro (vola ad arco fino a `verso` [x,y,z])
import { plastica, tono, tela, rnd } from './geometria.js';
import { easeOut, easeInOut, easeBack } from './pose.js';

const cl = (x) => Math.min(1, Math.max(0, x));
const sin = Math.sin, cos = Math.cos, PI = Math.PI;
const tempo = (x, d = 0) => (x && typeof x.al === 'number' ? x.al : d);
const ombre = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

// la gruccia di Cintre per i pantaloni: arco di legno, gancio d'oro, barra con due mollette di metallo
function gruccia(THREE, g, y) {
  const legno = plastica(THREE, '#b9824a', { roughness: 0.45 }), oro = plastica(THREE, '#e0b64a', { metalness: 0.7, roughness: 0.25 });
  const metallo = plastica(THREE, '#c9ccd2', { metalness: 0.8, roughness: 0.25 });
  const arco = new THREE.CatmullRomCurve3([[-1.1, y - 0.2, 0], [-0.55, y + 0.03, 0], [0, y + 0.1, 0], [0.55, y + 0.03, 0], [1.1, y - 0.2, 0]].map((p) => new THREE.Vector3(...p)));
  g.add(ombre(new THREE.Mesh(new THREE.TubeGeometry(arco, 40, 0.08, 12, false), legno)));
  const barra = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 12), legno); barra.rotation.z = PI / 2; barra.position.y = y - 0.24; g.add(ombre(barra));
  const gancio = new THREE.CatmullRomCurve3([[0, y + 0.1, 0], [0, y + 0.55, 0], [0.05, y + 0.8, 0], [0.24, y + 0.92, 0], [0.4, y + 0.82, 0], [0.4, y + 0.66, 0]].map((p) => new THREE.Vector3(...p)));
  g.add(ombre(new THREE.Mesh(new THREE.TubeGeometry(gancio, 32, 0.045, 8, false), oro)));
  for (const s of [-1, 1]) {
    const m = new THREE.Group(); m.position.set(s * 0.68, y - 0.24, 0); g.add(m);
    const anello = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 6, 16), metallo); anello.rotation.y = PI / 2; m.add(anello);
    for (const z of [-1, 1]) { const ganascia = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.28, 0.035), metallo); ganascia.position.set(0, -0.2, z * 0.055); m.add(ombre(ganascia)); }
  }
}

// trama del raso da basket: rombi minuti (la "dazzle") con un filo di lucido; u gira attorno alla gamba
function texRaso(THREE) {
  const t = tela(THREE, 256, 256, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(0,0,0,0.09)';
    for (let y = 0; y < h; y += 8) for (let x = (y / 8) % 2 ? 4 : 0; x < w; x += 8) { c.beginPath(); c.moveTo(x + 4, y); c.lineTo(x + 8, y + 4); c.lineTo(x + 4, y + 8); c.lineTo(x, y + 4); c.fill(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 4); return t;
}
// elastico in vita: costine verticali
function texCoste(THREE) {
  const t = tela(THREE, 256, 32, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,0.16)'; for (let x = 0; x < w; x += 6) c.fillRect(x, 0, 2, h); });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 1); return t;
}

// gamba larga (lungo 1): dal cavallo al ginocchio, si allarga appena verso l'orlo. Il tornio vuole i punti dal basso
function gambaGeo(THREE) {
  const p = [[0.02, 0.43], [-0.3, 0.47], [-0.7, 0.5], [-1.1, 0.52], [-1.36, 0.53]];
  return new THREE.LatheGeometry([...p].sort((a, b) => a[0] - b[0]).map(([y, r]) => new THREE.Vector2(r, y)), 40);
}

// un paio di pantaloncini (vita, bacino, gambe con fascia e orlo): lo usano sia i rossi fuori sia gli azzurri dentro
function paio(THREE, capo, { raso, coste, bordo, filetto, interno, scala = 1, Y0 = -0.22, spacco = true }) {
  const parti = { tessuto: [], bordi: [], gambe: [] };
  const vita = new THREE.Group(); vita.scale.set(scala, 1, scala); capo.add(vita);
  const cint = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.3, 40, 1, true), coste)); cint.scale.z = 0.56; cint.position.y = Y0 - 0.12; vita.add(cint); parti.tessuto.push(cint);
  const bac = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.81, 0.86, 0.5, 40, 1, true), raso)); bac.scale.z = 0.6; bac.position.y = Y0 - 0.52; vita.add(bac); parti.tessuto.push(bac);
  const tappo = new THREE.Mesh(new THREE.CircleGeometry(0.79, 40), interno); tappo.rotation.x = -PI / 2; tappo.scale.y = 0.56; tappo.position.y = Y0 - 0.1; vita.add(tappo); parti.tessuto.push(tappo);   // l'apertura in vita: dentro, in ombra
  const cuc = new THREE.Mesh(new THREE.TorusGeometry(0.81, 0.022, 6, 40), filetto); cuc.rotation.x = PI / 2; cuc.scale.y = 0.56; cuc.position.y = Y0 - 0.27; vita.add(cuc); parti.bordi.push(cuc);
  for (const s of [-1, 1]) {
    const gr = new THREE.Group(); gr.position.set(s * 0.43 * scala, Y0 - 0.7, 0); gr.rotation.z = s * 0.07; capo.add(gr);
    const leg = new THREE.Group(); gr.add(leg);
    const m = ombre(new THREE.Mesh(gambaGeo(THREE), raso)); m.scale.z = 0.72; leg.add(m); parti.tessuto.push(m);
    // fascia laterale: striscia bianca larga + filetto scuro, sul lato esterno, dalla vita all'orlo
    const fascia = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.535, 0.505, 1.38, 40, 1, true, s > 0 ? PI / 2 - 0.2 : -PI / 2 - 0.2, 0.4), bordo));
    fascia.scale.z = 0.72; fascia.position.y = -0.68; leg.add(fascia); parti.bordi.push(fascia);
    const fil = new THREE.Mesh(new THREE.CylinderGeometry(0.538, 0.508, 1.38, 40, 1, true, s > 0 ? PI / 2 + 0.2 : -PI / 2 + 0.16, 0.05), filetto);
    fil.scale.z = 0.72; fil.position.y = -0.68; leg.add(fil); parti.bordi.push(fil);
    // orlo bordato
    const orlo = ombre(new THREE.Mesh(new THREE.TorusGeometry(0.53, 0.045, 8, 40), bordo)); orlo.rotation.x = PI / 2; orlo.scale.y = 0.72; orlo.position.y = -1.36; leg.add(orlo); parti.bordi.push(orlo);
    // spacchetto a V sul lato esterno, con il bordino che lo segue
    if (spacco) for (const k of [-1, 1]) {
      const v = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.3, 0.035), bordo); v.position.set(s * 0.54, -1.24, k * 0.07); v.rotation.x = k * 0.45; leg.add(v); parti.bordi.push(v);
    }
    parti.gambe.push({ gr, leg });
  }
  return parti;
}

function pantaloncini(THREE, d) {
  const g = new THREE.Group(), perno = new THREE.Group(), capo = new THREE.Group(); g.add(perno); perno.add(capo); perno.position.y = 3.45;
  const ROSSO = d.colore || '#ce1141', BORDO = d.bordo || '#ffffff';
  const fis = (col, ex = {}) => new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.34, sheen: 1, sheenColor: new THREE.Color(tono(col, 0.5)), sheenRoughness: 0.3, clearcoat: 0.35, clearcoatRoughness: 0.35, side: THREE.DoubleSide, ...ex });
  const fuori = { raso: fis(ROSSO, { map: texRaso(THREE) }), coste: fis(tono(ROSSO, -0.06), { map: texCoste(THREE), roughness: 0.6, clearcoat: 0 }),
    bordo: fis(BORDO, { roughness: 0.4 }), filetto: new THREE.MeshStandardMaterial({ color: '#16161a', roughness: 0.5 }), interno: new THREE.MeshStandardMaterial({ color: tono(ROSSO, -0.62), roughness: 0.9 }) };
  const mats = Object.values(fuori);
  const est = paio(THREE, capo, { ...fuori });
  // il cordino bianco: due capi che escono dall'elastico davanti e pendono, coi puntali
  const cordoM = plastica(THREE, '#f6f4ee', { roughness: 0.7 }), puntaleM = plastica(THREE, '#c9ccd2', { metalness: 0.7, roughness: 0.3 });
  for (const s of [-1, 1]) {
    const c = new THREE.CatmullRomCurve3([[s * 0.05, -0.3, 0.46], [s * 0.1, -0.42, 0.5], [s * 0.14, -0.62, 0.5], [s * 0.12, -0.8, 0.5]].map((p) => new THREE.Vector3(...p)));
    const cordo = new THREE.Mesh(new THREE.TubeGeometry(c, 16, 0.025, 6, false), cordoM); capo.add(cordo); est.bordi.push(cordo);
    const pu = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.1, 8), puntaleM); pu.position.set(s * 0.12, -0.85, 0.5); capo.add(pu); est.bordi.push(pu);
  }
  mats.push(cordoM, puntaleM);
  // dentro: i pantaloncini azzurro Carolina, corti, bordo bianco e filetto blu notte (si vedono solo con `svela`)
  let int = null, matsInt = [];
  if (d.sotto) {
    const AZZ = '#7bafd4';
    const dentro = { raso: fis(AZZ, { map: texRaso(THREE) }), coste: fis(tono(AZZ, -0.05), { map: texCoste(THREE), roughness: 0.6, clearcoat: 0 }),
      bordo: fis('#ffffff', { roughness: 0.4 }), filetto: new THREE.MeshStandardMaterial({ color: '#13294b', roughness: 0.5 }), interno: new THREE.MeshStandardMaterial({ color: '#2d4f73', roughness: 0.9 }) };
    matsInt = Object.values(dentro);
    const ig = new THREE.Group(); ig.position.y = -0.04; capo.add(ig);
    int = paio(THREE, ig, { ...dentro, scala: 0.9 });
    int.gruppo = ig;
    for (const { leg } of int.gambe) leg.scale.set(0.8, 0.4, 0.8);
  }
  gruccia(THREE, perno, 0.12);

  return {
    gruppo: g, punto: new THREE.Vector3(0, 2.4, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0.2, 0]; g.position.set(x, y, z); g.scale.setScalar(d.scala || 1);
      let ry = (d.ry ?? 0) + 0.16 * sin(t * 0.8), rz = 0.04 * sin(t * 1.3), dy = 0.08 * sin(t * 1.7), lungo = d.lungo ?? 1, lampo = 0, svent = 0;
      let vela = d.svelato ? 1 : 0, luce = 0;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'gira') ry += 2 * PI * easeBack(cl(k / 0.75));
        if (a.fai === 'sventola' && k < 1.6) { rz += 0.3 * Math.exp(-k * 2) * sin(k * 14); svent = Math.exp(-k * 2.2); }
        if (a.fai === 'salta') dy += 1.2 * Math.max(0, sin(PI * cl(k / 0.6)));
        if (a.fai === 'trema' && k < 1.2) { rz += 0.06 * Math.exp(-k * 2.5) * sin(k * 48); dy += 0.03 * Math.exp(-k * 2.5) * sin(k * 61); }
        if (a.fai === 'brilla') lampo = Math.max(lampo, 0.8 * Math.exp(-k * 3));
        if (a.fai === 'allunga' || a.fai === 'accorcia') {
          const e = cl(k / 0.7), da = a.fai === 'allunga' ? 0 : 1, a2 = 1 - da;
          lungo = da + (a2 - da) * easeBack(e); dy += 0.35 * sin(PI * cl(k / 0.45)); lampo = Math.max(lampo, Math.exp(-Math.abs(k - 0.25) * 9));
        }
        if (a.fai === 'svela') { vela = Math.max(vela, easeInOut(cl(k / 0.6))); luce = Math.max(luce, Math.exp(-Math.abs(k - 0.5) * 3)); }
      }
      const L = Math.max(0, lungo);
      for (const { gr, leg } of est.gambe) {
        leg.scale.set(0.84 + 0.16 * L, 0.38 + 0.62 * L, 0.84 + 0.16 * L);
        gr.rotation.x = svent * 0.25 * sin(t * 18 + gr.position.x * 3);
      }
      // svela: il raso rosso si fa velo (resta il contorno), dentro gli azzurri si accendono
      const op = 1 - 0.92 * vela;
      for (const m of mats) { const tr = op < 0.999; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = op; m.depthWrite = !tr; }
      for (const m of mats) { m.emissive = m.emissive || new THREE.Color(); m.emissive.set('#ffffff'); m.emissiveIntensity = 0.55 * lampo; }
      if (int) {
        int.gruppo.visible = vela > 0.01;
        for (const m of matsInt) { m.emissive = m.emissive || new THREE.Color(); m.emissive.set('#7bafd4'); m.emissiveIntensity = 0.3 * vela + 0.6 * luce + 0.4 * lampo * vela; }
        for (const { gr } of int.gambe) gr.rotation.x = svent * 0.25 * sin(t * 18 + gr.position.x * 3);
      }
      perno.rotation.set(0, 0, rz); g.rotation.y = ry; g.position.y += dy;
    },
  };
}

// ================================================================================================ il pallone
// la buccia (puntini più scuri e più chiari) e le cuciture nere: equatore, un meridiano intero e due curve (cerchi di
// raggio ~55° centrati sull'equatore a 90° e a 270°), disegnati in proiezione equirettangolare
function texPallone(THREE, col) {
  return tela(THREE, 1024, 512, (c, w, h) => {
    c.fillStyle = col; c.fillRect(0, 0, w, h);
    const r = rnd(23);
    for (let i = 0; i < 26000; i++) { c.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.16)' : 'rgba(255,220,180,0.13)'; c.fillRect(r() * w, r() * h, 2, 2); }
    c.strokeStyle = '#1b1310'; c.lineWidth = 9; c.lineCap = 'round';
    const linea = (pts) => { c.beginPath(); let prec = null; for (const [u, v] of pts) { const X = u * w, Y = v * h; if (!prec || Math.abs(X - prec) > w / 2) c.moveTo(X, Y); else c.lineTo(X, Y); prec = X; } c.stroke(); };
    c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2);                       // equatore
    for (const X of [4, w / 2, w - 4]) { c.moveTo(X, 0); c.lineTo(X, h); }           // il meridiano intero (0° e 180°)
    c.stroke();
    for (const lon0 of [PI / 2, 3 * PI / 2]) {
      const a = 0.96, pts = [];
      for (let i = 0; i <= 240; i++) {
        const f = (i / 240) * 2 * PI;
        const cx = cos(lon0), cz = sin(lon0), tx = -sin(lon0), tz = cos(lon0);
        const px = cos(a) * cx + sin(a) * sin(f) * tx, py = sin(a) * cos(f), pz = cos(a) * cz + sin(a) * sin(f) * tz;
        const lat = Math.asin(py); let lon = Math.atan2(pz, px); if (lon < 0) lon += 2 * PI;
        pts.push([lon / (2 * PI), 0.5 - lat / PI]);
      }
      linea(pts);
    }
  });
}

function pallone(THREE, d) {
  const g = new THREE.Group(), R = 0.55;
  const palla = ombre(new THREE.Mesh(new THREE.SphereGeometry(R, 56, 40), new THREE.MeshPhysicalMaterial({ map: texPallone(THREE, d.colore || '#e0702a'), roughness: 0.72, clearcoat: 0.15, clearcoatRoughness: 0.6 })));
  palla.position.y = R; g.add(palla);
  return {
    gruppo: g, punto: new THREE.Vector3(0, R, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0];
      const ALTO = d.alto ?? 1.8, T = d.periodo ?? 0.62;
      let px = x, py = y, pz = z, rx = 0.35, ry = (d.ry ?? 0) + 0.6, dribble = d.palleggia ? lt + 10 : -1, sq = 0;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'palleggia') dribble = k;
        if (a.fai === 'ferma') dribble = -1;
        if (a.fai === 'gira') ry += 2 * PI * easeOut(cl(k / 0.8));
        if (a.fai === 'salta') py += 1.6 * Math.max(0, sin(PI * cl(k / 0.6)));
        if (a.fai === 'tiro' && a.verso) {
          const e = cl(k / (a.durata || 1.1)), [tx, ty, tz] = a.verso;
          dribble = -1; px = x + (tx - x) * e; pz = z + (tz - z) * e; py = y + (ty - y) * e + (a.arco ?? 5) * sin(PI * e); rx = 0.35 - e * 8;
        }
      }
      if (dribble >= 0) {
        const f = (dribble / T) % 1, h = 1 - (2 * f - 1) ** 2;       // parabola: tocca terra a ogni periodo
        py += ALTO * h; if (h < 0.12) sq = 1 - h / 0.12;               // si schiaccia quando tocca terra
        rx += dribble * 4;
      }
      g.position.set(px, py, pz); g.scale.setScalar(d.scala || 1);
      palla.rotation.set(rx, ry, 0);
      palla.scale.set(1 + 0.12 * sq, 1 - 0.18 * sq, 1 + 0.12 * sq); palla.position.y = R * (1 - 0.18 * sq);
    },
  };
}

export const COSTRUISCI_BASKET = { pantaloncini, pallone };
