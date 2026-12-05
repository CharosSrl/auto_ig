// PRESET blocchi — oggetti della storia delle "nylon riots" (2026-12-05): modellati DETTAGLIATI, non a cubetti
// (Antonio 2026-11-30: "se si parla di un oggetto, quell'oggetto deve essere preciso, perfetto").
// La storia (Wikipedia "Nylon riots"): in guerra il nylon va nei paracadute e le calze spariscono; chi resta senza si
// dipinge la riga della cucitura dietro le gambe. Finita la guerra tornano nei negozi: a San Francisco la folla sfonda
// la vetrina e delle donne svengono, a Pittsburgh 40.000 donne in fila per 13.000 paia e scoppiano le risse.
//   gamba       la gamba da vetrina su un piedistallo, con la décolleté rossa anni '40 a punta e il tacco. Si vede
//               anche da dietro. fai: disegna (la matita per gli occhi scende dietro la gamba e traccia la riga nera
//               dalla coscia al tallone, ~1,5 s) | vesti (la calza di nylon velata sale dal piede alla coscia, ~1,1 s:
//               la riga resta e diventa la sua cucitura) | gira | salta | brilla (un riflesso passa sul nylon).
//               `riga: true` = riga già disegnata, `calza: true` = calza già su. `colore` = la scarpa.
//   vetrina     la vetrina di un grande magazzino anni '40: legno verde scuro coi filetti d'oro, insegna `testo`
//               (default "GRANDE VENDITA"), tenda rossa a pieghe dietro e le scatoline piatte col fiocco sul banco.
//               fai: rompi (il vetro va in pezzi verso l'interno e i cocci cadono) | trema. `rotta: true`.
//   paracadute  il paracadute militare a spicchi bianchi e verde oliva, con le funi e la cassa appesa.
//               Fermo in aria dondola e "respira". fai: scendi (arriva dall'alto ondeggiando, ~2,4 s) | sventola.
import { plastica, tela, rnd, boxTondo } from './geometria.js';
import { Scritta, FONT } from './scritte.js';
import { easeOut, easeBack } from './pose.js';

const cl = (x) => Math.min(1, Math.max(0, x));
const sin = Math.sin, cos = Math.cos, PI = Math.PI;
const tempo = (x, d = 0) => (x && typeof x.al === 'number' ? x.al : d);
const sstep = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const ombre = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
const libero = (o, si = true) => { o.traverse((x) => { x.userData.fuoriInquadratura = si; }); return o; };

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

// ================================================================================================ la gamba
// profilo della gamba: [y, raggio di lato, raggio avanti-dietro, spostamento indietro] dalla caviglia alla coscia.
// Il polpaccio sporge dietro, il ginocchio è stretto, la coscia si allarga.
const PROFILO = [
  [0.70, 0.150, 0.165, 0.00], [0.95, 0.168, 0.190, -0.012], [1.40, 0.235, 0.275, -0.05], [1.85, 0.285, 0.335, -0.08],
  [2.30, 0.255, 0.280, -0.04], [2.70, 0.262, 0.265, 0.00], [3.10, 0.325, 0.320, 0.00], [3.80, 0.415, 0.405, 0.00], [4.60, 0.485, 0.470, 0.00],
];
const Y0 = PROFILO[0][0], Y1 = PROFILO[PROFILO.length - 1][0];
function sezione(y) {
  let i = 0; while (i < PROFILO.length - 2 && y > PROFILO[i + 1][0]) i++;
  const a = PROFILO[i], b = PROFILO[i + 1], t = sstep(a[0], b[0], y);
  return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t];
}
// punto sulla pelle: a = 0 di lato, a = -PI/2 dietro (dove va la riga), a = PI/2 davanti (la camera)
function pelleA(y, a, gonfia, o) {
  const [rx, rz, dz] = sezione(y);
  const ginocchio = 0.025 * Math.exp(-(((y - 2.72) / 0.12) ** 2)) * Math.max(0, sin(a));       // la rotula davanti
  o.set((rx + gonfia) * cos(a), y, dz + (rz + gonfia + ginocchio) * sin(a));
  return o;
}

// il nylon: velato color carne scura, con la fascia più fitta in cima e il tallone rinforzato a punta (anni '40)
function texNylon(THREE) {
  const r = rnd(7);
  return tela(THREE, 512, 512, (c, w, h) => {
    // u (x della texture) = altezza dal basso, v (y) = giro: v 0.75 è dietro (a = -PI/2 → v = 0.75)
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) { c.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.04})`; c.fillRect(r() * w, r() * h, 1, 1); }   // trama fine
    c.fillStyle = 'rgba(40,20,10,0.55)'; c.fillRect(w * 0.9, 0, w * 0.1, h);                                         // la fascia in cima
    c.fillStyle = 'rgba(40,20,10,0.35)'; c.fillRect(w * 0.885, 0, w * 0.01, h);
    // il tallone rinforzato: una punta scura che sale dietro (Cuban heel)
    // (la texture si capovolge: v 0.75 sta a 0.25 dell'altezza del canvas)
    c.fillStyle = 'rgba(40,20,10,0.6)'; c.beginPath(); c.moveTo(0, h * 0.12); c.lineTo(w * 0.07, h * 0.12); c.lineTo(w * 0.13, h * 0.25);
    c.lineTo(w * 0.07, h * 0.38); c.lineTo(0, h * 0.38); c.closePath(); c.fill();
  });
}

function gamba(THREE, d) {
  const g = new THREE.Group(), corpo = new THREE.Group(); g.add(corpo);
  const pelle = new THREE.MeshStandardMaterial({ color: '#e9b898', roughness: 0.42, metalness: 0 });
  // la gamba
  corpo.add(ombre(new THREE.Mesh(superficie(THREE, 90, 48, (u, v, o) => pelleA(Y0 + u * (Y1 - Y0), 2 * PI * v - PI / 2, 0, o), { chiusaV: true }), pelle)));
  // il tappo in cima (gamba da vetrina): disco color crema col bordo dorato e il perno
  const [rx1, rz1] = sezione(Y1);
  const tappo = ombre(new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.08, 40), plastica(THREE, '#f3ece2', { roughness: 0.4 })));
  tappo.scale.set(rx1 + 0.01, 1, rz1 + 0.01); tappo.position.y = Y1 + 0.03; corpo.add(tappo);
  const bordo = new THREE.Mesh(new THREE.TorusGeometry(1, 0.02, 8, 48), plastica(THREE, '#d9ac45', { metalness: 0.7, roughness: 0.25 }));
  bordo.scale.set(rx1 + 0.012, rz1 + 0.012, 1); bordo.rotation.x = PI / 2; bordo.position.y = Y1 + 0.07; corpo.add(bordo);
  const perno = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.25, 16), plastica(THREE, '#c9a04a', { metalness: 0.7, roughness: 0.3 })));
  perno.position.y = Y1 + 0.18; corpo.add(perno);

  // il piede col collo alto (décolleté col tacco): percorso dal tallone alla punta
  const piedeP = (s) => new THREE.Vector3(0, 0.6 - 0.46 * sstep(0.04, 0.72, s) - 0.03 * s, -0.12 + 1.02 * s);
  const piedeW = (s) => Math.max(0.025, 0.13 + 0.055 * sstep(0, 0.62, s) - 0.16 * sstep(0.74, 1, s));
  const piedeH = (s) => Math.max(0.02, 0.17 - 0.085 * sstep(0, 0.6, s) - 0.055 * sstep(0.72, 1, s));
  const piedeA = (s, a, gonf, o) => {
    const p = piedeP(s), q = piedeP(Math.min(1, s + 0.01)).sub(piedeP(Math.max(0, s - 0.01))).normalize();
    const su = new THREE.Vector3(0, q.z, -q.y);
    return o.copy(p).add(new THREE.Vector3((piedeW(s) + gonf) * cos(a), 0, 0)).addScaledVector(su, (piedeH(s) + gonf) * sin(a));
  };
  corpo.add(ombre(new THREE.Mesh(superficie(THREE, 50, 32, (u, v, o) => piedeA(u, 2 * PI * v, 0, o), { chiusaV: true }), pelle)));
  // la scarpa: sotto e sui lati per tutto il piede, chiusa sulla punta, il contrafforte dietro
  const rosso = new THREE.MeshStandardMaterial({ color: d.colore || '#b3121f', roughness: 0.25, metalness: 0.05, side: THREE.DoubleSide });
  const scarpa = superficie(THREE, 50, 28, (u, v, o) => {
    const meta = PI * (0.62 + 0.38 * sstep(0.55, 0.78, u)) + PI * 0.35 * (1 - sstep(0.0, 0.14, u));
    const a = -PI / 2 + (v - 0.5) * 2 * Math.min(PI, meta);
    return piedeA(u, a, 0.018, o);
  });
  corpo.add(ombre(new THREE.Mesh(scarpa, rosso)));
  const suola = ombre(new THREE.Mesh(superficie(THREE, 40, 12, (u, v, o) => piedeA(u, -PI / 2 + (v - 0.5) * PI * 0.9, 0.03, o)), plastica(THREE, '#2a1410', { side: THREE.DoubleSide })));
  corpo.add(suola);
  // il tacco: sottile, che si allarga verso il piede
  const tacco = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.04, 0.46, 18), rosso)); tacco.position.set(0, 0.23, -0.1); corpo.add(tacco);
  const tacchetto = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.03, 14), plastica(THREE, '#1a0c08'))); tacchetto.position.set(0, 0.015, -0.1); corpo.add(tacchetto);

  // il piedistallo
  const base = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.12, 48), plastica(THREE, '#f4efe6', { roughness: 0.35 })));
  base.position.y = -0.06; g.add(base);
  const filo = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.018, 8, 60), plastica(THREE, '#d9ac45', { metalness: 0.7, roughness: 0.25 }));
  filo.rotation.x = PI / 2; filo.position.y = -0.02; g.add(filo);

  // la riga dietro la gamba: dalla coscia al tallone, si disegna dall'alto in basso
  const punti = []; const v3 = new THREE.Vector3();
  for (let k = 0; k <= 60; k++) { const y = 4.25 - (4.25 - 0.78) * k / 60; punti.push(pelleA(y, -PI / 2, 0.016, v3).clone()); }
  const curva = new THREE.CatmullRomCurve3(punti), NT = 120, NR = 6;
  const riga = new THREE.Mesh(new THREE.TubeGeometry(curva, NT, 0.016, NR, false), plastica(THREE, '#24140e', { roughness: 0.7 }));
  corpo.add(riga);
  // la matita per gli occhi: legno, mina, tappo scuro; la punta tocca la gamba
  const matita = new THREE.Group(); corpo.add(matita);
  const fusto = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.0, 6), plastica(THREE, '#3b2a22', { roughness: 0.4 }))); fusto.position.y = 0.62; matita.add(fusto);
  const oro = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.053, 0.053, 0.08, 12), plastica(THREE, '#d9ac45', { metalness: 0.7, roughness: 0.3 }))); oro.position.y = 1.06; matita.add(oro);
  const legno = ombre(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 6), plastica(THREE, '#e2c49a'))); legno.position.y = 0.05 + 0.02; legno.rotation.x = PI; matita.add(legno);
  const mina = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.06, 8), plastica(THREE, '#1a0f0a')); mina.position.y = -0.03; mina.rotation.x = PI; matita.add(mina);
  // la matita sta dietro e un po' di lato, inclinata verso chi guarda
  matita.rotation.set(-0.9, 0, 0.55); matita.scale.setScalar(1.5);

  // la calza: un velo appena più largo della gamba, scuro sui bordi come il nylon vero (fresnel)
  const nylon = new THREE.MeshStandardMaterial({ color: '#9c6644', map: texNylon(THREE), transparent: true, roughness: 0.38, depthWrite: false, side: THREE.FrontSide, emissive: '#000000' });
  nylon.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>',
      'float fr = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition)));\n' +
      'diffuseColor.a = clamp(mix(0.14, 0.85, pow(fr, 1.7)) + (1.0 - diffuseColor.r / 0.55) * 0.9, 0.0, 1.0);\n' +
      '#include <opaque_fragment>');
  };
  const NU = 80, NV = 48;
  const calzaGeo = superficie(THREE, NU, NV, (u, v, o) => {
    const y = 0.74 + u * (4.3 - 0.74);
    return pelleA(y, 2 * PI * v, 0.008, o);                         // v 0.75 = dietro (a = -PI/2): il tallone della texture
  }, { chiusaV: true });
  const calza = new THREE.Mesh(calzaGeo, nylon); calza.renderOrder = 2; corpo.add(calza);
  const NC = calzaGeo.index.count;
  // sul piede la calza si vede nello scollo della scarpa: un velo sul collo del piede
  const collo = new THREE.Mesh(superficie(THREE, 40, 24, (u, v, o) => piedeA(u * 0.8, 2 * PI * v, 0.006, o), { chiusaV: true }), nylon); collo.renderOrder = 2; corpo.add(collo);

  return {
    gruppo: g, punto: new THREE.Vector3(0, 2.4, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.scale.setScalar(d.scala || 1);
      let ry = (d.ry ?? 0) + 0.06 * sin(t * 0.7), dy = 0, luce = 0, kd = d.riga ? 9 : -1, kv = d.calza ? 9 : -1;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'disegna') kd = k;
        if (a.fai === 'vesti') kv = k;
        if (a.fai === 'gira') ry += 2 * PI * easeBack(cl(k / 0.9));
        if (a.fai === 'salta' && k < 0.7) dy += 0.6 * sin(PI * cl(k / 0.55));
        if (a.fai === 'brilla' && k < 1.3) luce += sin(PI * cl(k / 1.2));
      }
      g.rotation.y = ry; g.position.y += dy;
      // riga: si traccia in 1,4 s dall'alto, con la matita che segue la punta
      const kr = kd < 0 ? 0 : easeOut(cl(kd / 1.4) ** 0.9) * 0.15 + cl(kd / 1.4) * 0.85;
      riga.visible = kr > 0.005; riga.geometry.setDrawRange(0, Math.floor(kr * NT) * NR * 6);
      matita.visible = kd >= 0 && kd < 1.8;
      if (matita.visible) {
        const p = curva.getPointAt(Math.min(0.999, kr)); const via = sstep(1.4, 1.8, kd), entra = 1 - sstep(0, 0.2, kd);
        matita.position.copy(p).add(new THREE.Vector3(0.28 * via + 0.1 * entra, 0.5 * via + 0.3 * entra, -0.35 * via - 0.2 * entra));
        matita.rotation.set(-0.9, 0, 0.55 + 0.08 * sin(kd * 30) * (1 - via));
      }
      // calza: sale dal piede alla coscia in 1,1 s
      const kc = kv < 0 ? 0 : easeOut(cl(kv / 1.1));
      calza.visible = kc > 0.005; calza.geometry.setDrawRange(0, Math.floor(kc * NU) * NV * 6);
      collo.visible = kc > 0.02;
      nylon.emissive.set(luce > 0 ? '#ffd9b8' : '#000000'); nylon.emissiveIntensity = 0.35 * luce;
    },
  };
}

// ================================================================================================ la vetrina
function texInsegna(THREE, testo) {
  return tela(THREE, 1024, 160, (c, w, h) => {
    c.fillStyle = '#163a2d'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#d9ac45'; c.lineWidth = 6; c.strokeRect(14, 14, w - 28, h - 28);
    c.lineWidth = 2; c.strokeRect(26, 26, w - 52, h - 52);
    const gr = c.createLinearGradient(0, 30, 0, h - 30); gr.addColorStop(0, '#fff0b0'); gr.addColorStop(0.5, '#e2b44a'); gr.addColorStop(1, '#a87a22');
    new Scritta(c, 'insegna della vetrina', { famiglia: FONT.serif }).scrivi(testo, { x: 44, y: 32, w: w - 88, h: h - 64 }, { righe: 1, max: 92, colore: gr, ombra: { colore: '#7a5a1a', dx: 3, dy: 3 } });
  });
}
function texTenda(THREE) {
  return tela(THREE, 512, 64, (c, w, h) => {
    for (let x = 0; x < w; x++) { const s = 0.5 + 0.5 * sin(x / w * PI * 2 * 14); const k = Math.round(90 + 70 * s); c.fillStyle = `rgb(${k + 40},${Math.round(k * 0.18)},${Math.round(k * 0.25)})`; c.fillRect(x, 0, 1, h); }
  });
}
function texRiflessi(THREE) {
  return tela(THREE, 256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    for (const [x, l] of [[0.15, 0.08], [0.27, 0.03], [0.62, 0.12], [0.78, 0.04]]) {
      c.save(); c.translate(w * x, 0); c.transform(1, 0, -0.45, 1, 0, 0);
      const gr = c.createLinearGradient(0, 0, w * l, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = gr; c.fillRect(0, 0, w * l, h); c.restore();
    }
  });
}

function vetrina(THREE, d) {
  const g = new THREE.Group(), corpo = new THREE.Group(); g.add(corpo);
  const r = rnd(d.seme || 5);
  const W = 8, H = 6.2, VX = 7.0, VY0 = 0.95, VY1 = 4.6;
  const verde = plastica(THREE, '#1f4a3a', { roughness: 0.5 }), oro = plastica(THREE, '#d9ac45', { metalness: 0.65, roughness: 0.3 });
  const pezzo = (w, h, dd, x, y, z, m = verde) => { const o = ombre(new THREE.Mesh(boxTondo(THREE, w, h, dd, 0.04, 2), m)); o.position.set(x, y, z); corpo.add(o); return o; };
  pezzo(W, VY0, 0.5, 0, VY0 / 2, 0);                                     // zoccolo sotto la vetrina
  pezzo(W + 0.4, 0.08, 0.6, 0, VY0, 0.02, oro);
  for (const s of [-1, 1]) { pezzo(0.5, H, 0.6, s * (W / 2), H / 2, 0); pezzo(0.08, H - 0.4, 0.05, s * (W / 2 - 0.27), H / 2, 0.31, oro); }  // colonne
  pezzo(W + 0.6, 1.3, 0.7, 0, VY1 + 0.75, 0.05);                         // fascia dell'insegna
  const ins = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.4, 0.95), new THREE.MeshStandardMaterial({ map: texInsegna(THREE, d.testo || 'GRANDE VENDITA'), roughness: 0.5 }));
  ins.position.set(0, VY1 + 0.75, 0.41); corpo.add(ins);
  pezzo(W + 0.8, 0.14, 0.9, 0, VY1 + 1.45, 0.1, oro);                     // cornicione
  pezzo(VX + 0.2, 0.12, 0.2, 0, VY1 + 0.03, 0.05);                         // traverso sopra il vetro
  // dentro: la tenda rossa a pieghe, il banco e le scatoline piatte col fiocco
  const tenda = new THREE.Mesh(new THREE.PlaneGeometry(VX, VY1 - VY0), new THREE.MeshStandardMaterial({ map: texTenda(THREE), roughness: 0.8 }));
  tenda.position.set(0, (VY0 + VY1) / 2, -1.4); corpo.add(tenda);
  pezzo(VX, 0.1, 1.5, 0, VY0 + 0.05, -0.7, plastica(THREE, '#efe4cf'));
  const COL = ['#f4c7cf', '#fbf3e6', '#e9d3b4'];
  for (let i = 0; i < 9; i++) {
    const s = new THREE.Group(); corpo.add(s);
    const col = Math.floor(i / 3), riga2 = i % 3;
    s.position.set(-2.4 + col * 2.4 + (r() - 0.5) * 0.3, VY0 + 0.15 + riga2 * 0.16, -0.75 + (r() - 0.5) * 0.25); s.rotation.y = (r() - 0.5) * 0.5;
    s.add(ombre(new THREE.Mesh(boxTondo(THREE, 1.2, 0.14, 0.8, 0.03, 2), plastica(THREE, COL[i % 3], { roughness: 0.6 }))));
    const n1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.15, 0.82), plastica(THREE, '#b3121f')); s.add(n1);
    const n2 = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.15, 0.1), plastica(THREE, '#b3121f')); s.add(n2);
  }
  // il vetro: tanti cocci affiancati (triangoli di una griglia storta), insieme sembrano una lastra sola
  const vetroM = new THREE.MeshStandardMaterial({ color: '#d8eef4', transparent: true, opacity: 0.2, roughness: 0.05, metalness: 0.2, side: THREE.DoubleSide, depthWrite: false });
  const rifl = new THREE.Mesh(new THREE.PlaneGeometry(VX, VY1 - VY0), new THREE.MeshBasicMaterial({ map: texRiflessi(THREE), transparent: true, depthWrite: false, opacity: 0.8 }));
  rifl.position.set(0, (VY0 + VY1) / 2, 0.02); corpo.add(rifl);
  const NX = 7, NY = 5, P = [];
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
    const bordo = i === 0 || j === 0 || i === NX || j === NY;
    P.push(new THREE.Vector2(-VX / 2 + VX * i / NX + (bordo ? 0 : (r() - 0.5) * 0.7), VY0 + (VY1 - VY0) * j / NY + (bordo ? 0 : (r() - 0.5) * 0.5)));
  }
  const cocci = [];
  const tri = (a, b, c) => {
    const cen = new THREE.Vector2().add(a).add(b).add(c).multiplyScalar(1 / 3);
    const sh = new THREE.Shape([a.clone().sub(cen), b.clone().sub(cen), c.clone().sub(cen)]);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), vetroM); m.position.set(cen.x, cen.y, 0); corpo.add(m);
    const bordoV = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 })); m.add(bordoV);
    cocci.push({ m, bordoV, c0: cen.clone(), v: new THREE.Vector3((cen.x) * 0.5 + (r() - 0.5) * 2, 1 + r() * 2.5, -(2.5 + r() * 3.5)), w: new THREE.Vector3((r() - 0.5) * 12, (r() - 0.5) * 12, (r() - 0.5) * 12), terra: VY0 + 0.12 + r() * 0.1, f: r() });
  };
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const a = P[j * (NX + 1) + i], b = P[j * (NX + 1) + i + 1], c = P[(j + 1) * (NX + 1) + i], dd = P[(j + 1) * (NX + 1) + i + 1];
    if ((i + j) % 2) { tri(a, b, dd); tri(a, dd, c); } else { tri(a, b, c); tri(b, dd, c); }
  }
  return {
    gruppo: g, punto: new THREE.Vector3(0, 3.2, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.rotation.y = d.ry ?? 0; g.scale.setScalar(d.scala || 1);
      let kr = d.rotta ? 9 : -1, tr = 0;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'rompi') { kr = k; if (k < 0.8) tr += 0.08 * Math.exp(-k * 5) * sin(k * 60); }
        if (a.fai === 'trema' && k < 1.0) tr += 0.05 * Math.exp(-k * 3) * sin(k * 45);
      }
      corpo.position.x = tr; corpo.rotation.z = tr * 0.05;
      rifl.visible = kr < 0;
      cocci.forEach((q) => {
        libero(q.m, kr >= 0 && kr < 3);
        if (kr < 0) { q.m.position.set(q.c0.x, q.c0.y, 0); q.m.rotation.set(0, 0, 0); q.bordoV.material.opacity = 0; return; }
        // prima si incrina (bordi bianchi), poi vola dentro e cade sul banco
        q.bordoV.material.opacity = 0.7;
        const k = Math.max(0, Math.min(kr, 2.2) - 0.06 * q.f);
        const yy = q.c0.y + q.v.y * k - 0.5 * 14 * k * k;
        if (yy <= q.terra) {
          const tf = (q.v.y + Math.sqrt(q.v.y ** 2 + 28 * (q.c0.y - q.terra))) / 14;
          q.m.position.set(q.c0.x + q.v.x * tf, q.terra, Math.max(-1.3, q.v.z * tf));
          q.m.rotation.set(-PI / 2, 0, q.w.z * tf);
        } else {
          q.m.position.set(q.c0.x + q.v.x * k, yy, Math.max(-1.3, q.v.z * k)); q.m.rotation.set(q.w.x * k, q.w.y * k, q.w.z * k);
        }
      });
    },
  };
}

// ================================================================================================ il paracadute
function paracadute(THREE, d) {
  const g = new THREE.Group(), vela = new THREE.Group(); g.add(vela);
  const R = 2.6, N = 16, HV = 4.2;
  // la cupola a spicchi: ogni spicchio è gonfio fra due funi (bordo a festoni)
  const cols = [new THREE.Color('#f1ede2'), new THREE.Color('#6b7550')];
  const geo = superficie(THREE, 24, N * 8, (u, v, o) => {
    const a = 2 * PI * v, ph = u * PI * 0.47, sp = (v * N) % 1;
    const gonf = 1 + 0.06 * sin(PI * sp) * sstep(0.2, 1, u);
    const rr = R * sin(ph) * gonf, yy = R * 0.62 * cos(ph) - 0.12 * sin(PI * sp) * sstep(0.85, 1, u);
    o.set(rr * cos(a), yy, rr * sin(a));
  });
  const c = []; const nv = N * 8 + 1;
  for (let i = 0; i <= 24; i++) for (let j = 0; j < nv; j++) { const col = cols[Math.floor((j / (nv - 1)) * N) % 2]; c.push(col.r, col.g, col.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  vela.add(ombre(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide }))));
  const buco = new THREE.Mesh(new THREE.CircleGeometry(0.22, 20), plastica(THREE, '#2c2f22', { side: THREE.DoubleSide })); buco.rotation.x = PI / 2; buco.position.y = R * 0.62 - 0.005; vela.add(buco);
  // le funi fino all'imbrago, e la cassa con le cinghie
  const fune = new THREE.LineBasicMaterial({ color: '#3a3a30' });
  const nodo = new THREE.Vector3(0, -HV, 0);
  for (let k = 0; k < N; k++) {
    const a = 2 * PI * k / N, ph = PI * 0.47;
    const p = new THREE.Vector3(R * sin(ph) * cos(a), R * 0.62 * cos(ph), R * sin(ph) * sin(a));
    vela.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([p, nodo]), fune));
  }
  const cassa = new THREE.Group(); cassa.position.y = -HV - 0.55; vela.add(cassa);
  cassa.add(ombre(new THREE.Mesh(boxTondo(THREE, 1.0, 0.9, 1.0, 0.05, 2), plastica(THREE, '#5d6643', { roughness: 0.8 }))));
  for (const rz of [0, PI / 2]) { const ci = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.94, 0.12), plastica(THREE, '#2f2a20')); ci.rotation.y = rz; cassa.add(ci); }
  const stella = new THREE.Mesh(new THREE.CircleGeometry(0.2, 5), plastica(THREE, '#f1ede2')); stella.position.set(0.28, 0.1, 0.505); cassa.add(stella);
  return {
    gruppo: g, punto: new THREE.Vector3(0, -1.6, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 6, 0]; g.scale.setScalar(d.scala || 1);
      let dy = 0, sw = 0;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'scendi') { dy += 12 * (1 - easeOut(cl(k / 2.4))); sw += 0.25 * (1 - cl(k / 2.4)) * sin(k * 3); }
        if (a.fai === 'sventola' && k < 1.6) sw += 0.2 * Math.exp(-k * 2) * sin(k * 9);
      }
      // prima di scendere sta sopra, fuori dall'inquadratura
      const prima = (d.azioni || []).some((a) => a.fai === 'scendi' && lt < tempo(a));
      if (prima) dy = 12;
      g.position.set(x + sw * 2, y + dy + 0.15 * sin(t * 1.1), z);
      g.rotation.set(0, (d.ry ?? 0) + 0.1 * sin(t * 0.4), 0.07 * sin(t * 0.9) + sw);
      const resp = 1 + 0.03 * sin(t * 2.2);
      vela.children[0].scale.set(resp, 2 - resp, resp);
      libero(g, dy > 1);
    },
  };
}

export const COSTRUISCI_NYLON = { gamba, vetrina, paracadute };
