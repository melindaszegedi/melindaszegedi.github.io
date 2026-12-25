// The look: stained cells under a fluorescence microscope. Everything glows on black.
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

export const TIME = { value: 0 };
export const INK = '#020309';
const TAU = Math.PI * 2;

const NOISE = `float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;

// ───────────────────────── stains
const VERT = `uniform float uTime, uWob; varying vec3 vN, vV, vCol, vL; varying float vUp;
${NOISE}
void main(){
  float seed = 0.;
  #ifdef USE_INSTANCING
    seed = float(gl_InstanceID) * 7.31;
  #endif
  vec3 p = position;
  if (uWob > 0.) p += normal * (vn(p * 1.7 + vec3(uTime * .55 + seed)) - .5) * uWob;
  vec4 w = vec4(p, 1.); vec3 n = normal;
  #ifdef USE_INSTANCING
    w = instanceMatrix * w; n = mat3(instanceMatrix) * n;
  #endif
  vec4 mv = modelViewMatrix * w;
  vN = normalize(normalMatrix * n); vV = normalize(-mv.xyz); vUp = normalize(mat3(modelMatrix) * n).y;
  vCol = vec3(1.);
  #ifdef USE_INSTANCING_COLOR
    vCol = instanceColor;
  #endif
  vL = position + seed;
  gl_Position = projectionMatrix * mv;
}`;
const FRAG = `uniform vec3 uColor, uMarker; uniform float uFill, uRim, uPow, uFlash, uEdge, uTime; varying vec3 vN, vV, vCol, vL; varying float vUp;
${NOISE}
void main(){
  vec3 n = normalize(vN), c = uColor * vCol;
  float rim = pow(1. - abs(dot(n, normalize(vV))), uPow), k;
  #ifdef NUCLEUS
    float a = vn(vL * 4.5 + uTime * .05), b = vn(vL * 10. - uTime * .03), chrom = .3 + .7 * smoothstep(.25, .85, a * .65 + b * .35);
    c = mix(c, uMarker, smoothstep(.4, .75, b) * .7);
    k = uFill * chrom + rim * uRim * (.5 + .5 * chrom) + uFlash;
  #else
    k = uFill + rim * uRim + uFlash;
  #endif
  #ifdef SOLID
    k = k * (.7 + .3 * vUp) + smoothstep(.08, .6, length(fwidth(n))) * uEdge; // bevels light up like tubes
  #endif
  gl_FragColor = vec4(c * k, 1.);
}`;
// stain(): see-through light, for membranes. solid: true makes it hide what is behind.
export function stain(color, { fill = 0.08, rim = 1.2, pow = 2.2, wob = 0, solid = false, edge = 0, marker = null } = {}) {
  const defines = {}; if (solid) defines.SOLID = ''; if (marker) defines.NUCLEUS = '';
  return new THREE.ShaderMaterial({
    defines, vertexShader: VERT, fragmentShader: FRAG,
    uniforms: { uColor: { value: new THREE.Color(color) }, uMarker: { value: new THREE.Color(marker || color) }, uFill: { value: fill }, uRim: { value: rim }, uPow: { value: pow }, uWob: { value: wob }, uEdge: { value: edge }, uFlash: { value: 0 }, uTime: TIME },
    transparent: !solid, depthWrite: solid, blending: solid ? THREE.NormalBlending : THREE.AdditiveBlending,
  });
}
export const light = (color, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });

// Blender colours, pushed to neon. Greys and blacks take the zone's colour.
export function neon(hex, zone) {
  const c = new THREE.Color(hex), h = c.getHSL({}, THREE.SRGBColorSpace);
  if (h.l < 0.25) return { color: new THREE.Color(zone).multiplyScalar(0.3), fill: 0.12 };
  if (h.s < 0.3 || h.l > 0.93) return { color: new THREE.Color(zone).lerp(new THREE.Color('#fff'), 0.3).multiplyScalar(0.6), fill: 0.07 };
  return { color: new THREE.Color().setHSL(h.h, 1, 0.6, THREE.SRGBColorSpace), fill: 0.26 };
}

// ───────────────────────── what a cell is made of
export function dressCell(id, color, group) {
  const skin = stain(color, { fill: 0.055, rim: 1.15, pow: 2.1, wob: 0.09 });
  group.traverse((o) => {
    if (!o.isMesh) return; const { kind, hex } = o.userData;
    if (kind === 'jelly') o.material = skin;
    else if (kind === 'halo') o.material = stain('#ff7ad9', { fill: 0.02, rim: 0.8, pow: 3, wob: 0.1 });
    else if (kind === 'nucleus') o.material = stain('#3560ff', { fill: 0.6, rim: 0.4, pow: 1.5, marker: new THREE.Color(color).lerp(new THREE.Color('#4a6bff'), 0.55) });
    else if (kind === 'nucleolus') o.material = stain('#6f95ff', { fill: 0.3, rim: 0.35 });
    else o.material = stain(neon(hex, color).color, { fill: 0.5, rim: 0.6 });
  });
  return skin;
}

// ───────────────────────── tissue floor, fibres, floating dust
export function backdrop(scene, R0, { coarse, rand, fibres = 300, dust: N = coarse ? 1200 : 2400, edge = null }) {
  const floor = new THREE.Mesh(new THREE.CircleGeometry(R0 + 170, 96), new THREE.ShaderMaterial({
    uniforms: { uTime: TIME, uR: { value: R0 }, uEdge: { value: edge ? new THREE.Color(edge) : new THREE.Vector3(0.5, 0.22, 1) } }, depthWrite: false,
    vertexShader: 'varying vec2 p; void main(){ vec4 w = modelMatrix * vec4(position, 1.); p = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float uTime, uR; uniform vec3 uEdge; varying vec2 p; ${NOISE}
      float fbm(vec3 q){ float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * vn(q); q *= 2.03; a *= .5; } return s; }
      void main(){
        float r = length(p), inside = 1. - smoothstep(uR - 2., uR + 7., r);
        float n = fbm(vec3(p * .045, uTime * .02)), m = fbm(vec3(p * .11 + 7., uTime * .03)), b = smoothstep(.6, .88, fbm(vec3(p * .17, 3.)));
        vec3 c = vec3(.003, .004, .012) + (vec3(.008, .014, .045) * n * 1.4 + vec3(.018, .003, .024) * smoothstep(.5, .85, m) + vec3(0., .02, .055) * b) * inside;
        c += uEdge * exp(-pow((r - uR) / 2.6, 2.)) * .16;
        gl_FragColor = vec4(c * mix(.45, 1., inside), 1.);
      }`,
  }));
  floor.rotation.x = -Math.PI / 2; floor.renderOrder = -1; scene.add(floor);

  const pos = [], col = [], A = new THREE.Color('#c23aa0'), B = new THREE.Color('#2b86e0');
  for (let i = 0; i < fibres; i++) {
    let x, z; do { x = rand(-R0, R0); z = rand(-R0, R0); } while (x * x + z * z > (R0 - 4) ** 2);
    let a = rand(0, TAU); const n = Math.floor(rand(8, 26)), y = rand(0.05, 0.5), c = (rand(0, 1) < 0.65 ? A : B).clone().multiplyScalar(rand(0.18, 0.5));
    for (let s = 0; s < n; s++) { const X = x + Math.cos(a) * 1.3, Z = z + Math.sin(a) * 1.3; if (X * X + Z * Z > (R0 - 3) ** 2) break; pos.push(x, y, z, X, y, Z); col.push(c.r, c.g, c.b, c.r, c.g, c.b); x = X; z = Z; a += rand(-0.32, 0.32); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  scene.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })));

  const dp = new Float32Array(N * 3), dc = new Float32Array(N * 3), ds = new Float32Array(N), pal = ['#46ff8f', '#ff5ce1', '#58b8ff', '#ffe14f', '#ff8f3d', '#ab8cff'].map((c) => new THREE.Color(c));
  for (let i = 0; i < N; i++) { const r = Math.sqrt(rand(0, 1)) * (R0 - 2), a = rand(0, TAU), c = pal[Math.floor(rand(0, 5.99))], k = rand(0.1, 0.4); dp.set([r * Math.cos(a), rand(0.4, 7), r * Math.sin(a)], i * 3); dc.set([c.r * k, c.g * k, c.b * k], i * 3); ds[i] = rand(0.12, 0.34); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3)); dg.setAttribute('aCol', new THREE.BufferAttribute(dc, 3)); dg.setAttribute('aSize', new THREE.BufferAttribute(ds, 1));
  const px = { value: 1 }, dust = new THREE.Points(dg, new THREE.ShaderMaterial({
    uniforms: { uTime: TIME, px }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'attribute vec3 aCol; attribute float aSize; uniform float uTime, px; varying vec3 c; void main(){ vec3 p = position; float h = p.x * 3.1 + p.z * 1.7; p += vec3(sin(uTime * .3 + h), sin(uTime * .5 + h * 1.7) * .5, cos(uTime * .27 + h)) * .9; vec4 mv = modelViewMatrix * vec4(p, 1.); gl_PointSize = max(1., aSize * px / -mv.z); c = aCol; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'varying vec3 c; void main(){ float a = smoothstep(.5, 0., length(gl_PointCoord - .5)); gl_FragColor = vec4(c * a * a * 1.6, 1.); }',
  }));
  dust.frustumCulled = false; scene.add(dust);
  return { resize: (h, fov) => { px.value = (h * 0.5) / Math.tan((fov * Math.PI) / 360); } };
}
// words lying on the tissue
export function floorText(scene, text, x, z, { size = 3, color = '#fff', opacity = 0.3 } = {}) {
  const c = document.createElement('canvas'), k = c.getContext('2d'), font = '400 120px Audiowide, Arial, sans-serif';
  k.font = font; const w = (c.width = Math.ceil(k.measureText(text).width) + 40); c.height = 170;
  k.font = font; k.fillStyle = color; k.textBaseline = 'middle'; k.fillText(text, 20, 90);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry((size * w) / 120, (size * 170) / 120), Object.assign(light('#fff', opacity), { map }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, 0.04, z); scene.add(m); return m;
}
// the glowing ring a landmark stands in; uHot sends pulses out while you are near
export function disc(color) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(6.6, 64), new THREE.ShaderMaterial({
    uniforms: { uC: { value: new THREE.Color(color) }, uHot: { value: 0 }, uTime: TIME }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 u; void main(){ u = position.xy / 6.6; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform vec3 uC; uniform float uHot, uTime; varying vec2 u; void main(){ float r = length(u), a = .05 * (1. - r) + smoothstep(.93, .975, r) * smoothstep(1., .975, r) * .75; a += uHot * (.24 * exp(-pow((r - fract(uTime * .5)) * 8., 2.)) + .035); gl_FragColor = vec4(uC * a, 1.); }',
  }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.05; return m;
}
// soft pool of light under the player
export function pool(color) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.ShaderMaterial({
    uniforms: { uC: { value: new THREE.Color(color) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 u; void main(){ u = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform vec3 uC; varying vec2 u; void main(){ float r = length(u) * 2.; gl_FragColor = vec4(uC * .22 * exp(-r * r * 9.) * smoothstep(1., .8, r), 1.); }',
  }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.06; return m;
}

// ───────────────────────── bloom, vignette and output in one pass
const FS = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const pass = (uniforms, fragmentShader, extra) => new FullScreenQuad(new THREE.ShaderMaterial({ uniforms, vertexShader: FS, fragmentShader, depthTest: false, depthWrite: false, ...extra }));
export class Bloom extends Pass {
  constructor(strength = 0.74, threshold = 0.14) {
    super(); this.mips = [];
    this.down = pass({ t: { value: null }, px: { value: new THREE.Vector2() }, cut: { value: 0 } }, `uniform sampler2D t; uniform vec2 px; uniform float cut; varying vec2 u;
      vec3 s(float x, float y){ return min(texture2D(t, u + vec2(x, y) * px).rgb, vec3(6.)); }
      void main(){ vec3 c = s(0., 0.) * .125 + (s(-2., -2.) + s(2., -2.) + s(-2., 2.) + s(2., 2.)) * .03125 + (s(0., -2.) + s(-2., 0.) + s(2., 0.) + s(0., 2.)) * .0625 + (s(-1., -1.) + s(1., -1.) + s(-1., 1.) + s(1., 1.)) * .125;
        if (cut > 0.) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(cut, cut * 2.5, l); } gl_FragColor = vec4(c, 1.); }`);
    this.up = pass({ t: { value: null }, px: { value: new THREE.Vector2() }, k: { value: 1 } }, `uniform sampler2D t; uniform vec2 px; uniform float k; varying vec2 u;
      vec3 s(float x, float y){ return texture2D(t, u + vec2(x, y) * px).rgb; }
      void main(){ gl_FragColor = vec4((s(0., 0.) * 4. + (s(-1., 0.) + s(1., 0.) + s(0., -1.) + s(0., 1.)) * 2. + s(-1., -1.) + s(1., -1.) + s(-1., 1.) + s(1., 1.)) / 16. * k, 1.); }`, { blending: THREE.AdditiveBlending, transparent: true });
    this.out = pass({ t: { value: null }, b: { value: null }, k: { value: strength } }, `uniform sampler2D t, b; uniform float k; varying vec2 u;
      void main(){ vec3 c = texture2D(t, u).rgb + texture2D(b, u).rgb * k; vec2 q = (u - vec2(.5, .54)) * vec2(1.15, 1.); c *= 1. - .62 * smoothstep(.3, .8, length(q));
        c = mix(c, 1. - exp(-c * 1.25), .55); gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
        gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 200.; }`);
    this.threshold = threshold;
  }
  setSize(w, h) {
    this.mips.forEach((m) => m.dispose()); this.mips = [];
    for (let i = 0; i < 6; i++) { w = Math.max(2, Math.round(w / 2)); h = Math.max(2, Math.round(h / 2)); this.mips.push(new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false })); }
  }
  render(r, write, read) {
    const auto = r.autoClear, M = this.mips, D = this.down.material.uniforms, U = this.up.material.uniforms, O = this.out.material.uniforms; r.autoClear = false;
    let src = read; M.forEach((m, i) => { D.t.value = src.texture; D.px.value.set(1 / src.width, 1 / src.height); D.cut.value = i ? 0 : this.threshold; r.setRenderTarget(m); this.down.render(r); src = m; });
    for (let i = M.length - 1; i > 0; i--) { U.t.value = M[i].texture; U.px.value.set(1 / M[i].width, 1 / M[i].height); U.k.value = 0.68; r.setRenderTarget(M[i - 1]); this.up.render(r); }
    O.t.value = read.texture; O.b.value = M[0].texture; r.setRenderTarget(this.renderToScreen ? null : write); this.out.render(r); r.autoClear = auto;
  }
}
