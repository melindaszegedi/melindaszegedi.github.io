// Models sculpted in code for the cells' own worlds: organs, and cells that are not in cells.glb.
// A shape is a function that says how far a point is from its surface; skin() turns it into a mesh.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const { sqrt, abs, min, max, floor, sin, cos, exp } = Math;
const mix = (a, b, t) => a + (b - a) * t, step = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const soft = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; }; // union with a rounded seam
const egg = (x, y, z, e) => { const a = (x - e[0]) / e[3], b = (y - e[1]) / e[4], c = (z - e[2]) / e[5], n = sqrt(a * a + b * b + c * c), g = sqrt((a / e[3]) ** 2 + (b / e[4]) ** 2 + (c / e[5]) ** 2); return n < 1e-5 ? -min(e[3], e[4], e[5]) : (n * (n - 1)) / g; };
// a limb runs from one ball to the next: [x, y, z, r, x, y, z, r]
const limb = (x, y, z, l) => { const bx = l[4] - l[0], by = l[5] - l[1], bz = l[6] - l[2], px = x - l[0], py = y - l[1], pz = z - l[2], t = max(0, min(1, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz || 1))), dx = px - bx * t, dy = py - by * t, dz = pz - bz * t; return sqrt(dx * dx + dy * dy + dz * dz) - (l[3] + (l[7] - l[3]) * t); };
const all = (list, k) => (x, y, z) => { let d = 1e3; for (const l of list) d = soft(d, l.length === 8 ? limb(x, y, z, l) : egg(x, y, z, l), k); return d; };
// a chain of balls [x, y, z, r], rounded off
export function chain(pts, n = 5) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2]))), out = [], N = (pts.length - 1) * n, at = (i) => { const u = (i / N) * (pts.length - 1), k = min(pts.length - 2, floor(u)), v = c.getPoint(i / N); return [v.x, v.y, v.z, mix(pts[k][3], pts[k + 1][3], u - k)]; };
  for (let i = 0; i < N; i++) out.push([...at(i), ...at(i + 1)]); return out;
}
const hash = (x, y, z) => { const h = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return h - floor(h); };
const noise = (x, y, z) => { const X = floor(x), Y = floor(y), Z = floor(z); x -= X; y -= Y; z -= Z; x = x * x * (3 - 2 * x); y = y * y * (3 - 2 * y); z = z * z * (3 - 2 * z); return mix(mix(mix(hash(X, Y, Z), hash(X + 1, Y, Z), x), mix(hash(X, Y + 1, Z), hash(X + 1, Y + 1, Z), x), y), mix(mix(hash(X, Y, Z + 1), hash(X + 1, Y, Z + 1), x), mix(hash(X, Y + 1, Z + 1), hash(X + 1, Y + 1, Z + 1), x), y), z); };

// Surface nets. Blocks far from the surface are skipped. `n` is the number of steps along the longest side.
export function skin(f, lo, hi, n = 60, slack = 0) {
  const size = [0, 1, 2].map((i) => hi[i] - lo[i]), h = max(...size) / n, [X, Y, Z] = size.map((s) => Math.ceil(s / h) + 2), XY = X * Y, F = new Float32Array(XY * Z), B = 6, far = ((B - 1) / 2) * h * 1.74 + h * 1.5 + slack;
  for (let bz = 0; bz < Z; bz += B) for (let by = 0; by < Y; by += B) for (let bx = 0; bx < X; bx += B) {
    const m = (B - 1) / 2, d = f(lo[0] + (bx + m) * h, lo[1] + (by + m) * h, lo[2] + (bz + m) * h), skip = abs(d) > far;
    for (let z = bz; z < min(Z, bz + B); z++) for (let y = by; y < min(Y, by + B); y++) for (let x = bx; x < min(X, bx + B); x++) F[x + X * y + XY * z] = skip ? d : f(lo[0] + x * h, lo[1] + y * h, lo[2] + z * h);
  }
  const id = new Int32Array(XY * Z).fill(-1), pos = [], tri = [], c = new Float32Array(8), E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let z = 0; z < Z - 1; z++) for (let y = 0; y < Y - 1; y++) for (let x = 0; x < X - 1; x++) {
    const i = x + X * y + XY * z; let neg = 0; for (let k = 0; k < 8; k++) if ((c[k] = F[i + (k & 1) + X * ((k >> 1) & 1) + XY * (k >> 2)]) < 0) neg++;
    if (!neg || neg === 8) continue; let px = 0, py = 0, pz = 0, m = 0;
    for (const [a, b] of E) { if (c[a] < 0 === c[b] < 0) continue; const t = c[a] / (c[a] - c[b]); px += mix(a & 1, b & 1, t); py += mix((a >> 1) & 1, (b >> 1) & 1, t); pz += mix(a >> 2, b >> 2, t); m++; }
    id[i] = pos.length / 3; pos.push(lo[0] + (x + px / m) * h, lo[1] + (y + py / m) * h, lo[2] + (z + pz / m) * h);
  }
  const quad = (a, b, c, d, out) => (out ? tri.push(a, b, c, a, c, d) : tri.push(a, c, b, a, d, c));
  for (let z = 1; z < Z - 1; z++) for (let y = 1; y < Y - 1; y++) for (let x = 1; x < X - 1; x++) {
    const i = x + X * y + XY * z, s = F[i] < 0;
    if (s !== F[i + 1] < 0) quad(id[i - X - XY], id[i - XY], id[i], id[i - X], s);
    if (s !== F[i + X] < 0) quad(id[i - 1 - XY], id[i - XY], id[i], id[i - 1], !s);
    if (s !== F[i + XY] < 0) quad(id[i - 1 - X], id[i - X], id[i], id[i - 1], s);
  }
  const g = new THREE.BufferGeometry(), nor = new Float32Array(pos.length), e = h * 0.6;
  for (let i = 0; i < pos.length; i += 3) { const [x, y, z] = [pos[i], pos[i + 1], pos[i + 2]], a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), q = f(x, y, z + e) - f(x, y, z - e), l = sqrt(a * a + b * b + q * q) || 1; nor[i] = a / l; nor[i + 1] = b / l; nor[i + 2] = q / l; }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setIndex(tri); return g;
}
// push a point onto the surface, `up` above it
function onto(f, p, up = 0) { for (let i = 0; i < 12; i++) { const d = f(p.x, p.y, p.z) - up, e = 0.02, a = f(p.x + e, p.y, p.z) - d - up, b = f(p.x, p.y + e, p.z) - d - up, c = f(p.x, p.y, p.z + e) - d - up, l = sqrt(a * a + b * b + c * c) || 1; p.x -= (a / l) * d * 0.8; p.y -= (b / l) * d * 0.8; p.z -= (c / l) * d * 0.8; } return p; }
// a vessel that follows the surface through a few waypoints
export function creep(f, pts, r, up = 0.03, n = 10) { const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), m = pts.length * n, q = Array.from({ length: m + 1 }, (_, i) => onto(f, c.getPoint(i / m), up)); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q), m * 2, r, 7); }
const cache = {}, once = (k, fn) => (cache[k] ??= fn());

// ───────────────────────── heart, seen from the front: its right side is on your left
export const heart = () => once('heart', () => {
  const LV = [chain([[0.7, 1, -0.5, 1.75], [1.35, -1, 0, 1.75], [2.2, -3.1, 0.6, 0.8]], 3)].flat(), RV = chain([[-1.1, 0.9, 0.7, 1.45], [-0.2, -1, 1.05, 1.3], [1.5, -2.7, 1, 0.6]], 3), out = chain([[-0.3, 0.6, 1.4, 1], [0.45, 1.9, 1.4, 0.72]], 2);
  const vent = all([...LV, ...RV, ...out], 0.5), atria = all([[-2.35, 2.05, -0.1, 1.35, 1.55, 1.3], [-1.5, 2.5, 1, 0.85, 0.6, 0.55], [1.1, 2.55, -1.5, 1.7, 1.15, 1.2], [2.35, 2.35, -0.1, 0.5, 0.65, 0.95]], 0.45), f = (x, y, z) => soft(vent(x, y, z), atria(x, y, z), 0.22);
  const muscle = skin(f, [-4.2, -4.4, -3.4], [4, 4.4, 3.2], 84), p = muscle.attributes.position, N = p.count, pull = new Float32Array(N * 3), lat = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), v = step(-0.35, 0.35, atria(x, y, z) - vent(x, y, z)); // 1 ventricle, 0 atrium
    const t = max(0, min(1, (1.2 - y) / 4.2)), ax = mix(0.2, 2.1, t), az = mix(0.2, 0.7, t), cx = x < -0.4 ? -2.1 : 1.3, cz = x < -0.4 ? 0.1 : -1.3;
    pull.set([mix(cx - x, ax - x, v) * 0.17, mix(2.3 - y, (0.4 - y) * 0.45, v) * 0.17, mix(cz - z, az - z, v) * 0.17], i * 3);
    // when each spot is switched on, in seconds: atria from the sinoatrial node, ventricles from the apex up; second value from a scar
    lat.set([mix(sqrt((x + 2.2) ** 2 + (y - 3.3) ** 2 + (z - 0.2) ** 2) * 0.03, sqrt((x - 1.7) ** 2 + (y + 2.6) ** 2 + (z - 0.7) ** 2) * 0.034, v), sqrt((x - 2.6) ** 2 + (y + 0.6) ** 2 + (z - 1) ** 2) * 0.05, v], i * 3);
  }
  muscle.setAttribute('aPull', new THREE.BufferAttribute(pull, 3)); muscle.setAttribute('aLat', new THREE.BufferAttribute(lat, 3));
  const aorta = skin(all([...chain([[-0.35, 1.6, -0.1, 0.62], [-0.75, 3.4, 0.1, 0.66], [-0.45, 4.75, -0.25, 0.62], [0.6, 5.3, -0.9, 0.58], [1.5, 4.6, -1.7, 0.52], [1.7, 2.9, -2.5, 0.48]], 4), [-0.55, 4.9, -0.2, 0.3, -0.95, 6.5, 0, 0.24], [0.15, 5.3, -0.6, 0.26, 0.1, 6.7, -0.45, 0.2], [0.85, 5.2, -1, 0.26, 1.25, 6.5, -1, 0.2]], 0.18), [-2, 1, -3.4], [2.6, 6.6, 1], 62);
  const blue = skin(all([...chain([[0.45, 1.8, 1.35, 0.66], [0.75, 3, 1, 0.6], [0.9, 3.75, 0.2, 0.52], [2.1, 4.05, -0.9, 0.36], [3.3, 4.1, -1.3, 0.28]], 4), ...chain([[0.8, 3.6, 0.2, 0.42], [-0.9, 3.75, -0.95, 0.38], [-3.2, 3.8, -1.2, 0.28]], 4), ...chain([[-2.4, 2.8, -0.2, 0.55], [-2.35, 4.4, -0.2, 0.46], [-2.3, 6.2, -0.1, 0.42]], 3), [-2.5, 1.2, -0.7, 0.5, -2.5, -1.2, -1, 0.44]], 0.12), [-3.9, -1.7, -1.9], [3.7, 6.1, 2.2], 84);
  const art = [creep(f, [[0.5, 2.1, 1.6], [1.15, 0.8, 1.9], [1.35, -0.8, 1.9], [1.9, -2.4, 1.6], [2.35, -3.6, 1]], 0.085), creep(f, [[1.2, 0.5, 1.9], [2.1, -0.4, 1.5], [2.7, -1.6, 1]], 0.055), creep(f, [[0.7, 2, 1.4], [1.9, 1.7, 0.9], [2.6, 1.4, 0]], 0.065), creep(f, [[-0.7, 1.9, 1.5], [-1.6, 1.1, 1.7], [-2.2, 0.2, 1.1], [-2.1, -0.6, 0.3]], 0.075), creep(f, [[-1.7, 0.9, 1.7], [-0.9, -0.4, 2.2], [0.2, -1.8, 2.2]], 0.05)];
  return { muscle, aorta, blue, art };
});

// ───────────────────────── brain, seen from its left side: the front is on your left
// folds run up and down on top and lengthwise on the temporal lobe, with the lateral sulcus in between
const FOLD = (x, y, z) => abs(sin(mix(5.4 * y, 3.1 * x + 0.9 * y, step(-0.5, 0.5, y - 0.15 - 0.33 * x)) + 10.5 * noise(x * 0.66 + 3, y * 0.66, z * 0.66 + 5) + 3.6 * noise(x * 1.3, y * 1.3 + 9, z * 1.3)));
const sylvian = (x, y, z) => { const t = max(0, min(1, (x + 2.1) / 3.6)), d = abs(y - (-0.35 + 1.15 * t)); return x < -2.6 || x > 1.9 ? 0 : 0.34 * exp(-((d / 0.12) ** 2)) * step(0.9, 1.7, abs(z)) * step(1.9, 1.3, x) * step(-2.6, -2, x); };
const lobes = all([[-0.2, 1.05, 1.15, 3.9, 2.55, 1.75], [-0.2, 1.05, -1.15, 3.9, 2.55, 1.75], [-1.7, -0.75, 1.55, 0.85, 0.9, -0.55, 1.75, 0.85], [-1.7, -0.75, -1.55, 0.85, 0.9, -0.55, -1.75, 0.85]], 0.35);
const cortexF = (x, y, z) => { const d = max(lobes(x, y, z), 0); return d > 0.6 ? d : lobes(x, y, z) + 0.18 * exp(-((FOLD(x, y, z) / 0.42) ** 2)) + sylvian(x, y, z) + 0.3 * exp(-((z / 0.16) ** 2)) * step(0, 1.5, y); };
export const brain = () => once('brain', () => ({
  cortex: skin(cortexF, [-4.4, -2, -3.2], [4, 3.9, 3.2], 104, 0.5),
  small: skin((x, y, z) => { const d = all([[2.15, -1.35, 0.75, 1.3, 0.95, 1.05], [2.15, -1.35, -0.75, 1.3, 0.95, 1.05]], 0.3)(x, y, z); return abs(d) > 0.4 ? d : d + 0.055 * (1 + sin((y + 0.22 * x) * 19)); }, [0.6, -2.6, -2.1], [3.8, -0.1, 2.1], 74, 0.15),
  stem: skin(all(chain([[0.35, -0.3, 0, 0.85], [0.75, -1.5, 0, 0.72], [1.15, -2.6, 0, 0.45], [1.35, -4, 0, 0.34]], 3), 0.1), [-0.8, -4.5, -1.1], [2.1, 0.7, 1.1], 42),
  // arteries spreading over the cortex, for the capillary world
  tree: once('tree', () => {
    const out = []; let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647 - 0.5; };
    const grow = (x, y, a, w, len, z) => { const pts = [[x, y, z]]; for (let i = 0; i < 4; i++) { a += r() * 0.7; x += cos(a) * len; y += sin(a) * len; pts.push([x, y, z]); if (w > 0.035 && i > 0 && i < 4) grow(x, y, a + (r() > 0 ? 0.8 : -0.8), w * 0.62, len * 0.72, z); } if (pts.every(([u, v]) => ((u + 0.2) / 3.9) ** 2 + ((v - 1.05) / 2.6) ** 2 < 1.05)) out.push(creep(lobes, pts, w, 0.06, 5)); };
    for (const a of [2.5, 1.9, 1.35, 0.8, 0.25]) grow(-0.9, -0.1, a, 0.085, 0.72, 2.6);
    return out;
  }),
}));

// ───────────────────────── knee, seen from the front. The lower leg is its own part, so it can bend and press
export const knee = () => once('knee', () => {
  const thigh = all([[0, 7.5, 0, 0.95, 0, 3.6, 0, 1.05], [0, 3.6, 0, 1.05, 0, 2.3, 0, 1.55], [-1.2, 1.3, -0.1, 1.15, 1.25, 1.5], [1.2, 1.3, -0.1, 1.15, 1.25, 1.5]], 0.6), leg = all([[0, -1.45, 0, 2.4, 0.9, 1.6], [0, -1.8, 0, 1.45, 0, -3.6, 0, 0.95], [0, -3.6, 0, 0.95, 0, -7.5, 0, 0.8]], 0.7), shin = (x, y, z) => max(leg(x, y, z), y + 1.22), cap = (x, y, z) => egg(x, y, z, [0, 1.75, 1.95, 0.95, 1.05, 0.42]);
  const over = (f, t, y0, y1) => (x, y, z) => max(f(x, y, z) - t, y0 - y, y - y1, -(f(x, y, z) - 0.02)); // a layer on the bone
  return {
    femur: skin(thigh, [-2.6, -0.2, -2], [2.6, 7.4, 2], 74), tibia: skin(shin, [-2.7, -7.4, -2], [2.7, -0.5, 2], 70), fibula: skin(all([[2.15, -2.1, -0.75, 0.5, 2.05, -3.2, -0.75, 0.28], [2.05, -3.2, -0.75, 0.28, 1.95, -7.5, -0.7, 0.26]], 0.2), [1.4, -7.4, -1.5], [2.8, -1.4, 0], 60), patella: skin(cap, [-1.2, 0.5, 1.3], [1.2, 3, 2.6], 34),
    upper: skin(over(thigh, 0.27, -0.6, 1.75), [-2.8, -0.4, -2], [2.8, 2, 2], 78), lower: skin((x, y, z) => max((sqrt((x / 2.35) ** 2 + (z / 1.6) ** 2) - 1) * 1.6, y + 0.93 - 0.09 * abs(x), -1.24 - y), [-2.8, -1.7, -2], [2.8, -0.3, 2], 78),
  };
});

// ───────────────────────── lungs, seen from the front, with the airways inside
export const lungs = () => once('lungs', () => {
  const half = (m, notch) => { const f = all([[m * 2.2, 1.2, 0, 1.6, 2.2, 1.4], [m * 2.5, -1, -0.1, 2, 2, 1.65], [m * 1.8, 2.6, 0, 0.95, 1.05, 0.85]], 0.8); // fissures cut each lung into lobes
    return (x, y, z) => { let d = f(x, y, z); if (d > 0.8) return d; d = max(d, 0.75 - abs(x), -2.55 + 0.25 * abs(x) - y); if (notch) d = max(d, 1.05 - sqrt((x - 0.55) ** 2 + (y + 1.1) ** 2 + (z - 0.9) ** 2)); const cut = (q) => 0.13 * exp(-((q / 0.07) ** 2)); return d + cut(y - 0.15 + 0.55 * z + 0.12 * abs(x)) + (notch ? 0 : cut(y - 1.1 + 0.1 * z) * step(0, 0.5, z)); }; };
  const box = [[-4.9, -3.3, -2.1], [4.9, 4.1, 2.1]], air = [], inn = [1, -1].map((m) => half(m, m > 0)), r3 = (() => { let s = 5; return () => { s = (s * 16807) % 2147483647; return s / 2147483647 - 0.5; }; })();
  const grow = (p, a, b, w, len, n) => { const e = [p[0] + sin(a) * len, p[1] - cos(a) * len, p[2] + b * len]; if (n < 5 && inn[+(e[0] < 0)](...e) > -0.16) return; air.push([...p, w, ...e, w * 0.8]); if (n) for (const s of [-1, 1]) grow(e, a + s * (0.5 + r3() * 0.25), b * 0.5 + r3() * 0.9, w * 0.68, len * 0.76, n - 1); }; // stays inside the lung
  for (const m of [-1, 1]) { grow([0, 1.5, 0], m * 1.15, 0, 0.24, 1.35, 5); grow([m * 1.23, 0.95, 0], m * 2.5, 0.05, 0.17, 1.15, 4); }
  const pipe = air.map((l) => { const a = new THREE.Vector3(l[0], l[1], l[2]), b = new THREE.Vector3(l[4], l[5], l[6]), g = new THREE.CylinderGeometry(l[3], l[7], a.distanceTo(b) + l[3] * 0.6, 7, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), b.clone().sub(a).normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); return g; });
  const rings = Array.from({ length: 9 }, (_, i) => new THREE.TorusGeometry(0.42, 0.07, 6, 24).rotateX(Math.PI / 2).translate(0, 1.75 + i * 0.29, 0));
  return { left: skin(half(1, true), ...box, 84, 0.3), right: skin(half(-1, false), ...box, 84, 0.3), air: mergeGeometries([...pipe, new THREE.CylinderGeometry(0.36, 0.36, 2.9, 20, 1, true).translate(0, 2.9, 0), ...rings]), ends: air.filter((l) => l[3] < 0.08).map((l) => l.slice(4, 7)) };
});

// ───────────────────────── thigh bone with a window on its marrow
export const femur = () => once('femur', () => {
  const f = all([[-1.75, 4.7, 0, 0.98, 0.98, 0.98], [-1.55, 4.6, 0, 0.62, -0.1, 3.5, 0, 0.72], [0.45, 3.9, 0, 0.72, 0.85, 0.7], ...chain([[0, 3.6, 0, 0.88], [0.16, 1.4, 0.1, 0.66], [0.1, -1.6, 0.1, 0.68], [0, -3.7, 0, 1.05]], 3), [-0.75, -4.5, -0.05, 0.92, 0.85, 1], [0.75, -4.5, -0.05, 0.92, 0.85, 1]], 0.5);
  const cut = (x, y, z) => egg(x, y, z, [0.35, 0.2, 1.1, 1, 3.1, 1.15]); // the opening at the front
  return { bone: skin((x, y, z) => max(f(x, y, z), -cut(x, y, z), -(f(x, y, z) + 0.24)), [-3, -5.6, -1.4], [1.9, 5.9, 1.4], 104, 0.3), marrow: skin((x, y, z) => { const d = f(x, y, z) + 0.3; return abs(d) > 0.5 ? d : d + 0.09 * (noise(x * 3.4, y * 3.4, z * 3.4) - 0.5); }, [-2.8, -5.4, -1.3], [1.8, 5.7, 1.3], 84, 0.2) };
});

// ───────────────────────── lymph node: a bean with follicles under its rim, vessels that lead in and one that leads out
export const lymphnode = () => once('lymphnode', () => {
  const body = all([[0, 0, 0, 3.1, 2.15, 1.6]], 0.3), f = (x, y, z) => -soft(-body(x, y, z), sqrt((x - 0.1) ** 2 + ((y + 2.5) * 0.9) ** 2 + (z * 0.8) ** 2) - 1.15, 0.6), tube = (pts, r) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 30, r, 10);
  const spots = [[-2.2, -0.35], [-2.05, 0.65], [-1.2, 1.3], [0, 1.52], [1.2, 1.3], [2.05, 0.65], [2.2, -0.35]].map(([x, y], i) => [x, y, i % 2 ? 0.35 : -0.15, 0.5]);
  return { shell: skin(f, [-3.5, -2.5, -2], [3.5, 2.5, 2], 74), spots, into: [tube([[-5, 1.6, 0.2], [-3.9, 1.5, 0.1], [-2.6, 1.35, 0]], 0.17), tube([[-2.7, 3.9, 0.3], [-1.9, 3, 0.2], [-1.1, 1.95, 0]], 0.17), tube([[0.9, 4.2, 0], [0.7, 3.2, 0], [0.4, 2.1, 0]], 0.17), tube([[3.9, 3.2, 0.2], [3, 2.5, 0.1], [1.9, 1.65, 0]], 0.17)], out: tube([[0, -1.2, 0], [0.05, -2.4, 0.1], [0.5, -3.7, 0.2], [0.4, -5, 0.1]], 0.3), blood: [tube([[-0.5, -0.9, 0.2], [-0.75, -2.3, 0.3], [-1.3, -3.6, 0.3], [-1.5, -5, 0.2]], 0.19), tube([[-0.1, -0.8, -0.2], [-0.35, -2.3, -0.2], [-0.5, -3.7, -0.2], [-0.6, -5, -0.2]], 0.22)] };
});

// ───────────────────────── thymus: two uneven lobes with horns towards the neck, each made of many small lobules
export const thymus = () => once('thymus', () => {
  const lobes = [[[0.55, 3.2, -0.1, 0.32], [0.62, 1.9, 0, 0.62], [1.05, 0.4, 0.15, 1.05], [1.75, -1.3, 0.2, 1.15], [2.1, -2.5, 0.05, 0.55]], [[-0.7, 2.6, -0.1, 0.34], [-0.6, 1.4, 0, 0.7], [-0.95, 0, 0.1, 1], [-1.35, -1.6, 0.15, 0.85], [-1.45, -2.4, 0, 0.45]]];
  return lobes.map((pts, n) => { // lobules: balls packed along the lobe, with deep seams between them
    const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2]))), bumps = []; for (let i = 0; i < 64; i++) { const u = (i + 0.5) / 64, k = min(pts.length - 2, floor(u * (pts.length - 1))), r = mix(pts[k][3], pts[k + 1][3], u * (pts.length - 1) - k), p = c.getPoint(u), a = i * 2.39996 + n; bumps.push([p.x + cos(a) * r * 0.62, p.y, p.z + sin(a) * r * 0.45, 0.2 + r * 0.34, 0.2 + r * 0.32, 0.2 + r * 0.3]); }
    return skin(all(bumps, 0.07), [-3.2, -3.6, -1.7], [3.6, 3.9, 1.9], 104, 0.1);
  });
});

// ───────────────────────── liver, seen from the front: its big right lobe is on your left
export const liver = () => once('liver', () => {
  const f = all([[-1.75, 0.35, 0, 2.5, 2.05, 1.7], [-2.6, -0.8, -0.1, 1.5, 1.5, 1.35], [0.9, 0.95, 0.15, 2.1, 1.1, 1.15], [2.9, 1.25, 0.1, 1.3, 0.55, 0.7]], 0.9), g = (x, y, z) => { let d = f(x, y, z); if (d > 0.7) return d; d = max(d, -(y + 1.85 - 0.62 * (x + 2.4)) * 0.85); return d + 0.16 * exp(-(((x - 0.35 - 0.12 * y) / 0.09) ** 2)) * step(-0.2, 0.4, z); };
  const tube = (pts, r) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 30, r, 12);
  return { body: skin(g, [-4.6, -2.7, -2], [4.5, 2.8, 2.1], 92, 0.3), gall: skin(all(chain([[-0.55, -0.2, 0.9, 0.22], [-0.95, -0.95, 1.15, 0.42], [-1.2, -1.75, 1.2, 0.5]], 3), 0.1), [-2, -2.6, 0.3], [0, 0.3, 2], 34), portal: tube([[0, -0.1, 0.5], [0.25, -1.2, 0.4], [0.3, -2.4, 0.2], [0.2, -4, 0.1]], 0.3), artery: tube([[0.2, -0.1, 0.8], [0.75, -1, 0.7], [1.2, -1.9, 0.5], [1.4, -3.6, 0.3]], 0.15), bile: tube([[-0.3, -0.2, 0.95], [-0.15, -1.2, 0.85], [-0.2, -2.4, 0.6], [-0.1, -3.8, 0.4]], 0.13), cava: tube([[-0.5, 4, -1], [-0.45, 2, -1.2], [-0.4, -0.5, -1.4], [-0.4, -4, -1.2]], 0.42) };
});

// ───────────────────────── gut, seen from the front: the small intestine in coils, framed by the large one
export const gut = () => once('gut', () => {
  const V3 = (p) => new THREE.Vector3(...p), tube = (c, m, k, r) => { // a tube whose width changes along the way
    const g = new THREE.TubeGeometry(c, m, 1, k), p = g.attributes.position, q = V3([0, 0, 0]); for (let i = 0; i <= m; i++) { c.getPointAt(i / m, q); const w = r(i / m); for (let j = 0; j <= k; j++) { const n = i * (k + 1) + j; p.setXYZ(n, q.x + (p.getX(n) - q.x) * w, q.y + (p.getY(n) - q.y) * w, q.z + (p.getZ(n) - q.z) * w); } } g.computeVertexNormals(); return g; };
  const pts = [[-0.7, 3.5, -0.3], [0.6, 3.1, 0]], rows = 6; for (let r = 0; r < rows; r++) { const y = 2.3 - r * 0.82, W = 2.15 - 0.16 * abs(r - 2.2), s = r % 2 ? -1 : 1; for (let i = 0; i <= 5; i++) { const u = (i / 5) * 2 - 1; pts.push([-s * u * W, y + 0.2 * sin(i * 2.3 + r), 0.45 + 0.34 * sin(i * 1.9 + r * 1.3) + (1 - u * u) * 0.35]); } } pts.push([-2.3, -2.55, 0.1], [-3, -2.3, -0.1]);
  const small = new THREE.CatmullRomCurve3(pts.map(V3), false, 'centripetal'), large = new THREE.CatmullRomCurve3([[-3.15, -3.1, 0], [-3.3, -1.6, 0], [-3.35, 0.4, -0.1], [-3.25, 2.3, -0.1], [-2.4, 3.05, 0.1], [0, 2.95, 0.25], [2.4, 3.3, 0.1], [3.25, 2.5, -0.1], [3.35, 0.4, -0.1], [3.25, -1.6, 0], [2.5, -2.7, 0.1], [1.1, -2.9, 0], [0.2, -3.4, -0.3], [0, -4.5, -0.3]].map(V3), false, 'centripetal');
  return { small: tube(small, 420, 16, (u) => 0.36 + 0.02 * sin(u * 330)), large: tube(large, 260, 20, (u) => (0.6 - 0.12 * u) * (1 - 0.17 * abs(cos(u * 62)) ** 5)), path: small, out: large };
});

// ───────────────────────── pelvis and lower spine, seen from the front, with places for the marrow inside
export const pelvis = () => once('pelvis', () => {
  const turned = (x, y, z, e, a, b) => { x -= e[0]; y -= e[1]; z -= e[2]; const c = cos(a), s = sin(a), X = x * c - z * s, Z = x * s + z * c, C = cos(b), D = sin(b), Y = y * C - Z * D, W = y * D + Z * C; return egg(X, Y, W, [0, 0, 0, e[3], e[4], e[5]]); };
  const spine = all([...[1.75, 2.95, 4.15].map((y) => [0, y, -0.75, 0.86, 0.47, 0.66]), ...[1.75, 2.95, 4.15].flatMap((y) => [[0.5, y, -1, 0.2, 1.55, y + 0.1, -1.1, 0.12], [-0.5, y, -1, 0.2, -1.55, y + 0.1, -1.1, 0.12]])], 0.2), sacrum = all([...chain([[0, 0.85, -0.95, 0.78], [0, 0, -1.25, 0.62], [0, -1, -1.35, 0.36], [0, -1.7, -1.05, 0.16]], 3), [0.95, 0.75, -1, 0.85, 0.5, 0.42], [-0.95, 0.75, -1, 0.85, 0.5, 0.42]], 0.35);
  const lower = all([...chain([[2.15, -0.75, 0, 0.66], [1.45, -1.35, 0.65, 0.34], [0.42, -1.75, 1, 0.36]], 3), ...chain([[2.15, -0.9, -0.1, 0.6], [1.95, -2.1, -0.25, 0.42], [1.5, -2.95, 0, 0.4]], 3), ...chain([[1.5, -2.95, 0, 0.38], [0.95, -2.45, 0.6, 0.24], [0.42, -1.9, 0.95, 0.3]], 3)], 0.22);
  const half = (x, y, z) => { const wing = max(turned(x, y, z, [2.35, 1.05, -0.25, 1.85, 1.75, 0.62], -0.62, 0.3), -turned(x, y, z, [1.75, 1.45, 0.75, 1.75, 1.6, 0.78], -0.62, 0.3)); return max(soft(wing, lower(x, y, z), 0.5), 0.52 - sqrt((x - 2.35) ** 2 + (y + 0.85) ** 2 + (z - 0.55) ** 2)); }, f = (x, y, z) => min(soft(half(abs(x), y, z), sacrum(x, y, z), 0.16), spine(x, y, z));
  const lo = [-4.4, -3.6, -2.1], hi = [4.4, 4.8, 1.9], inside = []; let s = 11; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let i = 0; i < 30000 && inside.length < 420; i++) { const p = [0, 1, 2].map((k) => mix(lo[k], hi[k], r())); if (f(...p) < -0.12) inside.push(p); }
  return { bone: skin(f, lo, hi, 112, 0.25), inside };
});

// ───────────────────────── cells. Same units as cells.glb: about 1 across the body, on the floor plane
const ang = (d) => (d * Math.PI) / 180;
const arms = (list, y = 0) => list.flatMap(([d, L, r0 = 0.2, r1 = 0.06, bend = 0.25]) => { const a = ang(d), s = a + bend; return chain([[0, y, 0, r0 * 1.5], [cos(a) * L * 0.55, y, sin(a) * L * 0.55, r0], [cos(s) * L, y * 0.4, sin(s) * L, r1]], 3); });
const twigs = (list, L = 0.6, r = 0.07) => list.flatMap(([d, at, side]) => { const a = ang(d), x = cos(a) * at, z = sin(a) * at, b = a + side; return [[x, 0, z, r, x + cos(b) * L, 0.1, z + sin(b) * L, r * 0.6]]; });
const SHAPES = {
  pacemaker: () => ({ f: [[0, 0, 0, 0.72, 0.5, 0.46], ...arms([[8, 2, 0.24], [172, 2, 0.24], [-28, 1.6, 0.16], [205, 1.5, 0.16]])], box: [2.3, 0.8, 1.5], nuc: [[0, 0, 0, 0.32]] }),
  fibroblast: () => ({ f: [[0, 0, 0, 1.05, 0.3, 0.5], ...arms([[12, 2.6, 0.2, 0.05, 0.15], [186, 2.7, 0.2, 0.05, 0.18], [60, 1.5, 0.15, 0.05], [-52, 1.6, 0.15, 0.05, -0.3], [145, 1.4, 0.13, 0.05]])], box: [2.9, 0.5, 1.9], nuc: [[0, 0.02, 0, 0.36]] }),
  synovial: () => ({ f: [[0, 0, 0, 0.8, 0.5, 0.65], ...arms([[25, 1.9, 0.22], [95, 1.6, 0.2], [170, 1.9, 0.22], [235, 1.6, 0.2], [310, 1.8, 0.2]])], box: [2.2, 0.8, 2.1], nuc: [[0, 0.02, 0, 0.36]] }),
  oligodendrocyte: () => ({ f: [[0, 0, 0, 0.62, 0.55, 0.62], ...arms([[60, 1.9, 0.12, 0.09], [118, 1.9, 0.12, 0.09], [92, 1.6, 0.11, 0.09, 0], [-60, 1.9, 0.12, 0.09], [-118, 1.9, 0.12, 0.09], [-92, 1.6, 0.11, 0.09, 0]])], box: [1.8, 0.7, 2.2], nuc: [[0, 0, 0, 0.34]] }),
  microglia: () => ({ f: [[0, 0, 0, 0.58, 0.38, 0.42], ...arms([[15, 1.7, 0.11, 0.04], [75, 1.6, 0.1, 0.04, -0.4], [130, 1.7, 0.11, 0.04, 0.3], [190, 1.7, 0.1, 0.04], [250, 1.6, 0.11, 0.04, -0.35], [310, 1.7, 0.1, 0.04]]), ...twigs([[24, 1.1, 0.7], [20, 1.35, -0.8], [62, 1.05, -0.8], [66, 1.1, 0.8], [140, 1.1, 0.8], [138, 1.3, -0.7], [200, 1.1, -0.8], [198, 1.3, 0.8], [240, 1.1, 0.8], [238, 1.2, -0.8], [320, 1.1, 0.8], [318, 1.3, -0.7]], 0.55, 0.05)], box: [2.1, 0.6, 2.1], nuc: [[0, 0, 0, 0.26]], k: 0.09, n: 76 }),
  osteocyte: () => ({ f: [[0, 0, 0, 0.95, 0.42, 0.5], ...arms([[10, 1.9, 0.08, 0.04], [40, 1.7, 0.08, 0.04], [75, 1.5, 0.08, 0.04], [110, 1.5, 0.08, 0.04], [145, 1.7, 0.08, 0.04], [175, 1.9, 0.08, 0.04], [208, 1.7, 0.08, 0.04], [245, 1.5, 0.08, 0.04], [285, 1.5, 0.08, 0.04], [325, 1.7, 0.08, 0.04]])], box: [2.1, 0.6, 1.8], nuc: [[0, 0, 0, 0.32]] }),
  osteoclast: () => ({ f: [[0, 0.1, 0, 1.5, 0.75, 1.2], [1.1, -0.1, 0.5, 0.6, 0.45, 0.5], [-1.1, -0.1, 0.6, 0.65, 0.45, 0.5], [0.2, -0.1, -1, 0.7, 0.45, 0.45], [-0.9, -0.1, -0.6, 0.6, 0.45, 0.5]], box: [2.1, 1.1, 1.9], nuc: [[-0.7, 0.2, 0.1, 0.27], [-0.2, 0.3, -0.45, 0.27], [0.35, 0.3, 0.35, 0.27], [0.8, 0.2, -0.2, 0.27], [-0.15, 0.3, 0.45, 0.27], [0.3, 0.35, -0.15, 0.25]] }),
  // the lung
  type1: () => ({ f: [[0, 0.04, 0, 0.62, 0.3, 0.5], [-1.5, -0.12, 0.1, 1.3, 0.1, 0.95], [1.5, -0.12, -0.1, 1.3, 0.1, 0.95], [0, -0.12, 0, 1.5, 0.1, 0.8]], box: [3, 0.5, 1.4], nuc: [[0, 0.06, 0, 0.3]], k: 0.3, n: 70 }),
  type2: () => ({ f: [[-0.35, 0, 0.3, 0.72, 0.66, 0.66], [0.35, 0, 0.3, 0.72, 0.66, 0.66], [-0.35, 0, -0.3, 0.72, 0.66, 0.66], [0.35, 0, -0.3, 0.72, 0.66, 0.66]], box: [1.4, 0.9, 1.3], nuc: [[0.1, -0.05, 0, 0.42]], k: 0.4 }),
  // the bone marrow
  megakaryocyte: () => ({ f: [[0, 0.1, 0, 1.6, 0.95, 1.4], [1.3, 0, 0.7, 0.5, 0.45, 0.45], [-1.2, 0, 0.9, 0.5, 0.45, 0.5], [0.2, 0, -1.3, 0.55, 0.45, 0.45], [-1.4, 0, -0.6, 0.5, 0.45, 0.5], [1.2, 0, -0.8, 0.5, 0.45, 0.5]], box: [2.1, 1.3, 2], nuc: [[-0.6, 0.2, 0, 0.48], [0, 0.3, -0.4, 0.5], [0.55, 0.2, 0.05, 0.5], [0, 0.25, 0.4, 0.46], [-0.35, 0.35, 0.45, 0.36], [0.4, 0.35, -0.5, 0.36]] }),
  reticular: () => ({ f: [[0, 0, 0, 0.72, 0.34, 0.5], ...arms([[8, 2.5, 0.15, 0.06, 0.15], [70, 2, 0.14, 0.06, -0.2], [128, 2.2, 0.14, 0.06], [190, 2.6, 0.15, 0.06, 0.12], [248, 2, 0.14, 0.06, -0.25], [308, 2.2, 0.14, 0.06]]), ...twigs([[14, 1.7, 0.8], [66, 1.3, -0.8], [140, 1.5, -0.8], [196, 1.7, 0.7], [236, 1.3, 0.9], [318, 1.4, -0.8]], 0.8, 0.07)], box: [2.9, 0.6, 2.5], nuc: [[0, 0.02, 0, 0.32]], k: 0.12, n: 76 }),
  // the lymph node
  fdc: () => ({ f: [[0, 0, 0, 0.8, 0.42, 0.6], ...arms([[0, 2.3, 0.13, 0.05, 0.3], [40, 2.1, 0.12, 0.05, -0.3], [82, 2, 0.12, 0.05, 0.3], [122, 2.1, 0.12, 0.05, -0.2], [165, 2.3, 0.13, 0.05, 0.3], [205, 2.2, 0.12, 0.05, -0.3], [248, 2, 0.12, 0.05, 0.25], [290, 2, 0.12, 0.05, -0.3], [328, 2.2, 0.12, 0.05, 0.2]]), ...twigs([[10, 1.4, 0.9], [8, 1.8, -0.8], [30, 1.3, -0.9], [92, 1.3, 0.9], [115, 1.4, -0.9], [175, 1.4, 0.9], [173, 1.8, -0.7], [195, 1.3, 0.8], [256, 1.3, -0.9], [282, 1.3, 0.8], [334, 1.4, -0.8]], 0.65, 0.06)], box: [2.6, 0.7, 2.6], nuc: [[-0.27, 0.03, 0.05, 0.27], [0.3, 0.03, -0.05, 0.27]], k: 0.1, n: 84 }),
  plasma: () => ({ f: [[0, 0, 0, 1.15, 0.74, 0.86]], box: [1.4, 1, 1.1], nuc: [[-0.6, 0.02, 0, 0.36]] }),
  // the thymus
  epithelial: () => ({ f: [[0, 0, 0, 0.85, 0.42, 0.7], ...arms([[20, 1.9, 0.24, 0.12, 0.1], [88, 1.6, 0.22, 0.12], [150, 1.9, 0.24, 0.12, -0.1], [212, 1.8, 0.22, 0.12], [275, 1.6, 0.22, 0.12], [332, 1.8, 0.22, 0.12]])], box: [2.2, 0.7, 2.1], nuc: [[0, 0.02, 0, 0.36]] }),
  // the liver
  hepatocyte: () => ({ f: [[0, 0, 0, 0.7, 0.6, 0.7], ...[0, 60, 120, 180, 240, 300].map((d) => [cos(ang(d)) * 0.62, 0, sin(ang(d)) * 0.62, 0.5, 0.56, 0.5])], box: [1.4, 0.9, 1.4], nuc: [[-0.32, 0.05, 0.05, 0.3], [0.36, 0.05, -0.05, 0.3]], k: 0.25 }),
  stellate: () => ({ f: [[0, 0, 0, 0.75, 0.42, 0.55], ...arms([[15, 2, 0.17, 0.05, 0.3], [70, 1.7, 0.15, 0.05, -0.3], [140, 1.9, 0.16, 0.05], [200, 2, 0.17, 0.05, -0.2], [255, 1.7, 0.15, 0.05], [320, 1.9, 0.16, 0.05, -0.3]])], box: [2.3, 0.7, 2.1], nuc: [[-0.05, 0, 0, 0.26]] }),
  // the gut: the side of the lumen is up on the screen (-z), like the enterocyte
  goblet: () => ({ f: [[0, 0, -0.5, 0.82, 0.62, 0.95], ...chain([[0, 0, 0.2, 0.55], [0, 0, 0.95, 0.34], [0, 0, 1.6, 0.3]], 3)], box: [1.1, 0.9, 2], nuc: [[0, 0, 0.95, 0.3]], k: 0.3 }),
  paneth: () => ({ f: chain([[0, 0, -1.25, 0.34], [0, 0, -0.3, 0.62], [0, 0, 0.7, 0.95]], 4), box: [1.2, 1.1, 1.8], nuc: [[0, -0.05, 0.85, 0.42]], k: 0.2 }),
  eec: () => ({ f: [...chain([[0, 0, -1.6, 0.14], [0, 0, -0.6, 0.26], [0, 0, 0.45, 0.6], [0, 0, 0.95, 0.5]], 4), ...chain([[0.2, 0, 1, 0.24], [1, 0, 1.3, 0.12], [1.9, 0, 1.25, 0.1]], 3)], box: [2.1, 0.8, 2], nuc: [[0, 0, 0.5, 0.32]], k: 0.16 }),
  // the brain
  interneuron: () => ({ f: [[0, 0, 0, 0.72, 0.6, 0.66], ...arms([[10, 1.8, 0.15, 0.06, 0.35], [52, 1.7, 0.13, 0.05, -0.35], [95, 1.8, 0.15, 0.06, 0.3], [140, 1.7, 0.13, 0.05, -0.3], [182, 1.9, 0.15, 0.06, 0.35], [226, 1.7, 0.13, 0.05, -0.3], [270, 1.8, 0.15, 0.06, 0.3], [318, 1.7, 0.13, 0.05, -0.35]]), ...twigs([[22, 1.2, 0.8], [40, 1.2, -0.8], [108, 1.2, 0.8], [128, 1.2, -0.8], [196, 1.2, 0.8], [214, 1.2, -0.8], [284, 1.2, 0.8], [306, 1.2, -0.8]], 0.6, 0.055), ...[33, 77, 122, 161, 208, 249, 296, 338].map((d) => [cos(ang(d)) * 1.75, 0.05, sin(ang(d)) * 1.75, 0.13, 0.13, 0.13])], box: [2.2, 0.8, 2.2], nuc: [[0, 0.02, 0, 0.34]], k: 0.11, n: 76 }),
  opc: () => ({ f: [[0, 0, 0, 0.46, 0.4, 0.42], ...arms([[0, 1.8, 0.08, 0.04, 0.4], [36, 1.9, 0.08, 0.04, -0.4], [70, 1.7, 0.08, 0.04, 0.4], [108, 1.9, 0.08, 0.04, -0.4], [144, 1.8, 0.08, 0.04, 0.4], [180, 1.9, 0.08, 0.04, -0.4], [216, 1.8, 0.08, 0.04, 0.4], [252, 1.7, 0.08, 0.04, -0.4], [290, 1.9, 0.08, 0.04, 0.4], [326, 1.8, 0.08, 0.04, -0.4]]), ...twigs([[10, 1, 1], [28, 1.1, -1], [80, 1, 1], [100, 1.1, -1], [154, 1, 1], [172, 1.1, -1], [226, 1, 1], [244, 1, -1], [300, 1.1, 1], [318, 1, -1]], 0.55, 0.045)], box: [2.1, 0.6, 2.1], nuc: [[0, 0, 0, 0.27]], k: 0.08, n: 84 }),
  ependymal: () => ({ f: [...[-1, 1].flatMap((x) => [-1, 1].map((z) => [x * 0.42, -0.25, z * 0.4, 0.62, 0.62, 0.6])), ...Array.from({ length: 16 }, (_, i) => { const x = ((i % 4) - 1.5) * 0.42, z = (floor(i / 4) - 1.5) * 0.4, b = 0.22; return [[x, 0.25, z, 0.07, x + b * 0.5, 0.85, z, 0.06], [x + b * 0.5, 0.85, z, 0.06, x + b * 1.8, 1.4, z, 0.045]]; }).flat()], box: [1.5, 1.6, 1.4], nuc: [[0, -0.35, 0, 0.36]], k: 0.12, n: 78 }),
  choroid: () => ({ f: [...[-1, 1].flatMap((x) => [-1, 1].map((z) => [x * 0.45, -0.2, z * 0.42, 0.64, 0.66, 0.62])), ...Array.from({ length: 13 }, (_, i) => { const a = i * 2.4, r = sqrt(i / 13) * 0.85; return [cos(a) * r, 0.42, sin(a) * r, 0.13, cos(a) * r * 1.08, 0.72, sin(a) * r * 1.08, 0.17]; })], box: [1.4, 1.1, 1.3], nuc: [[0, -0.25, 0, 0.4]], k: 0.1, n: 66 }),
  // a band around a vessel that runs along x
  ring: () => ({ f: [...chain(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 2 * Math.PI; return [sin(a) * 0.12, cos(a) * 1.12, sin(a) * 1.12, 0.17 + 0.16 * max(0, cos(a))]; }), 3), [0, 1.22, 0, 0.5, 0.26, 0.5]], box: [0.8, 1.7, 1.6], nuc: [[0, 1.26, 0, 0.22]], k: 0.2 }),
  // the blood cells: what tells them apart is the nucleus and the granules
  band: () => ({ f: [[0, 0, 0, 1.02, 0.78, 0.98], [0.6, 0.05, 0.4, 0.42, 0.4, 0.4]], box: [1.4, 1.1, 1.3], nuc: [[0.32, 0.05, 0.4, 0.2], [-0.05, 0.05, 0.46, 0.22], [-0.38, 0.05, 0.24, 0.23], [-0.46, 0.05, -0.12, 0.23], [-0.22, 0.05, -0.42, 0.22], [0.16, 0.05, -0.48, 0.2]] }),
  monocyte: () => ({ f: [[0, 0, 0, 1.2, 0.86, 1.12], [0.85, 0, 0.45, 0.5, 0.42, 0.42], [-0.8, 0, 0.6, 0.45, 0.4, 0.42], [0.2, 0, -0.95, 0.5, 0.42, 0.4]], box: [1.6, 1.1, 1.6], nuc: [[-0.32, 0.05, -0.28, 0.36], [0.08, 0.05, -0.42, 0.36], [0.44, 0.05, -0.2, 0.34], [-0.44, 0.05, 0.08, 0.32]] }),
  granulocyte: () => ({ f: [[0, 0, 0, 1.08, 0.82, 1.04], [0.5, 0, -0.55, 0.45, 0.4, 0.4]], box: [1.4, 1.1, 1.4], nuc: [[-0.36, 0.05, 0.05, 0.36], [0.4, 0.05, -0.1, 0.36], [0.02, 0.05, -0.08, 0.16]] }),
  mast: () => ({ f: [[0, 0, 0, 1.12, 0.84, 1], ...[20, 75, 130, 190, 245, 310].map((d) => [cos(ang(d)) * 0.95, 0, sin(ang(d)) * 0.85, 0.36, 0.34, 0.34])], box: [1.6, 1.1, 1.5], nuc: [[0, 0.05, 0, 0.36]] }),
  erythroblast: () => ({ f: [[0, 0, 0, 0.92, 0.74, 0.9]], box: [1.2, 1, 1.2], nuc: [[0.36, 0.04, -0.1, 0.36]] }),
  red: () => ({ f: [...chain(Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * 2 * Math.PI; return [cos(a) * 0.92, 0, sin(a) * 0.92, 0.36]; }), 2), [0, 0, 0, 0.9, 0.13, 0.9]], box: [1.6, 0.6, 1.6], nuc: [], k: 0.16 }), // a disc with a dip, no nucleus
  platelet: () => ({ f: [[0, 0, 0, 0.86, 0.3, 0.74], ...arms([[20, 1.35, 0.1, 0.05], [95, 1.2, 0.1, 0.05], [165, 1.35, 0.1, 0.05], [240, 1.25, 0.1, 0.05], [310, 1.3, 0.1, 0.05]])], box: [1.7, 0.6, 1.6], nuc: [], k: 0.18 }),
  fat: () => ({ f: [[0, 0, 0, 1.55, 1.2, 1.5], [1.28, 0, 0.7, 0.4, 0.3, 0.34]], box: [1.9, 1.5, 1.8], nuc: [[1.32, 0, 0.72, 0.24]], k: 0.4 }),
  osteoblast: () => ({ f: [[-0.35, 0, 0, 0.86, 0.68, 0.72], [0.45, -0.05, 0, 0.8, 0.6, 0.68], ...arms([[150, 1.5, 0.12, 0.05], [205, 1.5, 0.12, 0.05], [25, 1.6, 0.12, 0.05], [-22, 1.6, 0.12, 0.05]], -0.2)], box: [1.9, 1, 1.4], nuc: [[-0.62, 0.05, 0, 0.36]], k: 0.3 }),
  schwann: () => ({ f: [[0, 0.05, 0, 1.1, 0.55, 0.72], [-2.1, 0, 0, 0.4, 2.1, 0, 0, 0.4]], box: [2.8, 0.9, 1.1], nuc: [[0, 0.22, 0, 0.3]], k: 0.4 }),
  // the gut
  column: () => ({ f: chain([[0, 0, -1.15, 0.52], [0, 0, 0, 0.58], [0, 0, 1.1, 0.5]], 4), box: [0.9, 0.9, 1.9], nuc: [[0, 0, 0.55, 0.34]], k: 0.2 }),
  tuft: () => ({ f: [...chain([[0, 0, -1, 0.26], [0, 0, -0.2, 0.52], [0, 0, 0.6, 0.55], [0, 0, 1.4, 0.3]], 4), ...[-0.2, -0.1, 0, 0.1, 0.2].flatMap((x, i) => [[x * 0.7, (i % 2) * 0.12 - 0.06, -1.05, 0.055, x * 1.5, (i % 2) * 0.16 - 0.08, -1.85, 0.05]])], box: [0.9, 0.9, 2.05], nuc: [[0, 0, 0.45, 0.33]], k: 0.09, n: 70 }),
  mcell: () => ({ f: [[0, 0, -0.85, 1.25, 0.55, 0.36], ...chain([[-0.95, 0, -0.7, 0.36], [-1.05, 0, 0.2, 0.34], [-0.9, 0, 1.15, 0.36]], 3), ...chain([[0.95, 0, -0.7, 0.36], [1.05, 0, 0.2, 0.34], [0.9, 0, 1.15, 0.36]], 3)], box: [1.7, 0.9, 1.7], nuc: [[-1, 0, 0.45, 0.26]], k: 0.3 }),
  spindle: () => ({ f: [[0, 0, 0, 1.2, 0.42, 0.5], [-2.3, 0, 0, 0.14, 0, 0, 0, 0.42], [0, 0, 0, 0.42, 2.3, 0, 0, 0.14]], box: [2.7, 0.7, 0.8], nuc: [[0, 0.04, 0, 0.3], [0.3, 0.04, 0, 0.26], [-0.3, 0.04, 0, 0.26]], k: 0.3, n: 62 }),
  oak: () => ({ f: [[0, 0.02, 0, 1.15, 0.26, 0.9], ...Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 2 * Math.PI; return [cos(a) * 1.35, -0.06, sin(a) * 1.05, 0.42, 0.17, 0.36]; })], box: [2, 0.6, 1.7], nuc: [[0, 0.1, 0, 0.32]], k: 0.14, n: 62 }),
  cajal: () => ({ f: [[0, 0, 0, 0.78, 0.36, 0.42], ...arms([[6, 2.6, 0.15, 0.05, 0.2], [176, 2.6, 0.15, 0.05, -0.2], [48, 1.9, 0.12, 0.05, 0.3], [-44, 1.9, 0.12, 0.05, -0.3], [138, 1.9, 0.12, 0.05, -0.3], [222, 1.9, 0.12, 0.05, 0.3]]), ...twigs([[14, 1.8, 0.8], [2, 1.5, -0.8], [170, 1.8, -0.8], [180, 1.5, 0.8], [60, 1.3, 0.7], [-56, 1.3, -0.7]], 0.7, 0.05)], box: [2.9, 0.6, 2.3], nuc: [[0, 0.02, 0, 0.3]], k: 0.1, n: 76 }),
  mesothelial: () => ({ f: [[0, 0.02, 0, 0.9, 0.24, 0.9], ...[0, 60, 120, 180, 240, 300].map((d) => [cos(ang(d)) * 0.95, -0.02, sin(ang(d)) * 0.95, 0.6, 0.18, 0.6])], box: [1.8, 0.6, 1.8], nuc: [[0, 0.1, 0, 0.36]], k: 0.3, n: 60 }),
  // lies on top of a vessel that runs along x, its arms reach around it
  pericyte: () => ({ f: [[0, 0.24, 0, 0.62, 0.36, 0.5], ...[-1.55, -0.6, 0.6, 1.55].flatMap((x, i) => [1, -1].map((s) => chain([[x * 0.5, 0.08, 0, 0.14], [x, 0, 0.05 * s, 0.13], [x + 0.05 * s, -0.3, 0.72 * s, 0.1], [x + 0.1 * s, -0.98, 1.06 * s, 0.05]], 3))).flat(), [-1.9, 0, 0, 0.09, 1.9, 0, 0, 0.09]], box: [2.2, 1.3, 1.4], nuc: [[0, 0.28, 0, 0.27]] }),
};
// → { g, mats, low } like a cell from cells.glb
export function grow(K, name, color) {
  const s = once('cell ' + name, () => { const d = SHAPES[name](), [x, y, z] = d.box; return { ...d, geo: skin(all(d.f, d.k || 0.24), [-x, -y, -z], [x, y, z], d.n || 54) }; });
  const g = new THREE.Group(), body = new THREE.Mesh(s.geo, K.stain(color, { fill: 0.06, rim: 1.15, pow: 2.1, wob: 0.07 })), mats = [body.material]; g.add(body);
  const look = K.stain('#3560ff', { fill: 0.6, rim: 0.4, pow: 1.5, marker: new THREE.Color(color).lerp(new THREE.Color('#4a6bff'), 0.55) }); mats.push(look);
  for (const [x, y, z, r] of s.nuc) { const n = new THREE.Mesh(BALL, look); n.position.set(x, y, z); n.scale.set(r * 1.15, r * 0.85, r); g.add(n); }
  s.geo.computeBoundingBox(); return { g, mats, low: s.geo.boundingBox.min.y };
}
const BALL = new THREE.IcosahedronGeometry(1, 3);
