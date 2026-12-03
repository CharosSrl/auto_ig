// PRESET blocchi — oggetti della storia dei sanculotti (2026-12-04): modellati DETTAGLIATI, non a cubetti
// (Antonio 2026-11-30: "se si parla di un oggetto, quell'oggetto deve essere preciso, perfetto").
//   calzoni   i calzoni appesi alla gruccia di Cintre con le mollette. Due vite nello stesso oggetto:
//             corti (lungo 0) = la CULOTTE dei ricchi: seta azzurra lucida, gamba a sbuffo che si stringe al
//               ginocchio nella fascia con i bottoncini d'oro e la fibbia d'argento, patta "a ponte" coi bottoni;
//             lunghi (lungo 1) = i PANTALONI dei sanculotti: cotone grezzo color panna a righe blu, gamba dritta e
//               larga fino alla caviglia, niente fascia.
//             fai: allunga (le gambe scendono fino alla caviglia e la seta diventa righe, con un lampo a metà) |
//                  accorcia (il contrario) | gira | sventola
//             opzioni: lungo 0|1 (come parte), colore (la seta), righe (colore delle righe), fondo (il cotone)
import { plastica, tono, tela } from './geometria.js';
import { easeOut, easeInOut, easeBack } from './pose.js';

const cl = (x) => Math.min(1, Math.max(0, x));
const sin = Math.sin, PI = Math.PI;
const tempo = (x, d = 0) => (x && typeof x.al === 'number' ? x.al : d);
const ombre = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

// la gruccia di Cintre per i pantaloni: arco di legno, gancio d'oro, barra con due mollette di metallo
function gruccia(THREE, g, y) {
  const legno = plastica(THREE, '#b9824a', { roughness: 0.45 }), oro = plastica(THREE, '#e0b64a', { metalness: 0.7, roughness: 0.25 });
  const metallo = plastica(THREE, '#c9ccd2', { metalness: 0.8, roughness: 0.25 });
  const arco = new THREE.CatmullRomCurve3([[-1.0, y - 0.2, 0], [-0.5, y + 0.03, 0], [0, y + 0.1, 0], [0.5, y + 0.03, 0], [1.0, y - 0.2, 0]].map((p) => new THREE.Vector3(...p)));
  g.add(ombre(new THREE.Mesh(new THREE.TubeGeometry(arco, 40, 0.08, 12, false), legno)));
  const barra = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.0, 12), legno); barra.rotation.z = PI / 2; barra.position.y = y - 0.24; g.add(ombre(barra));
  const gancio = new THREE.CatmullRomCurve3([[0, y + 0.1, 0], [0, y + 0.55, 0], [0.05, y + 0.8, 0], [0.24, y + 0.92, 0], [0.4, y + 0.82, 0], [0.4, y + 0.66, 0]].map((p) => new THREE.Vector3(...p)));
  g.add(ombre(new THREE.Mesh(new THREE.TubeGeometry(gancio, 32, 0.045, 8, false), oro)));
  for (const s of [-1, 1]) {                                         // molletta: due ganasce che stringono l'orlo
    const m = new THREE.Group(); m.position.set(s * 0.62, y - 0.24, 0); g.add(m);
    const anello = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 6, 16), metallo); anello.rotation.y = PI / 2; m.add(anello);
    for (const z of [-1, 1]) { const ganascia = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.28, 0.035), metallo); ganascia.position.set(0, -0.2, z * 0.055); m.add(ombre(ganascia)); }
  }
}

// trama: seta (riflesso morbido, grana finissima) e cotone a righe verticali (u gira attorno alla gamba)
function texRighe(THREE, fondo, riga, nRighe = 9) {
  const t = tela(THREE, 512, 64, (c, w, h) => {
    c.fillStyle = fondo; c.fillRect(0, 0, w, h);
    const p = w / nRighe;
    for (let i = 0; i < nRighe; i++) { c.fillStyle = riga; c.fillRect(i * p + p * 0.18, 0, p * 0.24, h); c.fillRect(i * p + p * 0.5, 0, p * 0.06, h); }
    c.globalAlpha = 0.07; c.fillStyle = '#000'; for (let y = 0; y < h; y += 3) c.fillRect(0, y, w, 1);   // trama del cotone
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

// profilo della gamba (raggio lungo l'altezza): sbuffo sulla coscia della culotte, dritta e larga nel pantalone
function gamba(THREE, punti, mat) {
  // il tornio vuole i punti dal basso in alto, se no le normali guardano dentro (gamba scura)
  const geo = new THREE.LatheGeometry([...punti].sort((a, b) => a[0] - b[0]).map(([y, r]) => new THREE.Vector2(r, y)), 40);
  const m = ombre(new THREE.Mesh(geo, mat)); m.scale.z = 0.62; return m;
}

function calzoni(THREE, d) {
  // origine a terra: la gruccia sta a 3,5 e l'orlo dei pantaloni lunghi arriva a ~0,1 (la culotte finisce a ~1,6)
  const g = new THREE.Group(), perno = new THREE.Group(), capo = new THREE.Group(); g.add(perno); perno.add(capo); perno.position.y = 3.45;
  const SETA = d.colore || '#6fa8c9', FONDO = d.fondo || '#f1ece0', RIGA = d.righe || '#2f4f9a';
  const matSeta = new THREE.MeshPhysicalMaterial({ color: SETA, roughness: 0.32, sheen: 1, sheenColor: new THREE.Color(tono(SETA, 0.45)), sheenRoughness: 0.35, clearcoat: 0.25, clearcoatRoughness: 0.4, side: THREE.DoubleSide });
  const matCotone = new THREE.MeshStandardMaterial({ color: '#ffffff', map: texRighe(THREE, FONDO, RIGA), roughness: 0.85, side: THREE.DoubleSide });
  const matScuro = new THREE.MeshStandardMaterial({ color: tono(SETA, -0.22), roughness: 0.5 });
  const matFascia = new THREE.MeshPhysicalMaterial({ color: tono(SETA, 0.28), roughness: 0.3, sheen: 1, sheenColor: new THREE.Color('#ffffff') });
  const oro = plastica(THREE, '#e3bb52', { metalness: 0.75, roughness: 0.25 }), argento = plastica(THREE, '#d9dde3', { metalness: 0.85, roughness: 0.2 });
  const tessuto = [];                                                 // le mesh che cambiano stoffa
  const Y0 = -0.22;                                                    // la cintura, appena sotto le mollette

  // cintura (fascia) + bacino: ellissi schiacciate, il bacino si apre nel cavallo
  const cint = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.2, 40, 1, true), matSeta)); cint.scale.z = 0.5; cint.position.y = Y0 - 0.1; capo.add(cint); tessuto.push(cint);
  const bac = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.73, 0.7, 0.46, 40, 1, true), matSeta)); bac.scale.z = 0.56; bac.position.y = Y0 - 0.43; capo.add(bac); tessuto.push(bac);
  const fondoBac = new THREE.Mesh(new THREE.CircleGeometry(0.72, 40), matSeta); fondoBac.rotation.x = -PI / 2; fondoBac.scale.y = 0.5; fondoBac.position.y = Y0 + 0.0; capo.add(fondoBac); tessuto.push(fondoBac);
  const orloCint = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.03, 6, 40), matScuro); orloCint.rotation.x = PI / 2; orloCint.scale.y = 0.5; orloCint.position.y = Y0 - 0.2; capo.add(orloCint);
  // patta "a ponte" della culotte: pannello davanti con i due bottoni; nei pantaloni resta con i bottoni d'osso
  const patta = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.42, 0.03), matSeta); patta.position.set(0, Y0 - 0.44, 0.43); capo.add(ombre(patta)); tessuto.push(patta);
  const bottoni = [];
  for (const x of [-0.24, 0.24, 0]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), oro); b.scale.z = 0.5; b.position.set(x, x === 0 ? Y0 - 0.1 : Y0 - 0.3, x === 0 ? 0.37 : 0.45); capo.add(b); bottoni.push(b); }

  const gambe = [];
  for (const s of [-1, 1]) {
    const gr = new THREE.Group(); gr.position.set(s * 0.38, Y0 - 0.56, 0); gr.rotation.z = s * 0.035; capo.add(gr);
    // coscia: dalla fine del bacino al ginocchio; la culotte fa sbuffo e poi si stringe
    const coscia = gamba(THREE, [[0.02, 0.37], [-0.2, 0.41], [-0.45, 0.4], [-0.72, 0.34], [-0.96, 0.27]], matSeta); gr.add(coscia); tessuto.push(coscia);
    // ginocchio: la fascia con i 4 bottoncini sul lato esterno e la fibbia davanti (solo culotte)
    const fascia = new THREE.Group(); fascia.position.y = -0.98; gr.add(fascia);
    const fa = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.285, 0.15, 32, 1, true), matFascia)); fa.scale.z = 0.62; fascia.add(fa);
    for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), oro); b.position.set(s * 0.29, 0.25 + k * 0.13, 0); fascia.add(b); }
    const fib = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.018, 6, 4), argento); fib.rotation.z = PI / 4; fib.position.set(0, 0, 0.185); fib.scale.y = 0.7; fascia.add(fib);
    const ard = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.11, 0.02), argento); ard.position.set(0, 0, 0.19); fascia.add(ard);
    // stinco: dal ginocchio alla caviglia; cresce con `lungo` (perno al ginocchio)
    const stinco = new THREE.Group(); stinco.position.y = -0.94; gr.add(stinco);
    const st = gamba(THREE, [[0, 0.28], [-0.5, 0.29], [-1.0, 0.3], [-1.38, 0.31], [-1.42, 0.3]], matCotone); stinco.add(st); tessuto.push(st);
    const orlo = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.025, 6, 32), matCotone); orlo.rotation.x = PI / 2; orlo.scale.y = 0.62; orlo.position.y = -1.42; stinco.add(orlo);
    gambe.push({ gr, fascia, stinco, coscia });
  }
  gruccia(THREE, perno, 0.12);

  let stoffa = null;
  const metti = (cotone) => {                                         // seta ↔ cotone a righe, tutto il capo insieme
    if (stoffa === cotone) return; stoffa = cotone;
    for (const m of tessuto) m.material = cotone ? matCotone : matSeta;
    bottoni.forEach((b) => { b.material = cotone ? plastica(THREE, '#e8e0cc', { roughness: 0.5 }) : oro; });
    orloCint.material = cotone ? new THREE.MeshStandardMaterial({ color: tono(RIGA, -0.1), roughness: 0.8 }) : matScuro;
  };

  return {
    gruppo: g, punto: new THREE.Vector3(0, 2.2, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0.2, 0]; g.position.set(x, y, z); g.scale.setScalar(d.scala || 1);
      let ry = (d.ry ?? 0) + 0.16 * sin(t * 0.8), rz = 0.04 * sin(t * 1.3), dy = 0.08 * sin(t * 1.7), lungo = d.lungo ?? 0, lampo = 0, svent = 0;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'gira') ry += 2 * PI * easeBack(cl(k / 0.75));
        if (a.fai === 'sventola' && k < 1.6) { rz += 0.3 * Math.exp(-k * 2) * sin(k * 14); svent = Math.exp(-k * 2.2); }
        if (a.fai === 'allunga' || a.fai === 'accorcia') {
          const e = cl(k / 0.7), da = a.fai === 'allunga' ? 0 : 1, a2 = 1 - da;
          lungo = da + (a2 - da) * easeBack(e); dy += 0.35 * sin(PI * cl(k / 0.45)); lampo = Math.max(lampo, Math.exp(-Math.abs(k - 0.25) * 9));
        }
      }
      const L = Math.max(0, lungo);
      metti(L > 0.35);
      for (const gb of gambe) {
        gb.stinco.scale.y = Math.max(0.001, L); gb.stinco.visible = L > 0.02;
        gb.fascia.visible = L < 0.35; gb.fascia.scale.setScalar(1 - cl(L / 0.35) * 0.4);
        gb.coscia.scale.x = 1 + 0.08 * (1 - cl(L * 2)); gb.coscia.scale.z = 0.62 * (1 + 0.08 * (1 - cl(L * 2)));   // la culotte "a sbuffo"
        gb.gr.rotation.x = svent * 0.25 * sin(t * 18 + gb.gr.position.x * 3);
      }
      for (const m of [matSeta, matCotone]) { m.emissive = m.emissive || new THREE.Color(); m.emissive.set('#ffffff'); m.emissiveIntensity = 0.55 * lampo; }
      perno.rotation.set(0, 0, rz); g.rotation.y = ry; g.position.y += dy;
    },
  };
}

export const COSTRUISCI_RIVOLUZIONE = { calzoni };
