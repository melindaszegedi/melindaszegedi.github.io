// What the barrier, the gut and the marrow share: molecules with a shape of their own, streams of them, membranes and small bars.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const { cos, sin, PI } = Math, join = (l) => mergeGeometries(l.map((g) => (g.index ? g.toNonIndexed() : g)));
export const step = (a, b, x) => { const v = Math.max(0, Math.min(1, (x - a) / (b - a))); return v * v * (3 - 2 * v); };
const plate = (n, r, hole = 0) => { // a flat tile with n corners, for the sugars
  const ring = (P, R0) => { for (let i = 0; i <= n; i++) { const a = (i / n) * 2 * PI + PI / 2; P[i ? 'lineTo' : 'moveTo'](cos(a) * R0, sin(a) * R0); } return P; }, s = ring(new THREE.Shape(), r); if (hole) s.holes.push(ring(new THREE.Path(), hole));
  return new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 1 }).rotateX(-PI / 2);
};
const MAKE = {
  glucose: () => plate(6, 0.62), galactose: () => plate(6, 0.66, 0.36), fructose: () => plate(5, 0.62), ketone: () => plate(3, 0.6),
  toxin: () => join([new THREE.IcosahedronGeometry(0.42, 1), ...Array.from({ length: 9 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 9, v = new THREE.Vector3(cos(i * 2.4) * Math.sqrt(1 - y * y), y, sin(i * 2.4) * Math.sqrt(1 - y * y)); return new THREE.ConeGeometry(0.15, 0.5, 6).translate(0, 0.6, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v)); })]),
  pill: () => new THREE.CapsuleGeometry(0.3, 0.62, 4, 12).rotateZ(PI / 2), ball: () => new THREE.IcosahedronGeometry(0.3, 2), pair: () => join([new THREE.IcosahedronGeometry(0.24, 2).translate(-0.19, 0, 0), new THREE.IcosahedronGeometry(0.24, 2).translate(0.19, 0, 0)]),
  carrier: () => join([new THREE.IcosahedronGeometry(0.42, 2).translate(-0.34, 0, 0), new THREE.IcosahedronGeometry(0.42, 2).translate(0.34, 0, 0)]), // transferrin has two halves
  lipid: () => join([new THREE.IcosahedronGeometry(0.33, 2), new THREE.CylinderGeometry(0.055, 0.055, 0.8, 5).rotateX(PI / 2).translate(-0.12, 0, 0.62), new THREE.CylinderGeometry(0.055, 0.055, 0.8, 5).rotateX(PI / 2).translate(0.12, 0, 0.62)]),
  sickle: () => { const g = new THREE.TorusGeometry(0.72, 0.24, 8, 22, PI * 0.95).rotateX(-PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(-p.getZ(i), p.getX(i)), k = 0.25 + 0.75 * sin(Math.max(0, Math.min(PI, a / 0.95))), cx = cos(a) * 0.72, cz = -sin(a) * 0.72; p.setXYZ(i, cx + (p.getX(i) - cx) * k, p.getY(i) * k, cz + (p.getZ(i) - cz) * k + 0.35); } g.computeVertexNormals(); return g; },
};
const made = {}; export const shape = (k) => (made[k] ??= MAKE[k]());

// many molecules of one kind; fn(i, t, q) puts number i at q, turned by q.a
export function swarm(K, scene, geo, n, color, fn, look) {
  const m = new THREE.InstancedMesh(typeof geo === 'string' ? shape(geo) : geo, K.stain(color, { fill: 0.55, rim: 0.85, ...look }), n), q = {}; m.frustumCulled = false; scene.add(m);
  const run = (t) => { for (let i = 0; i < n; i++) { q.x = q.z = q.a = q.tilt = 0; q.y = 1.5; q.s = 1; fn(i, t, q); m.setMatrixAt(i, K.place(q.x, q.y, q.z, q.a, Math.max(0, q.s), q.tilt)); } m.instanceMatrix.needsUpdate = true; }; run(0); return Object.assign(run, { m });
}
// the same, on its way: path(v, i, q) says where a molecule is at v = 0 … 1. `on` lets them come or stops them
export function flow(K, scene, geo, n, color, path, { size = 1, speed = 0.2, look } = {}) {
  const o = { on: 0, amp: 0, speed, clock: Math.random() * 50 }, f = swarm(K, scene, geo, n, color, (i, t, q) => { const v = (o.clock + i * 0.7549) % 1; q.a = t * 0.5 + i; q.s = 1; path(v, i, q, t); q.s *= size * o.amp * Math.min(1, v * 9, (1 - v) * 9); }, look);
  o.m = f.m; f.m.visible = false; o.run = (dt, t) => { o.amp = K.lerp(o.amp, +o.on, K.ease(4, dt)); o.clock += dt * o.speed; f.m.visible = o.amp > 0.01; if (f.m.visible) f(t); }; return o;
}
// a double layer of lipids from x0 to x1. gaps: [{ x, v }] push it open
export function membrane(K, scene, { x0, x1, z, color, gap = 0.7 }) {
  const n = Math.floor((x1 - x0) / gap), gaps = [], mat = K.stain(color, { fill: 0.3, rim: 0.75, pow: 1.6 }), m = new THREE.InstancedMesh(shape('lipid'), mat, n * 2); m.frustumCulled = false; scene.add(m);
  return { m, mat, gaps, run(t) { for (let i = 0; i < n * 2; i++) { const up = i % 2, b = x0 + (Math.floor(i / 2) + 0.5) * gap; let x = b; for (const g of gaps) { const d = b - g.x; x += Math.sign(d || 1) * g.v * (g.w || 1.7) * Math.exp(-((d / 3.2) ** 2)); } m.setMatrixAt(i, K.place(x, 1.3 + sin(t * 1.4 + i * 0.7) * 0.08, z + (up ? 0.95 : -0.95) + sin(t * 1.1 + b * 0.5) * 0.12, up ? PI : 0, 1)); } m.instanceMatrix.needsUpdate = true; } };
}
// small bars next to each other: [[name, color, warm]]. set(i, 0 … 1, text)
export function bars(K, S, rows, more = '') {
  S.panel.innerHTML = `<div class="bars" style="--n:${rows.length}">${rows.map(([name, color]) => `<div style="--c:${color}"><div class="ends tight"><span>${name}</span><b></b></div><div class="held"><i></i></div></div>`).join('')}</div>${more}<p class="hint" role="status"></p>`; S.panel.hidden = false; K.measure();
  const b = S.panel.querySelectorAll('.bars b'), f = S.panel.querySelectorAll('.bars .held i'); return { set(i, v, text) { if (!f[i]) return; f[i].style.width = K.clamp(v, 0, 1) * 100 + '%'; if (text !== undefined && b[i].textContent !== text) b[i].textContent = text; } };
}
// a name that floats in the picture during the game
export function tag(K, text, color) { const d = document.createElement('div'); d.className = 'wl'; d.style.opacity = 0; d.style.setProperty('--k', color); d.textContent = text; K.$('#labels').append(d); return { d, text(s) { if (d.textContent !== s) d.textContent = s; }, at(x, y, z, o = 1) { K.screen(d, x, y, z, o, -100); } }; }
