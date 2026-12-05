// PRESET blocchi — compenetrazioni (Antonio 2026-12-05: "oltre alle collisioni tra le persone, attento alle collisioni
// tra oggetti e persone. va bene se si toccano ma niente compenetrazioni").
// Ogni pezzo (mesh) diventa una scatola orientata (OBB) presa dalla sua geometria e dalla sua matrice nel mondo; due
// pezzi si compenetrano se, con il teorema dell'asse separatore, entrano l'uno nell'altro più di TOLLERANZA (toccarsi va
// bene). Si controllano: persona ↔ persona, persona ↔ oggetto di scena, persona ↔ mobili del set (pavimento escluso).
//   const C = creaCollisioni(THREE);  C.controlla(scene, avatarPerNome, oggettiPerNome)  →  ['commesso ↔ bancone', ...]

export const TOLLERANZA = 0.14;   // unità del mondo (un avatar è alto ~4,5): sotto questa profondità è un contatto

function obb(THREE, m) {
  const g = m.geometry; if (!g) return null;
  if (!g.boundingBox) g.computeBoundingBox();
  const b = g.boundingBox; if (b.isEmpty()) return null;
  const e = m.matrixWorld.elements;
  const c = b.getCenter(new THREE.Vector3()).applyMatrix4(m.matrixWorld);
  const h = b.getSize(new THREE.Vector3()).multiplyScalar(0.5);
  const assi = [], mezzi = [];
  for (let i = 0; i < 3; i++) {
    const a = new THREE.Vector3(e[i * 4], e[i * 4 + 1], e[i * 4 + 2]), l = a.length();
    assi.push(l > 1e-9 ? a.divideScalar(l) : new THREE.Vector3(i === 0, i === 1, i === 2));
    mezzi.push(h.getComponent(i) * l);
  }
  const est = new THREE.Vector3();                     // mezze misure della scatola allineata agli assi (per lo scarto veloce)
  for (let k = 0; k < 3; k++) est.setComponent(k, [0, 1, 2].reduce((t, i) => t + Math.abs(assi[i].getComponent(k)) * mezzi[i], 0));
  const box = new THREE.Box3(c.clone().sub(est), c.clone().add(est));
  return { c, assi, mezzi, box, mesh: m };
}

// profondità di compenetrazione (0 = separati o solo a contatto)
function profondita(A, B, V) {
  const d = V.subVectors(B.c, A.c), assi = [...A.assi, ...B.assi];
  for (const a of A.assi) for (const b of B.assi) { const x = a.clone().cross(b); if (x.lengthSq() > 1e-6) assi.push(x.normalize()); }
  let min = Infinity;
  for (const L of assi) {
    let rA = 0, rB = 0;
    for (let i = 0; i < 3; i++) { rA += A.mezzi[i] * Math.abs(A.assi[i].dot(L)); rB += B.mezzi[i] * Math.abs(B.assi[i].dot(L)); }
    const o = rA + rB - Math.abs(d.dot(L));
    if (o <= 0) return 0;
    if (o < min) min = o;
  }
  return min;
}

const pezziDi = (THREE, root, salta) => {
  const out = [];
  root.updateMatrixWorld(true);
  root.traverseVisible((o) => {
    if (salta && salta(o)) return;
    if (!o.isMesh || o.isInstancedMesh || o.userData.fuoriInquadratura || o.userData.attraversabile) return;
    const p = obb(THREE, o); if (p && Math.max(...p.mezzi) > 0.03) out.push(p);
  });
  return out;
};

// nome leggibile di un pezzo del set: il primo antenato con un nome, sennò "set" e la posizione
const nomeSet = (p) => {
  if (p.mesh.name) return p.mesh.name;
  let amb = 'set'; for (let o = p.mesh; o; o = o.parent) if (o.name && !o.isScene) { amb = o.name; break; }
  const b = p.box;   // dove sta il pezzo: x e z del centro, altezza da-a
  return `${amb} (pezzo a x ${p.c.x.toFixed(1)}, z ${p.c.z.toFixed(1)}, alto ${b.min.y.toFixed(1)}–${b.max.y.toFixed(1)})`;
};

export function creaCollisioni(THREE) {
  const statici = new Map();          // set → pezzi fermi del set (calcolati una volta)
  const V = new THREE.Vector3();
  const urta = (P, Q) => {
    let max = 0;
    for (const a of P) for (const b of Q) {
      if (!a.box.intersectsBox(b.box)) continue;
      const k = profondita(a, b, V); if (k > max) max = k;
    }
    return max;
  };
  return {
    controlla(scene, avatar, oggetti) {
      const radici = new Set([...Object.values(avatar).map((a) => a.root), ...Object.values(oggetti).map((o) => o.gruppo)]);
      const dentro = (o) => { for (let x = o; x; x = x.parent) if (radici.has(x)) return true; return false; };
      if (!statici.has(scene)) {
        // il pavimento (pezzo largo e basso, in cima a y ≈ 0) non conta: ci si sta sopra
        statici.set(scene, pezziDi(THREE, scene, (o) => o !== scene && dentro(o)).filter((p) => !(p.box.max.y < 0.12 && p.box.max.x - p.box.min.x > 6)));
      }
      const AV = Object.entries(avatar).map(([n, a]) => [n, a.root, pezziDi(THREE, a.root)]);
      const OG = Object.entries(oggetti).map(([n, o]) => [n, o.gruppo, pezziDi(THREE, o.gruppo)]);
      const out = [];
      AV.forEach(([n, r, P], i) => {
        for (const [m, , Q] of AV.slice(i + 1)) if (urta(P, Q) > TOLLERANZA) out.push(`${n} ↔ ${m}`);
        for (const [m, g, Q] of OG) {
          let tenuto = false; for (let x = g.parent; x; x = x.parent) if (x === r) tenuto = true;   // oggetto in mano: è suo
          if (!tenuto && urta(P, Q) > TOLLERANZA) out.push(`${n} ↔ ${m}`);
        }
        const S = statici.get(scene), colpiti = new Set();
        for (const a of P) for (const b of S) {
          if (!a.box.intersectsBox(b.box)) continue;
          if (profondita(a, b, V) > TOLLERANZA) colpiti.add(nomeSet(b));
        }
        for (const c of colpiti) out.push(`${n} ↔ ${c}`);
      });
      return out;
    },
  };
}
