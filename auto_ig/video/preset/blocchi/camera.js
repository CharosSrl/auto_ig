// PRESET blocchi — la camera che si muove (come nei reel con gli avatar): primi piani, quinte, campo largo, orbita.
//   inquadra(THREE, cam, {tipo, chi, verso, ...}, u, t)   u = avanzamento 0..1 dentro l'inquadratura, t = tempo assoluto
//   TIPI: primoPiano, mezzoBusto, figura, quinta, campoLargo, dalBasso, orbita, carrello, dettaglio,
//         dallAlto (2026-12-03: il drone/elicottero che guarda giù su `chi`, e sale piano; dist = quota)
//   scossa(t, colpi)  -> offset [x, y] da sommare (colpi = tempi in s dei boom)
// Il movimento è sempre un po' vivo: push-in lento e "mano" leggera, mai camera ferma.
//
// ZONA SICURA (Antonio, 2026-11-30: "vedo tutto troppo zoomato, gli oggetti non rientrano nell'inquadratura"; reference:
// reel sulla safe zone di Instagram). Tutto quello che conta sta in x 12-83 % (a destra ci sono i bottoni) e y 13-84 %
// (sotto c'è la caption). Il centro ottico è il centro della zona sicura (setViewOffset). `s.scatole` = Box3 da tenere
// INTERE in zona: la camera allontana da sola (mai avvicina) finché ci stanno; `dettaglio` invece si mette alla
// distanza giusta perché l'oggetto riempia la zona con un po' d'aria (niente più Crocs giganti tagliate).
// `s.oggetti` = Box3 degli oggetti di scena: se uno è visto anche solo in parte, deve stare tutto dentro.

export const ZONA = { x0: 0.12, x1: 0.83, y0: 0.13, y1: 0.84 };
// Zone più strette dentro la zona sicura (palestra 2026-12-03). Una camera può averne una sua con `zona: {y0, y1, …}`
// (si fonde con ZONA): il soggetto si mette al centro di quella e ci sta intero.
// - DETTAGLIO: default di `dettaglio` e `dallAlto` senza `sopra`, l'oggetto sta sopra i sottotitoli 3D (51-61 % dell'altezza)
//   invece di finirci sotto (copertina del bomber: la giacca coperta dalle scritte);
// - CTA (fino al 2026-12-07): sotto il cartello "Segui la pagina e metti like!" (10-56 %), che prima copriva la faccia di chi balla.
export const ZONA_DETTAGLIO = { y1: 0.5 };   // storico: coi sottotitoli al centro; dal 2026-12-08 vale ZONA_SCENA
// 2026-12-08 (Antonio: "rimetti il testo un po' più basso… così non sei costretto a fare le animazioni sopra il testo,
// risultando in metà schermo vuoto"): i sottotitoli 3D stanno in basso (71-82 %, voce.MARGINE_3D) e TUTTE le camere
// mettono il soggetto nella fascia 13-70 %, sopra le scritte: niente più metà schermo vuota.
export const ZONA_SCENA = { y1: 0.70 };
export const ZONA_CTA = { y0: 0.59 };
// col presentatore (la Felpa in basso a sinistra, preset/blocchi/presentatore.js, 2026-12-08) la scena si tiene
// a destra del suo riquadro, così il soggetto non finisce dietro la mascotte
export const ZONA_PRESENTATORE = { x0: 0.33 };
// 2026-12-06: anche il primo piano e la quinta stanno sopra i sottotitoli (prima la faccia finiva dietro le scritte)
export const ZONA_ALTA = ['dettaglio', 'dallAlto', 'primoPiano', 'quinta'];
export const zonaDi = (s) => ({ ...ZONA, ...ZONA_SCENA, ...(s.zona || {}) });
const W = 1080, H = 1920;

// 2026-12-06 ("si annoiano… un primo piano su una persona"): primo piano e mezzo busto si mettono alla distanza giusta
// perché testa (o testa e busto) riempiano la loro zona, come il dettaglio. Prima `dist` 7-10 dava un omino intero
// piccolo in mezzo a muro e pavimento. `riempi: false` torna alla distanza scritta.
export const RIEMPI = ['dettaglio', 'primoPiano', 'mezzoBusto'];
export const TIPI_CAMERA = ['primoPiano', 'mezzoBusto', 'figura', 'gruppo', 'quinta', 'campoLargo', 'dalBasso', 'orbita', 'carrello', 'dettaglio', 'dallAlto'];

const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };

function mano(t, k = 1) {   // tremolio da camera a mano, deterministico
  return [0.035 * k * (Math.sin(t * 1.7) + 0.5 * Math.sin(t * 3.9 + 1)), 0.03 * k * (Math.sin(t * 1.3 + 2) + 0.5 * Math.sin(t * 4.3))];
}

export function scossa(t, colpi = []) {
  let x = 0, y = 0;
  for (const c of colpi) { const d = t - c; if (d >= 0 && d < 0.45) { const k = Math.exp(-d * 9) * 0.22; x += k * Math.sin(d * 70); y += k * Math.cos(d * 55); } }
  return [x, y];
}

// direzione "davanti" di un avatar nel mondo
// palestra 2026-12-04: si usa la direzione di BASE (dove guarda, anche camminando), non quella della posa: con la posa
// `gira` la camera gli girava attorno insieme a lui e a metà giro passava dentro le teste di chi stava dietro.
function davanti(THREE, av) { const ry = av.base ? av.base.ry : av.root.rotation.y; return new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry)); }

export function inquadra(THREE, cam, s, u = 0, t = 0) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const chi = s.chi, testa = chi ? chi.testaMondo(V()) : V(0, 4.6, 0);
  let pos, mira, fov = s.fov || 38;
  const angolo = s.angolo ?? 0.22;                     // un po' di tre quarti: più bello del frontale piatto
  const dirDa = (dist, alt, ang) => { const d = chi ? davanti(THREE, chi) : V(0, 0, 1); d.applyAxisAngle(V(0, 1, 0), ang); return d.multiplyScalar(dist).add(V(0, alt, 0)); };
  switch (s.tipo) {
    case 'primoPiano': {                                // testa e spalle, push-in lento
      const dist = (s.dist || 7.2) * (1 - 0.12 * ease(u));
      mira = testa.clone().add(V(0, -0.35, 0)); pos = mira.clone().add(dirDa(dist, 0.25, angolo)); break;
    }
    case 'mezzoBusto': {
      const dist = (s.dist || 10.5) * (1 - 0.08 * ease(u));
      mira = testa.clone().add(V(0, -1.3, 0)); pos = mira.clone().add(dirDa(dist, 0.6, angolo)); break;
    }
    case 'figura': {
      const dist = (s.dist || 16) * (1 - 0.06 * ease(u));
      mira = testa.clone().add(V(0, -2.3, 0)); pos = mira.clone().add(dirDa(dist, 1.6, angolo)); break;
    }
    case 'gruppo': {                                    // due personaggi interi in campo, dal punto di mezzo
      const ta = s.verso ? s.verso.testaMondo(V()) : testa.clone(), m = testa.clone().add(ta).multiplyScalar(0.5);
      const larg = testa.distanceTo(ta), dist = (s.dist || 15 + larg * 1.3) * (1 - 0.07 * ease(u));
      mira = m.add(V(0, -2.2, 0)); pos = mira.clone().add(V(Math.sin(angolo * 0.5) * dist, 1.8, Math.cos(angolo * 0.5) * dist)); break;
    }
    case 'quinta': {                                    // dietro la spalla di `verso`, guardando `chi`
      const altro = s.verso, ta = altro.testaMondo(V());
      const asse = testa.clone().sub(ta).setY(0).normalize(), lato = V(asse.z, 0, -asse.x).multiplyScalar(s.lato ?? 1);
      pos = ta.clone().add(asse.clone().multiplyScalar(-4.2 + 0.6 * ease(u))).add(lato.multiplyScalar(2.9)).add(V(0, 0.9, 0));
      mira = testa.clone().add(V(0, -0.4, 0)); fov = s.fov || 40; break;
    }
    case 'campoLargo': {                                // dall'alto, si apre piano
      const c = s.centro || V(0, 1.5, 0);
      mira = c.clone(); pos = c.clone().add(V(Math.sin(0.35 + 0.1 * u) * 30, 17 - 2 * ease(u), Math.cos(0.35 + 0.1 * u) * 30)); fov = s.fov || 42; break;
    }
    case 'dalBasso': {                                  // camera bassa, il personaggio sembra enorme
      mira = testa.clone().add(V(0, -0.6, 0)); pos = testa.clone().add(dirDa(7.5 - 0.8 * ease(u), -3.9, angolo)); fov = s.fov || 44; break;
    }
    case 'orbita': {
      const c = s.centro || testa.clone().add(V(0, -1.5, 0)), r = s.dist || 11, a = (s.da ?? -0.6) + (s.giro ?? 1.2) * ease(u);
      mira = c.clone(); pos = c.clone().add(V(Math.sin(a) * r, 1.5, Math.cos(a) * r)); break;
    }
    case 'carrello': {                                  // segue di lato chi cammina
      mira = testa.clone().add(V(0, -1.6, 0)); pos = mira.clone().add(V(s.lato === -1 ? -1 : 1, 0, 0).multiplyScalar(0).add(V(0, 0.8, s.dist || 13))); break;
    }
    case 'dettaglio': {
      const dd = (s.dist || 4) * (1 - 0.15 * ease(u)), aa = s.angolo ?? 0.1;     // angolo: giro intorno all'oggetto
      mira = s.punto.clone(); pos = mira.clone().add(V(Math.sin(aa) * dd, s.alto ?? 0.6, Math.cos(aa) * dd)); fov = s.fov || 34; break;
    }
    case 'dallAlto': {                                 // quasi a piombo, con un filo di inclinazione e un giro lento
      const c = chi ? V(chi.root.position.x, 0.5, chi.root.position.z) : (s.centro || V(0, 0.5, 0)), q = (s.dist || 24) * (1 + 0.12 * ease(u)), a = (s.angolo ?? 0) + 0.25 * u;
      mira = c.clone(); pos = c.clone().add(V(Math.sin(a) * q * 0.42, q, Math.cos(a) * q * 0.42)); fov = s.fov || 40; break;
    }
    default: mira = testa; pos = testa.clone().add(V(0, 0, 8));
  }
  cam.fov = fov;
  const Z = zonaDi(s);
  const cx = (Z.x0 + Z.x1) / 2, cy = (Z.y0 + Z.y1) / 2;
  cam.setViewOffset(W, H, (0.5 - cx) * W, (0.5 - cy) * H, W, H);   // il centro ottico al centro della zona sicura
  cam.updateProjectionMatrix();
  const esito = adatta(THREE, cam, pos, mira, s.scatole || [], s.oggetti || [], RIEMPI.includes(s.tipo) && s.riempi !== false && (s.scatole || []).length ? 'riempi' : 'indietro', Z);
  // `sopra` (2026-12-04): sposta il soggetto verso l'alto di questa frazione dell'altezza dell'immagine, così un oggetto
  // in dettaglio sta sopra i sottotitoli 3D (52-60 %) invece che sotto le scritte. Camera e mira scendono insieme.
  if (s.sopra) { const h = 2 * pos.distanceTo(mira) * Math.tan((cam.fov * Math.PI) / 360), dy = s.sopra * h; pos.y -= dy; mira.y -= dy; if (pos.y < 0.35) { mira.y += 0.35 - pos.y; pos.y = 0.35; } }
  const [hx, hy] = mano(t, s.mano ?? 1), [sx, sy] = scossa(t, s.colpi || []);
  pos.x += hx + sx; pos.y += hy + sy;
  cam.position.copy(pos); cam.lookAt(mira);
  // rollio: la camera si inclina e torna dritta (palestra 2026-12-03: stava dopo il return e non partiva mai)
  if (s.rollio) cam.rotation.z += s.rollio * Math.sin(u * Math.PI);
  return esito;
}

// ---------------------------------------------------------------- zona sicura
const _v = { p: null };
function angoli(THREE, b) {
  if (b.angoli) return b.angoli;
  const out = [];
  for (let i = 0; i < 8; i++) out.push(new THREE.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z));
  return out;
}

// scatola "stretta" di un oggetto: calcolata nel SUO sistema (ruota con lui) e solo con le parti visibili; un Box3
// del mondo su un oggetto girato è molto più grande dell'oggetto e farebbe allontanare la camera per niente.
export function scatola(THREE, obj, nome) {
  // 2026-12-06: anche i genitori. Con obj.updateMatrixWorld la posizione del personaggio era quella del fotogramma
  // prima: al fotogramma 0 (e in ogni provino) la camera puntava dove il soggetto non c'era più.
  obj.updateWorldMatrix(true, true);
  const inv = obj.matrixWorld.clone().invert(), b = new THREE.Box3(), tmp = new THREE.Box3(), m = new THREE.Matrix4();
  obj.traverseVisible((o) => {
    if (!o.isMesh || !o.geometry || o.userData.fuoriInquadratura) return;   // effetti (gocce, pozze) esclusi
    if (o.isInstancedMesh) { o.computeBoundingBox(); tmp.copy(o.boundingBox); }
    else { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); tmp.copy(o.geometry.boundingBox); }
    if (tmp.isEmpty()) return;
    b.union(tmp.applyMatrix4(m.multiplyMatrices(inv, o.matrixWorld)));
  });
  if (b.isEmpty()) return null;
  const angoliL = angoli(THREE, b);
  return { nome, angoli: angoliL.map((a) => a.applyMatrix4(obj.matrixWorld)) };
}

// dove cadono gli angoli di una scatola: 'dentro' (tutta in zona sicura), 'fuori' (non si vede proprio), 'tagliata'
function stato(THREE, cam, b, margine, Z = ZONA) {
  let inZona = 0, davanti = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  const p = _v.p || (_v.p = new THREE.Vector3()), c = new THREE.Vector3();
  for (const a of angoli(THREE, b)) {
    c.copy(a).applyMatrix4(cam.matrixWorldInverse);
    if (c.z > -cam.near) continue;                                  // dietro la camera
    davanti++;
    p.copy(a).project(cam);
    const fx = (p.x + 1) / 2, fy = (1 - p.y) / 2;
    x0 = Math.min(x0, fx); x1 = Math.max(x1, fx); y0 = Math.min(y0, fy); y1 = Math.max(y1, fy);
    if (fx >= Z.x0 + margine && fx <= Z.x1 - margine && fy >= Z.y0 + margine && fy <= Z.y1 - margine) inZona++;
  }
  if (inZona === 8) return 'dentro';
  // si vede se il suo rettangolo sullo schermo tocca l'immagine (anche quando nessun angolo ci cade dentro)
  const visto = davanti > 0 && x1 > 0 && x0 < 1 && y1 > 0 && y0 < 1;
  return visto ? 'tagliata' : 'fuori';
}

// Tiene le scatole intere nella zona sicura: punta la camera al loro centro e la allontana lungo la stessa direzione
// quanto basta ('indietro': mai più vicina di com'era; 'riempi': alla distanza giusta, per i dettagli).
// Modifica `pos` e `mira`; ritorna i nomi di ciò che resta tagliato (dovrebbe essere vuoto).
const LIMITE = 6;                                                   // al massimo 6 volte la distanza prevista
export function adatta(THREE, cam, pos, mira, scatole, oggetti, modo = 'indietro', Z = ZONA) {
  const dir = pos.clone().sub(mira), D0 = dir.length();
  const metti = (D, m = mira) => {
    cam.position.copy(m).addScaledVector(dir, D);
    if (cam.position.y < 0.35) cam.position.y = 0.35;               // mai sotto il pavimento
    cam.lookAt(m); cam.updateMatrixWorld(true);
  };
  if (D0 < 1e-6 || (!scatole.length && !oggetti.length)) { metti(0); cam.position.copy(pos); cam.lookAt(mira); cam.updateMatrixWorld(true); return []; }
  dir.divideScalar(D0);
  // il soggetto (scatole) va nella sua zona Z; gli altri oggetti basta che stiano interi nella zona sicura
  const zb = (b) => (scatole.includes(b) ? Z : ZONA);
  // margine d'aria proporzionato alla zona: in una zona stretta (CTA) lo 0,05 fisso mangiava metà dello spazio
  const margine = (modo === 'riempi' ? 0.05 : 0.025) * Math.min(1, (Z.y1 - Z.y0) / (ZONA.y1 - ZONA.y0));
  const tutteDentro = (lista) => lista.every((b) => stato(THREE, cam, b, margine, zb(b)) === 'dentro');
  const centro = (lista) => { const bb = new THREE.Box3(); for (const b of lista) for (const v of angoli(THREE, b)) bb.expandByPoint(v); return bb.getCenter(new THREE.Vector3()); };
  // gli oggetti visti anche solo in parte dalla camera prevista vanno tenuti interi
  metti(D0);
  let tenere = [...scatole, ...oggetti.filter((b) => stato(THREE, cam, b, margine, zb(b)) === 'tagliata')];
  if (modo !== 'riempi' && tutteDentro(tenere)) { pos.copy(cam.position); return []; }
  let D = D0;
  for (let giro = 0; giro < 3; giro++) {
    // punta al centro di quello che va tenuto: così basta allontanarsi meno
    const c = centro(tenere);
    mira.copy(c);
    const ok = (x) => { metti(x); return tutteDentro(tenere); };
    let lo = modo === 'riempi' ? D0 * 0.2 : D0, hi = D0 * LIMITE;
    if (!ok(hi)) { D = hi; break; }
    if (modo !== 'riempi' && ok(lo)) { D = lo; }
    else { for (let k = 0; k < 20; k++) { const m = (lo + hi) / 2; if (ok(m)) hi = m; else lo = m; } D = hi; }
    metti(D);
    const nuovi = oggetti.filter((b) => !tenere.includes(b) && stato(THREE, cam, b, margine, zb(b)) === 'tagliata');
    if (!nuovi.length) break;
    tenere = tenere.concat(nuovi); modo = 'indietro';
  }
  metti(D);
  pos.copy(cam.position);
  return tenere.filter((b) => stato(THREE, cam, b, margine, zb(b)) !== 'dentro').map((b) => b.nome || '?');
}

// Comparse (palestra 2026-12-03, copertina del bomber: una signora tagliata a metà sul bordo destro e nessun avviso).
// Gli avatar in scena che non sono il soggetto non spostano la camera (rovinerebbero un dettaglio), ma se si vedono
// solo in parte nella zona sicura si segnalano: la regia li sposta o cambia angolo. Da chiamare dopo inquadra().
export function comparseTagliate(THREE, cam, scatole) {
  cam.updateMatrixWorld(true);
  return scatole.filter((b) => stato(THREE, cam, b, 0) === 'tagliata').map((b) => b.nome || '?');
}

// Quanto spazio prende il soggetto (Antonio, 2026-12-06: "se in una scena ci sono poche cose sullo schermo da far
// vedere, probabilmente dovresti far vedere qualcos'altro, tipo un primo piano"): la frazione dell'altezza
// dell'immagine coperta dalle scatole del soggetto. Sotto SOGLIA_VUOTO lo schermo è quasi tutto muro e pavimento.
export const SOGLIA_VUOTO = 0.3;
export function riempimento(THREE, cam, scatole) {
  cam.updateMatrixWorld(true);
  let y0 = 1, y1 = 0, x0 = 1, x1 = 0, visto = false;
  const p = new THREE.Vector3();
  for (const b of scatole) for (const a of angoli(THREE, b)) {
    p.copy(a).project(cam); if (p.z > 1) continue;
    const fx = Math.min(1, Math.max(0, (p.x + 1) / 2)), fy = Math.min(1, Math.max(0, (1 - p.y) / 2));
    y0 = Math.min(y0, fy); y1 = Math.max(y1, fy); x0 = Math.min(x0, fx); x1 = Math.max(x1, fx); visto = true;
  }
  return visto ? { alto: y1 - y0, largo: x1 - x0 } : null;
}
