// PRESET blocchi — oggetti della storia del nero vietato (2026-12-04): modellati DETTAGLIATI, non a cubetti
// (Antonio 2026-11-30: "se si parla di un oggetto, quell'oggetto deve essere preciso, perfetto").
// La storia: il legno di campeggio (logwood, Haematoxylum campechianum) dava il nero ai tintori. In Inghilterra era
// vietato perché il colore sbiadiva ("deceitful dyes"): le scorte si confiscavano e si bruciavano in pubblico, i
// tintori finivano in tribunale, e alla fine (1661) lo legalizzano con la tassa (Dodge, Itinerario 2024).
//   legno       catasta di tronchetti di campeggio: corteccia scura a fessure, il taglio rosso scuro (il durame) con
//               gli anelli, l'alburno chiaro sottile e le crepe a raggiera. fai: brucia (fiamme che crescono, braci,
//               fumo, luce arancione che pulsa, il legno si annerisce) | salta | gira
//   drappo      una stoffa nera appesa alla gruccia di Cintre, con le pieghe. fai: sbiadisce (dal nero a un grigio
//               marroncino slavato) | tingi (torna nero pieno) | sventola | gira. `sbiadito: true` parte già slavato
//   tinozza     la tinozza del tintore: doghe di legno, cerchi di ferro, bagno nero col riflesso e il vapore.
//               fai: tingi (un bastone tira su dal bagno una stoffa nera che gocciola) | bolle
//   martelletto il martelletto del giudice sul suo tondo di legno. fai: batte (due colpi)
import { plastica, tono, tela, rnd } from './geometria.js';
import { easeOut, easeInOut, easeBack } from './pose.js';
import { gruccia } from './oggetti3d_carta.js';

const cl = (x) => Math.min(1, Math.max(0, x));
const sin = Math.sin, cos = Math.cos, PI = Math.PI;
const tempo = (x, d = 0) => (x && typeof x.al === 'number' ? x.al : d);
const ombre = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
const ripeti = (t, x = 1, y = 1) => { t.wrapS = t.wrapT = 1000; t.repeat.set(x, y); return t; };

// --- il legno di campeggio -------------------------------------------------------------------------------------
function texCorteccia(THREE, seme = 3) {
  const r = rnd(seme);
  return tela(THREE, 512, 512, (c, w, h) => {
    c.fillStyle = '#4a3326'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1800; i++) { const g = r(); c.fillStyle = g > 0.5 ? 'rgba(110,80,60,0.35)' : 'rgba(25,15,10,0.35)'; c.fillRect(r() * w, r() * h, 3, 2 + r() * 8); }
    // fessure lunghe della corteccia (lungo il tronco = lungo v)
    for (let i = 0; i < 46; i++) {
      const x = r() * w; let y = r() * h; const l = 60 + r() * 220;
      c.strokeStyle = 'rgba(18,10,8,0.85)'; c.lineWidth = 3 + r() * 4; c.beginPath(); c.moveTo(x, y);
      for (let k = 0; k < l; k += 16) c.lineTo(x + (r() - 0.5) * 10, y + k);
      c.stroke();
      c.strokeStyle = 'rgba(140,105,80,0.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 4, y); c.lineTo(x + 5, y + l); c.stroke();
    }
  });
}
// il taglio: alburno giallino sottile, durame rosso scuro-viola, anelli, crepe a raggiera, midollo
function texTaglio(THREE, seme = 7) {
  const r = rnd(seme);
  return tela(THREE, 256, 256, (c, w, h) => {
    const cx = w / 2, cy = h / 2;
    c.fillStyle = '#3a2418'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#d9b56f'; c.beginPath(); c.arc(cx, cy, 124, 0, 2 * PI); c.fill();          // alburno
    const gr = c.createRadialGradient(cx, cy, 4, cx, cy, 112);
    gr.addColorStop(0, '#5a0f22'); gr.addColorStop(0.55, '#8e1f2c'); gr.addColorStop(1, '#a83a2a');
    c.fillStyle = gr; c.beginPath(); c.arc(cx, cy, 112, 0, 2 * PI); c.fill();                  // durame
    for (let rr = 10; rr < 112; rr += 7 + r() * 5) { c.strokeStyle = `rgba(40,6,14,${0.25 + r() * 0.25})`; c.lineWidth = 1.5; c.beginPath(); c.ellipse(cx + (r() - 0.5) * 3, cy + (r() - 0.5) * 3, rr, rr * (0.96 + r() * 0.06), 0, 0, 2 * PI); c.stroke(); }
    c.strokeStyle = 'rgba(25,4,10,0.8)'; c.lineWidth = 2.5;
    for (let i = 0; i < 4; i++) { const a = r() * 2 * PI, l0 = 20 + r() * 30, l1 = 70 + r() * 40; c.beginPath(); c.moveTo(cx + cos(a) * l0, cy + sin(a) * l0); c.lineTo(cx + cos(a + 0.05) * l1, cy + sin(a + 0.05) * l1); c.stroke(); }
    c.fillStyle = '#3a0a16'; c.beginPath(); c.arc(cx, cy, 5, 0, 2 * PI); c.fill();
  });
}
function tronco(THREE, L, R, seme, mats) {
  const g = new THREE.Group();
  const geo = new THREE.CylinderGeometry(R, R * 1.04, L, 22, 6, true), p = geo.attributes.position, r = rnd(seme);
  const bozzi = Array.from({ length: 5 }, () => [r() * 2 * PI, (r() - 0.5) * L, 0.05 + r() * 0.06]);
  for (let i = 0; i < p.count; i++) {                                 // tronco storto e bitorzoluto, non un tubo
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x);
    let k = 1 + 0.05 * sin(a * 3 + seme) + 0.03 * sin(y * 2.3 + seme);
    for (const [ba, by, bh] of bozzi) k += bh * Math.exp(-((a - ba) ** 2) * 6 - ((y - by) ** 2) * 4);
    p.setXYZ(i, x * k, y, z * k + 0.04 * sin(y * 1.4 + seme));
  }
  geo.computeVertexNormals();
  g.add(ombre(new THREE.Mesh(geo, mats.corteccia)));
  for (const s of [-1, 1]) {                                          // i due tagli col durame rosso
    const t = new THREE.Mesh(new THREE.CircleGeometry(R * 1.02, 22), mats.taglio[(seme + (s > 0)) % mats.taglio.length]);
    t.rotation.x = -s * PI / 2; t.position.y = s * L / 2 + 0.002 * s; t.rotation.z = r() * 2 * PI; g.add(t);
    const orlo = new THREE.Mesh(new THREE.TorusGeometry(R * 1.02, 0.035, 6, 22), mats.corteccia); orlo.rotation.x = PI / 2; orlo.position.y = s * L / 2; g.add(orlo);
  }
  g.rotation.z = PI / 2;                                              // sdraiato lungo x
  return g;
}

// la fiamma: una goccia che si allunga in punta (tornio), due strati additivi
function geoFiamma(THREE) {
  const pts = [];
  for (let i = 0; i <= 14; i++) { const v = i / 14; pts.push(new THREE.Vector2(0.5 * sin(PI * Math.pow(v, 0.55)) * (1 - v) ** 0.8 + 0.001, v * 1.6)); }
  return new THREE.LatheGeometry(pts, 14);
}

function legno(THREE, d) {
  const g = new THREE.Group(), pila = new THREE.Group(); g.add(pila);
  const mats = {
    corteccia: new THREE.MeshStandardMaterial({ map: ripeti(texCorteccia(THREE), 2, 1), bumpMap: ripeti(texCorteccia(THREE), 2, 1), bumpScale: 2, roughness: 0.95, color: '#ffffff' }),
    taglio: [7, 11, 19].map((s) => new THREE.MeshStandardMaterial({ map: texTaglio(THREE, s), roughness: 0.75 })),
  };
  // catasta a piramide: 4 sotto, 3 in mezzo, 2 sopra (tronchi un po' sfalsati e di lunghezze diverse)
  const R = 0.3, L = 2.5, file = [4, 3, 2], r = rnd(d.seme || 5);
  let seme = 1;
  file.forEach((n, f) => {
    for (let i = 0; i < n; i++) {
      const t = tronco(THREE, L * (0.9 + r() * 0.2), R * (0.9 + r() * 0.2), seme++, mats);
      t.position.set((r() - 0.5) * 0.3, R + f * R * 1.72, (i - (n - 1) / 2) * R * 2.02);
      t.rotation.y = (r() - 0.5) * 0.12;
      pila.add(t);
    }
  });
  pila.rotation.y = PI / 2;                                           // i tagli rossi guardano la camera (asse z)
  // fuoco: fiamme, braci, fumo, luce
  const fuoco = new THREE.Group(); g.add(fuoco); fuoco.visible = false;
  const gf = geoFiamma(THREE), fiamme = [];
  const matF = (c, o, add) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false });
  for (let i = 0; i < 16; i++) {
    const x = (r() - 0.5) * 2.0, z = (r() - 0.5) * 2.2, s = 0.7 + r() * 0.9;
    const f = new THREE.Group(); f.position.set(x, 0.7 + r() * 1.0, z); fuoco.add(f);
    const est = new THREE.Mesh(gf, matF('#ff5212', 0.82)); est.scale.setScalar(s); f.add(est);
    const inn = new THREE.Mesh(gf, matF('#ffc340', 0.92)); inn.scale.setScalar(s * 0.55); inn.position.y = 0.02; inn.renderOrder = 3; est.renderOrder = 2; f.add(inn);
    fiamme.push({ f, s, fase: r() * 10, vel: 9 + r() * 7 });
  }
  const braci = [], matB = matF('#ffb040', 0.95, true), geoB = new THREE.SphereGeometry(0.04, 6, 4);
  for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(geoB, matB); fuoco.add(m); braci.push({ m, x: (r() - 0.5) * 2, z: (r() - 0.5) * 2, v: 1.2 + r() * 1.6, f: r() * 10, d: r() }); }
  const fumi = [], matFumo = new THREE.MeshStandardMaterial({ color: '#4a4448', roughness: 1, transparent: true, opacity: 0.5, depthWrite: false });
  for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 1), matFumo.clone()); fuoco.add(m); fumi.push({ m, f: i / 12, x: (r() - 0.5) * 0.8 }); }
  const luce = new THREE.PointLight('#ff8a3a', 0, 14, 1.6); luce.position.set(0, 2.2, 1.2); g.add(luce);
  const neroCorteccia = new THREE.Color('#ffffff'), carbone = new THREE.Color('#3a3030');

  return {
    gruppo: g, punto: new THREE.Vector3(0, 1.0, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.scale.setScalar(d.scala || 1);
      let ry = d.ry ?? 0, dy = 0, kb = -1;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'gira') ry += 2 * PI * easeBack(cl(k / 0.8));
        if (a.fai === 'salta') dy += 0.6 * Math.max(0, sin(PI * cl(k / 0.45)));
        if (a.fai === 'brucia') kb = k;
      }
      if (d.brucia) kb = Math.max(kb, lt + 3);
      g.rotation.y = ry; pila.position.y = dy;
      fuoco.visible = kb >= 0;
      if (kb < 0) { luce.intensity = 0; mats.corteccia.color.copy(neroCorteccia); return; }
      const cresce = easeOut(cl(kb / 0.6));                                 // le fiamme salgono in 0,6 s
      fiamme.forEach(({ f, s, fase, vel }) => {
        const fl = 0.8 + 0.25 * sin(t * vel + fase) + 0.12 * sin(t * vel * 2.3 + fase * 2);
        f.scale.set(cresce * (0.9 + 0.1 * sin(t * 7 + fase)), cresce * fl * (1.1 + 0.4 * cl(kb / 2)), cresce);
        f.rotation.z = 0.12 * sin(t * 3 + fase);
      });
      braci.forEach((b) => {                                                 // scintille che salgono e si spengono
        const v = ((t * b.v * 0.35 + b.f) % 1);
        b.m.visible = cresce > 0.3; b.m.position.set(b.x * (1 + v * 0.4) + 0.3 * sin(t * 2 + b.f * 9), 1.0 + v * 4.5, b.z * (1 + v * 0.3));
        b.m.scale.setScalar((1 - v) * 1.3);
      });
      fumi.forEach((m) => {                                                  // fumo grigio che sale e si allarga
        const v = ((t * 0.28 + m.f) % 1);
        m.m.visible = kb > 0.3; m.m.position.set(m.x + v * 0.9, 3.2 + v * 4.5, -0.3 * v); m.m.scale.setScalar((0.6 + v * 1.8) * cl(kb / 1.2));
        m.m.material.opacity = 0.45 * (1 - v);
      });
      luce.intensity = cresce * (14 + 5 * sin(t * 13) + 3 * sin(t * 31));
      mats.corteccia.color.copy(neroCorteccia).lerp(carbone, cl(kb / 3) * 0.8);  // il legno si annerisce
    },
  };
}

// --- il drappo nero sulla gruccia ---------------------------------------------------------------------------------
function texTrama(THREE) {
  return ripeti(tela(THREE, 256, 256, (c, w, h) => {
    c.fillStyle = '#808080'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) { c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(0, y, w, 2); }
    for (let x = 0; x < w; x += 4) { c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(x, 0, 2, h); }
  }), 6, 8);
}
function drappo(THREE, d) {
  const g = new THREE.Group(), perno = new THREE.Group(); g.add(perno);
  const PY = 4.4; perno.position.y = PY;
  const NERO = new THREE.Color('#16131a'), SLAVATO = new THREE.Color('#8b7d6e');
  const mat = new THREE.MeshStandardMaterial({ color: '#16131a', roughness: 0.6, side: THREE.DoubleSide, bumpMap: texTrama(THREE), bumpScale: 0.6 });
  // un telo piegato a metà sulla barra della gruccia: davanti scende più lungo, dietro più corto, con le pieghe
  const W = 1.9, H = 3.0, geo = new THREE.PlaneGeometry(W, H, 36, 40), p = geo.attributes.position, base = [];
  for (let i = 0; i < p.count; i++) base.push([p.getX(i), p.getY(i)]);
  const forma = (onda) => {
    for (let i = 0; i < p.count; i++) {
      const [x, y] = base[i], v = (H / 2 - y) / H;                          // 0 in cima, 1 in fondo
      const svasa = 1 + 0.32 * v;                                            // si allarga verso il fondo
      const pieghe = (0.06 + 0.18 * v) * sin(x * 7.5 + 0.6) + 0.05 * v * sin(x * 17);
      const yy = -0.05 - v * H * 0.98 + 0.06 * sin(x * 7.5) * v;
      const zz = 0.1 + 0.3 * v + pieghe * 0.8 + onda * v * v * sin(x * 3 + v * 6);
      p.setXYZ(i, x * svasa, yy, zz);
    }
    p.needsUpdate = true; geo.computeVertexNormals();
  };
  forma(0);
  const davanti = ombre(new THREE.Mesh(geo, mat)); perno.add(davanti);
  const dietro = ombre(new THREE.Mesh(geo, mat)); dietro.rotation.y = PI; dietro.scale.set(1, 0.82, 1); perno.add(dietro);
  const barra = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, W * 0.98, 16), mat); barra.rotation.z = PI / 2; barra.position.y = -0.04; perno.add(barra);
  gruccia(THREE, perno);

  return {
    gruppo: g, punto: new THREE.Vector3(0, 3.0, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.scale.setScalar(d.scala || 1);
      let ry = (d.ry ?? 0) + 0.12 * sin(t * 0.8), rz = 0.03 * sin(t * 1.3), dy = 0.06 * sin(t * 1.7), onda = 0.04 * sin(t * 2.1);
      let s = d.sbiadito ? 1 : 0;                                            // 0 nero pieno, 1 slavato
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'gira') ry += 2 * PI * easeBack(cl(k / 0.8));
        if (a.fai === 'sventola' && k < 1.8) { onda += 0.35 * Math.exp(-k * 2) * sin(k * 12); rz += 0.15 * Math.exp(-k * 2) * sin(k * 10); }
        if (a.fai === 'sbiadisce') s = easeInOut(cl(k / (a.durata ?? 1.4)));
        if (a.fai === 'tingi') s = 1 - easeOut(cl(k / 0.5));
        if (a.fai === 'salta') dy += 0.8 * Math.max(0, sin(PI * cl(k / 0.5)));
      }
      mat.color.copy(NERO).lerp(SLAVATO, s); mat.roughness = 0.6 + 0.35 * s;
      forma(onda);
      g.rotation.y = ry; perno.rotation.z = rz; perno.position.y = PY + dy;
    },
  };
}

// --- la tinozza del tintore ---------------------------------------------------------------------------------------
function texDoghe(THREE) {
  return ripeti(tela(THREE, 512, 256, (c, w, h) => {
    const r = rnd(4), n = 16;
    for (let i = 0; i < n; i++) {
      c.fillStyle = tono('#8a5a34', (r() - 0.5) * 0.16); c.fillRect(i * w / n, 0, w / n, h);
      c.strokeStyle = 'rgba(60,35,20,0.35)'; c.lineWidth = 1.5;
      for (let k = 0; k < 4; k++) { const x = i * w / n + 4 + r() * (w / n - 8); c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 4, h / 3, x - 4, h * 2 / 3, x + 2, h); c.stroke(); }
      c.fillStyle = 'rgba(30,18,10,0.85)'; c.fillRect(i * w / n, 0, 2, h);
    }
  }), 1, 1);
}
function tinozza(THREE, d) {
  const g = new THREE.Group();
  const RT = 1.35, RB = 1.12, H = 1.5;
  const legnoM = new THREE.MeshStandardMaterial({ map: texDoghe(THREE), roughness: 0.85, side: THREE.DoubleSide });
  const corpo = ombre(new THREE.Mesh(new THREE.CylinderGeometry(RT, RB, H, 40, 1, true), legnoM)); corpo.position.y = H / 2; g.add(corpo);
  const fondo = new THREE.Mesh(new THREE.CircleGeometry(RB, 40), legnoM); fondo.rotation.x = -PI / 2; fondo.position.y = 0.05; g.add(fondo);
  const ferro = plastica(THREE, '#34363c', { metalness: 0.6, roughness: 0.45 });
  for (const [yy, rr] of [[0.25, RB + 0.05], [H - 0.22, RT - 0.01]]) { const c = ombre(new THREE.Mesh(new THREE.TorusGeometry(rr, 0.05, 8, 48), ferro)); c.rotation.x = PI / 2; c.position.y = yy; g.add(c); }
  const bordo = new THREE.Mesh(new THREE.TorusGeometry(RT, 0.07, 8, 48), plastica(THREE, '#6e4526')); bordo.rotation.x = PI / 2; bordo.position.y = H; g.add(bordo);
  for (const s of [-1, 1]) {                                          // le due maniglie: doghe più alte col buco
    const m = ombre(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.6, 0.12), legnoM)); m.position.set(s * (RT + 0.02), H + 0.18, 0); m.rotation.y = PI / 2; g.add(m);
    const b = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.03, 6, 14), plastica(THREE, '#2a1a10')); b.position.set(s * (RT + 0.02), H + 0.28, 0); b.rotation.y = PI / 2; g.add(b);
  }
  // il bagno nero: lucido, col riflesso viola e le bolle
  const bagnoM = new THREE.MeshStandardMaterial({ color: '#140c18', roughness: 0.12, metalness: 0.2, emissive: '#1c0a22', emissiveIntensity: 0.3 });
  const bagno = new THREE.Mesh(new THREE.CircleGeometry(RT - 0.06, 40), bagnoM); bagno.rotation.x = -PI / 2; bagno.position.y = H - 0.2; g.add(bagno);
  const bolle = [], r = rnd(9), geoBo = new THREE.SphereGeometry(0.06, 10, 6, 0, 2 * PI, 0, PI / 2), matBo = plastica(THREE, '#2a1a30', { roughness: 0.1, metalness: 0.3 });
  for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(geoBo, matBo); const a = r() * 2 * PI, rr = r() * (RT - 0.3); m.position.set(rr * cos(a), H - 0.2, rr * sin(a)); g.add(m); bolle.push({ m, f: r() }); }
  const vapori = [], matV = new THREE.MeshStandardMaterial({ color: '#f4f1ec', roughness: 1, transparent: true, opacity: 0.15, depthWrite: false });
  for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 3), matV.clone()); g.add(m); vapori.push({ m, f: i / 8, x: (r() - 0.5) * 1.4, z: (r() - 0.5) * 1.0 }); }
  // il bastone con la stoffa tinta che esce dal bagno
  const tira = new THREE.Group(); g.add(tira);
  const bastone = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 10), plastica(THREE, '#c9a06a'))); bastone.rotation.z = PI / 2; tira.add(bastone);
  const stoffaM = new THREE.MeshStandardMaterial({ color: '#120e16', roughness: 0.35, metalness: 0.1, side: THREE.DoubleSide });
  const sg = new THREE.PlaneGeometry(1.5, 1.8, 20, 20), sp = sg.attributes.position;
  for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), y = sp.getY(i), v = (0.9 - y) / 1.8; sp.setXYZ(i, x * (1 + 0.12 * v), y - 0.9, 0.06 + 0.12 * v + 0.08 * sin(x * 8) * (0.3 + v)); }
  sg.computeVertexNormals();
  const stoffa = new THREE.Group(); tira.add(stoffa);
  for (const [ry, sy] of [[0, 1], [PI, 0.8]]) { const m = ombre(new THREE.Mesh(sg, stoffaM)); m.rotation.y = ry; m.position.z = ry ? -0.06 : 0.06; m.scale.y = sy; stoffa.add(m); }
  const gocce = [], geoG = new THREE.SphereGeometry(0.05, 8, 6);
  for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(geoG, bagnoM); m.scale.y = 1.6; tira.add(m); gocce.push({ m, x: (r() - 0.5) * 1.2, f: r() }); }

  return {
    gruppo: g, punto: new THREE.Vector3(0, 1.2, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.rotation.y = d.ry ?? 0; g.scale.setScalar(d.scala || 1);
      let kt = -1, kb = -1;
      for (const a of d.azioni || []) { const k = lt - tempo(a); if (k < 0) continue; if (a.fai === 'tingi') kt = k; if (a.fai === 'bolle') kb = k; }
      // vapore sempre; bolle più forti dopo `bolle` o mentre si tinge
      vapori.forEach((v) => { const u = (t * 0.22 + v.f) % 1; v.m.position.set(v.x + 0.3 * sin(t + v.f * 6), H + u * 2.6, v.z); v.m.scale.setScalar(0.6 + u * 1.4); v.m.material.opacity = 0.14 * sin(PI * u); });
      const forte = kb >= 0 ? Math.exp(-kb * 0.6) : 0;
      bolle.forEach((b) => { const u = (t * (0.6 + forte * 2) + b.f) % 1; b.m.scale.setScalar(sin(PI * u) * (1 + forte)); });
      // tingi: il bastone emerge (0-0,6 s) e sale con la stoffa che gocciola
      tira.visible = kt >= 0;
      if (kt >= 0) {
        const u = easeOut(cl(kt / 0.7));
        tira.position.set(0, H - 1.6 + u * 3.6, 0.1); tira.rotation.z = 0.08 * sin(t * 1.6);
        stoffa.rotation.x = 0.1 * sin(t * 2.2);
        gocce.forEach((gg) => { const v = (t * 1.6 + gg.f) % 1; gg.m.visible = u > 0.6; gg.m.position.set(gg.x, -1.8 - v * 2.2, 0.05); gg.m.scale.setScalar(1 - v * 0.5); });
      }
    },
  };
}

// --- il martelletto del giudice ---------------------------------------------------------------------------------
function martelletto(THREE, d) {
  const g = new THREE.Group();
  const scuro = plastica(THREE, '#5a3320', { roughness: 0.35 }), oro = plastica(THREE, '#e0b64a', { metalness: 0.7, roughness: 0.25 });
  const tondo = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.8, 0.28, 36), scuro)); tondo.position.y = 0.14; g.add(tondo);
  const perno = new THREE.Group(); perno.position.set(1.1, 0.55, 0); g.add(perno);
  const manico = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.9, 14), scuro)); manico.rotation.z = PI / 2; manico.position.x = -0.95; perno.add(manico);
  const testa = new THREE.Group(); testa.position.x = -1.85; perno.add(testa);
  const t0 = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.9, 24), scuro)); testa.add(t0);
  for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.035, 6, 24), oro); f.rotation.x = PI / 2; f.position.y = s * 0.3; testa.add(f); }
  return {
    gruppo: g, punto: new THREE.Vector3(0, 0.5, 0),
    aggiorna(lt) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.rotation.y = d.ry ?? 0; g.scale.setScalar(d.scala || 1);
      // a < 0 alza la testa; a = 0 è il colpo sul tondo
      let a = -0.15;
      for (const az of d.azioni || []) {
        const k = lt - tempo(az); if (k < 0 || az.fai !== 'batte') continue;
        // anticipo (si alza) e due colpi: il primo cade a 0,18 s, il secondo a 0,5 s
        const colpo = (u) => u < 0 ? -0.15 : u < 0.14 ? -0.15 - 0.75 * easeOut(u / 0.14) : u < 0.18 ? -0.9 * (1 - (u - 0.14) / 0.04) : -0.15 * (1 - Math.exp(-(u - 0.18) * 10));
        if (k < 1.2) a = k < 0.32 ? colpo(k) : colpo(k - 0.32);
      }
      perno.rotation.z = a;
    },
  };
}

export const COSTRUISCI_NERO = { legno, drappo, tinozza, martelletto };
