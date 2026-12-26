// The liver: the organ, its cells, you with your brakes and triggers, one check step by step, the game "who is hiding?", then how tumours tip the balance.
import * as THREE from 'three';
import { liver, grow } from '../shapes.js?v=4';
import { crowd, hex, step, stream, legend, chase, PIN } from './arena.js?v=2';
import { swarm } from './bits.js?v=2';
import { bodyCast, tricks, troupe } from './cast.js?v=2';

export default function (w, K, S) {
  const { P, Sound, PENTA, R, TAU, clamp, lerp, ease, stain } = K, { panel, tell, hint, buzz, scored, motes, pick } = S, { hypot, sin, cos, PI } = Math, L = w.labels;

  // ───────────────────────── the organ: blood from the gut comes in below and leaves behind
  const first = { name: w.parts[0], text: w.organ, shot: { x: 0, y: -0.2, z: 0, w: 11, h: 9, el: 0.1, az: 0.1, turn: true }, build() {
    const s = (first.scene = S.stage(w, { floor: false })), m = liver(), g = new THREE.Group(), add = (geo, c, o) => { const q = new THREE.Mesh(geo, stain(c, o)); g.add(q); return q; }; s.add(g);
    const body = add(m.body, '#ff6b4a', { fill: 0.07, rim: 1.05, pow: 1.7 }); add(m.gall, '#5dffa0', { fill: 0.22, rim: 0.8 }); add(m.portal, '#8f7bff', { fill: 0.12, rim: 0.8 }); add(m.artery, '#ff3a5c', { fill: 0.25, rim: 0.7 }); add(m.bile, '#5dffa0', { fill: 0.25, rim: 0.7 }); add(m.cava, '#4a7dff', { fill: 0.08, rim: 0.7 });
    const road = m.portal.parameters.path, p = new THREE.Vector3(), blood = motes(g, 90, '#c9a8ff', (i, t, q) => { const v = (t * 0.14 + i * 0.7549) % 1; if (v < 0.4) { road.getPoint(1 - v / 0.4, p); q.x = p.x + sin(i * 2.4) * 0.12; q.y = p.y; q.z = p.z + cos(i * 2.4) * 0.12; } else { const k = step(0.4, 1, v), a = i * 2.4; q.x = lerp(0, i % 3 ? -2.2 + cos(a) * 1.7 : 1.9 + cos(a), k); q.y = lerp(-0.1, 0.3 + sin(a) * (i % 3 ? 1.4 : 0.5), k); q.z = 0.5 + sin(k * PI) * 0.4; } q.s = Math.min(1, v * 9) * (1 - step(0.9, 1, v)); }, 0.085);
    const guards = motes(g, 34, w.color, (i, t, q) => { const a = i * 2.4 + t * 0.12, r = Math.sqrt((i * 0.618) % 1), big = i % 3; q.x = big ? -1.9 + cos(a) * r * 2 : 1.8 + cos(a) * r * 1.6; q.y = big ? 0.3 + sin(a) * r * 1.6 : 1 + sin(a) * r * 0.6; q.z = big ? 0.9 : 0.6; q.s = 1 + 0.2 * sin(t * 2 + i); }, 0.12);
    first.update = (dt, t) => { body.material.uniforms.uFlash.value = 0.02 + 0.02 * sin(t * 1.6); blood(t); guards(t); };
  } };

  // ───────────────────────── its cells
  const { made, hue, upright, up, ring, draw, both, glow, split, speck, walk } = tricks(w, K, S), body = bodyCast(w, K, S);
  const cells = S.lineup(w, {
    ...body, nkblood: [hue('nk', '#c9a8ff'), 1.7, 0, both(walk, speck('#ffffff', 18, 1.1))], cholangiocyte: [upright('column', '#5dffa0'), 1.5, 0, up('#c8ffdc', 18, 4, 2), 5.7], progenitor: [made('epithelial', '#ffe14f'), 1.35, 0, split('#ffe14f')], portal: [hue('endothelial', '#8f7bff', 2), 1.2, 0, S.vessel(w, '#8f7bff', 2.35), 4.6],
    lam: [hue('macrophage', '#ffb52e', 2), 1.35, 0, both(draw('#ffe9a0', 12, 3.2, 1.2, 0.3), glow('#ffe9a0', 9, (i, t, q) => { const a = i * 2.4; q.x += cos(a) * 0.9; q.z += sin(a) * 0.7 - 0.6; q.y = 1.7; }, 0.26))],
    nk: ['nk', 1.75, 0, (o, s) => motes(s, 18, '#ffffff', (i, t, q) => { const v = (t * 0.6 + i / 18) % 1; q.x = o.x + 1.4 + v * 2.8; q.z = o.z + sin(i * 2.4) * (0.3 + v * 0.5); q.y = 1.3; q.s = sin(v * PI); }, 0.15)],
    hepatocyte: [() => grow(K, 'hepatocyte', '#ff8f6b'), 1.7, 0, (o, s) => motes(s, 28, '#5dffa0', (i, t, q) => { const v = (t * 0.2 + i / 28) % 1, a = i * 2.4; q.x = o.x + cos(a) * (1.6 + v * 2.6); q.z = o.z + sin(a) * (1.6 + v * 2.6) * 0.85; q.y = 1.2; q.s = sin(v * PI); }, 0.15)],
    endothelial: ['endothelial', 1.1, 0, S.vessel(w, '#2ff5d0', 2.35), 4.6], macrophage: ['macrophage', 1.5, 0, S.eat],
    stellate: [() => grow(K, 'stellate', '#ffe14f'), 1.6, 0, (o, s) => motes(s, 12, '#ffb52e', (i, t, q) => { const a = i * 2.4, r = 0.35 + (i % 4) * 0.2; q.x = o.x + cos(a) * r * 1.3; q.z = o.z + sin(a) * r; q.y = 1.3; q.s = 1 + 0.15 * sin(t * 2 + i); }, 0.24)],
  });

  // ───────────────────────── the tissue
  const C = crowd(w, K, 40, ['mhc', 'stress', 'hlae', 'platelet', 'ab', 'viral']), OK = { mhc: 1 }, mates = [[-13, -8], [13, 8], [-11, 10], [11, -11]].map(([x, z]) => Object.assign(w.cell('nk', x, z, R(0, TAU), 1.5), { x0: x, z0: z })), spots = hex(9.4, 28).filter(([x, z]) => hypot(x, z) > 6);
  const lay = () => { C.clear(); spots.forEach(([x, z]) => C.add({ x: x + R(-0.8, 0.8), z: z + R(-0.8, 0.8), r: R(2.2, 2.6), pins: { ...OK } })); };
  const shots = stream(K, S, w.scene, 36, '#ff9ad5', { speed: 0.9, wide: 0.5, spread: 0.5, end: 0.8 }), brake = stream(K, S, w.scene, 20, PIN.mhc, { speed: 0.5, wide: 0.6 }), push = stream(K, S, w.scene, 22, PIN.stress, { speed: 0.6, wide: 0.6 }), loose = stream(K, S, w.scene, 30, PIN.stress, { speed: 0.16, r0: 3.2, r1: 7.5, size: 0.24 }), grains = stream(K, S, w.scene, 26, '#ff9ad5', { speed: 0.08, r0: 0.6, r1: 1.3, from: [0, 1.7, 0], size: 0.13 });
  const rimA = stream(K, S, w.scene, 12, PIN.mhc, { speed: 0.05, r0: 1.9, r1: 2.1, from: [0, 1.5, 0], size: 0.18 }), rimB = stream(K, S, w.scene, 12, PIN.stress, { speed: 0.05, r0: 1.9, r1: 2.1, from: [0, 1.5, 0], size: 0.18 });
  const dead = [], kill = (c) => { Object.assign(c, { look: 'dying', pins: {}, ghost: true, flash: 1 }); dead.push({ c, t: 0 }); K.burst(c.x, 2, c.z, '#ff9ad5', 14, 7); }, fade = (dt) => { for (const d of [...dead]) { d.t += dt; if (d.t > 0.6) d.c.s = Math.max(0, 1 - (d.t - 0.6)); if (d.t > 1.6) { dead.splice(dead.indexOf(d), 1); C.drop(d.c); } } };

  // ───────────────────────── you, up close
  const you = { name: w.parts[2], steps: true, shot: { x: 0, y: 1, z: 0, w: 11, h: 7.8, el: 0.8 }, items: w.you.map(([key, name, text]) => ({ key, name, text })), enter() { w.reveal(false); C.clear(); } };
  Object.assign(you.items[0], { at: () => [-3.3, 1.5, -1.4] }); Object.assign(you.items[1], { at: () => [3.3, 1.5, -1.4] }); Object.assign(you.items[2], { at: () => [0.6, 1.4, 3.6] });

  // ───────────────────────── one check, step by step
  let key = '', clock = 0, A = null, mode = '', age = 0, given = false; const STAR = [[-9, -5], [9, -4], [-7, 7], [8, 8]];
  const F = Object.fromEntries(Object.entries({ il15: ['#5dffa0', 24, {}], ifn: ['#7fe0ff', 70, { speed: 0.26, r0: 1.8, r1: 13 }], call: ['#5dffa0', 60, { speed: 0.24, r0: 1.8, r1: 13 }], bite: ['#ffe9a0', 24, { wide: 1.4 }], three: ['#ffe14f', 40, { wide: 3, spread: 2 }], calm: ['#7fe0ff', 30, { wide: 2 }], food: ['#ffe9a0', 40, { speed: 0.14, wide: 4, spread: 3, end: 3 }], guide: ['#ffd0a0', 30, { wide: 2 }], blood: ['#ff5470', 60, { speed: 0.3, wide: 1, spread: 0.6, end: 0.6, size: 0.24 }] }).map(([k, [c, n, more]]) => [k, stream(K, S, w.scene, n, c, { speed: 0.36, ...more })]));
  const X = troupe(w, K, S, { stem: ['hsc', 1.6], young: ['nk', 1], weak: ['nk', 1.1], copy: ['nk', 1.25], uterine: [hue('nk', '#ff9fd0'), 1.6], killer: ['tcell', 1.45], dendritic: ['dendritic', 1.25], awake: [made('stellate', '#ffb52e'), 1.9], placenta: [made('epithelial', '#ffd0a0'), 1.3], wall: [made('spindle', '#ff8f5c'), 1.1], kupffer: ['macrophage', 1.4], treg: [hue('tcell', '#ffb52e'), 1.45] }), at = X.at, lap = () => clock % 8, amt = {}, still = () => { for (const k in F) F[k].on = 0; w.away = false; };
  const fibre = new THREE.CapsuleGeometry(0.1, 3.4, 3, 6).rotateZ(PI / 2), scarred = () => 1 - step(4, 6.4, lap()) + step(7.6, 8, lap());
  const props = {
    learn: [swarm(K, w.scene, 'ball', 14, '#ffffff', (i, t, q) => { const a = i * 2.4, d = 1.15 * Math.sqrt((i + 0.5) / 14); q.x = P.x + cos(a) * d; q.z = P.z + sin(a) * d - 0.5; q.y = 2.2; q.s = (amt.learn || 0) * 0.42 * step(1 + i * 0.3, 1.4 + i * 0.3, clock); }, { fill: 0.7 })],
    slow: [swarm(K, w.scene, 'pair', 5, '#ffb52e', (i, t, q) => { const a = (i - 2) * 0.34; q.x = cos(a) * 2.2; q.z = sin(a) * 2.2; q.y = 2.2; q.a = -a; q.s = (amt.slow || 0) * 1.3 * step(0.4 + i * 0.2, 0.9 + i * 0.2, clock); }, { fill: 0.6 })],
    scar: [swarm(K, w.scene, fibre, 22, '#ffe3c4', (i, t, q) => { const a = i * 2.4, d = 2.6 + (i % 5) * 0.8; q.x = 8.4 + cos(a) * d; q.z = sin(a) * d * 0.9; q.y = 0.8; q.a = i * 1.1; q.s = (amt.scar || 0) * clamp(scarred() + (i % 4 ? 0 : 0.5), 0, 1); }, { fill: 0.3 })],
    mash: [swarm(K, w.scene, 'ball', 80, '#ffe9a0', (i, t, q) => { const l = C.list, c = l[i % Math.max(1, l.length)], a = i * 2.4, d = 1.3 * Math.sqrt((i * 0.618) % 1); if (!c) { q.s = 0; return; } q.x = c.x + cos(a) * d; q.z = c.z + sin(a) * d; q.y = 3.2; q.s = (amt.mash || 0) * 1.9 * (0.6 + 0.4 * ((i * 0.37) % 1)) * (given ? 1 - 0.7 * step(1 + (i % 9) * 0.3, 3 + (i % 9) * 0.3, age) : step((i % 9) * 0.3, 1 + (i % 9) * 0.3, age)); }, { fill: 0.75 }), swarm(K, w.scene, fibre, 60, '#ffb07a', (i, t, q) => { const n = i % 4, [x, z] = STAR[n], a = i * 2.4, d = 1.6 + ((i * 0.618) % 1) * 6; q.x = x + cos(a) * d; q.z = z + sin(a) * d; q.y = 1.1; q.a = i * 1.3; q.s = (amt.mash || 0) * 1.2 * (given ? 1 - (i % 4 === 1 || i % 7 === 3 ? 0.95 : 0.3) * step(2 + (i % 9) * 0.3, 5 + (i % 9) * 0.3, age) : step(2 + (i % 15) * 0.5, 4 + (i % 15) * 0.5, age)); }, { fill: 0.35 })],
  };
  const BEGIN = {
    origin() { X.bring('stem', -8.6, 0); for (let i = 0; i < 4; i++) X.bring('young', -8.6, 0, i, i); w.hold = { x: 7.4, z: 0, h: 0 }; }, learn() { X.bring('weak', -7.4, 0).dim = 0.55; },
    alarm() { [[-8, -2.6], [-7.4, 3.8]].forEach(([x, z], i) => X.bring('killer', x, z, i, i)); }, call() { [[-15, -3.4], [-16, 1.2], [-14, 5]].forEach(([x, z], i) => X.bring('dendritic', x, z, i, i)); }, memory() { for (let i = 0; i < 7; i++) X.bring('copy', 0, 0, i, i); },
    scar() { X.bring('awake', 8.4, 0); }, womb() { w.away = true; X.bring('uterine', 0, 1.6); [[7.6, -1.4], [10.6, 1.6], [7.4, 4.4], [11.4, -3]].forEach(([x, z], i) => X.bring('placenta', x, z, i, i)); for (let i = 0; i < 8; i++) X.bring('wall', -10.5 + (i % 4) * 4.4, i < 4 ? -6.4 : -2.8, 0, i); }, peace() { X.bring('kupffer', -8, -1); },
  };
  const DAILY = {
    origin() { F.il15.on = 1; F.il15.from = [-14, 1.6, 4]; F.il15.to = [-9.2, 1.6, 0.6]; for (let i = 0; i < 4; i++) { const o = X.all['young' + i], v = (clock * 0.12 + i * 0.25) % 1; o.x = lerp(-7, 13, v); o.z = sin(v * PI) * (i % 2 ? 4.4 : -4.4); o.s = o.size * step(0, 0.3, v) * (1 - step(0.86, 1, v)) + 0.01; } },
    learn() { brake.on = 1; if (clock > 5.4) K.flash(0.3); },
    slow() { const c = lap(), k = step(2, 6.4, c); A.look = c > 2.4 && c < 7.6 ? 'dying' : 'tumour'; A.pins = c > 2.4 && c < 7.6 ? {} : { stress: 0.7 }; A.s = lerp(1, 0.5, k) + (c > 7.6 ? step(7.6, 8, c) * 0.5 : 0); A.x = 2.5 + 3 * A.s; },
    alarm() { F.ifn.on = 1; F.ifn.from = [0, 1.6, 0]; [0, 1].forEach((i) => { const o = X.all['killer' + i]; o.lit = 0.4 * step(2, 3.4, clock); o.x = o.x0 + sin(clock * 0.8 + i) * 0.4; }); A.s = lerp(1, 0.78, step(2, 6, clock)); K.flash(0.12); },
    call(dt) { F.call.on = clock < 7 ? 1 : 0; F.call.from = [0, 1.6, 0]; [[3.4, -5.4], [2.6, 5.2], [10.4, 5]].forEach(([x, z], i) => { const o = X.all['dendritic' + i], k = step(1.4 + i * 0.5, 6 + i * 0.5, clock); o.x = lerp(o.x0, x, k); o.z = lerp(o.z0, z, k) + sin(k * PI) * (i ? 3 : -4); }); F.bite.on = clock > 6 ? 1 : 0; F.bite.from = [5.8, 1.8, -1.6]; F.bite.to = [3.8, 1.8, -4.6]; },
    memory() { const c = lap(); F.three.on = c < 3 ? 1 : 0; F.three.from = [-13, 1.7, 0]; F.three.to = [-1.4, 1.7, 0]; if (c > 1 && c < 4) K.flash(0.3); for (let i = 0; i < 7; i++) { const o = X.all['copy' + i], a = i * 2.4 + 0.4, k = step(3 + (i > 2) * 0.7, 4.4 + (i > 2) * 0.7, c), d = (3.6 + Math.sqrt(i) * 1.5) * k; o.x = cos(a) * d; o.z = sin(a) * d * 0.8; o.s = o.size * k * (1 - step(7.7, 8, c)) + 0.01; o.lit = 0.2; } },
    scar() { const c = lap(), o = X.all.awake0; shots.from = [1.4, 1.5, 0]; shots.to = [7.2, 1.5, 0]; shots.on = c > 1.6 && c < 3.4 ? 1 : 0; o.dim = 0.7 * step(3, 4.2, c) * (1 - step(7.6, 8, c)); o.s = o.size * (1 - 0.6 * step(3.2, 5, c) * (1 - step(7.6, 8, c))); },
    womb() { const k = step(1, 6, clock); F.guide.on = 1; F.guide.from = [1.6, 1.8, 1.6]; F.guide.to = [6.4, 1.8, 0.6]; F.blood.on = 1; F.blood.wide = lerp(0.2, 1.7, step(1, 6, clock)); F.blood.from = [-16, 1.4, -4.6]; F.blood.to = [16, 1.4, -4.6];  for (let i = 0; i < 8; i++) { const o = X.all['wall' + i]; o.z = lerp(o.z0 + (i < 4 ? 0.7 : -0.7), o.z0 + (i < 4 ? -0.8 : 0.8), k); o.dim = 0.4 * k; } for (let i = 0; i < 4; i++) { const o = X.all['placenta' + i]; o.x = o.x0 - 2.2 * k + sin(clock + i) * 0.2; } },
    peace() { F.food.on = 1; F.food.from = [-18, 1.4, 4]; F.food.to = [18, 1.4, 4]; F.calm.on = 1; F.calm.from = [-6.4, 1.8, -0.8]; F.calm.to = [-1.4, 1.8, 0]; if (clock > 3.4 && !X.all.treg0?.seen) { X.bring('treg', 7.4, -1.4).show = 0; K.ring(7.4, -1.4, '#ffb52e', 5, 0.8); } },
  };
  const near = { x: 3, y: 1, z: 0, w: 19, h: 11, el: 0.84, drift: 0.02 }, wide = { x: 0, y: 1, z: -1, w: 44, h: 28, el: 0.95, drift: 0.02 };
  const MEET = ['check', 'missing', 'stress', 'tag', 'kill', 'learn', 'slow', 'alarm', 'call'], job = S.job(w, near, {
    check: { tags: [['MHC class I', PIN.mhc, () => [6.6, 3, -4.6]], ['Brake', PIN.mhc, () => [1.8, 2.4, -2.6]]] }, missing: { tags: [['No MHC class I', '#ffffff', () => [6.6, 3, -4.6]]] }, stress: { tags: [['MICA and MICB', PIN.stress, () => [6.6, 3, -4.6]], ['NKG2D', PIN.stress, () => [1.8, 2.4, -2.6]]] },
    origin: { shot: { ...near, w: 25, h: 14, x: 0 }, tags: [['Blood stem cell', '#ff9ad5', at('stem')], ['IL-15', '#5dffa0', () => [-2.6, 2.4, 3]], ['Young natural killer cells', w.color, at('young', 3, -2.6)]] },
    learn: { shot: { ...near, w: 24, h: 14, x: 1 }, tags: [['MHC class I', PIN.mhc, () => [6.6, 3, -4.6]], ['Granules fill up', '#ffffff', () => [-0.4, 2.4, -3.4]], ['Never met MHC: stays weak', '#8f98c8', at('weak', 2, 3)]] },
    slow: { tags: [['Fas ligand and TRAIL', '#ffb52e', () => [2.8, 2.8, -3.4]]] },
    alarm: { shot: { ...near, x: 0, w: 27, h: 16 }, tags: [['Interferon gamma', '#7fe0ff', () => [-3.4, 2, 4.6]], ['Killer T cells', '#8fa0ff', at('killer', 3, -2.6)], ['Tumour cell', '#ff5cc8', () => [9.4, 2.4, -3.6]]] },
    call: { shot: { ...near, x: 0, w: 29, h: 16 }, tags: [['CCL5 and XCL1', '#5dffa0', () => [-4.6, 2, 4.2]], ['Dendritic cells', '#46ff8f', at('dendritic', 3, -2.8)], ['Tumour cell', '#ff5cc8', () => [6.6, 3, -4.6]]] },
    memory: { shot: { ...near, x: 0, w: 27, h: 16 }, tags: [['IL-12, IL-15 and IL-18', '#ffe14f', () => [-7.4, 2.4, -3]], ['Copies that stay', w.color, () => (clock % 8 > 4 ? [6.6, 2, 5.4] : null)]] },
    scar: { shot: { ...near, x: 3.6, w: 23, h: 13 }, tags: [['Awake stellate cell', '#ffb52e', at('awake', 3, -3.4)], ['Scar tissue', '#ffe3c4', () => [9, 2, 5]]] },
    womb: { shot: { ...near, x: 0, w: 27, h: 16 }, tags: [['Natural killer cell of the womb', '#ff9fd0', at('uterine', 2, 3)], ['Artery gets wider', '#ff5470', () => [-7, 2.4, -6.6]], ['Cells of the placenta', '#ffd0a0', at('placenta', 2.6, -2.6)]] },
    peace: { shot: { ...near, x: 0, w: 27, h: 15 }, tags: [['Kupffer cell', '#ff8f5c', at('kupffer', 3, -3.2)], ['IL-10', '#7fe0ff', () => [-3.8, 2.4, 2.8]], ['Food from the gut', '#ffe9a0', () => [3, 2, 5.6]], ['Regulatory T cell', '#ffb52e', at('treg')]] },
    tag: { tags: [['Antibodies', '#ffffff', () => [6.6, 3, -4.6]], ['CD16', '#ffffff', () => [1.8, 2.4, -2.6]]] }, kill: { tags: [['Perforin and granzymes', '#ff9ad5', () => [3, 2.4, 3]]] }, why: { shot: wide, tags: [['Tumour cell', '#ff5cc8', () => { const c = C.list.find((q) => q.look === 'tumour'); return c ? [c.x, 2, c.z - 3.6] : [0, 0, 99]; }]] },
  });
  job.items.forEach((it) => (it.on = () => { key = it.key; clock = 0; dead.length = 0; w.hold = { x: 0, z: 0, h: 0 }; still(); X.send(true); BEGIN[key]?.(); w.reveal(key === 'why'); mates.forEach((m) => { m.x = m.x0; m.z = m.z0; m.t = null; }); if (key === 'why') { lay(); return; } if (!MEET.includes(key)) { C.clear(); A = null; return; } if (!A || !C.list.includes(A) || A.ghost) { C.clear(); A = C.add({ x: 6.6, z: 0, r: 3 }); } Object.assign(A, { x: key === 'alarm' ? 9.4 : 6.6, s: 1, ghost: false, look: key === 'check' || key === 'learn' ? 'well' : key === 'stress' || key === 'tag' ? 'sick' : 'tumour', pins: key === 'check' || key === 'learn' ? { ...OK } : key === 'stress' ? { mhc: 0.5, stress: 1 } : key === 'tag' ? { mhc: 0.5, ab: 0 } : key !== 'missing' ? { stress: 0.7 } : { ...OK } }); }));
  job.enter = () => { w.reveal(false); C.clear(); A = null; }; job.leave = () => { key = ''; still(); X.send(true); [shots, brake, push].forEach((s) => (s.on = 0)); dead.length = 0; C.clear(); };
  function lesson(dt, t) {
    clock += dt; const c2 = (clock * 0.3) % 1; for (const s of [brake, push, shots]) { s.on = 0; s.from = [4.2, 1.7, 0]; s.to = [1.3, 1.7, 0]; } if (key === 'check') brake.on = 1; if (key === 'stress') push.on = 1; DAILY[key]?.(dt);
    if (key === 'missing') { if (clock > 1.2) A.pins = {}; brake.on = clock < 1.4 ? 1 : 0; if (clock > 2.2) K.flash(0.25 + 0.15 * sin(t * 5)); } if (key === 'stress') K.flash(0.25 + 0.15 * sin(t * 5)); if (key === 'tag') { A.pins = { mhc: 0.5, ab: clock > 0.8 ? 1 : 0 }; if (clock > 2) K.flash(0.35 + 0.2 * sin(t * 5)); }
    if (key === 'kill') { shots.from = [1.4, 1.5, 0]; shots.to = [5.6, 1.5, 0]; shots.on = c2 > 0.08 && c2 < 0.5 ? 1 : 0; if (c2 > 0.4 && c2 < 0.9) { if (A.look !== 'dying') Object.assign(A, { look: 'dying', pins: {}, flash: 1.2 }); A.s = lerp(A.s, 0.55, ease(1.4, dt)); } else if (c2 >= 0.9 && A.look === 'dying') Object.assign(A, { look: 'tumour', pins: { stress: 0.7 }, s: 1 }); }
    if (key === 'why') { if ((tick -= dt) < 0) { tick = 1.9; C.add({ x: 30, z: R(-14, 14), r: 2.1, look: 'tumour', pins: { stress: 0.8 }, drift: 5 }); } C.list.forEach((c) => { if (c.drift && !c.ghost) { c.x -= c.drift * dt; if (c.x < -30) c.gone = true; } }); C.list.filter((c) => c.gone).forEach(C.drop); hunt(dt, 11, (c) => c.look === 'tumour'); }
  } let tick = 0;
  const hunt = (dt, v, want, odds = 1) => chase(K, mates, C, dt, v, want, (m, c) => { if (m.wait > 0.5) { m.flash = 1; if (Math.random() < odds) kill(c); else { c.skip = true; c.flash = 0.6; } } });

  // ───────────────────────── the game: one cell after the other. Kill it or let it go
  const KINDS = {
    healthy: { pins: { mhc: 1 } }, missing: { kill: true, look: 'tumour', pins: {}, good: 'missing', bad: 'escMissing' }, stress: { kill: true, look: 'sick', pins: { mhc: 0.8, stress: 1 }, good: 'stress', bad: 'escStress' }, tag: { kill: true, look: 'sick', pins: { mhc: 0.9, ab: 1 }, good: 'tag', bad: 'escTag' },
    platelet: { kill: true, pins: { platelet: 1 }, after: { stress: 0.9 }, good: 'platelet', bad: 'escMask' }, hlae: { kill: true, pins: { hlae: 1, stress: 0.3 }, after: { hlae: 0.5, stress: 1 }, good: 'hlae', bad: 'escMask' }, shed: { kill: true, pins: { mhc: 0.8 }, after: { mhc: 0.4, stress: 0.35 }, loose: true, good: 'shed', bad: 'escMask' },
  };
  const DECK = [['healthy', 'missing', 'healthy', 'missing', 'healthy', 'missing'], ['healthy', 'stress', 'tag', 'healthy', 'missing', 'stress', 'healthy', 'tag'], ['platelet', 'healthy', 'hlae', 'shed', 'healthy', 'platelet', 'healthy', 'hlae', 'shed']], TIME = [9, 8, 12], KEYS = [['mhc'], ['mhc', 'stress', 'ab'], ['mhc', 'stress', 'hlae', 'platelet']], NAMES = { mhc: L.mhc, stress: L.stress, ab: L.tag, hlae: L.hlae, platelet: L.platelet };
  let stage = '', deck = [], n = 0, wrong = 0, left = 0, cur = null, kind = null, seen = false, fast = 0; const SPOT = 4.6;
  function round() {
    const r = w.round; stage = 'wait'; n = wrong = 0; deck = [...DECK[r]].sort(() => Math.random() - 0.5); if (!r) deck.sort((a, b) => (b === 'healthy') - (a === 'healthy')).splice(1, 0, ...deck.splice(3, 1)), deck.push(...deck.splice(2).sort(() => Math.random() - 0.5)); /* first a healthy cell, then one without its ID */ C.clear(); dead.length = 0; tell(w, ['id', 'stress', 'mask'][r]);
    panel.innerHTML = `<div class="ends tight"><span></span><b></b></div><div class="held"><i></i></div>${legend(KEYS[r].map((k) => [k, NAMES[k]]))}<div class="duel"><button data-d="spare"><kbd>←</kbd>${L.spare}</button>${r === 2 ? `<button data-d="look"><kbd>↑</kbd>${L.look}</button>` : ''}<button data-d="kill">${L.kill}<kbd>→</kbd></button></div><p class="hint" role="status"></p>`; panel.hidden = false; K.measure();
    panel.querySelectorAll('.duel button').forEach((b) => (b.onclick = () => { choose(b.dataset.d); K.focus(); })); w.after(0.5, come);
  }
  function come() { if (n >= deck.length) return; kind = KINDS[deck[n]]; seen = false; cur = C.add({ x: 27, z: -1, r: 3.3, look: 'well', pins: { ...kind.pins } }); left = TIME[w.round]; stage = 'come'; hint(w.hints.next); K.renderMe(); }
  function choose(what) {
    if (stage !== 'look' || K.busy()) return; if (what === 'look') { if (seen || w.round < 2) return; seen = true; left = Math.max(left, 5); K.kick(4); Sound.tone(500, 0.25, 'sine', 0.1); hint(w.hints.look); w.after(0.7, () => { if (stage !== 'look' || !cur) return; if (!kind.after) return hint(w.hints.lookClean, true); if (cur.pins.platelet) K.burst(cur.x, 2.6, cur.z, PIN.platelet, 18, 7); cur.pins = { ...kind.after }; cur.flash = 0.8; hint(w.hints.slip); }); return; }
    stage = 'done'; const right = (what === 'kill') === !!kind.kill, c = cur; if (kind.look && what === 'kill') c.look = kind.look;
    if (what === 'kill') { fast = 0.5; K.kick(8); K.flash(1); w.after(0.4, () => { kill(c); if (kind.kill) K.ring(c.x, c.z, w.color, 9); }); } else { c.leave = true; if (kind.kill) w.after(0.5, () => { c.look = 'tumour'; c.hot = 1; }); }
    if (right) { Sound.tone(PENTA[n % PENTA.length] / 2, 0.35, 'triangle', 0.14); hint(w.hints[kind.good || 'healthy'], true); } else { wrong++; buzz(); hint(what === 'kill' ? w.hints.hurt : w.hints[kind.bad]); }
    n++; K.renderMe(); if (wrong >= 3) { stage = 'lost'; w.after(2.4, () => { hint(w.hints.over); K.flash(1); }); w.after(4.6, round); } else if (n >= deck.length) { stage = 'won'; w.after(2, () => { hint(w.hints.hit, true); scored(w, round, 2); }); } else w.after(right ? 1.7 : 2.8, come);
  }
  w.begin = () => { w.home[0] = 0; w.hold = { x: -3.4, z: -0.6, h: 0 }; w.focus = { x: 1.4, z: -0.6, w: 22, h: 13 }; w.reveal(false, true); round(); };
  w.sub = () => `Round ${Math.min(w.round + 1, 3)} of 3: cell ${Math.min(n + 1, deck.length)} of ${deck.length}`;
  w.press = (down) => { if (down) choose('look'); };
  w.key = (k) => { const d = { arrowleft: 'spare', a: 'spare', arrowright: 'kill', d: 'kill', arrowup: 'look', w: 'look' }[k]; if (d) choose(d); return !!d; };
  function play(dt, t) {
    const b = panel.querySelector('.ends b'), s = `Mistakes: ${wrong} of 3`; if (b && b.textContent !== s) b.textContent = s; const a = panel.querySelector('.ends span'), q = `Cell ${Math.min(n + 1, deck.length)} of ${deck.length}`; if (a && a.textContent !== q) a.textContent = q;
    if (cur && stage === 'come') { cur.x = lerp(cur.x, SPOT, ease(4.6, dt)); if (cur.x < SPOT + 0.4) { stage = 'look'; hint(w.hints.ask); } } if (stage === 'look') { cur.x = lerp(cur.x, SPOT, ease(3, dt)); left -= dt; if (left <= 0) choose('spare'); }
    C.list.forEach((c) => { if (c.leave) { c.x -= 13 * dt; c.z = lerp(c.z, -9, ease(2, dt)); if (c.x < -34) c.gone = true; } }); C.list.filter((c) => c.gone).forEach(C.drop); const i = panel.querySelector('.held i'); i.style.width = (stage === 'look' || stage === 'come' ? clamp(left / TIME[w.round], 0, 1) : 0) * 100 + '%'; i.classList.toggle('bad', left < 2.5);
    fast -= dt; shots.on = fast > 0 ? 1 : 0; shots.from = [P.x + 1.2, 1.5, P.z]; shots.to = [SPOT - 0.8, 1.5, -1]; if (fast > 0) shots.amp = 1; const c = cur && !cur.ghost && !cur.leave ? cur : null; loose.on = c && kind.loose && stage !== 'won' && !(seen && left < 3) ? 1 : 0; if (c) loose.from = [c.x, 1.9, c.z];
    panel.querySelectorAll('.duel button').forEach((e) => { e.disabled = stage !== 'look' || (e.dataset.d === 'look' && seen); });
  }

  // ───────────────────────── health and disease
  let open = false; const cut = motes(w.scene, 90, PIN.stress, (i, t, q) => { const l = C.list.filter((c) => c.look === 'tumour' && !c.ghost), c = l[i % Math.max(1, l.length)], v = (t * 0.2 + i * 0.7549) % 1, a = i * 2.4; if (!c) { q.s = 0; return; } q.x = c.x + cos(a) * (2.6 + v * 3.6); q.z = c.z + sin(a) * (2.6 + v * 3.6); q.y = 2 + v; q.s = cutting * sin(v * PI); }, 0.2); let cutting = 0;
  const cases = { name: w.parts[5], steps: true, flow: true, shot: wide, items: w.cases.map(([key, name, text, verb, after]) => ({ key, name, text, verb, after, on() { mode = key; age = 0; w.away = false; open = given = false; tick = 1; still(); X.send(true); setup(); } })), enter() { w.reveal(true, true); }, leave() { mode = ''; cutting = 0; still(); X.send(true); dead.length = 0; C.clear(); mates.forEach((m) => { m.lit = 0; m.x = m.x0; m.z = m.z0; m.t = null; }); } };
  const tumour = () => C.list.filter((c) => c.look === 'tumour' && !c.ghost), pressed = (k, fn) => (cases.items.find((q) => q.key === k).press = fn), wake = () => { open = true; age = 0; C.list.forEach((c) => (c.skip = false)); if (mode === 'shed') tumour().forEach((c) => { c.pins = { mhc: 0.4, stress: 1, ab: 0.5 }; c.flash = 1; }); else mates.forEach((m) => (m.flash = 1.4)); K.ring(0, 0, '#ffffff', 26, 0.8); }; pressed('shed', wake); pressed('hlae', wake); pressed('mash', () => { given = true; age = 0; K.ring(0, 0, '#ffffff', 26, 0.8); });
  const names = { mash: [['Fat in the liver cells', '#ffe9a0', () => [14, 2.4, -7.4]], ['Awake stellate cell', '#ffb52e', at('awake', 3, -3.2)], ['Scar tissue', '#ffb07a', () => (given || age > 3 ? [12.6, 2, 0.6] : null)]] }; cases.items.forEach((it) => (it.tags = names[it.key]));
  function setup() {
    dead.length = 0; lay(); mates.forEach((m) => { m.x = m.x0; m.z = m.z0; m.t = null; }); w.reveal(mode !== 'deficiency', true); const some = (n, look, pins) => C.list.slice().sort((a, b) => hypot(a.x - 5, a.z + 2) - hypot(b.x - 5, b.z + 2)).slice(0, n).forEach((c) => Object.assign(c, { look, pins }));
    if (mode === 'healthy') C.list.filter((_, i) => i % 4 === 1).forEach((c) => Object.assign(c, { look: 'tumour', pins: { stress: 0.7 } })); if (mode === 'shed') some(9, 'tumour', { mhc: 0.7, stress: 0.12 }); if (mode === 'hlae') some(9, 'tumour', { hlae: 1, stress: 0.4 }); if (mode === 'deficiency') { some(2, 'sick', { viral: 0.8, stress: 0.8 }); w.away = true; }
    if (mode === 'mash') { STAR.forEach(([x, z], i) => X.bring('awake', x, z, i, i)); C.list.filter((c) => STAR.some(([x, z]) => hypot(c.x - x, c.z - z) < 3.4)).forEach(C.drop); w.reveal(false, true); }
  }
  function sick(dt, t) {
    age += dt; tick -= dt; cutting = lerp(cutting, mode === 'shed' && !open ? 1 : 0, ease(3, dt)); mates.forEach((m) => (m.lit = lerp(m.lit, mode === 'hlae' && open ? 0.2 : 0, ease(3, dt))));
    if (mode === 'mash') STAR.forEach((_, i) => { const o = X.all['awake' + i]; if (o) { o.dim = given ? 0.6 * step(1.5 + i, 3.5 + i, age) : 0.6 * (1 - step(1, 3, age)); o.lit = given ? 0 : 0.2 * step(1, 3, age); } });
    if (mode === 'healthy') { hunt(dt, 9, (c) => c.look === 'tumour'); if (tick < 0) { tick = 2.2; const c = pick(C.list.filter((q) => q.look === 'well')); if (c && C.list.length > 9) Object.assign(c, { look: 'tumour', pins: { stress: 0.7 }, flash: 1 }); } if (C.list.length < 12) lay(); }
    if (mode === 'shed') hunt(dt, 8, (c) => c.look === 'tumour' && !c.skip, open ? 0.75 : 0); if (mode === 'hlae') hunt(dt, 8, (c) => c.look === 'tumour' && !c.skip, open ? 0.5 : 0); if (!open && (mode === 'shed' || mode === 'hlae') && tumour().every((c) => c.skip)) tumour().forEach((c) => (c.skip = false));
    if (mode === 'deficiency' && tick < 0) { tick = 0.9; const c = pick(C.list.filter((q) => q.look === 'sick')), n = c && C.list.filter((q) => q.look === 'well' && hypot(q.x - c.x, q.z - c.z) < 12)[0]; if (n) { Object.assign(n, { look: 'sick', pins: { viral: 0.8, stress: 0.8 }, flash: 1 }); } else if (age > 24) { age = 0; setup(); } }
  }

  w.update = (dt, t) => {
    const item = w.act === you ? w.you[w.item][0] : ''; if (w.act === job && !w.done) lesson(dt, t); rimA.on = item === 'brakes' ? 1 : 0; rimB.on = item === 'gas' ? 1 : 0; grains.on = item === 'granules' ? 1 : 0; if (item) K.flash(0.12); w.solids = [];
    if (w.act.play) play(dt, t); else { loose.on = 0; if (mode) sick(dt, t); else cutting = lerp(cutting, 0, ease(5, dt)); } fade(dt); C.update(dt, t); w.solids = []; [shots, brake, push, loose, grains, rimA, rimB, ...Object.values(F)].forEach((s) => s.run(dt, t)); X.run(dt, t);
    for (const k in props) { amt[k] = lerp(amt[k] || 0, +((w.act === job && !w.done && key === k) || mode === k), ease(4, dt)); props[k].forEach((f) => { f.m.visible = amt[k] > 0.02; if (f.m.visible) f(t); }); } cut.m.visible = cutting > 0.02; if (cut.m.visible) cut(t);
  };
  w.quiet = () => { shots.on = loose.on = 0; };
  w.peek = () => ({ stage, n, wrong, left, kind: deck[n], kill: !!kind?.kill, of: deck.length }); // for automated checks
  w.acts = [first, cells, you, job, { name: w.parts[4], play: true, flow: true, leave() { stage = ''; cur = null; loose.on = shots.on = 0; dead.length = 0; C.clear(); w.home = [0, 0, 0]; } }, cases];
}
