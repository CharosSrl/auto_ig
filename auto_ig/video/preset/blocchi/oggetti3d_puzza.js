// PRESET blocchi — sudore, puzza e batteri della scarpa (2026-12-08, reel "stesse scarpe tre giorni di fila":
// Antonio 2026-12-07 "cosa cazzo succede se indossi la stessa scarpa tre volte di fila… un video scientifico").
//   effettiScarpa(THREE, F)  per `sneaker`: fai suda (gocce che scendono sulla tomaia e pozza sotto) e puzza (tre fili
//                            di gas verde che salgono ondeggiando dal collo della scarpa).
//   batteri   la soletta della scarpa vista al microscopio (sagoma del piede, tessuto con gli aloni di sudore, i
//             forellini) con le gocce di sudore sopra e la colonia di batteri: capsule molli con occhi, bocca e ciglia
//             che ondeggiano. n0 = quanti ce ne sono all'inizio (di base 0), n = quanti alla fine (di base 18; `grandi` = quanto sono grossi, di base 1,4),
//             gocce = quante (di base 12).
//             fai: moltiplica (nascono uno dopo l'altro con un pop, `durata`) | mangia (le gocce si svuotano, i batteri
//             masticano e si gonfiano) | puzza (il gas verde sale dalla colonia) | gocce (le gocce cadono dall'alto e
//             si spiaccicano sulla soletta).
import { plastica, tono, tela, rnd } from './geometria.js';
import { easeOut, easeBack } from './pose.js';

const cl = (x) => Math.min(1, Math.max(0, x));
const sin = Math.sin, cos = Math.cos, PI = Math.PI;
const tempo = (x, d = 0) => (x && typeof x.al === 'number' ? x.al : d);

// il gas della puzza: sbuffi verdi che salgono a spirale, si allargano e svaniscono
function gas(THREE, fili = 3, sbuffi = 11, colore = '#9fd34a') {
  const g = new THREE.Group(), geo = new THREE.SphereGeometry(1, 14, 10), pezzi = [];
  for (let w = 0; w < fili; w++) for (let i = 0; i < sbuffi; i++) {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: colore, emissive: tono(colore, -0.45), emissiveIntensity: 0.5,
      roughness: 1, transparent: true, opacity: 0, depthWrite: false }));
    g.add(m); pezzi.push({ m, w, f: i / sbuffi });
  }
  return {
    g,
    aggiorna(liv, t, alto = 3.2, largo = 0.5) {
      g.visible = liv > 0.01;
      for (const p of pezzi) {
        const u = (t * 0.42 + p.f + p.w * 0.37) % 1, a = (p.w / fili) * 2 * PI;
        p.m.position.set(cos(a) * 0.25 + sin(u * 7 + p.w * 2) * largo * u, u * alto, sin(a) * 0.25 + cos(u * 5 + p.w) * largo * 0.6 * u);
        p.m.scale.setScalar(0.16 + 0.5 * u);
        p.m.material.opacity = liv * 0.5 * sin(u * PI) ** 0.8;
      }
    },
  };
}

// rugosità ≥ 0,15: più liscia il riflesso va a infinito e il bloom disegna quadrati neri (2026-12-08)
const matGoccia = (THREE) => new THREE.MeshStandardMaterial({ color: '#d8f0ff', emissive: '#4f9fd8', emissiveIntensity: 0.22,
  roughness: 0.18, metalness: 0, transparent: true, opacity: 0.82 });

// --- per la sneaker: sudore e puzza (F = la forma della scarpa di oggetti3d_corsa.js) ---
export function effettiScarpa(THREE, F) {
  const g = new THREE.Group(), r = rnd(31), mat = matGoccia(THREE), geo = new THREE.SphereGeometry(1, 16, 12), v = new THREE.Vector3();
  const gocce = [];
  for (let i = 0; i < 12; i++) {
    const u = 0.12 + r() * 0.62, lato = r() < 0.5 ? 0.25 + r() * 0.35 : PI - 0.25 - r() * 0.35;
    const m = new THREE.Mesh(geo, mat.clone()); m.castShadow = true; g.add(m);
    gocce.push({ m, u, lato, f: r(), s: 0.07 + r() * 0.05 });
  }
  const perline = [];                                                      // goccioline ferme sulla tomaia, lucide
  for (let i = 0; i < 26; i++) {
    const u = 0.08 + r() * 0.7, th = 0.35 + r() * (PI - 0.7); F.P(u, th, v);
    const m = new THREE.Mesh(geo, mat); m.position.copy(v).multiplyScalar(1.01); m.scale.set(0.05, 0.035, 0.05).multiplyScalar(0.8 + r() * 0.8); g.add(m); perline.push(m);
  }
  const pozza = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshStandardMaterial({ color: '#9fd0f2', roughness: 0.2, metalness: 0, transparent: true, opacity: 0, depthWrite: false }));
  pozza.rotation.x = -PI / 2; pozza.position.set(0.2, 0.02, 0.4); pozza.scale.set(1.6, 2.6, 1); g.add(pozza);
  const fumo = gas(THREE); fumo.g.position.set(0, F.ySu(0.25) + 0.9, F.zOf(0.25)); g.add(fumo.g);
  return {
    g,
    aggiorna(suda, puzza, t) {
      for (const p of gocce) {
        const k = (t * 0.55 + p.f) % 1, vis = suda > 0.01;
        p.m.visible = vis; if (!vis) continue;
        const th = p.lato < PI / 2 ? p.lato * (1 - k) : PI - (PI - p.lato) * (1 - k);   // scivola giù lungo il fianco
        F.P(p.u, th, v); p.m.position.copy(v).multiplyScalar(1.02);
        if (k > 0.85) p.m.position.y -= (k - 0.85) * 4;                    // e cade
        p.m.scale.set(p.s, p.s * (1.3 + 0.5 * k), p.s).multiplyScalar(suda);
      }
      perline.forEach((m) => { m.visible = suda > 0.01; });
      pozza.material.opacity = 0.45 * suda; pozza.scale.set(1.6 * (0.4 + 0.6 * suda), 2.6 * (0.4 + 0.6 * suda), 1);
      fumo.aggiorna(puzza, t, 3.4, 0.55);
    },
  };
}

// --- la soletta al microscopio con la colonia di batteri ---
function sagoma(u) {                                                       // mezza larghezza della soletta, u 0 tallone → 1 punta
  const tallone = u < 0.12 ? Math.sqrt(Math.max(0, 1 - ((0.12 - u) / 0.12) ** 2)) : 1;
  const punta = u > 0.78 ? Math.sqrt(Math.max(0, 1 - ((u - 0.78) / 0.22) ** 2)) : 1;
  const w = 0.62 + 0.3 * Math.min(1, Math.max(0, (u - 0.2) / 0.45)) - 0.12 * Math.max(0, (u - 0.35) / 0.15) * Math.max(0, 1 - Math.abs(u - 0.45) / 0.1);
  return w * tallone * punta;
}

function batteri(THREE, d) {
  const g = new THREE.Group(), L = d.lungo ?? 14, Wm = 3.4, H = 0.45, r = rnd(d.seme ?? 7);
  const hw = (u) => sagoma(u) * Wm;
  // soletta: sagoma del piede estrusa, tessuto con trama, forellini e aloni di sudore
  const sh = new THREE.Shape(), N = 64;
  for (let i = 0; i <= N; i++) { const u = i / N; sh[i ? 'lineTo' : 'moveTo'](hw(u), u * L - L / 2); }
  for (let i = N; i >= 0; i--) { const u = i / N; sh.lineTo(-hw(u), u * L - L / 2); }
  const tex = tela(THREE, 512, 1024, (c, w, h) => {
    c.fillStyle = '#d9ccb6'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(120,100,70,0.18)'; c.lineWidth = 2;
    for (let x = 0; x < w; x += 9) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 0; y < h; y += 9) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    const al = (x, y, rr, a) => { const gr = c.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(140,112,60,${a})`); gr.addColorStop(0.7, `rgba(150,120,70,${a * 0.5})`); gr.addColorStop(1, 'rgba(150,120,70,0)'); c.fillStyle = gr; c.fillRect(x - rr, y - rr, rr * 2, rr * 2); };
    al(w * 0.5, h * 0.16, 190, 0.55); al(w * 0.45, h * 0.7, 230, 0.5); al(w * 0.62, h * 0.85, 130, 0.45);
    c.strokeStyle = 'rgba(110,85,45,0.35)'; c.lineWidth = 5;                // il bordo dell'alone, come un'onda di sale
    c.beginPath(); c.ellipse(w * 0.47, h * 0.7, 210, 250, 0.2, 0, 2 * PI); c.stroke();
    c.fillStyle = 'rgba(70,55,35,0.55)';
    for (let i = 0; i < 70; i++) { const x = (0.2 + 0.6 * ((i * 37) % 70) / 70) * w, y = (0.05 + 0.9 * ((i * 53) % 70) / 70) * h; c.beginPath(); c.arc(x, y, 4, 0, 2 * PI); c.fill(); }
  });
  tex.repeat.set(1 / (2 * Wm), 1 / L); tex.offset.set(0.5, 0.5);
  const sol = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: H, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 3, curveSegments: 4 }),
    [new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92 }), new THREE.MeshStandardMaterial({ color: '#b9a98e', roughness: 0.9 })]);
  sol.rotation.x = -PI / 2; sol.receiveShadow = true; sol.castShadow = true; g.add(sol);
  const top = H + 0.12;
  const dentro = (k) => { const u = 0.06 + 0.88 * r(); return [(r() * 2 - 1) * hw(u) * k, u * L - L / 2]; };

  // gocce di sudore sulla soletta
  const nG = d.gocce ?? 12, gocce = [], geoG = new THREE.SphereGeometry(1, 20, 14);
  for (let i = 0; i < nG; i++) {
    const [x, z] = dentro(0.7), s = 0.35 + r() * 0.35, m = new THREE.Mesh(geoG, matGoccia(THREE));
    m.position.set(x, top, -z); m.castShadow = true; g.add(m); gocce.push({ m, s, f: r() });
  }
  // i batteri: capsula molle, occhi, bocca, ciglia
  const colori = ['#9fdc3c', '#c6e04a', '#5fd39a', '#e2c93a', '#8fcf5a'];
  const nB = d.n ?? 18, GR = d.grandi ?? 1.4, lista = [], geoC = new THREE.CapsuleGeometry(0.34, 0.62, 8, 16), occhioG = new THREE.SphereGeometry(0.11, 12, 10), pupG = new THREE.SphereGeometry(0.055, 10, 8);
  const bianco = plastica(THREE, '#ffffff', { roughness: 0.3 }), nero = plastica(THREE, '#141414', { roughness: 0.3 }), boccaM = plastica(THREE, '#5a1a22');
  const cigliaG = new THREE.CylinderGeometry(0.018, 0.01, 0.3, 5);
  const posti = [];
  for (let i = 0; i < nB; i++) {                                           // posti lontani almeno 1,1 fra loro
    let p = dentro(0.78);
    for (let k = 0; k < 40 && posti.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1.15 * GR); k++) p = dentro(0.78);
    posti.push(p);
  }
  for (let i = 0; i < nB; i++) {
    const col = colori[i % colori.length], b = new THREE.Group(), corpo = new THREE.Group(); b.add(corpo);
    const capsula = new THREE.Mesh(geoC, new THREE.MeshStandardMaterial({ color: col, roughness: 0.35, emissive: tono(col, -0.6), emissiveIntensity: 0.25 }));
    capsula.rotation.z = PI / 2; capsula.castShadow = true; corpo.add(capsula);
    const macchie = new THREE.MeshStandardMaterial({ color: tono(col, -0.25), roughness: 0.5 });
    for (let k = 0; k < 3; k++) { const mm = new THREE.Mesh(new THREE.SphereGeometry(0.07 + 0.03 * k, 8, 6), macchie); mm.position.set(-0.45 + k * 0.3, 0.27 - 0.04 * k, 0.12 * (k - 1)); corpo.add(mm); }
    for (const s of [-1, 1]) {
      const o = new THREE.Mesh(occhioG, bianco); o.position.set(0.48, 0.14, s * 0.13); corpo.add(o);
      const p = new THREE.Mesh(pupG, nero); p.position.set(0.57, 0.15, s * 0.13); corpo.add(p);
    }
    const bocca = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.035, 8, 16, PI), boccaM); bocca.position.set(0.6, -0.08, 0); bocca.rotation.set(0, PI / 2, PI); corpo.add(bocca);
    const ciglia = [];
    for (let k = 0; k < 9; k++) { const c = new THREE.Mesh(cigliaG, macchie); const a = (k / 9) * 2 * PI; c.position.set(-0.75 + (k % 3) * 0.01, 0.2 * cos(a), 0.2 * sin(a)); c.rotation.z = PI / 2; corpo.add(c); ciglia.push(c); }
    const [x, z] = posti[i]; b.position.set(x, top + 0.34 * GR, -z); b.rotation.y = r() * 2 * PI; b.scale.setScalar(GR); g.add(b);
    lista.push({ b, corpo, bocca, ciglia, f: r() * 10 });
  }
  const fumo = gas(THREE, 5, 12); fumo.g.position.set(0, top, 0); g.add(fumo.g);

  return {
    gruppo: g, punto: new THREE.Vector3(0, 0.8, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.rotation.y = d.ry ?? 0; g.scale.setScalar(d.scala || 1);
      let quanti = d.n0 ?? 0, nascita = -1, durataN = 2, mangia = 0, puzza = 0, cade = -1;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'moltiplica') { nascita = k; durataN = a.durata ?? 2.2; }
        if (a.fai === 'mangia') mangia = Math.max(mangia, cl(k / (a.durata ?? 1.6)));
        if (a.fai === 'puzza') puzza = Math.max(puzza, easeOut(cl(k / 0.6)));
        if (a.fai === 'gocce') cade = k;
      }
      lista.forEach((o, i) => {
        let s = 0;
        if (i < quanti) s = 1;
        else if (nascita >= 0) {                                           // uno dopo l'altro, col pop
          const t0 = ((i - quanti) / Math.max(1, lista.length - quanti)) * durataN, k = nascita - t0;
          s = k <= 0 ? 0 : easeBack(cl(k / 0.3));
        }
        o.b.visible = s > 0.01; if (!o.b.visible) return;
        const gonfio = 1 + 0.18 * mangia;
        const tt = t + o.f;
        o.corpo.scale.set(s * gonfio * (1 + 0.06 * sin(tt * 4)), s * gonfio * (1 - 0.06 * sin(tt * 4)), s * gonfio);
        o.corpo.position.x = 0.12 * sin(tt * 1.3); o.corpo.rotation.y = 0.25 * sin(tt * 0.9);
        o.bocca.scale.y = mangia > 0 && mangia < 1 ? 0.4 + 0.9 * Math.abs(sin(tt * 14)) : 1;      // mastica
        o.ciglia.forEach((c, k) => { c.rotation.x = 0.5 * sin(tt * 9 + k); });
      });
      gocce.forEach((p, i) => {
        let s = p.s * (1 - 0.92 * mangia) * (1 + 0.04 * sin(t * 2 + p.f * 9)), dy = 0;
        if (cade >= 0 || d.gocceDallAlto) {                                // cadono una dopo l'altra e si spiaccicano
          const k = (cade < 0 ? -1 : cade) - (i / gocce.length) * 1.2;
          if (k < 0) s = 0;
          else if (k < 0.35) dy = 6 * (1 - k / 0.35) ** 2;
        }
        p.m.visible = s > 0.01; p.m.position.y = top + 0.12 + dy;
        const sp = dy === 0 ? 1 : 0.75;
        p.m.scale.set(s / sp, s * 0.55 * sp * (dy > 0 ? 1.8 : 1), s / sp);
      });
      fumo.aggiorna(puzza, t, 5, 1.6);
    },
  };
}

export const COSTRUISCI_PUZZA = { batteri };
