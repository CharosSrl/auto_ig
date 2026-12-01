// PRESET blocchi — oggetti della storia del bomber (2026-12-03): modellati DETTAGLIATI, non a cubetti
// (Antonio 2026-11-30: "se si parla di un oggetto, quell'oggetto deve essere preciso, perfetto").
//   bomber      il bomber MA-1 sulla gruccia di Cintre: nylon verde salvia fuori, fodera ARANCIONE di sicurezza dentro
//               (davanti apribili come due ante), collo/polsini/vita in maglia a coste, zip col tiretto grande,
//               taschino portapenne sulla manica, tasche con la patta e il bottone a pressione. Niente logo.
//               fai: gira | apri (le ante si aprono e mostrano l'arancione) | chiudi | rovescia (gira su sé stesso e
//               a metà giro esce tutto arancione: è il bomber messo al contrario) | sventola
//               `arancione: true` = parte già rovesciato.
//   jet         caccia a reazione grigio (fusoliera tornita, ali a freccia, deriva, tettuccio di vetro, ugello acceso),
//               senza coccarde né scritte; a terra ha il carrello (dove y = 1.78 × scala). fai: vola (dritto in avanti per `dist`) | cade (picchiata a vite col fumo
//               nero, poi la colonna di fumo dove si schianta). Non entra nella zona sicura: è di passaggio.
//   elicottero  elicottero di soccorso (cabina vetrata, trave di coda, pattini, rotore che gira).
//               fai: arriva (scende da sopra e resta sospeso) | vola. Anche lui libero dalla zona sicura.
import { plastica, tono, tela } from './geometria.js';
import { easeOut, easeInOut, easeBack } from './pose.js';

const cl = (x) => Math.min(1, Math.max(0, x));
const sin = Math.sin, cos = Math.cos, PI = Math.PI;
const tempo = (x, d = 0) => (x && typeof x.al === 'number' ? x.al : d);
const sstep = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const ombre = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
const libero = (g) => { g.traverse((o) => { o.userData.fuoriInquadratura = true; }); return g; };   // fuori dai conti della zona sicura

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

// trama: nylon con la grana fine (twill) e maglia a coste verticali
function texNylon(THREE) {
  return tela(THREE, 256, 256, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
    c.globalAlpha = 0.06; c.strokeStyle = '#000';
    for (let x = -h; x < w; x += 4) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + h, 0); c.stroke(); }
    c.globalAlpha = 1;
  });
}
function texCoste(THREE, rip = 18) {
  const t = tela(THREE, 256, 64, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) { const g = c.createLinearGradient(x, 0, x + 16, 0); g.addColorStop(0, '#8a8a8a'); g.addColorStop(0.5, '#ffffff'); g.addColorStop(1, '#8a8a8a'); c.fillStyle = g; c.fillRect(x, 0, 16, h); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rip, 1); return t;
}

function gruccia(THREE, g, y = 1.12) {
  const legno = plastica(THREE, '#b9824a', { roughness: 0.45 }), oro = plastica(THREE, '#e0b64a', { metalness: 0.7, roughness: 0.25 });
  const arco = new THREE.CatmullRomCurve3([[-1.05, y - 0.22, 0], [-0.55, y + 0.02, 0], [0, y + 0.1, 0], [0.55, y + 0.02, 0], [1.05, y - 0.22, 0]].map((p) => new THREE.Vector3(...p)));
  g.add(ombre(new THREE.Mesh(new THREE.TubeGeometry(arco, 40, 0.09, 12, false), legno)));
  const gancio = new THREE.CatmullRomCurve3([[0, y + 0.1, 0], [0, y + 0.55, 0], [0.05, y + 0.8, 0], [0.24, y + 0.92, 0], [0.4, y + 0.82, 0], [0.4, y + 0.66, 0]].map((p) => new THREE.Vector3(...p)));
  g.add(ombre(new THREE.Mesh(new THREE.TubeGeometry(gancio, 32, 0.045, 8, false), oro)));
}

// ------------------------------------------------------------------------------------------------ il bomber MA-1
// Busto = ellisse che cambia con l'altezza: largo e "a sbuffo" sopra la fascia in vita, che lo stringe; in alto
// davanti e dietro si chiudono sulla linea delle spalle. Tre pannelli: due ante davanti (ognuna col suo perno sulla
// cucitura laterale) e il dietro. Ogni pannello ha due facce: fuori il nylon, dentro la fodera.
const SALVIA = '#5d6849', ARANCIO = '#ff6a12';
function bomber(THREE, d) {
  const g = new THREE.Group(), perno = new THREE.Group(), corpo = new THREE.Group(); g.add(perno); perno.add(corpo);
  const colFuori = d.colore || SALVIA, colDentro = d.fodera || ARANCIO;
  const nyl = texNylon(THREE); nyl.wrapS = nyl.wrapT = THREE.RepeatWrapping; nyl.repeat.set(3, 3);
  const mk = (c, side) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.35, map: nyl, side });
  // A = la faccia esterna, B = quella interna: "rovescia" scambia i colori
  const matA = mk(colFuori, THREE.BackSide), matB = mk(colDentro, THREE.FrontSide);   // le griglie girano verso dentro
  const colRib = d.coste || tono(colFuori, -0.18);
  const rib = (rip) => new THREE.MeshStandardMaterial({ color: colRib, roughness: 0.95, map: texCoste(THREE, rip), side: THREE.DoubleSide });
  const Y0 = -1.0, A0 = 1.0, B0 = 0.5, GAP = 0.03;
  const spalla = (x) => 1.12 - 0.3 * Math.abs(x) ** 1.6;
  // sbuffo sopra la fascia, petto pieno, pieghe orizzontali sul fondo
  const R = (th, v) => {
    const sb = 1 + 0.07 * Math.exp(-(((v - 0.1) / 0.09) ** 2)) - 0.04 * sstep(0, 0.06, 0.06 - v);
    const pieghe = 0.012 * sin(v * 70 + th * 2.5) * Math.exp(-v / 0.22) + 0.008 * sin(v * 23 + th * 5) * sstep(0.45, 0.8, v);
    return sb + pieghe;
  };
  const punto = (th, v, o) => {
    const x0 = A0 * cos(th), ytop = spalla(x0), y = Y0 + v * (ytop - Y0);
    const chiudi = sstep(0.72, 1, v), a = A0 * (1 - 0.06 * chiudi), b = B0 * (1 - 0.86 * chiudi);
    const r = R(th, v);
    o.set(a * cos(th) * r, y, b * sin(th) * r);
  };
  // pannello: th da th0 a th1; con perno sulla cucitura laterale (x = ±A0)
  const pannello = (th0, th1, px) => {
    const grp = new THREE.Group(); grp.position.set(px, 0, 0); corpo.add(grp);
    const geo = superficie(THREE, 48, 40, (u, v, o) => { punto(th0 + (th1 - th0) * u, v, o); o.x -= px; });
    grp.add(ombre(new THREE.Mesh(geo, matA))); grp.add(new THREE.Mesh(geo, matB));
    // fascia in vita a coste: più stretta, rientra sotto lo sbuffo
    const fascia = superficie(THREE, 48, 6, (u, v, o) => {
      const th = th0 + (th1 - th0) * u, k = 0.9 + 0.04 * sin(v * PI);
      o.set(A0 * cos(th) * k - px, Y0 - 0.36 * (1 - v) + 0.02, B0 * sin(th) * k * 0.98);
    });
    grp.add(ombre(new THREE.Mesh(fascia, rib(10))));
    return grp;
  };
  const antaD = pannello(0, PI / 2 - GAP, A0), antaS = pannello(PI / 2 + GAP, PI, -A0), dietro = pannello(PI, 2 * PI, 0);
  // fondo scuro dentro (dal basso non si vede il vuoto) — è fodera anche lui
  // zip: due nastri coi dentini lungo i bordi delle ante + tiretto grande (quello del MA-1)
  const dentini = tela(THREE, 32, 512, (c, w, h) => { c.fillStyle = '#2b2d2a'; c.fillRect(0, 0, w, h); c.fillStyle = '#a7aab0'; for (let y = 0; y < h; y += 8) { c.fillRect(8, y, 12, 4); } });
  const metZip = plastica(THREE, '#ffffff', { map: dentini, metalness: 0.4, roughness: 0.4 });
  const met = plastica(THREE, '#c9ccd2', { metalness: 0.85, roughness: 0.22 });
  const bordo = (anta, th, px) => {
    const pts = []; for (let i = 0; i <= 24; i++) { const v3 = new THREE.Vector3(); punto(th, -0.02 + i / 24 * 0.86, v3); v3.x -= px; v3.z += 0.012; pts.push(v3); }
    const tubo = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.035, 6, false), metZip); anta.add(ombre(tubo));
    return pts;
  };
  const ptsD = bordo(antaD, PI / 2 - GAP, A0); bordo(antaS, PI / 2 + GAP, -A0);
  const tirZ = ptsD[18].clone();
  const cursore = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.07), met); cursore.position.copy(tirZ).add(new THREE.Vector3(-0.03, 0, 0.04)); antaD.add(cursore);
  // il tiretto grande ad anello (si apre anche da dentro: il MA-1 è reversibile)
  const anello = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.022, 8, 20), met); anello.position.copy(cursore.position).add(new THREE.Vector3(0, -0.17, 0.02)); antaD.add(anello);
  // tasche davanti: patta inclinata col bottone a pressione (solo sul lato verde)
  const fuoriSolo = [];
  for (const [anta, th, px, s] of [[antaD, PI / 2 - 0.62, A0, 1], [antaS, PI / 2 + 0.62, -A0, -1]]) {
    const p = new THREE.Vector3(), q = new THREE.Vector3(); punto(th, 0.3, p); punto(th + 0.02 * s, 0.3, q);
    const n = new THREE.Vector3(cos(th) / A0, 0, sin(th) / B0).normalize();
    const patta = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.2, 0.035), new THREE.MeshPhysicalMaterial({ color: tono(colFuori, -0.06), roughness: 0.45, clearcoat: 0.4, map: nyl }));
    patta.position.copy(p).addScaledVector(n, 0.03); patta.position.x -= px;
    patta.lookAt(patta.position.clone().add(n)); patta.rotateZ(s * 0.42);
    const bott = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 16), met); bott.rotation.x = PI / 2; bott.position.set(0, -0.03, 0.025); patta.add(bott);
    anta.add(ombre(patta)); fuoriSolo.push(patta);
  }
  // collo a coste: anello aperto davanti
  const collo = superficie(THREE, 60, 10, (u, v, o) => {
    const f = 0.25 + u * (2 * PI - 0.5), rr = 0.46 + 0.06 * sin(v * PI), hy = v * 0.26;
    o.set(rr * sin(f), 1.07 + hy, rr * 0.82 * cos(f) - 0.02);
  });
  corpo.add(ombre(new THREE.Mesh(collo, rib(24))));
  // maniche: tubo con le pieghe a fisarmonica verso il polsino, polsino a coste, buco della mano
  const maniche = [];
  for (const lato of [-1, 1]) {
    const S = new THREE.Vector3(lato * 0.9, 0.78, 0), C = new THREE.Vector3(lato * 1.5, -1.12, 0.06), ax = C.clone().sub(S), L = ax.length(); ax.normalize();
    const b1 = new THREE.Vector3(0, 0, 1).cross(ax).normalize(), b2 = ax.clone().cross(b1).normalize();
    const geo = superficie(THREE, 90, 28, (u, v, o) => {
      const rb = 0.42 - 0.08 * u, a = 2 * PI * v, capo = Math.sqrt(cl(u / 0.05));
      const pieghe = 1 + 0.06 * sin(u * 38 + 1.3 * cos(a)) * sstep(0.55, 0.95, u) + 0.03 * sin(u * 17 + a * 2) * sstep(0.1, 0.5, u);
      const r = rb * pieghe * (0.72 + 0.28 * capo);
      o.copy(S).addScaledVector(ax, u * L).addScaledVector(b1, r * cos(a)).addScaledVector(b2, r * sin(a) * 0.95);
    }, { chiusaV: true });
    const mA = ombre(new THREE.Mesh(geo, matA)), mB = new THREE.Mesh(geo, matB); corpo.add(mA, mB); maniche.push(mA);
    const pol = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.3, 0.3, 28, 1, true), rib(12));
    pol.position.copy(C).addScaledVector(ax, 0.1); pol.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), ax); corpo.add(ombre(pol));
    const buco = new THREE.Mesh(new THREE.CircleGeometry(0.27, 24), plastica(THREE, '#0d0f0c')); buco.position.copy(C).addScaledVector(ax, 0.2);
    buco.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), ax); corpo.add(buco);
    // taschino portapenne sulla manica sinistra di chi lo indossa (a destra per chi guarda): zip in alto + 3 portapenne
    if (lato > 0) {
      const p = S.clone().addScaledVector(ax, L * 0.24), n = b1.clone().multiplyScalar(-1).add(new THREE.Vector3(0, 0, 1.1)).normalize();
      const t = new THREE.Group(); t.position.copy(p).addScaledVector(n, 0.4); t.lookAt(t.position.clone().add(n)); corpo.add(t);
      const tasca = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.4, 0.05), new THREE.MeshPhysicalMaterial({ color: tono(colFuori, -0.05), roughness: 0.45, clearcoat: 0.4, map: nyl }));
      t.add(ombre(tasca));
      const z = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.03, 0.02), metZip); z.position.set(0, 0.16, 0.035); t.add(z);
      for (const k of [-0.1, 0, 0.1]) { const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.16, 10), plastica(THREE, tono(colFuori, -0.25))); pen.position.set(k, 0.24, 0.03); t.add(pen); }
      t.rotateZ(-0.35); fuoriSolo.push(t);
    }
  }
  gruccia(THREE, perno, 1.12);

  let girato = !!d.arancione;
  const metti = (rov) => {
    if (rov === girato && matA.userData.ok) return;
    matA.userData.ok = true; girato = rov;
    matA.color.set(rov ? colDentro : colFuori); matB.color.set(rov ? colFuori : colDentro);
    matA.emissive.set(rov ? colDentro : '#000000'); matA.emissiveIntensity = rov ? 0.16 : 0;   // il fluo "brilla"
    fuoriSolo.forEach((f) => { f.visible = !rov; });
  };
  return {
    gruppo: g, punto: new THREE.Vector3(0, 0.1, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 3.5, 0]; g.position.set(x, y, z); g.scale.setScalar(d.scala || 1);
      let ry = (d.ry ?? 0) + 0.18 * sin(t * 0.8), rz = 0.04 * sin(t * 1.3), dy = 0.1 * sin(t * 1.7), ap = d.aperto ?? 0, rov = !!d.arancione, bagliore = 0;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'gira') ry += 2 * PI * easeBack(cl(k / 0.75));
        if (a.fai === 'sventola' && k < 1.6) rz += 0.3 * Math.exp(-k * 2) * sin(k * 14);
        if (a.fai === 'apri') ap = (a.quanto ?? 0.95) * easeBack(cl(k / 0.5));
        if (a.fai === 'chiudi') ap *= 1 - easeOut(cl(k / 0.35));
        if (a.fai === 'rovescia') {
          const e = cl(k / 0.9);
          ry += 2 * PI * easeInOut(e); dy += 0.6 * sin(PI * e);
          if (e >= 0.5) { rov = !d.arancione; bagliore = Math.exp(-(k - 0.45) * 5); ap *= 0; }
        }
      }
      metti(rov);
      matA.emissiveIntensity = rov ? 0.16 + 0.5 * bagliore : 0;
      antaD.rotation.y = ap; antaS.rotation.y = -ap;
      perno.rotation.set(0, 0, rz); g.rotation.y = ry; g.position.y += dy;
    },
  };
}

// ------------------------------------------------------------------------------------------------ il jet
// Asse lungo +z (il muso). Fusoliera tornita (Lathe), prese d'aria ai lati, ali a freccia estruse col bordo
// arrotondato, piani di coda, deriva, tettuccio a goccia, ugello con la fiamma. Lunga circa 8 unità.
function jet(THREE, d) {
  const g = new THREE.Group(), aereo = new THREE.Group(); g.add(aereo);
  const col = d.colore || '#8d97a1', grigio = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.42, metalness: 0.08, clearcoat: 0.5 });
  const scuro = new THREE.MeshPhysicalMaterial({ color: tono(col, -0.45), roughness: 0.5, metalness: 0.05 });
  // profilo: [z, raggio] dal muso alla coda
  const prof = [[4.2, 0], [4.0, 0.12], [3.6, 0.3], [3.0, 0.48], [2.2, 0.62], [1.2, 0.7], [0, 0.72], [-1.6, 0.7], [-2.8, 0.6], [-3.5, 0.5], [-3.8, 0.46]];
  const fus = new THREE.LatheGeometry(prof.map(([z, r]) => new THREE.Vector2(r, z)), 40);
  const mFus = ombre(new THREE.Mesh(fus, grigio)); mFus.rotation.x = PI / 2; mFus.rotation.z = PI; aereo.add(mFus);   // l'asse y del tornio → z
  mFus.rotation.set(PI / 2, 0, 0);
  // il muso scuro (radome)
  const muso = new THREE.Mesh(new THREE.LatheGeometry(prof.slice(0, 4).map(([z, r]) => new THREE.Vector2(r * 1.01, z)), 40), scuro); muso.rotation.set(PI / 2, 0, 0); aereo.add(muso);
  // tettuccio a goccia
  const vetro = new THREE.MeshPhysicalMaterial({ color: '#2d4a66', roughness: 0.05, metalness: 0.2, clearcoat: 1, transparent: true, opacity: 0.85 });
  const tett = ombre(new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 16, 0, 2 * PI, 0, PI / 2), vetro)); tett.scale.set(0.8, 0.85, 2.4); tett.position.set(0, 0.52, 1.9); aereo.add(tett);
  const telaio = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.03, 6, 24, PI), scuro); telaio.position.set(0, 0.52, 1.6); telaio.rotation.y = PI / 2; telaio.scale.set(1, 1.05, 1); aereo.add(telaio);
  // prese d'aria
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 2.4, 20, 1, false), grigio); p.rotation.x = PI / 2; p.position.set(s * 0.72, -0.08, 0.4); p.scale.set(1, 1, 0.8); aereo.add(ombre(p));
    const bocca = new THREE.Mesh(new THREE.CircleGeometry(0.26, 20), plastica(THREE, '#121416')); bocca.position.set(s * 0.72, -0.08, 1.61); aereo.add(bocca);
  }
  // ali a freccia: forma nel piano x-z estrusa verso l'alto con il bordo smussato
  const ala = (pts, spess, y, specchio) => {
    const sh = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x * specchio, -z)));
    const geo = new THREE.ExtrudeGeometry(sh, { depth: spess, bevelEnabled: true, bevelThickness: spess * 0.5, bevelSize: 0.06, bevelSegments: 3, curveSegments: 4 });
    const m = ombre(new THREE.Mesh(geo, grigio)); m.rotation.x = -PI / 2; m.position.y = y; return m;
  };
  for (const s of [-1, 1]) {
    aereo.add(ala([[0.6, 0.9], [3.9, -1.5], [3.9, -2.1], [0.6, -1.6]], 0.08, -0.15, s));          // ala principale
    aereo.add(ala([[0.4, -2.7], [1.7, -3.6], [1.7, -3.95], [0.4, -3.7]], 0.05, 0.05, s));          // piano di coda
    const punta = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.6, 4, 8), scuro); punta.rotation.x = PI / 2; punta.position.set(s * 3.95, -0.02, -1.75); aereo.add(punta);   // missile d'esercitazione in punta d'ala (scuro, senza scritte)
  }
  // deriva
  const der = new THREE.Shape([[0, 0], [1.9, 0], [0.9, 1.7], [0.45, 1.7]].map(([z, y]) => new THREE.Vector2(z, y)));
  const mDer = ombre(new THREE.Mesh(new THREE.ExtrudeGeometry(der, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.04, bevelSegments: 2 }), grigio));
  mDer.rotation.y = PI / 2; mDer.position.set(-0.05, 0.4, -1.95); aereo.add(mDer);
  // ugello + fiamma
  const ugello = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.38, 0.4, 24, 1, true), scuro); ugello.rotation.x = PI / 2; ugello.position.z = -3.95; aereo.add(ugello);
  const fuoco = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.1, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#ffb455', transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }));
  fuoco.rotation.x = -PI / 2; fuoco.position.z = -4.65; aereo.add(fuoco);
  // carrello d'atterraggio (a terra): gamba del muso + due principali, ruote nere. Sparisce in volo.
  const carrello = new THREE.Group(); aereo.add(carrello);
  for (const [x, z] of [[0, 2.6], [-1.2, -1.0], [1.2, -1.0]]) {
    const gamba = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.0, 8), scuro); gamba.position.set(x, -1.05, z); carrello.add(gamba);
    const ruota = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 18), plastica(THREE, '#1a1b1d', { roughness: 0.8 })); ruota.rotation.z = PI / 2; ruota.position.set(x, -1.5, z); carrello.add(ombre(ruota));
  }
  // fumo: sbuffi che nascono lungo la scia (deterministici dal tempo)
  const N = 70, sbuffi = [], matFumo = (k) => new THREE.MeshStandardMaterial({ color: k < 0.5 ? '#2b2b2e' : '#55565c', roughness: 1, transparent: true, opacity: 0.8, depthWrite: false });
  const fumo = new THREE.Group(); g.add(fumo);
  for (let i = 0; i < N; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 1), matFumo(i % 2)); m.visible = false; fumo.add(m); sbuffi.push(m); }
  const colonna = [], gColonna = new THREE.Group(); g.add(gColonna);
  for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), matFumo(i % 3 === 0 ? 1 : 0)); m.visible = false; gColonna.add(m); colonna.push(m); }
  libero(g);

  const base = new THREE.Vector3(), dir = new THREE.Vector3();
  // posizione dell'aereo k secondi dopo l'inizio dell'azione
  const traiettoria = (a, k, out) => {
    const v = a.velocita ?? 16;
    out.copy(base).addScaledVector(dir, v * k);
    if (a.fai === 'cade') out.y -= 0.5 * (a.caduta ?? 7) * k * k;
    return out;
  };
  return {
    gruppo: g, punto: new THREE.Vector3(0, 0, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 8, 0]; const ry0 = d.ry ?? 0, sc = d.scala || 1;
      g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.setScalar(1);
      base.set(x, y, z); dir.set(sin(ry0), 0, cos(ry0));
      const p = new THREE.Vector3(x, y, z); let pitch = 0, roll = 0.05 * sin(t * 1.4), vis = true, att = null;
      for (const a of d.azioni || []) { if (lt >= tempo(a) && (a.fai === 'vola' || a.fai === 'cade')) att = a; }
      sbuffi.forEach((m) => { m.visible = false; }); colonna.forEach((m) => { m.visible = false; });
      if (att) {
        const k = lt - tempo(att);
        base.set(x, y, z);
        traiettoria(att, k, p);
        if (att.fai === 'vola') roll += 0.25 * sin(k * 1.3);
        if (att.fai === 'cade') {
          const vy = (att.caduta ?? 7) * k, vv = att.velocita ?? 16;
          pitch = Math.atan2(vy, vv); roll += k * 4.5;
          // fumo nero dietro, dagli istanti passati
          const passo = 0.045;
          for (let i = 0; i < N; i++) {
            const te = k - i * passo; if (te < 0.05) break;
            const m = sbuffi[i], q = traiettoria(att, te, m.position); q.y += 0.6 * i * passo;   // sale un po'
            const eta = i * passo; m.visible = true; m.scale.setScalar(sc * (0.5 + eta * 1.6)); m.material.opacity = 0.75 * Math.exp(-eta * 0.9);
          }
          const suolo = att.suolo ?? 0;
          if (p.y < suolo) {
            vis = false;
            // tempo dell'impatto e colonna di fumo che sale da lì
            const ti = Math.sqrt(2 * (y - suolo) / (att.caduta ?? 7)), pi = traiettoria(att, ti, new THREE.Vector3()), dk = k - ti;
            colonna.forEach((m, i) => {
              const fase = (dk * 0.9 + i / colonna.length) % 1, on = dk > i * 0.04;
              m.visible = on; m.position.set(pi.x + 0.8 * sin(i * 2.1 + fase * 3), suolo + fase * 14 * sc, pi.z + 0.8 * cos(i * 1.7));
              m.scale.setScalar(sc * (0.8 + fase * 3.2)); m.material.opacity = 0.85 * (1 - fase);
            });
          }
        }
      }
      aereo.visible = vis; carrello.visible = !att;
      aereo.position.copy(p); aereo.rotation.set(0, 0, 0); aereo.rotation.order = 'YXZ';
      aereo.rotation.y = ry0; aereo.rotation.x = pitch; aereo.rotation.z = roll;
      aereo.scale.setScalar(sc);
      fuoco.scale.set(1, 0.85 + 0.25 * sin(t * 40), 1);
    },
  };
}

// ------------------------------------------------------------------------------------------------ l'elicottero
function elicottero(THREE, d) {
  const g = new THREE.Group(), eli = new THREE.Group(); g.add(eli);
  const col = d.colore || '#4c5a3c', verniciato = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.45, metalness: 0.2, clearcoat: 0.4 });
  const giallo = plastica(THREE, '#f2c02e'), scuro = plastica(THREE, '#1e2226', { roughness: 0.6 });
  const cab = ombre(new THREE.Mesh(new THREE.SphereGeometry(1.2, 32, 20), verniciato)); cab.scale.set(1, 0.95, 1.55); eli.add(cab);
  const vetro = new THREE.MeshPhysicalMaterial({ color: '#28445c', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.85 });
  const vt = new THREE.Mesh(new THREE.SphereGeometry(1.215, 32, 16, 0.25, PI - 0.5, 0.12, PI * 0.5), vetro); vt.scale.set(1, 0.95, 1.56); eli.add(vt);   // la bolla di vetro davanti
  const fascia = new THREE.Mesh(new THREE.CylinderGeometry(1.215, 1.215, 0.22, 32, 1, true), giallo); fascia.scale.set(1, 1, 1.56); fascia.position.y = -0.35; eli.add(fascia);
  const trave = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.3, 4.4, 16), verniciato)); trave.rotation.x = PI / 2; trave.position.set(0, 0.35, -3.3); eli.add(trave);
  const der = ombre(new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.1, 0.6), verniciato)); der.position.set(0, 0.85, -5.35); der.rotation.x = -0.35; eli.add(der);
  const codaR = new THREE.Group(); codaR.position.set(0.15, 0.75, -5.4); eli.add(codaR);
  for (let i = 0; i < 2; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.2, 0.12), scuro); p.rotation.x = i * PI / 2; codaR.add(p); }
  for (const s of [-1, 1]) {
    const patt = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 2.6, 4, 8), scuro); patt.rotation.x = PI / 2; patt.position.set(s * 0.85, -1.35, 0.1); eli.add(patt);
    for (const z of [-0.6, 0.7]) { const g2 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.55, 6), scuro); g2.position.set(s * 0.78, -1.08, z); g2.rotation.z = s * 0.25; eli.add(g2); }
  }
  const albero = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.5, 12), scuro); albero.position.y = 1.25; eli.add(albero);
  const rotore = new THREE.Group(); rotore.position.y = 1.5; eli.add(rotore);
  for (let i = 0; i < 4; i++) { const p = ombre(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 5.2), scuro)); p.position.z = 2.6; const b = new THREE.Group(); b.rotation.y = i * PI / 2; b.add(p); rotore.add(b); }
  // disco sfocato del rotore che gira veloce
  const disco = new THREE.Mesh(new THREE.CircleGeometry(5.3, 48), new THREE.MeshBasicMaterial({ color: '#30353a', transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide }));
  disco.rotation.x = -PI / 2; disco.position.y = 1.52; eli.add(disco);
  libero(g);
  return {
    gruppo: g, punto: new THREE.Vector3(0, 0, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 12, 0]; g.position.set(x, y, z); g.rotation.y = d.ry ?? 0; g.scale.setScalar(d.scala || 1);
      let dy = 0.25 * sin(t * 1.6), dz = 0, tilt = 0.04 * sin(t * 1.1);
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'arriva') { const e = easeOut(cl(k / 1.4)); dy += (a.da ?? 10) * (1 - e); tilt += 0.25 * (1 - e); }
        if (a.fai === 'vola') { dz += (a.velocita ?? 8) * k; tilt += 0.2; }
      }
      eli.position.set(0, dy, dz); eli.rotation.x = tilt;
      rotore.rotation.y = t * 38; codaR.rotation.x = t * 50;
    },
  };
}

export const COSTRUISCI_VOLO = { bomber, jet, elicottero };
