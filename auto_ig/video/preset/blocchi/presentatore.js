// PRESET blocchi — il presentatore: la mascotte Felpa che racconta il reel dall'angolo in basso a sinistra
// (Antonio, 2026-12-08: "la felpa… collegala ai reel veri, i sottotitoli possono rimanere quelli di prima").
// Meccanismo copiato da Paglietta (scrittura/studi/2026-12-08-paglietta-mascotte.md): sempre in scena nello stesso
// angolo, la bocca si apre sulla voce vera, un gesto per frase sulla parola detta, saltello quando alza le braccia.
//
// Si disegna DOPO la scena 3D (e prima della tela 2D dei sottotitoli), in un riquadro suo con camera e luci sue:
// così non entra mai dentro persone, oggetti o pareti e non cambia quando la camera della scena stacca.
//   const P = creaPresentatore(THREE, renderer, {modello, e, fps});  P.disegna(t, {posa, prima, k, espr, salto})
// Il riquadro sta sopra i sottotitoli (che restano al 71-82 %): x 1-31 %, y 47-70 %. La scena si tiene a destra
// (ZONA_PRESENTATORE in camera.js) per non finire dietro la mascotte.
import { creaMascotte } from './mascotte3d.js';

export const RIQUADRO = { x0: 0.01, x1: 0.31, y0: 0.47, y1: 0.70 };

// gesti di base per ruolo della frase, quando il copione non li scrive (scena3d.presentatore)
export const GESTO_RUOLO = { gancio: ['indica', 'neutra'], attesa: ['pensa', 'pensa'], rehook: ['braccia', 'sorpresa'],
  risposta: ['indica', 'neutra'], conto: ['pensa', 'pensa'] };

export function creaPresentatore(THREE, renderer, opz = {}) {
  const sc = new THREE.Scene();
  const m = creaMascotte(THREE, { modello: opz.modello || 'felpa' }); sc.add(m.gruppo);
  m.gruppo.rotation.y = 0.42;                                   // guarda verso il centro dello schermo
  const sun = new THREE.DirectionalLight('#fff1dc', 2.3); sun.position.set(4, 8, 7);
  const rim = new THREE.DirectionalLight('#bcd6ff', 1.5); rim.position.set(-5, 4, -6);
  sc.add(new THREE.HemisphereLight('#e6efff', '#a08770', 1.25), sun, rim);
  const R = RIQUADRO, W = 1080, H = 1920, w = (R.x1 - R.x0) * W, h = (R.y1 - R.y0) * H;
  const cam = new THREE.PerspectiveCamera(30, w / h, 0.1, 50);
  cam.position.set(0.15, 1.85, 6.1); cam.lookAt(0.15, 1.45, 0);
  const energia = opz.e || '', fps = opz.fps || 30;

  return {
    // bocca aperta (0-1) al tempo t, dall'energia vera della voce
    bocca(t) { const c = energia[Math.min(energia.length - 1, Math.max(0, Math.round(t * fps)))]; return c ? parseInt(c, 36) / 35 : 0; },
    disegna(t, st) {
      const b = this.bocca(t);
      m.posa(st.prima || st.posa, st.posa, st.k ?? 1);
      m.faccia(st.espr === 'neutra' || !st.espr ? (b > 0.3 ? 'parla' : 'neutra') : st.espr);
      m.gruppo.position.y = Math.abs(Math.sin(t * 2.2)) * 0.04 + (st.salto || 0) + b * 0.03;   // respiro, saltello, spinta della voce
      m.gruppo.rotation.y = 0.42 + Math.sin(t * 1.3) * 0.06; m.gruppo.rotation.z = Math.sin(t * 2.2) * 0.015;
      const tm = renderer.toneMapping, te = renderer.toneMappingExposure;
      renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
      renderer.setRenderTarget(null); renderer.autoClear = false; renderer.clearDepth();
      renderer.setScissorTest(true);
      renderer.setViewport(R.x0 * W, (1 - R.y1) * H, w, h); renderer.setScissor(R.x0 * W, (1 - R.y1) * H, w, h);
      renderer.render(sc, cam);
      renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H);
      renderer.toneMapping = tm; renderer.toneMappingExposure = te;
    },
  };
}

// stato del presentatore nella frase: def = scena3d.presentatore ({posa, espr, azioni:[{al, posa, espr}]}) o il gesto del ruolo
export function statoPresentatore(def, ruolo, lt) {
  const base = GESTO_RUOLO[ruolo] || ['indica', 'neutra'];
  const passi = [{ al: 0, posa: (def && def.posa) || base[0], espr: (def && def.espr) || base[1] },
    ...((def && def.azioni) || []).filter((a) => (a.al ?? 0) <= lt)];
  let posa = passi[0].posa, espr = passi[0].espr, prima = posa, t0 = 0;
  for (const a of passi.slice(1)) { if (a.posa && a.posa !== posa) { prima = posa; posa = a.posa; t0 = a.al ?? 0; } if (a.espr) espr = a.espr; }
  const x = Math.min(1, (lt - t0) / 0.28), k = x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const dt = lt - t0, salto = posa === 'braccia' && dt >= 0 && dt < 0.35 && t0 > 0 ? Math.sin(Math.PI * dt / 0.35) * 0.45 : 0;
  return { posa, prima, k, espr, salto };
}
