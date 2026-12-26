// The wall around the tissue: cells shoulder to shoulder. They turn into the kind of cell you are, they give way a little when you press,
// and in one place they let you through. The signal that shows you where is here too.
// (The older wall, a lipid bilayer with channel proteins, is kept in the git branch game-bilayer-wall.)
import * as THREE from 'three';
import { stain } from './neon.js?v=3';

const TAU = Math.PI * 2, SECT = 14, WAVE = 130; // WAVE: how fast a change runs around the wall
// how a cell stands in the wall: size, room along the wall and across it (in its own units), rows on a computer and on a phone, and how it is turned
const ROUND = { size: 1.95, along: 1.92, across: 1.8, rows: [2, 1] };
const FORM = {
  neuron: { size: 1.45, along: 3.6, across: 2.6, rows: [2, 1], turn: Math.PI / 2 }, chondro: { size: 1.6, along: 2.5, across: 2.2, rows: [2, 1] },
  astrocyte: { size: 1.55, along: 3.1, across: 2.5, rows: [2, 1] }, cardio: { size: 1.75, along: 4.7, across: 1.62, rows: [3, 2], turn: Math.PI / 2 },
  endothelial: { size: 1.85, along: 3.7, across: 1.75, rows: [2, 2], turn: Math.PI / 2 }, entero: { size: 2.1, along: 1.38, across: 2.3, rows: [1, 1], tip: true },
  macrophage: { size: 1.6, along: 3, across: 2.5, rows: [2, 1] }, dendritic: { size: 1.6, along: 2.9, across: 2.5, rows: [2, 1] },
};
export const turnTo = (a, b) => ((((a - b + Math.PI) % TAU) + TAU) % TAU) - Math.PI; // the short way from b to a

export function makeWall({ scene, R0, cloneCell, coarse, clamp, ease }) {
  const layers = {}, m4 = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), s = new THREE.Vector3(), live = new Set();
  let cur = null, wave = null;
  const wall = { inner: R0 - 3.5, outer: R0 + 3.5, id: '', gap: null, wide: 0 }; // gap: the angle of the opening, wide: how far it stands open
  const put = (l, c) => {
    const a = c.a + c.o / R0, r = c.r + c.b, z = l.f.size * c.s * Math.max(0, c.k);
    m4.compose(p.set(Math.cos(a) * r, c.y, Math.sin(a) * r), q.setFromEuler(e.set(0, -a + (l.f.turn || 0) + c.yaw, l.f.tip ? Math.PI / 2 : 0)), s.setScalar(Math.max(0.0001, z))); for (const g of c.parts) { g.setMatrixAt(c.i, m4); g.userData.dirty = true; }
  };
  function layer(id) {
    if (layers[id]) return layers[id]; const form = FORM[id] || ROUND, f = { ...form, size: form.size * (coarse ? 1.18 : 1) }, rows = f.rows[+coarse], src = cloneCell(id), box = new THREE.Group(), cells = [], n = Math.floor((TAU * R0) / (f.along * f.size));
    for (let row = 0; row < rows; row++) for (let i = 0; i < n; i++) {
      const j = Math.sin(i * 12.9898 + row * 78.233) * 43758.5453, u = j - Math.floor(j); // the same uneven wall every time
      cells.push({ a: ((i + (row % 2) * 0.5) / n) * TAU, r: R0 + (row - (rows - 1) / 2) * f.across * f.size + (u - 0.5) * 0.35, y: (f.tip ? 0.72 : -src.low) * f.size + 0.1, yaw: f.turn || f.tip ? (u - 0.5) * 0.08 : u * TAU, s: 0.93 + u * 0.14, k: 0, o: 0, v: 0, b: 0, w: 0, t: 0, d: 0 });
    }
    src.g.updateMatrixWorld(true); const parts = []; src.g.traverse((o) => { if (o.isMesh) { const g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld); parts.push([g, o.material]); } });
    for (let k = 0; k < SECT; k++) {
      const own = cells.filter((c) => Math.floor((c.a / TAU) * SECT) % SECT === k), mid = ((k + 0.5) / SECT) * TAU;
      const ms = parts.map(([g, look]) => { const m = new THREE.InstancedMesh(g, look, own.length); m.boundingSphere = new THREE.Sphere(new THREE.Vector3(Math.cos(mid) * R0, 1, Math.sin(mid) * R0), (R0 * TAU) / SECT / 2 + 12); box.add(m); return m; });
      own.forEach((c, i) => { c.i = i; c.parts = ms; });
    }
    scene.add(box); return (layers[id] = { id, f, n, cells, box, half: (rows * f.across * f.size) / 2 });
  }
  const settle = () => { if (!wave) return; const { was, now } = wave; wave = null; if (was) was.box.visible = false; now.cells.forEach((c) => { c.k = 1; put(now, c); }); };
  // from here the whole wall turns into this kind of cell. `now` skips the wave
  wall.become = (id, from = 0, now = false) => {
    if (cur?.id === id) return; settle(); const was = cur, l = (cur = layer(id)); l.box.visible = true; wall.id = id; wall.inner = R0 - l.half; wall.outer = R0 + l.half; live.clear();
    l.cells.forEach((c) => { c.k = 0; c.o = c.v = c.b = c.w = 0; c.wait = (Math.abs(turnTo(c.a, from)) * R0) / WAVE; put(l, c); }); was?.cells.forEach((c) => { c.wait = (Math.abs(turnTo(c.a, from)) * R0) / WAVE; });
    wave = { t: 0, was, now: l }; if (now) settle();
  };
  wall.between = (a) => { const w = TAU / cur.n; return (Math.floor(a / w) + 0.5) * w; }; // the nearest place between two cells of the first row
  wall.press = (a, deep) => { for (const c of cur.cells) { const d = Math.abs(turnTo(c.a, a)) * R0; if (d < 9) { c.d = Math.max(c.d, deep * Math.exp((-d * d) / 14)); live.add(c); } } };
  wall.update = (dt) => {
    if (wave) {
      wave.t += dt; let busy = false;
      wave.was?.cells.forEach((c) => { const k = 1 - clamp((wave.t - c.wait) / 0.4, 0, 1); if (k !== c.k) { c.k = k; put(wave.was, c); } });
      wave.now.cells.forEach((c) => { const u = clamp((wave.t - c.wait - 0.12) / 0.6, 0, 1), k = u < 1 ? 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2 : 1; if (u < 1) busy = true; if (k !== c.k) { c.k = k; put(wave.now, c); } });
      if (!busy) settle();
    }
    if (wall.gap !== null && cur) { // the cells beside the opening lean away from it
      const w = cur.f.along * cur.f.size, open = wall.wide + w / 2; for (const c of cur.cells) { const d = turnTo(c.a, wall.gap) * R0; if (Math.abs(d) < w * 3.2) { c.t = (Math.sign(d) || 1) * open * Math.exp(-Math.abs(d) / (w * 1.15)); live.add(c); } }
    }
    for (const c of live) {
      c.v += ((c.t - c.o) * 70 - c.v * 11) * dt; c.o += c.v * dt; c.w += ((c.d - c.b) * 90 - c.w * 8) * dt; c.b += c.w * dt; put(cur, c);
      if (!c.t && !c.d && Math.abs(c.o) + Math.abs(c.v) + Math.abs(c.b) + Math.abs(c.w) < 0.02) live.delete(c); c.t = c.d = 0;
    }
    for (const l of [cur, wave?.was]) l?.box.children.forEach((m) => { if (m.userData.dirty) { m.instanceMatrix.needsUpdate = true; m.userData.dirty = false; } });
  };
  return wall;
}

// The signal: molecules that drift from the gap into the tissue. There are more of them close to the gap, so you can follow them back to it
export function makeSignal({ scene, coarse, lerp, ease }) {
  const N = coarse ? 70 : 130, mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.24, 1), stain('#ffffff', { fill: 0.6, rim: 0.5, pow: 1.4 }), N), m4 = new THREE.Matrix4(), bits = Array.from({ length: N }, () => ({ u: Math.random() ** 2.2, q: Math.random() * 2 - 1, y: 0.7 + Math.random() * 1.9, p: Math.random() * TAU, s: 0.6 + Math.random() * 0.8 }));
  mesh.frustumCulled = false; mesh.visible = false; scene.add(mesh); let aim = null, on = 0, far = 30;
  return {
    color(c) { mesh.material.uniforms.uColor.value.set(c).lerp(new THREE.Color('#ffffff'), 0.08); aim = null; },
    update(dt, t, from, to, want) { // from: the gap, to: you, want: how strong it should be
      on = lerp(on, want, ease(2, dt)); mesh.visible = on > 0.02 && !!from; if (!mesh.visible) return;
      const dx = to.x - from.x, dz = to.z - from.z, d = Math.hypot(dx, dz), a = Math.atan2(dz, dx), inward = Math.atan2(-from.z, -from.x); const goal = d > 9 ? a : inward; aim = aim === null ? goal : aim + turnTo(goal, aim) * ease(1.6, dt); far = lerp(far, Math.max(24, d + 7), ease(1.5, dt));
      const X = Math.cos(aim), Z = Math.sin(aim);
      bits.forEach((b, i) => { b.u += (dt * 6.5) / far; if (b.u > 1) { b.u = Math.random() ** 3 * 0.8; b.q = Math.random() * 2 - 1; b.age = 0; } b.age = Math.min(1, (b.age ?? 1) + dt * 2); const l = b.u * far, w = b.q * (1 + l * 0.17) + Math.sin(t * 1.1 + b.p) * 0.5, z = on * b.age * b.s * Math.min(1, (1 - b.u) * 5) * (1.3 - 0.7 * b.u) * (Math.hypot(from.x + X * l - Z * w - to.x, from.z + Z * l + X * w - to.z) < 2.6 ? 0.35 : 1); m4.makeScale(z, z, z).setPosition(from.x + X * l - Z * w, b.y + Math.sin(t * 1.6 + b.p) * 0.3, from.z + Z * l + X * w); mesh.setMatrixAt(i, m4); });
      mesh.instanceMatrix.needsUpdate = true;
    },
    ahead: (from, d) => (aim === null ? null : [from.x + Math.cos(aim) * d, from.z + Math.sin(aim) * d]), // a place in the stream, this far from the gap
  };
}
