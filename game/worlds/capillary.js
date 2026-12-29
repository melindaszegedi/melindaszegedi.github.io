// The brain's capillaries: the vessels, the cells around one, you with your feet on it, one busy moment step by step, the potassium game, then what goes wrong.
import * as THREE from 'three';
import { grow } from '../shapes.js?v=4';
import { cortex } from './brain.js?v=11';
import { brainCast } from './cast.js?v=2';
import { flow as stream } from './bits.js?v=2';
import { flock } from './arena.js?v=2';

export default function (w, K, S) {
  const { P, Sound, R, V, TAU, clamp, lerp, ease, stain, place } = K, { panel, tell, hint, verb, buzz, chime, scored, pick, motes, gauge } = S;

  // ───────────────────────── the organ, with its vessels lit
  let organ; const first = { name: w.parts[0], text: w.organ, build() { organ = cortex(w, K, S, true); first.scene = organ.scene; first.shot = organ.shot; }, update: (dt, t) => { organ.blood.uniforms.uFlash.value = 0.12 + 0.3 * Math.max(0, Math.sin(t * 5.4)) ** 3; } };

  // ───────────────────────── the cells around a capillary
  const cells = S.lineup(w, brainCast(w, K, S));

  // ───────────────────────── the tissue: three neurons, you, and the vessel you hold
  const VZ = 4.6, HZ = -4.6, TOPY = 4.7, REST = 3, N = K.coarse ? 80 : 130; w.home = [0, HZ, -Math.PI / 2];
  const nerves = [[-13, -13.5], [0, -17], [13, -13.5]].map(([x, z]) => { const d = Math.hypot(x, HZ - 2 - z), o = w.cell('neuron', x, z, Math.atan2(HZ - 2 - z, x), 1.15); o.tx = x - (x / d) * 7; o.tz = z + ((HZ - 2 - z) / d) * 7; return o; });
  const tube = new THREE.CylinderGeometry(2.4, 2.4, 80, 48, 40, true); tube.rotateZ(Math.PI / 2); const wallLook = stain('#2ff5d0', { fill: 0.035, rim: 0.85, pow: 1.9, wob: 0.12 }), wall = new THREE.Mesh(tube, wallLook); w.scene.add(wall);
  const seamLook = stain('#2ff5d0', { fill: 0.5, rim: 0.4 }), seam = new THREE.InstancedMesh(new THREE.TorusGeometry(2.42, 0.05, 6, 48), seamLook, 13); for (let i = 0; i < 13; i++) seam.setMatrixAt(i, place((i - 6) * 6, 0, 0, Math.PI / 2)); seam.frustumCulled = false; wall.add(seam);
  const red = new THREE.InstancedMesh(K.prop('prop_rbc')[0].geometry, K.bloodLook, 30), flow = Array.from({ length: 30 }, (_, i) => [i / 30 + R(-0.01, 0.01), R(-1.1, 1.1), R(-1, 1), R(0, TAU)]); red.frustumCulled = false; w.scene.add(red);
  const holders = [-13.5, 13.5].map((x) => { const o = S.cell(w.scene, grow(K, 'pericyte', '#ffb52e'), x, VZ, 0, 2.3); o.y = TOPY - 0.12 + o.low * o.s; w.cells.push(o); return o; });
  const feet = new THREE.Group(), skin = stain(w.color, { fill: 0.12, rim: 1.1, pow: 1.9 }), paths = [-4.6, 0, 4.6].map((x) => new THREE.CatmullRomCurve3([V(x * 0.12, 1.6, 1), V(x * 0.55, 2.2, 3.6), V(x * 0.95, 3.6, VZ - HZ - 2.3), V(x, 4.55, VZ - HZ - 0.6)]));
  paths.forEach((c) => { feet.add(new THREE.Mesh(new THREE.TubeGeometry(c, 24, 0.36, 10), skin)); const pad = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), skin); pad.scale.set(1.75, 0.42, 1.25); pad.position.copy(c.getPoint(1)); pad.rotation.x = -0.18; feet.add(pad); }); feet.position.set(0, 0, HZ); w.scene.add(feet);
  const clot = new THREE.Mesh(new THREE.IcosahedronGeometry(1.9, 4), stain('#b3122e', { solid: true, fill: 0.5, rim: 0.8, wob: 0.8 })); clot.position.set(-7.5, 2.3, VZ); clot.scale.setScalar(0); w.scene.add(clot);
  // potassium: 0 away, 1 between the cells, 2 on its way into you
  const ionI = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.24, 1), stain('#c9b3ff', { fill: 0.7, rim: 0.7 }), N), ions = Array.from({ length: N }, () => ({ mode: 0, x: 0, y: 0, z: 0 })); ionI.frustumCulled = false; w.scene.add(ionI);
  const label = document.createElement('div'); label.className = 'wl'; label.style.opacity = 0; label.textContent = 'K⁺'; K.$('#labels').append(label);
  const water = motes(w.scene, 48, '#7fd4ff', (i, t, q) => { const u = (t * 0.4 + i * 0.37) % 1, x = [-4.6, 0, 4.6][i % 3], a = i * 2.4, d = i % 2 ? u : 1 - u; q.x = x + Math.cos(a) * 1.1; q.z = VZ - 0.6 + Math.sin(a) * 0.7 - (1 - d) * 3.2; q.y = 4.9 + (1 - d) * 1.6; q.s = wet * Math.sin(u * Math.PI); }, 0.15);
  const leak = motes(w.scene, 46, '#ffd76a', (i, t, q) => { const u = (t * 0.17 + i * 0.61) % 1; q.x = -21 + ((i * 7.7) % 42); q.z = VZ - 1.6 - u * 7; q.y = 2.4 + Math.sin(i) * 0.8; q.s = leaky * Math.sin(u * Math.PI); }, 0.19);
  let wide = 1, wideTo = 1, speed = 1, speedTo = 1, run = 0, wet = 0, leaky = 0, kNow = REST, shot = 0, turn = 0, rate = 0, k = REST;

  // ───────────────────────── you, up close
  const you = { name: w.parts[2], shot: { x: 0, y: 1.8, z: 0.4, w: 17, h: 12.5, el: 0.82 }, items: w.you.map(([key, name, text]) => ({ key, name, text })), enter() { w.reveal(false); wideTo = speedTo = 1; k = REST; } };
  Object.assign(you.items[0], { at: () => [5.4, 5.6, 3.4] }); Object.assign(you.items[1], { at: () => [-5.4, 5.6, 3.4] }); Object.assign(you.items[2], { at: () => [-5.2, 2, HZ - 0.4] }); Object.assign(you.items[3], { at: () => [5.4, 2, HZ - 0.4] });

  // ───────────────────────── one busy moment: the neurons fire, you clean up, recycle and call for blood. Without you the barrier leaks
  const step = (a, b, x) => { const v = clamp((x - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }; let key = '', lost = 0, gone_ = 0, amp = { glu: 0, gln: 0, ca: 0, syn: 0, anti: 0 };
  const spot = (i) => { const o = nerves[i % 3], a = i * 2.4, r = Math.sqrt(((i * 0.7549) % 1)); return [o.tx, o.tz, o.tx * 0.75 + Math.cos(a) * r * 5, o.tz + 1 + Math.sin(a) * r * 2.6]; };
  const glu = motes(w.scene, 60, '#ffe14f', (i, t, q) => { // out of the synapses, then into you
    const [ax, az, bx, bz] = spot(i), v = (t * 0.26 + i * 0.7549) % 1, k = key === 'leak' ? step(0, 0.4, v) : step(0.15, 0.95, v); if (key === 'leak') { q.x = lerp(ax, bx, k); q.z = lerp(az, bz, k); } else { q.x = lerp(bx, 0, k); q.z = lerp(bz, HZ - 0.6, k); } q.y = 1.7; q.s = amp.glu * step(0, 0.12, v) * (1 - step(0.86, 1, v)); }, 0.2);
  const gln = motes(w.scene, 42, '#ff9adf', (i, t, q) => { const [ax, az] = spot(i), v = (t * 0.24 + i * 0.7549) % 1, k = step(0.05, 0.9, v), b = Math.sin(k * Math.PI) * ((i % 5) - 2) * 0.55; q.x = lerp(0, ax, k) + b; q.z = lerp(HZ - 0.8, az, k) + b * 0.4; q.y = 1.8; q.s = amp.gln * step(0, 0.12, v) * (1 - step(0.88, 1, v)); }, 0.2);
  const calcium = motes(w.scene, 45, '#46ff8f', (i, t, q) => { const c = paths[i % 3], v = (t * 0.5 + i * 0.7549) % 1, p = c.getPoint(v, tmp); q.x = p.x + Math.sin(i * 2.4) * 0.3; q.y = p.y + 0.55; q.z = p.z + HZ + Math.cos(i * 1.7) * 0.2; q.s = amp.ca * Math.sin(v * Math.PI); }, 0.17), tmp = V();
  // what the other steps need: molecules on their way, and other astrocytes
  const { sin, cos, PI, sqrt } = Math, item = () => (w.act === you ? w.you[w.item][0] : ''), frac = (i) => (i * 0.618) % 1, side = (i) => (i % 2 ? 1 : -1), arc = (v) => sin(clamp(v, 0, 1) * PI);
  const HURT = [11.5, -12.5], mates = [[-13, -4.2, 0.5], [13, -4.2, 2.4], [5.2, -14.4, 1], [10.4, -18.4, 3], [17, -15.6, 4.2]].map(([x, z, h]) => { const o = S.cell(w.scene, K.cloneCell('astrocyte'), x, z, h, 1.35); o.seen = o.g.visible = false; o.show = 0; return o; });
  const alongFoot = (i, v, q, back) => { const p = paths[i % 3].getPoint(clamp(back ? 1 - v : v, 0, 1), tmp), a = i * 2.4; q.x = p.x + cos(a) * 0.45; q.y = p.y + 0.7; q.z = p.z + HZ + sin(a) * 0.45; };
  const toNerve = (i, v, q) => { const [ax, az, bx, bz] = spot(i), k = step(0.05, 0.92, v), b = arc(k) * ((i % 5) - 2) * 0.6; q.x = lerp(0, lerp(bx, ax, 0.5), k) + b; q.z = lerp(HZ - 0.8, lerp(bz, az, 0.6), k) + b * 0.4; q.y = 1.9; };
  const apoe = stream(K, w.scene, new THREE.IcosahedronGeometry(0.5, 3), 14, '#ffe9a0', (v, i, q) => toNerve(i, v, q), { size: 1, speed: 0.12, look: { fill: 0.22, rim: 1.3 } });
  const F = {
    shared: stream(K, w.scene, 'ball', 40, '#c9b3ff', (v, i, q, t) => { const d = side(i), a = i * 2.4; q.x = d * lerp(0.8, 13, v); q.z = lerp(HZ, -4.2, v) + sin(a) * (0.5 + arc(v) * 1.6); q.y = 1.9 + cos(a) * 0.4; }, { size: 0.8, speed: 0.2 }),
    sugar: stream(K, w.scene, 'glucose', 15, '#ffd75c', (v, i, q) => { alongFoot(i, v, q, true); q.y += 0.2; }, { size: 0.62, speed: 0.17 }),
    store: stream(K, w.scene, 'glucose', 12, '#ffd75c', (v, i, q, t) => { const a = i * 2.4, r = 0.3 + 0.9 * sqrt(i / 12); q.x = cos(a) * r; q.z = HZ + sin(a) * r; q.y = 2.5; q.s = Math.min(1, 1 / Math.max(0.12, Math.min(1, v * 9, (1 - v) * 9))); q.a = a; }, { size: 0.42, speed: 0.02 }),
    lactate: stream(K, w.scene, 'ketone', 26, '#ff8f3d', (v, i, q) => toNerve(i, v, q), { size: 0.6, speed: 0.18 }),
    wnt: stream(K, w.scene, 'ball', 26, '#ff5ce1', (v, i, q) => { alongFoot(i, step(0, 0.7, v), q); const d = step(0.68, 1, v); q.x += d * side(i) * (1 + frac(i) * 3.4); q.z += d * 1.2; q.y += d * 0.3; }, { size: 0.8, speed: 0.2 }),
    fluid: stream(K, w.scene, 'ball', 80, '#7fd4ff', (v, i, q, t) => { const out = i % 2, x = -20 + frac(i) * 40, d = step(0.35, 1, v); q.x = out ? x + d * 2 : -22 + ((frac(i) * 44 + t * 3) % 44); q.z = out ? lerp(VZ - 2.6, -9.5, d) : VZ - 2.9 + sin(i * 2.4) * 0.3; q.y = 3 - (out ? d : 0) + cos(i * 1.7) * 0.5; }, { size: 0.62, speed: 0.15 }),
    waste: stream(K, w.scene, 'toxin', 11, '#ff9adf', (v, i, q) => { const a = i * 2.4; q.x = lerp(cos(a) * 14, 22 * side(i), step(0.55, 1, v)); q.z = lerp(-9 + sin(a) * 4, VZ - 3, step(0.05, 0.55, v)); q.y = 2.2; }, { size: 0.62, speed: 0.1 }),
    norad: stream(K, w.scene, 'ball', 24, '#ff8f3d', (v, i, q) => { const k = step(0, 0.9, v); q.x = lerp(-20, -0.6, k); q.z = lerp(-10 + sin(i * 2.4) * 2.4, HZ, k) + arc(v) * sin(i) * 0.8; q.y = 1.9; }, { size: 0.85, speed: 0.2 }),
    serine: stream(K, w.scene, 'ball', 32, '#e6ff5c', (v, i, q) => toNerve(i, v, q), { size: 0.75, speed: 0.2 }),
    build: stream(K, w.scene, 'ball', 30, '#ffb52e', (v, i, q) => toNerve(i, v, q), { size: 0.7, speed: 0.2 }),
    apoe,
    fats: stream(K, w.scene, 'ball', 42, '#ffb36b', (v, i, q, t) => { const n = Math.floor(i / 3), c = (apoe.clock + n * 0.7549) % 1, a = (i % 3) * 2.1 + t; toNerve(n, c, q); q.x += cos(a) * 0.2; q.z += sin(a) * 0.2; q.y += 0.45; q.s = Math.min(1, c * 9, (1 - c) * 9) / Math.max(0.12, Math.min(1, v * 9, (1 - v) * 9)); }, { size: 0.5, speed: 0.02 }),
    ros: stream(K, w.scene, new THREE.OctahedronGeometry(0.42), 30, '#ff3a5c', (v, i, q, t) => { const [ax, az, bx, bz] = spot(i); q.x = lerp(ax, bx, v); q.z = lerp(az, bz, v); q.y = 1.8 + sin(t * 9 + i) * 0.12; q.s = 1 - step(0.45, 0.62, v); }, { size: 0.8, speed: 0.22 }),
    gsh: stream(K, w.scene, 'pair', 40, '#7af0ff', (v, i, q) => { const [ax, az, bx, bz] = spot(i), k = step(0, 0.8, v); q.x = lerp(0, lerp(ax, bx, 0.6), k); q.z = lerp(HZ, lerp(az, bz, 0.6), k); q.y = 2; }, { size: 0.85, speed: 0.2 }),
    fire: stream(K, w.scene, 'toxin', 26, '#ff4d62', (v, i, q, t) => { const a = i * 2.4 + t * 0.35 * side(i), r = 3.6 * sqrt(frac(i)); q.x = HURT[0] + cos(a) * r; q.z = HURT[1] + sin(a) * r; q.y = 1.7; }, { size: 0.55, speed: 0.12 }),
    fence: stream(K, w.scene, 'ball', 70, w.color, (v, i, q, t) => { const a = (i / 70) * TAU, r = 5.2 + sin(i * 2.4) * 0.35; q.x = HURT[0] + cos(a) * r; q.z = HURT[1] + sin(a) * r * 0.94; q.y = 1.3 + (i % 3) * 0.4; q.s = clamp((w.read || 0) * 40 - i, 0, 1) / Math.max(0.12, Math.min(1, v * 9, (1 - v) * 9)); }, { size: 1, speed: 0.01 }),
    mac: stream(K, w.scene, 'toxin', 24, '#ff4d62', (v, i, q) => { const c = paths[i % 3].getPoint(1), a = i * 2.4, r = lerp(5, 1.3, step(0, 0.8, v)); q.x = c.x + cos(a) * r; q.z = c.z + HZ + sin(a) * r * 0.8; q.y = 5.4; }, { size: 0.45, speed: 0.24 }),
  };
  // synapses: a cup and a knob. New ones light up, old ones shrink and move into you
  const SY = 18, knob = new THREE.InstancedMesh(new THREE.SphereGeometry(0.34, 14, 10), stain('#ff9adf', { fill: 0.5, rim: 0.9 }), SY * 2); knob.frustumCulled = false; w.scene.add(knob);
  function synapses(t, on) {
    knob.visible = on > 0.01; if (!knob.visible) return; const c = w.read;
    for (let i = 0; i < SY; i++) { const [ax, az, bx, bz] = spot(i + 2), old = i % 3 === 0, x0 = lerp(ax, bx, 0.75), z0 = lerp(az, bz, 0.75), v = old ? step(5 + i * 0.12, 7.5 + i * 0.12, c) : 0, s = on * (old ? 1 - step(0.85, 1, v) : step(1.4 + i * 0.16, 2 + i * 0.16, c)), x = lerp(x0, 0, v), z = lerp(z0, HZ, v), pulse = old ? 1 : 1 + 0.15 * sin(t * 4 + i); for (const j of [0, 1]) knob.setMatrixAt(i * 2 + j, place(x + (j ? 0.3 : -0.3), 1.9, z, i, s * pulse * (j ? 1 : 0.75))); }
    knob.instanceMatrix.needsUpdate = true;
  }
  const anti = flock(K, w.scene, 24, '#ffffff', (i, t, q) => { const c = paths[i % 3].getPoint(1), a = i * 2.4 + 0.4, k = step(0.4 + i * 0.05, 2 + i * 0.05, age), r = lerp(5, 0.5 + 0.9 * frac(i), k); q.x = c.x + cos(a) * r; q.z = c.z + HZ + sin(a) * r * 0.75; q.y = lerp(7.5, 5.2, k); q.a = a + t * 0.1; q.s = amp.anti * 0.62; });
  const TALE = { share: ['shared'], feed: ['sugar', 'store', 'lactate'], wall: ['wnt'], water: ['fluid', 'waste'], talk: ['norad', 'serine'], shape: ['build'], fat: ['apoe', 'fats'], shield: ['ros', 'gsh'], scar: ['fire', 'fence'] }, near = { x: 0, y: 1, z: -4, w: 34, h: 21, el: 0.86, drift: 0.02 };
  const job = S.job(w, { x: 0, y: 1, z: -5, w: 40, h: 25, el: 0.86, drift: 0.02 }, {
    leak: { tags: [['Glutamate', '#ffe14f', () => [-8.5, 2, -6.4]]] }, clean: { tags: [['Glutamate', '#ffe14f', () => [-8.5, 2, -6.4]]] }, recycle: { tags: [['Glutamine', '#ff9adf', () => [-6.5, 2, -5.6]]] },
    share: { tags: [['K⁺', '#c9b3ff', () => [6.4, 2.6, -6]], ['Your neighbour', w.color, () => [-13, 4, -6.6]]] },
    feed: { shot: near, tags: [['Glucose', '#ffd75c', () => [6.8, 4, 0.6]], ['Glycogen', '#ffd75c', () => [-3.6, 2.6, HZ + 0.6]], ['Lactate', '#ff8f3d', () => [6.4, 2, -8.6]]] },
    call: { tags: [['Ca²⁺', '#46ff8f', () => [-4.6, 4, 0.6]], ['More blood', '#ff6b81', () => [12, 5, VZ + 3.4]]] },
    wall: { shot: near, tags: [['Wnt', '#ff5ce1', () => [-6.8, 4.4, 1.2]], ['Tight junction', '#2ff5d0', () => [9, 5.4, VZ - 1.4]]] },
    water: { tags: [['Brain fluid', '#7fd4ff', () => [-13, 3.6, VZ - 5]], ['Waste', '#ff9adf', () => [9.5, 2.6, -8.6]]] },
    talk: { tags: [['Noradrenaline', '#ff8f3d', () => [-13.5, 2.6, -9.6]], ['Ca²⁺', '#46ff8f', () => [3, 3, HZ + 1.6]], ['D-serine', '#e6ff5c', () => [7.6, 2.4, -8]]] },
    shape: { tags: [['New synapses', '#ff9adf', () => (w.read > 2.4 && w.read < 6 ? [-9, 2.6, -11.4] : null)], ['Eaten', '#ff9adf', () => (w.read > 5.6 && w.read < 9.4 ? [5.4, 2.6, -6.2] : null)]] },
    fat: { tags: [['ApoE with cholesterol', '#ffe9a0', () => [7.4, 2.6, -7.6]]] },
    shield: { tags: [['Reactive oxygen', '#ff3a5c', () => [-9.6, 2.6, -11.6]], ['Glutathione', '#7af0ff', () => [6, 2.6, -6.6]]] },
    scar: { tags: [['Inflammation', '#ff4d62', () => [HURT[0], 3.2, HURT[1] - 1]], ['Border', w.color, () => [HURT[0] - 6.6, 2.6, HURT[1] + 3.6]]] },
    why: { tags: [['Leaking barrier', '#ffd76a', () => [11, 4, -0.8]]] },
  }); job.items.forEach((it) => (it.on = () => { lost = 0; k = it.key === 'clean' ? 7 : k; })); job.enter = () => w.reveal(true); job.leave = () => { key = ''; lost = 0; k = REST; wideTo = speedTo = 1; };
  function moment(dt) {
    lost = key === 'why' ? lost + dt : 0; const to = { leak: 7, call: 4.6, share: 4.4, scar: 3.4, why: lost > 2 ? 5 : 3.6 }[key] ?? 3; rate = { leak: 2.4, clean: 1.2, call: 1.9, why: 1, scar: 0.4, water: 0.3 }[key] ?? 0.7; k = lerp(k, to, ease(key === 'clean' ? 0.6 : 0.9, dt));
    wideTo = key === 'call' && w.read > 1.4 ? 1.16 : key === 'water' ? 1 + 0.05 * sin(w.read * 1.6) : 1; speedTo = key === 'call' && w.read > 1.4 ? 2.3 : 1; if (/recycle|clean|feed|fat|shield|talk/.test(key)) K.flash(0.18);
  }
  function extras(dt, t) { // everything that only some steps show
    const it = item(), show = TALE[key] || (it === 'gap' ? ['shared'] : []); for (const n in F) { F[n].on = show.includes(n) || (n === 'mac' && mode === 'nmo' && age > 1.6 && !gone); F[n].run(dt, t); } F.serine.on &&= w.read > 1.6;
    mates.forEach((o, i) => { o.seen = i < 2 ? key === 'share' || it === 'gap' : key === 'scar'; o.lit = 0.05; S.paint(o, dt, t); }); if (key === 'scar') nerves[2].dim = lerp(nerves[2].dim, 0.9, ease(3, dt)); else if (key) nerves[2].dim = lerp(nerves[2].dim, 0, ease(2, dt));
    amp.syn = lerp(amp.syn, +(key === 'shape'), ease(5, dt)); synapses(t, amp.syn); amp.anti = lerp(amp.anti, mode === 'nmo' && !gone ? 1 : 0, ease(3, dt)); anti.m.visible = amp.anti > 0.01; if (anti.m.visible) anti(t);
    seamLook.uniforms.uFlash.value = lerp(seamLook.uniforms.uFlash.value, key === 'wall' ? 0.5 + 0.3 * sin(t * 4) : 0, ease(4, dt));
  }

  // ───────────────────────── the game: keep the potassium in the zone while the neurons fire
  const MAX = 14, CEIL = 12, ZONES = [[2.3, 3.9], [2.3, 3.8], [2.3, 3.8]], FIRE = [1.1, 1.5, 1.9], TAKE = [3.6, 4.6, 5.6], VOLLEY = [0, 1.3, 1.7], DRAIN = [0.1, 0.2, 0.25], MOVE = 0.8; let g, stage = '', held = false, pump = 0, kept = 0, burst = 0, lift = 0, moving = false, swap = 0, volley = 0, calm = 0, out = 0;
  const need = () => w.rounds[Math.min(w.round, 2)].time; w.sub = () => `${w.rounds[Math.min(w.round, 2)].name}, round ${Math.min(w.round + 1, 3)} of 3`;
  const fire = () => { stage = 'fire'; held = false; k = REST; pump = kept = burst = lift = out = 0; moving = false; swap = 6; volley = 5; calm = 3; g.zone(...ZONES[w.round]); state(); tell(w, w.round ? 'move' : 'play'); hint(w.hints.ready); };
  const state = () => { const s = panel.querySelector('.key'); s.hidden = !w.round; s.textContent = moving ? 'You move: the zone is higher' : 'You sit still'; }, area = () => ZONES[Math.min(w.round, 2)].map((q) => q + lift);
  w.begin = () => { w.focus = { x: 0, z: -4.6, w: 38, h: 27 }; w.reveal(true); wideTo = speedTo = 1; k = REST; stage = ''; verb(w, 'Hold'); tell(w, 'play'); g = gauge('Potassium', 'mM', MAX, 0, '<p class="key" hidden></p><div class="held" aria-hidden="true"><i></i></div>'); g.zone(...ZONES[0]); w.after(1, fire); };
  w.press = (down) => { held = down && stage === 'fire'; };
  function play(dt, t) {
    if (stage === 'fire') {
      calm = Math.max(0, calm - dt); if ((burst -= dt) < -1.6) burst = R(0.7, 1.5); const busy = calm ? 0.35 : burst > 0 ? 1.8 : 0.75; rate = busy * FIRE[w.round];
      if (w.round) { // now and then they all fire at once, and the zone goes up while you move
        if ((swap -= dt) < 0) { swap = R(5, 7); moving = !moving; state(); Sound.tone(moving ? 440 : 330, 0.25, 'sine', 0.08); } lift = lerp(lift, moving ? MOVE : 0, ease(2.5, dt)); g.zone(...area());
        if ((volley -= dt) < 0) { volley = R(4.5, 7); shock = 0.35; nerves.forEach((o) => { o.flash = 1.6; K.ring(o.x, o.z, '#ffffff', 5, 1.4); }); [0, 1, 2].forEach((i) => Sound.tone(600 + i * 110, 0.09, 'square', 0.035, i * 0.03)); }
        if (shock > 0) { shock -= dt; rate += VOLLEY[w.round] / 0.35; }
      }
      const [lo, hi] = area(); pump = lerp(pump, held ? TAKE[w.round] : 0, ease(4, dt)); k = Math.max(0.8, k + (rate - pump) * dt); // your pumps need a moment to start and to stop
      const ok = k >= lo && k <= hi; g.in(ok); if (ok) out = 0; else if ((out += dt) >= 1 && out - dt < 1) S.slip(w); /* a second outside the zone is a mistake */ kept = ok ? kept + dt : Math.max(0, kept - DRAIN[w.round] * dt); panel.querySelector('.held i').style.width = Math.min(100, (kept / need()) * 100) + '%'; hint(ok ? w.hints.good : k > hi ? w.hints.high : w.hints.low, ok); if (held) K.flash(0.2);
      if (k > CEIL) { stage = 'wave'; S.slip(w); held = false; hint(w.hints.wave); buzz(); K.kick(-8); front = -26; w.after(3.4, fire); }
      else if (kept >= need()) { stage = 'calm'; held = false; g.in(false); wideTo = 1.08 + w.round * 0.05; speedTo = 1.6 + w.round * 0.5; hint(w.hints.hit, true); K.ring(0, VZ, '#2ff5d0', 16, 0.8); nerves.forEach((o) => { o.flash = 0.7; }); scored(w, () => { wideTo = 1.03; speedTo = 1.2; fire(); }, 2.8); }
    } else if (stage === 'calm') { k = lerp(k, REST, ease(1.5, dt)); rate = 0.8; } else if (stage === 'wave') { k = front > -5 ? lerp(k, REST, ease(0.9, dt)) : Math.min(MAX, k + dt * 4); rate = 0; }
    g.at(k, 1);
  }

  // ───────────────────────── a wave of neurons that lose their charge. It also ends a game that got out of hand
  let front = 99, shock = 0; const zig = new THREE.BufferGeometry(), Z = 26; zig.setAttribute('position', new THREE.BufferAttribute(new Float32Array(Z * 3), 3)); const zags = [0, 0.55, 1.1].map((d) => { const l = new THREE.Line(zig, new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); l.frustumCulled = false; l.position.x = -d; w.scene.add(l); return l; });
  function wave(dt, v) {
    if (front > 30) { zags.forEach((l) => (l.visible = false)); return; } front += dt * v; const p = zig.attributes.position; for (let i = 0; i < Z; i++) p.setXYZ(i, front + (i % 2 ? 0.9 : -0.9) + Math.sin(i * 0.3) * 1.4, 1.6, -25 + i * 1.02); p.needsUpdate = true;
    zags.forEach((l, i) => { l.visible = true; l.material.opacity = (0.95 - i * 0.3) * clamp((front + 26) / 4, 0, 1) * clamp((30 - front) / 6, 0, 1); });
    nerves.forEach((o) => { if (o.hit !== undefined && Math.abs(front - o.x) < 0.6 && o.hit < 0.1) { o.flash = 1.6; o.hit = 1; } });
  }

  // ───────────────────────── health and disease
  let mode = '', age = 0, gone = false, hurt = 0; const cases = { name: w.parts[5], flow: true, shot: { x: 0, y: 1, z: -5, w: 40, h: 25, el: 0.86, drift: 0.02 }, items: w.cases.map(([key, name, text, verb, after]) => ({ key, name, text, verb, after, on() { mode = key; age = hurt = 0; gone = false; front = key === 'migraine' ? -26 : 99; k = REST; nerves.forEach((o) => (o.hit = 0)); } })), enter() { w.reveal(true, true); }, leave() { mode = ''; hurt = 0; front = 99; k = REST; nerves.forEach((o) => { o.dim = o.hit = 0; }); holders.forEach((o) => (o.dim = 0)); } };
  cases.items.find((q) => q.key === 'nmo').press = () => { gone = true; age = 0; chime(1); K.ring(0, 2.6, '#7af0ff', 9, 0.9); K.burst(0, 5, 3, '#ff4d62', 30, 12); };
  cases.items.find((q) => q.key === 'stroke').press = () => { gone = true; age = 0; chime(1); K.burst(clot.position.x, 3, VZ, '#ff5470', 30, 12); };
  function sick(dt, t) {
    age += dt; let goal = REST; rate = 1.1; wideTo = speedTo = 1; const late = clamp(age / 5, 0, 1);
    if (mode === 'healthy') { const u = (t * 0.22) % 1; rate = u < 0.45 ? 2.4 : 0.4; goal = u < 0.45 ? 5.2 : REST; wideTo = u > 0.25 && u < 0.8 ? 1.14 : 1; speedTo = wideTo > 1 ? 2 : 1; }
    if (mode === 'migraine') { rate = 0; if (front > 29) front = -26; goal = front > -22 && front < 24 ? 11 : REST; speedTo = 0.8; }
    if (mode === 'stroke') { speedTo = gone ? 1.5 : 0; rate = gone ? late * 1.1 : 1.1 * (1 - late); goal = gone ? lerp(11, REST, late) : lerp(REST, 11, late); }
    if (mode === 'nmo') { rate = gone ? 1 : 0.5; goal = gone ? REST : lerp(REST, 5.5, late); hurt = clamp(hurt + (gone ? -dt * 0.35 : age > 2.4 ? dt * 0.4 : 0), 0, 1); } else hurt = 0;
    if (mode === 'svd') { wideTo = 0.7; speedTo = 0.45; rate = 0.6; }
    k = lerp(k, goal, ease(1.2, dt));
    nerves.forEach((o, i) => { o.hit = Math.max(0, (o.hit || 0) - dt * 0.13); const d = mode === 'stroke' ? (gone ? (i === 1 ? 0.8 : 0.85 * (1 - late)) : late * 0.9) : mode === 'migraine' ? clamp(o.hit * 1.4, 0, 0.85) : mode === 'svd' ? [0.35, 0.6, 0.3][i] : mode === 'nmo' ? hurt * [0.5, 0.75, 0.6][i] : 0; o.dim = lerp(o.dim, d, ease(2.5, dt)); }); holders.forEach((o) => (o.dim = lerp(o.dim, mode === 'svd' ? 0.6 : 0, ease(2, dt))));
  }

  w.quiet = () => K.screen(label, 0, 0, 0, 0);
  w.update = (dt, t) => {
    key = w.act === job && !w.done ? w.act.items[w.item].key : ''; const it = item(), on = w.act.play || !!mode || !!key; if (key) moment(dt); gone_ = lerp(gone_, lost > 2 ? 1 : hurt * 0.85, ease(1.6, dt)); extras(dt, t);
    for (const [n, yes] of [['glu', key === 'leak' || key === 'clean'], ['gln', key === 'recycle'], ['ca', key === 'call' || key === 'talk']]) amp[n] = lerp(amp[n], +yes, ease(4, dt)); glu(t); gln(t); calcium(t); skin.uniforms.uFill.value = 0.12 * (1 - gone_); skin.uniforms.uRim.value = 1.1 * (1 - gone_ * 0.93); kNow = lerp(kNow, k, ease(6, dt)); wet = lerp(wet, item === 'water' ? 1 : 0, ease(4, dt)); leaky = lerp(leaky, mode === 'svd' || lost > 2.4 ? 1 : hurt * 0.8, ease(2, dt));
    if (w.act.play) { play(dt, t); if (stage === 'wave') nerves.forEach((o) => { o.hit ??= 0; o.dim = lerp(o.dim, front > o.x ? 0.85 : 0, ease(5, dt)); }); else nerves.forEach((o) => { o.hit = 0; o.dim = lerp(o.dim, 0, ease(2.5, dt)); }); } else if (mode) sick(dt, t);
    if (it) wideTo = speedTo = 1;
    skin.uniforms.uFlash.value = item === 'feet' || item === 'water' || key === 'call' ? 0.18 + 0.16 * Math.sin(t * 4) : lerp(skin.uniforms.uFlash.value, stage === 'calm' && w.act.play ? 0.3 : 0, ease(4, dt)); wave(dt, stage === 'wave' && w.act.play ? 15 : 8.5);
    if (on && rate > 0.05 && (shot -= dt) < 0) { shot = 0.95 / Math.max(0.6, rate); const o = nerves[turn++ % 3]; if (o.dim < 0.5) { o.flash = 0.9; if (w.act.play) Sound.tone(640 + (turn % 3) * 90, 0.07, 'square', 0.02); } }
    // the vessel: it widens, narrows or gets blocked, and the blood follows
    wide = lerp(wide, wideTo, ease(2.2, dt)); speed = lerp(speed, speedTo, ease(2.2, dt)); run += dt * 0.045 * speed; wall.scale.set(1, wide, wide); wall.position.set(0, TOPY - 2.4 * wide, VZ); wallLook.uniforms.uRim.value = 0.85 - leaky * 0.4; clot.scale.setScalar(lerp(clot.scale.x, mode === 'stroke' && !gone ? 1 : 0, ease(4, dt))); clot.position.y = wall.position.y;
    flow.forEach(([u, y, z, q], i) => { const s = (u + run) % 1; let x = -39 + s * 78, big = 1.7; if (clot.scale.x > 0.3 && x > -9 && speed < 0.4) big *= clamp(1 - (x + 9) / 5, 0, 1); red.setMatrixAt(i, place(x, wall.position.y + y * wide * 0.95, VZ + z * wide * 0.95, q, big * Math.min(1, wide + 0.06), t * Math.min(1, speed) + q, q)); }); red.instanceMatrix.needsUpdate = true;
    water(t); leak(t);
    // potassium
    const want = item === 'branches' ? 34 : on ? Math.round(clamp((kNow - 1.6) / (CEIL - 1.6), 0, 1) * N) : 5, sip = item === 'branches' || (w.act.play ? pump > 1.2 : (mode === 'healthy' && rate < 1) || key === 'clean'); let have = 0; for (const o of ions) have += o.mode === 1;
    ions.forEach((o, i) => {
      if (o.mode === 0) { if (have >= want) return ionI.setMatrixAt(i, place(0, 0, 0, 0, 0)); have++; const s = pick(nerves), a = R(0, TAU), r = Math.sqrt(R(0, 1)), close = !!it; Object.assign(o, { mode: 1, x: close ? Math.cos(a) * 8 : s.tx, y: 1.4, z: close ? HZ - 1 + Math.sin(a) * 5 : s.tz, hx: Math.cos(a) * r * (close ? 5.5 : 12), hy: R(0.5, 2.8), hz: (close ? HZ - 2 : -9.6) + Math.sin(a) * r * 3.4, ph: R(0, TAU) }); }
      else if (o.mode === 1 && (have > want || (sip && Math.random() < dt * 0.5))) { have--; o.mode = 2; o.v = 4; }
      if (o.mode === 1) { const e = ease(2.2, dt); o.x += (o.hx + Math.sin(t * 0.9 + o.ph) * 0.5 - o.x) * e; o.y += (o.hy - o.y) * e; o.z += (o.hz + Math.cos(t * 0.8 + o.ph) * 0.5 - o.z) * e; }
      else if (o.mode === 2) { o.v += dt * 40; const dx = -o.x, dz = HZ - o.z, d = Math.hypot(dx, dz); if (d < 1.4) o.mode = 0; else { o.x += (dx / d) * o.v * dt; o.z += (dz / d) * o.v * dt; o.y = lerp(o.y, 1.6, ease(4, dt)); } }
      ionI.setMatrixAt(i, place(o.x, o.y, o.z, 0, o.mode ? 1 : 0));
    }); ionI.instanceMatrix.needsUpdate = true;
    K.screen(label, 0, 3.4, it ? HZ - 4 : -9.6, on ? clamp((kNow - 3.4) / 2, 0, 1) : 0);
  };
  w.peek = () => ({ k, zone: area(), moving, stage, kept, held, front }); // for automated checks
  w.acts = [first, cells, you, job, { name: w.parts[4], play: true, flow: true, leave() { stage = ''; held = false; front = 99; w.reveal(true, true); } }, cases];
}
