// PRESET blocchi — la giacca da cerimonia e il mantello da red carpet (2026-12-10). Oggetti della storia: dettagliati,
// non a cubetti (Antonio 2026-11-30).
//   giaccaAbito  la giacca di un completo a due bottoni sul manichino del sarto (busto di lino, asta e treppiede di legno):
//                revers a lancia, taschino col fazzoletto, tasche a patta, maniche, impunture. `bottoni`: 'tutti' (il
//                bottone in basso chiuso: i lembi si stringono e il tessuto fa la X di pieghe) | 'sopra' (giusto: chiuso
//                solo quello alto, sotto la giacca si apre a V e cade pulita). Reel "Stai ancora chiudendo l'ultimo bottone"
//                (regola "sometimes, always, never", Mental Floss). opzioni: colore (default blu '#2c3e6b')
//                fai: sbottona (il bottone basso salta fuori dall'asola, le pieghe spariscono, i lembi si aprono)
//                   | abbottona (il contrario) | gira | brilla (un riflesso passa sul tessuto)
//   mantello     il mantello giallo imperiale lunghissimo, con il bordo di pelliccia e i ricami d'oro, che parte dalle
//                spalle di chi lo porta e si stende a ventaglio dietro, sulle scale (Met Gala 2015, mantello di Guo Pei).
//                `dove` = i piedi di chi lo porta, `ry` = dove guarda (lo strascico va dietro), `R` = lunghezza (default 7).
//                fai: apre (lo strascico si srotola dietro con un'onda) | sventola (onde che corrono verso il bordo)
//                   | brilla (riflesso d'oro sui ricami)
import { plastica, tono, tela } from './geometria.js';
import { easeOut, easeBack } from './pose.js';

const cl = (x) => Math.min(1, Math.max(0, x));
const sin = Math.sin, cos = Math.cos, PI = Math.PI;
const tempo = (x, d = 0) => (x && typeof x.al === 'number' ? x.al : d);
const ombre = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

function superficie(THREE, NU, NV, f) {
  const pos = [], uv = [], idx = [], v3 = new THREE.Vector3();
  for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) { f(i / NU, j / NV, v3); pos.push(v3.x, v3.y, v3.z); uv.push(i / NU, j / NV); }
  const id = (i, j) => i * (NV + 1) + j;
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) idx.push(id(i, j), id(i + 1, j), id(i, j + 1), id(i + 1, j), id(i + 1, j + 1), id(i, j + 1));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}

// ---------------------------------------------------------------- giaccaAbito
// sezione del busto: semiassi (larghezza, profondità) all'altezza v (0 = orlo, 1 = spalle)
const LARGO = (v) => 1.05 + 0.18 * Math.pow(v, 3) - 0.1 * sin(v * PI) * 0.8;
const FONDO = (v) => 0.62 + 0.06 * v;
const ALTO = 3.0;                                     // altezza della giacca

// tessuto: u = giro (0.5 = davanti al centro), v in alto. Disegna revers, bottoni, tasche e, se `tutti`, la X di pieghe.
function texGiacca(THREE, col, tutti) {
  return tela(THREE, 1024, 640, (c, W, H) => {
    const X = (u) => u * W, Y = (v) => (1 - v) * H, sc = tono(col, -0.35), ch = tono(col, 0.18);
    c.fillStyle = col; c.fillRect(0, 0, W, H);
    let s = tutti ? 5 : 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 9000; i++) { c.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.05)'; c.fillRect(r() * W, r() * H, 2, 1); }
    // apertura davanti: camicia bianca e cravatta tra i revers, sotto il bottone basso la V (solo se aperta)
    const cx = X(0.5), vA = 0.5, vB = 0.27;
    c.fillStyle = '#f6f4ee'; c.beginPath(); c.moveTo(X(0.42), Y(1)); c.lineTo(X(0.58), Y(1)); c.lineTo(cx, Y(vA + 0.02)); c.closePath(); c.fill();
    c.fillStyle = '#7a1f2b'; c.beginPath(); c.moveTo(cx - 10, Y(0.95)); c.lineTo(cx + 10, Y(0.95)); c.lineTo(cx + 16, Y(vA + 0.08)); c.lineTo(cx, Y(vA + 0.03)); c.lineTo(cx - 16, Y(vA + 0.08)); c.closePath(); c.fill();
    if (!tutti) {
      c.fillStyle = '#e9e4d8'; c.beginPath(); c.moveTo(cx, Y(vA - 0.03)); c.lineTo(X(0.4), Y(0)); c.lineTo(X(0.6), Y(0)); c.closePath(); c.fill();   // la V aperta: si vede il manichino
      c.fillStyle = '#c9c2b2'; c.fillRect(X(0.44), Y(0.06), X(0.12), Y(0) - Y(0.06));   // la cintura dei pantaloni
    } else {
      c.strokeStyle = sc; c.lineWidth = 4; c.beginPath(); c.moveTo(cx, Y(vA)); c.lineTo(cx - 6, Y(0)); c.stroke();             // lembi sovrapposti, chiusi fino in fondo
    }
    // revers a lancia con la cucitura e il colletto
    for (const sg of [-1, 1]) {
      c.fillStyle = tono(col, -0.12); c.beginPath();
      c.moveTo(cx + sg * W * 0.08, Y(1)); c.lineTo(cx + sg * W * 0.14, Y(0.86)); c.lineTo(cx + sg * W * 0.1, Y(0.82)); c.lineTo(cx + sg * W * 0.13, Y(0.8));
      c.lineTo(cx + sg * 6, Y(vA + 0.01)); c.lineTo(cx + sg * W * 0.035, Y(1)); c.closePath(); c.fill();
      c.strokeStyle = sc; c.lineWidth = 3; c.stroke();
      c.strokeStyle = ch; c.lineWidth = 2; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(cx + sg * W * 0.12, Y(0.84)); c.lineTo(cx + sg * 16, Y(vA + 0.04)); c.stroke(); c.setLineDash([]);
    }
    // taschino col fazzoletto bianco (a sinistra di chi indossa) e tasche a patta
    c.fillStyle = tono(col, -0.08); c.fillRect(X(0.6), Y(0.78), X(0.07), 14); c.fillStyle = '#ffffff';
    c.beginPath(); c.moveTo(X(0.605), Y(0.78)); c.lineTo(X(0.62), Y(0.82)); c.lineTo(X(0.635), Y(0.785)); c.lineTo(X(0.65), Y(0.815)); c.lineTo(X(0.665), Y(0.78)); c.closePath(); c.fill();
    for (const u of [0.31, 0.6]) { c.fillStyle = tono(col, -0.06); c.fillRect(X(u), Y(0.25), X(0.09), 34); c.strokeStyle = sc; c.lineWidth = 3; c.strokeRect(X(u), Y(0.25), X(0.09), 34); }
    // cuciture laterali e dietro
    c.strokeStyle = sc; c.lineWidth = 3; for (const u of [0.2, 0.8, 0.0, 1.0]) { c.beginPath(); c.moveTo(X(u), 0); c.lineTo(X(u), H); c.stroke(); }
    // asola del bottone basso (vuota quando è aperto)
    if (!tutti) { c.strokeStyle = sc; c.lineWidth = 5; c.beginPath(); c.moveTo(cx + 18, Y(vB)); c.lineTo(cx + 42, Y(vB)); c.stroke(); }
    // la X di pieghe: dal bottone basso verso i fianchi e in su verso le spalle, luce sopra e ombra sotto
    if (tutti) {
      c.lineCap = 'round';
      const pieghe = [[0.5, vB, 0.3, 0.03, 9], [0.5, vB, 0.7, 0.03, 9], [0.5, vB, 0.27, 0.5, 7], [0.5, vB, 0.73, 0.5, 7], [0.5, vB, 0.36, 0.0, 6], [0.5, vB, 0.64, 0.0, 6],
        [0.5, vA, 0.33, 0.68, 5], [0.5, vA, 0.67, 0.68, 5], [0.5, vB, 0.22, 0.22, 5], [0.5, vB, 0.78, 0.22, 5]];
      for (const [u0, v0, u1, v1, lw] of pieghe) for (const [cc, k, dy] of [['rgba(255,255,255,0.3)', 1.4, -7], [tono(col, -0.68), 2.1, 0]]) {
        c.strokeStyle = cc; c.lineWidth = lw * k; c.beginPath(); c.moveTo(X(u0), Y(v0) + dy);
        c.quadraticCurveTo(X((u0 + u1) / 2), (Y(v0) + Y(v1)) / 2 + 14 + dy, X(u1), Y(v1) + dy); c.stroke();
      }
    }
  });
}

function giaccaAbito(THREE, d) {
  const g = new THREE.Group(), perno = new THREE.Group(); g.add(perno);
  const col = d.colore || '#2c3e6b';
  const legno = plastica(THREE, '#8a5a32', { roughness: 0.5 }), lino = plastica(THREE, '#e9e4d8', { roughness: 0.9 });
  // manichino: asta, treppiede, pomolo sul collo
  perno.add(ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.6, 12), legno))).position.y = 1.3;
  for (let i = 0; i < 3; i++) { const p = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.5, 8), legno)); p.position.set(cos(i * 2.09) * 0.6, 0.3, sin(i * 2.09) * 0.6); p.rotation.set(sin(i * 2.09) * 0.9, 0, -cos(i * 2.09) * 0.9); perno.add(p); }
  const busto = new THREE.Group(); busto.position.y = 2.4; perno.add(busto);
  const collo = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.6, 20), lino)); collo.position.y = ALTO + 0.25; busto.add(collo);
  const pom = ombre(new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), legno)); pom.position.y = ALTO + 0.62; busto.add(pom);
  // il guscio della giacca: due tessuti (chiusa tutta / giusta), le spalle arrotondate
  const tex = { tutti: texGiacca(THREE, col, true), sopra: texGiacca(THREE, col, false) };
  const mat = new THREE.MeshPhysicalMaterial({ map: tex[d.bottoni === 'sopra' ? 'sopra' : 'tutti'], roughness: 0.75, sheen: 0.4, sheenColor: new THREE.Color(tono(col, 0.35)), side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0 });
  const forma = (stretta) => superficie(THREE, 64, 24, (u, v, out) => {
    const a = (u - 0.5) * 2 * PI;                                       // 0 = davanti
    let L = LARGO(v), F = FONDO(v);
    if (v > 0.9) { const k = (v - 0.9) / 0.1; L *= 1 - 0.55 * k * k; F *= 1 - 0.4 * k * k; }   // spalle che si chiudono sul collo
    if (stretta) { const k = cl((0.4 - v) / 0.4); L *= 1 - 0.1 * k * Math.abs(cos(a)); }     // chiusa: i fianchi tirati verso il bottone
    else { const k = cl((0.3 - v) / 0.3); L *= 1 + 0.05 * k; }
    out.set(sin(a) * L, v * ALTO, cos(a) * F);
    if (!stretta && Math.abs(a) < 0.35 && v < 0.27) out.z += 0.06 * (1 - Math.abs(a) / 0.35);   // lembi che si aprono un filo in avanti
  });
  const geo = { tutti: forma(true), sopra: forma(false) };
  const guscio = ombre(new THREE.Mesh(geo[d.bottoni === 'sopra' ? 'sopra' : 'tutti'], mat)); busto.add(guscio);
  // maniche: tubi che scendono dalle spalle, un filo in avanti, coi tre bottoncini al polso
  for (const sg of [-1, 1]) {
    const m = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 2.5, 18), mat)); m.position.set(sg * 1.2, ALTO - 1.3, 0.05); m.rotation.z = sg * 0.06; busto.add(m);
    const sp = ombre(new THREE.Mesh(new THREE.SphereGeometry(0.38, 18, 12), mat)); sp.scale.set(1, 0.7, 1); sp.position.set(sg * 1.15, ALTO - 0.1, 0); busto.add(sp);
    for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 12), plastica(THREE, '#1c1c1e', { roughness: 0.3 })); b.rotation.z = PI / 2; b.position.set(sg * 1.5, ALTO - 2.35 + i * 0.13, 0.1); busto.add(b); }
  }
  // i due bottoni veri, in rilievo, coi quattro forellini
  const matB = new THREE.MeshPhysicalMaterial({ color: '#1c1c1e', roughness: 0.25, clearcoat: 0.8 });
  const bottone = (v) => { const b = new THREE.Group(); b.add(ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 20), matB)));
    for (const [x, z] of [[-0.03, -0.03], [0.03, -0.03], [-0.03, 0.03], [0.03, 0.03]]) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.06, 6), plastica(THREE, '#5a5a5e')); f.position.set(x, 0.005, z); b.add(f); }
    b.rotation.x = PI / 2; b.position.set(0, v * ALTO, FONDO(v) + 0.04); busto.add(b); return b; };
  bottone(0.5); const bBasso = bottone(0.27);
  // riflesso che passa (brilla)
  const lucc = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 3.6), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  lucc.rotation.z = 0.5; lucc.userData.fuoriInquadratura = true; lucc.userData.attraversabile = true; busto.add(lucc);

  let stato = null;
  return {
    gruppo: g, punto: new THREE.Vector3(0, 2.4 + 0.27 * ALTO, 0.6),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.rotation.y = d.ry ?? 0; g.scale.setScalar(d.scala || 1);
      let ora = d.bottoni === 'sopra' ? 'sopra' : 'tutti', k = 1, giro = 0, br = -1;
      for (const a of d.azioni || []) {
        const q = lt - tempo(a); if (q < 0) continue;
        if (a.fai === 'sbottona') { ora = 'sopra'; k = q; }
        if (a.fai === 'abbottona') { ora = 'tutti'; k = q; }
        if (a.fai === 'gira') giro = easeOut(cl(q / 1.2)) * 2 * PI;
        if (a.fai === 'brilla') br = q;
      }
      if (ora !== stato) { stato = ora; mat.map = tex[ora]; mat.needsUpdate = true; guscio.geometry = geo[ora]; }
      const pop = k < 0.6 ? sin(cl(k / 0.6) * PI) : 0;                         // il bottone salta e il tessuto rimbalza
      bBasso.position.z = FONDO(0.27) + 0.04 + (ora === 'sopra' ? 0.05 : 0) + pop * 0.25;
      bBasso.position.x = ora === 'sopra' ? -0.12 : 0;
      busto.scale.set(1 + pop * 0.04, 1 - pop * 0.03, 1 + pop * 0.04);
      perno.rotation.y = giro + 0.04 * sin(t * 0.8);
      if (br >= 0 && br < 1.1) { const u = br / 1.1; lucc.position.set(-1.6 + 3.2 * u, ALTO * 0.55, 0.9); lucc.material.opacity = 0.14 * sin(u * PI); } else lucc.material.opacity = 0;
    },
  };
}

// ---------------------------------------------------------------- mantello
function texMantello(THREE) {
  return tela(THREE, 1024, 1024, (c, W, H) => {
    const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#f7c51e'); gr.addColorStop(1, '#f2b10c'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    let s = 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 16000; i++) { c.fillStyle = r() < 0.5 ? 'rgba(150,90,0,0.08)' : 'rgba(255,255,220,0.08)'; c.fillRect(r() * W, r() * H, 2, 1); }   // trama del raso
    // ricami d'oro: girali e medaglioni a fiore, più fitti verso il bordo (v alta = bordo)
    const fiore = (x, y, R) => {
      c.save(); c.translate(x, y);
      for (let i = 0; i < 8; i++) { c.rotate(PI / 4); c.fillStyle = i % 2 ? '#c98a10' : '#e3a51a'; c.beginPath(); c.ellipse(0, R * 0.5, R * 0.22, R * 0.5, 0, 0, 2 * PI); c.fill(); }
      c.fillStyle = '#b8780c'; c.beginPath(); c.arc(0, 0, R * 0.25, 0, 2 * PI); c.fill();
      c.strokeStyle = '#a86a08'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, R * 1.05, 0, 2 * PI); c.stroke(); c.restore();
    };
    c.strokeStyle = '#c98a10'; c.lineWidth = 5; c.lineCap = 'round';
    for (let y = 120; y < H; y += 110) {                                      // tralci ondulati
      c.beginPath(); for (let x = 0; x <= W; x += 16) c.lineTo(x, y + sin(x / 60 + y) * 22); c.stroke();
    }
    for (let i = 0; i < 70; i++) { const y = H * Math.sqrt(r()), x = r() * W; fiore(x, y, 18 + (y / H) * 34); }
    // fascia ricamata vicino al bordo
    c.fillStyle = '#d89a14'; c.fillRect(0, H - 90, W, 50);
    for (let x = 20; x < W; x += 60) fiore(x, H - 65, 20);
  });
}

function mantello(THREE, d) {
  const g = new THREE.Group(), R = d.R ?? 7;
  const tex = texMantello(THREE); tex.anisotropy = 8;
  const mat = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.42, sheen: 0.6, sheenColor: new THREE.Color('#fff2a0'), clearcoat: 0.15, side: THREE.DoubleSide, emissive: '#ffd34a', emissiveIntensity: 0 });
  const NU = 72, NV = 40;
  const geo = superficie(THREE, NU, NV, (u, v, out) => out.set(0, 0, 0));
  const telo = ombre(new THREE.Mesh(geo, mat)); telo.userData.attraversabile = true; g.add(telo);   // ci si cammina sopra
  const pelo = new THREE.MeshStandardMaterial({ color: '#fff4dc', roughness: 1 });
  const bordo = ombre(new THREE.Mesh(new THREE.BufferGeometry(), pelo)); bordo.userData.attraversabile = true; g.add(bordo);
  const pos = geo.attributes.position;
  // forma: u = attraverso (-1..1 dietro le spalle), v = dal collo (0) al bordo (1). `apri` 0..1 quanto è steso.
  const punto = (u, v, apri, t, onda, out) => {
    const a = (u - 0.5) * PI * (0.5 + 0.38 * apri);                       // ventaglio dietro
    const hS = 4.15, rS = 0.95;                                            // le spalle di chi lo porta
    const vg = Math.min(v / 0.35, 1);                                     // tratto che scende lungo la schiena
    let x = sin(a) * (rS + 0.6 * vg), z = -cos(a) * (rS * 0.55 + 0.5 * vg), y = hS * (1 - vg) + 0.05;
    if (v > 0.35) {                                                        // a terra: si allarga a ventaglio fino a R
      const k = (v - 0.35) / 0.65, L = (0.6 + (R - 0.6) * apri) * k;
      x += sin(a) * L * 0.8; z -= cos(a) * L * 1.35; y = 0.04 + 0.05 * k;
      y += onda * 0.35 * sin(k * 9 - t * 6 + u * 4) * k;
      y += (0.18 + 0.32 * Math.abs(sin(u * 9 + k * 2))) * Math.min(1, k * 3);   // pieghe morbide del raso a terra, alte abbastanza da leggersi di lato                         // pieghe morbide del raso a terra
    }
    out.set(x, y, z);
  };
  const v3 = new THREE.Vector3();
  const aggiornaForma = (apri, t, onda) => {
    for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) { punto(i / NU, j / NV, apri, t, onda, v3); pos.setXYZ(i * (NV + 1) + j, v3.x, v3.y, v3.z); }
    pos.needsUpdate = true; geo.computeVertexNormals();
    const pts = []; for (let i = 0; i <= NU; i++) { punto(i / NU, 1, apri, t, onda, v3); pts.push(v3.clone().setY(v3.y + 0.12)); }
    bordo.geometry.dispose(); bordo.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.2, 10, false);
  };
  // colletto di pelliccia sulle spalle
  const coll = ombre(new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.22, 10, 32, PI * 1.3), pelo)); coll.userData.attraversabile = true; coll.rotation.set(PI / 2, 0, PI * 0.35 + PI); coll.position.y = 4.15; coll.scale.set(1, 0.6, 1); g.add(coll);
  let ultimo = -1;
  return {
    gruppo: g, punto: new THREE.Vector3(0, 0.5, -R * 0.5),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0]; g.position.set(x, y, z); g.rotation.y = d.ry ?? 0; g.scale.setScalar(d.scala || 1);
      let apri = d.chiuso ? 0.15 : 1, onda = 0.15, br = -1;
      for (const a of d.azioni || []) {
        const q = lt - tempo(a); if (q < 0) continue;
        if (a.fai === 'apre') { apri = 0.15 + 0.85 * easeOut(cl(q / (a.durata ?? 1.6))); onda = Math.max(onda, 1 - cl(q / 2.4)); }
        if (a.fai === 'sventola') onda = Math.max(onda, 0.8);
        if (a.fai === 'brilla') br = q;
      }
      const chiave = Math.round(apri * 200) + ':' + Math.round(t * 30);
      if (chiave !== ultimo) { ultimo = chiave; aggiornaForma(apri, t, onda); }
      mat.emissiveIntensity = 0.1 + (br >= 0 && br < 1.2 ? 0.35 * sin(br / 1.2 * PI) : 0);   // un filo di luce propria: di notte il giallo resta acceso
    },
  };
}

export const COSTRUISCI_GALA = { giaccaAbito, mantello };
