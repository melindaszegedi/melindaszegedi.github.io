// The game. Words live in data.js, models are built in blender/, sound in sound.js.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { PROFILE, ZONES, PROJECTS, CELLS, FACTORS, SCIENCE } from './data.js?v=1';
import { Sound, PENTA } from './sound.js?v=2';

// ───────────────────────── helpers
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
const ease = (k, dt) => 1 - Math.exp(-k * dt);
const angLerp = (a, b, t) => a + ((((b - a + Math.PI) % TAU) + TAU) % TAU - Math.PI) * t;
let seed = 20261224;
const rng = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const R = (a, b) => a + rng() * (b - a);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches, coarse = matchMedia('(pointer: coarse)').matches;

const WORLD_R = 90;           // radius of the big cell membrane
const ESCAPE_R = WORLD_R + 9; // this far out, you get teleported
const PS = 1.6;               // the player is this much bigger than its neighbours
const IDS = Object.keys(CELLS), IMMUNE = IDS.filter((k) => CELLS[k].from);
{
  let i = 0;
  for (const p of PROJECTS) {
    if (p.pos) [p.x, p.z] = p.pos;
    else { const r = i++ % 2 ? 66 : 50, a = (p.angle * Math.PI) / 180; p.x = r * Math.sin(a); p.z = -r * Math.cos(a); }
    p.color = ZONES[p.zone].color;
  }
}

const KEY = 'ms-organoid-v1';
let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const visited = new Set((saved.visited || []).filter((id) => PROJECTS.some((p) => p.id === id))), found = new Set((saved.found || []).filter((k) => CELLS[k]));
found.add('ipsc');
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify({ visited: [...visited], found: [...found] })); } catch {} };

// ───────────────────────── interface
let started = false, cardFor = null, dismissed = null, noteT = 0;
const fate = { cur: 'ipsc', s: {}, goal: null, kills: 0 };
const clearScores = () => { for (const k of IDS) fate.s[k] = 0; }; clearScores();

function note(title, text = '', ms = 3600) {
  const n = $('#note'); n.innerHTML = `<b>${esc(title)}</b>${esc(text)}`; n.classList.add('on');
  clearTimeout(noteT); noteT = setTimeout(() => n.classList.remove('on'), ms);
}
const leader = () => IDS.reduce((a, k) => (fate.s[k] > fate.s[a] ? k : a), 'ipsc');
function renderMe() {
  const C = CELLS[fate.cur], open = fate.cur === 'ipsc' || fate.cur === 'hsc', top = leader(), pct = open ? fate.s[top] : 0;
  $('#who').textContent = C.name; $('#face img').src = `assets/cells/${fate.cur}.webp`;
  document.documentElement.style.setProperty('--c', pct ? CELLS[top].color : C.color);
  $('#face .p').style.strokeDasharray = `${open ? pct : 100} 100`;
  const goal = fate.goal && fate.goal !== fate.cur ? CELLS[fate.goal].name : '';
  $('#sub').textContent = goal ? `Next: ${goal}` : pct ? `${Math.round(pct)}% ${CELLS[top].name.toLowerCase()}` : C.prey ? `${fate.kills} cleared` : fate.cur === 'hsc' ? 'Find cytokines' : open ? 'Find molecules' : `${visited.size} of ${PROJECTS.length} found`;
  $('#reset').hidden = fate.cur === 'ipsc' && !pct;
  $('#act').hidden = false; $('#act span').textContent = C.act;
}
const linksHTML = (l) => (l?.length ? `<div class="links">${l.map((x) => `<a href="${esc(x.url)}"${x.url.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${esc(x.label)}</a>`).join('')}</div>` : '');
const linksOf = (p) => (p.profile ? (p.id === 'contact' ? [...PROFILE.links].reverse() : PROFILE.links) : p.links);
const card = $('#card');
function openCard(p) {
  if (cardFor === p) return;
  cardFor = p;
  card.innerHTML = `<button class="x" aria-label="Close"></button><h2>${esc(p.title)}</h2>${p.when ? `<p class="when">${esc(p.when)}</p>` : ''}<p class="sum">${esc(p.summary)}</p>${p.more ? `<details><summary>Details</summary><ul>${p.more.map((m) => `<li>${esc(m)}</li>`).join('')}</ul></details>` : ''}${linksHTML(linksOf(p))}`;
  card.classList.add('on'); card.inert = false; card.scrollTop = 0;
  if (!visited.has(p.id)) {
    visited.add(p.id); persist(); renderMe();
    Sound.tone(PENTA[3], 0.35, 'triangle', 0.1); Sound.tone(PENTA[5], 0.4, 'triangle', 0.08, 0.08);
    if (visited.size === PROJECTS.length) setTimeout(() => note('You found everything', 'Thanks for swimming by.', 6000), 900);
  }
}
function closeCard() { if (cardFor) { card.classList.remove('on'); card.inert = true; cardFor = null; } }
card.addEventListener('click', (e) => { if (e.target.closest('.x')) { dismissed = cardFor; closeCard(); $('#scene').focus(); } });

$('#projects .body').innerHTML = Object.entries(ZONES).map(([k, z]) => `<h3 style="--c:color-mix(in srgb,${z.color} 72%,#1d1040)">${esc(z.name)}</h3>` + PROJECTS.filter((p) => p.zone === k).map((p) => `<article class="row"><h4>${esc(p.id === 'about' ? p.label : p.title)}</h4><p>${esc(p.summary)}</p><button class="go" data-go="${p.id}">Visit</button>${linksHTML(linksOf(p))}</article>`).join('')).join('');
function renderCells() {
  const grid = (ids) => `<div class="cellgrid">${ids.map((k) => `<button data-cell="${k}" class="${found.has(k) ? '' : 'new'}${k === fate.cur ? ' cur' : ''}"><img src="assets/cells/${k}.webp" alt="" loading="lazy"><b>${esc(CELLS[k].name)}</b>${esc(CELLS[k].recipe)}</button>`).join('')}</div>`;
  $('#cells .body').innerHTML = grid(IDS.filter((k) => !CELLS[k].from)) + `<h3 style="--c:#1d1d1f">Immune cells, from a blood stem cell</h3>` + grid(IMMUNE);
}
$('#papers .body').innerHTML = SCIENCE.map((s) => `<section class="paper"><b>${esc(CELLS[s.cell].name)}</b> ${esc(s.why)}<ul>${s.refs.map((r) => `<li>${esc(r.authors)} (${r.year}). <a href="${esc(r.url || 'https://doi.org/' + r.doi)}" target="_blank" rel="noopener">${esc(r.title)}</a>. ${esc(r.journal)}.</li>`).join('')}</ul></section>`).join('');

const anyDialog = () => !!document.querySelector('dialog[open]');
const outside = (e) => { const r = e.target.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };
function openDialog(id) { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); if (id === 'cells') renderCells(); keys.clear(); $('#' + id).showModal(); }
document.addEventListener('click', (e) => {
  const o = e.target.closest('[data-open]'); if (o) return openDialog(o.dataset.open);
  if (e.target.closest('[data-close]') || (e.target.tagName === 'DIALOG' && outside(e))) return e.target.closest('dialog').close();
  const go = e.target.closest('[data-go]'); if (go) { go.closest('dialog').close(); if (ready) { start(); swimTo(PROJECTS.find((p) => p.id === go.dataset.go)); } return; }
  const c = e.target.closest('[data-cell]'); if (c) { c.closest('dialog').close(); if (ready) { start(); setGoal(c.dataset.cell); } }
});
document.querySelectorAll('dialog').forEach((d) => d.addEventListener('close', () => started && !anyDialog() && $('#scene').focus()));
$('#hud').addEventListener('click', (e) => { if (e.detail && started && !anyDialog()) $('#scene').focus(); });
$('#sound').onclick = () => { const on = !Sound.on; if (on) Sound.init(); Sound.set(on); $('#sound').setAttribute('aria-pressed', on); };

// ───────────────────────── renderer
const canvas = $('#scene');
let ready = false, renderer;
const keys = new Set();
const fail = (msg) => { $('#play').textContent = msg; $('#play').disabled = false; $('#play').onclick = () => openDialog('projects'); };
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { fail('Show the projects'); throw e; }
let fancy = !coarse;
const pixelRatio = () => Math.min(devicePixelRatio || 1, fancy ? 1.75 : 1.25);
renderer.setPixelRatio(pixelRatio()); renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.02;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const OUTSIDE = new THREE.Color('#3A2A66');
const scene = new THREE.Scene(); scene.background = OUTSIDE;
const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.55;
const camera = new THREE.PerspectiveCamera(34, innerWidth / innerHeight, 1, 420);
scene.add(new THREE.HemisphereLight('#ffffff', '#f3c9e6', 1.15));
const sun = new THREE.DirectionalLight('#fff4e4', 2.5), SUN = V(-16, 34, 15);
sun.castShadow = true; sun.shadow.mapSize.setScalar(coarse ? 1024 : 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.06; sun.shadow.radius = 5;
Object.assign(sun.shadow.camera, { left: -44, right: 44, top: 40, bottom: -40, near: 1, far: 110 });
scene.add(sun, sun.target);

// a gentle tilt-shift, so the tissue looks like a miniature
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(innerWidth, innerHeight, { type: THREE.HalfFloatType, samples: 4 }));
composer.addPass(new RenderPass(scene, camera));
const tilt = [[1, 0], [0, 1]].map(([x, y]) => {
  const p = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, d: { value: new THREE.Vector2(x, y) }, px: { value: new THREE.Vector2(1, 1) }, amt: { value: 1 } },
    vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 d, px; uniform float amt; varying vec2 u;
      void main(){ float k = smoothstep(.2, .56, abs(u.y - .47)) * 3.2 * amt; vec4 c = texture2D(tDiffuse, u) * .2; 
      if (k < .05) { gl_FragColor = texture2D(tDiffuse, u); return; }
      vec2 s = d * px * k; c += (texture2D(tDiffuse, u + s) + texture2D(tDiffuse, u - s)) * .17 + (texture2D(tDiffuse, u + s*2.) + texture2D(tDiffuse, u - s*2.)) * .13 + (texture2D(tDiffuse, u + s*3.) + texture2D(tDiffuse, u - s*3.)) * .1; gl_FragColor = c; }`,
  }); composer.addPass(p); return p;
});
composer.addPass(new OutputPass());

// ───────────────────────── materials
const TIME = { value: 0 };
const NOISE = `float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
// see-through in the middle, denser at the rim, wobbling
function jelly(color, { thin = 0.42, wob = 0.07, rough = 0.16 } = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: rough, clearcoat: 0.7, clearcoatRoughness: 0.12, transparent: true });
  m.userData = { flash: { value: 0 }, thin: { value: thin } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uTime: TIME, uFlash: m.userData.flash, uThin: m.userData.thin });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float uTime;\n${NOISE}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float sd = 0.;
        #ifdef USE_INSTANCING
          sd = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z;
        #endif
        transformed += objectNormal * (vn(position * 1.5 + vec3(uTime * .7 + sd)) - .5) * ${wob.toFixed(3)} * 2.;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uFlash, uThin;')
      .replace('#include <opaque_fragment>', `float fr = pow(1. - abs(dot(normalize(vNormal), normalize(vViewPosition))), 1.4);
        outgoingLight += diffuseColor.rgb * (fr * .22 + uFlash);
        diffuseColor.a = clamp(mix(uThin, 1., fr) + uFlash * .4 + dot(outgoingLight, vec3(.33)) * step(1.1, max(outgoingLight.r, outgoingLight.g)) * .3, 0., 1.);
        #include <opaque_fragment>`);
  };
  return m;
}
const mats = new Map();
function tune(mesh) {
  // undo the compression, so one unit is one unit everywhere
  const g = mesh.geometry.clone();
  for (const k of ['position', 'normal']) { const a = g.attributes[k], f = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) f.set([a.getX(i), a.getY(i), a.getZ(i)], i * 3); g.setAttribute(k, new THREE.BufferAttribute(f, 3)); }
  mesh.updateMatrix(); g.applyMatrix4(mesh.matrix); mesh.geometry = g; mesh.position.set(0, 0, 0); mesh.quaternion.identity(); mesh.scale.set(1, 1, 1);
  const n = mesh.material.name, kind = n.split('|')[0];
  if (!mats.has(n)) {
    const src = mesh.material; let m = src;
    if (kind === 'jelly') m = jelly(src.color);
    else if (kind === 'halo') { m = jelly(src.color, { thin: 0.1, wob: 0.1 }); m.depthWrite = false; }
    else if (kind === 'glass') { m = new THREE.MeshStandardMaterial({ color: src.color, roughness: 0.08, transparent: true, opacity: 0.32, depthWrite: false }); }
    mats.set(n, m);
  }
  mesh.material = mats.get(n);
  mesh.castShadow = kind !== 'halo' && kind !== 'glass'; mesh.receiveShadow = kind === 'solid';
  if (kind === 'halo') mesh.renderOrder = 3;
  return mesh;
}

// ───────────────────────── load
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
let cellsG, marksG, propsG, tissueTex;
try {
  const tex = new THREE.TextureLoader();
  [cellsG, marksG, propsG, tissueTex] = await Promise.all([...['cells', 'landmarks', 'props'].map((n) => loader.loadAsync(`assets/${n}.glb`)), tex.loadAsync('assets/tissue.webp')]);
} catch (e) { fail('Show the projects'); throw e; }
for (const g of [cellsG, marksG, propsG]) { const ms = []; g.scene.traverse((o) => o.isMesh && ms.push(o)); ms.forEach(tune); }
// several objects of one model: collect geometry and material by name
const prop = (name) => { const o = propsG.scene.getObjectByName(name); return o.isMesh ? [o] : o.children.filter((c) => c.isMesh); };
function instanced(name, n, { shadow = true, material = null } = {}) {
  const parts = prop(name).map((o) => { const m = new THREE.InstancedMesh(o.geometry, material || o.material, n); m.castShadow = shadow; m.receiveShadow = false; m.frustumCulled = false; scene.add(m); return m; });
  return { parts, set(i, m) { for (const p of parts) p.setMatrixAt(i, m); }, color(i, c) { for (const p of parts) p.setColorAt(i, c); }, dirty(c) { for (const p of parts) { p.instanceMatrix.needsUpdate = true; if (c && p.instanceColor) p.instanceColor.needsUpdate = true; } } };
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = V(), _p = V(), _e = new THREE.Euler(), _c = new THREE.Color(), UP = V(0, 1, 0);
const place = (x, y, z, ry = 0, s = 1, rx = 0, rz = 0) => _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), typeof s === 'number' ? _s.setScalar(s) : _s.copy(s));

// ───────────────────────── ground
{
  tissueTex.wrapS = tissueTex.wrapT = THREE.RepeatWrapping; tissueTex.repeat.setScalar((WORLD_R * 2) / 30); tissueTex.colorSpace = THREE.SRGBColorSpace; tissueTex.anisotropy = 8;
  const m = new THREE.MeshStandardMaterial({ map: tissueTex, roughness: 0.75, envMapIntensity: 0.5 });
  m.onBeforeCompile = (s) => { // each zone tints the tissue around it
    const z = Object.keys(ZONES).map((k) => { const ps = PROJECTS.filter((p) => p.zone === k && !p.pos); const x = ps.reduce((a, p) => a + p.x, 0) / ps.length, y = ps.reduce((a, p) => a + p.z, 0) / ps.length; return { x, y, c: new THREE.Color(ZONES[k].color) }; });
    s.uniforms.zP = { value: z.map((a) => new THREE.Vector2(a.x, a.y)) }; s.uniforms.zC = { value: z.map((a) => V(a.c.r, a.c.g, a.c.b)) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG = vec2(position.x, -position.y);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vG; uniform vec2 zP[4]; uniform vec3 zC[4];')
      .replace('#include <map_fragment>', `#include <map_fragment>
        for (int i = 0; i < 4; i++) { float k = exp(-pow(distance(vG, zP[i]) / 34., 2.)); diffuseColor.rgb *= mix(vec3(1.), mix(vec3(1.), zC[i], .34), k); }
        diffuseColor.rgb *= mix(vec3(1.), vec3(.78, .66, .92), smoothstep(${(WORLD_R - 16).toFixed(1)}, ${WORLD_R.toFixed(1)}, length(vG)));`);
  };
  const g = new THREE.Mesh(new THREE.CircleGeometry(WORLD_R, 128), m); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; scene.add(g);
  const o = new THREE.Mesh(new THREE.RingGeometry(WORLD_R - 0.5, WORLD_R + 170, 96, 1), new THREE.MeshStandardMaterial({ color: '#4A3587', roughness: 0.9 })); o.rotation.x = -Math.PI / 2; o.position.y = -0.6; o.receiveShadow = true; scene.add(o);
}

// ───────────────────────── the big membrane: a real bilayer, heads out, tails in
const lipids = (() => {
  const S = 1.5, per = Math.floor((TAU * WORLD_R) / (1.06 * S)), tiers = coarse ? 1 : 2, SECT = 14, list = [], secs = [];
  for (let t = 0; t < tiers; t++) for (const side of [1, -1]) for (let i = 0; i < per; i++) list.push({ a: ((i + (t % 2) * 0.5) / per) * TAU, side, y: 0.75 + t * 1.45, r: WORLD_R + side * 1.65, o: 0, v: 0 });
  list.forEach((l) => { l.sec = Math.floor((l.a / TAU) * SECT) % SECT; });
  const src = prop('prop_lipid');
  for (let s = 0; s < SECT; s++) {
    const own = list.filter((l) => l.sec === s), a = ((s + 0.5) / SECT) * TAU;
    const parts = src.map((o) => { const m = new THREE.InstancedMesh(o.geometry, o.material, own.length); m.castShadow = true; m.boundingSphere = new THREE.Sphere(V(Math.cos(a) * WORLD_R, 1, Math.sin(a) * WORLD_R), (WORLD_R * TAU) / SECT / 2 + 6); scene.add(m); return m; });
    own.forEach((l, i) => { l.i = i; l.parts = parts; }); secs.push({ own, parts });
  }
  const put = (l) => { // l.o parts the lipids along the membrane when something pushes through
    const a = l.a + l.o / WORLD_R; place(Math.cos(a) * l.r, l.y, Math.sin(a) * l.r, -a + (l.side > 0 ? 0 : Math.PI), S * 0.98);
    for (const p of l.parts) p.setMatrixAt(l.i, _m);
  };
  list.forEach(put);
  return { list, put, live: new Set() };
})();
function updateLipids(dt) {
  const rr = Math.hypot(P.x, P.z);
  if (rr > WORLD_R - 9) {
    const a0 = Math.atan2(P.z, P.x), gap = (P.radius + 1.5) * clamp(1 - Math.abs(rr - WORLD_R) / 7, 0, 1) * 1.5;
    for (const l of lipids.list) { const d = ((((l.a - a0 + Math.PI) % TAU) + TAU) % TAU - Math.PI) * WORLD_R; if (Math.abs(d) < 12) { l.t = Math.sign(d || 1) * gap * Math.exp(-Math.abs(d) / 4); lipids.live.add(l); } }
  }
  const dirty = new Set();
  for (const l of lipids.live) { l.v += (((l.t || 0) - l.o) * 90 - l.v * 11) * dt; l.o += l.v * dt; l.t = 0; lipids.put(l); l.parts.forEach((p) => dirty.add(p)); if (Math.abs(l.o) < 0.004 && Math.abs(l.v) < 0.02) lipids.live.delete(l); }
  dirty.forEach((p) => (p.instanceMatrix.needsUpdate = true));
}
{ // channel proteins sit in the membrane, blood cells drift outside
  const n = 9, ch = instanced('prop_channel', n); for (let i = 0; i < n; i++) { const a = ((i + 0.37) / n) * TAU; place(Math.cos(a) * WORLD_R, 1.7, Math.sin(a) * WORLD_R, -a, 1.35); ch.set(i, _m); }
}
const drift = Array.from({ length: 90 }, () => ({ a: R(0, TAU), r: R(WORLD_R + 7, WORLD_R + 48), y: R(0.6, 3), s: R(1.6, 3), w: R(0.2, 0.7), p: R(0, TAU) }));
const bloodI = instanced('prop_rbc', drift.length);

// ───────────────────────── neighbours
const neighbours = [];
{
  const LET = { x: 27, z0: -29, z1: 0 };
  const clear = (x, z, r) => !PROJECTS.some((p) => Math.hypot(x - p.x, z - p.z) < 9 + r) && !(Math.abs(x) < LET.x && z > LET.z0 && z < LET.z1) && Math.hypot(x, z - 9) > 9 + r;
  const hubs = Array.from({ length: 30 }, () => { const r = Math.sqrt(rng()) * (WORLD_R - 10), a = R(0, TAU); return [r * Math.cos(a), r * Math.sin(a)]; });
  let tries = 0; const want = coarse ? 210 : 300;
  while (neighbours.length < want && tries++ < 40000) {
    const r = R(1.2, 2.2); let x, z;
    if (rng() < 0.72) { const h = hubs[Math.floor(rng() * hubs.length)]; x = h[0] + R(-1, 1) * R(0, 10); z = h[1] + R(-1, 1) * R(0, 10); }
    else { const q = Math.sqrt(rng()) * (WORLD_R - 7), a = R(0, TAU); x = q * Math.cos(a); z = q * Math.sin(a); }
    if (Math.hypot(x, z) > WORLD_R - 6 - r || !clear(x, z, r) || neighbours.some((c) => Math.hypot(c.hx - x, c.hz - z) < c.r + r + 0.15)) continue;
    neighbours.push({ hx: x, hz: z, ox: 0, oz: 0, vx: 0, vz: 0, r, rot: R(0, TAU), q: 0, ill: 0, dead: 0 });
  }
}
const nbI = instanced('prop_tissue', neighbours.length, { material: jelly('#ffffff', { thin: 0.4, wob: 0.07, rough: 0.22 }) }), nuI = instanced('prop_nucleus', neighbours.length, { shadow: false });
const PALE = ['#F59BC4', '#F7A9B8', '#C3A6FF', '#9CCBF7', '#9BDDC3', '#FFC79A'].map((c) => new THREE.Color(c)), ILL = new THREE.Color('#A8C93A'), NUCC = new THREE.Color('#7A57C9'), ILLN = new THREE.Color('#5C6B1E');
neighbours.forEach((c) => { c.col = PALE[Math.floor(rng() ** 1.5 * PALE.length)]; });
function putNeighbour(i) {
  const c = neighbours[i], k = 1 - c.dead, sq = 1 - Math.min(0.25, Math.hypot(c.ox, c.oz) * 0.09), x = c.hx + c.ox, z = c.hz + c.oz;
  place(x, c.r * 0.62, z, c.rot, _s.set(c.r * sq * k, c.r * 0.78 * k * (2 - sq), c.r * k).clone()); nbI.set(i, _m);
  place(x, c.r * 0.6, z, c.rot, _s.set(c.r * 0.46 * k, c.r * 0.4 * k, c.r * 0.46 * k).clone()); nuI.set(i, _m);
}
const tintNeighbour = (i) => { const c = neighbours[i]; nbI.color(i, _c.copy(c.col).lerp(ILL, c.ill)); nuI.color(i, _c.copy(NUCC).lerp(ILLN, c.ill)); };
// infected cells, prey for T and NK cells
const SPIKES = 5, ILLN_MAX = 10, virI = instanced('prop_virus', SPIKES * ILLN_MAX, { shadow: false });
for (let i = 0; i < SPIKES * ILLN_MAX; i++) virI.color(i, _c.set('#E5484D'));
const sick = Array(ILLN_MAX).fill(-1);
function infect(slot) { for (let k = 0; k < 80; k++) { const i = Math.floor(rng() * neighbours.length), c = neighbours[i]; if (!c.ill && !c.dead && Math.hypot(c.hx - P.x, c.hz - P.z) > 14) { c.ill = 1; sick[slot] = i; tintNeighbour(i); nbI.dirty(true); nuI.dirty(true); return; } } }

// ───────────────────────── her name, in letters you can push around
const letters = [];
for (const [w, z] of [[0, -19.5], [1, -10]]) {
  const row = []; for (let i = 0; i < 7; i++) row.push(propsG.scene.getObjectByName(`letter_${w}_${i}`));
  const widths = row.map((o) => { const b = new THREE.Box3().setFromObject(o); return b.max.x - b.min.x; }), gap = 0.75, total = widths.reduce((a, b) => a + b + gap, -gap);
  let x = -total / 2;
  row.forEach((o, i) => { const g = new THREE.Group(); g.add(o); o.position.set(0, 0, 0); x += widths[i] / 2; g.position.set(x, 0, z); scene.add(g); letters.push({ g, hx: x, hz: z, w: widths[i] / 2, ox: 0, oz: 0, oy: 0, vx: 0, vz: 0, vy: 0, ry: 0, wy: 0 }); x += widths[i] / 2 + gap; });
}

// ───────────────────────── landmarks
const stations = PROJECTS.map((p) => {
  const g = new THREE.Group(); g.position.set(p.x, 0, p.z); scene.add(g);
  const tint = new THREE.MeshStandardMaterial({ color: new THREE.Color(p.color).lerp(new THREE.Color('#fff'), 0.45), roughness: 0.25 });
  prop('prop_dish').forEach((d) => { const m = new THREE.Mesh(d.geometry, tint); m.receiveShadow = m.castShadow = true; g.add(m); });
  const o = marksG.scene.getObjectByName('lm_' + p.model); o.removeFromParent(); o.position.set(0, 0.1, 0); g.add(o);
  // slightly smaller than the dish
  const b = new THREE.Box3().setFromObject(o), w = Math.max(b.max.x - b.min.x, b.max.z - b.min.z); if (w > 9.6) o.scale.setScalar(9.6 / w);
  const part = (n) => o.getObjectByName(`${p.model}_${n}`), top = (b.max.y - b.min.y) * o.scale.x;
  const label = document.createElement('div'); label.className = 'lm'; label.textContent = p.label; $('#labels').append(label);
  return { p, g, o, part, anim: ANIM(p.model, part, o), label, top: top + 1.2, pop: 0, near: 0 };
});
function ANIM(model, part, o) {
  switch (model) {
    case 'helix': { const s = part('spin'); return (t) => { s.rotation.y = t * 0.5; }; }
    case 'fluidfm': { const b = part('beam'), c = part('cell'), y = c.position.y; return (t) => { const s = (t % 6) / 6, up = s < 0.25 ? 0 : s < 0.7 ? (s - 0.25) / 0.45 : Math.max(0, 1 - (s - 0.7) / 0.12), held = s > 0.25 && s < 0.7; b.rotation.z = up * 0.28; const st = held ? Math.min(up, 0.45) : 0; c.position.y = y + (held && up > 0.45 ? (up - 0.45) * 2 : 0); c.scale.set(1 - st * 0.45, 1 + st * 0.9, 1 - st * 0.45); }; }
    case 'plate': { const q = part('pipette'), x = q.position.x, y = q.position.y; return (t) => { const s = t * 0.8, k = Math.floor(s), f = s - k; q.position.x = x + ((k % 5) + (f > 0.6 ? (f - 0.6) / 0.4 : 0)) * -0.68 + 1; q.position.y = y + 0.5 - Math.sin(Math.min(1, f / 0.6) * Math.PI) * 0.5; }; }
    case 'organoid': { const s = part('spin'), y = s.position.y; return (t) => { s.rotation.y = t * 0.3; s.position.y = y + Math.sin(t * 1.2) * 0.15; }; }
    case 'robot': { const b = part('body'), q = o.getObjectByName('robot_prop'), y = b.position.y; return (t) => { b.position.y = y + Math.sin(t * 1.3) * 0.3; b.rotation.y = Math.sin(t * 0.35) * 0.6; b.rotation.z = Math.sin(t * 0.9) * 0.06; q.rotation.x = t * 9; }; }
    case 'rheometer': { const s = part('top'); return (t) => { s.rotation.y = Math.sin(t * 2) * 0.6; }; }
    case 'zstack': { const s = [0, 1, 2, 3].map((i) => part('slab' + i)), y = s.map((a) => a.position.y); return (t) => s.forEach((a, i) => { a.position.y = y[i] + Math.max(0, Math.sin(t * 1.4 - i * 0.9)) * 0.28; }); }
    case 'radar': { const s = part('dish'); return (t) => { s.rotation.y = t * 0.8; }; }
    case 'trophy': { const s = part('spin'); return (t) => { s.rotation.y = Math.sin(t * 0.8) * 0.7; }; }
    case 'book': { const s = part('pen'), x = s.position.x, z = s.position.z; return (t) => { s.position.x = x + Math.sin(t * 2.2) * 0.55; s.position.z = z + Math.sin(t * 6) * 0.08; }; }
    case 'golgi': { const s = part('mail'), y = s.position.y; return (t) => { s.position.y = y + Math.sin(t * 1.8) * 0.3; s.rotation.z = Math.sin(t * 1.3) * 0.08; }; }
    case 'vessel': { // blood running through
      const n = 14, m = new THREE.InstancedMesh(prop('prop_rbc')[0].geometry, prop('prop_rbc')[0].material, n), f = Array.from({ length: n }, () => [R(0, 1), R(-0.7, 0.7), R(-0.6, 0.6), R(0, TAU)]); m.frustumCulled = false; o.add(m);
      return (t) => { f.forEach(([u, y, z, p], i) => { const k = (u + t * 0.09) % 1; m.setMatrixAt(i, place(-4.3 + k * 8.6, 1.7 + y, z, p, Math.min(1, k * 12, (1 - k) * 12), t + p, p)); }); m.instanceMatrix.needsUpdate = true; };
    }
    default: return null;
  }
}

// ───────────────────────── pickups
const MOLN = 64, mols = [], molI = instanced('prop_factor', MOLN);
const lead = (f) => Object.entries(f.fx).sort((a, b) => b[1] - a[1])[0][0];
let stock = 'ipsc';
function molSpot(near) {
  for (let k = 0; k < 60; k++) {
    const a = R(0, TAU), r = near ? R(9, 22) : Math.sqrt(rng()) * (WORLD_R - 9), x = Math.cos(a) * r, z = (near ? 10 : 0) + Math.sin(a) * r;
    if (PROJECTS.some((p) => Math.hypot(x - p.x, z - p.z) < 9.5) || (Math.abs(x) < 26 && z > -26 && z < -4)) continue;
    return [x, z];
  }
  return [0, 20];
}
for (let i = 0; i < MOLN; i++) { const [x, z] = molSpot(i < 10); mols.push({ i, x, z, vx: 0, vz: 0, ph: R(0, TAU), s: 1, on: true, wait: 0 }); }
function restock(kind) { stock = kind; mols.forEach((m) => { m.f = FACTORS[kind][m.i % FACTORS[kind].length]; m.k = lead(m.f); m.s = 0; molI.color(m.i, _c.set(CELLS[m.k].color)); }); molI.dirty(true); }
restock('ipsc');

// ───────────────────────── microbes, prey for the other immune cells
const BUGN = 16, bugI = instanced('prop_bacterium', BUGN), bugs = Array.from({ length: BUGN }, () => { const [x, z] = molSpot(false); return { x, z, a: R(0, TAU), t: R(0, 3), s: 1, wait: 0, eaten: 0 }; });
bugs.forEach((_, i) => bugI.color(i, _c.set(['#8BC34A', '#A4C639', '#6FBF73'][i % 3]))); bugI.dirty(true);
const SHOTS = 12, shotI = instanced('prop_antibody', SHOTS), shots = Array.from({ length: SHOTS }, () => ({ t: 0 }));

// ───────────────────────── blobs and rings for effects
const FXN = 220, fxI = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.2, 1), new THREE.MeshStandardMaterial({ roughness: 0.3 }), FXN), fx = Array.from({ length: FXN }, () => ({ t: 0 })); let fxH = 0;
fxI.frustumCulled = false; for (let i = 0; i < FXN; i++) { fxI.setColorAt(i, _c.set('#fff')); fxI.setMatrixAt(i, _m.makeScale(0, 0, 0)); } scene.add(fxI);
function burst(x, y, z, color, n = 16, sp = 8) {
  for (let k = 0; k < n; k++) { const i = fxH; fxH = (fxH + 1) % FXN; const a = Math.random() * TAU, v = sp * (0.35 + Math.random() * 0.75); fx[i] = { x, y, z, vx: Math.cos(a) * v, vy: 3 + Math.random() * sp * 0.8, vz: Math.sin(a) * v, t: 1, d: 0.9 + Math.random() * 0.8, s: 0.6 + Math.random() * 1.2 }; fxI.setColorAt(i, _c.set(k % 4 ? color : '#ffffff')); }
  fxI.instanceColor.needsUpdate = true;
}
const rings = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 64), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.12; m.userData.t = 1; scene.add(m); return m; }); let ringH = 0;
function ring(x, z, color, size = 6, sp = 1.6) { const r = rings[ringH]; ringH = (ringH + 1) % rings.length; r.position.x = x; r.position.z = z; r.material.color.set(color); r.userData = { t: 0, size, sp }; }
// the neutrophil's net
const net = (() => { const pts = []; for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU, b = a + R(1.6, 4.2), r1 = R(0.85, 1), r2 = R(0.7, 1); const p = [V(Math.cos(a) * r1, 0, Math.sin(a) * r1), V(R(-0.3, 0.3), R(0, 0.12), R(-0.3, 0.3)), V(Math.cos(b) * r2, 0, Math.sin(b) * r2)]; pts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 14, 0.012, 5)); } const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3, transparent: true }); pts.forEach((q) => g.add(new THREE.Mesh(q, m))); g.visible = false; g.userData = { t: 1, m }; scene.add(g); return g; })();
// arrow to the next molecule you need
const arrow = (() => { const s = new THREE.Shape(); s.moveTo(1.1, 0); s.lineTo(-0.5, 0.75); s.lineTo(-0.15, 0); s.lineTo(-0.5, -0.75); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.18, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 3 }), new THREE.MeshStandardMaterial({ color: '#6D3BF5', roughness: 0.3 })); m.rotation.x = -Math.PI / 2; const g = new THREE.Group(); g.add(m); g.visible = false; m.castShadow = true; scene.add(g); return g; })();

// ───────────────────────── you
const P = { x: 0, z: 9, vx: 0, vz: 0, heading: -Math.PI / 2, speed: 0, radius: 1.6 };
const player = new THREE.Group(), body = new THREE.Group(); player.add(body); scene.add(player);
const rig = {};
{
  const dark = new THREE.MeshStandardMaterial({ color: '#1B1230', roughness: 0.08, transparent: true }), white = new THREE.MeshBasicMaterial({ color: '#fff', transparent: true }), ball = new THREE.SphereGeometry(1, 20, 14), ray = new THREE.Raycaster();
  for (const id of IDS) {
    const g = cellsG.scene.getObjectByName('cell_' + id); g.removeFromParent(); g.position.set(0, 0, 0); g.updateMatrixWorld(true);
    const mem = g.getObjectByName(id + '_membrane'), skin = []; mem.traverse((o) => { if (o.isMesh) skin.push(o); });
    const eyes = [];
    for (const s of [1, -1]) { // eyes sit wherever the membrane is
      const d = V(Math.cos(0.62) * Math.cos(0.36 * s), Math.sin(0.62), -Math.cos(0.62) * Math.sin(0.36 * s)); ray.set(d.clone().multiplyScalar(6), d.clone().negate());
      const h = ray.intersectObjects(skin)[0], n = h.face.normal.clone().lerp(d, 0.5).normalize(), e = new THREE.Group(); e.position.copy(h.point); e.quaternion.setFromUnitVectors(V(1, 0, 0), n);
      const b = new THREE.Mesh(ball, dark); b.scale.set(0.08, 0.185, 0.135); const w = new THREE.Mesh(ball, white); w.scale.setScalar(0.042); w.position.set(0.075, 0.075, 0.03); b.renderOrder = 5; w.renderOrder = 6; e.add(b, w); g.add(e); eyes.push(e);
    }
    const low = new THREE.Box3().setFromObject(g).min.y; g.visible = id === 'ipsc'; body.add(g); rig[id] = { g, eyes, low, skin: skin[0].material };
  }
}
let morph = 1, morphTo = 'ipsc', shown = 'ipsc', sq = 0, sqv = 0, flash = 0, blink = 2, grow = 1;
function setMorph(id) { morphTo = id; morph = 0; }

// ───────────────────────── becoming something
function commit(k) {
  const C = CELLS[k], first = !found.has(k); fate.cur = k; clearScores(); found.add(k); persist(); setMorph(k); if (!(k === 'hsc' && CELLS[fate.goal]?.from)) fate.goal = null;
  burst(P.x, 2.5, P.z, C.color, 44, 13); ring(P.x, P.z, C.color, 13); flash = 0.7;
  [0, 2, 4, 6].forEach((n, i) => Sound.tone(PENTA[n] * 0.5, 0.9, 'triangle', 0.12, i * 0.09));
  note(C.name, C.fact, first ? 4600 : 3000);
  if (k === 'hsc') restock('hsc');
  if (first && found.size === IDS.length) setTimeout(() => note('All 14 cells found', 'Waddington would be proud.', 6000), 5000);
  renderMe();
}
function push(k, v) { const to = step(); if (to && k !== to) return; if (!(k in fate.s) || (CELLS[k].from || 'ipsc') !== fate.cur) return; fate.s[k] = clamp(fate.s[k] + v, 0, 100); if (fate.s[k] >= 100) commit(k); }
function collect(m) {
  m.on = false; m.wait = R(6, 12); const c = CELLS[m.k].color;
  burst(m.x, 1.6, m.z, c, 12, 7); pop(m.f.name, c); flash = Math.max(flash, 0.3); sqv += 4;
  const n = PENTA[IDS.indexOf(m.k) % PENTA.length]; Sound.tone(n, 0.22, 'sine', 0.15); Sound.tone(n * 2, 0.18, 'sine', 0.05, 0.04);
  if (fate.cur === stock) { const was = fate.cur; if (!fate.goal) for (const k of IDS) if (!m.f.fx[k]) fate.s[k] = Math.max(0, fate.s[k] - 4); for (const [k, v] of Object.entries(m.f.fx).sort((a, b) => b[1] - a[1])) { push(k, v); if (fate.cur !== was) break; } }
  renderMe();
}
function reset(quiet) {
  if (fate.cur === 'ipsc' && !fate.s[leader()]) { sqv += 6; return; }
  const was = fate.cur; fate.cur = 'ipsc'; clearScores(); if (stock !== 'ipsc') restock('ipsc');
  if (was !== 'ipsc') { setMorph('ipsc'); burst(P.x, 2.5, P.z, CELLS.ipsc.color, 34, 10); ring(P.x, P.z, CELLS.ipsc.color, 10); Sound.tone(220, 1.1, 'triangle', 0.12, 0, 4); if (!quiet) note('Stem cell again', 'Reprogrammed with four factors.', 2600); }
  renderMe();
}
$('#reset').onclick = () => { fate.goal = null; reset(); canvas.focus(); };
function setGoal(k) {
  if (k === fate.cur) return; fate.goal = null;
  if (k === 'ipsc') return reset();
  if (!(fate.cur === 'ipsc' || (fate.cur === 'hsc' && CELLS[k].from))) reset(true);
  fate.goal = k; renderMe(); note(CELLS[k].name, CELLS[k].from && fate.cur !== 'hsc' ? 'Collect SCF to become a blood stem cell first.' : `Collect ${CELLS[k].recipe}.`, 4200); canvas.focus();
}
const step = () => (!fate.goal ? null : CELLS[fate.goal].from && fate.cur === 'ipsc' ? 'hsc' : fate.goal);

const pops = [];
function pop(text, color) { const el = document.createElement('div'); el.className = 'pop'; el.textContent = text; $('#labels').append(el); pops.push({ el, t: 0, x: P.x, z: P.z }); }

// ───────────────────────── abilities
let cool = 0;
function kill(x, z, color) { fate.kills++; burst(x, 1.4, z, color, 14, 8); ring(x, z, '#ffffff', 3); Sound.tone(PENTA[Math.floor(Math.random() * 5)] / 2, 0.16, 'square', 0.05, 0, 1.6); renderMe(); }
function eat(b) { if (b.eaten || b.wait) return; b.eaten = 0.001; }
function heal(slot) { const i = sick[slot], c = neighbours[i]; sick[slot] = -1; c.ill = 0; c.dead = 0.99; tintNeighbour(i); nbI.dirty(true); nuI.dirty(true); kill(c.hx + c.ox, c.hz + c.oz, '#A8C93A'); setTimeout(() => infect(slot), 7000); }
const nearBugs = (r) => bugs.filter((b) => !b.wait && !b.eaten && Math.hypot(b.x - P.x, b.z - P.z) < r).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z));
function act() {
  if (cool > 0 || !started || warp) return;
  sqv -= 9; flash = 0.35; cool = 0.35; const c = CELLS[fate.cur].color;
  Sound.tone(150, 0.2, 'sine', 0.25, 0, 0.55);
  switch (fate.cur) {
    case 'ipsc': ring(P.x, P.z, '#ffffff', 5); push('chondro', 9); renderMe(); break;
    case 'neuron': cool = 0.6; ring(P.x, P.z, c, 9, 2.4); Sound.tone(880, 0.12, 'square', 0.04); break;
    case 'cardio': ring(P.x, P.z, c, 7); Sound.tone(70, 0.25, 'sine', 0.3); Sound.tone(60, 0.25, 'sine', 0.25, 0.18); break;
    case 'macrophage': case 'dendritic': cool = 1.2; ring(P.x, P.z, c, 9); nearBugs(9 + P.radius).forEach(eat); break;
    case 'neutrophil': cool = 2.4; net.position.set(P.x, 0.9, P.z); net.userData.t = 0; net.visible = true; nearBugs(13).forEach((b, i) => setTimeout(() => { if (b.wait) return; kill(b.x, b.z, '#8BC34A'); b.wait = 7; b.s = 0; }, 260 + i * 90)); break;
    case 'bcell': { cool = 0.9; const t = nearBugs(46).slice(0, 3); for (let i = 0; i < 3; i++) { const s = shots.find((q) => q.t <= 0); if (s) Object.assign(s, { t: 3, x: P.x, z: P.z, a: P.heading + (i - 1) * 0.7, to: t[i % (t.length || 1)] || null }); } break; }
    case 'tcell': case 'nk': { cool = 0.8; let best = null, bd = 26; for (const i of sick) { if (i < 0) continue; const n = neighbours[i], d = Math.hypot(n.hx - P.x, n.hz - P.z); if (d < bd) { bd = d; best = n; } } const a = best ? Math.atan2(best.hz - P.z, best.hx - P.x) : Math.atan2(-Math.sin(P.heading), Math.cos(P.heading)); P.vx += Math.cos(a) * 46; P.vz += Math.sin(a) * 46; ring(P.x, P.z, c, 5); break; }
    default: ring(P.x, P.z, c, 5);
  }
}
$('#act').onclick = () => { act(); canvas.focus(); };

// ───────────────────────── out through the membrane, in somewhere else
let warp = null, lastWarp = null;
const iris = $('#iris');
function escape() {
  if (warp) return;
  const pick = stations.filter((s) => s !== lastWarp), to = pick[Math.floor(Math.random() * pick.length)]; lastWarp = to;
  warp = { t: 0, to, moved: false }; autopilot = null; steer = null; closeCard();
  Sound.tone(700, 0.7, 'sine', 0.16, 0, 0.18); burst(P.x, 2, P.z, '#ffffff', 20, 9);
}
function updateWarp(dt) {
  if (!warp) return;
  warp.t += dt; const OUT = reduced ? 0.05 : 0.6, HOLD = 0.15, IN = reduced ? 0.05 : 0.7, t = warp.t;
  let k = t < OUT ? 1 - t / OUT : t < OUT + HOLD ? 0 : (t - OUT - HOLD) / IN;
  grow = t < OUT ? Math.max(0.02, 1 - (t / OUT) ** 2) : t < OUT + HOLD ? 0.02 : Math.min(1, k * 1.15);
  if (t > OUT && !warp.moved) {
    warp.moved = true; const s = warp.to.p, a = Math.atan2(s.z, s.x) + Math.PI; // land on the side facing the middle
    P.x = s.x + Math.cos(a) * 0.01; P.z = s.z + 9.6; if (Math.hypot(P.x, P.z) > WORLD_R - 6) P.z = s.z - 9.6; P.vx = P.vz = 0; P.heading = -Math.PI / 2; dismissed = null; cam.look.set(P.x, 0.8, P.z);
    Sound.tone(180, 0.7, 'sine', 0.16, 0, 4.5); ring(P.x, P.z, warp.to.p.color, 12);
  }
  if (t > OUT + HOLD + IN) { warp = null; grow = 1; sqv = 7; iris.style.visibility = 'hidden'; burst(P.x, 2, P.z, lastWarp.p.color, 24, 10); return; }
  _p.set(P.x, 1.6, P.z).project(camera); const R0 = Math.hypot(innerWidth, innerHeight) * 0.75 * k * k, x = (_p.x * 0.5 + 0.5) * innerWidth, y = (-_p.y * 0.5 + 0.5) * innerHeight;
  iris.style.visibility = 'visible'; iris.style.background = `radial-gradient(circle at ${x.toFixed(0)}px ${y.toFixed(0)}px, transparent ${R0.toFixed(1)}px, #2B1D50 ${(R0 + 1.5).toFixed(1)}px)`;
}

// ───────────────────────── input
let steer = null, autopilot = null, pinch = null; const pointers = new Map();
addEventListener('keydown', (e) => {
  if (anyDialog() || e.metaKey || e.ctrlKey || e.altKey || !started) return;
  const k = e.key.toLowerCase();
  if (k === 'escape') { if (cardFor) { dismissed = cardFor; closeCard(); } return; }
  if (e.target.closest?.('button,a,summary') && (k === ' ' || k === 'enter')) return;
  if (k === ' ') { e.preventDefault(); if (!e.repeat) act(); return; }
  if (k === 'r') { fate.goal = null; return reset(); }
  if (k.startsWith('arrow')) e.preventDefault();
  if (/^(arrow(up|down|left|right)|[wasd]|shift)$/.test(k)) { keys.add(k); if (k !== 'shift') autopilot = null; }
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase())); addEventListener('blur', () => keys.clear());
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), ground = new THREE.Plane(UP, 0), hitV = V();
const floorAt = (x, y) => { ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); return ray.ray.intersectPlane(ground, hitV); };
canvas.addEventListener('pointerdown', (e) => {
  if (!started) return; canvas.setPointerCapture(e.pointerId); pointers.set(e.pointerId, [e.clientX, e.clientY]); Sound.init();
  if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: cam.zoom }; steer = null; return; }
  const f = floorAt(e.clientX, e.clientY); if (f && Math.hypot(f.x - P.x, f.z - P.z + 1) < P.radius + 0.9) return act();
  steer = [e.clientX, e.clientY]; autopilot = null;
});
canvas.addEventListener('pointermove', (e) => {
  if (!pointers.has(e.pointerId)) return; pointers.set(e.pointerId, [e.clientX, e.clientY]);
  if (pinch && pointers.size === 2) { const [a, b] = [...pointers.values()]; cam.zoom = clamp(pinch.z * (pinch.d / Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1]))), 24, 90); } else if (steer) steer = [e.clientX, e.clientY];
});
const lift = (e) => { pointers.delete(e.pointerId); if (pointers.size < 2) pinch = null; if (!pointers.size) steer = null; };
canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift);
canvas.addEventListener('wheel', (e) => { e.preventDefault(); cam.zoom = clamp(cam.zoom * Math.exp(e.deltaY * 0.0012), 24, 90); }, { passive: false });
function swimTo(p) { autopilot = { x: p.x, z: p.z + 9.3, p }; dismissed = null; closeCard(); canvas.focus(); }

// ───────────────────────── map
const map = $('#map'), mx = map.getContext('2d');
function sizeMap() { const d = Math.min(2, devicePixelRatio || 1); map.width = map.clientWidth * d; map.height = map.clientHeight * d; }
function drawMap() {
  const w = map.width, c = w / 2, s = (c - w * 0.05) / WORLD_R, u = w / 150, dot = (x, z, r, col) => { mx.fillStyle = col; mx.beginPath(); mx.arc(c + x * s, c + z * s, r * u, 0, TAU); mx.fill(); };
  mx.clearRect(0, 0, w, w); mx.fillStyle = 'rgba(255,255,255,.94)'; mx.beginPath(); mx.arc(c, c, c, 0, TAU); mx.fill();
  mx.strokeStyle = '#B9A2FF'; mx.lineWidth = 3 * u; mx.beginPath(); mx.arc(c, c, WORLD_R * s, 0, TAU); mx.stroke();
  for (const st of stations) { dot(st.p.x, st.p.z, 4.6, st.p.color); if (!visited.has(st.p.id)) dot(st.p.x, st.p.z, 2.6, '#fff'); }
  const g = step(); if (g) for (const m of mols) if (m.on && m.f.fx[g]) dot(m.x, m.z, 1.8, CELLS[g].color);
  const prey = CELLS[fate.cur].prey; if (prey === 'bacteria') bugs.forEach((b) => b.wait || dot(b.x, b.z, 1.8, '#7CB342')); if (prey === 'infected') sick.forEach((i) => i >= 0 && dot(neighbours[i].hx, neighbours[i].hz, 2, '#7CB342'));
  const q = Math.min(1, (WORLD_R + 6) / Math.max(1, Math.hypot(P.x, P.z)));
  mx.save(); mx.translate(c + P.x * q * s, c + P.z * q * s); mx.rotate(-P.heading); mx.fillStyle = '#1d1d1f'; mx.beginPath(); mx.moveTo(8 * u, 0); mx.lineTo(-5 * u, 5 * u); mx.lineTo(-2.5 * u, 0); mx.lineTo(-5 * u, -5 * u); mx.fill(); mx.restore();
}
map.addEventListener('click', (e) => {
  const r = map.getBoundingClientRect(), s = (r.width * 0.45) / WORLD_R, x = (e.clientX - r.left - r.width / 2) / s, z = (e.clientY - r.top - r.height / 2) / s;
  const st = stations.map((q) => [Math.hypot(q.p.x - x, q.p.z - z), q]).sort((a, b) => a[0] - b[0])[0]; if (st[0] < 13) swimTo(st[1].p); else autopilot = { x, z };
});

// ───────────────────────── camera
const portrait = () => innerWidth / innerHeight < 0.8;
const cam = { zoom: portrait() ? 58 : 46, d: 60, el: 0.62, look: V(0, 1, -8), sway: 0 };
function resize() {
  renderer.setPixelRatio(pixelRatio()); renderer.setSize(innerWidth, innerHeight); composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(innerWidth, innerHeight);
  const p = renderer.getPixelRatio(); tilt.forEach((t) => { t.uniforms.px.value.set(1 / (innerWidth * p), 1 / (innerHeight * p)); t.uniforms.amt.value = p; });
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); sizeMap();
}
addEventListener('resize', resize);

// ───────────────────────── every frame
const molLabel = document.createElement('div'); molLabel.className = 'pick'; $('#labels').append(molLabel);
let frameN = 0, idle = 0, shear = 0; const tmp = V(), dummy = V();
function screen(el, x, y, z, op, dy = -100) {
  _p.set(x, y, z).project(camera); if (_p.z > 1 || op < 0.02) { if (el._o !== 0) { el.style.opacity = 0; el._o = 0; } return; }
  el.style.opacity = op.toFixed(2); el._o = op; el.style.transform = `translate(${((_p.x * 0.5 + 0.5) * innerWidth).toFixed(1)}px,${((-_p.y * 0.5 + 0.5) * innerHeight).toFixed(1)}px) translate(-50%,${dy}%)`;
}
function update(dt) {
  const t = (TIME.value += dt), C = CELLS[fate.cur]; cool = Math.max(0, cool - dt); $('#act').classList.toggle('cool', cool > 0.36);
  // steering
  let ix = 0, iz = 0, fast = keys.has('shift');
  if (started && !anyDialog() && !warp) {
    ix = (keys.has('d') || keys.has('arrowright')) - (keys.has('a') || keys.has('arrowleft')); iz = (keys.has('s') || keys.has('arrowdown')) - (keys.has('w') || keys.has('arrowup'));
    if (steer) { const f = floorAt(...steer); if (f) { const dx = f.x - P.x, dz = f.z - P.z, d = Math.hypot(dx, dz); if (d > 0.8) { const k = clamp(d / 6, 0, 1); ix = (dx / d) * k; iz = (dz / d) * k; if (d > 15) fast = true; } } }
    if (autopilot && !ix && !iz) {
      const dx = autopilot.x - P.x, dz = autopilot.z - P.z, d = Math.hypot(dx, dz);
      if (d < 1.6 || (autopilot.p && Math.hypot(autopilot.p.x - P.x, autopilot.p.z - P.z) < 9.9)) autopilot = null;
      else { ix = dx / d; iz = dz / d; fast = d > 14; for (const s of stations) { const ax = P.x - s.p.x, az = P.z - s.p.z, q = Math.hypot(ax, az); if (s.p !== autopilot.p && q < 11 && ax * ix + az * iz < 0) { const side = Math.sign(ax * -iz + az * ix) || 1; ix += -iz * side * 1.3; iz += dx / d * side * 1.3; } } }
    }
  }
  const il = Math.hypot(ix, iz); if (il > 1) { ix /= il; iz /= il; } idle = il > 0.1 ? 0 : idle + dt;
  let rr = Math.hypot(P.x, P.z); const thick = Math.abs(rr - WORLD_R) < 3.5 ? 0.62 : 1; // pushing through lipids is hard work
  const A = 78 * C.speed * (fast ? 1.75 : 1) * thick; P.vx += ix * A * dt; P.vz += iz * A * dt;
  const damp = Math.exp(-5.2 * dt); P.vx *= damp; P.vz *= damp; P.x += P.vx * dt; P.z += P.vz * dt; P.speed = Math.hypot(P.vx, P.vz);
  if (P.speed > 0.8) P.heading = angLerp(P.heading, Math.atan2(-P.vz, P.vx), ease(8, dt)); else if (idle > 1.6 || !started) P.heading = angLerp(P.heading, -Math.PI / 2 + Math.sin(t * 0.5) * 0.35, ease(2, dt));
  if (P.speed > 20 && fate.cur === 'ipsc' && (keys.has('shift') || steer)) { push('endothelial', 5 * dt); if ((shear += dt) > 0.4) { shear = 0; renderMe(); } }
  rr = Math.hypot(P.x, P.z); if (rr > ESCAPE_R && started) escape();
  P.radius = lerp(P.radius, C.r, ease(5, dt));
  for (const s of stations) { const dx = P.x - s.p.x, dz = P.z - s.p.z, d = Math.hypot(dx, dz) || 0.01, min = 6.3 + P.radius * 0.8; if (d < min) { P.x += (dx / d) * (min - d); P.z += (dz / d) * (min - d); } }

  // your body
  if (morph < 1) { morph = Math.min(1, morph + dt * 3.2); if (morph > 0.4 && shown !== morphTo) { rig[shown].g.visible = false; shown = morphTo; rig[shown].g.visible = true; sqv = 13; flash = 0.8; } }
  sqv += (-170 * sq - 11 * sqv) * dt; sq = clamp(sq + sqv * dt, -0.5, 0.6); flash *= Math.exp(-5 * dt);
  const me = rig[shown], beat = shown === 'cardio' ? Math.max(0, Math.sin(t * 7)) ** 6 * 0.12 : 0, mk = (morph < 0.4 ? 1 - morph * 1.4 : 0.44 + (morph - 0.4) * 0.94) * grow, st = clamp(P.speed / 30, 0, 1) * 0.16, br = Math.sin(t * 2.2) * 0.015;
  player.position.set(P.x, 0, P.z); body.rotation.y = P.heading; body.scale.set(PS * mk * (1 - sq * 0.4 + st - beat), PS * mk * (1 + sq * 0.7 - st * 0.4 + br), PS * mk * (1 - sq * 0.4 - st * 0.5 + beat));
  body.position.y = -me.low * body.scale.y + 0.12 + Math.sin(t * 1.8) * 0.06; body.rotation.z = Math.sin(t * 9) * Math.min(0.05, P.speed * 0.002);
  me.skin.userData.flash.value = flash; blink -= dt; if (blink < 0) blink = 2 + Math.random() * 3.5; const bl = blink < 0.13 ? 0.12 : 1; me.eyes.forEach((e) => (e.scale.y = bl));

  // neighbours make room
  let moved = false;
  neighbours.forEach((c, i) => {
    const dx = c.hx + c.ox - P.x, dz = c.hz + c.oz - P.z, min = P.radius + c.r * 0.88, d2 = dx * dx + dz * dz;
    if (d2 < min * min && !c.dead) {
      const d = Math.sqrt(d2) || 0.01, k = min - d; c.ox += (dx / d) * k * 0.7; c.oz += (dz / d) * k * 0.7; c.vx += (dx / d) * k * 3; c.vz += (dz / d) * k * 3; P.x -= (dx / d) * k * 0.22; P.z -= (dz / d) * k * 0.22;
      if (!c.q) Sound.tone(R(280, 360), 0.08, 'sine', 0.025); c.q = 0.5;
      if (c.ill && C.prey === 'infected') heal(sick.indexOf(i));
    }
    if (c.q) c.q = Math.max(0, c.q - dt);
    if (c.dead) { c.dead = Math.max(0, c.dead - dt * 0.35); moved = true; putNeighbour(i); }
    if (c.ox || c.oz || c.vx || c.vz) {
      c.vx += (-11 * c.ox - 4.5 * c.vx) * dt; c.vz += (-11 * c.oz - 4.5 * c.vz) * dt; c.ox += c.vx * dt; c.oz += c.vz * dt;
      if (Math.abs(c.ox) + Math.abs(c.oz) + Math.abs(c.vx) + Math.abs(c.vz) < 0.004) c.ox = c.oz = c.vx = c.vz = 0; putNeighbour(i); moved = true;
    }
  });
  if (moved) { nbI.dirty(); nuI.dirty(); }
  sick.forEach((i, s) => { for (let k = 0; k < SPIKES; k++) { if (i < 0) { virI.set(s * SPIKES + k, _m.makeScale(0, 0, 0)); continue; } const c = neighbours[i], a = t * 0.6 + (k / SPIKES) * TAU, r = c.r * 1.02; virI.set(s * SPIKES + k, place(c.hx + c.ox + Math.cos(a) * r, c.r * 1.05 + Math.sin(t * 2 + k) * 0.15, c.hz + c.oz + Math.sin(a) * r, a, 0.5)); } }); virI.dirty();
  updateLipids(dt);
  drift.forEach((d, i) => { d.a += (d.w / d.r) * dt * 2; bloodI.set(i, place(Math.cos(d.a) * d.r, d.y + Math.sin(t * 0.7 + d.p) * 0.4, Math.sin(d.a) * d.r, d.p + t * 0.2, d.s, Math.sin(t * 0.4 + d.p) * 0.9)); }); bloodI.dirty();

  // letters
  for (const l of letters) {
    const dx = l.hx + l.ox - P.x, dz = l.hz + l.oz - P.z, ex = Math.max(0, Math.abs(dx) - l.w), ez = Math.max(0, Math.abs(dz) - 2.7), d = Math.hypot(ex, ez);
    if (d < P.radius) { const n = Math.hypot(dx, dz) || 1, k = P.radius - d; l.ox += (dx / n) * k; l.oz += (dz / n) * k; l.vx += (dx / n) * (3 + P.speed * 0.25); l.vz += (dz / n) * (3 + P.speed * 0.25); if (l.oy < 0.1) { l.vy = 4 + P.speed * 0.15; Sound.tone(PENTA[letters.indexOf(l) % 7] / 2, 0.2, 'triangle', 0.08); } l.wy += (dx * P.vz - dz * P.vx) * 0.006; }
    if (l.ox || l.oz || l.oy || l.vy || l.ry) {
      l.vy -= 24 * dt; l.oy += l.vy * dt; if (l.oy < 0) { l.oy = 0; l.vy *= -0.3; if (Math.abs(l.vy) < 0.6) l.vy = 0; }
      l.vx += (-5 * l.ox - 3.2 * l.vx) * dt; l.vz += (-5 * l.oz - 3.2 * l.vz) * dt; l.ox += l.vx * dt; l.oz += l.vz * dt; l.wy += (-9 * l.ry - 3 * l.wy) * dt; l.ry += l.wy * dt;
      if (Math.abs(l.ox) + Math.abs(l.oz) + l.oy + Math.abs(l.vx) + Math.abs(l.vz) + Math.abs(l.ry) + Math.abs(l.wy) < 0.01) l.ox = l.oz = l.oy = l.vx = l.vz = l.vy = l.ry = l.wy = 0;
      l.g.position.set(l.hx + l.ox, l.oy, l.hz + l.oz); l.g.rotation.y = l.ry;
    }
  }

  // pickups
  let near = null, nd = 8, want = null, wd = 1e9; const g = step();
  for (const m of mols) {
    if (!m.on) { m.wait -= dt; if (m.wait <= 0) { [m.x, m.z] = molSpot(false); m.on = true; m.s = 0; } molI.set(m.i, _m.makeScale(0, 0, 0)); continue; }
    m.s = Math.min(1, m.s + dt * 1.8); m.vx = (m.vx + (Math.random() - 0.5) * 3 * dt) * 0.985; m.vz = (m.vz + (Math.random() - 0.5) * 3 * dt) * 0.985; m.x += m.vx * dt; m.z += m.vz * dt;
    if (Math.hypot(m.x, m.z) > WORLD_R - 8) { m.x *= 0.998; m.z *= 0.998; }
    for (const s of stations) { const ax = m.x - s.p.x, az = m.z - s.p.z, q = Math.hypot(ax, az) || 0.01; if (q < 8.8) { m.x += (ax / q) * (8.8 - q); m.z += (az / q) * (8.8 - q); } }
    if (!started) { const ax = m.x - P.x, az = m.z - P.z, q = Math.hypot(ax, az) || 0.01; if (q < 8) { m.x += (ax / q) * (8 - q); m.z += (az / q) * (8 - q); } }
    const d = Math.hypot(m.x - P.x, m.z - P.z); if (started && !warp && m.s > 0.5 && d < P.radius + 1) { collect(m); molI.set(m.i, _m.makeScale(0, 0, 0)); continue; }
    if (d < nd) { nd = d; near = m; } if (g && m.f.fx[g] && d < wd) { wd = d; want = m; }
    molI.set(m.i, place(m.x, 1.55 + Math.sin(t * 1.8 + m.ph) * 0.22, m.z, t * 0.8 + m.ph, m.s * 1.12, 0.3));
  }
  molI.dirty();
  if (near && started) { if (molLabel._n !== near.f.name) molLabel.textContent = molLabel._n = near.f.name; screen(molLabel, near.x, 3, near.z, 1.4 - nd / 7); } else screen(molLabel, 0, 0, 0, 0);
  arrow.visible = !!want && started && !warp; if (want) { const a = Math.atan2(want.z - P.z, want.x - P.x), r = P.radius + 2.6 + Math.sin(t * 5) * 0.25; arrow.position.set(P.x + Math.cos(a) * r, 0.7, P.z + Math.sin(a) * r); arrow.rotation.y = -a; arrow.children[0].material.color.set(CELLS[g].color); }

  // microbes
  bugs.forEach((b, i) => {
    if (b.wait > 0) { b.wait -= dt; if (b.wait <= 0) { b.wait = 0; [b.x, b.z] = molSpot(false); b.s = 0; b.eaten = 0; } bugI.set(i, _m.makeScale(0, 0, 0)); return; }
    b.s = Math.min(1, b.s + dt); const dx = b.x - P.x, dz = b.z - P.z, d = Math.hypot(dx, dz) || 0.01;
    if (b.eaten) { b.eaten += dt * 2.2; b.x = lerp(b.x, P.x, ease(9, dt)); b.z = lerp(b.z, P.z, ease(9, dt)); if (b.eaten > 1) { kill(P.x, P.z, '#8BC34A'); sqv += 5; b.wait = 7; b.eaten = 0; } }
    else {
      if ((b.t -= dt) < 0) { b.t = R(1, 3.5); b.a += R(-1.8, 1.8); } let sp = 3.4;
      if (C.prey === 'bacteria' && d < 11) { b.a = angLerp(b.a, Math.atan2(dz, dx), ease(4, dt)); sp = 7.5; }
      if (Math.hypot(b.x, b.z) > WORLD_R - 8) b.a = angLerp(b.a, Math.atan2(-b.z, -b.x), ease(5, dt));
      for (const s of stations) { const ax = b.x - s.p.x, az = b.z - s.p.z; if (ax * ax + az * az < 64) b.a = angLerp(b.a, Math.atan2(az, ax), ease(6, dt)); }
      b.x += Math.cos(b.a) * sp * dt; b.z += Math.sin(b.a) * sp * dt;
      if (d < P.radius + 0.8) { if (C.prey === 'bacteria' && fate.cur !== 'bcell') eat(b); else { b.x += (dx / d) * 0.3; b.z += (dz / d) * 0.3; b.a = Math.atan2(dz, dx); } }
    }
    bugI.set(i, place(b.x, 0.95 + (b.eaten ? 0.6 : 0), b.z, -b.a + Math.sin(t * 9 + i) * 0.14, b.s * 1.25 * (1 - b.eaten * 0.7), Math.sin(t * 6 + i) * 0.3));
  }); bugI.dirty();
  shots.forEach((s, i) => {
    if (s.t <= 0) return shotI.set(i, _m.makeScale(0, 0, 0)); s.t -= dt;
    if (s.to && !s.to.wait) { const a = Math.atan2(-(s.to.z - s.z), s.to.x - s.x); s.a = angLerp(s.a, a, ease(5, dt)); if (Math.hypot(s.to.x - s.x, s.to.z - s.z) < 1.3) { kill(s.to.x, s.to.z, '#8BC34A'); s.to.wait = 7; s.t = 0; } }
    s.x += Math.cos(s.a) * 24 * dt; s.z -= Math.sin(s.a) * 24 * dt; shotI.set(i, place(s.x, 1.5, s.z, s.a, 1.7));
  }); shotI.dirty();

  // landmarks
  let close = null, cd = 1e9;
  for (const s of stations) {
    const d = Math.hypot(P.x - s.p.x, P.z - s.p.z), far = Math.hypot(cam.look.x - s.p.x, cam.look.z - s.p.z); if (d < cd) { cd = d; close = s; }
    if (s.anim && far < 60) s.anim(t); s.near = lerp(s.near, d < 11 ? 1 : 0, ease(7, dt)); s.o.position.y = 0.1 + s.near * 0.25 * Math.abs(Math.sin(t * 3)) * (d < 11 ? 1 : 0);
    screen(s.label, s.p.x, s.top, s.p.z, started ? clamp(2.2 - far / 30, 0, 1) : 0);
  }
  if (started && !warp) { if (cd < 10.6) { if (dismissed !== close.p) openCard(close.p); } else if (cd > 13) { closeCard(); dismissed = null; } }

  // effects
  for (let i = 0; i < FXN; i++) { const f = fx[i]; if (f.t <= 0) continue; f.t -= dt / f.d; f.vy -= 16 * dt; f.x += f.vx * dt; f.y = Math.max(0.15, f.y + f.vy * dt); f.z += f.vz * dt; f.vx *= 0.97; f.vz *= 0.97; fxI.setMatrixAt(i, place(f.x, f.y, f.z, 0, Math.max(0, f.s * Math.min(1, f.t * 2)))); } fxI.instanceMatrix.needsUpdate = true;
  for (const r of rings) { const u = r.userData; if (u.t >= 1) { r.visible = false; continue; } r.visible = true; u.t = Math.min(1, u.t + dt * u.sp); r.scale.setScalar(1 + (1 - (1 - u.t) ** 2) * u.size); r.material.opacity = (1 - u.t) * 0.75; }
  if (net.visible) { const u = net.userData; u.t += dt * 0.8; net.scale.setScalar(12 * (1 - (1 - Math.min(1, u.t * 2.4)) ** 3)); u.m.opacity = clamp(2 - u.t * 1.8, 0, 1); if (u.t > 1.1) net.visible = false; }
  for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; if (p.t > 1.1) { p.el.remove(); pops.splice(i, 1); } else screen(p.el, p.x, 4 + p.t * 2.4, p.z, Math.min(1, (1.1 - p.t) * 3)); }

  // camera: a low title shot of the name, then above and behind you
  const titleD = Math.max(58, 74 / Math.max(0.55, camera.aspect)), k = ease(started ? 2.6 : 1.5, dt);
  cam.d = lerp(cam.d, started ? cam.zoom : titleD, k); cam.el = lerp(cam.el, started ? 0.9 : 0.72, k); cam.sway = lerp(cam.sway, started || reduced ? 0 : Math.sin(t * 0.25) * 0.16, k);
  dummy.set(started ? P.x + P.vx * 0.22 : 0, 0.8, started ? P.z + P.vz * 0.22 + (cardFor && innerWidth <= 640 ? cam.d * 0.14 : 0) : portrait() ? -6 : -5); cam.look.lerp(dummy, ease(started ? 5 : 2, dt));
  camera.position.set(cam.look.x + Math.sin(cam.sway) * Math.cos(cam.el) * cam.d, cam.look.y + Math.sin(cam.el) * cam.d, cam.look.z + Math.cos(cam.sway) * Math.cos(cam.el) * cam.d); camera.lookAt(cam.look);
  const q = 88 / sun.shadow.mapSize.x; sun.target.position.set(Math.round(cam.look.x / q) * q, 0, Math.round(cam.look.z / q) * q); sun.position.copy(sun.target.position).add(SUN);
  updateWarp(dt);
}

const drawFrame = () => (fancy ? composer.render() : renderer.render(scene, camera));
let last = 0, slowN = 0, slowT = 0;
function frame(now) {
  const raw = (now - last) / 1000; last = now; frameN++;
  if (started && slowN >= 0 && raw < 0.5) { slowN++; slowT += raw; if (slowN === 120) { if (slowT / slowN > 0.021 && fancy) { fancy = false; sun.shadow.mapSize.setScalar(1024); sun.shadow.map?.dispose(); sun.shadow.map = null; resize(); } slowN = -1; } }
  update(Math.min(0.05, raw)); if (frameN % 2) drawMap(); drawFrame(); requestAnimationFrame(frame);
}
function start() {
  if (started) return; started = true; document.body.classList.remove('title'); $('#intro').inert = true; Sound.init(); canvas.focus(); sqv = 9;
  setTimeout(() => { if (!autopilot && !fate.goal) note(coarse ? 'Hold and drag to swim' : 'WASD or drag to swim', 'Molecules change what you are.', 4500); }, 900);
}

neighbours.forEach((_, i) => { putNeighbour(i); tintNeighbour(i); }); nbI.dirty(true); nuI.dirty(true); sick.forEach((_, i) => infect(i));
resize(); renderMe(); ready = true;
$('#play').textContent = 'Play'; $('#play').disabled = false; $('#play').onclick = start;
requestAnimationFrame((n) => { last = n; frame(n); });

// for automated checks
window.game = { P, fate, cam, stations, bugs, sick, neighbours, mols, shots, keys, arrow, step, visited, found, pops, lipids, Sound, sun, escape, commit, setGoal, reset, act, start, swimTo: (id) => swimTo(PROJECTS.find((p) => p.id === id)), tick: (s) => { for (let i = 0; i < Math.round(s * 30); i++) update(1 / 30); if (s > 0.1) drawFrame(); }, state: () => ({ warp: !!warp, card: cardFor?.id, shown, goal: fate.goal, cur: fate.cur, kills: fate.kills, stock }), info: () => renderer.info.render };
