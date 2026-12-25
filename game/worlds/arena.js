// What the immune cells' worlds share: round tissue cells that carry proteins on their surface, streams of molecules, and a bar with a legend.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const { sin, cos, sqrt, hypot, PI } = Math, UP = new THREE.Vector3(0, 1, 0);
export const step = (a, b, x) => { const v = Math.max(0, Math.min(1, (x - a) / (b - a))); return v * v * (3 - 2 * v); };
export const PALE = ['#46ff8f', '#ff5ce1', '#2ff5d0', '#ff8f3d', '#ab8cff'];
// places on a honeycomb, from the middle outwards
export const hex = (gap, far) => { const out = []; for (let q = -9; q <= 9; q++) for (let r = -9; r <= 9; r++) { const x = gap * (q + r / 2), z = gap * r * 0.866; if (hypot(x, z) <= far) out.push([x, z]); } return out.sort((a, b) => hypot(...a) - hypot(...b)); };

// ───────────────────────── proteins on a cell: colour and shape. Every one has its own shape, so colour is never the only sign
const flat = (list) => mergeGeometries(list.map((g) => (g.index ? g.toNonIndexed() : g))), stalk = (h) => new THREE.CylinderGeometry(0.04, 0.05, h, 6).translate(0, h / 2, 0), ball = (r, x, y, z, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 9, 7).scale(sx, sy, sz).translate(x, y, z);
const PINS = {
  ps: ['#ffe14f', 20, () => ball(0.17, 0, 0.1, 0)], // a lipid, so it lies in the membrane
  cd47: ['#4aa8ff', 16, () => flat([stalk(0.34), ball(0.21, 0, 0.44, 0, 1, 0.75, 1)])],
  mhc: ['#46ff8f', 16, () => flat([stalk(0.3), ball(0.13, -0.11, 0.42, 0, 0.8, 1, 1.5), ball(0.13, 0.11, 0.42, 0, 0.8, 1, 1.5)])], // two ridges with a groove for the peptide
  self: ['#7f9bff', 16, () => ball(0.09, 0, 0.55, 0, 0.8, 0.8, 1.7)], // the peptide in that groove: your own, or from a virus
  viral: ['#ffe14f', 16, () => ball(0.13, 0, 0.58, 0, 0.9, 0.9, 1.7)],
  stress: ['#ff3a5c', 16, () => flat([stalk(0.42), new THREE.OctahedronGeometry(0.22).translate(0, 0.6, 0)])],
  hlae: ['#e6ff5c', 14, () => flat([stalk(0.36), new THREE.TorusGeometry(0.16, 0.06, 6, 12).translate(0, 0.54, 0)])],
  pdl1: ['#ff8f3d', 14, () => flat([stalk(0.36), new THREE.ConeGeometry(0.2, 0.3, 8, 1, true).rotateX(PI).translate(0, 0.5, 0)])],
  platelet: ['#ffb3a0', 11, () => flat([ball(0.42, 0, 0.1, 0, 1, 0.36, 0.86), ball(0.09, -0.12, 0.34, 0, 0.8, 1, 1.5), ball(0.09, 0.05, 0.34, 0, 0.8, 1, 1.5)])],
  ab: ['#ffffff', 14, null],
};
export const PIN = Object.fromEntries(Object.entries(PINS).map(([k, v]) => [k, v[0]]));
let yGeo; // the antibody from the models: it lies flat, with its two arms towards +x. On a cell it stands on those arms
export const antibody = (K) => (yGeo ??= (() => { const g = K.prop('prop_antibody')[0].geometry.clone(); g.computeBoundingBox(); const b = g.boundingBox, s = 1 / Math.max(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z); g.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, -(b.min.z + b.max.z) / 2).scale(s, s, s); return g; })());

export function crowd(w, K, max, kinds, scene = w.scene) {
  const { stain, place, lerp, ease, P, R, TAU } = K, list = [], white = { fill: 0.075, rim: 1.05, pow: 2, wob: 0.1 };
  const mesh = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.count = 0; scene.add(m); return m; };
  const round = new THREE.IcosahedronGeometry(1, 4), body = mesh(round, stain('#ffffff', white), max), nuc = mesh(round, stain('#ffffff', { fill: 0.6, rim: 0.4, pow: 1.5, marker: '#6f8dff' }), max), bleb = mesh(new THREE.IcosahedronGeometry(1, 2), stain('#ffffff', { ...white, fill: 0.12 }), max * 7);
  const LOOK = { well: [null, '#3f6dff', 1], sick: ['#d4ff1f', '#ff3050', 1.02], dying: ['#7d88c8', '#c3ccff', 0.88], tumour: ['#ff5cc8', '#ff8f3d', 1.08], beta: ['#ffd98a', '#3f6dff', 1] }; for (const k in LOOK) LOOK[k] = LOOK[k].map((c) => (typeof c === 'string' ? new THREE.Color(c) : c));
  const pins = kinds.map((k, j) => {
    const [color, per, geo] = PINS[k], m = mesh(geo ? geo() : antibody(K).clone().rotateZ(-PI / 2).translate(0, 0.5, 0), stain(color, { fill: 0.62, rim: 0.7 }), max * per), on = { self: 'mhc', viral: 'mhc' }[k] || k, turn = on === 'mhc' ? 0 : kinds.indexOf(on) * 1.13; // peptides sit on their MHC molecule
    const at = Array.from({ length: per }, (_, i) => { const y = 0.12 + 0.82 * ((i + 0.5) / per), a = i * 2.39996 + turn, r = sqrt(1 - y * y), n = new THREE.Vector3(cos(a) * r, y, sin(a) * r); return [n, new THREE.Quaternion().setFromUnitVectors(UP, n)]; }); return { k, m, per, at };
  });
  const c1 = new THREE.Color(), p1 = new THREE.Vector3(), s1 = new THREE.Vector3(), m1 = new THREE.Matrix4(), DARK = new THREE.Color('#ff2a4a');
  const o = {
    list, reach: 99, // how close you have to be to see the proteins
    add(more) { const c = { x: 0, z: 0, r: 2.3, h: R(0, TAU), ph: R(0, 9), look: 'well', tint: new THREE.Color(PALE[Math.floor(R(0, 4.99))]).multiplyScalar(R(0.45, 0.75)), pins: {}, amt: {}, show: 0, seen: true, size: 1, s: 1, flash: 0, lit: 0, dim: 0, q: 0, hot: 0, near: 0, bleb: 0, lift: 0, ox: 0, oz: 0, ...more }; c.col = (LOOK[c.look][0] || c.tint).clone(); c.ncol = LOOK[c.look][1].clone(); c.size = LOOK[c.look][2]; list.push(c); return c; },
    drop(c) { const i = list.indexOf(c); if (i >= 0) list.splice(i, 1); }, clear() { list.length = 0; },
    seen(yes, now) { list.forEach((c) => { c.seen = yes; if (now) c.show = +yes; }); },
    gap: (c) => hypot(c.x - P.x, c.z - P.z) - c.r * c.s - P.radius * 0.8,
    near(far, ok) { let best = null, d = far; for (const c of list) { if (c.ghost || (ok && !ok(c))) continue; const g = o.gap(c); if (g < d) { d = g; best = c; } } return best; },
    update(dt, t) {
      const e = ease(4, dt); let nb = 0; w.solids = list.filter((c) => !c.ghost); pins.forEach((p) => (p.n = 0));
      list.forEach((c, i) => {
        const [col, ncol, size] = LOOK[c.hide && c.near < 0.4 ? 'well' : c.look]; c.show = lerp(c.show, +c.seen, ease(5, dt)); c.col.lerp(col || c.tint, ease(3, dt)); c.ncol.lerp(ncol, ease(3, dt)); c.size = lerp(c.size, size, ease(3, dt)); c.flash *= Math.exp(-2.4 * dt); c.q = Math.max(0, c.q - dt); c.hot *= Math.exp(-1.6 * dt); c.bleb = lerp(c.bleb, +(c.look === 'dying'), ease(1.6, dt)); c.near = lerp(c.near, +(o.gap(c) < o.reach), ease(7, dt));
        const s = c.r * c.s * c.size * c.show, br = 1 + sin(t * 1.5 + c.ph) * 0.014, y = s * 0.72 + c.lift, x = c.x + c.ox, z = c.z + c.oz, k = (1 + c.lit + c.flash * 1.6) * (1 - c.dim); c.y = y;
        body.setMatrixAt(i, place(x, y, z, c.h, s1.set(s, s * 0.8 * br, s))); body.setColorAt(i, c1.copy(c.col).lerp(DARK, Math.min(1, c.hot)).multiplyScalar(k)); nuc.setMatrixAt(i, place(x + cos(c.h) * s * 0.14, y - s * 0.05, z + sin(c.h) * s * 0.14, c.h, s1.set(s * 0.44, s * 0.36, s * 0.4))); nuc.setColorAt(i, c1.copy(c.ncol).multiplyScalar(1 - c.dim * 0.8));
        if (c.bleb > 0.02) for (let j = 0; j < 7; j++) { const a = j * 2.4 + c.ph, b = 0.25 + 0.5 * ((j * 0.37) % 1), q = (0.24 + 0.1 * sin(t * 1.9 + j * 2 + c.ph)) * s * c.bleb, r = s * (0.95 + 0.06 * sin(t * 1.3 + j)); bleb.setMatrixAt(nb, place(x + cos(a) * r * sqrt(1 - b * b), y + b * s * 0.8, z + sin(a) * r * sqrt(1 - b * b), 0, q)); bleb.setColorAt(nb++, c1.copy(c.col).multiplyScalar(k)); }
        for (const p of pins) {
          const to = c.pins[p.k] || 0, v = (c.amt[p.k] = lerp(c.amt[p.k] || 0, to, e)), q = v * c.show * c.near * (1 - c.dim); if (q < 0.02) continue; const n = Math.ceil(p.per * Math.min(1, v * 1.4));
          for (let j = 0; j < n; j++) { const [nn, quat] = p.at[j]; p1.set(x + nn.x * s, y + nn.y * s * 0.8, z + nn.z * s); p.m.setMatrixAt(p.n++, m1.compose(p1, quat, s1.setScalar(Math.min(1, q * 1.3) * (0.72 + c.r * 0.22)))); }
        }
      });
      for (const [m, n] of [[body, list.length], [nuc, list.length], [bleb, nb], ...pins.map((p) => [p.m, p.n])]) { m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    },
  };
  return o;
}

// molecules on their way: from one point to another, or out of (into) a point when there is no `to`
export function stream(K, S, scene, n, color, more = {}) {
  const o = { from: [0, 1.4, 0], to: null, r0: 1, r1: 5, on: 0, amp: 0, speed: 0.4, wide: 1, spread: 0.6, end: 0.2, ...more };
  const f = S.motes(scene, n, color, (i, t, q) => {
    const v = (t * o.speed + i * 0.7549) % 1, a = i * 2.4, [x, y, z] = o.from; q.s = o.amp * Math.min(1, v * 7, (1 - v) * 7);
    if (!o.to) { const r = K.lerp(o.r0, o.r1, v); q.x = x + cos(a) * r; q.z = z + sin(a) * r; q.y = y + ((i % 3) - 1) * 0.3; return; }
    const k = v * v * (3 - 2 * v), b = sin(k * PI) * o.wide * ((i % 5) - 2) * 0.5, sp = K.lerp(o.spread, o.end, k); q.x = K.lerp(x, o.to[0], k) + cos(a) * sp + b * 0.3; q.z = K.lerp(z, o.to[2], k) + sin(a) * sp + b; q.y = K.lerp(y, o.to[1], k) + sin(k * PI) * 0.4;
  }, more.size || 0.17);
  o.run = (dt, t) => { o.amp = K.lerp(o.amp, +o.on, K.ease(5, dt)); f.m.visible = o.amp > 0.01; if (f.m.visible) f(t); }; f.m.visible = false; return o;
}

// a bar with a name on the left and a count on the right, and what the shapes on the cells mean
export function bar(K, S, left, key = [], warm = true) {
  S.panel.innerHTML = `<div class="ends tight"><span>${left}</span><b></b></div><div class="held"><i></i></div>${legend(key)}<p class="hint" role="status"></p>`; S.panel.hidden = false; K.measure(); const i = S.panel.querySelector('.held i'), b = S.panel.querySelector('.ends b');
  return { set(v) { i.style.width = K.clamp(v, 0, 1) * 100 + '%'; i.classList.toggle('bad', warm && v > 0.66); }, text(s) { if (b.textContent !== s) b.textContent = s; } };
}
export const legend = (key) => (key.length ? `<div class="key">${key.map(([k, name]) => `<span style="--k:${PIN[k] || k}"><i></i>${name}</span>`).join('')}</div>` : '');

// antibodies that float in the tissue until you fetch one
export function gifts(w, K, n) {
  const m = new THREE.InstancedMesh(antibody(K), K.stain('#ffffff', { fill: 0.7, rim: 0.7 }), n), list = Array.from({ length: n }, () => ({ x: 0, z: 0, on: false, s: 0, wait: 0 })); m.frustumCulled = false; w.scene.add(m);
  return {
    list, clear() { list.forEach((g) => (g.on = false)); }, put(i, x, z) { Object.assign(list[i], { x, z, on: true }); },
    take() { const g = list.find((q) => q.on && hypot(q.x - K.P.x, q.z - K.P.z) < K.P.radius + 1.5); if (g) { g.on = false; K.ring(g.x, g.z, '#ffffff', 5); K.Sound.tone(K.PENTA[5], 0.25, 'triangle', 0.12); } return g; },
    nearest() { return list.filter((q) => q.on).sort((a, b) => hypot(a.x - K.P.x, a.z - K.P.z) - hypot(b.x - K.P.x, b.z - K.P.z))[0] || null; },
    update(dt, t) { list.forEach((g, i) => { g.s = K.lerp(g.s, +g.on, K.ease(6, dt)); m.setMatrixAt(i, K.place(g.x, 2.2 + sin(t * 2 + i) * 0.3, g.z, t + i, g.s * 2.6)); }); m.instanceMatrix.needsUpdate = true; },
  };
}

// other cells like you: each goes to the nearest cell it wants, and touch(m, c) says what happens there. Without one it goes home
export function chase(K, mates, C, dt, speed, want, touch) {
  mates.forEach((m, i) => {
    if (!m.t || m.t.ghost || !C.list.includes(m.t) || !want(m.t)) { m.wait = 0; m.t = C.list.filter((c) => !c.ghost && want(c) && !mates.some((q) => q !== m && q.t === c)).sort((a, b) => hypot(a.x - m.x, a.z - m.z) - hypot(b.x - m.x, b.z - m.z))[0]; }
    const c = m.t, x = c ? c.x : m.x0, z = c ? c.z : m.z0, d = hypot(x - m.x, z - m.z), far = c ? c.r + 1.5 : 0.3, v = speed * (m.slow || 1); if (d > far) { m.x += ((x - m.x) / d) * v * dt; m.z += ((z - m.z) / d) * v * dt; m.g.rotation.y = Math.atan2(-(z - m.z), x - m.x); m.wait = 0; } else if (c) { m.wait += dt; touch(m, c, i); }
  });
}

// antibodies in flight or stuck to something; fn(i, t, q) puts number i at q, turned by q.a
export function flock(K, scene, n, color, fn, size = 1.5) {
  const m = new THREE.InstancedMesh(antibody(K), K.stain(color, { fill: 0.7, rim: 0.7 }), n), q = { x: 0, y: 0, z: 0, s: 1, a: 0, tilt: 0 }; m.frustumCulled = false; m.visible = false; scene.add(m);
  return Object.assign((t) => { for (let i = 0; i < n; i++) { q.s = 1; q.a = q.tilt = 0; fn(i, t, q); m.setMatrixAt(i, K.place(q.x, q.y, q.z, q.a, Math.max(0, q.s) * size, q.tilt)); } m.instanceMatrix.needsUpdate = true; }, { m });
}
// a cell from the models in another colour
export const tinted = (K, id, color) => () => { const o = K.cloneCell(id); o.mats[0].uniforms.uColor.value.set(color); return o; };
