// PRESET blocchi — post-produzione "da film" del 3D (Antonio 2026-12-01, studio del reel Roblox di @doom_scroll707:
// "miglioramento stile roblox con effetti luce, ombre e dettagli"; scrittura/studi/2026-12-01-roblox-luce-e-suoni.md).
//   const post = creaPost(THREE, renderer); post.render(scene, cam, t)   al posto di renderer.render(scene, cam)
// La scena si disegna in HDR (HalfFloat, MSAA 4x) senza tone mapping; poi uno shader a schermo intero fa:
//   bagliore (bloom: le parti più luminose sbavano, su due livelli di sfocatura), ACES come three.js,
//   grading (luci calde, ombre appena fredde, nero sollevato, saturazione un filo giù, curva a S), vignetta, grana.
// I valori per set stanno in scene.userData.post (li mette ambienti.js con l'ora del giorno), sennò POST_BASE.
// Tutto codice nostro: nessun addon esterno.
// Stili (Antonio 2026-12-05, dopo il reel del trapano di @engineeredwithin1: "quali filtri mi puoi consigliare"):
//   creaPost(THREE, renderer, { stile })   oppure scene.userData.post.stile
//   'film'    (base) quello di sopra;
//   'fumetto' contorni scuri (dal colore scurito) presi da profondità e normali + luce a 3 bande nette sugli oggetti;
//   'pixel'   render a pixel grossi (~5 px su 1080), contorno di un pixel, palette ridotta con retino Bayer 4x4.
// Sottotitoli e cartello finale stanno sulla tela 2D sopra: il filtro non li tocca.

export const POST_BASE = { bloom: 0.55, soglia: 0.8, caldo: 0.6, freddo: 0.4, nero: 0.025, sat: 1.04, curva: 0.32, vignetta: 0.38, grana: 0.028, esposizione: 1.12 };

const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

const LUMA = 'float luma(vec3 c){ return dot(c, vec3(0.2126, 0.7152, 0.0722)); }';

export function creaPost(THREE, renderer, opz = {}) {
  const dim = new THREE.Vector2();
  const rt = (w, h, campioni = 0) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: campioni, depthBuffer: campioni > 0 });
  let scena = null, liv = [], nrm = null;
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  const sc = new THREE.Scene(); sc.add(quad); quad.frustumCulled = false;
  const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const mat = (frag, uniforms) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false });

  // 1) parti luminose (ginocchio morbido), già rimpicciolite. 2026-12-08: un pixel NaN (riflesso di una goccia)
  //    diventava un quadrato nero per un fotogramma dopo la sfocatura: qui si scarta
  const mLuce = mat(`${LUMA} uniform sampler2D t; uniform float soglia; varying vec2 vUv;
    void main(){ vec3 c = min(texture2D(t, vUv).rgb, vec3(64.0)); float l = luma(c);
      if (!(l == l) || !(l < 1e4)) { gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); return; }   // NaN o infinito: niente quadrati neri nel bagliore
      float k = smoothstep(soglia, soglia * 1.6 + 0.1, l);
      gl_FragColor = vec4(c * k, 1.0); }`, { t: { value: null }, soglia: { value: 0.85 } });
  // 2) sfocatura gaussiana separabile a 9 campioni
  const mSfoca = mat(`uniform sampler2D t; uniform vec2 dir; varying vec2 vUv;
    void main(){ vec3 s = texture2D(t, vUv).rgb * 0.2270270;
      s += texture2D(t, vUv + dir * 1.3846153).rgb * 0.3162162; s += texture2D(t, vUv - dir * 1.3846153).rgb * 0.3162162;
      s += texture2D(t, vUv + dir * 3.2307692).rgb * 0.0702703; s += texture2D(t, vUv - dir * 3.2307692).rgb * 0.0702703;
      gl_FragColor = vec4(s, 1.0); }`, { t: { value: null }, dir: { value: new THREE.Vector2() } });
  // normali e profondità per i contorni (stili fumetto e pixel)
  const mNorm = new THREE.MeshNormalMaterial();
  // 3) composizione finale sullo schermo
  const mFine = mat(`${LUMA}
    uniform sampler2D tScena, tB1, tB2, tNorm, tProf; uniform float espo, bloom, caldo, freddo, nero, sat, curva, vignetta, grana, tempo;
    uniform vec2 res; uniform int stile; uniform float vicino, lontano, spessore, pixel, bande;
    varying vec2 vUv;
    vec3 RRTAndODTFit(vec3 v){ vec3 a = v * (v + 0.0245786) - 0.000090537; vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081; return a / b; }
    vec3 aces(vec3 c){
      const mat3 I = mat3(vec3(0.59719, 0.07600, 0.02840), vec3(0.35458, 0.90834, 0.13383), vec3(0.04823, 0.01566, 0.83777));
      const mat3 O = mat3(vec3(1.60475, -0.10208, -0.00327), vec3(-0.53108, 1.10813, -0.07276), vec3(-0.07367, -0.00605, 1.07602));
      c *= espo / 0.6; c = I * c; c = RRTAndODTFit(c); c = O * c; return clamp(c, 0.0, 1.0); }
    vec3 srgb(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c)); }
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    float prof(vec2 uv){ float z = texture2D(tProf, uv).x * 2.0 - 1.0; return 2.0 * vicino * lontano / (lontano + vicino - z * (lontano - vicino)); }
    // bordo: salto di profondità (relativo) o di normale tra il punto e i 4 vicini a distanza d
    float bordo(vec2 uv, vec2 d){
      vec4 n0 = texture2D(tNorm, uv); float z0 = prof(uv), e = 0.0;
      vec2 o[4]; o[0] = vec2(d.x, 0.0); o[1] = vec2(-d.x, 0.0); o[2] = vec2(0.0, d.y); o[3] = vec2(0.0, -d.y);
      for (int i = 0; i < 4; i++) {
        vec4 n1 = texture2D(tNorm, uv + o[i]); float z1 = prof(uv + o[i]);
        if (n0.a + n1.a < 0.5) continue;                                   // cielo con cielo: niente
        if (abs(n0.a - n1.a) > 0.5) { e = 1.0; continue; }                 // sagoma contro il cielo
        float dz = abs(z1 - z0) / min(z0, z1);
        float dn = 1.0 - dot(n0.rgb * 2.0 - 1.0, n1.rgb * 2.0 - 1.0);
        e = max(e, max(smoothstep(0.03, 0.07, dz), smoothstep(0.2, 0.45, dn)));
      }
      return e; }
    float bayer(vec2 p){ vec2 q = mod(floor(p), 4.0);
      float m[16]; m[0]=0.;m[1]=8.;m[2]=2.;m[3]=10.;m[4]=12.;m[5]=4.;m[6]=14.;m[7]=6.;m[8]=3.;m[9]=11.;m[10]=1.;m[11]=9.;m[12]=15.;m[13]=7.;m[14]=13.;m[15]=5.;
      int k = int(q.y * 4.0 + q.x); float v = 0.0; for (int i = 0; i < 16; i++) if (i == k) v = m[i]; return v / 16.0 - 0.47; }
    void main(){
      vec2 uv = vUv, px = vec2(1.0) / res;
      if (stile == 2) { vec2 g = res / pixel; uv = (floor(vUv * g) + 0.5) / g; px = vec2(pixel) / res; }   // pixel grossi
      vec3 c = texture2D(tScena, uv).rgb;
      if (stile == 2) {                                                     // media dentro il pixel grosso: niente sgranature
        vec2 q = px * 0.3;
        c = (c + texture2D(tScena, uv + vec2(q.x, q.y)).rgb + texture2D(tScena, uv + vec2(-q.x, q.y)).rgb
               + texture2D(tScena, uv + vec2(q.x, -q.y)).rgb + texture2D(tScena, uv - q).rgb) / 5.0; }
      c += (texture2D(tB1, uv).rgb * 0.6 + texture2D(tB2, uv).rgb * 0.8) * bloom;
      c = srgb(aces(c));
      float ogg = stile > 0 ? texture2D(tNorm, uv).a : 0.0;
      if (stile > 0 && ogg > 0.5) {                                        // luce a bande nette (solo sugli oggetti, non sul cielo)
        float l0 = luma(c), q = (floor(l0 * bande) + smoothstep(0.42, 0.58, fract(l0 * bande))) / bande;
        c *= mix(1.0, (q + 0.08) / (l0 + 0.08), stile == 1 ? 1.0 : 0.7);
        c = mix(vec3(luma(c)), c, 1.15);                                    // colori più pieni, da cartone
      }
      if (stile > 0) {
        float e = bordo(uv, px * (stile == 1 ? spessore : 1.0));
        c = mix(c, c * 0.22 * vec3(0.95, 0.9, 1.05), e * 0.92);            // contorno: il colore stesso, molto scurito
      }
      float l = luma(c);
      c = mix(vec3(l), c, sat);                                                       // un filo meno saturo
      c += (1.0 - smoothstep(0.0, 0.55, l)) * freddo * vec3(-0.025, 0.004, 0.035);   // ombre appena fredde
      c += smoothstep(0.35, 1.0, l) * caldo * vec3(0.045, 0.018, -0.04);              // luci calde
      c = mix(c, c * c * (3.0 - 2.0 * c), curva);                                      // curva a S
      c = c * (1.0 - nero) + nero * vec3(0.55, 0.5, 0.58);                             // nero sollevato (pellicola)
      vec2 q = (vUv - 0.5) * vec2(1.0, 0.85); c *= 1.0 - vignetta * smoothstep(0.28, 0.78, length(q));
      if (stile == 2) {                                                     // palette ridotta col retino (sui pixel grossi)
        float L = 8.0; c = floor(c * L + 0.5 + bayer(vUv * res / pixel) * 0.35) / L;   // retino leggero: solo nei passaggi
      } else {
        vec2 gp = floor(vUv * res / 3.0);                                   // grana a chicchi di ~3 px (regge la compressione)
        c += (h(gp + fract(tempo * 7.13) * 91.7) - 0.5) * grana;
      }
      gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0); }`,
  { tScena: { value: null }, tB1: { value: null }, tB2: { value: null }, tNorm: { value: null }, tProf: { value: null },
    stile: { value: 0 }, vicino: { value: 0.1 }, lontano: { value: 500 }, spessore: { value: 2 }, pixel: { value: 5 }, bande: { value: 3 }, espo: { value: 1 }, res: { value: new THREE.Vector2() }, tempo: { value: 0 },
    bloom: { value: 0 }, caldo: { value: 0 }, freddo: { value: 0 }, nero: { value: 0 }, sat: { value: 1 }, curva: { value: 0 }, vignetta: { value: 0 }, grana: { value: 0 } });

  const passa = (m, dest) => { quad.material = m; renderer.setRenderTarget(dest); renderer.render(sc, ortho); };
  function prepara() {
    renderer.getDrawingBufferSize(dim);
    if (scena && scena.width === dim.x && scena.height === dim.y) return;
    [scena, nrm, ...liv.flat()].forEach((r) => r && r.dispose());
    scena = rt(dim.x, dim.y, 4);
    nrm = new THREE.WebGLRenderTarget(dim.x, dim.y, { depthTexture: new THREE.DepthTexture(dim.x, dim.y, THREE.UnsignedIntType) });
    liv = [4, 8].map((f) => [rt(Math.ceil(dim.x / f), Math.ceil(dim.y / f)), rt(Math.ceil(dim.x / f), Math.ceil(dim.y / f))]);
  }
  return {
    render(scene, cam, t = 0) {
      prepara();
      const P = { ...POST_BASE, ...(scene.userData.post || {}) };
      const tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping;   // il tone mapping lo fa lo shader finale
      renderer.setRenderTarget(scena); renderer.clear(); renderer.render(scene, cam);
      const stile = { film: 0, fumetto: 1, pixel: 2 }[P.stile || opz.stile || 'film'] ?? 0;
      if (stile) {                                   // normali + profondità, senza cielo, nebbia e particelle
        const bg = scene.background, fog = scene.fog, nascosti = [];
        scene.traverse((o) => { if ((o.isPoints || o.isSprite || o.isLine) && o.visible) { o.visible = false; nascosti.push(o); } });
        scene.background = null; scene.fog = null; scene.overrideMaterial = mNorm;
        const cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha();
        renderer.setClearColor(0x000000, 0); renderer.setRenderTarget(nrm); renderer.clear(); renderer.render(scene, cam);
        renderer.setClearColor(cc, ca); scene.overrideMaterial = null; scene.background = bg; scene.fog = fog;
        nascosti.forEach((o) => { o.visible = true; });
      }
      let src = scena.texture;
      liv.forEach(([a, b], k) => {
        if (k === 0) { mLuce.uniforms.t.value = src; mLuce.uniforms.soglia.value = P.soglia; passa(mLuce, a); }
        else { mSfoca.uniforms.t.value = liv[k - 1][0].texture; mSfoca.uniforms.dir.value.set(0, 0); passa(mSfoca, a); }
        for (let i = 0; i < 2; i++) {
          mSfoca.uniforms.t.value = a.texture; mSfoca.uniforms.dir.value.set(1 / a.width, 0); passa(mSfoca, b);
          mSfoca.uniforms.t.value = b.texture; mSfoca.uniforms.dir.value.set(0, 1 / a.height); passa(mSfoca, a);
        }
      });
      const u = mFine.uniforms;
      u.tScena.value = scena.texture; u.tB1.value = liv[0][0].texture; u.tB2.value = liv[1][0].texture;
      u.stile.value = stile; u.tNorm.value = nrm.texture; u.tProf.value = nrm.depthTexture;
      u.vicino.value = cam.near; u.lontano.value = cam.far;
      u.spessore.value = P.spessore ?? Math.max(2, dim.y / 640); u.pixel.value = P.pixel ?? Math.round(dim.y / 384); u.bande.value = P.bande ?? 3;
      u.espo.value = renderer.toneMappingExposure * (P.esposizione ?? 1); u.res.value.copy(dim); u.tempo.value = t;
      for (const k of ['bloom', 'caldo', 'freddo', 'nero', 'sat', 'curva', 'vignetta', 'grana']) u[k].value = P[k];
      if (stile === 2) u.vignetta.value = P.vignetta * 0.5;
      passa(mFine, null);
      renderer.toneMapping = tm;
    },
  };
}
