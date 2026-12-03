// PRESET blocchi — capelli e cappelli 3D da agganciare alla testa (coordinate della testa: centro 0, raggio 0.6, alta 1.2).
//   creaCapelli(THREE, tipo, colore) -> Group      CAPELLI: rasati, corti, ciuffo, ricci, afro, cresta, caschetto, lunghi, coda, chignon, treccine, pelato
//   creaCappello(THREE, tipo, colore, colore2)     CAPPELLI: cappellino, cappellinoRovescio, berretto, frigio
//   (2026-12-04, reel dei sanculotti: capelli `parrucca` incipriata coi boccoli e il codino col fiocco; cappello `frigio`,
//    il berretto rosso della rivoluzione con la punta che cade in avanti e la coccarda blu-bianco-rossa)
import { boxTondo, plastica, tono, rnd } from './geometria.js';

export const CAPELLI = ['rasati', 'corti', 'ciuffo', 'ricci', 'afro', 'cresta', 'caschetto', 'lunghi', 'coda', 'chignon', 'treccine', 'pelato'];   // + parrucca (solo ricette)
export const CAPPELLI = ['cappellino', 'cappellinoRovescio', 'berretto', 'frigio'];

function mat(THREE, c) { return plastica(THREE, c, { roughness: 0.5, side: THREE.DoubleSide }); }
function cupola(THREE, m, r, sy, y) {
  const g = new THREE.SphereGeometry(r, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2);
  const o = new THREE.Mesh(g, m); o.scale.y = sy; o.position.y = y; return o;
}
// calotta: segue la forma della testa (cilindro con bordi tondi) gonfiata di `sp`, da y=`giu` fino in cima
export function calotta(THREE, m, sp = 0.07, giu = 0.18, { r = 0.6, h = 1.2, rb = 0.2, fronte = 0.13 } = {}) {
  // due pezzi: dietro e ai lati scende fino a `giu`, sulla fronte si ferma più in alto (lascia libere le sopracciglia)
  const R = r + sp, RB = rb + sp, top = h / 2 - rb;
  const profilo = (y0) => {
    const p = [new THREE.Vector2(R, y0)];
    if (y0 < top) p.push(new THREE.Vector2(R, top));
    for (let i = 1; i <= 10; i++) { const a = (i / 10) * (Math.PI / 2); p.push(new THREE.Vector2(r - rb + Math.cos(a) * RB, top + Math.sin(a) * RB)); }
    p.push(new THREE.Vector2(0.001, top + RB)); return p;
  };
  const g = new THREE.Group(), ap = 1.5;
  g.add(new THREE.Mesh(new THREE.LatheGeometry(profilo(giu), 40, ap / 2, Math.PI * 2 - ap), m));
  g.add(new THREE.Mesh(new THREE.LatheGeometry(profilo(Math.min(top, giu + fronte)), 16, -ap / 2, ap), m));
  return g;
}
// fascia dei capelli ai lati e dietro (lascia libera la faccia)
function fascia(THREE, m, r, h, yC, apertura = 1.25) {
  const g = new THREE.CylinderGeometry(r, r, h, 40, 1, true, apertura / 2, Math.PI * 2 - apertura);
  const o = new THREE.Mesh(g, m); o.position.y = yC; return o;
}
// bordo arrotondato in basso alla fascia, perché non sembri un tubo tagliato
function bordo(THREE, m, r, y, apertura = 1.25, spessore = 0.05) {
  const g = new THREE.TorusGeometry(r, spessore, 8, 40, Math.PI * 2 - apertura);
  const o = new THREE.Mesh(g, m); o.rotation.set(Math.PI / 2, 0, Math.PI / 2 + apertura / 2); o.position.y = y; return o;
}
// frangia: una ciocca morbida sulla fronte, sopra le sopracciglia
function frangia(THREE, m, w = 0.95, y = 0.44, inclina = 0.3, z = 0.6) {
  const o = new THREE.Mesh(boxTondo(THREE, w, 0.24, 0.24, 0.1), m);
  o.position.set(0, y, z); o.rotation.x = inclina; return o;
}

export function creaCapelli(THREE, tipo, colore = '#3a2618', o = {}) {
  const g = new THREE.Group(); g.name = 'capelli:' + tipo;
  const m = mat(THREE, colore), mScuro = mat(THREE, tono(colore, -0.25));
  const add = (...o) => o.forEach((x) => g.add(x));
  const cap = !!o.sottoCappello;        // sotto un cappello: niente ciuffi e frange che bucano la visiera
  switch (tipo) {
    case 'pelato': break;
    case 'rasati': add(calotta(THREE, m, 0.022, 0.24)); break;
    case 'corti':
      add(calotta(THREE, m, 0.07, 0.2), fascia(THREE, m, 0.672, 0.5, 0.0, 2.0), bordo(THREE, m, 0.672, -0.25, 2.0, 0.045));
      if (!cap) add(frangia(THREE, m, 0.9, 0.44, 0.35, 0.62)); break;
    case 'ciuffo': {
      add(calotta(THREE, m, 0.07, 0.2), fascia(THREE, m, 0.672, 0.5, 0.0, 2.0), bordo(THREE, m, 0.672, -0.25, 2.0, 0.045));
      if (cap) break;
      const c = new THREE.Mesh(boxTondo(THREE, 1.12, 0.5, 0.8, 0.22), m); c.position.set(0.04, 0.78, 0.22); c.rotation.set(-0.3, 0, -0.06); add(c);
      const p = new THREE.Mesh(boxTondo(THREE, 0.9, 0.36, 0.5, 0.16), m); p.position.set(0.08, 0.72, 0.56); p.rotation.set(-0.75, 0, -0.08); add(p);
      break;
    }
    case 'ricci': case 'afro': {
      const afro = tipo === 'afro', rr = rnd(afro ? 5 : 3);
      add(calotta(THREE, m, afro ? 0.24 : 0.09, afro ? 0.05 : 0.2));
      if (!afro) add(fascia(THREE, m, 0.68, 0.45, 0.0, 2.0));
      const sg = new THREE.IcosahedronGeometry(1, 2), n = afro ? 110 : 60, R = afro ? 0.86 : 0.7, H = afro ? 0.86 : 0.62, y0 = afro ? 0.05 : 0.12;
      for (let i = 0; i < n; i++) {
        const a = rr() * Math.PI * 2, el = rr() * (Math.PI / 2);
        const y = y0 + Math.sin(el) * H, fronte = Math.cos(a) > 0.35;
        if (fronte && y < 0.42) continue;                    // la faccia resta libera
        const s = new THREE.Mesh(sg, i % 3 ? m : mScuro); s.scale.setScalar((afro ? 0.17 : 0.13) + rr() * 0.06);
        s.position.set(Math.sin(a) * Math.cos(el) * R, y, Math.cos(a) * Math.cos(el) * R); add(s);
      }
      break;
    }
    case 'cresta': {
      add(calotta(THREE, mScuro, 0.02, 0.24));
      const cg = new THREE.ConeGeometry(0.15, 0.55, 4);
      for (let i = 0; i < 6; i++) {
        const c = new THREE.Mesh(cg, m); c.position.set(0, 0.86 - Math.abs(i - 1.5) * 0.02, 0.42 - i * 0.17); c.rotation.x = 0.4 - i * 0.12; c.scale.set(1, 1 + (i < 3 ? 0.3 : 0), 1.4); add(c);
      }
      break;
    }
    case 'caschetto':
      add(calotta(THREE, m, 0.09, 0.15), fascia(THREE, m, 0.69, 0.9, -0.12, 1.6), bordo(THREE, m, 0.69, -0.57, 1.6, 0.07));
      if (!cap) add(frangia(THREE, m, 1.05, 0.44, 0.25, 0.64)); break;
    case 'lunghi': {
      add(calotta(THREE, m, 0.09, 0.15), fascia(THREE, m, 0.69, 1.6, -0.47, 1.6), bordo(THREE, m, 0.69, -1.27, 1.6, 0.07));
      if (!cap) { const fr = new THREE.Mesh(boxTondo(THREE, 1.0, 0.26, 0.26, 0.11), m); fr.position.set(-0.12, 0.45, 0.6); fr.rotation.set(0.3, 0, 0.2); add(fr); }
      break;
    }
    case 'coda': {
      add(calotta(THREE, m, 0.07, 0.2), fascia(THREE, m, 0.672, 0.45, 0.02, 2.0));
      const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.8, 6, 14), m); c.position.set(0, 0.05, -0.92); c.rotation.x = 0.35; add(c);
      const el = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.06, 8, 16), plastica(THREE, '#e94b6a')); el.position.set(0, 0.5, -0.8); el.rotation.x = Math.PI / 2 + 0.35; add(el);
      break;
    }
    case 'chignon': {
      add(calotta(THREE, m, 0.07, 0.2), fascia(THREE, m, 0.672, 0.4, 0.05, 2.0));
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 16), m); b.position.set(0, 0.92, -0.18); add(b);
      break;
    }
    case 'parrucca': {                                   // incipriata, Settecento: boccoli sopra le orecchie e codino
      const pr = mat(THREE, colore), ombraP = mat(THREE, tono(colore, -0.12));
      const cal = calotta(THREE, pr, 0.1, 0.1, { fronte: 0.2 }); cal.scale.y = 1.06; add(cal);
      const boccolo = new THREE.CapsuleGeometry(0.17, 0.62, 6, 16);
      for (const s of [-1, 1]) for (const [y, k] of [[0.18, 0], [-0.12, 1]]) {   // due rotoli per lato, lungo z
        const b = new THREE.Mesh(boccolo, k ? ombraP : pr); b.rotation.x = Math.PI / 2; b.position.set(s * (0.74 + k * 0.03), y, -0.02 - k * 0.05); add(b);
      }
      const cod = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.7, 6, 14), pr); cod.position.set(0, -0.32, -0.8); cod.rotation.x = 0.18; add(cod);
      const nero = plastica(THREE, '#1b1b1f', { roughness: 0.35 });
      for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 4), nero); f.rotation.z = s * Math.PI / 2; f.position.set(s * 0.19, 0.06, -0.86); add(f); }
      const nodo = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), nero); nodo.position.set(0, 0.06, -0.87); add(nodo);
      break;
    }
    case 'treccine': {
      add(calotta(THREE, m, 0.07, 0.2), fascia(THREE, m, 0.672, 0.45, 0.02, 2.0));
      const tg = new THREE.CapsuleGeometry(0.075, 1.0, 4, 8);
      for (let i = 0; i < 9; i++) {
        const a = Math.PI * 0.5 + (i / 8) * Math.PI;
        const t = new THREE.Mesh(tg, i % 2 ? m : mScuro); t.position.set(Math.sin(a) * 0.7, -0.3, Math.cos(a) * 0.7); t.rotation.set(Math.cos(a) * -0.12, 0, Math.sin(a) * 0.12); add(t);
      }
      break;
    }
  }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

export function creaCappello(THREE, tipo, colore = '#d33a3a', colore2) {
  const g = new THREE.Group(); g.name = 'cappello:' + tipo;
  const m = plastica(THREE, colore, { side: THREE.DoubleSide }), m2 = plastica(THREE, colore2 || tono(colore, -0.25));
  if (tipo === 'cappellino' || tipo === 'cappellinoRovescio') {
    g.add(calotta(THREE, m, 0.12, 0.26, { fronte: 0 }));
    const bott = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), m2); bott.position.y = 0.93; g.add(bott);
    const vis = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.06, 40, 1, false, -0.8, 1.6), m2);
    vis.position.set(0, 0.3, 0); vis.rotation.x = 0.08; g.add(vis);
    const fascia = new THREE.Mesh(new THREE.CylinderGeometry(0.725, 0.725, 0.1, 40, 1, true), m2); fascia.position.y = 0.31; g.add(fascia);
    if (tipo === 'cappellinoRovescio') g.rotation.y = Math.PI;
  } else if (tipo === 'frigio') {                     // berretto frigio: un sacco morbido che sale e ricade in avanti
    // tubo lungo una curva (dalla fronte in su, poi in avanti e giù) con il raggio che si stringe fino alla punta
    const curva = new THREE.CatmullRomCurve3([[0, 0.22, 0], [0, 0.7, -0.06], [0, 1.08, 0.0], [0, 1.26, 0.26], [0, 1.14, 0.56], [0, 0.9, 0.7]].map((v) => new THREE.Vector3(...v)));
    const raggi = [0.75, 0.73, 0.62, 0.42, 0.24, 0.07], SEG = 48, RS = 32;
    const tg = new THREE.TubeGeometry(curva, SEG, 1, RS, false), pos = tg.attributes.position, c0 = new THREE.Vector3(), v = new THREE.Vector3();
    for (let i = 0; i <= SEG; i++) {
      const u = i / SEG, k = u * (raggi.length - 1), j = Math.min(raggi.length - 2, Math.floor(k)), f = k - j;
      const r = raggi[j] + (raggi[j + 1] - raggi[j]) * (f * f * (3 - 2 * f));
      curva.getPointAt(u, c0);
      for (let q = 0; q <= RS; q++) { const idx = i * (RS + 1) + q; v.fromBufferAttribute(pos, idx).sub(c0).multiplyScalar(r).add(c0); pos.setXYZ(idx, v.x, v.y, v.z); }
    }
    tg.computeVertexNormals();
    const sacco = new THREE.Mesh(tg, m); sacco.scale.set(1, 1, 0.98); g.add(sacco);
    const fondo = new THREE.Mesh(new THREE.CircleGeometry(0.06, 12), m); fondo.position.set(0, 0.9, 0.7); g.add(fondo);
    const orlo = new THREE.Mesh(new THREE.TorusGeometry(0.745, 0.055, 8, 40), plastica(THREE, tono(colore, -0.22))); orlo.rotation.x = Math.PI / 2; orlo.position.y = 0.24; g.add(orlo);
    [['#2a4fb0', 0.2], ['#f4f1ea', 0.13], ['#d8262f', 0.06]].forEach(([c, rr], i) => {   // coccarda tricolore sul lato
      const d = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, 0.04, 24), plastica(THREE, c)); d.rotation.z = Math.PI / 2; d.position.set(0.77 + i * 0.015, 0.5, 0.12); g.add(d);
    });
  } else if (tipo === 'tricorno') {                  // tricorno del Seicento-Settecento: tesa rialzata su tre lati, gallone d'oro
    const cal = calotta(THREE, m, 0.1, 0.2, { fronte: 0.02 }); g.add(cal);
    const tesa = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 0.05, 48), m); tesa.position.y = 0.26; g.add(tesa);
    const oro = plastica(THREE, colore2 || '#d9a93a', { metalness: 0.6, roughness: 0.3 });
    for (let i = 0; i < 3; i++) {                    // tre falde rialzate: una dietro e due davanti di lato (punta in avanti)
      const a = i * 2 * Math.PI / 3 + Math.PI, f = new THREE.Group(); f.rotation.y = a; g.add(f);
      const ala = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 0.98, 0.5, 24, 1, true, -0.95, 1.9), m); ala.position.y = 0.5; f.add(ala);
      const gal = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.035, 6, 24, 1.9), oro); gal.rotation.set(Math.PI / 2, 0, Math.PI / 2 - 0.95 - Math.PI / 2); gal.position.y = 0.75; f.add(gal);
    }
  } else if (tipo === 'corona') {                    // corona d'oro: fascia con le gemme, punte coi pallini, velluto rosso dentro
    const oro = plastica(THREE, '#e8b84a', { metalness: 0.85, roughness: 0.22 });
    const vel = new THREE.Mesh(new THREE.SphereGeometry(0.66, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), plastica(THREE, colore || '#a3142a', { roughness: 0.8 })); vel.position.y = 0.42; vel.scale.y = 0.75; g.add(vel);
    const fascia = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.74, 0.32, 40, 1, true), oro); fascia.position.y = 0.42; g.add(fascia);
    for (const y of [0.27, 0.57]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.03, 6, 40), oro); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); }
    const gemme = ['#c8102e', '#1f5fbf', '#1e8a4c'];
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      const p = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.42, 4), oro); p.position.set(0.75 * Math.sin(a), 0.78, 0.75 * Math.cos(a)); p.rotation.y = a; g.add(p);
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), oro); b.position.set(0.75 * Math.sin(a), 1.02, 0.75 * Math.cos(a)); g.add(b);
      const gm = new THREE.Mesh(new THREE.OctahedronGeometry(0.07), plastica(THREE, gemme[i % 3], { roughness: 0.1, metalness: 0.3 })); gm.position.set(0.77 * Math.sin(a), 0.42, 0.77 * Math.cos(a)); g.add(gm);
    }
    const croce = new THREE.Group(); croce.position.y = 1.02; g.add(croce);
    croce.add(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.3, 0.06), oro)); const cb = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.06), oro); cb.position.y = 0.05; croce.add(cb);
  } else if (tipo === 'porkpie') {                  // pork pie dei rude boy giamaicani (2026-12-04): cupola bassa e piatta col
    // cerchio schiacciato in cima, nastro, tesa corta tutta girata in su
    const fz = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.8, 0.62, 44), m); fz.position.y = 0.6; g.add(fz);
    const inc = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.06, 40), plastica(THREE, tono(colore, -0.18))); inc.position.y = 0.9; g.add(inc);
    const bordoSu = new THREE.Mesh(new THREE.TorusGeometry(0.69, 0.07, 8, 44), m); bordoSu.rotation.x = Math.PI / 2; bordoSu.position.y = 0.91; g.add(bordoSu);
    const nastro = new THREE.Mesh(new THREE.CylinderGeometry(0.805, 0.815, 0.16, 44, 1, true), m2); nastro.position.y = 0.38; g.add(nastro);
    const tesa = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.06, 0.05, 48), m); tesa.position.y = 0.3; g.add(tesa);
    const ricciolo = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.06, 8, 48), m); ricciolo.rotation.x = Math.PI / 2; ricciolo.position.y = 0.36; g.add(ricciolo);
  } else if (tipo === 'visiera') {                  // berretto della polizia con la visiera (2026-12-04): cielo largo e piatto,
    // fascia del colore 2, visiera nera lucida, stemma dorato davanti
    const cal = calotta(THREE, m, 0.1, 0.2, { fronte: 0.04 }); g.add(cal);
    const fascia = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 0.3, 44, 1, true), m2); fascia.position.y = 0.4; g.add(fascia);
    const cielo = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.76, 0.34, 44), m); cielo.position.set(0, 0.78, -0.04); cielo.rotation.x = -0.06; g.add(cielo);
    const vis = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.05, 40, 1, false, -1.05, 2.1), plastica(THREE, '#0d0d10', { roughness: 0.18 }));
    vis.position.set(0, 0.28, 0.05); vis.rotation.x = 0.22; g.add(vis);
    const stemma = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 6), plastica(THREE, '#e8b84a', { metalness: 0.8, roughness: 0.25 }));
    stemma.rotation.x = Math.PI / 2; stemma.position.set(0, 0.62, 0.86); g.add(stemma);
  } else if (tipo === 'berretto') {
    const cal = calotta(THREE, m, 0.13, 0.18, { fronte: 0.04 }); cal.scale.y = 1.12; g.add(cal);
    const risvolto = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.3, 40, 1, true), m2); risvolto.position.y = 0.3; g.add(risvolto);
    const rr = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.035, 6, 40), m2); rr.rotation.x = Math.PI / 2; rr.position.y = 0.15; g.add(rr);
    const pon = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 2), m2); pon.position.y = 1.02; g.add(pon);
  }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}
