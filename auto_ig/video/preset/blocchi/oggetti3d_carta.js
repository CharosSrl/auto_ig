// PRESET blocchi — oggetti della storia del vestito di carta (2026-12-04): modellati DETTAGLIATI, non a cubetti
// (Antonio 2026-11-30: "se si parla di un oggetto, quell'oggetto deve essere preciso, perfetto").
// La storia: nel 1966 la Scott (carta igienica, tovaglioli, rotoli) regala per posta un vestito di carta come
// pubblicità; mezzo milione di ordini, e dopo sei mesi smette: "non volevano diventare sarti".
//   vestitoCarta  il vestito "a trapezio" degli anni Sessanta, senza maniche, appeso alla gruccia di Cintre. È di
//                 carta: pieghe dritte a spigolo (la carta non fa pieghe morbide), stampa a bandana rossa fuori e carta
//                 bianca dentro, bordo bianco dell'orlo tagliato. `lungo: 1` = esce dalla busta lungo fino ai piedi.
//                 fai: taglia (le forbici corrono lungo l'orlo e la striscia tagliata cade a terra: diventa corto) |
//                      gira | sventola (fruscio di carta) | salta
//                 opzioni: lungo 0|1, colore (fondo della stampa), stampa 'bandana' | 'optical' (bianco e nero)
//   rotolo        il rotolo di carta igienica: carta goffrata a rombi, anima di cartone, la spirale sui lati e il
//                 lembo che pende. fai: srotola (rotola in avanti di `dist` e lascia la scia di carta col tratteggio
//                 degli strappi) | salta | gira
//   buste         la pioggia degli ordini: `n` buste con francobollo e indirizzo che cadono svolazzando e fanno il
//                 mucchio. fai: piovono (in `durata` secondi). Prima di piovono non si vedono; `gia: true` = il
//                 mucchio c'è già.
import { plastica, tono, tela, rnd } from './geometria.js';
import { easeOut, easeInOut, easeBack } from './pose.js';

const cl = (x) => Math.min(1, Math.max(0, x));
const sin = Math.sin, cos = Math.cos, PI = Math.PI;
const tempo = (x, d = 0) => (x && typeof x.al === 'number' ? x.al : d);
const ombre = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

// --- stampe della carta ------------------------------------------------------------------------------------------
// bandana: fondo rosso, gocce paisley bianche col contorno nero e la collana di puntini (si ripete: wrap)
function texBandana(THREE, fondo = '#c8232c') {
  return ripeti(tela(THREE, 1024, 1024, (c, w, h) => {
    c.fillStyle = fondo; c.fillRect(0, 0, w, h);
    // paisley: goccia con la punta arricciata, goccia rossa dentro, collana di puntini bianchi intorno
    const goccia = (x, y, s, rot) => {
      c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
      const forma = (k) => { c.beginPath(); c.moveTo(0, 30 * k); c.bezierCurveTo(-30 * k, 26 * k, -30 * k, -12 * k, -4 * k, -22 * k); c.bezierCurveTo(10 * k, -28 * k, 20 * k, -38 * k, 12 * k, -48 * k); c.bezierCurveTo(34 * k, -34 * k, 30 * k, 22 * k, 0, 30 * k); c.closePath(); };
      forma(1); c.fillStyle = '#fbf6ec'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#1d1416'; c.stroke();
      forma(0.55); c.fillStyle = fondo; c.fill(); c.lineWidth = 3; c.stroke();
      c.fillStyle = '#fbf6ec'; for (let i = 0; i < 9; i++) { const a = -1.2 + i * 0.42; c.beginPath(); c.arc(sin(a) * 42, cos(a) * 40 - 4, 3.5, 0, 2 * PI); c.fill(); }
      c.restore();
    };
    for (let r = 0; r < 6; r++) for (let k = 0; k < 6; k++) {
      const x = (k + (r % 2) * 0.5) * (w / 6), y = 80 + r * (h / 6);
      goccia(x, y, 1.15, (r % 2 ? 0.5 : -0.5) + k * 0.25);
      c.fillStyle = '#1d1416'; c.beginPath(); c.arc(x + w / 12, y + 20, 5, 0, 2 * PI); c.fill();
      c.strokeStyle = '#fbf6ec'; c.lineWidth = 3; c.beginPath(); c.arc(x + w / 12, y + 20, 12, 0, 2 * PI); c.stroke();
    }
  }));
}
function ripeti(t) { t.wrapS = t.wrapT = 1000; return t; }   // THREE.RepeatWrapping
// optical: cerchi e scacchi bianco e nero (l'altra stampa vera della Scott)
function texOptical(THREE) {
  return ripeti(tela(THREE, 1024, 1024, (c, w, h) => {
    c.fillStyle = '#f6f2e8'; c.fillRect(0, 0, w, h);
    const p = 128;
    for (let y = 0; y < h; y += p) for (let x = 0; x < w; x += p) {
      c.fillStyle = '#16141a';
      if (((x + y) / p) % 2 === 0) c.fillRect(x, y, p, p);
      c.beginPath(); c.arc(x + p / 2, y + p / 2, p * 0.3, 0, 2 * PI); c.fillStyle = ((x + y) / p) % 2 === 0 ? '#f6f2e8' : '#16141a'; c.fill();
    }
  }));
}
// pieghe e grana della carta: rilievo (bumpMap) con le pieghe dritte e una grana fitta
function texPieghe(THREE, seme = 5) {
  const r = rnd(seme);
  return tela(THREE, 512, 512, (c, w, h) => {
    c.fillStyle = '#808080'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) { const g = 110 + r() * 40; c.fillStyle = `rgb(${g},${g},${g})`; c.fillRect(r() * w, r() * h, 2, 2); }
    c.lineWidth = 2;
    for (let i = 0; i < 26; i++) {
      const x = r() * w, y = r() * h, a = (r() - 0.5) * 1.2 + PI / 2, l = 60 + r() * 160;
      c.strokeStyle = r() > 0.5 ? '#b8b8b8' : '#505050';
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + cos(a) * l, y + sin(a) * l); c.stroke();
    }
  });
}

// la gruccia di Cintre per i vestiti: arco di legno con le spalle, gancio d'oro
export function gruccia(THREE, g) {
  const legno = plastica(THREE, '#b9824a', { roughness: 0.45 }), oro = plastica(THREE, '#e0b64a', { metalness: 0.7, roughness: 0.25 });
  const arco = new THREE.CatmullRomCurve3([[-0.98, -0.2, 0], [-0.55, -0.02, 0], [0, 0.07, 0], [0.55, -0.02, 0], [0.98, -0.2, 0]].map((p) => new THREE.Vector3(...p)));
  g.add(ombre(new THREE.Mesh(new THREE.TubeGeometry(arco, 40, 0.075, 12, false), legno)));
  for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), legno); t.position.set(s * 0.98, -0.2, 0); g.add(t); }
  const gancio = new THREE.CatmullRomCurve3([[0, 0.07, 0], [0, 0.5, 0], [0.05, 0.75, 0], [0.24, 0.87, 0], [0.4, 0.77, 0], [0.4, 0.62, 0]].map((p) => new THREE.Vector3(...p)));
  g.add(ombre(new THREE.Mesh(new THREE.TubeGeometry(gancio, 32, 0.045, 8, false), oro)));
}

// forbici da sarta: lame d'acciaio, vite al centro, anelli arancioni (aperte di `ap` radianti)
function forbici(THREE) {
  const g = new THREE.Group(), acciaio = plastica(THREE, '#d5d9df', { metalness: 0.9, roughness: 0.18 });
  const manico = plastica(THREE, '#f08a24', { roughness: 0.35 });
  const lame = [];
  for (const s of [1, -1]) {
    const m = new THREE.Group(); g.add(m);
    const sag = new THREE.Shape(); sag.moveTo(0, 0.02 * s); sag.lineTo(1.0, 0.012 * s); sag.quadraticCurveTo(1.12, 0, 1.0, -0.035 * s); sag.lineTo(0, -0.075 * s); sag.closePath();
    const lama = new THREE.Mesh(new THREE.ExtrudeGeometry(sag, { depth: 0.025, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1 }), acciaio);
    lama.position.z = s > 0 ? 0.01 : -0.035; m.add(ombre(lama));
    const gambo = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.03), acciaio); gambo.position.set(-0.16, -0.035 * s, 0); m.add(gambo);
    const anello = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.045, 10, 24), manico); anello.position.set(-0.42, -0.12 * s, 0); anello.scale.y = 0.75; m.add(ombre(anello));
    lame.push({ m, s });
  }
  const vite = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.1, 12), acciaio); vite.rotation.x = PI / 2; g.add(vite);
  return { g, apri(ap) { for (const { m, s } of lame) m.rotation.z = s * ap / 2; } };
}

// profilo del vestito (y verso il basso dal perno della gruccia, raggio): scollo, spalle, busto dritto, trapezio
// (spalle strette: il vestito è senza maniche e cade a trapezio; corto = sopra il ginocchio, come quello della Scott)
const PROFILO = [[0.02, 0.27], [-0.06, 0.5], [-0.14, 0.6], [-0.5, 0.64], [-0.95, 0.66], [-1.4, 0.72], [-2.1, 0.88], [-2.9, 1.04]];
const ORLO = -2.9, RO = 1.04;          // orlo del vestito corto
const LUNGA = 1.25;                          // quanto scende la parte lunga sotto l'orlo corto

function tornio(THREE, punti, seg = 20) {
  // dal basso in alto, se no le normali guardano dentro (come nei calzoni)
  return new THREE.LatheGeometry([...punti].sort((a, b) => a[0] - b[0]).map(([y, r]) => new THREE.Vector2(r, y)), seg);
}

function vestitoCarta(THREE, d) {
  const g = new THREE.Group(), perno = new THREE.Group(), capo = new THREE.Group(); g.add(perno); perno.add(capo);
  const PY = 4.55; perno.position.y = PY;
  const stampa = d.stampa === 'optical' ? texOptical(THREE) : texBandana(THREE, d.colore || '#c8232c');
  const pieghe = texPieghe(THREE);
  // flatShading: la carta fa spigoli, non pieghe morbide; dentro la carta è bianca
  const fuori = new THREE.MeshStandardMaterial({ map: stampa, bumpMap: pieghe, bumpScale: 1.4, roughness: 0.9, flatShading: true, side: THREE.FrontSide });
  const dentro = new THREE.MeshStandardMaterial({ color: '#f3efe6', bumpMap: pieghe, bumpScale: 1.4, roughness: 0.95, flatShading: true, side: THREE.BackSide });
  const bordo = new THREE.MeshStandardMaterial({ color: '#fbf8f1', roughness: 0.9 });
  const SZ = 0.56;                                                    // schiacciato davanti-dietro: è appeso
  const busto = new THREE.Group(); capo.add(busto);
  for (const m of [fuori, dentro]) { const x = ombre(new THREE.Mesh(tornio(THREE, PROFILO), m)); x.scale.z = SZ; busto.add(x); }
  // giromanica: l'apertura scura sui due fianchi col bordino bianco (il vestito è senza maniche)
  const buco = new THREE.MeshStandardMaterial({ color: '#8f877a', roughness: 1, side: THREE.DoubleSide });
  for (const s of [-1, 1]) {
    const gm = new THREE.Group(); gm.position.set(s * 0.645, -0.42, 0); gm.rotation.y = s * PI / 2; busto.add(gm);
    const f = new THREE.Mesh(new THREE.CircleGeometry(0.26, 24), buco); f.scale.set(0.62, 1.15, 1); gm.add(f);
    const a = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.022, 6, 24), bordo); a.scale.set(0.62, 1.15, 1); gm.add(a);
  }
  const scollo = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.028, 6, 28), bordo); scollo.rotation.x = PI / 2; scollo.scale.y = SZ; scollo.position.y = 0.02; busto.add(scollo);
  const orloCorto = new THREE.Mesh(new THREE.TorusGeometry(RO, 0.022, 6, 40), bordo); orloCorto.rotation.x = PI / 2; orloCorto.scale.y = SZ; orloCorto.position.y = ORLO; busto.add(orloCorto);
  // la parte lunga sotto l'orlo corto (perno sulla linea del taglio): cresce con `lungo`
  const lunga = new THREE.Group(); lunga.position.y = ORLO; capo.add(lunga);
  const pLunga = [[0, RO], [-0.4, RO + 0.05], [-0.8, RO + 0.1], [-LUNGA, RO + 0.14]];
  // la stampa sulla parte lunga con la stessa scala del busto (il tornio stira la texture su tutta l'altezza)
  const fuoriL = fuori.clone(); fuoriL.map = stampa.clone(); fuoriL.map.repeat.set(1, LUNGA / -ORLO); fuoriL.map.needsUpdate = true;
  for (const m of [fuoriL, dentro]) { const x = ombre(new THREE.Mesh(tornio(THREE, pLunga), m)); x.scale.z = SZ; lunga.add(x); }
  const orloLungo = new THREE.Mesh(new THREE.TorusGeometry(RO + 0.14, 0.022, 6, 40), bordo); orloLungo.rotation.x = PI / 2; orloLungo.scale.y = SZ; orloLungo.position.y = -LUNGA; lunga.add(orloLungo);
  // la striscia tagliata: copia della parte lunga che cade a terra (nel mondo dell'oggetto, non del perno)
  const striscia = new THREE.Group(); g.add(striscia); striscia.visible = false;
  for (const m of [fuoriL, dentro]) { const x = ombre(new THREE.Mesh(tornio(THREE, pLunga), m)); x.scale.z = SZ; striscia.add(x); }
  // linea tratteggiata del taglio, che si "mangia" mentre le forbici passano
  const linea = new THREE.Mesh(new THREE.TorusGeometry(RO + 0.01, 0.014, 4, 64), new THREE.MeshBasicMaterial({ color: '#1d1416' }));
  linea.rotation.x = PI / 2; linea.scale.y = SZ; linea.position.y = ORLO; capo.add(linea);
  const F = forbici(THREE); F.g.scale.setScalar(0.8); F.g.visible = false; capo.add(F.g);
  gruccia(THREE, perno);

  return {
    gruppo: g, punto: new THREE.Vector3(0, 3.0, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.scale.setScalar(d.scala || 1);
      let ry = (d.ry ?? 0) + 0.14 * sin(t * 0.8), rz = 0.035 * sin(t * 1.3), dy = 0.07 * sin(t * 1.7), L = d.lungo ?? 0, svent = 0;
      let kt = -1;                                                     // secondi dall'inizio del taglio
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'gira') ry += 2 * PI * easeBack(cl(k / 0.75));
        if (a.fai === 'salta') dy += 0.9 * Math.max(0, sin(PI * cl(k / 0.5)));
        if (a.fai === 'sventola' && k < 1.6) { rz += 0.22 * Math.exp(-k * 2) * sin(k * 14); svent = Math.max(svent, Math.exp(-k * 2.2)); }
        if (a.fai === 'taglia') { kt = k; L = 1; }
      }
      // il taglio: le forbici entrano (0-0,2), corrono sul davanti da sinistra a destra (0,2-1,1), la striscia cade
      const DUR = 1.1;
      const corsa = kt < 0 ? 0 : cl((kt - 0.2) / (DUR - 0.2));
      const tagliato = kt >= DUR;
      F.g.visible = kt >= 0 && kt < DUR + 0.35;
      if (F.g.visible) {
        const ang = -1.15 + 2.3 * easeInOut(corsa), R = RO + 0.03;
        F.g.position.set(R * sin(ang), ORLO, R * SZ * cos(ang) + 0.05);
        F.g.rotation.set(0, ang, 0);
        F.apri(kt < DUR ? 0.55 * Math.abs(sin(kt * 15)) : 0.2);
        const s = kt < 0.2 ? easeBack(kt / 0.2) : kt > DUR ? 1 - cl((kt - DUR) / 0.35) : 1;
        F.g.scale.setScalar(0.8 * Math.max(0.001, s));
      }
      linea.visible = kt >= 0 && !tagliato;
      if (tagliato) L = 0;
      lunga.visible = L > 0.02; lunga.scale.y = Math.max(0.001, L);
      lunga.rotation.x = svent * 0.2 * sin(t * 16);
      busto.scale.x = 1 + svent * 0.04 * sin(t * 19);
      // la striscia: si stacca, cade ruotando e resta a terra (coordinate del gruppo: il pavimento è y = 0)
      striscia.visible = tagliato;
      if (tagliato) {
        const k = kt - DUR, v = cl(k / 0.55);
        const yTop = PY + ORLO + dy, yTerra = 0.12;
        striscia.position.set(0.25 * v, yTop + (yTerra + LUNGA * 0.5 * cos(1.35 * v) - yTop) * (v * v), 0.4 * v);
        striscia.rotation.set(1.35 * easeOut(v), 0, 0.3 * v);
        if (k > 0.55) { const b = Math.exp(-(k - 0.55) * 7) * sin((k - 0.55) * 30); striscia.rotation.x += 0.05 * b; }
      }
      perno.rotation.set(0, 0, rz); capo.rotation.y = 0; g.rotation.y = ry; perno.position.y = PY + dy;
    },
  };
}

// --- il rotolo di carta igienica --------------------------------------------------------------------------------
function texGoffrata(THREE, strappi = 0) {
  // carta bianca goffrata a rombi; con `strappi` > 0 la linea tratteggiata degli strappi ogni 1/strappi
  return tela(THREE, 512, 512, (c, w, h) => {
    c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(150,150,170,0.35)'; c.lineWidth = 3;
    for (let i = -h; i < w + h; i += 46) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + h, h); c.stroke(); c.beginPath(); c.moveTo(i, h); c.lineTo(i + h, 0); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,0.9)';
    for (let y = 0; y < h; y += 46) for (let x = 0; x < w; x += 46) { c.beginPath(); c.arc(x + 23, y + 23, 5, 0, 2 * PI); c.fill(); }
    if (strappi) { c.fillStyle = 'rgba(120,120,140,0.6)'; for (let k = 0; k < strappi; k++) { const y = (k + 0.5) * h / strappi; for (let x = 0; x < w; x += 22) c.fillRect(x, y - 2, 12, 4); } }
  });
}
function texSpirale(THREE) {
  return tela(THREE, 512, 512, (c, w, h) => {
    c.fillStyle = '#f7f5ef'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(160,150,140,0.45)'; c.lineWidth = 2;
    for (let r = 92; r < 256; r += 7) { c.beginPath(); c.arc(w / 2, h / 2, r, 0, 2 * PI); c.stroke(); }
  });
}

function rotolo(THREE, d) {
  const g = new THREE.Group(), rot = new THREE.Group(); g.add(rot);
  const R = 0.9, Rc = 0.34, W = 1.05;
  rot.position.y = R;
  const carta = new THREE.MeshStandardMaterial({ map: texGoffrata(THREE), bumpMap: texGoffrata(THREE), bumpScale: 1.2, roughness: 0.95 });
  const lati = new THREE.MeshStandardMaterial({ map: texSpirale(THREE), roughness: 0.95, side: THREE.DoubleSide });
  const cartone = new THREE.MeshStandardMaterial({ color: '#b7895a', roughness: 0.85, side: THREE.DoubleSide });
  const ruota = new THREE.Group(); rot.add(ruota); ruota.rotation.z = PI / 2;   // asse lungo x
  const fuori = ombre(new THREE.Mesh(new THREE.CylinderGeometry(R, R, W, 48, 1, true), carta)); ruota.add(fuori);
  for (const s of [-1, 1]) {
    const l = new THREE.Mesh(new THREE.RingGeometry(Rc, R, 48, 1), lati); l.rotation.x = s * PI / 2; l.position.y = s * W / 2; ruota.add(l);
  }
  const anima = new THREE.Mesh(new THREE.CylinderGeometry(Rc, Rc, W + 0.02, 32, 1, true), cartone); ruota.add(anima);
  const buio = new THREE.Mesh(new THREE.CylinderGeometry(Rc - 0.03, Rc - 0.03, W - 0.1, 32, 1, true), new THREE.MeshStandardMaterial({ color: '#5a4030', side: THREE.BackSide })); ruota.add(buio);
  const giro = new THREE.Mesh(new THREE.TorusGeometry(Rc, 0.02, 6, 32), cartone);   // il bordo del cartone
  for (const s of [-1, 1]) { const x = giro.clone(); x.rotation.x = PI / 2; x.position.y = s * (W / 2 + 0.01); ruota.add(x); }
  // il lembo che pende davanti, appoggiato alla carta e poi a terra (fermo rispetto al pavimento)
  const scia = new THREE.Group(); g.add(scia);
  // la scia sta un filo sopra il pavimento e vince sempre il confronto di profondità (da lontano faceva z-fighting)
  const matScia = new THREE.MeshStandardMaterial({ map: texGoffrata(THREE, 2), roughness: 0.95, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  const lembo = ombre(new THREE.Mesh(new THREE.PlaneGeometry(W * 0.97, 1.0), matScia));
  scia.add(lembo);
  const terra = ombre(new THREE.Mesh(new THREE.PlaneGeometry(W * 0.97, 1), matScia)); terra.rotation.x = -PI / 2; scia.add(terra);

  return {
    gruppo: g, punto: new THREE.Vector3(0, R, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.rotation.y = d.ry ?? 0; g.scale.setScalar(d.scala || 1);
      let dist = 0, dy = 0, spin = 0, sq = 1;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'srotola') dist += (a.dist ?? 5) * easeOut(cl(k / (a.durata ?? 1.3)));
        if (a.fai === 'salta') { const v = cl(k / 0.55); dy += 1.0 * Math.max(0, sin(PI * v)); if (v > 0.9 && v < 1) sq = 0.85; }
        if (a.fai === 'gira') spin += 2 * PI * easeBack(cl(k / 0.7));
      }
      // rotola in avanti (+z): gira di dist / R e lascia la scia a terra dietro di sé
      rot.position.set(0, R + dy, dist); ruota.rotation.x = 0; rot.rotation.set(dist / R, spin, 0); rot.scale.set(1, sq, 1);
      if (dist <= 0.05) {                                              // fermo: il lembo pende davanti e tocca terra
        lembo.visible = true; lembo.scale.y = R + dy; lembo.position.set(0, (R + dy) / 2, R + 0.01);
        terra.scale.y = 0.7; terra.position.set(0, 0.04, R + 0.35);
      } else {                                                         // rotola: la scia va dalla partenza al rotolo
        lembo.visible = false;
        const z0 = -0.3, z1 = dist + 0.1;
        terra.scale.y = z1 - z0; terra.position.set(0, 0.04, (z0 + z1) / 2);
      }
    },
  };
}

// --- la pioggia degli ordini: buste che svolazzano e fanno il mucchio -------------------------------------------------
function texBusta(THREE, seme) {
  const r = rnd(seme);
  return tela(THREE, 384, 256, (c, w, h) => {
    c.fillStyle = '#fbf6ea'; c.fillRect(0, 0, w, h);
    // bordo posta aerea a strisce rosse e blu
    for (let x = 0; x < w + h; x += 36) { c.fillStyle = (x / 36) % 2 ? '#c8323a' : '#2f4f9a'; for (const yy of [0, h - 14]) { c.beginPath(); c.moveTo(x, yy); c.lineTo(x + 18, yy); c.lineTo(x + 8, yy + 14); c.lineTo(x - 10, yy + 14); c.fill(); } }
    // francobollo e timbro
    c.fillStyle = ['#2f8a5a', '#d4842a', '#6b4ab0'][Math.floor(r() * 3)]; c.fillRect(w - 86, 26, 58, 70);
    c.strokeStyle = '#fbf6ea'; c.setLineDash([5, 4]); c.lineWidth = 3; c.strokeRect(w - 86, 26, 58, 70); c.setLineDash([]);
    c.strokeStyle = 'rgba(30,30,40,0.55)'; c.lineWidth = 3; c.beginPath(); c.arc(w - 98, 70, 30, 0, 2 * PI); c.stroke();
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(w - 140, 58 + i * 12); for (let x = 0; x < 80; x += 10) c.lineTo(w - 140 + x, 58 + i * 12 + (x % 20 ? 4 : -4)); c.stroke(); }
    // indirizzo scritto a mano
    c.strokeStyle = '#2a2a44'; c.lineWidth = 4;
    for (let i = 0; i < 3; i++) { const y = 140 + i * 30; c.beginPath(); c.moveTo(110, y); for (let x = 110; x < 110 + 150 + r() * 60; x += 12) c.lineTo(x, y + (r() - 0.5) * 8); c.stroke(); }
  });
}

function buste(THREE, d) {
  const g = new THREE.Group(), N = d.n || 28, r = rnd(d.seme || 11), RAGGIO = d.raggio || 1.8;
  const retro = new THREE.MeshStandardMaterial({ color: '#efe7d4', roughness: 0.9 });
  const fronti = [0, 1, 2].map((s) => new THREE.MeshStandardMaterial({ map: texBusta(THREE, 3 + s), roughness: 0.85 }));
  const geo = new THREE.BoxGeometry(1.15, 0.03, 0.76);
  const lista = [];
  for (let i = 0; i < N; i++) {
    const m = ombre(new THREE.Mesh(geo, [retro, retro, fronti[i % 3], retro, retro, retro]));
    // dove atterra: mucchio a cupola, quelle dopo più in alto e più al centro
    const a = r() * 2 * PI, rr = RAGGIO * Math.sqrt(r()) * (1 - 0.5 * i / N);
    const terra = [rr * cos(a), 0.02 + (i / N) * 0.9 * (1 - rr / RAGGIO) + 0.03 * (i % 4), rr * sin(a)];
    lista.push({ m, ritardo: r(), x0: (r() - 0.5) * 5, h0: 8 + r() * 4, giri: [(r() - 0.5) * 9, (r() - 0.5) * 6, (r() - 0.5) * 9], terra, rz: r() * 2 * PI, tilt: (r() - 0.5) * 0.2 });
    g.add(m);
  }
  return {
    gruppo: g, punto: new THREE.Vector3(0, 0.8, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.rotation.y = d.ry ?? 0; g.scale.setScalar(d.scala || 1);
      let k = d.gia ? 99 : -1, dur = 1.4;
      for (const a of d.azioni || []) { const kk = lt - tempo(a); if (kk >= 0 && a.fai === 'piovono') { k = kk; dur = a.durata ?? 1.4; } }
      for (const b of lista) {
        const caduta = 0.85, v = (k - b.ritardo * dur) / caduta;
        b.m.visible = v >= 0;
        if (v < 0) continue;
        const e = cl(v), [tx, ty, tz] = b.terra;
        if (e < 1) {                                                   // svolazza: oscilla di lato mentre scende
          const sw = sin(e * 7 + b.rz) * 0.7 * (1 - e);
          b.m.position.set(b.x0 + (tx - b.x0) * e + sw, b.h0 + (ty - b.h0) * (e * e), tz * e);
          b.m.rotation.set(b.giri[0] * (1 - e), b.giri[1] * (1 - e) + b.rz * e, b.giri[2] * (1 - e) + b.tilt * e);
        } else { b.m.position.set(tx, ty, tz); b.m.rotation.set(0, b.rz, b.tilt); }
      }
    },
  };
}

export const COSTRUISCI_CARTA = { vestitoCarta, rotolo, buste };
