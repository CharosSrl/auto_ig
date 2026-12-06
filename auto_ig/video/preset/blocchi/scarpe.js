// PRESET blocchi — scarpe 3D sotto le gambe (coordinate della gamba: anca in 0, piede da y=-2; davanti = +z).
//   creaScarpa(THREE, tipo, colore, colore2) -> Group      SCARPE: sneaker, alte, stivali, anfibi, crocs, tacchi, ciabatte, scalzo,
//   fibbia (scarpa bassa del Settecento col fibbione d'argento e il tacco rosso), zoccoli (di legno, da lavoro) — 2026-12-04; wallabee (Clarks, para color miele: colore2) — 2026-12-04; allstar (tela alta, puntale di gomma) — 2026-12-06
import { boxTondo, plastica, tono } from './geometria.js';

export const SCARPE = ['sneaker', 'alte', 'allstar', 'stivali', 'anfibi', 'crocs', 'tacchi', 'ciabatte', 'scalzo'];

export function creaScarpa(THREE, tipo, colore = '#f2f2f2', colore2) {
  const g = new THREE.Group(); g.name = 'scarpa:' + tipo;
  const P = (c, ex) => plastica(THREE, c, ex);
  const box = (w, h, d, r, c, x, y, z, ex) => { const m = new THREE.Mesh(boxTondo(THREE, w, h, d, r), P(c, ex)); m.position.set(x, y, z); g.add(m); return m; };
  const Y = -2, c2 = colore2 || tono(colore, -0.35);
  switch (tipo) {
    case 'scalzo': break;
    case 'fibbia': {                                      // nobile: pelle nera lucida, linguetta alta, fibbione, tacco rosso
      box(1.0, 0.1, 1.3, 0.04, '#2a1a14', 0, Y + 0.17, 0.14);
      box(0.98, 0.3, 1.24, 0.14, colore, 0, Y + 0.33, 0.12, { roughness: 0.25 });
      box(0.9, 0.22, 0.4, 0.12, tono(colore, 0.08), 0, Y + 0.3, 0.62, { roughness: 0.25 });
      box(0.84, 0.4, 0.12, 0.05, colore, 0, Y + 0.62, 0.32, { roughness: 0.25 }).rotation.x = -0.25;   // linguetta
      box(0.56, 0.34, 0.08, 0.04, '#e8eaee', 0, Y + 0.5, 0.42, { metalness: 0.8, roughness: 0.2 });       // fibbia
      box(0.36, 0.18, 0.1, 0.03, colore, 0, Y + 0.5, 0.45);
      box(0.4, 0.2, 0.36, 0.04, colore2 || '#c8262e', 0, Y + 0.1, -0.36);                               // tacco
      break;
    }
    case 'zoccoli': {                                     // legno chiaro con le venature, punta tonda e un po' alzata
      const legno = colore || '#a8743f';
      box(1.08, 0.34, 1.42, 0.16, tono(legno, -0.12), 0, Y + 0.17, 0.12, { roughness: 0.85 });
      box(1.04, 0.42, 1.0, 0.24, legno, 0, Y + 0.46, 0.22, { roughness: 0.8 });
      box(0.94, 0.3, 0.42, 0.15, tono(legno, 0.1), 0, Y + 0.4, 0.68, { roughness: 0.8 }).rotation.x = -0.2;
      box(1.1, 0.05, 1.04, 0.02, tono(legno, -0.35), 0, Y + 0.66, 0.2);
      break;
    }
    case 'wallabee': {                                    // Clarks Wallabee (2026-12-04): para spessa color miele, camoscio,
      // punta tonda bassa, il grembiule del mocassino col bordo rialzato, collo da polacchina, fiocco di cuoio
      const para = colore2 || '#d79b4f';
      box(1.1, 0.3, 1.42, 0.1, para, 0, Y + 0.15, 0.12, { roughness: 0.6 });
      box(1.12, 0.05, 1.44, 0.02, tono(colore, -0.2), 0, Y + 0.31, 0.12, { roughness: 0.95 });              // cucitura sulla para
      box(1.0, 0.72, 0.8, 0.22, colore, 0, Y + 0.66, -0.12, { roughness: 1 });                               // quartiere alto
      box(1.02, 0.36, 0.86, 0.17, colore, 0, Y + 0.46, 0.38, { roughness: 1 });                              // avampiede tondo
      box(0.74, 0.06, 0.62, 0.03, tono(colore, 0.08), 0, Y + 0.65, 0.42, { roughness: 1 });                  // grembiule
      for (const sx of [-1, 1]) box(0.05, 0.07, 0.6, 0.02, tono(colore, -0.3), sx * 0.37, Y + 0.66, 0.42);   // il bordo rialzato
      box(0.74, 0.07, 0.05, 0.02, tono(colore, -0.3), 0, Y + 0.66, 0.72);
      box(0.46, 0.05, 0.06, 0.02, '#6a3f20', 0, Y + 0.78, 0.1).rotation.x = -0.3;                           // fiocco di cuoio
      box(0.08, 0.04, 0.24, 0.02, '#6a3f20', 0.12, Y + 0.7, 0.28); box(0.08, 0.04, 0.22, 0.02, '#6a3f20', -0.1, Y + 0.7, 0.27);
      break;
    }
    case 'sneaker': case 'alte': {
      const alta = tipo === 'alte' ? 0.32 : 0;
      box(1.08, 0.16, 1.36, 0.06, '#fbfbf6', 0, Y + 0.08, 0.12);                       // suola chiara
      box(1.06, 0.06, 1.38, 0.03, tono(c2, -0.1), 0, Y + 0.03, 0.12, { roughness: 0.9 }); // battistrada
      box(1.02, 0.46 + alta, 1.12, 0.14, colore, 0, Y + 0.38 + alta / 2, 0.06);          // tomaia
      box(0.96, 0.26, 0.36, 0.12, tono(colore, 0.15), 0, Y + 0.27, 0.6);                 // punta
      for (const s of [-1, 1]) box(0.04, 0.12, 0.62, 0.02, c2, s * 0.52, Y + 0.36, 0.06); // riga laterale
      for (let i = 0; i < 3; i++) box(0.5, 0.05, 0.07, 0.02, '#ffffff', 0, Y + 0.62 + alta + 0.0 - i * 0.0, 0.2 + i * 0.13).rotation.x = -0.15; // lacci
      box(0.6, 0.18, 0.12, 0.05, c2, 0, Y + 0.62 + alta, -0.5);                         // linguetta del tallone
      break;
    }
    case 'allstar': {                                     // 2026-12-06: tela alta col puntale di gomma (come l'oggetto `chuck`)
      const gomma = '#f4f1e8';
      box(1.1, 0.2, 1.42, 0.06, gomma, 0, Y + 0.1, 0.12, { roughness: 0.55 });                   // suola bianca
      box(1.12, 0.04, 1.44, 0.015, colore2 || '#1d1d20', 0, Y + 0.22, 0.12);                     // la righina
      box(1.02, 0.95, 1.02, 0.12, colore, 0, Y + 0.66, 0.0, { roughness: 0.95 });                // gambale di tela
      box(1.0, 0.3, 0.5, 0.14, gomma, 0, Y + 0.3, 0.5, { roughness: 0.5 });                      // puntale di gomma
      box(0.92, 0.12, 0.3, 0.06, colore, 0, Y + 0.47, 0.4, { roughness: 0.95 });                 // tela sopra il puntale
      for (let i = 0; i < 5; i++) box(0.46, 0.04, 0.05, 0.015, '#ffffff', 0, Y + 0.55 + i * 0.15, 0.52 - i * 0.02);   // lacci
      const toppa = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 24), P('#f3f0e8'));
      toppa.rotation.z = Math.PI / 2; toppa.position.set(-0.52, Y + 0.85, -0.18); g.add(toppa);  // toppa tonda alla caviglia (senza logo)
      const anello = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 6, 20), P('#1f2a4d'));
      anello.rotation.y = Math.PI / 2; anello.position.set(-0.54, Y + 0.85, -0.18); g.add(anello);
      break;
    }
    case 'stivali': {
      box(1.08, 0.18, 1.32, 0.05, '#2a1b14', 0, Y + 0.09, 0.1);
      box(1.04, 1.1, 1.08, 0.1, colore, 0, Y + 0.72, 0.02);
      box(0.96, 0.34, 0.34, 0.14, tono(colore, 0.08), 0, Y + 0.33, 0.58);
      box(1.06, 0.12, 1.1, 0.04, tono(colore, -0.2), 0, Y + 1.24, 0.02);                 // bordo in alto
      break;
    }
    case 'anfibi': {
      box(1.1, 0.24, 1.36, 0.06, '#141414', 0, Y + 0.12, 0.12, { roughness: 0.85 });
      box(1.12, 0.05, 1.38, 0.02, '#f2c230', 0, Y + 0.25, 0.12);                          // cucitura gialla
      box(1.04, 0.8, 1.1, 0.12, colore, 0, Y + 0.66, 0.04, { roughness: 0.35 });
      box(0.98, 0.32, 0.36, 0.15, tono(colore, 0.1), 0, Y + 0.42, 0.6, { roughness: 0.3 });
      for (let i = 0; i < 4; i++) box(0.5, 0.045, 0.06, 0.02, '#d9d9d9', 0, Y + 0.95 - i * 0.14, 0.58 + i * 0.0);
      break;
    }
    case 'crocs': {
      box(1.12, 0.2, 1.4, 0.08, tono(colore, -0.12), 0, Y + 0.1, 0.14);
      box(1.1, 0.48, 1.3, 0.24, colore, 0, Y + 0.38, 0.14, { roughness: 0.75 });
      const hole = new THREE.CylinderGeometry(0.055, 0.055, 0.1, 10), hm = P(tono(colore, -0.5));
      [[-0.25, 0.5], [0, 0.55], [0.25, 0.5], [-0.12, 0.32], [0.12, 0.32], [-0.3, 0.2], [0.3, 0.2]].forEach(([x, z]) => {
        const h = new THREE.Mesh(hole, hm); h.position.set(x, Y + 0.62, z + 0.14); g.add(h);
      });
      box(1.18, 0.12, 0.16, 0.05, colore, 0, Y + 0.48, -0.4);                              // cinturino dietro
      break;
    }
    case 'tacchi': {
      box(1.0, 0.1, 1.2, 0.04, '#1e1414', 0, Y + 0.3, 0.12).rotation.x = 0.12;          // pianta inclinata
      box(1.0, 0.3, 0.6, 0.14, colore, 0, Y + 0.25, 0.42, { roughness: 0.25 });           // punta lucida
      box(1.0, 0.22, 0.5, 0.08, colore, 0, Y + 0.45, -0.25, { roughness: 0.25 });         // tallone
      box(0.16, 0.36, 0.16, 0.04, '#1e1414', 0, Y + 0.18, -0.38);                          // tacco
      box(0.9, 0.06, 0.7, 0.03, '#1e1414', 0, Y + 0.03, 0.4);
      break;
    }
    case 'ciabatte': {
      box(1.08, 0.16, 1.36, 0.06, tono(colore, -0.15), 0, Y + 0.08, 0.12);
      box(1.12, 0.26, 0.48, 0.12, colore, 0, Y + 0.28, 0.32);
      break;
    }
  }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}
