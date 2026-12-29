// The blood-brain barrier: the brain and its vessels, the cells around the wall, you in the wall, one delivery step by step, the game at the size of molecules, then what happens when the wall fails.
import * as THREE from 'three';
import { grow } from '../shapes.js?v=4';
import { cortex } from './brain.js?v=12';
import { brainCast } from './cast.js?v=2';
import { tinted } from './arena.js?v=2';
import { swarm, flow, membrane, bars, step, tag } from './bits.js?v=2';

export default function (w, K, S) {
  const { P, Sound, PENTA, R, V, TAU, clamp, lerp, ease, stain, place } = K, { panel, tell, hint, verb, buzz, chime, scored, motes, pick } = S, { sin, cos, abs, hypot, PI } = Math, GOLD = '#ffd75e', RED = '#ff5c7a', IRON = '#ff8f3d', PUMP = '#ff5cf0', O2 = '#8fd6ff';

  // ───────────────────────── the organ, with its vessels lit
  let organ; const first = { name: w.parts[0], text: w.organ, build() { organ = cortex(w, K, S, true); first.scene = organ.scene; first.shot = organ.shot; organ.blood.uniforms.uColor.value.set(w.color); }, update: (dt, t) => { organ.blood.uniforms.uFlash.value = 0.2 + 0.14 * sin(t * 2.4); } };

  // ───────────────────────── the cells around the wall
  const cells = S.lineup(w, brainCast(w, K, S));

  // ───────────────────────── the tissue: blood above, the wall, the brain below
  const GAP = 6.3, WALL = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].map((i) => w.cell('endothelial', i * GAP, 0, 0, 1.68)), nerves = [[-9, 10.5], [1.5, 13.5], [12, 10]].map(([x, z], i) => w.cell('neuron', x, z, PI / 2 + (i - 1) * 0.3, 0.9)), star = w.cell('astrocyte', -4.6, 5.8, 0, 0.95), peri = S.cell(w.scene, grow(K, 'pericyte', '#ffb52e'), 6.3, 3, 0, 1.15); w.cells.push(peri);
  const red = new THREE.InstancedMesh(K.prop('prop_rbc')[0].geometry, K.bloodLook, 26), flowing = Array.from({ length: 26 }, (_, i) => [i / 26 + R(-0.01, 0.01), R(0.6, 1.6), R(-10.5, -4.4), R(0, TAU)]); red.frustumCulled = false; w.scene.add(red); let run = 0, pace = 1;
  const EDGES = 10, edge = (i) => (i - (EDGES - 1) / 2) * GAP, leak = Array(EDGES).fill(0), zipI = swarm(K, w.scene, 'ball', EDGES * 8, '#b6ff5c', (i, t, q) => { const n = Math.floor(i / 8), k = i % 8, s = k % 2 ? 1 : -1, o = WALL[0].show; q.x = edge(n) + s * (0.18 + leak[n] * 0.9); q.z = (Math.floor(k / 2) - 1.5) * 0.44; q.y = 1.2; q.s = 0.52 * o * (1 - leak[n] * 0.4); }), zip = [edge(4), edge(5)]; // the junctions on both sides of you

  // molecules on their way. The path says what the wall does with them
  const top = (i, spread = 8) => ((i * 0.618) % 1) * 2 * spread - spread, wave = (i) => sin(i * 2.4);
  const straight = (spread, z0 = -10, z1 = 11) => (v, i, q) => { q.x = top(i, spread) + sin(v * 6 + i) * 0.5; q.z = lerp(z0, z1, v); q.y = 1.7; };
  const through = (width = 0.5, z1 = 11, out = 5) => (v, i, q) => { const k = step(0, 0.42, v), l = step(0.58, 1, v); q.x = lerp(top(i, 9), wave(i) * width, k) + wave(i + 3) * l * out; q.z = v < 0.42 ? lerp(-10, -1.5, k) : v < 0.58 ? lerp(-1.5, 1.5, (v - 0.42) / 0.16) : lerp(1.5, z1, l); q.y = 1.9; };
  const bounce = (spread, at = -1.6) => (v, i, q) => { const k = v < 0.55 ? step(0, 1, v / 0.55) : 1 - step(0, 1, (v - 0.55) / 0.45), x = top(i, spread); q.x = x + (v > 0.55 ? (v - 0.55) * wave(i + 1) * 7 : 0); q.z = lerp(-10, at, k); q.y = 1.7; };
  const lane = (x, width = 0.3) => (v, i, q) => { through(width)(v, i, q); q.x += x * step(0, 0.42, v); };
  const out = (width) => (v, i, q) => { const k = step(0, 0.4, v), l = step(0.68, 1, v); q.x = lerp(top(i, 8), wave(i) * width, k) + l * 7; q.z = v < 0.4 ? lerp(11, 1.9, k) : v < 0.5 ? 1.9 : v < 0.68 ? lerp(1.9, -1.8, (v - 0.5) / 0.18) : lerp(-1.8, -8, l); q.y = 1.9; };
  const F = {
    co2: flow(K, w.scene, 'pair', 26, '#b9a6ff', straight(16, 11, -10), { size: 0.6, speed: 0.2 }), amino: flow(K, w.scene, new THREE.OctahedronGeometry(0.44), 20, '#46ff8f', lane(-1.5), { size: 0.8, speed: 0.17 }), mct: flow(K, w.scene, 'ketone', 20, IRON, lane(1.5), { size: 0.55, speed: 0.17 }), dha: flow(K, w.scene, 'lipid', 24, '#ffc37a', lane(0, 0.4), { size: 0.62, speed: 0.16 }),
    amyloid: flow(K, w.scene, 'toxin', 18, '#ff9adf', out(1.7), { size: 0.5, speed: 0.14 }), kplus: flow(K, w.scene, 'ball', 40, '#c9b3ff', (v, i, q) => { const n = nerves[i % 3], k = step(0, 0.9, v); q.x = lerp(n.x + wave(i) * 2, wave(i + 1) * 2.4, k); q.z = lerp(n.z - 1, 1.7, k); q.y = 1.7; }, { size: 0.75, speed: 0.22 }),
    plates: flow(K, w.scene, new THREE.SphereGeometry(0.42, 14, 10).scale(1, 0.4, 0.85), 26, '#ffc3a8', (v, i, q) => { q.x = -22 + v * 44; q.z = -4 - 5.5 * ((i * 0.618) % 1); q.y = 1.9; }, { size: 0.95, speed: 0.1 }), no: flow(K, w.scene, 'pair', 34, '#7af0ff', (v, i, q) => { q.x = wave(i) * (2.4 + v * 3); q.z = -1.6 - v * 4.6; q.y = 1.8; }, { size: 0.5, speed: 0.3 }),
    vegf: flow(K, w.scene, 'ball', 30, '#ffe14f', (v, i, q) => { const k = step(0, 0.95, v); q.x = lerp(6.8 + wave(i) * 2.6, wave(i + 2) * 1.6, k); q.z = lerp(12, 1.8, k); q.y = 1.8; }, { size: 0.75, speed: 0.2 }), pdgf: flow(K, w.scene, 'pair', 18, '#ffb52e', (v, i, q) => { const k = step(0, 0.9, v); q.x = lerp(wave(i) * 1.5, 5.4 + wave(i + 1), k); q.z = lerp(1.6, 3, k) + sin(v * PI) * 1.1; q.y = 2.2; }, { size: 0.62, speed: 0.24 }), wnt: flow(K, w.scene, 'ball', 18, '#ff5ce1', (v, i, q) => { const k = step(0, 0.9, v); q.x = lerp(-4.6 + wave(i) * 0.8, wave(i + 1) * 1.8, k); q.z = lerp(5.2, 1.7, k); q.y = 2; }, { size: 0.75, speed: 0.22 }),
    oxygen: flow(K, w.scene, 'pair', 40, O2, straight(16), { size: 0.6, speed: 0.22 }), sugar: flow(K, w.scene, 'glucose', 26, GOLD, through(), { size: 0.55, speed: 0.17 }), salt: flow(K, w.scene, 'glucose', 22, GOLD, (v, i, q) => { bounce(1)(v, i, q); q.x += zip[i % 2]; }, { size: 0.5, speed: 0.26 }),
    toxin: flow(K, w.scene, 'toxin', 14, RED, (v, i, q) => { bounce(1.9, -0.2)(v, i, q); }, { size: 0.55, speed: 0.24 }), away: flow(K, w.scene, 'toxin', 22, RED, bounce(20), { size: 0.55, speed: 0.2 }), pills: flow(K, w.scene, 'pill', 22, '#ffffff', bounce(18), { size: 0.75, speed: 0.17 }), pillsIn: flow(K, w.scene, 'pill', 30, '#ffffff', (v, i, q) => { const e = edge(3 + (i % 4)), k = step(0, 0.45, v), l = step(0.5, 1, v); q.x = lerp(top(i, 18), e, k); q.x = lerp(q.x, 3 + wave(i) * 2.6, l); q.z = v < 0.45 ? lerp(-10, -1, k) : v < 0.5 ? lerp(-1, 1, (v - 0.45) / 0.05) : lerp(1, 8.6 + cos(i) * 1.6, l); }, { size: 0.7, speed: 0.16 }),
    ketone: flow(K, w.scene, 'ketone', 34, '#5dffa0', straight(14, -10, 13), { size: 0.75, speed: 0.17 }), spill: flow(K, w.scene, 'toxin', 20, RED, (v, i, q) => { const e = edge(3 + (i % 4)), k = step(0, 0.45, v); q.x = lerp(top(i, 16), e, k) + step(0.5, 1, v) * wave(i) * 3; q.z = lerp(-10, 11, v); }, { size: 0.55, speed: 0.17 }),
  };
  // iron: a carrier with two irons lands on you, sinks in inside a bubble and leaves the iron on the brain side
  const iron = (v, i) => { const lane = (i - 1) * 1.5; return v < 0.35 ? [lerp((i - 1) * 5, lane, step(0, 0.35, v)), lerp(-9, -1.9, step(0, 0.35, v)), 0] : v < 0.78 ? [lane, lerp(-1.9, 1.9, step(0.42, 0.78, v)), step(0.35, 0.45, v) * (1 - step(0.7, 0.78, v))] : [lane, 1.9, 0]; };
  let ferry = 0, ferryTo = 0, fc = 0; const trip = (i) => (fc * 0.12 + i / 3) % 1, carriers = swarm(K, w.scene, 'carrier', 3, '#c9d2ff', (i, t, q) => { const v = trip(i), [x, z] = iron(v, i); q.x = x; q.z = v > 0.8 ? lerp(z, -9, step(0.8, 1, v)) : z; q.y = 2; q.s = ferry * 0.8 * Math.min(1, v * 9, (1 - v) * 9); q.a = i; }, { fill: 0.3 }), bubbles = swarm(K, w.scene, new THREE.IcosahedronGeometry(0.78, 3), 3, w.color, (i, t, q) => { const [x, z, s] = iron(trip(i), i); q.x = x; q.z = z; q.y = 2; q.s = ferry * s; }, { fill: 0.1, rim: 1.2 }), irons = swarm(K, w.scene, 'ball', 6, IRON, (i, t, q) => { const n = i % 3, v = trip(n), [x, z] = iron(v, n), l = step(0.76, 1, v); q.x = x + (i < 3 ? -0.27 : 0.27) * (1 + l * 6); q.z = z + l * 6.5; q.y = 2.4; q.s = ferry * 0.72 * Math.min(1, v * 9, (1 - v) * 9); });

  // ───────────────────────── you, up close: a door and two pumps in your membrane
  const doorShape = (color = GOLD) => { const g = new THREE.Group(), look = stain(color, { fill: 0.22, rim: 1.1, pow: 1.7 }), geo = new THREE.SphereGeometry(1, 22, 16).scale(0.5, 0.75, 1.35); const half = [-1, 1].map((s) => { const p = new THREE.Group(), m = new THREE.Mesh(geo, look); m.position.x = s * 0.72; p.add(m); g.add(p); return p; }); return { g, look, rock(v) { half.forEach((p, i) => (p.rotation.y = (i ? -1 : 1) * v * 0.34)); } }; }; // it opens to one side, then to the other
  const pumpShape = () => { const g = new THREE.Group(), look = stain(PUMP, { fill: 0.24, rim: 1.1, pow: 1.7 }), arm = new THREE.CapsuleGeometry(0.42, 1.9, 6, 14).rotateX(PI / 2), foot = new THREE.SphereGeometry(0.62, 18, 14); const arms = [-1, 1].map((s) => { const p = new THREE.Group(), a = new THREE.Mesh(arm, look), b = new THREE.Mesh(foot, look); a.position.set(s * 0.55, 0, 0); b.position.set(s * 0.62, 0, 1.55); p.add(a, b); g.add(p); return p; }); return { g, look, squeeze(v) { arms.forEach((p, i) => (p.rotation.y = (i ? 1 : -1) * (0.3 - v * 0.42))); } }; };
  const inYou = [[0, doorShape()], [-1.75, pumpShape()], [1.75, pumpShape()]].map(([x, o]) => { o.g.position.set(x, 1.7, -1.05); o.g.scale.setScalar(0); w.scene.add(o.g); o.s = 0; return o; });
  const sides = [[-1.5, '#46ff8f', 'amino'], [1.5, IRON, 'amino'], [0, '#ffc37a', 'fat']].map(([x, color, at]) => { const o = doorShape(color); o.g.position.set(x, 1.7, -1.05); w.scene.add(o.g); o.at = at; o.s = 0; return o; }); // LAT1, the MCTs and MFSD2A
  const NEAR = { x: 0, y: 1, z: 0, w: 11.5, h: 7.6, el: 0.86, drift: 0.02 }, MID = { x: 0, y: 1, z: 0.4, w: 18, h: 12, el: 0.88, drift: 0.02 }, WIDE = { x: 0, y: 1, z: 1.6, w: 28, h: 21, el: 0.92, drift: 0.02 };
  const you = { name: w.parts[2], shot: NEAR, items: w.you.map(([key, name, text]) => ({ key, name, text })), enter() { w.reveal(true, true); }, leave() {} };
  Object.assign(you.items[0], { at: () => [zip[1], 1.2, 2.2] }); Object.assign(you.items[1], { at: () => [0, 2, -2.3] }); Object.assign(you.items[2], { at: () => [-2.9, 2, -1.9] }); Object.assign(you.items[3], { at: () => [3.3, 2, -2.6] });

  let mode = '', age = 0, open = false; const raid = Array.from({ length: 6 }, (_, i) => { const o = S.cell(w.scene, tinted(K, 'tcell', '#8fa0ff')(), 0, 0, 0, 0.9); o.seen = false; o.show = 0; o.g.visible = false; o.id = i; return o; });
  // ───────────────────────── what the other steps need: the sugar coat, grips for immune cells, a wound, a new vessel, the mat under you
  let key = '', clock = 0; const amt = {}, fade = (k, on, dt, v = 4) => (amt[k] = lerp(amt[k] || 0, +on, ease(v, dt))), FROM = 4.6, HOT = 5.2, rod = (r, l) => new THREE.CapsuleGeometry(r, l, 3, 7).rotateX(PI / 2);
  const props = {
    coat: swarm(K, w.scene, rod(0.05, 0.75), 120, '#d9b8ff', (i, t, q) => { q.x = -12.6 + (i / 120) * 25.2; q.z = -1.72 - 0.12 * wave(i); q.y = 1 + 0.9 * ((i * 0.618) % 1); q.a = 0.35 * sin(t * 1.6 + q.x * 0.9); q.s = (amt.coat || 0) * (0.75 + 0.35 * ((i * 0.37) % 1)); }, { fill: 0.4 }),
    lrp: swarm(K, w.scene, rod(0.1, 0.7), 9, '#7af0ff', (i, t, q) => { q.x = (i - 4) * 0.46; q.z = 1.62 + 0.1 * wave(i); q.y = 1.8; q.s = amt.waste || 0; }, { fill: 0.7 }),
    grips: swarm(K, w.scene, rod(0.1, 0.62), 60, '#ffe14f', (i, t, q) => { const few = i % 10 === 0; q.x = -15.8 + (i / 60) * 31.6; q.z = -1.7 + 0.12 * wave(i); q.y = 1.7; q.a = 0.2 * sin(t * 2 + i); q.s = (amt.guard || 0) * (few ? 1 : step(FROM, HOT + 0.8, clock)); }, { fill: 0.7 }),
    strings: swarm(K, w.scene, rod(0.05, 2.2), 12, '#ffffff', (i, t, q) => { q.x = GAP + (i - 5.5) * 0.4; q.z = -2.5; q.y = 1.7; q.a = 0.5 * sin(t * 2.2 + i * 0.8) + 0.5; q.s = (amt.clot || 0) * step(FROM, HOT + 0.6, clock); }, { fill: 0.6 }),
    plug: swarm(K, w.scene, new THREE.SphereGeometry(0.46, 14, 10).scale(1, 0.45, 0.85), 26, '#ffc3a8', (i, t, q) => { const a = i * 2.4, d = Math.sqrt(i / 26), k = clamp((clock - HOT - 0.4) * 4.5 - i, 0, 1); q.x = GAP + cos(a) * d * 2.5 - (1 - k) * 7; q.z = -2 + sin(a) * d * 0.95 - (1 - k) * 3; q.y = 1.9 + (i % 3) * 0.25; q.a = a; q.s = (amt.clot || 0) * k; }),
    mat: swarm(K, w.scene, 'ball', 170, '#9fb4ff', (i, t, q) => { q.x = -22 + (i / 170) * 44; q.z = 1.72 + 0.09 * wave(i); q.y = 0.9 + 1.1 * ((i * 0.618) % 1); q.s = (amt.team || 0) * 0.42 * clamp(clock * 60 - abs(q.x) * 6, 0, 1); }, { fill: 0.5 }),
    plaque: swarm(K, w.scene, 'toxin', 34, '#ff9adf', (i, t, q) => { const c = [[-3.5, 9.4], [6, 8.2], [-14, 7]][i % 3], a = i * 2.4, d = 1.5 * Math.sqrt((i * 0.618) % 1); q.x = c[0] + cos(a) * d; q.z = c[1] + sin(a) * d; q.y = 1.7; q.a = a; q.s = (amt.alz || 0) * 0.62 * clamp(age * 5 - i * 0.6, 0, 1); }),
  }, WHEN = { coat: 'coat', lrp: 'waste', grips: 'guard', strings: 'clot', plug: 'clot', mat: 'team', plaque: 'alz' };
  const route = new THREE.CatmullRomCurve3([[0.4, 0.8], [1.2, 3.6], [0.4, 6.6], [3.2, 8.8], [6.8, 9.4]].map(([x, z]) => V(x, 1.4, z))), sprout = new THREE.Mesh(new THREE.TubeGeometry(route, 60, 0.72, 12), stain(w.color, { fill: 0.08, rim: 1.05, pow: 1.8 })), tip = S.cell(w.scene, grow(K, 'stellate', w.color), 0, 0, 0, 0.72); sprout.visible = tip.seen = tip.g.visible = false; tip.show = 0; w.scene.add(sprout);
  const spark = () => (clock % 3) * 15 - 9, SHOW = { oxygen: ['co2'], amino: ['amino', 'mct'], fat: ['dha'], waste: ['amyloid'], flow: ['kplus'], clot: ['plates'], grow: ['vegf'], team: ['pdgf', 'wnt'] };
  const guests = (on) => raid.forEach((o, i) => { o.seen = on; o.show = 0; o.dim = 0; o.sq = 0; o.x = -19 + i * 6.4; o.z = -5 - (i % 3) * 1.5; o.st = 0; o.rest = 0; });
  function extras(dt, t) {
    for (const n in props) { const k = WHEN[n]; if (n !== 'plug') fade(k, k === key || k === (w.act === you ? w.you[w.item][0] : '') || k === mode, dt); props[n].m.visible = (amt[k] || 0) > 0.01; if (props[n].m.visible) props[n](t); }
    for (const n of ['co2', 'amino', 'mct', 'dha', 'amyloid', 'kplus', 'plates', 'vegf', 'pdgf', 'wnt']) F[n].on = SHOW[key]?.includes(n) ? 1 : 0; F.no.on = key === 'clot' && clock < FROM ? 1 : 0;
    sides.forEach((o, i) => { o.s = lerp(o.s, key === o.at ? 0.42 : 0, ease(4, dt)); o.g.visible = o.s > 0.01; o.g.scale.setScalar(o.s); o.rock(sin(t * 4 + i)); o.look.uniforms.uFlash.value = 0.25 + 0.2 * sin(t * 5 + i); });
    const v = key === 'grow' ? step(1.6, 8, clock) : 0; sprout.visible = v > 0.01; sprout.geometry.setDrawRange(0, Math.floor(v * 60) * 72); tip.seen = v > 0.01; if (tip.seen) { const q = route.getPoint(v); tip.x = q.x; tip.z = q.z; tip.y = 0.5; } S.paint(tip, dt, t);
    if (key === 'flow') { const x = -spark(); WALL.forEach((o) => { if (clock % 3 > 0.6 && abs(o.x - x) < 3) o.flash = 1; }); if (clock % 3 > 0.45 && clock % 3 < 0.8) K.flash(0.5); } if (/amino|fat|waste|team|clot/.test(key)) K.flash(0.12);
    pace = lerp(pace, key === 'flow' && clock > 2 ? 2.2 : 1, ease(1.6, dt)); WALL[5].dim = lerp(WALL[5].dim, key === 'clot' && clock > FROM ? 0.8 : 0, ease(3, dt));
    if (key === 'guard') raid.forEach((o, i) => { // first they roll by, then the wall gets sticky and two of them squeeze through
      if (clock < HOT || i > 3) { o.x += dt * 5.5; if (o.x > 19) o.x = -19; o.z = lerp(o.z, -4.6 - (i % 3) * 1.5, ease(2, dt)); return; } const gx = edge([4, 5, 2, 7][i]);
      if (o.st === 0) { o.x = lerp(o.x, gx, ease(1.6, dt)); o.z = lerp(o.z, -2.9, ease(1.6, dt)); if (abs(o.x - gx) < 0.3 && (o.rest += dt) > 1 && i < 2) o.st = 1; } else if (o.st === 1) { o.sq = 0.34; o.z += dt * 1.6; if (o.z > 3) o.st = 2; } else { o.sq = lerp(o.sq, 0, ease(3, dt)); o.z = lerp(o.z, 4.6, ease(0.8, dt)); o.x += sin(t + i * 2) * dt * 0.5; }
    });
  }

  // ───────────────────────── everything you do, step by step
  const job = S.job(w, MID, {
    seal: { shot: { ...MID, w: 15, h: 9.6 }, tags: [['Tight junction', '#b6ff5c', () => [zip[1], 1.2, 2.4]], ['Glucose', GOLD, () => [-5.6, 2, -3]]] }, oxygen: { tags: [['Oxygen', O2, () => [4.4, 2, -4.6]], ['Carbon dioxide', '#b9a6ff', () => [-4.8, 2, 4.2]]] }, sugar: { tags: [['GLUT1', GOLD, () => [2.4, 2, -2]], ['Brain', '#ff9adf', () => [4.6, 1, 6.6]]] },
    amino: { shot: { ...MID, w: 15, h: 9.6 }, tags: [['LAT1', '#46ff8f', () => [-2.6, 2, -2.2]], ['MCT', IRON, () => [2.6, 2, -2.2]], ['Amino acid', '#46ff8f', () => [-4.6, 2, 3.8]], ['Lactate', IRON, () => [4.6, 2, 3.8]]] }, fat: { shot: { ...MID, w: 15, h: 9.6 }, tags: [['MFSD2A', '#ffc37a', () => [2.1, 2, -2]], ['DHA', '#ffc37a', () => [-4.4, 2, -3.6]]] },
    iron: { shot: { ...MID, w: 14.5, h: 9.6 }, tags: [['Transferrin with iron', IRON, () => [4.4, 2, -3.2]], ['Bubble', w.color, () => [-3.6, 1.2, 2.6]]] }, pump: { shot: { ...MID, w: 14.5, h: 9.6 }, tags: [['P-glycoprotein', PUMP, () => [4.4, 2, -1.7]], ['Foreign molecule', RED, () => [-4.2, 2, -3.4]]] },
    waste: { tags: [['LRP1', '#7af0ff', () => [3.3, 2, 2.6]], ['Amyloid-beta', '#ff9adf', () => [-6, 2, 4.4]]] }, flow: { shot: WIDE, tags: [['Potassium', '#c9b3ff', () => [5.6, 2, 6.6]], ['Electric signal', '#ffffff', () => (clock % 3 > 0.7 && -spark() > -12 ? [-spark(), 2.6, -2.4] : null)]] },
    guard: { shot: WIDE, tags: [['Immune cell', '#8fa0ff', () => [raid[4].x, 2.6, raid[4].z - 1.4].map((q, i) => (i ? q : clamp(q, -10, 10)))], ['ICAM-1 and VCAM-1', '#ffe14f', () => (clock > HOT ? [0, 2.6, -3.4] : null)]] }, clot: { shot: { ...MID, x: 2, w: 21, h: 14 }, tags: [['Nitric oxide', '#7af0ff', () => (clock < FROM ? [3.6, 2, -4] : null)], ['Von Willebrand factor', '#ffffff', () => (clock > HOT ? [GAP + 1, 2, -5.4] : null)], ['Platelets', '#ffc3a8', () => [-4.6, 2, -7]]] },
    grow: { shot: { ...WIDE, z: 3.4, w: 24, h: 18 }, tags: [['VEGF', '#ffe14f', () => [8.6, 2, 6.4]], ['Tip cell', w.color, () => (clock > 2.4 ? [tip.x - 2.4, 2.4, tip.z + 0.6] : null)]] }, team: { shot: { ...MID, z: 1.6, w: 21, h: 14 }, tags: [['PDGF-B', '#ffb52e', () => [3.4, 2, 5.6]], ['Wnt', '#ff5ce1', () => [-1, 2, 4.6]], ['Basement membrane', '#9fb4ff', () => [-8.6, 1.4, 3.2]]] },
    why: { shot: WIDE, tags: [['Blood', '#ff6b81', () => [-9, 1, -6.6]], ['Brain', '#ff9adf', () => [6.4, 1, 6.6]]] },
  });
  job.items.forEach((it) => (it.on = () => { key = it.key; clock = 0; amt.clot = 0; guests(key === 'guard'); })); job.enter = () => w.reveal(true); job.leave = () => { key = ''; guests(false); WALL[5].dim = 0; };

  // ───────────────────────── the game, at the size of molecules. You are the band between two membranes
  const zoom = S.stage(w, { size: 46 }), A = -0.6, B = 4.6, EDGE = 9.2, gaps = [-1, 1].map((s) => ({ s, x: s * EDGE, v: 0, open: false, held: 0 })), skins = [A, B].map((z) => { const m = membrane(K, zoom, { x0: -45, x1: 45, z, color: w.color }); m.gaps.push(...gaps); return m; });
  const body = new THREE.Mesh(new THREE.PlaneGeometry(90, B - A - 1.6).rotateX(-PI / 2), K.light(w.color, 0.05)); body.position.set(0, 0.6, (A + B) / 2); zoom.add(body);
  const strands = swarm(K, zoom, 'ball', 24, '#b6ff5c', (i, t, q) => { const g = gaps[i % 2], n = i >> 1, s = n % 2 ? 1 : -1; q.x = g.x + s * (0.34 + g.v * 1.9); q.z = lerp(A + 0.9, B - 0.9, Math.floor(n / 2) / 5); q.y = 1.6; q.s = 0.95 + (g.open ? 0.12 * sin(t * 8) : 0); }, { fill: 0.7 }), glow = gaps.map(() => { const d = K.disc('#ffb52e'); d.scale.setScalar(0.9); zoom.add(d); return d; });
  const doors = [A, B].map((z) => { const o = doorShape(); o.g.position.z = z; zoom.add(o.g); return o; }), thrower = pumpShape(); thrower.g.position.z = A + 0.1; zoom.add(thrower.g);
  const bits = [], look = (kind) => (i, t, q) => { const b = bits.filter((c) => c.kind === kind)[i]; if (!b) { q.s = 0; return; } q.x = b.x; q.z = b.z; q.y = 1.9; q.a = b.a + t * 0.6; q.s = b.s * 1.35; }, glu = swarm(K, zoom, 'glucose', 26, GOLD, look('glu')), tox = swarm(K, zoom, 'toxin', 26, RED, look('tox')), air = flow(K, zoom, 'pair', 34, O2, (v, i, q) => { q.x = top(i, 24) + sin(v * 8 + i); q.z = lerp(-17, 17, v); q.y = 0.7; }, { size: 0.7, speed: 0.12, look: { fill: 0.2, rim: 0.5 } }); air.on = 1;
  const brainy = [-12, 0, 12].map((x, i) => S.cell(zoom, K.cloneCell('neuron'), x, 15.5, PI / 2 + (i - 1) * 0.25, 1.5)), name = tag(K, 'GLUT1', GOLD), warn = tag(K, 'Gap', '#ffb52e');
  let phone = false, stage = '', aim = 0, at = 0, tool = 'door', fuel = 0, leaks = 0, due = 0, left = 0, cycle = 0, wait = 0, B_ = null, moves = 0; const DRAIN = [0.03, 0.022, 0.016], GAIN = [0.12, 0.12, 0.13], PACE = [4.2, 4.7, 4.7], EVERY = [1.3, 1.05, 1], MAX = 5;
  const point = (e) => { if (P.world === w.id && stage === 'play' && e.target.tagName === 'CANVAS') aim = clamp(K.floor(e.clientX, e.clientY)?.x ?? aim, -EDGE, EDGE); }; addEventListener('pointermove', point); addEventListener('pointerdown', point, true);
  const label = () => { w.tint = tool === 'door' ? PUMP : GOLD; return tool === 'door' ? 'Change to the pump' : 'Change to the door'; }; // the button has the colour of what you get
  function swap() { if (stage !== 'play' || !w.round) return; tool = tool === 'door' ? 'pump' : 'door'; verb(w, label()); Sound.tone(tool === 'door' ? 520 : 300, 0.12, 'triangle', 0.1); }
  function round() {
    if (!w.act.play) return; K.scene(zoom, false); w.slides = true; phone = innerWidth <= 640; w.focus = phone ? { x: 0, z: -1.6, w: 26, h: 20 } : { x: 0, z: 0.6, w: 30, h: 30 }; brainy.forEach((o) => (o.z = phone ? 11.5 : 15.5)); w.hold = { x: -5.6, z: 3.3, h: 0 }; const r = w.round; stage = 'play'; bits.length = 0; aim = at = 0; tool = 'door'; fuel = 0.4; leaks = 0; due = 0.4; cycle = 0; wait = 5; left = 0; gaps.forEach((g) => { g.open = false; g.held = 0; });
    B_ = bars(K, S, r ? [['Fuel for the brain', GOLD], ['Toxins inside', RED]] : [['Fuel for the brain', GOLD]], `<div class="key thru"><span style="--k:${GOLD}"><i></i>Glucose</span>${r ? `<span style="--k:${RED}"><i></i>Toxin</span>` : ''}<span style="--k:${O2}"><i></i>Oxygen</span></div>`); tell(w, ['sugar', 'sort', 'leak'][r]); verb(w, r ? label() : ''); hint(w.told[['sugar', 'sort', 'leak'][r]], true); moves = 3.4;
  }
  const say = (text, ok, s = 1.7) => { hint(text, ok); moves = s; };
  function spawn() { const r = w.round, sick = r && Math.random() < 0.44 + r * 0.03 && bits.filter((b) => b.kind === 'tox' && b.st === 'fall').length < 3; bits.push({ kind: sick ? 'tox' : 'glu', x: R(-8, 8), z: -16.5, a: R(0, TAU), s: 0, st: 'fall', v: PACE[r] * R(0.88, 1.12) * (phone ? 0.72 : 1), ph: R(0, 9), life: 9 }); }
  function battle(dt, t) {
    const r = Math.min(w.round, 2), live = stage === 'play'; at = lerp(at, aim, ease(14, dt)); moves -= dt; cycle = Math.max(0, cycle - dt * 2.2);
    if (live) {
      fuel -= DRAIN[r] * dt; if ((due -= dt) < 0) { due = EVERY[r] * R(0.8, 1.2); spawn(); }
      if (r === 2 && (wait -= dt) < 0) { const g = gaps.find((q) => !q.open && q.v < 0.1 && abs(q.x - aim) > 4) || null; wait = 9; if (g) { g.open = true; g.held = 0; say(w.hints.gap, false, 2.4); buzz(); } }
    }
    gaps.forEach((g, i) => { const near = live && g.open && abs(at - g.x) < 2.2; if (near) { g.held += dt; K.flash(0.2); if (g.held > 1.1) { g.open = false; say(w.hints.sealed, true); chime(1); K.ring(g.x, 2, '#b6ff5c', 5); } } else g.held = Math.max(0, g.held - dt * 0.6); g.v = lerp(g.v, g.open ? 1 - g.held * 0.7 : 0, ease(5, dt)); glow[i].position.set(g.x, 0.1, 2); glow[i].material.uniforms.uHot.value = g.v; glow[i].visible = g.v > 0.02; });
    for (const b of [...bits]) {
      b.life -= dt; b.s = lerp(b.s, b.st === 'gone' ? 0 : 1, ease(7, dt)); const near = abs(b.x - at) < 1.9;
      if (b.st === 'fall') {
        const hole = b.kind === 'tox' && gaps.find((g) => g.open && abs(g.x - b.x) < 9 && b.z > -11); if (hole) b.x = lerp(b.x, hole.x, ease(1.6, dt)); else b.x += sin(t * 1.3 + b.ph) * dt * 1.1; b.z += b.v * dt;
        if (b.z > A - 1.5) {
          const g = gaps.find((q) => q.v > 0.45 && abs(q.x - b.x) < 1.6);
          if (g && b.kind === 'tox') { b.st = 'slip'; b.x = g.x; b.v = 6; }
          else if (b.kind === 'glu') { if (near && tool === 'door') { b.st = 'pass'; cycle = 1; b.x = at; Sound.tone(PENTA[left++ % PENTA.length], 0.16, 'sine', 0.09); } else { b.st = 'back'; b.vx = R(-3, 3); if (near) say(w.hints.waste); } }
          else { b.st = 'sink'; b.v = 1.75; if (near && tool === 'door' && live) say(w.hints.shut); }
        }
      } else if (b.st === 'pass') { b.z += dt * 7; b.x = lerp(b.x, at, ease(b.z < B + 1 ? 14 : 0.01, dt)); if (!b.fed && b.z > B + 1.4) { b.fed = true; if (live) { fuel += GAIN[r]; const o = brainy[b.x < -5 ? 0 : b.x > 5 ? 2 : 1]; o.flash = 1; if (moves < 0) say(w.hints.fuel, true, 1.2); } } if (b.z > 14) b.st = 'gone'; }
      else if (b.st === 'sink' || b.st === 'slip') {
        b.z += b.v * dt; if (b.st === 'sink' && near && tool === 'pump' && b.z < B && live) { b.st = 'out'; cycle = 1; b.x = at; b.vx = R(-4, 4); say(w.hints.out, true, 1.2); Sound.tone(210, 0.2, 'triangle', 0.13, 0, 1.6); K.ring(b.x, A, PUMP, 4); }
        if (b.z > B + 1.6 && !b.in) { b.in = true; if (live) { leaks++; const o = brainy[b.x < -5 ? 0 : b.x > 5 ? 2 : 1]; o.dim = 0.7; say(w.hints.leak); S.slip(w); buzz(); K.kick(-5); } } if (b.z > 14) b.st = 'gone';
      } else if (b.st === 'back' || b.st === 'out') { b.z -= dt * (b.st === 'out' ? 13 : 3.2); b.x += b.vx * dt; if (b.z < -17 || b.life < 0) b.st = 'gone'; }
      if (b.st === 'gone' && b.s < 0.05) bits.splice(bits.indexOf(b), 1);
    }
    fuel = clamp(fuel, 0, 1); B_?.set(0, fuel, `${Math.round(fuel * 100)}%`); if (r) B_?.set(1, leaks / MAX, `${leaks} of ${MAX}`); if (live && moves < 0) { const g = gaps.find((q) => q.open); hint(g ? w.hints.gap : ''); }
    if (live && (fuel <= 0 || leaks >= MAX)) { stage = 'lost'; if (fuel <= 0) S.slip(w, 2); hint(fuel <= 0 ? w.hints.empty : w.hints.over); buzz(); verb(w); w.after(2.6, () => K.cut(round)); }
    else if (live && fuel >= 1) { stage = 'won'; verb(w); hint(w.hints.done, true); gaps.forEach((g) => (g.open = false)); brainy.forEach((o) => { o.flash = 1.3; o.dim = 0; }); scored(w, () => K.cut(round), 2.4); }
    // you: the door and the pump slide in your membrane
    const d = tool === 'door' ? 1 : 0; doors.forEach((o, i) => { o.s = lerp(o.s || 0, d, ease(10, dt)); o.g.visible = o.s > 0.02; o.g.scale.setScalar(o.s * 1.25); o.g.position.x = at; o.g.position.y = 1.9; o.rock(i ? 1 - cycle * 2 : cycle * 2 - 1); o.look.uniforms.uFlash.value = cycle * 0.5; }); thrower.s = lerp(thrower.s || 0, 1 - d, ease(10, dt)); thrower.g.visible = thrower.s > 0.02; thrower.g.scale.setScalar(thrower.s * 1.25); thrower.g.position.x = at; thrower.g.position.y = 1.9; thrower.squeeze(cycle); thrower.look.uniforms.uFlash.value = cycle * 0.5;
    skins.forEach((m) => m.run(t)); strands(t); glu(t); tox(t); air.run(dt, t); brainy.forEach((o) => { o.dim = lerp(o.dim, 0, ease(0.7, dt)); S.paint(o, dt, t); });
    const show = live ? 1 : 0; name.text(tool === 'door' ? 'GLUT1' : 'P-glycoprotein'); phone ? name.at(at, 2, B + 2.4, show) : name.at(at + (at > 5 ? -3.6 : 3.6), 2, B - 2.2, show); const g = gaps.find((q) => q.open); warn.at(g ? g.x : 0, 2, B + (phone ? 4.6 : 2.6), g ? show : 0);
  }
  w.begin = () => { w.reveal(true, true); round(); }; w.press = (down) => { if (down) swap(); };
  w.key = (k) => { if (stage === 'play' && ['arrowleft', 'arrowright', 'a', 'd'].includes(k)) { aim = clamp(aim + (k === 'arrowleft' || k === 'a' ? -1.6 : 1.6), -EDGE, EDGE); return true; } return false; };
  w.sub = () => `${['Feed the brain', 'Sort the blood', 'Close the gaps'][Math.min(w.round, 2)]}, round ${Math.min(w.round + 1, 3)} of 3`;

  // ───────────────────────── health and disease
  const coats = swarm(K, w.scene, 'ball', 72, '#ffffff', (i, t, q) => { const o = raid[i % 6], a = Math.floor(i / 6) * (TAU / 12) + t * 0.3; q.x = o.x + cos(a) * 1.35; q.z = o.z + sin(a) * 1.35; q.y = 1.6; q.s = mode === 'ms' && open ? 0.45 * Math.min(1, age) : 0; }, { fill: 0.8 });
  const lump = [[2.2, 8.6, 1.9], [4.6, 9.8, 1.6], [0.6, 10.4, 1.45], [3.2, 11.6, 1.65], [5.2, 7.8, 1.2]].map(([x, z, r]) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 4), stain('#ff5cc8', { fill: 0.14, rim: 1.15, wob: 0.16 })); m.position.set(x, 1.6, z); m.scale.setScalar(0); m.r = r; w.scene.add(m); return m; }), gas = swarm(K, w.scene, new THREE.IcosahedronGeometry(0.42, 2), 26, '#bfe9ff', (i, t, q) => { const u = (t * 0.12 + i / 26) % 1; q.x = -17 + u * 34; q.z = -3.2 + sin(i * 2.4) * 1.1; q.y = 2; q.s = mode === 'tumour' && open ? Math.min(1, age) * (0.8 + 0.45 * sin(t * 9 + i)) : 0; }, { fill: 0.05, rim: 1.1 });
  const cases = { name: w.parts[5], flow: true, shot: WIDE, items: w.cases.map(([key, name, text, verb, after]) => ({ key, name, text, verb, after, on() { mode = key; age = 0; open = false; raid.forEach((o, i) => { o.seen = mode === 'ms'; o.show = 0; o.wait = i * 1.3; o.x = -16 + i * 2.4; o.z = -6 - (i % 3); o.st = 0; o.to = 3 + (i % 4); }); } })), enter() { w.reveal(true, true); }, leave() { mode = ''; raid.forEach((o) => (o.seen = false)); nerves.forEach((o) => (o.dim = 0)); } };
  const pressed = (k, fn) => (cases.items.find((q) => q.key === k).press = fn); pressed('ms', () => { open = true; age = 0; chime(1); raid.forEach((o) => { if (o.z < 2) o.st = 0; }); }); for (const k of ['glut1', 'tumour']) pressed(k, () => { open = true; age = 0; chime(1); });
  let beep = 0; function sick(dt, t) {
    age += dt; if (mode === 'ms') raid.forEach((o) => { if (open || o.wait > 0) { o.wait -= dt; if (o.z < 0) { o.x += dt * 6; if (o.x > 20) o.x = -20; o.z = lerp(o.z, -5 - (o.id % 3) * 1.4, ease(1.5, dt)); } else if (open) { o.z += dt * 0.4; o.dim = lerp(o.dim, 0.5, ease(1, dt)); } return; } const gx = edge(o.to); // they stop at the wall, squeeze through and reach the neurons
      if (o.st === 0) { o.x = lerp(o.x, gx, ease(1.4, dt)); o.z = lerp(o.z, -2, ease(1.4, dt)); if (abs(o.x - gx) < 0.5) o.st = 1; } else if (o.st === 1) { o.z += dt * 1.5; o.sq = 0.34; if (o.z > 2.4) o.st = 2; } else { o.sq = lerp(o.sq, 0, ease(3, dt)); const n = nerves[o.id % 3], a = o.id * 2.1; o.x = lerp(o.x, n.x + cos(a) * 2.6, ease(0.8, dt)); o.z = lerp(o.z, n.z + sin(a) * 2.1, ease(0.8, dt)); if (o.z > 7.6) n.hurt = 1; } });
    if (mode === 'tumour' && open && (beep -= dt) < 0) { beep = 0.9; K.ring(-6 + (Math.floor(age / 0.9) % 3) * 6, -1, '#bfe9ff', 9, 0.9); }
    nerves.forEach((o) => { const d = mode === 'ms' ? (o.hurt || 0) * (open ? 0.45 : 0.7) : mode === 'glut1' ? (open ? 0.1 : 0.62) : mode === 'alz' ? 0.5 * clamp(age / 7, 0, 1) : 0; o.dim = lerp(o.dim, d, ease(1.4, dt)); if (mode !== 'ms') o.hurt = 0; if (mode === 'glut1' && !open && Math.random() < dt * 1.1) o.flash = 1.3; });
  }

  w.quiet = () => { name.at(0, 0, 0, 0); warn.at(0, 0, 0, 0); };
  let shot = 0; w.update = (dt, t) => {
    const act = w.act; key = act === job && !w.done ? job.items[w.item].key : ''; clock += dt; const item = act === you ? w.you[w.item][0] : ''; if (act !== cases) mode = '';
    raid.forEach((o) => S.paint(o, dt, t)); if (act.play) return battle(dt, t); if (stage) { stage = ''; w.quiet(); } if (mode) sick(dt, t);
    const calm = item || mode === 'healthy' || key === 'why', torn = mode === 'ms' && !open;
    F.oxygen.on = key === 'oxygen' || key === 'why' || mode === 'healthy' ? 1 : 0; F.sugar.on = key === 'sugar' || key === 'why' || item === 'door' || mode === 'healthy' ? 1 : mode === 'glut1' ? 0.16 : 0; F.salt.on = key === 'seal' || item === 'junctions' ? 1 : 0; F.toxin.on = key === 'pump' || item === 'pump' ? 1 : 0; F.away.on = key === 'why' || mode === 'healthy' ? 1 : 0; F.pills.on = (mode === 'tumour' && !open) || key === 'why' ? 1 : 0; F.pillsIn.on = mode === 'tumour' && open ? 1 : 0; F.ketone.on = mode === 'glut1' && open ? 1 : 0; F.spill.on = (torn || mode === 'alz') && age > 1 ? 1 : 0; extras(dt, t); for (const k in F) F[k].run(dt, t);
    ferryTo = key === 'iron' ? 1 : 0; ferry = lerp(ferry, ferryTo, ease(4, dt)); fc += dt; carriers(t); bubbles(t); irons(t); carriers.m.visible = bubbles.m.visible = irons.m.visible = ferry > 0.01; coats(t); gas(t);
    for (let i = 0; i < EDGES; i++) leak[i] = lerp(leak[i], i > 2 && i < 7 && (torn || mode === 'alz' || (mode === 'tumour' && open)) ? (mode === 'alz' ? 0.55 : 0.85) : key === 'guard' && clock > HOT + 1.6 && (i === 4 || i === 5) ? 0.5 : 0, ease(2.5, dt)); zipI.m.material.uniforms.uFlash.value = key === 'seal' || item === 'junctions' ? 0.35 + 0.25 * sin(t * 4) : 0; zipI(t);
    inYou.forEach((o, i) => { const on = act === you || (key === 'sugar' ? i === 0 : key === 'pump' ? i > 0 : false); o.s = lerp(o.s, on ? 0.42 : 0, ease(4, dt)); o.g.scale.setScalar(o.s); o.g.visible = o.s > 0.01; const hot = (i ? item === 'pump' || key === 'pump' : item === 'door' || key === 'sugar') ? 1 : 0; o.look.uniforms.uFlash.value = hot * (0.25 + 0.2 * sin(t * 5)); if (i) o.squeeze(hot * (0.5 + 0.5 * sin(t * 4))); else o.rock(hot ? sin(t * 4) : -0.4); });
    lump.forEach((m, i) => { m.scale.setScalar(lerp(m.scale.x, mode === 'tumour' ? m.r * (1 + 0.03 * sin(t * 2 + i)) : 0, ease(2.5, dt))); m.visible = m.scale.x > 0.02; });
    if ((calm || key === 'sugar' || key === 'oxygen' || (mode === 'glut1' && open)) && (shot -= dt) < 0) { shot = 0.8; pick(nerves).flash = 0.8; }
    run += dt * 0.035 * pace; flowing.forEach(([u, y, z, a], i) => { const s = (u + run) % 1; red.setMatrixAt(i, place(-38 + s * 76, y, z, a, 1.05 * WALL[0].show, t * 0.7 + a, a)); }); red.instanceMatrix.needsUpdate = true;
  };
  w.peek = () => ({ stage, tool, at, aim, fuel, leaks, bits: bits.map((b) => ({ kind: b.kind, x: b.x, z: b.z, st: b.st })), gaps: gaps.map((g) => ({ x: g.x, open: g.open })), A, B }); // for automated checks
  w.acts = [first, cells, you, job, { name: w.parts[4], play: true, flow: true, leave() { stage = w.tint = ''; w.slides = false; w.quiet(); bits.length = 0; w.reveal(true, true); } }, cases];
}
