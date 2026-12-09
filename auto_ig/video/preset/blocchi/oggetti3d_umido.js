// PRESET blocchi — panni stesi in casa, umidità e muffa (2026-12-09, reel "stendi i panni in camera": studio MEARU,
// Glasgow School of Art 2012: un carico di bucato steso dentro butta nell'aria circa due litri d'acqua).
//   stendino  lo stendino da pavimento a X (metallo bianco, ali ripiegabili) coi panni bagnati appesi: maglietta, felpa,
//             jeans, asciugamano, calzini. Sempre vivo: i panni ondeggiano piano.
//             fai: vapore (sbuffi bianchi che salgono dai panni) | gocciola (gocce che cadono e pozza a terra) |
//                  asciuga (i panni passano dal colore bagnato, scuro, a quello asciutto, e il vapore si spegne) | sventola
//   muffa     la chiazza di muffa sul muro (da mettere a filo di una parete del set): macchie nere e verdastre sfumate
//             con i puntini, goccioline di condensa. w, h = grandezza; gia = quanta ce n'è all'inizio (0-1, di base 0).
//             fai: condensa (le goccioline si accendono sul muro) | cresce (le macchie si allargano a partire dall'angolo,
//                  `durata`) | spore (puntini che si staccano dal muro e fluttuano nella stanza)
import { plastica, tono, tela, rnd } from './geometria.js';
import { easeOut, easeBack } from './pose.js';

const cl = (x) => Math.min(1, Math.max(0, x));
const sin = Math.sin, cos = Math.cos, PI = Math.PI;
const tempo = (x, d = 0) => (x && typeof x.al === 'number' ? x.al : d);

// sbuffi che salgono a spirale, si allargano e svaniscono (come il gas di oggetti3d_puzza.js, qui bianco)
function sbuffi(THREE, fili, n, colore) {
  const g = new THREE.Group(), geo = new THREE.SphereGeometry(1, 14, 10), pezzi = [];
  for (let w = 0; w < fili; w++) for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: colore, emissive: colore, emissiveIntensity: 0.15,
      roughness: 1, transparent: true, opacity: 0, depthWrite: false }));
    m.userData.fuoriInquadratura = true; m.userData.attraversabile = true; g.add(m); pezzi.push({ m, w, f: i / n });
  }
  return {
    g,
    aggiorna(liv, t, alto, largo, xs) {
      g.visible = liv > 0.01;
      for (const p of pezzi) {
        const u = (t * 0.32 + p.f + p.w * 0.29) % 1, x0 = xs[p.w % xs.length];
        p.m.position.set(x0 + sin(u * 6 + p.w * 2) * largo * u, u * alto, cos(u * 5 + p.w) * largo * 0.5 * u);
        p.m.scale.setScalar(0.16 + 0.5 * u);
        p.m.material.opacity = liv * 0.3 * sin(u * PI) ** 0.9;
      }
    },
  };
}

const matGoccia = (THREE) => new THREE.MeshStandardMaterial({ color: '#d8f0ff', emissive: '#4f9fd8', emissiveIntensity: 0.22,
  roughness: 0.18, metalness: 0, transparent: true, opacity: 0.85 });

// trama di stoffa per i panni (righe leggere + grana), in bianco: il colore lo dà il materiale
function trama(THREE, righe) {
  return tela(THREE, 256, 256, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(0,0,0,0.06)'; c.lineWidth = 1;
    for (let x = 0; x < w; x += 4) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    if (righe) { c.fillStyle = 'rgba(255,255,255,0.0)'; c.strokeStyle = 'rgba(0,0,0,0.22)'; c.lineWidth = 14; for (let y = 20; y < h; y += 56) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }
    const r = rnd(5); c.fillStyle = 'rgba(0,0,0,0.05)'; for (let i = 0; i < 900; i++) c.fillRect(r() * w, r() * h, 1.5, 1.5);
  });
}

// sagome dei panni (metà che pende da un lato dell'asta: y = 0 all'asta, verso il basso negativo)
const SAGOME = {
  maglietta(S) { S.moveTo(-0.9, 0); S.lineTo(0.9, 0); S.lineTo(1.25, -0.35); S.lineTo(1.0, -0.6); S.lineTo(0.8, -0.45); S.lineTo(0.8, -1.9);
    S.quadraticCurveTo(0, -1.98, -0.8, -1.9); S.lineTo(-0.8, -0.45); S.lineTo(-1.0, -0.6); S.lineTo(-1.25, -0.35); S.lineTo(-0.9, 0); },
  felpa(S) { S.moveTo(-1.0, 0); S.lineTo(1.0, 0); S.lineTo(1.35, -0.4); S.lineTo(1.25, -2.0); S.lineTo(1.0, -2.05); S.lineTo(0.95, -0.7); S.lineTo(0.9, -2.1);
    S.lineTo(-0.9, -2.1); S.lineTo(-0.95, -0.7); S.lineTo(-1.0, -2.05); S.lineTo(-1.25, -2.0); S.lineTo(-1.35, -0.4); S.lineTo(-1.0, 0); },
  jeans(S) { S.moveTo(-0.38, 0); S.lineTo(0.38, 0); S.lineTo(0.42, -2.5); S.lineTo(0.02, -2.5); S.lineTo(0.0, -0.7); S.lineTo(-0.02, -2.5); S.lineTo(-0.42, -2.5); S.lineTo(-0.38, 0); },
  asciugamano(S) { S.moveTo(-0.85, 0); S.lineTo(0.85, 0); S.lineTo(0.85, -1.7); S.lineTo(-0.85, -1.7); S.lineTo(-0.85, 0); },
  calzino(S) { S.moveTo(-0.16, 0); S.lineTo(0.16, 0); S.lineTo(0.16, -0.75); S.quadraticCurveTo(0.18, -0.98, 0.42, -1.0); S.quadraticCurveTo(0.52, -1.12, 0.38, -1.2);
    S.lineTo(0.0, -1.18); S.quadraticCurveTo(-0.18, -1.12, -0.16, -0.9); S.lineTo(-0.16, 0); },
};

function stendino(THREE, d) {
  const g = new THREE.Group(), L = d.lungo ?? 5.4, Wz = 1.5, Hs = 3.3, r = rnd(d.seme ?? 11);
  const metallo = plastica(THREE, '#f2f4f6', { roughness: 0.35, metalness: 0.4 }), grigio = plastica(THREE, '#9aa3ad', { roughness: 0.5 });
  const asta = (x1, y1, z1, x2, y2, z2, rr = 0.045, mat = metallo) => {
    const a = new THREE.Vector3(x1, y1, z1), b = new THREE.Vector3(x2, y2, z2), m = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, a.distanceTo(b), 8), mat);
    m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); m.castShadow = true; g.add(m); return m;
  };
  // gambe a X sui due lati corti, piedini grigi
  for (const sx of [-1, 1]) {
    const x = sx * L / 2;
    asta(x, 0.08, -Wz, x, Hs, Wz, 0.06); asta(x, 0.08, Wz, x, Hs, -Wz, 0.06);
    for (const sz of [-1, 1]) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), grigio); p.position.set(x, 0.1, sz * Wz); p.scale.y = 0.6; g.add(p); }
    const perno = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), grigio); perno.position.set(x, Hs / 2 + 0.04, 0); g.add(perno);
  }
  // piano di sopra: telaio + aste; ali che pendono in giù ai due lati lunghi
  asta(-L / 2, Hs, -Wz, L / 2, Hs, -Wz, 0.06); asta(-L / 2, Hs, Wz, L / 2, Hs, Wz, 0.06);
  const zAste = [-1.05, -0.35, 0.35, 1.05];
  for (const z of zAste) asta(-L / 2, Hs, z, L / 2, Hs, z, 0.035);
  const ala = 1.25, angA = 0.75, yA = Hs - sin(angA) * ala, zA = Wz + cos(angA) * ala;
  for (const sz of [-1, 1]) {
    asta(-L / 2, Hs, sz * Wz, -L / 2, yA, sz * zA, 0.05); asta(L / 2, Hs, sz * Wz, L / 2, yA, sz * zA, 0.05);
    asta(-L / 2, yA, sz * zA, L / 2, yA, sz * zA, 0.05);
    asta(-L / 2, (Hs + yA) / 2, sz * (Wz + zA) / 2, L / 2, (Hs + yA) / 2, sz * (Wz + zA) / 2, 0.035);
  }

  // i panni: [tipo, x al centro, z dell'asta, y dell'asta, colore, righe]
  const yMid = (Hs + yA) / 2, zMid = (Wz + zA) / 2;
  const lista = d.panni || [
    ['felpa', -1.3, -0.35, Hs, '#3e5f95'], ['maglietta', 1.25, -0.35, Hs, '#e9463c'], ['jeans', 0.05, 1.05, Hs, '#3b5a86'],
    ['asciugamano', 1.6, zMid, yMid, '#f6d36b', true], ['maglietta', -1.5, -zMid, yMid, '#ffffff'], ['calzino', -0.9, 1.05, Hs, '#1d1d1f'],
    ['calzino', -0.4, 1.05, Hs, '#f29ab8'], ['asciugamano', 0.3, -1.05, Hs, '#8fd6b4', true], ['calzino', 1.3, zA, yA, '#ffffff'], ['calzino', 1.8, zA, yA, '#ffffff'],
  ];
  const panni = [], texP = trama(THREE, false), texR = trama(THREE, true);
  for (const [tipo, x, z, y, col, righe] of lista) {
    const S = new THREE.Shape(); SAGOME[tipo](S);
    const geo = new THREE.ShapeGeometry(S, 8);
    const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.5 + 0.5, uv.getY(i) * 0.4 + 1);
    const asciutto = new THREE.Color(col), bagnato = new THREE.Color(tono(col, -0.28));
    const mat = new THREE.MeshStandardMaterial({ color: bagnato.clone(), map: righe ? texR : texP, roughness: 0.7, side: THREE.DoubleSide, metalness: 0 });
    const p = new THREE.Group(); p.position.set(x, y + 0.02, z); g.add(p);
    const ali = [];
    for (const s of [-1, 1]) {                                             // le due metà ai lati dell'asta, a V rovesciata
      const m = new THREE.Mesh(geo, mat); m.rotation.x = s * 0.09; m.position.z = s * 0.045; m.castShadow = true; m.receiveShadow = true; p.add(m); ali.push(m);
    }
    const piega = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, tipo === 'calzino' ? 0.32 : tipo === 'jeans' ? 0.76 : 1.8, 8, 1, false, 0, PI), mat);
    piega.rotation.z = PI / 2; piega.position.y = 0.0; p.add(piega);
    panni.push({ p, mat, asciutto, bagnato, f: r() * 10, alto: tipo === 'jeans' ? 2.5 : 1.8 });
  }

  // gocce che cadono dagli orli e pozza sotto
  const geoG = new THREE.SphereGeometry(1, 12, 10), gocce = [];
  for (let i = 0; i < 14; i++) { const pn = panni[i % panni.length]; const m = new THREE.Mesh(geoG, matGoccia(THREE)); m.userData.fuoriInquadratura = true; m.userData.attraversabile = true; g.add(m); gocce.push({ m, pn, dx: (r() - 0.5) * 0.9, f: r() }); }
  const pozza = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshStandardMaterial({ color: '#a9d6f5', roughness: 0.15, metalness: 0, transparent: true, opacity: 0, depthWrite: false }));
  pozza.rotation.x = -PI / 2; pozza.position.set(0, 0.03, 0.3); pozza.scale.set(L * 0.45, 1.6, 1); pozza.receiveShadow = true; pozza.userData.fuoriInquadratura = true; pozza.userData.attraversabile = true; g.add(pozza);
  const vap = sbuffi(THREE, 6, 10, '#f4f7fb'); vap.g.position.set(0, Hs - 0.4, 0); g.add(vap.g);

  return {
    gruppo: g, punto: new THREE.Vector3(0, Hs * 0.62, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.rotation.y = d.ry ?? 0; g.scale.setScalar(d.scala || 1);
      let vapore = d.vapore ? 1 : 0, gocciola = d.gocciola ? 1 : 0, asciuga = d.asciutto ? 1 : 0, vento = 0;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'vapore') vapore = Math.max(vapore, easeOut(cl(k / 0.7)));
        if (a.fai === 'gocciola') gocciola = Math.max(gocciola, cl(k / 0.4));
        if (a.fai === 'asciuga') asciuga = Math.max(asciuga, cl(k / (a.durata ?? 2)));
        if (a.fai === 'sventola') vento = Math.max(vento, k < 1.2 ? sin((k / 1.2) * PI) : 0);
      }
      for (const pn of panni) {
        pn.mat.color.copy(pn.bagnato).lerp(pn.asciutto, asciuga);
        pn.mat.roughness = 0.55 + 0.4 * asciuga;
        pn.p.rotation.x = 0.04 * sin(t * 1.1 + pn.f) + 0.35 * vento * sin(t * 7 + pn.f);
      }
      for (const q of gocce) {
        const k = (t * 0.6 + q.f) % 1, vis = gocciola * (1 - asciuga) > 0.02;
        q.m.visible = vis; if (!vis) continue;
        const y0 = q.pn.p.position.y - q.pn.alto + 0.05;
        q.m.position.set(q.pn.p.position.x + q.dx * 0.5, y0 - y0 * k * k, q.pn.p.position.z + 0.08);
        const s = 0.06 * (k < 0.15 ? k / 0.15 : 1); q.m.scale.set(s, s * 1.5, s);
      }
      pozza.material.opacity = 0.5 * gocciola * (1 - 0.6 * asciuga);
      vap.aggiorna(vapore * (1 - asciuga), t, 4.2, 0.7, [-1.8, -0.6, 0.6, 1.8, -1.2, 1.2]);
    },
  };
}

// --- la chiazza di muffa sul muro ---
function texMacchia(THREE, seme) {
  return tela(THREE, 256, 256, (c, w, h) => {
    const r = rnd(seme), cx = w / 2, cy = h / 2;
    const gr = c.createRadialGradient(cx, cy, 0, cx, cy, w / 2);
    gr.addColorStop(0, 'rgba(12,14,12,1)'); gr.addColorStop(0.5, 'rgba(22,26,20,0.92)'); gr.addColorStop(0.78, 'rgba(45,52,36,0.55)'); gr.addColorStop(1, 'rgba(60,66,48,0)');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {                                         // i puntini sul bordo, come la muffa vera
      const a = r() * 2 * PI, rr = (0.2 + 0.78 * Math.sqrt(r())) * w / 2;
      c.fillStyle = r() < 0.7 ? `rgba(18,22,16,${0.35 + r() * 0.5})` : `rgba(80,110,60,${0.3 + r() * 0.4})`;
      c.beginPath(); c.arc(cx + cos(a) * rr, cy + sin(a) * rr, 1 + r() * 3.5, 0, 2 * PI); c.fill();
    }
  });
}

function muffa(THREE, d) {
  const g = new THREE.Group(), W = d.w ?? 6, H = d.h ?? 4, r = rnd(d.seme ?? 23);
  const tex = [texMacchia(THREE, 3), texMacchia(THREE, 9), texMacchia(THREE, 17)];
  const macchie = [], geo = new THREE.PlaneGeometry(1, 1);
  const n = d.n ?? 34, angolo = [-W / 2, H / 2];                            // cresce dall'angolo in alto a sinistra
  for (let i = 0; i < n; i++) {
    const u = Math.sqrt(r()), a = r() * PI / 2;
    const x = angolo[0] + cos(a) * u * W * 0.95, y = angolo[1] - sin(a) * u * H * 0.95;
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex[i % 3], transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 - i * 0.01 }));
    m.position.set(x, y, 0.01 + i * 0.0015); m.rotation.z = r() * 2 * PI; m.userData.attraversabile = true; g.add(m);
    macchie.push({ m, s: (0.7 + r() * 1.5) * (1.15 - 0.5 * u), ordine: u });
  }
  macchie.sort((a, b) => a.ordine - b.ordine);
  // goccioline di condensa sul muro
  const geoG = new THREE.SphereGeometry(1, 12, 10), gocce = [];
  for (let i = 0; i < 40; i++) {
    const m = new THREE.Mesh(geoG, matGoccia(THREE)); m.position.set((r() - 0.5) * W * 1.2, (r() - 0.5) * H * 1.2, 0.06);
    const s = 0.05 + r() * 0.07; m.scale.set(s, s * 1.3, s * 0.5); m.userData.fuoriInquadratura = true; m.userData.attraversabile = true; g.add(m); gocce.push({ m, s, f: r(), y0: m.position.y });
  }
  // spore: puntini che si staccano e fluttuano verso la stanza
  const spore = [], matS = new THREE.MeshBasicMaterial({ color: '#c9d6b0', transparent: true, opacity: 0, depthWrite: false });
  for (let i = 0; i < 60; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05 + r() * 0.05, 6, 5), matS.clone()); m.userData.fuoriInquadratura = true; m.userData.attraversabile = true; g.add(m); spore.push({ m, f: r(), x0: angolo[0] + r() * W * 0.7, y0: angolo[1] - r() * H * 0.7, dx: (r() - 0.5) * 3, dy: (r() - 0.3) * 2 }); }

  return {
    gruppo: g, punto: new THREE.Vector3(-W * 0.18, H * 0.15, 0.2),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 4, 0]; g.position.set(x, y, z); g.rotation.y = d.ry ?? 0; g.scale.setScalar(d.scala || 1);
      let quanto = d.gia ?? 0, condensa = d.condensa ? 1 : 0, sp = 0;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'cresce') quanto = Math.max(quanto, (d.gia ?? 0) + (1 - (d.gia ?? 0)) * cl(k / (a.durata ?? 2.2)));
        if (a.fai === 'condensa') condensa = Math.max(condensa, easeOut(cl(k / 0.8)));
        if (a.fai === 'spore') sp = Math.max(sp, cl(k / 0.5));
      }
      macchie.forEach((o, i) => {
        const soglia = i / macchie.length, k = cl((quanto - soglia) / 0.18);
        o.m.visible = k > 0.01;
        o.m.scale.setScalar(o.s * easeBack(k) * (1 + 0.02 * sin(t * 1.5 + i)));
      });
      for (const q of gocce) {
        q.m.visible = condensa > 0.02;
        q.m.scale.set(q.s * condensa, q.s * 1.3 * condensa, q.s * 0.5 * condensa);
        q.m.position.y = q.y0 - ((t * 0.08 + q.f) % 1) * 0.3 * condensa;     // scendono piano
      }
      for (const s of spore) {
        const u = (t * 0.22 + s.f) % 1;
        s.m.position.set(s.x0 + s.dx * u + 0.2 * sin(t * 2 + s.f * 9), s.y0 + s.dy * u, 0.2 + u * 5);
        s.m.material.opacity = sp * 0.85 * sin(u * PI);
        s.m.visible = sp > 0.01;
      }
    },
  };
}

export const COSTRUISCI_UMIDO = { stendino, muffa };
