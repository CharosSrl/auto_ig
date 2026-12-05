// PRESET blocchi — oggetti della storia di ASOS e dell'esplosione di Buncefield (2026-12-05): modellati DETTAGLIATI,
// non a cubetti (Antonio 2026-11-30: "se si parla di un oggetto, quell'oggetto deve essere preciso, perfetto").
// La storia: domenica 11 dicembre 2005, alle 6 di mattina, esplode il deposito di carburante di Buncefield
// (Hemel Hempstead); il fumo si vede dai satelliti. ASOS, allora un sito piccolo che vendeva copie dei vestiti visti
// nei film e in TV ("AsSeenOnScreen": la giacca rossa di pelle di Brad Pitt in Fight Club), perde 5 milioni di sterline
// di merce e chiude per sei settimane sotto Natale (Wikipedia "ASOS plc" e "Buncefield fire").
//   serbatoio   il serbatoio di benzina: lamiera bianca a corsi con le saldature, tetto a cupola bassa, scala a
//               chiocciola col corrimano, ringhiera in cima, tubo con la valvola rossa, la scritta BENZINA e il rombo
//               del pericolo. Ai piedi esce il vapore (vivo dal fotogramma 0). fai: esplodi (lampo, palla di fuoco
//               che sale e diventa fumo nero, il fungo, l'onda d'urto a terra, i detriti, il tetto che vola, la luce
//               arancione; poi brucia e la colonna di fumo sale per sempre) | trema. `esploso: true` = già bruciato,
//               con le fiamme e la colonna di fumo (per le scene dopo). `colonna` = altezza del fumo (default 40).
//               Fuoco e fumo sono fuori dai conti della zona sicura.
//   scatoloni   la pila di pacchi da spedire: cartone ondulato col nastro marrone, l'etichetta e le frecce "alto",
//               quelli in cima aperti con le magliette e le felpe piegate dentro. fai: crolla (i pacchi cadono
//               girando e i vestiti volano fuori svolazzando) | trema | salta
//   giaccaPelle la giacca rossa di pelle anni '70 sulla gruccia di Cintre (quella del film): busto dritto fino al
//               fianco, collo largo a punta con i revers, quattro bottoni, due tasche con la patta, cuciture
//               ribattute, pelle lucida con le pieghe. Niente logo. fai: gira | sventola | brilla (un riflesso di
//               luce passa sulla pelle) | salta
import { plastica, tono, tela, rnd, boxTondo } from './geometria.js';
import { Scritta } from './scritte.js';
import { easeOut, easeBack } from './pose.js';
import { gruccia } from './oggetti3d_carta.js';

const cl = (x) => Math.min(1, Math.max(0, x));
const sin = Math.sin, cos = Math.cos, PI = Math.PI;
const tempo = (x, d = 0) => (x && typeof x.al === 'number' ? x.al : d);
const sstep = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const ombre = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
const libero = (o) => { o.traverse((x) => { x.userData.fuoriInquadratura = true; }); return o; };
const ripeti = (t, x = 1, y = 1) => { t.wrapS = t.wrapT = 1000; t.repeat.set(x, y); return t; };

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

// ================================================================================================ il serbatoio
// lamiera: corsi orizzontali con le saldature, pannelli verticali sfalsati, colature di ruggine sotto le saldature,
// la fascia con BENZINA e il rombo rosso del pericolo (fiamma), tutto su un cilindro lungo u = giro, v = altezza
function texLamiera(THREE, scritta = 'BENZINA') {
  const r = rnd(12);
  return tela(THREE, 2048, 512, (c, w, h) => {
    c.fillStyle = '#eceeee'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const g = 200 + r() * 50; c.fillStyle = `rgba(${g},${g},${g + 4},0.35)`; c.fillRect(r() * w, r() * h, 3, 3); }
    const corsi = 5;
    for (let k = 1; k < corsi; k++) {                                   // saldature orizzontali
      const y = h * k / corsi; c.fillStyle = 'rgba(120,125,130,0.55)'; c.fillRect(0, y - 2, w, 4);
      c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(0, y + 2, w, 2);
      for (let i = 0; i < 26; i++) {                                     // colature di ruggine sotto le saldature
        const x = r() * w, l = 10 + r() * 50; const gr = c.createLinearGradient(0, y, 0, y + l);
        gr.addColorStop(0, 'rgba(150,90,50,0.45)'); gr.addColorStop(1, 'rgba(150,90,50,0)'); c.fillStyle = gr; c.fillRect(x, y + 2, 2 + r() * 3, l);
      }
    }
    for (let k = 0; k < corsi; k++) for (let x = (k % 2) * 128; x < w; x += 256) { c.fillStyle = 'rgba(120,125,130,0.4)'; c.fillRect(x, h * k / corsi, 3, h / corsi); }
    // la fascia della scritta e il rombo del pericolo, ripetuti due volte sul giro
    for (const x0 of [w * 0.25, w * 0.75]) {
      new Scritta(c, 'serbatoio').scrivi(scritta, { x: x0 - 260, y: h * 0.42 - 70, w: 520, h: 140 }, { righe: 1, max: 120, colore: '#b5172a' });
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.save(); c.translate(x0 + 330, h * 0.42); c.rotate(PI / 4);
      c.fillStyle = '#d82a1e'; c.fillRect(-55, -55, 110, 110); c.strokeStyle = '#ffffff'; c.lineWidth = 7; c.strokeRect(-46, -46, 92, 92); c.restore();
      c.fillStyle = '#ffffff'; c.beginPath();                            // la fiammella bianca nel rombo
      const fx = x0 + 330, fy = h * 0.42 + 8;
      c.moveTo(fx, fy + 28); c.bezierCurveTo(fx - 30, fy + 22, fx - 26, fy - 6, fx - 8, fy - 34); c.bezierCurveTo(fx - 6, fy - 14, fx + 6, fy - 14, fx + 4, fy - 26);
      c.bezierCurveTo(fx + 30, fy - 2, fx + 28, fy + 22, fx, fy + 28); c.fill();
      c.fillStyle = '#5a6068'; c.font = '700 46px "DejaVu Sans", system-ui, sans-serif'; c.fillText('T-912', x0, h * 0.62);
    }
  });
}
function texBruciato(THREE) {
  const r = rnd(31);
  return tela(THREE, 512, 256, (c, w, h) => {
    const gr = c.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, '#16110e'); gr.addColorStop(0.6, '#2a2320'); gr.addColorStop(1, '#4b4440'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2500; i++) { c.fillStyle = r() > 0.6 ? 'rgba(120,60,30,0.35)' : 'rgba(0,0,0,0.4)'; c.fillRect(r() * w, r() * h, 3, 2 + r() * 10); }
  });
}
function texSoffice(THREE) {                                              // sbuffo morbido per fumo e fuoco (sprite)
  return tela(THREE, 128, 128, (c, w) => {
    const gr = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = gr; c.fillRect(0, 0, w, w);
  });
}

function serbatoio(THREE, d) {
  const g = new THREE.Group(), corpo = new THREE.Group(); g.add(corpo);
  const R = 3, H = 4.6, r = rnd(5);
  const lam = texLamiera(THREE, d.scritta || 'BENZINA'), bru = texBruciato(THREE);
  const matShell = new THREE.MeshStandardMaterial({ color: '#ffffff', map: lam, roughness: 0.5, metalness: 0.25 });
  const shell = ombre(new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 64, 1, true), matShell)); shell.position.y = H / 2; corpo.add(shell);
  const dentro = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.995, R * 0.995, H, 48, 1, true), plastica(THREE, '#1b1512', { side: THREE.BackSide })); dentro.position.y = H / 2; corpo.add(dentro);
  // basamento di cemento e anello di fondo
  const basamento = ombre(new THREE.Mesh(new THREE.CylinderGeometry(R + 0.5, R + 0.6, 0.35, 48), plastica(THREE, '#a7a59e', { roughness: 0.9 }))); basamento.position.y = 0.17; corpo.add(basamento);
  const acciaio = plastica(THREE, '#9aa1a8', { metalness: 0.6, roughness: 0.35 });
  const anelloTop = new THREE.Mesh(new THREE.TorusGeometry(R, 0.07, 8, 64), acciaio); anelloTop.rotation.x = PI / 2; anelloTop.position.y = H; corpo.add(anelloTop);
  // tetto a cupola bassa (si stacca e vola nell'esplosione)
  const tetto = new THREE.Group(); tetto.position.y = H; corpo.add(tetto);
  const matTetto = new THREE.MeshStandardMaterial({ color: '#dfe2e3', roughness: 0.55, metalness: 0.25 });
  const cup = ombre(new THREE.Mesh(new THREE.SphereGeometry(R * 1.6, 64, 12, 0, 2 * PI, 0, 0.68), matTetto)); cup.position.y = -R * 1.6 * cos(0.68); tetto.add(cup);
  for (let i = 0; i < 16; i++) {                                         // nervature del tetto
    const a = i / 16 * 2 * PI, pts = [];
    for (let k = 0; k <= 8; k++) { const ph = 0.68 * k / 8; pts.push(new THREE.Vector3(R * 1.6 * sin(ph) * cos(a), R * 1.6 * cos(ph) - R * 1.6 * cos(0.68) + 0.02, R * 1.6 * sin(ph) * sin(a))); }
    tetto.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.03, 5, false), acciaio));
  }
  // ringhiera in cima: montanti e due correnti
  const gialla = plastica(THREE, '#f2c02e', { roughness: 0.5 });
  const ringh = new THREE.Group(); ringh.position.y = H; corpo.add(ringh);
  for (const y of [0.55, 1.0]) { const c2 = new THREE.Mesh(new THREE.TorusGeometry(R - 0.12, 0.035, 6, 64, PI * 0.9), gialla); c2.rotation.x = PI / 2; c2.rotation.z = -PI * 0.15; c2.position.y = y; ringh.add(c2); }
  for (let i = 0; i <= 14; i++) { const a = -PI * 0.15 + PI * 0.9 * i / 14; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 6), gialla); p.position.set((R - 0.12) * cos(a), 0.5, -(R - 0.12) * sin(a)); ringh.add(p); }
  // scala a chiocciola: gradini lungo l'elica + corrimano giallo
  const scala = new THREE.Group(); corpo.add(scala);
  const a0 = -0.5, a1 = a0 + PI * 0.85, N = 22;
  for (let i = 0; i < N; i++) {
    const k = i / (N - 1), a = a0 + (a1 - a0) * k, y = 0.4 + (H - 0.5) * k;
    const gr = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.06, 0.32), acciaio); gr.position.set((R + 0.38) * cos(a), y, (R + 0.38) * sin(a)); gr.rotation.y = -a; scala.add(gr);
  }
  const elica = (rr, dy) => { const pts = []; for (let i = 0; i <= 40; i++) { const k = i / 40, a = a0 + (a1 - a0) * k; pts.push(new THREE.Vector3(rr * cos(a), 0.4 + (H - 0.5) * k + dy, rr * sin(a))); } return new THREE.CatmullRomCurve3(pts); };
  scala.add(new THREE.Mesh(new THREE.TubeGeometry(elica(R + 0.75, 0.9), 80, 0.035, 6, false), gialla));
  scala.add(new THREE.Mesh(new THREE.TubeGeometry(elica(R + 0.75, 0.45), 80, 0.025, 6, false), gialla));
  for (let i = 0; i < N; i += 3) { const k = i / (N - 1), a = a0 + (a1 - a0) * k, y = 0.4 + (H - 0.5) * k; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 5), gialla); p.position.set((R + 0.75) * cos(a), y + 0.45, (R + 0.75) * sin(a)); scala.add(p); }
  // tubo che esce in basso con la flangia e la valvola a volantino rossa
  const tubo = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 3.2, 20), acciaio); tubo.rotation.z = PI / 2; tubo.position.set(R + 1.5, 0.7, 0.9); corpo.add(ombre(tubo));
  const flangia = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 20), acciaio); flangia.rotation.z = PI / 2; flangia.position.set(R + 0.05, 0.7, 0.9); corpo.add(flangia);
  const volantino = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.05, 8, 24), plastica(THREE, '#d32a1e', { roughness: 0.4 })); volantino.position.set(R + 2.2, 1.35, 0.9); volantino.rotation.y = PI / 2; corpo.add(volantino);
  const stelo = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 6), acciaio); stelo.position.set(R + 2.2, 1.0, 0.9); corpo.add(stelo);

  // ---- effetti (fuori dalla zona sicura)
  const fx = libero(new THREE.Group()); g.add(fx);
  const soffice = texSoffice(THREE);
  const sprite = (col, op, add = false) => new THREE.Sprite(new THREE.SpriteMaterial({ map: soffice, color: col, transparent: true, opacity: op, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }));
  // vapore ai piedi (prima dell'esplosione): nuvola bassa e lenta
  const vapori = Array.from({ length: 18 }, (_, i) => { const s = sprite('#e9eef2', 0.5); fx.add(s); return { s, a: r() * 2 * PI, f: r(), v: 0.15 + r() * 0.2 }; });
  // lampo
  const lampo = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.MeshBasicMaterial({ color: '#fff6d8', transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending })); fx.add(lampo);
  // palla di fuoco: tanti sbuffi additivi gialli e arancioni + quelli scuri che la coprono man mano (il fumo)
  const fuoco = Array.from({ length: 46 }, () => { const s = sprite(r() > 0.5 ? '#ffb43a' : '#ff6a12', 1, true); fx.add(s); return { s, dir: new THREE.Vector3(r() - 0.5, 0.35 + r() * 0.9, r() - 0.5).normalize(), v: 3.5 + r() * 5, sz: 2.2 + r() * 2.8, f: r() }; });
  const fumoNero = Array.from({ length: 60 }, () => { const s = sprite(r() > 0.5 ? '#2a2522' : '#3d3632', 0.9); fx.add(s); return { s, x: (r() - 0.5) * 3, z: (r() - 0.5) * 3, f: r(), sz: 3 + r() * 4, giro: r() * 2 * PI }; });
  // fiamme che restano: lingue di fuoco (sprite additivi) che salgono dal bordo aperto e si spengono in alto
  const fiamme = Array.from({ length: 30 }, (_, i) => { const s2 = sprite(i % 3 ? '#ff8a1e' : '#ffd25a', 0.9, true); fx.add(s2); const a = r() * 2 * PI, rr = r() * (R - 0.6); return { s: s2, x: rr * cos(a), z: rr * sin(a), f: r(), v: 0.9 + r() * 0.8 }; });
  // onda d'urto a terra
  const onda = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 64), new THREE.MeshBasicMaterial({ color: '#ffe0b0', transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  onda.rotation.x = -PI / 2; onda.position.y = 0.15; fx.add(onda);
  // detriti: pezzi di lamiera scura che volano e ricadono
  const detriti = Array.from({ length: 24 }, () => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.3 + r() * 0.5, 0.05, 0.2 + r() * 0.4), plastica(THREE, r() > 0.5 ? '#3a3532' : '#cfd2d2', { metalness: 0.4 }));
    fx.add(m); return { m, v: new THREE.Vector3((r() - 0.5) * 14, 8 + r() * 10, (r() - 0.5) * 14), w: new THREE.Vector3(r() * 8, r() * 8, r() * 8) };
  });
  const luce = new THREE.PointLight('#ff8a3a', 0, 90, 1.4); luce.position.set(0, H + 3, 2); g.add(luce);
  const colH = d.colonna ?? 40;
  const shellCol = new THREE.Color('#ffffff'), shellNero = new THREE.Color('#2a2420');

  return {
    gruppo: g, punto: new THREE.Vector3(0, H * 0.55, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.rotation.y = d.ry ?? 0; g.scale.setScalar(d.scala || 1);
      let ke = d.esploso ? lt + 6 : -1, tr = 0;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'esplodi') ke = k;
        if (a.fai === 'trema' && k < 0.8) tr += 0.06 * Math.exp(-k * 4) * sin(k * 60);
      }
      corpo.position.set(tr, 0, tr * 0.6);
      // vapore: prima dell'esplosione striscia a terra; dopo sparisce
      vapori.forEach((p) => {
        const v = (t * p.v + p.f) % 1, a = p.a + v * 0.6, rr = R + 0.5 + v * 5;
        p.s.visible = ke < 0.05; p.s.position.set(rr * cos(a), 0.4 + v * 0.8, rr * sin(a)); p.s.scale.setScalar(2 + v * 3); p.s.material.opacity = 0.35 * sin(PI * v);
      });
      const boom = ke >= 0;
      lampo.visible = boom && ke < 0.5;
      if (lampo.visible) { const e = easeOut(cl(ke / 0.25)); lampo.scale.setScalar(2 + 7 * e); lampo.position.y = H; lampo.material.opacity = 0.85 * (1 - cl((ke - 0.05) / 0.35)); }
      fuoco.forEach((p) => {
        p.s.visible = boom && ke < 2.4;
        if (!p.s.visible) return;
        const e = easeOut(cl(ke / 1.1)), sali = ke * ke * 0.9;
        p.s.position.set(p.dir.x * p.v * e * 1.6, H + p.dir.y * p.v * e + sali * 2.2, p.dir.z * p.v * e * 1.6);
        p.s.scale.setScalar(p.sz * (0.5 + 2.2 * e));
        p.s.material.opacity = 0.9 * cl(1 - (ke - 0.5) / 1.6);
        p.s.material.color.set(ke < 0.4 ? '#fff0b8' : p.f > 0.5 ? '#ffb43a' : '#ff6a12');
      });
      // fumo nero: il fungo che sale (colonna + cappello) e resta per sempre, deterministico dal tempo
      fumoNero.forEach((p, i) => {
        p.s.visible = boom && ke > 0.35;
        if (!p.s.visible) return;
        const v = ((ke * 0.11 + p.f) % 1), nasci = cl((ke - 0.35) / 1.4);
        const h = H + 2 + v * colH * nasci, cap = sstep(0.7, 1, v);
        const allarga = 1.5 + cap * 7 + v * 3;
        p.s.position.set(p.x * allarga * 0.5 + cos(p.giro + v * 3) * cap * 6 + v * 4, h, p.z * allarga * 0.4 + sin(p.giro + v * 3) * cap * 4);
        p.s.scale.setScalar(p.sz * (1 + v * 2.6 + cap * 2) * (0.4 + 0.6 * nasci));
        p.s.material.opacity = 0.92 * cl(v * 8) * (1 - sstep(0.85, 1, v));
      });
      fiamme.forEach((f) => {
        f.s.visible = boom && ke > 0.3;
        if (!f.s.visible) return;
        const cresce = cl((ke - 0.3) / 0.8), v = (t * f.v + f.f) % 1;
        f.s.position.set(f.x * (1 - 0.5 * v), H + 0.2 + v * 4.2 * cresce, f.z * (1 - 0.5 * v));
        f.s.scale.set(2.2 * (1 - 0.6 * v) * cresce, 3.2 * (1 - 0.4 * v) * cresce, 1);
        f.s.material.opacity = 0.85 * sin(PI * v);
        f.s.material.color.set(v < 0.35 ? '#ffd25a' : v < 0.7 ? '#ff8a1e' : '#c43a10');
      });
      onda.visible = boom && ke < 1.2;
      if (onda.visible) { const e = easeOut(cl(ke / 1.0)); onda.scale.setScalar(2 + 34 * e); onda.material.opacity = 0.8 * (1 - e); }
      detriti.forEach((p) => {
        p.m.visible = boom && ke < 4;
        if (!p.m.visible) return;
        const k = Math.min(ke, 2.6), yy = H + p.v.y * k - 0.5 * 14 * k * k;
        p.m.position.set(p.v.x * k, Math.max(0.1, yy), p.v.z * k); p.m.rotation.set(p.w.x * k, p.w.y * k, p.w.z * k);
      });
      // il tetto vola via girando, poi sparisce
      tetto.visible = !boom || ke < 2.2;
      tetto.traverse((o) => { o.userData.fuoriInquadratura = boom; });                // il tetto che vola è un effetto
      if (boom) { const k = Math.min(ke, 2.2); tetto.position.set(2.5 * k, H + 11 * k - 0.5 * 9 * k * k, -1.5 * k); tetto.rotation.set(2.4 * k, 0, 1.6 * k); }
      else { tetto.position.set(0, H, 0); tetto.rotation.set(0, 0, 0); }
      ringh.visible = !boom;
      // la lamiera si annerisce
      const nero = boom ? cl(ke / 1.5) : 0;
      matShell.map = nero > 0.5 ? bru : lam; matShell.needsUpdate = matShell.userData.m !== matShell.map; matShell.userData.m = matShell.map;
      matShell.color.copy(shellCol).lerp(shellNero, nero > 0.5 ? 0 : nero * 1.6);
      // luce: picco del lampo, poi il bagliore del fuoco che pulsa
      luce.intensity = !boom ? 0 : ke < 0.6 ? 600 * (1 - ke / 0.6) + 200 : 200 + 50 * sin(t * 13) + 25 * sin(t * 31);
    },
  };
}

// ================================================================================================ gli scatoloni
function texCartone(THREE, seme, etichetta = true) {
  const r = rnd(seme);
  return tela(THREE, 256, 256, (c, w, h) => {
    c.fillStyle = '#c49a64'; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 6) { c.fillStyle = 'rgba(120,85,45,0.12)'; c.fillRect(x, 0, 2, h); }   // ondulatura
    for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(90,60,30,${r() * 0.12})`; c.fillRect(r() * w, r() * h, 2, 2); }
    c.fillStyle = 'rgba(150,105,55,0.9)'; c.fillRect(w * 0.42, 0, w * 0.16, h);                       // nastro marrone
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(w * 0.44, 0, 4, h);
    if (etichetta) {
      c.fillStyle = '#f7f5ef'; c.fillRect(w * 0.08, h * 0.58, w * 0.3, h * 0.3);
      c.fillStyle = '#2a2a2a'; for (let k = 0; k < 4; k++) c.fillRect(w * 0.11, h * (0.62 + k * 0.06), w * (0.12 + r() * 0.12), 4);
      for (let k = 0; k < 14; k++) c.fillRect(w * (0.11 + k * 0.017), h * 0.81, k % 3 ? 2 : 4, h * 0.05);     // codice a barre
      c.strokeStyle = '#2a2a2a'; c.lineWidth = 5;                                                          // frecce "alto"
      for (const x of [w * 0.7, w * 0.82]) { c.beginPath(); c.moveTo(x, h * 0.32); c.lineTo(x, h * 0.14); c.moveTo(x - 9, h * 0.22); c.lineTo(x, h * 0.13); c.lineTo(x + 9, h * 0.22); c.stroke(); }
    }
  });
}
// la sagoma di una maglietta piegata (o di una felpa col cappuccio) estrusa sottile
function capo(THREE, col, felpa = false) {
  const s = new THREE.Shape();
  s.moveTo(-0.22, -0.4); s.lineTo(-0.22, 0.12); s.lineTo(-0.42, 0.0); s.lineTo(-0.5, 0.18); s.lineTo(-0.2, 0.38); s.quadraticCurveTo(0, 0.28, 0.2, 0.38);
  s.lineTo(0.5, 0.18); s.lineTo(0.42, 0.0); s.lineTo(0.22, 0.12); s.lineTo(0.22, -0.4); s.lineTo(-0.22, -0.4);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 });
  geo.center();
  const m = new THREE.Mesh(geo, plastica(THREE, col, { roughness: 0.9 })); m.castShadow = true;
  if (felpa) { const cap = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8, 0, 2 * PI, 0, PI / 2), plastica(THREE, tono(col, -0.12), { roughness: 0.9 })); cap.position.set(0, 0.36, 0.02); cap.rotation.x = PI / 2; m.add(cap); }
  return m;
}
function scatoloni(THREE, d) {
  const g = new THREE.Group(), r = rnd(d.seme || 9);
  const COLORI = ['#2f5fd0', '#e8e4dc', '#1c1c20', '#d23a4a', '#6fae7a', '#f2c02e', '#8e7bd6', '#ff8a3a'];
  // pila: 4 sotto, 3 in mezzo, 2 in cima (aperti, coi vestiti)
  const posti = [];
  const file = [[4, 0], [3, 1], [2, 2]];
  for (const [n, liv] of file) for (let i = 0; i < n; i++) posti.push({ x: (i - (n - 1) / 2) * 1.32 + (r() - 0.5) * 0.12, y: 0.55 + liv * 1.08, z: (r() - 0.5) * 0.2, ry: (r() - 0.5) * 0.25, aperto: liv === 2 });
  const pacchi = posti.map((p, i) => {
    const b = new THREE.Group(); g.add(b);
    const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', map: texCartone(THREE, 11 + i, i % 2 === 0), roughness: 0.9 });
    const top = new THREE.MeshStandardMaterial({ color: '#c8a06a', roughness: 0.9 });
    const geo = boxTondo(THREE, 1.25, 1.05, 1.0, 0.04, 2);
    const box = ombre(new THREE.Mesh(geo, p.aperto ? [mat, mat, top, top, mat, mat] : mat)); b.add(box);
    if (p.aperto) {
      // il buco: il dentro scuro, le alette aperte e due capi piegati che spuntano
      const buco = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.86), plastica(THREE, '#5c4126')); buco.rotation.x = -PI / 2; buco.position.y = 0.53; b.add(buco);
      for (const [x, z, rx, rz, w, l] of [[0, 0.5, 1.1, 0, 1.2, 0.5], [0, -0.5, -1.1, 0, 1.2, 0.5], [0.62, 0, 0, -1.2, 0.5, 0.95], [-0.62, 0, 0, 1.2, 0.5, 0.95]]) {
        const al = ombre(new THREE.Mesh(new THREE.BoxGeometry(w, 0.02, l), top)); al.position.set(x * 1.05, 0.53 + 0.18, z * 1.15); al.rotation.set(rx, 0, rz); b.add(al);
      }
      for (let k = 0; k < 2; k++) { const c2 = capo(THREE, COLORI[(i * 2 + k) % COLORI.length], k === 1); c2.rotation.x = -PI / 2 + 0.25; c2.position.set(-0.22 + k * 0.42, 0.56 + k * 0.05, 0.02); c2.scale.setScalar(0.9); b.add(c2); }
    }
    return { b, p, v: new THREE.Vector3((p.x >= 0 ? 1 : -1) * (1.5 + r() * 3), 2 + r() * 3 + p.y, 2.5 + r() * 3), w: new THREE.Vector3((r() - 0.5) * 6, (r() - 0.5) * 5, (r() - 0.5) * 6) };
  });
  // i vestiti che volano fuori quando la pila crolla
  const volanti = Array.from({ length: d.vestiti ?? 16 }, (_, i) => {
    const c2 = libero(capo(THREE, COLORI[i % COLORI.length], i % 3 === 0)); c2.visible = false; g.add(c2);
    return { c2, v: new THREE.Vector3((r() - 0.5) * 9, 5 + r() * 5, 1 + r() * 5), w: new THREE.Vector3(r() * 5, r() * 7, r() * 5), f: r() * 6, y0: 2.6 + r() * 0.6 };
  });
  return {
    gruppo: g, punto: new THREE.Vector3(0, 1.6, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.rotation.y = d.ry ?? 0; g.scale.setScalar(d.scala || 1);
      let kc = d.crollato ? 5 : -1, tr = 0, sal = 0;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'crolla') kc = k;
        if (a.fai === 'trema' && k < 1.2) tr += 0.05 * Math.exp(-k * 3) * sin(k * 50);
        if (a.fai === 'salta' && k < 0.7) sal = 0.6 * sin(PI * cl(k / 0.5));
      }
      pacchi.forEach(({ b }) => b.traverse((o) => { o.userData.fuoriInquadratura = kc > 0 && !d.crollato; }));   // i pacchi che volano sono un effetto
      pacchi.forEach(({ b, p, v, w }, i) => {
        if (kc < 0) { b.position.set(p.x + tr * (i % 2 ? 1 : -1), p.y + sal * (p.y / 2.7), p.z); b.rotation.set(tr, p.ry, 0); return; }
        const k = Math.min(kc, 1.6), yy = p.y + v.y * 0.55 * k - 0.5 * 12 * k * k;
        const atterra = yy < 0.5;
        // atterrato: resta a terra girato, con l'angolo "arrotondato" al lato più vicino (sta piatto)
        if (atterra) {
          const tf = (v.y * 0.55 + Math.sqrt((v.y * 0.55) ** 2 + 24 * (p.y - 0.5))) / 12;
          b.position.set(p.x + v.x * 0.5 * tf, 0.52, p.z + v.z * 0.5 * tf);
          b.rotation.set(Math.round(w.x * tf / (PI / 2)) * PI / 2, p.ry + w.y * tf, Math.round(w.z * tf / (PI / 2)) * PI / 2);
        } else {
          b.position.set(p.x + v.x * 0.5 * k, yy, p.z + v.z * 0.5 * k); b.rotation.set(w.x * k, p.ry + w.y * k, w.z * k);
        }
      });
      volanti.forEach((q) => {
        q.c2.visible = kc > 0.05;
        if (!q.c2.visible) return;
        const k = kc;
        // salgono, poi scendono piano come stoffa (frenati), svolazzando
        const yy = q.y0 + q.v.y * (1 - Math.exp(-k * 1.4)) / 1.4 - 1.6 * k * k * 0.5;
        q.c2.position.set(q.v.x * (1 - Math.exp(-k * 0.9)), Math.max(0.05, yy), q.v.z * (1 - Math.exp(-k * 0.9)));
        q.c2.rotation.set(q.w.x * k + 0.4 * sin(t * 6 + q.f), q.w.y * k, q.w.z * k * 0.6 + 0.3 * sin(t * 5 + q.f));
        if (yy <= 0.05) q.c2.rotation.set(-PI / 2, q.w.y * k, 0);
      });
    },
  };
}

// ================================================================================================ la giacca di pelle
// pelle: pieghe morbide e grana fine (bumpMap); il colore lo dà il materiale
function texPelle(THREE, seme = 4) {
  const r = rnd(seme);
  return tela(THREE, 512, 512, (c, w, h) => {
    c.fillStyle = '#808080'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 16000; i++) { const g = 105 + r() * 50; c.fillStyle = `rgb(${g},${g},${g})`; c.fillRect(r() * w, r() * h, 2, 2); }
    c.lineWidth = 3;
    for (let i = 0; i < 30; i++) {                                     // pieghe lunghe e morbide
      const x = r() * w, y = r() * h, a = (r() - 0.5) * 0.8, l = 50 + r() * 140;
      const gr = c.createLinearGradient(x, y, x + cos(a) * l, y + sin(a) * l); gr.addColorStop(0, 'rgba(60,60,60,0)'); gr.addColorStop(0.5, 'rgba(60,60,60,0.8)'); gr.addColorStop(1, 'rgba(60,60,60,0)');
      c.strokeStyle = gr; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + cos(a) * l * 0.5 + 10, y + sin(a) * l * 0.5 - 8, x + cos(a) * l, y + sin(a) * l); c.stroke();
    }
  });
}
function giaccaPelle(THREE, d) {
  const g = new THREE.Group(), perno = new THREE.Group(), corpo = new THREE.Group(); g.add(perno); perno.add(corpo);
  const col = d.colore || '#8f1419';
  const bump = ripeti(texPelle(THREE), 2, 2);
  const pelle = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.25, bumpMap: bump, bumpScale: 0.6, side: THREE.BackSide, emissive: '#ffffff', emissiveIntensity: 0 });   // le griglie girano verso dentro (come il bomber)
  const fodera = plastica(THREE, tono(col, -0.55), { roughness: 0.8, side: THREE.FrontSide });
  const scuro = new THREE.MeshPhysicalMaterial({ color: tono(col, -0.22), roughness: 0.32, clearcoat: 0.7, bumpMap: bump, bumpScale: 0.5, side: THREE.DoubleSide });
  const cucitura = new THREE.LineBasicMaterial({ color: tono(col, -0.45) });
  const Y0 = -1.55, A0 = 1.0, B0 = 0.52, GAP = 0.025;
  const spalla = (x) => 1.12 - 0.3 * Math.abs(x) ** 1.6;
  // busto dritto, un filo sciancrato in vita, che si apre appena sul fianco
  const punto = (th, v, o) => {
    const x0 = A0 * cos(th), ytop = spalla(x0), y = Y0 + v * (ytop - Y0);
    const chiudi = sstep(0.74, 1, v), vita = 1 - 0.05 * Math.exp(-(((v - 0.42) / 0.16) ** 2)) + 0.03 * (1 - v);
    const a = A0 * vita * (1 - 0.05 * chiudi), b = B0 * vita * (1 - 0.85 * chiudi);
    const pieghe = 1 + 0.01 * sin(v * 31 + th * 3) + 0.006 * sin(th * 11 + v * 9);
    o.set(a * cos(th) * pieghe, y, b * sin(th) * pieghe);
  };
  // davanti destro (th da 0 a 90°) e sinistro (90..180) un filo sovrapposti al centro, dietro 180..360
  const pannello = (th0, th1) => {
    const geo = superficie(THREE, 48, 44, (u, v, o) => punto(th0 + (th1 - th0) * u, v, o));
    corpo.add(ombre(new THREE.Mesh(geo, pelle))); corpo.add(new THREE.Mesh(geo, fodera));
  };
  pannello(0, PI / 2 + GAP); pannello(PI / 2 - GAP, PI); pannello(PI, 2 * PI);
  // orlo: cucitura ribattuta lungo il fondo e lungo il bordo davanti
  const linea = (f) => { const pts = []; for (let i = 0; i <= 60; i++) { const v3 = new THREE.Vector3(); f(i / 60, v3); pts.push(v3); } return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), cucitura); };
  corpo.add(linea((k, o) => { punto(k * 2 * PI, 0.03, o); o.multiplyScalar(1.004); o.y = Y0 + 0.08; }));
  for (const th of [PI / 2 - 0.05, PI / 2 + 0.05]) corpo.add(linea((k, o) => { punto(th, k * 0.72, o); o.z += 0.012; }));
  // collo largo a punta + revers (anni '70): due sagome sul petto, aperte a V, più il collo dietro la nuca
  const revers = (s) => {
    const sh = new THREE.Shape();
    // in coordinate del petto: x verso fuori (spalla), y in su. Punta del collo in basso fuori, tacca a metà.
    sh.moveTo(0, -0.95); sh.lineTo(0.1, -0.2); sh.lineTo(0.55, 0.05); sh.lineTo(0.42, 0.18); sh.lineTo(0.62, 0.36); sh.lineTo(0.48, 0.62); sh.lineTo(0.12, 0.66); sh.quadraticCurveTo(0.02, 0.1, 0, -0.95);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.02, bevelSegments: 3, curveSegments: 10 });
    const m = ombre(new THREE.Mesh(geo, scuro));
    const p = new THREE.Vector3(); punto(PI / 2, 0.68, p);
    m.position.set(s * 0.05, p.y - 0.02, p.z + 0.02); m.scale.set(s * 0.78, 0.82, 0.8);
    m.rotation.set(-0.42, s * -0.5, 0);
    corpo.add(m);
    return m;
  };
  revers(1); revers(-1);
  // collo rovesciato: parte dalla nuca (stretto, in alto) e si apre in giù e in fuori sulle spalle, solo dietro e ai lati
  const colloDietro = superficie(THREE, 48, 8, (u, v, o) => {
    const f = -PI * 0.78 + u * PI * 1.56;                              // da un lato all'altro passando dietro
    const rr = 0.42 + 0.36 * v, yy = 1.2 - 0.3 * v - 0.04 * v * v;
    o.set(rr * sin(f), yy, -rr * 0.78 * cos(f) - 0.02);
  });
  corpo.add(ombre(new THREE.Mesh(colloDietro, scuro)));
  // quattro bottoni scuri sul davanti destro
  const bott = new THREE.MeshPhysicalMaterial({ color: '#2a1a14', roughness: 0.3, clearcoat: 1 });
  for (let k = 0; k < 4; k++) {
    const p = new THREE.Vector3(); punto(PI / 2 - 0.12, 0.1 + k * 0.17, p);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 18), bott); b.rotation.x = PI / 2; b.position.copy(p).add(new THREE.Vector3(0, 0, 0.02)); corpo.add(b);
  }
  // tasche con la patta sui fianchi
  for (const s of [-1, 1]) {
    const th = PI / 2 - s * 0.85, p = new THREE.Vector3(); punto(th, 0.2, p);
    const n = new THREE.Vector3(cos(th) / A0, 0, sin(th) / B0).normalize();
    const patta = ombre(new THREE.Mesh(boxTondo(THREE, 0.55, 0.18, 0.04, 0.02, 2), scuro)); patta.position.copy(p).addScaledVector(n, 0.03);
    patta.lookAt(patta.position.clone().add(n)); corpo.add(patta);
  }
  // maniche dritte con la cucitura del polso
  for (const lato of [-1, 1]) {
    const S = new THREE.Vector3(lato * 0.92, 0.8, 0), C = new THREE.Vector3(lato * 1.38, -1.3, 0.08), ax = C.clone().sub(S), L = ax.length(); ax.normalize();
    const b1 = new THREE.Vector3(0, 0, 1).cross(ax).normalize(), b2 = ax.clone().cross(b1).normalize();
    const geo = superficie(THREE, 70, 26, (u, v, o) => {
      const rb = 0.38 - 0.08 * u, a = 2 * PI * v, capo2 = Math.sqrt(cl(u / 0.05));
      const pieghe = 1 + 0.035 * sin(u * 26 + 1.2 * cos(a)) * sstep(0.5, 0.95, u) + 0.02 * sin(u * 9 + a * 2);
      const r2 = rb * pieghe * (0.75 + 0.25 * capo2);
      o.copy(S).addScaledVector(ax, u * L).addScaledVector(b1, r2 * cos(a)).addScaledVector(b2, r2 * sin(a) * 0.95);
    }, { chiusaV: true });
    corpo.add(ombre(new THREE.Mesh(geo, pelle)));
    const polso = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.018, 6, 28), scuro); polso.position.copy(C).addScaledVector(ax, -0.18); polso.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), ax); corpo.add(polso);
    const buco = new THREE.Mesh(new THREE.CircleGeometry(0.29, 24), plastica(THREE, '#120a08')); buco.position.copy(C).addScaledVector(ax, 0.005); buco.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), ax); corpo.add(buco);
  }
  const gr = new THREE.Group(); gr.position.y = 1.18; perno.add(gr); gruccia(THREE, gr);

  return {
    gruppo: g, punto: new THREE.Vector3(0, -0.1, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 3.5, 0]; g.position.set(x, y, z); g.scale.setScalar(d.scala || 1);
      let ry = (d.ry ?? 0) + 0.16 * sin(t * 0.8), rz = 0.04 * sin(t * 1.3), dy = 0.08 * sin(t * 1.7), luce = 0;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'gira') ry += 2 * PI * easeBack(cl(k / 0.75));
        if (a.fai === 'sventola' && k < 1.6) rz += 0.3 * Math.exp(-k * 2) * sin(k * 14);
        if (a.fai === 'salta' && k < 0.7) dy += 0.7 * sin(PI * cl(k / 0.55));
        if (a.fai === 'brilla' && k < 1.2) luce += 0.35 * sin(PI * cl(k / 1.0));
      }
      pelle.emissiveIntensity = luce * 0.25; pelle.emissive.set(luce > 0 ? '#ff9a7a' : '#000000');
      perno.rotation.set(0, 0, rz); g.rotation.y = ry; g.position.y += dy;
    },
  };
}

export const COSTRUISCI_DEPOSITO = { serbatoio, scatoloni, giaccaPelle };
