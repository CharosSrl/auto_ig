// PRESET blocchi — oggetti della serie a puntate "La cena dai genitori di lei" (2026-12-15, Antonio: "serie a puntate…
// scene curatissime… rimuoviamo tutte le cose a schermo, le scritte che escono"). Le scritte stanno DENTRO il mondo:
// il messaggio di lei si legge sullo schermo del telefono, non sopra il video.
//   telefono  smartphone sul suo supporto da scrivania (come nello short di @paralisisaldormir), con una chat identica
//             a WhatsApp sullo schermo: barra verde col nome e "online", sfondo beige coi disegnini, fumetti bianchi (lei)
//             e verdi (tu) con la codina, ora e spunte blu, barra "Messaggio" in basso. Mai logo né nome dell'app.
//             opzioni: nome (chi scrive, default 'Giulia'), ora ('19:42'), messaggi: [{da: 'lei'|'tu', testo}],
//             gia (quanti messaggi ci sono già, default 0), supporto (default true; false = appoggiato, `ry`/`rx` liberi)
//             fai: arriva (il messaggio dopo entra col pop, il telefono vibra; suono ding) | scrive ("sta scrivendo…"
//                  nella barra) | vibra | brilla (lo schermo si accende di più)
import { boxTondo, plastica, tono, rnd } from './geometria.js';
import { Scritta, FONT } from './scritte.js';
import { easeBack } from './pose.js';

const cl = (x) => Math.min(1, Math.max(0, x));
const tempo = (x, d = 0) => (x && typeof x.al === 'number' ? x.al : d);

// ---------------------------------------------------------------- lo schermo: la chat disegnata su una tela
function sfondoChat(c, W, H) {
  c.fillStyle = '#efe6dc'; c.fillRect(0, 0, W, H);
  const r = rnd(11); c.strokeStyle = 'rgba(150,130,110,0.16)'; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < 70; i++) {                         // i disegnini dello sfondo: cuori, stelline, onde, cerchi
    const x = r() * W, y = r() * H, s = 10 + r() * 12, k = Math.floor(r() * 4);
    c.beginPath();
    if (k === 0) { c.arc(x, y, s * 0.6, 0, 7); }
    else if (k === 1) { c.moveTo(x - s, y); c.quadraticCurveTo(x - s / 2, y - s, x, y); c.quadraticCurveTo(x + s / 2, y + s, x + s, y); }
    else if (k === 2) { for (let j = 0; j < 5; j++) { const a = j * 1.2566 - 1.57; c.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); c.lineTo(x + Math.cos(a + 0.628) * s * 0.45, y + Math.sin(a + 0.628) * s * 0.45); } c.closePath(); }
    else { c.moveTo(x, y + s * 0.6); c.bezierCurveTo(x - s * 1.2, y - s * 0.3, x - s * 0.4, y - s, x, y - s * 0.35); c.bezierCurveTo(x + s * 0.4, y - s, x + s * 1.2, y - s * 0.3, x, y + s * 0.6); }
    c.stroke();
  }
}

function disegnaChat(c, W, H, d, n, pop, scrive, luce) {
  sfondoChat(c, W, H);
  const S = (nome) => new Scritta(c, `telefono ${nome}`, { famiglia: FONT.sans, peso: 600 });
  // barra di stato e intestazione verde
  c.fillStyle = '#075e54'; c.fillRect(0, 0, W, H * 0.13);
  S('ora').scrivi(d.ora || '19:42', { x: W * 0.06, y: H * 0.005, w: W * 0.3, h: H * 0.03 }, { allinea: 'left', colore: '#ffffff', max: H * 0.026 });
  c.fillStyle = '#ffffff'; c.fillRect(W * 0.82, H * 0.012, W * 0.1, H * 0.016);          // batteria
  c.fillStyle = '#d6e9e6'; c.beginPath(); c.arc(W * 0.2, H * 0.085, H * 0.03, 0, 7); c.fill();   // foto profilo (sagoma)
  c.fillStyle = '#9fb7b3'; c.beginPath(); c.arc(W * 0.2, H * 0.078, H * 0.012, 0, 7); c.fill();
  c.beginPath(); c.ellipse(W * 0.2, H * 0.105, H * 0.02, H * 0.01, 0, Math.PI, 0); c.fill();
  c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.beginPath(); c.moveTo(W * 0.09, H * 0.07); c.lineTo(W * 0.06, H * 0.085); c.lineTo(W * 0.09, H * 0.1); c.stroke();  // freccia indietro
  S('nome').scrivi(d.nome || 'Giulia', { x: W * 0.3, y: H * 0.055, w: W * 0.5, h: H * 0.04 }, { allinea: 'left', colore: '#ffffff', max: H * 0.034, peso: 700 });
  S('stato').scrivi(scrive ? 'sta scrivendo…' : 'online', { x: W * 0.3, y: H * 0.093, w: W * 0.5, h: H * 0.025 }, { allinea: 'left', colore: '#cfe9e4', max: H * 0.022, peso: 500 });
  // i fumetti, dal basso verso l'alto come in una chat vera
  const msgs = (d.messaggi || []).slice(0, n), fondo = H * 0.88, larg = W * 0.84;
  let y = fondo;
  for (let i = msgs.length - 1; i >= 0; i--) {
    const m = msgs[i], tu = m.da === 'tu';
    const s = S(`messaggio ${i + 1}`); s.font(H * 0.05, 500);
    const parole = String(m.testo).split(/\s+/);
    const righe = s.aCapo(parole, larg - W * 0.1).slice(0, 4);
    const fs = H * 0.05, h = fs * (1.25 * righe.length) + fs * 1.3;
    const w = Math.min(larg, Math.max(...righe.map((x) => c.measureText(x).width)) + W * 0.2);
    y -= h + H * 0.022;
    const k = i === msgs.length - 1 ? pop : 1, x = tu ? W * 0.95 - w : W * 0.05;
    c.save(); c.translate(tu ? x + w : x, y + h); c.scale(k, k); c.translate(-(tu ? x + w : x), -(y + h));
    c.fillStyle = 'rgba(0,0,0,0.12)'; c.beginPath(); c.roundRect(x, y + 3, w, h, 16); c.fill();
    c.fillStyle = tu ? '#d9fdd3' : '#ffffff'; c.beginPath(); c.roundRect(x, y, w, h, 16); c.fill();
    c.beginPath();                                       // la codina in alto, dal lato di chi scrive
    if (tu) { c.moveTo(x + w - 10, y); c.lineTo(x + w + 16, y); c.lineTo(x + w - 2, y + 22); }
    else { c.moveTo(x + 10, y); c.lineTo(x - 16, y); c.lineTo(x + 2, y + 22); }
    c.fill();
    s.scrivi(righe.join(' '), { x: x + W * 0.04, y: y + fs * 0.35, w: w - W * 0.08, h: fs * 1.25 * righe.length }, { allinea: 'left', verticale: 'top', colore: '#111b21', max: fs, min: fs * 0.7, righe: 4, peso: 500, interlinea: 1.25 });
    S('ora fumetto').scrivi(d.ora || '19:42', { x: x + w - W * 0.24, y: y + h - fs * 0.95, w: W * 0.13, h: fs * 0.7 }, { allinea: 'right', colore: '#667781', max: fs * 0.62, peso: 500 });
    if (tu) { c.strokeStyle = '#53bdeb'; c.lineWidth = 3; for (const dx of [0, 9]) { c.beginPath(); c.moveTo(x + w - W * 0.09 + dx, y + h - fs * 0.6); c.lineTo(x + w - W * 0.08 + dx, y + h - fs * 0.45); c.lineTo(x + w - W * 0.06 + dx, y + h - fs * 0.8); c.stroke(); } }
    c.restore();
  }
  // barra "Messaggio" in basso
  c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(W * 0.04, H * 0.905, W * 0.72, H * 0.06, H * 0.03); c.fill();
  S('barra').scrivi('Messaggio', { x: W * 0.1, y: H * 0.915, w: W * 0.4, h: H * 0.04 }, { allinea: 'left', colore: '#8696a0', max: H * 0.028, peso: 500 });
  c.fillStyle = '#00a884'; c.beginPath(); c.arc(W * 0.87, H * 0.935, H * 0.032, 0, 7); c.fill();
  c.fillStyle = '#ffffff'; c.fillRect(W * 0.862, H * 0.918, W * 0.016, H * 0.024); c.beginPath(); c.arc(W * 0.87, H * 0.918, W * 0.012, 0, 7); c.fill();   // microfono
  if (luce > 0) { c.fillStyle = `rgba(255,255,255,${0.18 * luce})`; c.fillRect(0, 0, W, H); }
}

// ---------------------------------------------------------------- telefono
export function telefono(THREE, d) {
  const g = new THREE.Group(), corpo = new THREE.Group(); g.add(corpo);
  const W0 = 1.5, H0 = 3.1, SP = 0.16;                     // proporzioni di uno smartphone vero (circa 9:19)
  const scocca = new THREE.Mesh(boxTondo(THREE, W0, H0, SP, 0.2, 4), plastica(THREE, d.colore || '#1c1d22', { metalness: 0.5, roughness: 0.3 }));
  scocca.castShadow = true; corpo.add(scocca);
  const vetro = new THREE.Mesh(boxTondo(THREE, W0 - 0.06, H0 - 0.06, 0.02, 0.18, 4), new THREE.MeshStandardMaterial({ color: '#05060a', roughness: 0.08, metalness: 0.2 }));
  vetro.position.z = SP / 2 + 0.002; corpo.add(vetro);
  const PX = 720, PY = Math.round(PX * (H0 - 0.2) / (W0 - 0.14));
  const cv = document.createElement('canvas'); cv.width = PX; cv.height = PY;
  const ctx = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  const schermo = new THREE.Mesh(new THREE.PlaneGeometry(W0 - 0.14, H0 - 0.2), mat);
  schermo.position.z = SP / 2 + 0.016; corpo.add(schermo);
  const isola = new THREE.Mesh(boxTondo(THREE, 0.38, 0.1, 0.01, 0.05, 3), plastica(THREE, '#000000'));   // la "isola" della fotocamera
  isola.position.set(0, H0 / 2 - 0.2, SP / 2 + 0.02); corpo.add(isola);
  for (const [y, h] of [[0.75, 0.32], [0.3, 0.45]]) {                       // tasti laterali
    const t = new THREE.Mesh(boxTondo(THREE, 0.04, h, 0.08, 0.02, 2), plastica(THREE, '#2a2b31', { metalness: 0.6 })); t.position.set(W0 / 2 + 0.02, y, 0); corpo.add(t);
  }
  const luce = new THREE.PointLight('#cfe9ff', 0, 3.5); luce.position.set(0, 0, 0.8); corpo.add(luce);   // lo schermo illumina chi lo guarda
  let alto = 0;
  if (d.supporto !== false) {                              // il supporto da scrivania: base tonda, asta, culla
    const met = plastica(THREE, '#3a3b42', { metalness: 0.7, roughness: 0.35 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.78, 0.12, 32), met); base.position.y = 0.06; base.castShadow = true; base.receiveShadow = true; g.add(base);
    const asta = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.1, 12), met); asta.position.set(0, 0.6, -0.1); asta.rotation.x = -0.12; asta.castShadow = true; g.add(asta);
    const culla = new THREE.Mesh(boxTondo(THREE, W0 * 0.7, 0.14, 0.3, 0.05, 2), met); culla.position.set(0, 1.18, 0.02); g.add(culla);
    alto = 1.22 + H0 / 2; corpo.position.y = alto; corpo.rotation.x = -0.12;
  } else { alto = H0 / 2; corpo.position.y = alto; }
  let chiave = '';
  return {
    gruppo: g,
    punto: new THREE.Vector3(0, alto, 0),
    aggiorna(lt) {
      const [x, y, z] = d.dove || [0, 0, 0];
      g.position.set(x, y ?? 0, z); g.rotation.y = d.ry ?? 0; g.scale.setScalar(d.scala ?? 1);
      if (d.supporto === false) corpo.rotation.x = d.rx ?? 0;
      let n = d.gia ?? 0, pop = 1, scrive = false, vib = 0, br = 0;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a); if (k < 0) continue;
        if (a.fai === 'arriva') { n += 1; pop = easeBack(cl(k / 0.35)); vib = Math.max(vib, 1 - cl(k / 0.5)); }
        else if (a.fai === 'scrive') scrive = k < (a.durata ?? 1.2);
        else if (a.fai === 'vibra') vib = Math.max(vib, 1 - cl(k / 0.6));
        else if (a.fai === 'brilla') br = Math.max(br, Math.sin(cl(k / 1.2) * Math.PI));
      }
      n = Math.min(n, (d.messaggi || []).length);
      corpo.position.x = vib ? Math.sin(lt * 90) * 0.05 * vib : 0;
      luce.intensity = 1.2 + 2.5 * br;
      const nuova = `${n}|${Math.round(pop * 20)}|${scrive}|${Math.round(br * 10)}`;
      if (nuova !== chiave) { chiave = nuova; disegnaChat(ctx, PX, PY, d, n, pop, scrive, br); tex.needsUpdate = true; }
    },
  };
}

export const COSTRUISCI_SERIE = { telefono };
