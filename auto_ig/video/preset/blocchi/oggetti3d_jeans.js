// PRESET blocchi — oggetti della storia dei jeans tirati dai muli (2026-12-05): modellati DETTAGLIATI, non a cubetti
// (Antonio 2026-11-30: "se si parla di un oggetto, quell'oggetto deve essere preciso, perfetto"). Solo i muli, che sono
// "personaggi", restano a blocchi come il cane.
// La storia (Levi Strauss & Co., "Re-enacting our famous Two Horse Pull", 2023; "Horse Power", 2014): dal 1886 sulla
// pezza di cuoio dietro i jeans c'è il disegno di due cavalli che provano a strappare un paio di jeans. Nel 1942, a Maui,
// il direttore di un negozio ci attacca due muli: i jeans si strappano, lui scrive all'azienda e l'azienda lo rimborsa.
//   jeans    i jeans a cinque tasche, denim indigo con la diagonale del twill: cintura con i passanti, bottone di rame,
//            patta con la cucitura a J, tasche davanti col taschino, rivetti di rame, cuciture arancioni, tasche dietro
//            (cucitura semplice, niente "ali" di marchio), risvolto con la cimosa, la pezza di cuoio dietro in vita
//            col disegno dei due cavalli (senza scritte né logo). Appesi alla gruccia di Cintre con le mollette.
//            fai: gira | sventola | salta | trema | brilla | retro (si girano e mostrano la pezza) | fronte | strappa
//            opzioni: colore, strappato: true (già in due), retro: true (già di spalle), gruccia: false
//   tiro     la scena del gancio: i jeans in aria a gambe aperte, una fune da ogni orlo a un mulo, i muli girati in
//            direzioni opposte. `tirando: true` = tirano già dal fotogramma 0 (vivo).
//            fai: tira (i muli puntano gli zoccoli, le funi si tendono, i jeans tremano) | strappa (i jeans si aprono
//            in due con i fili e i pezzetti di stoffa, le due metà volano coi muli che fanno lo strattone) | raglia
//            opzioni: dist (metà distanza tra i muli, default 9.5), strappato: true (scena dopo: già in due, muli fermi)
//   mulo     un mulo da solo (cammina con da → a come il cane; fai: raglia | scalcia | tira)
//   assegno  l'assegno del rimborso: carta verdina col fondo a onde, le righe, il nome, la cifra e la firma (nessun
//            marchio). fai: vola (entra girando da `da`) | sventola | brilla | gira | salta
import { plastica, tono, tela, rnd, boxTondo } from './geometria.js';
import { Scritta, FONT } from './scritte.js';
import { easeOut, easeInOut, easeBack } from './pose.js';

const cl = (x) => Math.min(1, Math.max(0, x));
const sin = Math.sin, cos = Math.cos, PI = Math.PI;
const tempo = (x, d = 0) => (x && typeof x.al === 'number' ? x.al : d);
const ombre = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
const V = (THREE, p) => new THREE.Vector3(...p);

// ================================================================================================ il denim
function texDenim(THREE, col) {
  const t = tela(THREE, 256, 256, (c, w, h) => {
    c.fillStyle = col; c.fillRect(0, 0, w, h);
    const r = rnd(41);
    // la diagonale del twill: righine chiare a 45°, fitte
    c.strokeStyle = 'rgba(255,255,255,0.10)'; c.lineWidth = 1.4;
    for (let i = -h; i < w; i += 4) { c.beginPath(); c.moveTo(i, h); c.lineTo(i + h, 0); c.stroke(); }
    // fiammature (slub) e puntini di trama bianca
    for (let i = 0; i < 1800; i++) { c.fillStyle = r() < 0.6 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,30,0.14)'; c.fillRect(r() * w, r() * h, 1 + r() * 5, 1); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t;
}
// lo scolorito sulle cosce (whiskers leggeri): una texture a parte sulle gambe, più chiara in alto davanti
function texGamba(THREE, col) {
  const t = tela(THREE, 256, 512, (c, w, h) => {
    c.fillStyle = col; c.fillRect(0, 0, w, h);
    const gr = c.createRadialGradient(w * 0.5, h * 0.22, 10, w * 0.5, h * 0.22, w * 0.55);
    gr.addColorStop(0, 'rgba(190,210,240,0.35)'); gr.addColorStop(1, 'rgba(190,210,240,0)');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    const g2 = c.createRadialGradient(w * 0.5, h * 0.62, 6, w * 0.5, h * 0.62, w * 0.35);
    g2.addColorStop(0, 'rgba(190,210,240,0.22)'); g2.addColorStop(1, 'rgba(190,210,240,0)');
    c.fillStyle = g2; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(255,255,255,0.10)'; c.lineWidth = 1.4;
    for (let i = -h; i < w; i += 4) { c.beginPath(); c.moveTo(i, h); c.lineTo(i + h, 0); c.stroke(); }
    const r = rnd(9);
    for (let i = 0; i < 2600; i++) { c.fillStyle = r() < 0.6 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,30,0.14)'; c.fillRect(r() * w, r() * h, 1 + r() * 5, 1); }
    // baffi (whiskers) sul davanti, in alto: tratti chiari a ventaglio
    c.strokeStyle = 'rgba(210,225,250,0.28)'; c.lineWidth = 3;
    for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(w * 0.42, h * (0.06 + k * 0.03)); c.quadraticCurveTo(w * 0.52, h * (0.07 + k * 0.03), w * 0.62, h * (0.05 + k * 0.035)); c.stroke(); }
  });
  return t;
}

// la pezza di cuoio: due cavalli girati in direzioni opposte, un paio di jeans in mezzo, un uomo accanto a ogni cavallo.
// Solo il disegno, niente scritte né marchio. `x0,y0,s` per disegnarla anche sulla carta.
export function disegnaPezza(c, w, h) {
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#c99a66'); g.addColorStop(0.5, '#b8844f'); g.addColorStop(1, '#a5733f');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  const r = rnd(5);
  for (let i = 0; i < 2400; i++) { c.fillStyle = r() < 0.5 ? 'rgba(80,40,10,0.10)' : 'rgba(255,230,190,0.10)'; c.beginPath(); c.arc(r() * w, r() * h, 0.6 + r() * 1.6, 0, 7); c.fill(); }
  // bordo impresso e cucitura
  c.strokeStyle = 'rgba(70,35,10,0.55)'; c.lineWidth = w * 0.012; c.strokeRect(w * 0.06, h * 0.08, w * 0.88, h * 0.84);
  c.save(); c.strokeStyle = 'rgba(255,214,150,0.9)'; c.lineWidth = w * 0.008; c.setLineDash([w * 0.022, w * 0.016]);
  c.strokeRect(w * 0.025, h * 0.035, w * 0.95, h * 0.93); c.restore();
  // fregi in alto e in basso (al posto delle scritte): righe impresse
  c.fillStyle = 'rgba(70,35,10,0.5)';
  for (const y of [0.14, 0.17, 0.83, 0.86]) c.fillRect(w * 0.12, h * y, w * 0.76, h * 0.012);
  // il disegno impresso, marrone scuro, con un filo di luce sotto (effetto sbalzo)
  const disegno = (col, dx, dy) => {
    c.save(); c.translate(dx, dy); c.fillStyle = col; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round';
    const T = 0.76, cx = w * 0.5;
    // i jeans in mezzo: cintura, bacino e le due gambe tirate in fuori e in giù
    c.fillRect(cx - w * 0.055, h * 0.36, w * 0.11, h * 0.04);
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(cx, h * 0.40); c.lineTo(cx + s * w * 0.055, h * 0.40); c.lineTo(cx + s * w * 0.16, h * 0.53);
      c.lineTo(cx + s * w * 0.145, h * 0.57); c.lineTo(cx + s * w * 0.01, h * 0.47); c.closePath(); c.fill();
    }
    c.lineWidth = w * 0.007;
    for (const s of [-1, 1]) {
      const X = (x) => cx + s * w * x, Y = (y) => h * y;
      // la catena dall'orlo al cavallo (anelli)
      for (let k = 0; k < 4; k++) { const u = (k + 0.5) / 4; c.beginPath(); c.ellipse(X(0.155 + 0.04 * u), Y(0.545 - 0.03 * u), w * 0.008, h * 0.008, 0, 0, 7); c.stroke(); }
      // il cavallo, girato verso l'esterno, piegato in avanti a tirare
      c.beginPath(); c.ellipse(X(0.27), Y(0.53), w * 0.075, h * 0.075, 0, 0, 7); c.fill();                          // corpo
      c.beginPath(); c.moveTo(X(0.30), Y(0.47)); c.lineTo(X(0.355), Y(0.385)); c.lineTo(X(0.385), Y(0.40)); c.lineTo(X(0.345), Y(0.56)); c.closePath(); c.fill();   // collo
      c.save(); c.translate(X(0.385), Y(0.41)); c.rotate(s * 0.75); c.beginPath(); c.ellipse(s * w * 0.022, 0, w * 0.034, h * 0.022, 0, 0, 7); c.fill(); c.restore();  // testa col muso in giù
      c.beginPath(); c.moveTo(X(0.36), Y(0.38)); c.lineTo(X(0.365), Y(0.34)); c.lineTo(X(0.375), Y(0.385)); c.fill();          // orecchio
      c.beginPath(); c.moveTo(X(0.30), Y(0.47)); c.quadraticCurveTo(X(0.33), Y(0.43), X(0.355), Y(0.385)); c.lineWidth = w * 0.012; c.stroke();   // criniera
      c.lineWidth = w * 0.017;
      c.beginPath(); c.moveTo(X(0.32), Y(0.57)); c.lineTo(X(0.37), Y(T)); c.moveTo(X(0.30), Y(0.58)); c.lineTo(X(0.335), Y(T));   // zampe davanti, protese
      c.moveTo(X(0.235), Y(0.57)); c.lineTo(X(0.19), Y(T)); c.moveTo(X(0.255), Y(0.58)); c.lineTo(X(0.225), Y(T)); c.stroke();     // zampe dietro, che spingono
      c.lineWidth = w * 0.011; c.beginPath(); c.moveTo(X(0.20), Y(0.50)); c.quadraticCurveTo(X(0.17), Y(0.53), X(0.175), Y(0.62)); c.stroke();   // coda
      c.lineWidth = w * 0.005; c.beginPath(); c.moveTo(X(0.20), Y(0.53)); c.lineTo(X(0.195), Y(0.535)); c.stroke();
    }
    c.fillRect(w * 0.1, h * T, w * 0.8, h * 0.012);                                                                   // terreno
    for (let k = 0; k < 14; k++) c.fillRect(w * (0.12 + k * 0.055), h * (T + 0.02), w * 0.025, h * 0.006);
    c.restore();
  };
  disegno('rgba(255,222,170,0.45)', w * 0.004, h * 0.006);
  disegno('#5a3214', 0, 0);
}

// un pezzo di cilindro ellittico aperto (mezza vita, mezzo bacino), theta come in three: x = r sin θ, z = r cos θ
function guscio(THREE, rTop, rBot, h, th0, thL, mat, zs = 0.58) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, 36, 1, true, th0, thL), mat); m.scale.z = zs; return ombre(m);
}
// punto sulla superficie di un guscio ellittico (raggio r, schiacciato zs) all'angolo θ
const supe = (r, th, zs = 0.58, fuori = 0.012) => [(r + fuori) * sin(th), (r + fuori) * cos(th) * zs];

// costruisce i jeans in due metà (s = -1 sinistra di chi guarda, +1 destra), con l'origine in vita al centro
function costruisciJeans(THREE, { colore = '#2d4a7c' } = {}) {
  const denim = new THREE.MeshPhysicalMaterial({ color: '#ffffff', map: texDenim(THREE, colore), roughness: 0.92, sheen: 0.4, sheenColor: new THREE.Color('#9fb6e0'), side: THREE.DoubleSide });
  const gambaM = new THREE.MeshPhysicalMaterial({ color: '#ffffff', map: texGamba(THREE, colore), roughness: 0.92, sheen: 0.4, sheenColor: new THREE.Color('#9fb6e0'), side: THREE.DoubleSide });
  const fondo = new THREE.MeshStandardMaterial({ color: tono(colore, -0.55), roughness: 1, side: THREE.DoubleSide });
  const cuc = new THREE.MeshStandardMaterial({ color: '#e7962f', roughness: 0.6 });
  const rame = plastica(THREE, '#c9814a', { metalness: 0.85, roughness: 0.3 });
  const rovescio = new THREE.MeshStandardMaterial({ color: '#c9d3e6', roughness: 0.95, map: texDenim(THREE, '#b7c3db') });   // il dentro, chiaro
  const cimosa = tela(THREE, 256, 16, (c, w, h) => { c.fillStyle = '#f2efe6'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8232c'; c.fillRect(0, h * 0.4, w, h * 0.22); });
  const pezzaM = new THREE.MeshStandardMaterial({ map: tela(THREE, 512, 352, disegnaPezza), roughness: 0.75 });
  const mats = [denim, gambaM, fondo, cuc, rovescio];
  const R = 1.0, ZS = 0.58, VITA = 0.26, BAC = 0.95;
  const meta = {}, orli = {}, perni = {};
  for (const s of [-1, 1]) {
    const m = new THREE.Group(); meta[s] = m;
    const th0 = s > 0 ? 0 : PI;
    // cintura (vita) e bacino
    const cint = guscio(THREE, R, R, VITA, th0, PI, denim); cint.position.y = -VITA / 2; m.add(cint);
    const bac = guscio(THREE, R + 0.01, R + 0.04, BAC, th0, PI, denim); bac.position.y = -VITA - BAC / 2; m.add(bac);
    const tappo = new THREE.Mesh(new THREE.CircleGeometry(R - 0.02, 36, th0 - PI / 2 * 0, PI), fondo);   // l'apertura in vita, buia
    tappo.rotation.x = -PI / 2; tappo.scale.y = ZS; tappo.position.y = -0.04; m.add(tappo);
    // le due righe di cucitura arancione della cintura
    for (const y of [-0.035, -VITA + 0.035]) { const r = guscio(THREE, R + 0.008, R + 0.008, 0.018, th0, PI, cuc); r.position.y = y; m.add(r); }
    const giro = guscio(THREE, R + 0.012, R + 0.012, 0.02, th0, PI, cuc); giro.position.y = -VITA; m.add(giro);
    // passanti: davanti, di fianco, dietro
    for (const th of [0.55, 1.45, 2.45]) {
      const [x, z] = supe(R, s * th, ZS, 0.03);
      const p = ombre(new THREE.Mesh(boxTondo(THREE, 0.1, 0.34, 0.04, 0.015, 1), denim)); p.position.set(x, -VITA / 2, z); p.rotation.y = Math.atan2(x, z / ZS * ZS); m.add(p);
    }
    // tasca davanti: la bocca curva con la doppia cucitura, il taschino (solo a destra di chi le porta = s -1), rivetti
    const bocca = [];
    for (let i = 0; i <= 10; i++) { const u = i / 10, th = s * (0.45 + 0.95 * u), y = -0.04 - 0.62 * Math.sin(u * PI / 2) ** 1.4; const [x, z] = supe(R + 0.03 * u, th, ZS, 0.015); bocca.push(new THREE.Vector3(x, y, z)); }
    const cb = new THREE.CatmullRomCurve3(bocca);
    m.add(new THREE.Mesh(new THREE.TubeGeometry(cb, 30, 0.014, 5, false), cuc));
    const bocca2 = bocca.map((p) => p.clone().add(new THREE.Vector3(s * 0.05, -0.06, 0)));
    m.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bocca2), 30, 0.011, 5, false), cuc));
    const ombraB = new THREE.Mesh(new THREE.TubeGeometry(cb, 30, 0.03, 5, false), fondo); ombraB.scale.set(0.997, 1, 0.997); ombraB.position.y = -0.03; m.add(ombraB);
    for (const p of [bocca[0], bocca[10]]) { const rv = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), rame); rv.position.copy(p); rv.position.y -= 0.02; m.add(rv); }
    if (s < 0) {
      const tq = [];
      for (const [th, y] of [[0.62, -0.06], [0.98, -0.06], [0.98, -0.42], [0.62, -0.42], [0.62, -0.06]]) { const [x, z] = supe(R, -th, ZS, 0.016); tq.push(new THREE.Vector3(x, y - VITA * 0.4, z)); }
      m.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tq, false, 'catmullrom', 0), 40, 0.011, 4, false), cuc));
    }
    // patta (solo sulla metà sinistra di chi guarda): la cucitura a J e il bottone di rame in vita
    if (s < 0) {
      const j = [];
      for (let i = 0; i <= 12; i++) { const u = i / 12, ang = u < 0.7 ? 0.2 : 0.2 * (1 - (u - 0.7) / 0.3) + 0.0; const y = -VITA - 0.8 * Math.min(u / 0.7, 1) - (u > 0.7 ? 0.08 * Math.sin((u - 0.7) / 0.3 * PI / 2) : 0); const [x, z] = supe(R + 0.06, -ang, ZS, 0.016); j.push(new THREE.Vector3(u > 0.7 ? x * (1 - (u - 0.7) / 0.3) : x, y, z)); }
      m.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(j), 30, 0.013, 5, false), cuc));
      const bt = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 20), rame)); bt.rotation.x = PI / 2; const [bx, bz] = supe(R, -0.02, ZS, 0.03); bt.position.set(bx, -VITA / 2, bz); m.add(bt);
    }
    // tasca dietro: una pezza a punta con la cornice cucita e una cucitura dritta (non le "ali" di marchio)
    {
      const th = s * (PI - 0.55), [x, z] = supe(R + 0.05, th, ZS, 0.02);
      const sh = new THREE.Shape(); sh.moveTo(-0.33, 0.32); sh.lineTo(0.33, 0.32); sh.lineTo(0.3, -0.24); sh.lineTo(0, -0.36); sh.lineTo(-0.3, -0.24); sh.closePath();
      const pt = ombre(new THREE.Mesh(new THREE.ShapeGeometry(sh, 6), denim)); pt.position.set(x, -VITA - 0.42, z); pt.rotation.y = Math.atan2(sin(th), cos(th) / ZS * 0.62) ; m.add(pt);
      const bordo = sh.getPoints(4).map((p) => new THREE.Vector3(p.x * 0.9, p.y * 0.9, 0.01));
      const cb2 = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bordo, true, 'catmullrom', 0), 40, 0.011, 4, true), cuc); pt.add(cb2);
      const dritta = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.018, 0.012), cuc); dritta.position.set(0, 0.2, 0.012); pt.add(dritta);
      for (const sx of [-0.3, 0.3]) { const rv = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), rame); rv.position.set(sx, 0.3, 0.01); pt.add(rv); }
      // la pezza di cuoio sulla cintura dietro, solo su un fianco (s = -1: a destra di chi guarda da dietro)
      if (s < 0) {
        const th2 = -(PI - 0.4), [px, pz] = supe(R, th2, ZS, 0.035);
        const pz2 = ombre(new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.45, 0.03), [pezzaM, pezzaM, pezzaM, pezzaM, pezzaM, pezzaM]));
        pz2.position.set(px, -VITA / 2 - 0.02, pz); pz2.rotation.y = Math.atan2(sin(th2), cos(th2) / ZS * 0.62); m.add(pz2);
        m.userData.pezza = pz2;
      }
    }
    // gamba: perno all'anca, gamba al tornio che si stringe verso l'orlo, cucitura esterna, risvolto con la cimosa
    const perno = new THREE.Group(); perno.position.set(s * 0.47, -VITA - BAC * 0.5, 0); m.add(perno); perni[s] = perno;
    const L = 3.35;
    const prof = [[0.05, 0.5], [-0.35, 0.56], [-0.9, 0.53], [-1.6, 0.48], [-2.4, 0.44], [-L, 0.43]];
    const leg = ombre(new THREE.Mesh(new THREE.LatheGeometry([...prof].sort((a, b) => a[0] - b[0]).map(([y, r]) => new THREE.Vector2(r, y)), 36), gambaM));
    leg.scale.z = 0.92; perno.add(leg);
    const lato = new THREE.Mesh(new THREE.CylinderGeometry(0.535, 0.435, L - 0.9, 36, 1, true, s > 0 ? PI / 2 - 0.03 : -PI / 2 - 0.03, 0.06), cuc); lato.scale.z = 0.92; lato.position.y = -0.9 - (L - 0.9) / 2; perno.add(lato);
    const risv = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.26, 36, 1, true), rovescio)); risv.scale.z = 0.94; risv.position.y = -L + 0.1; perno.add(risv);
    const cim = new THREE.Mesh(new THREE.CylinderGeometry(0.455, 0.455, 0.07, 36, 1, true, s > 0 ? PI / 2 - 0.25 : -PI / 2 - 0.25, 0.5), new THREE.MeshStandardMaterial({ map: cimosa, roughness: 0.8 }));
    cim.scale.z = 0.94; cim.position.y = -L + 0.1; perno.add(cim);
    const buco = new THREE.Mesh(new THREE.CircleGeometry(0.42, 30), fondo); buco.rotation.x = PI / 2; buco.scale.y = 0.92; buco.position.y = -L - 0.02; perno.add(buco);
    if (s < 0) {   // il cavallo: chiude la V tra le due gambe sotto il bacino
      const cav = ombre(new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 16, 0, PI * 2, PI / 2, PI / 2), denim)); cav.scale.set(1.0, 0.55, 1.12); cav.position.set(0, -VITA - BAC + 0.04, 0); m.add(cav);
    }
    const orlo = new THREE.Object3D(); orlo.position.y = -L + 0.05; perno.add(orlo); orli[s] = orlo;
  }
  return { meta, orli, perni, mats, VITA, BAC };
}

// i fili bianchi che restano tesi un attimo quando si strappa, e i pezzetti di stoffa che volano
function strappoFx(THREE, g, n = 22, seme = 3) {
  const r = rnd(seme), filoM = new THREE.MeshBasicMaterial({ color: '#eef2fb', transparent: true });
  const fili = []; for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 4), filoM); f.visible = false; g.add(f); fili.push({ f, y: -0.1 - r() * 1.5, z: (r() - 0.5) * 1.0 }); }
  const bitM = new THREE.MeshStandardMaterial({ color: '#3c5a8e', roughness: 0.9, side: THREE.DoubleSide, transparent: true });
  const bits = []; for (let i = 0; i < n; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.09 + r() * 0.08, 0.05 + r() * 0.05), bitM); b.visible = false; g.add(b);
    bits.push({ b, v: [(r() - 0.5) * 5, 2 + r() * 4, (r() - 0.5) * 4], y0: -0.2 - r() * 1.4, rot: [r() * 9, r() * 9, r() * 9] }); }
  const a = new THREE.Vector3(), b2 = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  return (k, sep) => {
    for (const { f, y, z } of fili) {
      const on = k >= 0 && k < 0.4; f.visible = on; if (!on) continue;
      a.set(-sep, y, z); b2.set(sep, y + 0.05 * sin(y * 9), z);
      f.position.copy(a).add(b2).multiplyScalar(0.5); const L = a.distanceTo(b2); f.scale.set(1, Math.max(0.01, L), 1);
      f.quaternion.setFromUnitVectors(up, b2.clone().sub(a).normalize()); filoM.opacity = 1 - k / 0.4;
    }
    for (const { b, v, y0, rot } of bits) {
      const on = k >= 0 && k < 1.4; b.visible = on; if (!on) continue;
      b.position.set(v[0] * k * 0.6, y0 + v[1] * k - 4.9 * k * k, v[2] * k * 0.6); b.rotation.set(rot[0] * k, rot[1] * k, rot[2] * k);
      bitM.opacity = 1 - cl((k - 0.9) / 0.5);
    }
  };
}

// la gruccia di Cintre per i pantaloni lunghi: arco di legno, gancio d'oro, barra con le mollette
function gruccia(THREE, g, y) {
  const legno = plastica(THREE, '#b9824a', { roughness: 0.45 }), oro = plastica(THREE, '#e0b64a', { metalness: 0.7, roughness: 0.25 });
  const metallo = plastica(THREE, '#c9ccd2', { metalness: 0.8, roughness: 0.25 });
  const arco = new THREE.CatmullRomCurve3([[-1.25, y - 0.2, 0], [-0.6, y + 0.03, 0], [0, y + 0.1, 0], [0.6, y + 0.03, 0], [1.25, y - 0.2, 0]].map((p) => V(THREE, p)));
  g.add(ombre(new THREE.Mesh(new THREE.TubeGeometry(arco, 40, 0.08, 12, false), legno)));
  const barra = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 12), legno); barra.rotation.z = PI / 2; barra.position.y = y - 0.24; g.add(ombre(barra));
  const gancio = new THREE.CatmullRomCurve3([[0, y + 0.1, 0], [0, y + 0.55, 0], [0.05, y + 0.8, 0], [0.24, y + 0.92, 0], [0.4, y + 0.82, 0], [0.4, y + 0.66, 0]].map((p) => V(THREE, p)));
  g.add(ombre(new THREE.Mesh(new THREE.TubeGeometry(gancio, 32, 0.045, 8, false), oro)));
  for (const s of [-1, 1]) {
    const m = new THREE.Group(); m.position.set(s * 0.92, y - 0.24, 0); g.add(m);
    const anello = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 6, 16), metallo); anello.rotation.y = PI / 2; m.add(anello);
    for (const z of [-1, 1]) { const ganascia = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.28, 0.035), metallo); ganascia.position.set(0, -0.2, z * 0.6); m.add(ombre(ganascia)); }
  }
}

// ================================================================================================ i jeans appesi
function jeans(THREE, d) {
  const g = new THREE.Group(), perno = new THREE.Group(), capo = new THREE.Group(); g.add(perno); perno.add(capo);
  const J = costruisciJeans(THREE, { colore: d.colore });
  for (const s of [-1, 1]) capo.add(J.meta[s]);
  const fx = new THREE.Group(); capo.add(fx); const fxF = strappoFx(THREE, fx, 18, 7);
  const ALTO = 4.95; perno.position.y = ALTO; capo.position.y = -0.18;
  if (d.gruccia !== false) gruccia(THREE, perno, 0.12);
  return {
    gruppo: g, punto: new THREE.Vector3(0, ALTO - 1.9, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.scale.setScalar(d.scala || 1);
      let ry = (d.ry ?? 0) + (d.retro ? PI : 0) + 0.12 * sin(t * 0.8), rz = 0.03 * sin(t * 1.3), dy = 0.06 * sin(t * 1.7), lampo = 0, svent = 0, strappo = d.strappato ? 9 : -1;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'gira') ry += 2 * PI * easeBack(cl(k / 0.75));
        if (a.fai === 'retro') ry += PI * easeBack(cl(k / 0.7));
        if (a.fai === 'fronte') ry -= PI * easeBack(cl(k / 0.7));
        if (a.fai === 'sventola' && k < 1.6) { rz += 0.25 * Math.exp(-k * 2) * sin(k * 14); svent = Math.exp(-k * 2.2); }
        if (a.fai === 'salta') dy += 1.0 * Math.max(0, sin(PI * cl(k / 0.6)));
        if (a.fai === 'trema' && k < 1.2) { rz += 0.05 * Math.exp(-k * 2.5) * sin(k * 48); dy += 0.03 * Math.exp(-k * 2.5) * sin(k * 61); }
        if (a.fai === 'brilla') lampo = Math.max(lampo, 0.7 * Math.exp(-k * 3));
        if (a.fai === 'strappa') strappo = k;
      }
      const sep = strappo < 0 ? 0 : 0.5 * easeOut(cl(strappo / 0.35));
      for (const s of [-1, 1]) {
        J.meta[s].position.x = s * sep; J.meta[s].rotation.z = s * 0.18 * easeOut(cl(strappo / 0.5)) * (strappo >= 0 ? 1 : 0);
        J.perni[s].rotation.x = svent * 0.25 * sin(t * 18 + s);
      }
      fxF(d.strappato ? -1 : strappo, sep);
      for (const m of J.mats) { m.emissive = m.emissive || new THREE.Color(); m.emissive.set('#ffffff'); m.emissiveIntensity = 0.35 * lampo; }
      perno.rotation.set(0, 0, rz); g.rotation.y = ry; g.position.y += dy;
    },
  };
}

// ================================================================================================ il mulo
// a blocchi come il cane (è un personaggio): corpo lungo, orecchie lunghissime dritte, criniera corta a spazzola,
// muso chiaro, coda col ciuffo, zoccoli scuri, il collare da tiro di cuoio con le tirelle ai fianchi.
function blocco(THREE, g, w, h, dd, c, x, y, z, { r = 0.08, ex } = {}) {
  const m = new THREE.Mesh(boxTondo(THREE, w, h, dd, r, 2), typeof c === 'string' ? plastica(THREE, c, ex) : c);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function creaMulo(THREE, { colore = '#7a5a44', seme = 1 } = {}) {
  const g = new THREE.Group(), col = colore, chiaro = '#e3d2bb', scuro = tono(col, -0.55), cuoio = '#5b3720', ottone = plastica(THREE, '#d9a441', { metalness: 0.7, roughness: 0.3 });
  const corpo = new THREE.Group(); corpo.position.y = 2.75; g.add(corpo);
  blocco(THREE, corpo, 1.7, 1.55, 3.4, col, 0, 0, 0, { r: 0.45 });
  blocco(THREE, corpo, 1.5, 0.5, 2.6, chiaro, 0, -0.6, 0, { r: 0.24 });                       // pancia più chiara
  const collo = new THREE.Group(); collo.position.set(0, 0.45, 1.45); corpo.add(collo);
  blocco(THREE, collo, 0.95, 1.7, 1.1, col, 0, 0.75, 0.2, { r: 0.35 }).rotation.x = 0.55;
  for (let i = 0; i < 7; i++) blocco(THREE, collo, 0.26, 0.32, 0.3, scuro, 0, 0.55 + i * 0.2, -0.2 - i * 0.03 + i * 0.13, { r: 0.08 });   // criniera a spazzola
  const testa = new THREE.Group(); testa.position.set(0, 1.55, 0.75); collo.add(testa);
  blocco(THREE, testa, 0.95, 0.95, 1.05, col, 0, 0.05, 0, { r: 0.3 });
  const muso = new THREE.Group(); muso.position.set(0, -0.28, 0.75); testa.add(muso);
  blocco(THREE, muso, 0.82, 0.62, 0.85, chiaro, 0, 0.05, 0.05, { r: 0.26 });
  const mascella = blocco(THREE, muso, 0.72, 0.22, 0.72, chiaro, 0, -0.3, 0.02, { r: 0.1 });
  blocco(THREE, muso, 0.7, 0.08, 0.3, '#3a2a22', 0, -0.18, 0.4, { r: 0.03 });                  // la bocca
  for (const s of [-1, 1]) {
    const n = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), plastica(THREE, '#3a2a22')); n.scale.set(1, 0.7, 0.6); n.position.set(s * 0.2, 0.2, 0.48); muso.add(n);   // narici
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 14), plastica(THREE, '#ffffff', { roughness: 0.3 })); o.position.set(s * 0.44, 0.22, 0.32); testa.add(o);
    const pu = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), plastica(THREE, '#1b120c', { roughness: 0.15 })); pu.position.set(s * 0.02, 0, 0.08); o.add(pu);
    const lu = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' })); lu.position.set(0.03, 0.04, 0.08); pu.add(lu);
    const palp = blocco(THREE, testa, 0.34, 0.08, 0.32, scuro, s * 0.44, 0.38, 0.3, { r: 0.03 }); palp.rotation.z = -s * 0.25;   // sopracciglio: mulo testardo
  }
  const orecchie = [-1, 1].map((s) => {
    const p = new THREE.Group(); p.position.set(s * 0.3, 0.5, -0.15); testa.add(p);
    blocco(THREE, p, 0.3, 1.2, 0.2, col, 0, 0.55, 0, { r: 0.12 });
    blocco(THREE, p, 0.16, 0.85, 0.06, '#c99f8a', 0, 0.55, 0.09, { r: 0.04 });               // dentro rosato
    blocco(THREE, p, 0.3, 0.25, 0.22, scuro, 0, 1.12, 0, { r: 0.1 });                        // punta scura
    p.rotation.z = -s * 0.18; return p;
  });
  // collare da tiro (cuoio imbottito con le punte d'ottone) e tirelle lungo i fianchi fino al bilancino dietro
  const coll = ombre(new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.17, 10, 26), plastica(THREE, cuoio, { roughness: 0.5 }))); coll.position.set(0, 0.35, 0.3); coll.rotation.x = 0.55 - PI / 2 + PI / 2; coll.scale.set(1, 1.15, 1); collo.add(coll);
  for (const s of [-1, 1]) { const pu = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.35, 10), ottone); pu.position.set(s * 0.55, 1.05, 0.3); pu.rotation.z = -s * 0.5; collo.add(pu); }
  for (const s of [-1, 1]) blocco(THREE, corpo, 0.06, 0.16, 3.6, cuoio, s * 0.88, 0.1, -0.2, { r: 0.02 });
  blocco(THREE, corpo, 1.82, 0.22, 0.24, cuoio, 0, 0.05, 0.6, { r: 0.04 });                    // sottopancia
  const bil = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.0, 10), plastica(THREE, '#8a5a32')); bil.rotation.z = PI / 2; bil.position.set(0, 0.1, -2.15); corpo.add(ombre(bil));   // bilancino
  const coda = new THREE.Group(); coda.position.set(0, 0.45, -1.7); corpo.add(coda);
  blocco(THREE, coda, 0.18, 0.18, 0.9, col, 0, 0, -0.4, { r: 0.08 }); blocco(THREE, coda, 0.3, 0.3, 0.6, scuro, 0, 0, -1.0, { r: 0.13 });
  coda.rotation.x = -1.2;
  const zampe = [[-0.55, 1.2], [0.55, 1.2], [-0.55, -1.2], [0.55, -1.2]].map(([x, z]) => {
    const p = new THREE.Group(); p.position.set(x, 2.3, z); g.add(p);
    blocco(THREE, p, 0.48, 2.0, 0.52, col, 0, -1.0, 0, { r: 0.16 });
    blocco(THREE, p, 0.54, 0.3, 0.6, '#2a1d16', 0, -2.12, 0.03, { r: 0.08 });               // zoccolo
    return p;
  });
  const attacco = new THREE.Object3D(); attacco.position.set(0, 0.1, -2.15); corpo.add(attacco);   // dove si lega la fune
  return { g, corpo, collo, testa, mascella, orecchie, coda, zampe, attacco };
}
// pose del mulo: amp = quanto pesta (0..1), fase, spinta = quanto si piega in avanti a tirare, raglio 0..1
function posaMulo(M, { fase = 0, amp = 0, spinta = 0, raglio = 0, scalcia = 0, t = 0 }) {
  M.zampe.forEach((p, i) => { p.rotation.x = 0.5 * amp * sin(fase + (i === 0 || i === 3 ? 0 : PI)) - spinta * (i < 2 ? -0.35 : 0.45); });
  M.corpo.position.y = 2.75 - 0.25 * spinta + 0.08 * amp * Math.abs(sin(fase)) + 0.02 * sin(t * 2.2);
  M.corpo.rotation.x = 0.1 * spinta - 0.35 * scalcia;
  M.zampe[2].rotation.x -= 1.2 * scalcia; M.zampe[3].rotation.x -= 1.2 * scalcia;
  M.collo.rotation.x = 0.35 * spinta - 0.5 * raglio + 0.04 * sin(t * 1.6);
  M.testa.rotation.x = -0.3 * raglio; M.mascella.position.y = -0.3 - 0.25 * raglio;
  M.orecchie.forEach((p, i) => { p.rotation.x = -0.5 * spinta + 0.4 * raglio + 0.06 * sin(t * 3 + i); });
  M.coda.rotation.y = 0.35 * sin(t * 2.5); M.coda.rotation.x = -1.2 + 0.4 * spinta;
}

function mulo(THREE, d) {
  const M = creaMulo(THREE, { colore: d.colore }); const g = M.g;
  return {
    gruppo: g, punto: new THREE.Vector3(0, 3.2, 0),
    aggiorna(lt, t) {
      let x, z, ry = d.ry ?? 0, fase = 0, amp = 0;
      const dove = d.dove || [0, 0, 0];
      if (d.da && d.a) {
        const t0 = d.parte?.al ?? 0, tc = d.durata ?? 2.2, k = easeInOut((lt - t0) / tc);
        const dx = d.a[0] - d.da[0], dz = d.a[1] - d.da[1], L = Math.hypot(dx, dz);
        x = d.da[0] + dx * k; z = d.da[1] + dz * k;
        if (k > 0 && k < 1) { ry = Math.atan2(dx, dz); fase = (L * k) / 1.8 * PI; amp = 0.9; } else ry = d.ry ?? Math.atan2(dx, dz);
      } else { x = dove[0]; z = dove[dove.length - 1]; }
      let raglio = 0, scalcia = 0, spinta = 0;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'raglia' && k < 1.0) raglio = Math.max(raglio, sin(PI * cl(k / 1.0)));
        if (a.fai === 'scalcia' && k < 0.8) scalcia = Math.max(scalcia, sin(PI * cl(k / 0.8)));
        if (a.fai === 'tira') { spinta = Math.max(spinta, easeOut(cl(k / 0.4))); amp = Math.max(amp, 0.6); fase = t * 9; }
      }
      g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(d.scala || 1);
      posaMulo(M, { fase, amp, spinta, raglio, scalcia, t });
    },
  };
}

// ================================================================================================ il tiro
// una fune fatta di due tratti (con la pancia quando è molle)
function fune(THREE, g) {
  const mat = plastica(THREE, '#c9a86a', { roughness: 0.85 });
  const tex = tela(THREE, 32, 128, (c, w, h) => { c.fillStyle = '#c9a86a'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(90,60,20,0.55)'; c.lineWidth = 3; for (let y = -w; y < h; y += 9) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y + w); c.stroke(); } });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1, 6); mat.map = tex; mat.color.set('#ffffff');
  const pezzi = [0, 1].map(() => { const m = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 8), mat)); g.add(m); return m; });
  const up = new THREE.Vector3(0, 1, 0), mid = new THREE.Vector3(), tmp = new THREE.Vector3();
  const tratto = (m, a, b) => { m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(1, Math.max(0.01, a.distanceTo(b)), 1); m.quaternion.setFromUnitVectors(up, tmp.copy(b).sub(a).normalize()); };
  return (a, b, pancia) => { mid.copy(a).add(b).multiplyScalar(0.5); mid.y -= pancia; tratto(pezzi[0], a, mid); tratto(pezzi[1], mid, b); };
}

function tiro(THREE, d) {
  const g = new THREE.Group(), DIST = d.dist ?? 9.5, ALTO = 3.3;
  const capo = new THREE.Group(); capo.position.y = ALTO; g.add(capo);
  const J = costruisciJeans(THREE, { colore: d.colore });
  for (const s of [-1, 1]) capo.add(J.meta[s]);
  const fx = new THREE.Group(); capo.add(fx); const fxF = strappoFx(THREE, fx, 26, 5);
  const muli = {}; for (const s of [-1, 1]) { const M = creaMulo(THREE, { colore: s < 0 ? '#7a5a44' : '#8b6a50' }); g.add(M.g); muli[s] = M; }
  const funi = { [-1]: fune(THREE, g), [1]: fune(THREE, g) };
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  return {
    gruppo: g, punto: new THREE.Vector3(0, ALTO - 1.6, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.rotation.y = d.ry ?? 0; g.scale.setScalar(d.scala || 1);
      let tira = d.tirando ? 1 : 0, kt = d.tirando ? lt + 5 : -1, strappo = d.strappato ? 9 : -1, raglio = 0;
      for (const az of d.azioni || []) {
        const k = lt - tempo(az); if (k < 0) continue;
        if (az.fai === 'tira') { tira = Math.max(tira, easeOut(cl(k / 0.4))); kt = Math.max(kt, k); }
        if (az.fai === 'strappa') strappo = k;
        if (az.fai === 'raglia' && k < 1) raglio = sin(PI * k);
      }
      const rotto = strappo >= 0;
      // le gambe dei jeans si aprono quasi orizzontali sotto il tiro; la tensione fa tremare tutto
      const tens = rotto ? 0 : tira, tremo = tens * (0.5 + 0.5 * cl(kt / 1.5));
      const sepS = rotto ? 2.6 * easeOut(cl(strappo / 0.7)) : 0.04 * tremo * Math.abs(sin(t * 31));
      const cade = rotto ? 2.3 * easeInOut(cl((strappo - 0.25) / 0.6)) : 0;
      const lurch = rotto ? 2.2 * easeOut(cl(strappo / 0.8)) : 0;
      for (const s of [-1, 1]) {
        const m = J.meta[s];
        m.position.set(s * (sepS + lurch * 0.8), -cade + 0.03 * tremo * sin(t * 47 + s), 0);
        m.rotation.z = rotto ? s * -0.9 * easeOut(cl(strappo / 0.9)) : 0.02 * tremo * sin(t * 39 + s);
        J.perni[s].rotation.z = s * (0.75 + 0.45 * tens + (rotto ? 0.5 * easeOut(cl(strappo / 0.6)) : 0));
        // il mulo: girato verso l'esterno, il bilancino verso i jeans; lo strattone lo porta avanti di colpo
        const M = muli[s];
        const passo = rotto ? 0.9 * Math.exp(-strappo * 1.5) : tira * 0.6 + (1 - tira) * 0.12;
        M.g.position.set(s * (DIST + lurch), 0, 0); M.g.rotation.y = s * PI / 2;
        posaMulo(M, { fase: t * (rotto ? 14 : 8) + (s > 0 ? 1.3 : 0), amp: passo, spinta: rotto ? Math.max(0, 1 - strappo * 1.5) : tens, raglio: raglio * (s > 0 ? 1 : 0.6), t: t + s });
        // la fune dall'orlo della gamba al bilancino del mulo
        g.updateMatrixWorld(true);
        J.orli[s].getWorldPosition(a); g.worldToLocal(a);
        M.attacco.getWorldPosition(b); g.worldToLocal(b);
        funi[s](a, b, rotto ? 0.9 * easeOut(cl(strappo / 0.6)) : 0.75 * (1 - tens));
      }
      fxF(d.strappato ? -1 : strappo, sepS);
    },
  };
}

// ================================================================================================ l'assegno
function texAssegno(THREE, d) {
  return tela(THREE, 1024, 460, (c, w, h) => {
    c.fillStyle = '#e4efd9'; c.fillRect(0, 0, w, h);
    // fondo di sicurezza a onde (guilloche)
    c.strokeStyle = 'rgba(70,130,90,0.16)'; c.lineWidth = 1.2;
    for (let k = 0; k < 40; k++) { c.beginPath(); for (let x = 0; x <= w; x += 6) { const y = k * 12 + 8 * sin(x / 40 + k * 0.7) + 4 * sin(x / 13 + k); x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
    c.strokeStyle = '#4c7d5a'; c.lineWidth = 6; c.strokeRect(14, 14, w - 28, h - 28);
    c.lineWidth = 1.5; c.strokeRect(26, 26, w - 52, h - 52);
    c.fillStyle = '#2e4d38';
    new Scritta(c, 'assegno (luogo)', { famiglia: FONT.serif, peso: 700 }).scrivi(d.luogo || 'SAN FRANCISCO, CALIF.', { x: 50, y: 52, w: w - 300, h: 42 }, { righe: 1, max: 34, allinea: 'left', colore: '#2e4d38' });
    new Scritta(c, 'assegno (numero)', { famiglia: FONT.serif, peso: 400 }).scrivi(d.numero || 'No. 1942', { x: w - 200, y: 58, w: 160, h: 34 }, { righe: 1, max: 26, allinea: 'left', colore: '#2e4d38' });
    c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#2e4d38';
    c.font = '24px Georgia, serif'; c.fillText('PAY TO THE', 50, 175); c.fillText('ORDER OF', 50, 203);
    c.fillRect(190, 205, w - 450, 2);
    new Scritta(c, 'assegno (nome)', { famiglia: FONT.corsivo, peso: 400 }).scrivi(d.nome || 'John Moodie', { x: 200, y: 150, w: w - 470, h: 54 }, { righe: 1, max: 50, stile: 'italic', allinea: 'left', colore: '#1d2f6b' }); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    // la casella della cifra
    c.strokeStyle = '#2e4d38'; c.lineWidth = 3; c.strokeRect(w - 240, 150, 190, 64);
    c.fillStyle = '#2e4d38'; c.font = 'bold 40px Georgia, serif'; c.fillText('$', w - 228, 197);
    new Scritta(c, 'assegno (cifra)', { famiglia: FONT.serif, peso: 400 }).scrivi(d.cifra || 'REFUND', { x: w - 200, y: 156, w: 142, h: 52 }, { righe: 1, max: 40, stile: 'italic', allinea: 'left', colore: '#1d2f6b' }); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    c.fillStyle = '#2e4d38'; c.fillRect(50, 290, w - 330, 2); c.font = '22px Georgia, serif'; c.fillText('DOLLARS', w - 260, 296);
    c.fillRect(w - 420, 395, 360, 2);
    // la firma a svolazzi
    c.strokeStyle = '#1d2f6b'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(w - 400, 385);
    for (let i = 0; i <= 60; i++) { const u = i / 60; c.lineTo(w - 400 + u * 320, 385 - 22 * sin(u * 20) * (1 - u * 0.5) - 10 * u); } c.stroke();
    c.font = '18px Georgia, serif'; c.fillStyle = '#2e4d38'; c.fillText('⑆ 121 000 248 ⑆   0042 17 ⑈', 50, h - 40);
  });
}
function assegno(THREE, d) {
  const g = new THREE.Group(), f = new THREE.Group(); g.add(f);
  const carta = new THREE.MeshStandardMaterial({ map: texAssegno(THREE, d), roughness: 0.8, side: THREE.DoubleSide });
  // un foglio leggermente incurvato (piegato dalla tasca): piano suddiviso e piegato a onda
  const geo = new THREE.PlaneGeometry(3.2, 1.44, 24, 4), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, 0.06 * cos(p.getX(i) * 1.4));
  geo.computeVertexNormals();
  const foglio = ombre(new THREE.Mesh(geo, carta)); f.add(foglio);
  return {
    gruppo: g, punto: new THREE.Vector3(0, 0, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 3, 0];
      let px = x, py = y + 0.12 * sin(t * 1.6), pz = z, rx = -0.12 + 0.05 * sin(t * 1.1), ry = (d.ry ?? 0) + 0.12 * sin(t * 0.7), rz = 0.04 * sin(t * 1.3), lampo = 0, vis = !(d.azioni || []).some((a) => a.fai === 'vola');
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'vola') {
          vis = true; const e = easeOut(cl(k / 0.9)), [sx, sy, sz] = a.da || [-9, 7, 2];
          px = sx + (x - sx) * e; py = sy + (py - sy) * e + 1.2 * sin(PI * e); pz = sz + (z - sz) * e; rz += (1 - e) * 4 * PI; rx += (1 - e) * 1.2;
        }
        if (a.fai === 'sventola' && k < 1.5) { rx += 0.4 * Math.exp(-k * 2) * sin(k * 15); }
        if (a.fai === 'gira') ry += 2 * PI * easeBack(cl(k / 0.75));
        if (a.fai === 'salta') py += 0.8 * Math.max(0, sin(PI * cl(k / 0.6)));
        if (a.fai === 'brilla') lampo = Math.max(lampo, 0.6 * Math.exp(-k * 3));
      }
      f.visible = vis; g.position.set(px, py, pz); g.scale.setScalar(d.scala || 1);
      f.rotation.set(rx, ry, rz);
      carta.emissive = carta.emissive || new THREE.Color(); carta.emissive.set('#fff6d0'); carta.emissiveIntensity = 0.5 * lampo;
    },
  };
}

// ================================================================================================ la pezza
// la pezza di cuoio dei jeans, grande, da sola: un cuscinetto di cuoio spesso con gli spigoli arrotondati, il disegno
// impresso dei due cavalli davanti e un pezzetto di denim cucito dietro. fai: gira | salta | brilla | trema
function pezza(THREE, d) {
  const g = new THREE.Group(), f = new THREE.Group(); g.add(f);
  const fronte = new THREE.MeshStandardMaterial({ map: tela(THREE, 768, 528, disegnaPezza), roughness: 0.7, bumpScale: 0.02 });
  const lato = plastica(THREE, '#8a5a30', { roughness: 0.7 });
  const corpo = ombre(new THREE.Mesh(boxTondo(THREE, 3.0, 2.06, 0.16, 0.06, 2), [lato, lato, lato, lato, fronte, lato])); f.add(corpo);
  const den = ombre(new THREE.Mesh(boxTondo(THREE, 3.5, 2.4, 0.06, 0.03, 1), new THREE.MeshStandardMaterial({ map: texDenim(THREE, '#2d4a7c'), roughness: 0.95 }))); den.position.z = -0.12; f.add(den);
  return {
    gruppo: g, punto: new THREE.Vector3(0, 0, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 3, 0];
      let py = y + 0.1 * sin(t * 1.5), ry = (d.ry ?? 0) + 0.15 * sin(t * 0.7), rz = 0.03 * sin(t * 1.1), lampo = 0;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'gira') ry += 2 * PI * easeBack(cl(k / 0.75));
        if (a.fai === 'salta') py += 0.8 * Math.max(0, sin(PI * cl(k / 0.6)));
        if (a.fai === 'trema' && k < 1.2) rz += 0.08 * Math.exp(-k * 2.5) * sin(k * 48);
        if (a.fai === 'brilla') lampo = Math.max(lampo, 0.6 * Math.exp(-k * 3));
      }
      g.position.set(x, py, z); g.scale.setScalar(d.scala || 1); f.rotation.set(-0.08, ry, rz);
      fronte.emissive = fronte.emissive || new THREE.Color(); fronte.emissive.set('#ffe2b0'); fronte.emissiveIntensity = 0.45 * lampo;
    },
  };
}

export const COSTRUISCI_JEANS = { jeans, tiro, mulo, assegno, pezza };
