// PRESET blocchi — post-produzione "da film" del 3D (Antonio 2026-12-01, studio del reel Roblox di @doom_scroll707:
// "miglioramento stile roblox con effetti luce, ombre e dettagli"; scrittura/studi/2026-12-01-roblox-luce-e-suoni.md).
//   const post = creaPost(THREE, renderer); post.render(scene, cam, t)   al posto di renderer.render(scene, cam)
// La scena si disegna in HDR (HalfFloat, MSAA 4x) senza tone mapping; poi uno shader a schermo intero fa:
//   bagliore (bloom: le parti più luminose sbavano, su due livelli di sfocatura), ACES come three.js,
//   grading (luci calde, ombre appena fredde, nero sollevato, saturazione un filo giù, curva a S), vignetta, grana.
// I valori per set stanno in scene.userData.post (li mette ambienti.js con l'ora del giorno), sennò POST_BASE.
// Tutto codice nostro: nessun addon esterno.

export const POST_BASE = { bloom: 0.55, soglia: 0.8, caldo: 0.6, freddo: 0.4, nero: 0.025, sat: 1.04, curva: 0.32, vignetta: 0.38, grana: 0.028, esposizione: 1.12 };

const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

const LUMA = 'float luma(vec3 c){ return dot(c, vec3(0.2126, 0.7152, 0.0722)); }';

export function creaPost(THREE, renderer) {
  const dim = new THREE.Vector2();
  const rt = (w, h, campioni = 0) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: campioni, depthBuffer: campioni > 0 });
  let scena = null, liv = [];
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  const sc = new THREE.Scene(); sc.add(quad); quad.frustumCulled = false;
  const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const mat = (frag, uniforms) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false });

  // 1) parti luminose (ginocchio morbido), già rimpicciolite
  const mLuce = mat(`${LUMA} uniform sampler2D t; uniform float soglia; varying vec2 vUv;
    void main(){ vec3 c = texture2D(t, vUv).rgb; float l = luma(c); float k = smoothstep(soglia, soglia * 1.6 + 0.1, l);
      gl_FragColor = vec4(c * k, 1.0); }`, { t: { value: null }, soglia: { value: 0.85 } });
  // 2) sfocatura gaussiana separabile a 9 campioni
  const mSfoca = mat(`uniform sampler2D t; uniform vec2 dir; varying vec2 vUv;
    void main(){ vec3 s = texture2D(t, vUv).rgb * 0.2270270;
      s += texture2D(t, vUv + dir * 1.3846153).rgb * 0.3162162; s += texture2D(t, vUv - dir * 1.3846153).rgb * 0.3162162;
      s += texture2D(t, vUv + dir * 3.2307692).rgb * 0.0702703; s += texture2D(t, vUv - dir * 3.2307692).rgb * 0.0702703;
      gl_FragColor = vec4(s, 1.0); }`, { t: { value: null }, dir: { value: new THREE.Vector2() } });
  // 3) composizione finale sullo schermo
  const mFine = mat(`${LUMA}
    uniform sampler2D tScena, tB1, tB2; uniform float espo, bloom, caldo, freddo, nero, sat, curva, vignetta, grana, tempo; uniform vec2 res;
    varying vec2 vUv;
    vec3 RRTAndODTFit(vec3 v){ vec3 a = v * (v + 0.0245786) - 0.000090537; vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081; return a / b; }
    vec3 aces(vec3 c){
      const mat3 I = mat3(vec3(0.59719, 0.07600, 0.02840), vec3(0.35458, 0.90834, 0.13383), vec3(0.04823, 0.01566, 0.83777));
      const mat3 O = mat3(vec3(1.60475, -0.10208, -0.00327), vec3(-0.53108, 1.10813, -0.07276), vec3(-0.07367, -0.00605, 1.07602));
      c *= espo / 0.6; c = I * c; c = RRTAndODTFit(c); c = O * c; return clamp(c, 0.0, 1.0); }
    vec3 srgb(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c)); }
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec3 c = texture2D(tScena, vUv).rgb + (texture2D(tB1, vUv).rgb * 0.6 + texture2D(tB2, vUv).rgb * 0.8) * bloom;
      c = srgb(aces(c));
      float l = luma(c);
      c = mix(vec3(l), c, sat);                                                       // un filo meno saturo
      c += (1.0 - smoothstep(0.0, 0.55, l)) * freddo * vec3(-0.025, 0.004, 0.035);   // ombre appena fredde
      c += smoothstep(0.35, 1.0, l) * caldo * vec3(0.045, 0.018, -0.04);              // luci calde
      c = mix(c, c * c * (3.0 - 2.0 * c), curva);                                      // curva a S
      c = c * (1.0 - nero) + nero * vec3(0.55, 0.5, 0.58);                             // nero sollevato (pellicola)
      vec2 q = (vUv - 0.5) * vec2(1.0, 0.85); c *= 1.0 - vignetta * smoothstep(0.28, 0.78, length(q));
      vec2 px = floor(vUv * res / 3.0);                                                // grana a chicchi di ~3 px (regge la compressione)
      c += (h(px + fract(tempo * 7.13) * 91.7) - 0.5) * grana;
      gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0); }`,
  { tScena: { value: null }, tB1: { value: null }, tB2: { value: null }, espo: { value: 1 }, res: { value: new THREE.Vector2() }, tempo: { value: 0 },
    bloom: { value: 0 }, caldo: { value: 0 }, freddo: { value: 0 }, nero: { value: 0 }, sat: { value: 1 }, curva: { value: 0 }, vignetta: { value: 0 }, grana: { value: 0 } });

  const passa = (m, dest) => { quad.material = m; renderer.setRenderTarget(dest); renderer.render(sc, ortho); };
  function prepara() {
    renderer.getDrawingBufferSize(dim);
    if (scena && scena.width === dim.x && scena.height === dim.y) return;
    [scena, ...liv.flat()].forEach((r) => r && r.dispose());
    scena = rt(dim.x, dim.y, 4);
    liv = [4, 8].map((f) => [rt(Math.ceil(dim.x / f), Math.ceil(dim.y / f)), rt(Math.ceil(dim.x / f), Math.ceil(dim.y / f))]);
  }
  return {
    render(scene, cam, t = 0) {
      prepara();
      const P = { ...POST_BASE, ...(scene.userData.post || {}) };
      const tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping;   // il tone mapping lo fa lo shader finale
      renderer.setRenderTarget(scena); renderer.clear(); renderer.render(scene, cam);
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
      u.espo.value = renderer.toneMappingExposure * (P.esposizione ?? 1); u.res.value.copy(dim); u.tempo.value = t;
      for (const k of ['bloom', 'caldo', 'freddo', 'nero', 'sat', 'curva', 'vignetta', 'grana']) u[k].value = P[k];
      passa(mFine, null);
      renderer.toneMapping = tm;
    },
  };
}
