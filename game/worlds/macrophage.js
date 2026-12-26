// The lung: the airways, all its cells, you and how you eat, everything you do step by step, the game "eat or spare", then what happens when no one clears up.
import * as THREE from 'three';
import { lungs, grow } from '../shapes.js?v=4';
import { crowd, hex, step, stream, bar, gifts, chase, flock, PIN } from './arena.js?v=2';
import { swarm } from './bits.js?v=2';
import { bodyCast, tricks, troupe } from './cast.js?v=2';

export default function (w, K, S) {
  const { P, Sound, PENTA, R, TAU, clamp, lerp, ease, stain, place } = K, { panel, tell, hint, verb, buzz, scored, motes, pick } = S, { hypot, sin, cos, PI } = Math;

  // ───────────────────────── the organ: it breathes, and the dust goes in with the air
  const first = { name: w.parts[0], text: w.organ, shot: { x: 0, y: 0.6, z: 0, w: 11.5, h: 10.5, el: 0.1, az: 0.15, turn: true }, build() {
    const s = (first.scene = S.stage(w, { floor: false })), m = lungs(), g = new THREE.Group(), pink = stain('#ff7f9f', { fill: 0.035, rim: 1.05, pow: 1.9 }), tree = stain('#7fe0ff', { fill: 0.22, rim: 0.7, pow: 1.6 }); s.add(g);
    const left = new THREE.Mesh(m.left, pink), right = new THREE.Mesh(m.right, pink); g.add(left, right, new THREE.Mesh(m.air, tree)); let breath = 0;
    const dust = motes(g, 46, '#ffe9a8', (i, t, q) => { const e = m.ends[(i * 7) % m.ends.length], v = (t * 0.16 + i * 0.7549) % 1, a = step(0, 0.3, v), b = step(0.3, 0.95, v), wob = sin(i * 3 + t) * 0.05; q.x = lerp(wob, e[0], b); q.y = v < 0.3 ? lerp(4.4, 1.5, a) : lerp(1.5, e[1], b); q.z = lerp(wob, e[2], b); q.s = Math.min(1, v * 10) * (1 - step(0.93, 1, v)); }, 0.075);
    const guards = motes(g, 40, w.color, (i, t, q) => { const e = m.ends[(i * 11 + 3) % m.ends.length], a = t * 0.5 + i; q.x = e[0] + cos(a) * 0.2; q.y = e[1] + sin(a * 1.3) * 0.2; q.z = e[2] + sin(a) * 0.2; q.s = 1 + sin(t * 2 + i) * 0.2; }, 0.12);
    first.update = (dt, t) => { breath = 0.5 - 0.5 * cos(t * 1.5); g.scale.set(1 + breath * 0.05, 1 + breath * 0.035, 1 + breath * 0.07); tree.uniforms.uFlash.value = breath * 0.2; dust(t); guards(t); };
  } };

  // ───────────────────────── all its cells
  const { made, hue, upright, up, ring, draw, speck, split, both, glow } = tricks(w, K, S), body = bodyCast(w, K, S), salt = '#7ad7ff', cells = S.lineup(w, { ...body,
    basal: [made('epithelial', '#5dffa0'), 1.35, 0, split('#5dffa0')], club: [upright('column', '#ffd75e'), 1.5, 0, up('#fff0b8', 18, 4, 2), 5.7], goblet: [upright('goblet', '#46d9ff'), 1.5, 0, up('#bff4ff', 26, 3.9, 2.4, 0.24), 5.7], gland: [upright('paneth', '#ff8f3d'), 1.5, 0, up('#ffd0a0', 24, 3.6, 2.6, 0.2), 5.7],
    ciliated: [made('ependymal', '#7ad7ff'), 1.75, 0, glow('#d7f4ff', 26, (i, t, q) => { const v = (t * 0.16 + i * 0.7549) % 1; q.x += -4 + v * 8; q.y = 5.4 + (i % 4) * 0.22 + sin(v * 9 + i) * 0.12; q.z += ((i % 7) / 7 - 0.5) * 2.4 - 0.6; q.s = sin(v * PI); }, 0.2), 5.6], // the mucus slides along
    ionocyte: [upright('eec', '#4aa8ff'), 1.55, 0, both(up(salt, 14, 4, 2, 0.18), draw(salt, 12, 2.6, 1.1, 0.14)), 5.7], tuft: [upright('tuft', '#b6ff5c'), 1.55, 0, both(glow('#ffe9a8', 14, (i, t, q) => { const v = (t * 0.24 + i / 14) % 1; q.x += sin(i * 2.4) * 1.3 * (1 - v); q.y = 7.4 - v * 2.6; q.z -= 0.6; q.s = sin(v * PI); }), ring('#b6ff5c', 18, 1.8, 0.8)), 5.7],
    neuroendocrine: [upright('eec', '#ff5ce1'), 1.55, 0, ring('#ffd0f5', 24, 2.4, 1), 5.7], cartilage: ['chondro', 1.6, 0, ring('#c5dcff', 18, 2.2)],
    macrophage: ['macrophage', 1.5, 0, S.eat], interstitial: [hue('macrophage', '#ffc95c', 2), 1.4, 0.8, (o, s) => { const run = S.vessel(w, '#ff5470', 0)(o, s); o.y = 2.35; return run; }, 4.6],
    type1: [made('type1', '#8fb4ff'), 1.25, 0, (o, s) => motes(s, 24, '#7fe0ff', (i, t, q) => { const v = (t * 0.3 + i / 24) % 1; q.x = o.x - 3 + ((i * 2.7) % 6); q.z = o.z + sin(i * 2.4) * 0.9; q.y = 4 - v * 3.8; q.s = Math.min(1, v * 5) * Math.min(1, (1 - v) * 5); }, 0.15)],
    type2: [made('type2', '#46ff8f'), 1.7, 0, (o, s) => motes(s, 26, '#ffe9a8', (i, t, q) => { const v = (t * 0.22 + i / 26) % 1, a = i * 2.4, r = 1.3 + v * 2.6; q.x = o.x + cos(a) * r; q.z = o.z + sin(a) * r * 0.8; q.y = 1.4 + sin(v * PI) * 1.1; q.s = sin(v * PI); })],
    smooth: [made('ring', '#ff6f91'), 1.32, 0, S.vessel(w, '#7fe0ff', 1.2, true), 4.6],
  });

  // ───────────────────────── the tissue
  const C = crowd(w, K, 48, ['ps', 'cd47', 'ab']), slots = hex(9.2, 30).filter(([x, z]) => hypot(x, z) > 7), KEY = [['ps', 'Phosphatidylserine'], ['cd47', 'CD47']], ILL = { look: 'dying', pins: { ps: 1 } };
  const lay = () => { C.clear(); slots.forEach(([x, z]) => C.add({ x: x + R(-1, 1), z: z + R(-1, 1), r: R(2.1, 2.6), pins: { cd47: 0.6 } })); };
  const mates = [[-15, -8], [15, 9], [-9, 15]].map(([x, z]) => Object.assign(w.cell('macrophage', x, z, R(0, TAU), 1.25), { x0: x, z0: z })), call = stream(K, S, w.scene, 26, '#ffd0ff', { speed: 0.34, wide: 1.6 }), calmer = stream(K, S, w.scene, 60, '#5dffa0', { speed: 0.22, r0: 2, r1: 20 }), acid = stream(K, S, w.scene, 26, '#ffe14f', { speed: 0.5, r0: 2.4, r1: 0.4, from: [0, 1.7, 0], size: 0.15 });
  const foam = motes(w.scene, 220, '#ffe9a8', (i, t, q) => { const a = i * 2.39996, r = 2 + Math.sqrt(i / 220) * 27; q.x = cos(a) * r + sin(t * 0.4 + i) * 0.6; q.z = sin(a) * r + cos(t * 0.35 + i) * 0.6; q.y = 2.2 + sin(t * 0.6 + i * 1.7) * 1.4; q.s = clamp(flood * 1.6 - i / 220, 0, 1) * (0.8 + (i % 4) * 0.3); }, 0.3); let flood = 0;

  // a cell that is being eaten shrinks into its eater
  const meals = [], eat = (c, by, then) => { c.ghost = true; meals.push({ c, by, t: 0, x: c.x, z: c.z, then }); };
  function digest(dt) { for (const m of [...meals]) { m.t += dt * 1.9; const k = step(0, 1, m.t); m.c.x = lerp(m.x, m.by.x, k); m.c.z = lerp(m.z, m.by.z, k); m.c.s = 1 - 0.82 * k; m.c.lift = sin(k * PI) * 0.8; if (m.t >= 1) { meals.splice(meals.indexOf(m), 1); C.drop(m.c); m.by === P ? (K.kick(7), K.flash(0.7)) : (m.by.flash = 0.9); K.burst(m.by.x, 1.8, m.by.z, '#ffe14f', 9, 5); m.then?.(); } } }
  const spill = (c) => { C.drop(c); K.burst(c.x, 1.6, c.z, '#ff3a5c', 26, 11); K.ring(c.x, c.z, '#ff3a5c', 9); C.list.forEach((q) => { if (hypot(q.x - c.x, q.z - c.z) < 11) q.hot = 1; }); };
  const roam = (dt, want, touch) => chase(K, mates, C, dt, 9, want, touch || ((m, c) => eat(c, m))); // the other macrophages look for dying cells too

  // ───────────────────────── you, up close
  const rim = stream(K, S, w.scene, 34, '#4aa8ff', { speed: 0.05, r0: 3, r1: 3.3, from: [0, 1.7, 0], size: 0.15 }), prey = { t: 0 };
  const you = { name: w.parts[2], steps: true, shot: { x: 0, y: 1.2, z: 0, w: 15, h: 10.5, el: 0.8 }, items: w.you.map(([key, name, text]) => ({ key, name, text, on() { prey.t = 0; } })), enter() { w.reveal(false); C.clear(); }, leave() { C.clear(); rim.on = acid.on = 0; } };
  Object.assign(you.items[0], { at: () => [4.6, 1.8, -2.6] }); Object.assign(you.items[1], { at: () => [-4.8, 1.8, -1.6] }); Object.assign(you.items[2], { at: () => [0.4, 1.8, 4.6] });

  // ───────────────────────── everything you do, step by step
  let key = '', clock = 0, A, B, wait = 0, scar = 0; const leak = { x: 0, z: -9 }, near = { x: 1.2, y: 1, z: 0, w: 25, h: 14, el: 0.86, drift: 0.02 }, mid = { ...near, x: 0, w: 28, h: 16 }, wide = { x: 0, y: 1, z: -1, w: 46, h: 30, el: 0.95, drift: 0.02 }, GERM = '#b6ff5c', PAIR = ['find', 'read', 'spare', 'eat'], frac = (i) => (i * 0.618) % 1;
  const pair = () => { A = C.add({ x: 8.6, z: -0.6, r: 2.4, ...ILL }); B = C.add({ x: -8, z: 0.8, r: 2.5, pins: { cd47: 1 } }); };
  const F = Object.fromEntries(Object.entries({ gm: ['#7ad7ff', 26, { wide: 1.6 }], gm2: ['#7ad7ff', 26, { wide: 1.6 }], surf: ['#ffe9a8', 40, { speed: 0.3, wide: 2, size: 0.24 }], cry: ['#ff8f3d', 70, { speed: 0.26, r0: 1.8, r1: 17 }], grow: ['#5dffa0', 24, { wide: 1.4 }], grow2: ['#5dffa0', 24, { wide: 1.4 }], soft: ['#5dffa0', 22, { wide: 1.2 }], iron: ['#ffb52e', 30, { speed: 0.24, r0: 1.6, r1: 9 }], attack: ['#ff3a5c', 40, { speed: 0.3, r0: 1.6, r1: 9 }], mend: ['#5dffa0', 40, { speed: 0.3, r0: 1.6, r1: 9 }], scar: ['#ffb52e', 40, { speed: 0.3, wide: 2, spread: 1.2 }] }).map(([k, [c, n, more]]) => [k, stream(K, S, w.scene, n, c, { speed: 0.34, ...more })]));
  const T = troupe(w, K, S, { type2: [made('type2', '#46ff8f'), 1.5], macrophage: ['macrophage', 1.25], neutrophil: ['neutrophil', 1.4], monocyte: [made('monocyte', '#ffc95c'), 1.4], helper: [hue('tcell', '#46d9ff'), 1.45], fibroblast: [made('fibroblast', '#46ff8f'), 1.4] });
  const amt = {}, SACS = hex(13, 34), PATH = [[0, 0], [13, 0], [6.5, -11.26], [-6.5, -11.26], [-13, 0]], turn = () => clock % 9; // in the later steps something happens every nine seconds
  const props = {
    patrol: [swarm(K, w.scene, new THREE.TorusGeometry(6.1, 0.13, 6, 60).rotateX(PI / 2), SACS.length, '#ff9fb4', (i, t, q) => { [q.x, q.z] = SACS[i]; q.y = 0.5; q.s = (amt.patrol || 0) * (1 + 0.02 * sin(t * 1.5)); }, { fill: 0.35 }), swarm(K, w.scene, 'toxin', PATH.length, GERM, (i, t, q) => { const c = (clock / 2.6 - i + 0.55 + PATH.length * 9) % PATH.length; q.x = PATH[i][0] + 1.8; q.z = PATH[i][1] + 1; q.a = t + i; q.s = (amt.patrol || 0) * step(0.7, 1.6, c) * 0.9; })],
    label: [swarm(K, w.scene, 'toxin', 7, GERM, (i, t, q) => { const c = turn(), k = step(4.4, 6, c), a = i * 0.9 + t * 0.2, r = (i ? 1.25 : 0) * (1 - k * 0.6); q.x = lerp(7.4, 0, k) + cos(a) * r; q.z = sin(a) * r; q.y = 2; q.a = t + i; q.s = (amt.label || 0) * step(0, 0.6, c) * (1 - step(6, 6.6, c)); })],
    kill: [swarm(K, w.scene, 'toxin', 5, GERM, (i, t, q) => { const a = i * 1.26 + t * 0.3; q.x = cos(a) * 0.62; q.z = sin(a) * 0.62; q.y = 2.9; q.a = t + i; q.s = (amt.kill || 0) * 0.62 * step(0, 0.6, turn()) * (1 - step(4.4 + i * 0.5, 5.6 + i * 0.5, turn())); }), ...[['#ffe14f', 0.6, 20], ['#ff3a5c', 1.6, 14], ['#ffb52e', 2.6, 10]].map(([c, late, n]) => swarm(K, w.scene, 'ball', n, c, (i, t, q) => { const v = (t * 0.5 + i * 0.7549) % 1, a = i * 2.4 + late, r = lerp(2.5, 0.4, v); q.x = cos(a) * r; q.z = sin(a) * r; q.y = 3; q.s = (amt.kill || 0) * 0.42 * sin(v * PI) * step(late, late + 0.8, turn()) * (1 - step(7.6, 8.4, turn())); }, { fill: 0.8 }))],
    show: [swarm(K, w.scene, new THREE.CapsuleGeometry(0.12, 0.42, 3, 8).rotateZ(PI / 2), 12, '#ffffff', (i, t, q) => { const a = (i / 12) * TAU + t * 0.1; q.x = cos(a) * 2.55; q.z = sin(a) * 2.55; q.y = 1.9; q.a = -a; q.s = amt.show || 0; }, { fill: 0.8 }), swarm(K, w.scene, 'ball', 12, '#ffe14f', (i, t, q) => { const a = (i / 12) * TAU + t * 0.1; q.x = cos(a) * 3; q.z = sin(a) * 3; q.y = 2; q.s = (amt.show || 0) * 0.7; }, { fill: 0.8 })],
    iron: [swarm(K, w.scene, K.prop('prop_rbc')[0].geometry, 9, '#ff4a5e', (i, t, q) => { const v = (t * 0.11 + i / 9) % 1, a = i * 2.4, d = lerp(13, 0.6, v); q.x = cos(a) * d; q.z = sin(a) * d * 0.75; q.y = 1.8; q.a = t * 0.5 + i; q.tilt = 0.4; q.s = (amt.iron || 0) * 1.6 * Math.min(1, v * 6) * (1 - step(0.86, 0.98, v)); })],
    ipf: [swarm(K, w.scene, new THREE.CylinderGeometry(0.09, 0.09, 8, 6).rotateZ(PI / 2), 90, '#ffd9b0', (i, t, q) => { const a = i * 2.39996, d = 5 + Math.sqrt(i / 90) * 20; q.x = cos(a) * d; q.z = sin(a) * d * 0.8; q.y = 1.2 + (i % 5) * 0.35; q.a = i * 1.7; q.s = clamp(scar * 90 - i, 0, 1); }, { fill: 0.45 })],
  };
  const tie = flock(K, w.scene, 10, '#ffffff', (i, t, q) => { const c = turn(), k = step(4.4, 6, c), a = (i / 10) * TAU + t * 0.2, r = lerp(lerp(8, 2.3, step(1 + i * 0.12, 2.6 + i * 0.12, c)), 0.9, k); q.x = lerp(7.4, 0, k) + cos(a) * r; q.z = sin(a) * r; q.y = 2; q.a = PI - a; q.s = (amt.label || 0) * 0.62 * step(0.8, 1.6, c) * (1 - step(6, 6.6, c)); }), bubble = new THREE.Mesh(new THREE.IcosahedronGeometry(1.45, 4), stain('#ffe9a8', { fill: 0.04, rim: 1.1, pow: 1.8, wob: 0.06 })); bubble.position.set(0, 2.6, 0); w.scene.add(bubble);
  const job = S.job(w, near, {
    home: { shot: mid, tags: [['GM-CSF', '#7ad7ff', () => [4.4, 2, -3.4]], ['Type 2 cell', '#46ff8f', T.at('type2')]] }, patrol: { shot: wide, tags: [['Air sac', '#ff9fb4', () => [6.5, 1, 5.4]], ['Germ', GERM, () => { const n = (Math.floor(clock / 2.6) + 2) % PATH.length; return [PATH[n][0] + 1.8, 2, PATH[n][1] - 1.4]; }]] }, film: { shot: mid, tags: [['Surfactant', '#ffe9a8', () => [4.6, 2, 3.4]], ['Type 2 cell', '#46ff8f', T.at('type2')]] },
    find: { tags: [['ATP', '#ffd0ff', () => [4.6, 2, 3]], ['Dying cell', '#c9d2ff', () => [8.6, 2, 4.2]]] }, read: { tags: [['Phosphatidylserine', PIN.ps, () => [8.6, 3, -4.6]]] }, spare: { shot: { ...near, x: -2.6 }, tags: [['CD47', PIN.cd47, () => [-8, 3, -4.4]], ['Healthy cell', '#46ff8f', () => [-8, 2, 4.6]]] }, eat: { shot: { ...near, x: 2, w: 21, h: 12 }, tags: [['Enzymes', '#ffe14f', () => [0, 2, 4.4]]] },
    label: { shot: { ...near, x: 3, w: 23, h: 13 }, tags: [['Germs', GERM, () => (turn() < 4.4 ? [7.4, 2, 3.6] : null)], ['Antibody', '#ffffff', () => (turn() > 1.6 && turn() < 4.4 ? [7.4, 3, -3.6] : null)]] }, kill: { shot: { ...near, x: 0, w: 14, h: 9 }, tags: [['Acid', '#ffe14f', () => [-3.4, 2, -1.8]], ['Reactive oxygen', '#ff3a5c', () => (turn() > 1.8 ? [3.8, 2, -1.8] : null)], ['Copper and zinc', '#ffb52e', () => (turn() > 3 ? [0, 2, 3.6] : null)]] },
    alarm: { shot: wide, tags: [['TNF and IL-1β', '#ff8f3d', () => [0, 2, -6]], ['Neutrophil', '#46b8ff', T.at('neutrophil', 3, -2.4)], ['Monocyte', '#ffc95c', T.at('monocyte', 3, -2.4)]] }, show: { shot: { ...near, x: 3, w: 22, h: 12.5 }, tags: [['MHC class II', '#ffffff', () => [-1, 2, 4]], ['Helper T cell', '#46d9ff', T.at('helper')]] },
    calm: { shot: wide, tags: [['IL-10', '#5dffa0', () => [6, 2, -6.5]]] }, repair: { shot: mid, tags: [['Growth factors', '#5dffa0', () => [4.6, 2, 2.8]], ['Type 2 cell', '#46ff8f', T.at('type2')]] }, iron: { shot: mid, tags: [['Old red blood cell', '#ff4a5e', () => [-8.4, 2, -4.6]], ['Iron', '#ffb52e', () => [6.4, 2, 3.8]]] },
    change: { shot: mid, tags: [['Attack', '#ff3a5c', () => (turn() < 4 ? [6, 2, -4] : null)], ['Repair', '#5dffa0', () => (turn() > 4.8 ? [6, 2, -4] : null)]] }, why: { shot: wide, tags: [['Leaking cell', '#ff3a5c', () => [leak.x, 2, leak.z - 3.6]]] },
  });
  const still = () => { for (const k in F) F[k].on = 0; call.on = calmer.on = acid.on = 0; }, START = {
    home() { T.bring('type2', 9.4, -1.6, PI, 0); T.bring('type2', -9.4, 2.4, 0.6, 1); }, film() { T.bring('type2', 9.4, -1.6, PI, 0); }, alarm() { [[24, -13], [-25, -8], [21, 14]].forEach(([x, z], i) => T.bring('neutrophil', x, z, 0, i)); [[-23, 13], [2, -22]].forEach(([x, z], i) => T.bring('monocyte', x, z, 0, i)); }, show() { T.bring('helper', 7.8, 0.4, PI); }, repair() { T.bring('type2', 9, -1, PI, 0); T.bring('type2', -9, 1, 0.4, 1); }, calm: lay, why: lay,
  };
  job.items.forEach((it) => (it.on = () => { const was = key, soft = (key, on = PAIR) => on.includes(key), field = (k) => k === 'calm' || k === 'why'; key = it.key; clock = 0; wait = 1.2; still(); T.send(true); w.hold = { x: 0, z: 0, h: 0 }; if (soft(key)) { if (!soft(was) || !A || !C.list.includes(A)) { C.clear(); pair(); } } else { A = B = null; meals.length = 0; if (!field(key)) C.clear(); START[key]?.(); } }));
  job.enter = () => { w.reveal(false); C.clear(); A = null; }; job.leave = () => { key = ''; still(); T.send(true); w.hold = { x: 0, z: 0, h: 0 }; meals.length = 0; C.clear(); };
  function meal(dt, t) {
    clock += dt; call.on = key === 'find' ? 1 : 0; call.from = [8.6, 1.7, -0.6]; call.to = [0.6, 1.7, 0]; calmer.on = key === 'calm' ? 1 : 0; calmer.from = [0, 1.7, 0]; acid.on = key === 'eat' && meals.length === 0 && !A ? 1 : 0; daily(dt, t);
    if (A) { A.lit = key === 'read' ? 0.15 : 0; A.dim = key === 'spare' ? 0.5 : 0; B.dim = key === 'spare' ? 0 : 0.45; }
    if (key === 'eat') { if (A && w.read > 1.1) { const a = A; A = null; eat(a, P); wait = 3.4; } else if (!A && (wait -= dt) < 0) A = C.add({ x: 8.6, z: -0.6, r: 2.4, ...ILL }); }
    if (key === 'calm') { if ((wait -= dt) < 0) { wait = 2.6; K.ring(0, 0, '#5dffa0', 24, 0.6); } C.list.forEach((c) => { c.lit = 0.25 + 0.15 * sin(TIME() * 2 + c.ph); }); }
    if (key === 'why') { C.list.forEach((c) => (c.lit = 0)); if ((wait -= dt) < 0) { wait = 1.5; const c = pick(C.list.filter((q) => q.look === 'well')); if (c) { Object.assign(c, ILL, { pins: { ps: 1 }, die: 2.6 }); } } for (const c of [...C.list]) if (c.die && (c.die -= dt) <= 0) { const q = { x: c.x, z: c.z, r: c.r }; Object.assign(leak, q); spill(c); C.add({ ...q, pins: { cd47: 0.6 } }); } }
  }
  const go = (o, x, z, k, dt) => { if (o) { o.x = lerp(o.x, x, ease(k, dt)); o.z = lerp(o.z, z, ease(k, dt)); } };
  function daily(dt) { // the steps around the meal
    const [a, b] = [T.all.type20, T.all.type21], c = turn(), fresh = c < dt; F.gm.on = F.gm2.on = key === 'home' ? 1 : 0; F.gm.from = [8, 1.6, -1.4]; F.gm2.from = [-8, 1.6, 2]; F.gm.to = F.gm2.to = [0, 1.7, 0]; F.surf.on = key === 'film' ? 1 : 0; F.surf.from = [8, 1.8, -1.4]; F.surf.to = [0.4, 1.8, 0]; F.cry.on = key === 'alarm' ? 1 : 0; F.grow.on = F.grow2.on = key === 'repair' ? 1 : 0; F.grow.from = F.grow2.from = [0, 1.7, 0]; F.grow.to = [8.4, 1.6, -0.8]; F.grow2.to = [-8.4, 1.6, 0.8]; F.soft.on = key === 'show' && c > 3 ? 1 : 0; F.soft.from = [1.6, 1.8, 0]; F.soft.to = [7, 1.7, 0.3]; F.iron.on = key === 'iron' ? 1 : 0; F.attack.on = key === 'change' && c < 4 ? 1 : 0; F.mend.on = key === 'change' && c > 4.6 ? 1 : 0;
    if (key === 'home') { if (c > 5 && !T.all.macrophage0?.seen) { const o = T.bring('macrophage', 0, 0, 1); o.show = 0.5; K.kick(-6); K.flash(0.9); K.ring(0, 0, w.color, 6); } go(T.all.macrophage0, -1.6, 7.4, 1.4, dt); if (fresh && T.all.macrophage0) T.all.macrophage0.seen = false; } // you divide
    if (key === 'patrol') { const n = clock / 2.6, i = Math.floor(n), f = step(0.45, 1, n - i), [x0, z0] = PATH[i % PATH.length], [x1, z1] = PATH[(i + 1) % PATH.length]; w.hold = { x: lerp(x0, x1, f), z: lerp(z0, z1, f), h: -Math.atan2(z1 - z0, x1 - x0) }; if (n - i < dt / 2.6 && i) K.flash(0.8); }
    if (key === 'film') K.flash(0.12); if (key === 'label' && c > 5.9 && c < 6) { K.flash(0.9); K.kick(3); } if (key === 'kill' && c > 1.8 && c < 7) K.flash(0.1); if (key === 'iron') K.flash(0.12); if (key === 'change') K.flash(0.12);
    if (key === 'alarm') { if ((wait -= dt) < 0) { wait = 2.2; K.ring(0, 0, '#ff8f3d', 18, 0.6); } [['neutrophil0', 9.4, -6], ['neutrophil1', -10.4, -4], ['neutrophil2', 9.6, 6.4], ['monocyte0', -9, 6.6], ['monocyte1', 0.4, -10]].forEach(([k, x, z], i) => clock > 0.8 + i * 0.4 && go(T.all[k], x, z, 0.7, dt)); }
    if (key === 'show' && T.all.helper0) { T.all.helper0.x = 6.4 + 0.5 * sin(clock * 1.3); T.all.helper0.lit = c > 3 ? 0.08 : 0.25 * step(0.6, 1.6, c); }
    if (key === 'repair') { if ((wait -= dt) < 0 && clock < 20) { wait = 3; const n = Math.round((clock + 1) / 3) + 1; if (n < 6) { const from = n % 2 ? b : a, o = T.bring('type2', from.x, from.z, n * 1.3, n); o.show = 0.4; from.flash = o.flash = 1; } } [[4.4, 8.4], [-4.6, 8.6], [4.6, -8.2], [-4.4, -8.4]].forEach(([x, z], i) => { const o = T.all['type2' + (i + 2)]; if (o?.seen) go(o, x, z, 1.6, dt); }); }
  }
  let now = 0; const TIME = () => now;

  // ───────────────────────── the game: read each surface, eat the dying, spare the healthy, unmask the tumour cells
  const SET = [{ n: 5, fuse: 30, gap: 3.4 }, { n: 7, fuse: 23, gap: 2.4 }, { n: 3, tum: 4, fuse: 26, gap: 5 }], bag = gifts(w, K, 3); let stage = '', lv = 0, held = false, prog = 0, heat = 0, ate = 0, due = 0, carry = false, meter, load, said = 0;
  const need = () => SET[lv].n + (SET[lv].tum || 0), say = (text, ok, s = 1.6) => { hint(text, ok); said = s; };
  function round() {
    lv = w.round; const q = SET[lv]; stage = 'go'; heat = ate = prog = 0; due = q.n; wait = 0.6; carry = false; held = false; meals.length = 0; lay(); bag.clear(); tell(w, w.round === 2 ? 'mask' : 'eat'); verb(w, 'Eat');
    if (q.tum) { C.list.filter((c) => hypot(c.x, c.z) > 9).sort(() => Math.random() - 0.5).slice(0, q.tum).forEach((c) => Object.assign(c, { look: 'tumour', mask: true, r: 2.5, pins: { cd47: 1.3, ps: 0.35 } })); drop(); }
    meter = bar(K, S, 'Inflammation', w.round === 2 ? [...KEY, ['ab', 'Antibody']] : KEY); hint(w.hints.swim); said = 0; K.renderMe();
  }
  const drop = () => bag.list.forEach((g, i) => { if (!g.on) { const a = R(0, TAU), r = R(8, 24), free = C.list.every((c) => hypot(c.x - cos(a) * r, c.z - sin(a) * r) > 3.6); if (free) bag.put(i, cos(a) * r, sin(a) * r); else w.after(0.05, drop); } });
  w.begin = () => { w.hold = null; w.reveal(false, true); mates.forEach((m) => (m.g.visible = false)); round(); };
  w.press = (down) => { held = down && stage === 'go'; if (!down) prog = 0; };
  w.sub = () => `Round ${Math.min(w.round + 1, 3)} of 3: ${Math.min(ate, need())} of ${need()} eaten`;
  const hurt = (v, text) => { heat += v; buzz(); say(text, false, 2); if (heat >= 1 && stage === 'go') { stage = 'lost'; held = false; C.list.forEach((c) => (c.hot = 1)); say(w.hints.over, false, 9); K.kick(-7); w.after(2.6, round); } };
  function play(dt) {
    meter.set(heat); meter.text(`Eaten ${ate} of ${need()}`); said -= dt; if (stage !== 'go') return; heat = Math.max(0, heat - dt * 0.006);
    if (due > 0 && (wait -= dt) < 0) { const c = pick(C.list.filter((q) => q.look === 'well' && !q.ghost && hypot(q.x - P.x, q.z - P.z) > 8)); if (c) { due--; wait = SET[lv].gap; Object.assign(c, { look: 'dying', pins: { ps: 1 }, die: SET[lv].fuse }); Sound.tone(300, 0.3, 'sine', 0.05); } }
    let call_ = null, best = 1e3; for (const c of [...C.list]) { if (!c.die || c.ghost) continue; c.die -= dt; const d = hypot(c.x - P.x, c.z - P.z); if (d < best) { best = d; call_ = c; } if (c.die < 6) { c.lit = 0.4 + 0.4 * sin(now * 9); c.hot = 0.5; } if (c.die <= 0) { due++; spill(c); C.add({ x: c.x, z: c.z, r: c.r, pins: { cd47: 0.6 } }); hurt(0.34, w.hints.burst); } }
    call.on = call_ && best > 6 ? 1 : 0; if (call_) { const k = Math.min(1, 13 / best); call.from = [call_.x, 1.7, call_.z]; call.to = [lerp(call_.x, P.x, k), 1.7, lerp(call_.z, P.z, k)]; } // the signals point the way
    if (lv === 2) { if (!carry && bag.take()) { carry = true; say(w.hints.ab, true); w.after(5, drop); } w.want = carry || !C.list.some((c) => c.mask) ? null : load === 'mask' ? bag.nearest() : null; }
    const c = C.near(1.5); if (!c) { prog = 0; if (said < 0) hint(w.hints.swim); return; }
    if (c.look === 'tumour' && c.mask) { load = 'mask'; if (carry) { carry = false; c.mask = false; c.pins = { ab: 1.2, ps: 0.9 }; c.flash = 1; K.ring(c.x, c.z, '#ffffff', 7); say(w.hints.open, true); } else if (said < 0 || held) hint(w.hints.mask); if (held) c.ox = sin(now * 30) * 0.08; return; }
    const ok = c.look !== 'well'; if (said < 0) hint(ok ? w.hints.ps : w.hints.cd47, ok); if (!held) return (c.lit = ok ? 0.3 : c.lit * 0.9);
    prog += dt * (ok ? 0.95 : 0.62); c.ox = sin(now * 34) * 0.07 * prog; K.flash(prog * 0.5); if (ok) say(w.hints.eat, true, 0.3); if (prog < 1) return; prog = 0; held = false; c.ox = 0;
    if (!ok) { c.flash = 1; c.hot = 1; K.kick(-6); K.burst(c.x, 2, c.z, '#ff3a5c', 12, 7); return hurt(0.25, w.hints.bite); }
    delete c.die; ate++; K.kick(9); Sound.tone(PENTA[ate % PENTA.length] / 2, 0.4, 'triangle', 0.13); say(w.hints.hit, true); eat(c, P, () => { if (stage === 'go' && ate >= need()) { stage = 'won'; held = false; say(w.hints.done, true, 9); C.list.forEach((q) => { q.lit = 0; q.flash = 0.6; }); K.ring(P.x, P.z, '#5dffa0', 26, 0.6); scored(w, round, 2.4); } }); K.renderMe();
  }

  // ───────────────────────── health and disease
  let mode = '', age = 0, open = false; const WALL = { x: 9, z: 0 }, cases = { name: w.parts[5], steps: true, flow: true, shot: wide, items: w.cases.map(([key, name, text, verb, after]) => ({ key, name, text, verb, after, on() { mode = key; age = 0; open = false; wait = 0.5; meals.length = 0; still(); T.send(true); lay(); mates.forEach((m) => { m.t = null; m.x = m.x0; m.z = m.z0; m.seen = key !== 'tb'; }); set(); } })), enter() { w.reveal(true, true); }, leave() { mode = ''; flood = 0; still(); T.send(true); meals.length = 0; C.clear(); mates.forEach((m) => (m.dim = 0)); } };
  const pressed = (k, fn) => (cases.items.find((q) => q.key === k).press = () => { open = true; age = 0; fn(); }); pressed('pap', () => K.ring(0, 0, '#7ad7ff', 26, 0.8)); pressed('tb', () => K.ring(WALL.x, WALL.z, '#ffffff', 12, 0.8)); pressed('ipf', () => K.ring(0, 0, '#ffffff', 26, 0.8));
  pressed('cancer', () => { open = true; age = 0; C.list.forEach((c) => { if (c.look === 'tumour') { c.pins = { ab: 1.2, ps: 0.8 }; c.flash = 1; c.soft = Math.random() < 0.5; } }); K.ring(0, 0, '#ffffff', 26, 0.8); });
  function set() {
    if (mode === 'tb') { C.list.filter((c) => hypot(c.x - WALL.x, c.z - WALL.z) < 12.5).forEach((c) => C.drop(c)); for (let i = 0; i < 4; i++) C.add({ x: WALL.x + cos(i * 1.57 + 0.6) * 2.7, z: WALL.z + sin(i * 1.57 + 0.6) * 2.4, r: 2.1, look: 'sick' }); for (let i = 1; i < 8; i++) { const a = PI + (i / 8) * TAU; T.bring('macrophage', WALL.x + cos(a) * 15, WALL.z + sin(a) * 13, -a, i); } }
    if (mode === 'ipf') { scar = 0; [[9, -5], [-9.6, -3.4], [1.6, 9.4]].forEach(([x, z], i) => { T.bring('fibroblast', x, z, i * 2, i); C.list.filter((c) => hypot(c.x - x, c.z - z) < 5.4).forEach((c) => C.drop(c)); }); }
    if (mode === 'athero') { C.clear(); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 4.8 + Math.sqrt(i) * 2.7; C.add({ x: cos(a) * r, z: sin(a) * r * 0.8 - 1, r: 2, lift: (i % 3) * 0.7, ...ILL, pins: { ps: 0.6 }, seen: false, at: 0.4 + i * 0.16 }); } }
    if (mode === 'cancer') { C.list.filter((_, i) => i % 2 === 0).forEach((c) => Object.assign(c, { look: 'tumour', pins: { cd47: 1.3 }, r: 2.6 })); }
  }
  function sick(dt) {
    age += dt; const slow = mode === 'athero' || (mode === 'pap' && !open); mates.forEach((m) => (m.dim = lerp(m.dim, slow ? 0.55 : 0, ease(2, dt)))); flood = lerp(flood, mode === 'pap' ? (open ? 0.12 : clamp(age / 7, 0, 1)) : 0, ease(mode === 'pap' ? (open ? 0.35 : 2) : 4, dt)); F.gm.on = F.gm2.on = mode === 'pap' && open ? 1 : 0; F.gm.from = [16, 6, -10]; F.gm2.from = [-16, 6, -10]; F.gm.to = F.gm2.to = [0, 1.8, 0]; F.scar.on = mode === 'ipf' ? 1 : 0; F.scar.from = [0, 1.7, 0]; { const o = T.all['fibroblast' + (Math.floor(age / 2) % 3)]; if (o) F.scar.to = [o.x, 1.4, o.z]; } if (mode !== 'ipf') scar = lerp(scar, 0, ease(5, dt));
    if (mode === 'healthy') { if ((wait -= dt) < 0) { wait = 1.7; const c = pick(C.list.filter((q) => q.look === 'well')); if (c) Object.assign(c, ILL, { pins: { ps: 1 } }); } roam(dt, (q) => q.look === 'dying'); if (C.list.length < 18) lay(); }
    if (mode === 'athero') { C.list.forEach((c) => { if (!c.seen && age > c.at) { c.seen = true; c.flash = 0.6; } }); if ((wait -= dt) < 0) { wait = 1.8; const c = pick(C.list.filter((q) => q.seen)); if (c) { K.burst(c.x, 1.6, c.z, '#ff3a5c', 14, 8); c.hot = 1; } } }
    if (mode === 'ipf') { scar = Math.min(1, scar + dt * (open ? 0.012 : 0.075)); C.list.forEach((c, i) => { c.dim = lerp(c.dim, scar * 0.55 * +(i % 3 > 0), ease(1, dt)); }); for (let i = 0; i < 3; i++) { const o = T.all['fibroblast' + i]; if (o) { o.lit = open ? 0 : 0.12 + 0.1 * sin(now * 3 + i); o.dim = open ? 0.3 : 0; } } }
    if (mode === 'tb') { for (let i = 1; i < 8; i++) { const o = T.all['macrophage' + i], a = PI + (i / 8) * TAU; if (o) go(o, WALL.x + cos(a) * 9, WALL.z + sin(a) * 7.8, 0.9, dt); } C.list.forEach((c) => { if (c.look === 'sick') { c.lit = 0.14 + 0.12 * sin(now * 3 + c.ph); if (open && age > 1 + c.ph * 0.5) { c.look = 'dying'; c.pins = { ps: 1 }; } } }); if (open && age > 3.5 && (wait -= dt) < 0) { wait = 1.4; const c = C.list.find((q) => q.look === 'dying' && !q.ghost); if (c) eat(c, pick([P, ...[1, 7, 2, 6].map((i) => T.all['macrophage' + i])])); } }
    if (mode === 'cancer') roam(dt, (q) => q.look === 'tumour' && (!open || q.soft) && !(q.skip > age), (m, c) => { if (c.soft) return eat(c, m); if (m.wait > 0.9) { c.flash = 0.6; c.skip = age + 7; } }); // they touch it, feel the CD47 and move on
  }

  w.quiet = () => { meals.length = 0; };
  w.update = (dt, t) => {
    now = t; const item = w.act === you ? w.you[w.item][0] : '', on = w.act === job && !w.done; if (!on) key = ''; else meal(dt, t); for (const k in props) { amt[k] = lerp(amt[k] || 0, +(k === key || k === mode), ease(4, dt)); const see = amt[k] > 0.01 && (k !== 'ipf' || scar > 0.005); props[k].forEach((f) => { f.m.visible = see; if (see) f(t); }); } tie.m.visible = amt.label > 0.01; if (tie.m.visible) tie(t); bubble.scale.setScalar(Math.max(0.001, amt.kill)); bubble.visible = amt.kill > 0.02; if (item) { prey.t += dt; rim.on = item === 'receptors' ? 1 : 0; acid.on = item === 'lysosome' ? 1 : 0; if (item === 'receptors') K.flash(0.15); if (item === 'arms' && !C.list.length && prey.t > 0.4) { const c = C.add({ x: 5.6, z: 0.4, r: 1.7, ...ILL }); w.after(1.3, () => C.list.includes(c) && eat(c, P, () => (prey.t = -0.8))); } }
    if (w.act.play) play(dt); else if (mode) sick(dt); if (!w.act.play) { bag.clear(); if (!on) call.on = 0; }
    digest(dt); C.reach = w.act.play ? 5.5 : 99; C.update(dt, t); [call, calmer, acid, rim, ...Object.values(F)].forEach((s) => s.run(dt, t)); T.run(dt, t); foam.m.visible = flood > 0.01; if (foam.m.visible) foam(t); bag.update(dt, t);
  };
  w.peek = () => ({ stage, heat, ate, need: need(), carry, cells: C.list.filter((c) => c.look !== 'well').map((c) => ({ x: c.x, z: c.z, r: c.r, look: c.look, mask: c.mask, die: c.die })), gifts: bag.list.filter((g) => g.on) }); // for automated checks
  w.acts = [first, cells, you, job, { name: w.parts[4], play: true, flow: true, leave() { stage = ''; held = false; w.want = null; bag.clear(); meals.length = 0; C.clear(); mates.forEach((m) => (m.g.visible = true)); } }, cases];
}
