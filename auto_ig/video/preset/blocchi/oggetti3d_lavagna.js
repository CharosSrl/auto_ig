// PRESET blocchi — superfici su cui la scritta SI SCRIVE mentre la voce la dice (2026-12-08, short di Einstein:
// Antonio "scritte sulla lavagna… ogni scena quanto debba essere curata"; regola 18-scene-curate).
//   {tipo:'lavagna', stile:'lavagna'|'bianca'|'postit'|'foglio'|'invito', righe:['9 × 1 = 9', …], gia: 0, w, h, piedi: true,
//    colore (inchiostro), azioni:[{parola, fai:'scrivi', riga, durata} | {parola, fai:'cerchia', riga, colore}]}
//   - lavagna: verde col gesso e la cornice di legno; bianca: lavagnetta col pennarello; postit: foglietto giallo;
//     foglio: pagina di quaderno a righe. `piedi` (lavagna e bianca) la mette su un cavalletto, se no sta appesa.
//   - scrivi: la riga compare lettera per lettera, come una mano che scrive (durata di base ~0,07 s a lettera).
//     `gia` = quante righe sono già scritte all'inizio della frase.
//   - cerchia: un tratto che gira attorno alla riga e poi si illumina (bloom): il dettaglio su cui sta la storia,
//     come il "91" cerchiato nello short di Einstein.
// Il testo sta sempre dentro: le righe si dividono l'altezza, il corpo scende finché la riga più lunga ci sta.
import { plastica, tono, tela, rnd } from './geometria.js';

const cl = (x) => Math.min(1, Math.max(0, x));
const tempo = (x, d = 0) => (x && typeof x.al === 'number' ? x.al : d);
const MANO = '"Chilanka", "Comic Sans MS", "Lato", system-ui, sans-serif';

const STILI = {
  lavagna: { fondo: '#2f5a45', inchiostro: '#f3f1e4', cornice: '#8a5a3a', gesso: true, w: 6, h: 3.6, cerchio: '#ffe27a' },
  bianca:  { fondo: '#f7f8f6', inchiostro: '#1f3f9a', cornice: '#b9bec4', gesso: false, w: 5, h: 3.2, cerchio: '#e5322d' },
  postit:  { fondo: '#ffe26b', inchiostro: '#26212a', cornice: null, gesso: false, w: 1.5, h: 1.5, cerchio: '#e5322d' },
  invito:  { fondo: '#fbf5e6', inchiostro: '#7a5a1e', cornice: '#c9a54a', gesso: false, w: 2.4, h: 1.7, cerchio: '#e5322d', biglietto: true },   // partecipazione di nozze (serie, parte 2)
  foglio:  { fondo: '#fbfaf5', inchiostro: '#253a8c', cornice: null, gesso: false, w: 2.1, h: 2.8, cerchio: '#e5322d', righe: true },
};

// Il disegno della superficie: fondo (polvere di gesso, righe del quaderno), poi le righe fino a `n` lettere ciascuna.
function disegna(c, W, H, st, righe, visibili, ink) {
  c.fillStyle = st.fondo; c.fillRect(0, 0, W, H);
  const r = rnd(7);
  if (st.gesso) {                                        // aloni di gesso cancellato
    for (let i = 0; i < 26; i++) {
      c.fillStyle = `rgba(255,255,255,${0.025 + r() * 0.03})`;
      c.beginPath(); c.ellipse(r() * W, r() * H, 60 + r() * 160, 14 + r() * 30, r() * 0.6 - 0.3, 0, Math.PI * 2); c.fill();
    }
  } else if (st.righe) {                                 // quaderno: righe azzurre e margine rosso
    c.strokeStyle = 'rgba(80,130,200,0.35)'; c.lineWidth = 3;
    for (let y = H * 0.12; y < H; y += H / 14) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    c.strokeStyle = 'rgba(220,60,60,0.45)'; c.beginPath(); c.moveTo(W * 0.1, 0); c.lineTo(W * 0.1, H); c.stroke();
  } else if (st.fondo === '#ffe26b') {                   // post-it: ombra della piega in basso
    const g = c.createLinearGradient(0, H * 0.75, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(120,90,0,0.18)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  const n = Math.max(1, righe.length), mx = W * (st.righe ? 0.16 : 0.08), passo = (H * 0.84) / n;
  let fs = Math.min(passo * 0.72, H * 0.32);
  c.font = `700 ${fs}px ${MANO}`;
  const piu = Math.max(...righe.map((s) => c.measureText(s).width), 1);
  if (piu > W - 2 * mx) fs *= (W - 2 * mx) / piu;
  c.font = `700 ${fs}px ${MANO}`; c.textBaseline = 'middle';
  c.textAlign = righe.length === 1 ? 'center' : 'left';
  const pos = [];
  righe.forEach((s, i) => {
    const y = H * 0.08 + passo * (i + 0.5), x = righe.length === 1 ? W / 2 : mx, k = visibili[i] ?? 0;
    const w = c.measureText(s).width;
    pos.push({ x: righe.length === 1 ? W / 2 - w / 2 : x, y, w, h: fs });
    if (k <= 0) return;
    const pezzo = s.slice(0, k);
    c.fillStyle = ink; c.fillText(pezzo, x, y);
    if (st.gesso) {                                      // il gesso non copre pieno: puntini del fondo dentro le lettere
      c.save(); c.globalCompositeOperation = 'source-atop';
      const w2 = righe.length === 1 ? w : c.measureText(pezzo).width, x0 = righe.length === 1 ? W / 2 - w / 2 : x;
      for (let j = 0; j < w2 * 0.9; j++) { c.fillStyle = 'rgba(47,90,69,0.35)'; c.fillRect(x0 + r() * w2, y - fs / 2 + r() * fs, 2 + r() * 3, 1.5); }
      c.restore();
    }
  });
  return pos;
}

export function lavagna(THREE, d) {
  const st = { ...STILI[d.stile || 'lavagna'] || STILI.lavagna };
  const W0 = d.w ?? st.w, H0 = d.h ?? st.h, righe = (d.righe || ['']).map(String), ink = d.colore || st.inchiostro;
  const PX = 1024, PY = Math.round(PX * H0 / W0);
  const g = new THREE.Group();
  const cv = document.createElement('canvas'); cv.width = PX; cv.height = PY;
  const ctx = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const sup = new THREE.Mesh(new THREE.PlaneGeometry(W0, H0), new THREE.MeshStandardMaterial({ map: tex, roughness: st.gesso ? 0.95 : 0.5 }));
  sup.receiveShadow = true; g.add(sup);
  // supporto: cornice di legno o alluminio, oppure il foglietto con un po' di spessore
  const sp = st.cornice ? 0.14 : 0.03;
  const retro = new THREE.Mesh(new THREE.BoxGeometry(W0 + (st.cornice ? 0.3 : 0), H0 + (st.cornice ? 0.3 : 0), sp),
    plastica(THREE, st.cornice || tono(st.fondo, -0.08)));
  retro.castShadow = true; g.add(retro); sup.position.z = sp / 2 + 0.012;
  if (st.cornice && !st.biglietto) {
    const vas = new THREE.Mesh(new THREE.BoxGeometry(W0 * 0.9, 0.12, 0.3), plastica(THREE, st.cornice));   // vaschetta dei gessetti
    vas.position.set(0, -H0 / 2 - 0.12, 0.18); g.add(vas);
    const ge = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.4, 10), plastica(THREE, st.gesso ? '#fbfbf2' : '#1f3f9a'));
    ge.rotation.z = Math.PI / 2; ge.position.set(W0 * 0.25, -H0 / 2 - 0.02, 0.22); g.add(ge);
    if (d.piedi !== false) for (const s of [-1, 1]) {                         // cavalletto
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.16, H0 / 2 + 2.6, 0.16), plastica(THREE, tono(st.cornice, -0.15)));
      p.position.set(s * (W0 / 2 - 0.3), -(H0 / 2 + 2.6) / 2 + 0.2, -0.12); p.rotation.z = s * 0.04; p.castShadow = true; g.add(p);
    }
  }
  // il cerchio che si disegna attorno alla riga: tela trasparente sopra, materiale non illuminato e più chiaro del
  // bianco, così il bloom lo fa brillare
  const cc = document.createElement('canvas'); cc.width = PX; cc.height = PY;
  const cctx = cc.getContext('2d'), ctex = new THREE.CanvasTexture(cc); ctex.colorSpace = THREE.SRGBColorSpace;
  const cmat = new THREE.MeshBasicMaterial({ map: ctex, transparent: true, depthWrite: false, toneMapped: false });
  const cer = new THREE.Mesh(new THREE.PlaneGeometry(W0, H0), cmat); cer.position.z = sp / 2 + 0.03; g.add(cer);

  let chiave = '', pos = [];
  // `dove` è il punto più basso: i piedi del cavalletto, o il bordo sotto del foglietto (appeso a un muro: y del bordo)
  const su = d.sotto ?? (st.cornice && d.piedi !== false ? H0 / 2 + 2.4 : H0 / 2);
  return {
    gruppo: g,
    punto: new THREE.Vector3(0, su, 0),
    aggiorna(lt, t) {
      const [x, y, z] = d.dove || [0, 0, 0];
      g.position.set(x, (y ?? 0) + su, z); g.rotation.y = d.ry ?? 0; g.rotation.x = d.rx ?? 0; g.scale.setScalar(d.scala ?? 1);
      const vis = righe.map((s, i) => (i < (d.gia ?? 0) ? s.length : 0));
      let cerchio = null;
      for (const a of d.azioni || []) {
        const k = lt - tempo(a);
        if (k < 0) continue;
        const i = Math.min(righe.length - 1, Math.max(0, a.riga ?? 0));
        if (a.fai === 'scrivi') {
          const dur = a.durata ?? Math.max(0.35, righe[i].length * 0.07);
          vis[i] = Math.max(vis[i], Math.round(righe[i].length * cl(k / dur)));
        } else if (a.fai === 'cerchia') {
          vis[i] = righe[i].length; cerchio = { i, k, col: a.colore || st.cerchio };
        }
      }
      const nuova = vis.join(',');
      if (nuova !== chiave) { chiave = nuova; pos = disegna(ctx, PX, PY, st, righe, vis, ink); tex.needsUpdate = true; }
      // cerchio: il tratto gira in 0,45 s, poi pulsa piano
      cctx.clearRect(0, 0, PX, PY);
      if (cerchio && pos[cerchio.i]) {
        const p = pos[cerchio.i], gira = cl(cerchio.k / 0.45), cx = p.x + p.w / 2, cy = p.y;
        const rx = p.w / 2 + p.h * 0.45, ry = p.h * 0.75;
        cctx.strokeStyle = cerchio.col; cctx.lineCap = 'round'; cctx.lineWidth = Math.max(8, p.h * 0.11);
        cctx.shadowColor = cerchio.col; cctx.shadowBlur = 18;
        cctx.beginPath();
        const a0 = -Math.PI * 0.6, giro = Math.PI * 2.15 * gira;
        for (let s = 0; s <= 60; s++) {                  // a mano: il giro non si chiude preciso e sale un po'
          const a = a0 + giro * (s / 60), w = 1 + 0.04 * Math.sin(a * 3);
          const px = cx + Math.cos(a) * rx * w, py = cy + Math.sin(a) * ry * w - (s / 60) * p.h * 0.08 * gira;
          if (s === 0) cctx.moveTo(px, py); else cctx.lineTo(px, py);
        }
        cctx.stroke();
        const lum = gira < 1 ? 1.1 : 1.35 + 0.25 * Math.sin((cerchio.k - 0.45) * 5);
        cmat.color.setScalar(lum);
      }
      ctex.needsUpdate = true;
    },
  };
}

export const COSTRUISCI_LAVAGNA = { lavagna };
