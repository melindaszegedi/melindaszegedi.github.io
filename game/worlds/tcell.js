// The infected airway: the thymus, the T cell family, you, one kill step by step, the game "stop the spread", then what happens when T cells tire, err or see nothing.
import * as THREE from 'three';
import { thymus, heart, grow } from '../shapes.js?v=4';
import { crowd, hex, step, stream, bar, gifts, chase, PIN } from './arena.js?v=2';
import { swarm } from './bits.js?v=2';
import { bodyCast, tricks, troupe } from './cast.js?v=2';

export default function (w, K, S) {
  const { P, Sound, PENTA, R, TAU, clamp, lerp, ease, stain } = K, { tell, hint, verb, buzz, scored, motes, pick } = S, { hypot, sin, cos, PI } = Math;

  // ───────────────────────── the organ: many young T cells go in, few come out
  const first = { name: w.parts[0], text: w.organ, shot: { x: 0.2, y: -1.2, z: 0, w: 9, h: 12.5, el: 0.1, az: 0.1, turn: true }, build() {
    const s = (first.scene = S.stage(w, { floor: false })), g = new THREE.Group(), skin = stain('#ffb08a', { fill: 0.05, rim: 1, pow: 1.7 }), faint = stain('#ff5a78', { fill: 0.012, rim: 0.42, pow: 2.2 }), pipe = stain('#7fe0ff', { fill: 0.03, rim: 0.4, pow: 1.6 }); s.add(g); thymus().forEach((m) => g.add(new THREE.Mesh(m, skin)));
    const below = new THREE.Mesh(heart().muscle, faint); below.scale.setScalar(0.62); below.position.set(0.3, -4.5, -0.5); g.add(below); const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 5, 24, 1, true), pipe); tube.position.set(0, 3.2, -1.4); g.add(tube); // the heart and the windpipe, to show where you are
    const young = motes(g, 90, w.color, (i, t, q) => { const v = (t * 0.1 + i * 0.7549) % 1, side = i % 2 ? 1 : -1, ok = i % 11 === 0, a = i * 2.4; q.x = side * (0.75 + v * 0.75 + sin(a) * 0.6 * sin(v * PI)) + (ok ? side * step(0.7, 1, v) * 2.6 : 0); q.y = 2.6 - v * 4.6 + (ok ? step(0.7, 1, v) * 3.4 : 0); q.z = 0.15 + cos(a) * 0.55; const die = 0.3 + ((i * 0.37) % 1) * 0.4; q.s = Math.min(1, v * 8) * (ok ? 1.5 * (1 - step(0.94, 1, v)) : 1 - step(die, die + 0.06, v)); }, 0.1);
    first.update = (dt, t) => { skin.uniforms.uFlash.value = 0.03 + 0.03 * sin(t * 1.6); young(t); };
  } };

  // ───────────────────────── the family, and the cell that schools it
  const { made, hue, ring, draw, both, split, glow } = tricks(w, K, S), body = bodyCast(w, K, S), ALL = ['#ff8f6b', '#5ce8ff', '#ffe14f', '#5dffa0', '#ff9ad5', '#c58bff']; // pieces from all over the body
  const pieces = (n, r) => (o, s) => { const l = ALL.map((c, j) => motes(s, n, c, (i, t, q) => { const a = ((i * ALL.length + j) / (n * ALL.length)) * TAU + t * 0.1; q.x = o.x + cos(a) * r; q.z = o.z + sin(a) * r * 0.85; q.y = 1.5; q.s = 1 + 0.25 * sin(t * 3 + i + j); }, 0.24)); return (t) => l.forEach((f) => f(t)); };
  const cells = S.lineup(w, {
    ...body, thymocyte: [hue('tcell', '#a9b6ff'), 1.35, 0, both(split('#a9b6ff'), ring('#dfe5ff', 10, 1.8))],
    tcell: ['tcell', 1.75, 0, (o, s) => motes(s, 16, '#ff5cc8', (i, t, q) => { const v = (t * 0.7 + i / 16) % 1; q.x = o.x + 1.4 + v * 2.8; q.z = o.z + sin(i * 2.4) * (0.3 + v * 0.5); q.y = 1.3; q.s = sin(v * PI); }, 0.15)],
    cortical: [made('epithelial', '#ffcf5c'), 1.6, 0.5, draw('#8fa0ff', 12, 3.4, 1.2, 0.26)], epithelial: [made('epithelial', '#ff8f6b'), 1.6, 0, pieces(3, 3)], mimetic: [made('tuft', '#ff9ad5'), 1.5, 0, both(pieces(2, 2.6), glow('#ffffff', 8, (i, t, q) => { q.x += sin(t + i * 2.4) * 1.4; q.z += cos(t * 0.8 + i) - 0.4; q.y = 2.2; q.s = 0.7; }, 0.14))],
  });

  // ───────────────────────── the airway: a sheet of cells
  const C = crowd(w, K, 60, ['mhc', 'self', 'viral', 'pdl1', 'ab']), OWN = { mhc: 0.9, self: 0.9 }, ILL = { mhc: 0.9, viral: 0.9 }, GAP = 9.4, spots = hex(GAP, 31);
  const lay = (hole = 0) => { C.clear(); spots.forEach(([x, z]) => hypot(x, z) >= hole && C.add({ x: x + R(-0.4, 0.4), z: z + R(-0.4, 0.4), r: R(2.25, 2.55), pins: { ...OWN } })); };
  const next = (c, ok) => C.list.filter((q) => q !== c && !q.ghost && hypot(q.x - c.x, q.z - c.z) < GAP * 1.25 && ok(q)), infect = (c) => Object.assign(c, { look: 'sick', pins: { ...ILL }, load: 0, flash: 1 });
  const seeds = stream(K, S, w.scene, 26, '#d4ff1f', { speed: 0.6, wide: 1.2 }), shots = stream(K, S, w.scene, 34, '#ff5cc8', { speed: 0.9, wide: 0.5, spread: 0.5, end: 0.7 }), mates = [[-12, -7], [12, 7], [-10, 9], [10, -10]].map(([x, z]) => Object.assign(w.cell('tcell', x, z, R(0, TAU), 1.5), { x0: x, z0: z }));
  // a hit cell dies tidily: it shrinks, and the sheet closes again
  const dead = []; const kill = (c, heal = true) => { Object.assign(c, { look: 'dying', pins: {}, ghost: true, flash: 1 }); delete c.load; dead.push({ c, t: 0, heal }); }, fade = (dt) => { for (const d of [...dead]) { d.t += dt; if (d.t > 0.7) d.c.s = Math.max(0, 1 - (d.t - 0.7) * 0.9); if (d.t > 1.8) { dead.splice(dead.indexOf(d), 1); if (!C.list.includes(d.c)) continue; C.drop(d.c); if (d.heal) C.add({ x: d.c.x, z: d.c.z, r: d.c.r, pins: { ...OWN } }); } } };

  // ───────────────────────── you, up close
  const reach = stream(K, S, w.scene, 24, '#8fa0ff', { speed: 0.05, r0: 1.7, r1: 2, from: [0, 1.6, 0], size: 0.13 }), grains = stream(K, S, w.scene, 24, '#ff5cc8', { speed: 0.09, r0: 0.6, r1: 1.2, from: [0, 1.7, 0], size: 0.13 }), stop = stream(K, S, w.scene, 12, '#ff3a5c', { speed: 0.05, r0: 1.9, r1: 2.1, from: [0, 1.5, 0], size: 0.19 });
  const you = { name: w.parts[2], shot: { x: 0, y: 1, z: 0, w: 11, h: 7.8, el: 0.8 }, items: w.you.map(([key, name, text]) => ({ key, name, text })), enter() { w.reveal(false); C.clear(); }, leave() { reach.on = grains.on = stop.on = 0; } };
  Object.assign(you.items[0], { at: () => [3.3, 1.5, -1.6] }); Object.assign(you.items[1], { at: () => [-3.6, 1.4, -0.9] }); Object.assign(you.items[2], { at: () => [0.6, 1.4, 3.6] });

  // ───────────────────────── one kill, step by step
  let key = '', clock = 0, A = null, B = null; const near = { x: 0.6, y: 1, z: 0, w: 24, h: 14, el: 0.84, drift: 0.02 }, close = { ...near, x: 3, w: 17, h: 10 }, wide = { x: 0, y: 1, z: -1, w: 46, h: 30, el: 0.95, drift: 0.02 }, mid = { ...near, x: 0, w: 28, h: 16 };
  const F = Object.fromEntries(Object.entries({ s1p: ['#ffe9a8', 40, { wide: 3, spread: 2.4 }], show: ['#d4ff1f', 26, { wide: 1.2 }], il2: ['#5dffa0', 44, { speed: 0.3, r0: 1.4, r1: 7 }], call: ['#ffb52e', 60, { speed: 0.24, wide: 6, spread: 4 }], ifn: ['#46d9ff', 90, { speed: 0.2, r0: 1.6, r1: 19, size: 0.24 }], one: ['#8fa0ff', 22, { wide: 1.2 }], two: ['#ffe14f', 22, { wide: 1.2 }], three: ['#ff8f5c', 22, { wide: 1.2 }], four: ['#5dffa0', 22, { wide: 1.2 }] }).map(([k, [c, n, more]]) => [k, stream(K, S, w.scene, n, c, { speed: 0.36, ...more })]));
  const X = troupe(w, K, S, { cortical: [made('epithelial', '#ffcf5c'), 1.6], medullary: [made('epithelial', '#ff8f6b'), 1.7], young: [hue('tcell', '#a9b6ff'), 1.15], treg: [hue('tcell', '#ffb52e'), 1.3], pericyte: [made('pericyte', '#ffcf5c'), 1.4], dendritic: ['dendritic', 1.5], mate: ['tcell', 1.35], wall: ['endothelial', 1], th1: [hue('tcell', '#46d9ff'), 1.4], macrophage: ['macrophage', 1.2], eosinophil: [made('granulocyte', '#ff6fb0'), 1.4], neutrophil: ['neutrophil', 1.4], bcell: ['bcell', 1.4] }), at = X.at, glide = (o, x, z, k, dt) => { if (o) { o.x = lerp(o.x, x, ease(k, dt)); o.z = lerp(o.z, z, ease(k, dt)); } }, lap = () => clock % 8;
  const job = S.job(w, near, {
    origin: { shot: { ...near, x: 0 }, tags: [['Pieces of the receptor gene', '#ffe14f', () => [0, 2.4, -4.6]], ['Your new receptor', '#8fa0ff', () => (lap() > 5 ? [4.4, 2, 1] : null)]] },
    hold: { shot: mid, tags: [['Cortical epithelial cell', '#ffcf5c', at('cortical')], ['No grip: it dies', '#a9b6ff', () => [-9, 2.4, 4.4]]] },
    danger: { shot: mid, tags: [['Medullary epithelial cell', '#ff8f6b', at('medullary', 3.4, -3.4)], ['Too tight: it dies', '#ff5c5c', () => [9.4, 2.4, -5.4]], ['Regulatory T cell', '#ffb52e', () => (lap() > 4 ? [9.4, 2.4, 5.6] : null)]] },
    leave: { shot: { ...mid, x: 2 }, tags: [['Pericyte', '#ffcf5c', at('pericyte')], ['S1P', '#ffe9a8', () => [4, 2.2, 3]], ['Blood', '#ff5c5c', () => [13.4, 2, -5.6]]] },
    wake: { shot: { ...mid, w: 32, h: 18 }, tags: [['Dendritic cell', '#46ff8f', at('dendritic')], ['IL-2', '#5dffa0', () => [-4.6, 2.4, 3.6]]] },
    travel: { shot: { ...mid, w: 34, h: 19 }, tags: [['Blood', '#ff5c5c', () => [-10, 2, -6]], ['CXCL9 and CXCL10', '#ffb52e', () => [5, 2.4, 5.4]], ['Infected lung', '#d4ff1f', () => [13, 2.4, -7]]] },
    fas: { shot: close, tags: [['Fas ligand on Fas', '#ff9ad5', () => [4.4, 2.8, -3]]] },
    alarm: { shot: { ...wide, w: 40, h: 26 }, tags: [['Interferon gamma', '#46d9ff', () => [0, 2.4, -6.4]], ['More MHC', '#ffffff', () => (clock > 4 ? [12, 2.4, 3] : null)]] },
    family: { shot: { ...mid, z: -2, w: 32, h: 18 }, tags: [['Th1', '#46d9ff', at('th1')], ['Th2', '#ffe14f', at('th11')], ['Th17', '#ff8f5c', at('th12')], ['Tfh', '#5dffa0', at('th13')]] },
    end: { shot: { ...mid, w: 32, h: 18 }, tags: [['Memory T cell', '#9dffcf', () => (clock > 5 ? [7, 3, -2.4] : null)]] },
    scan: { tags: [['Own peptide', PIN.self, () => [-7, 3, -4]], ['MHC molecule', PIN.mhc, () => [-7, 2, 4.4]]] }, match: { tags: [['Viral peptide', PIN.viral, () => [7, 3, -4]]] }, dock: { shot: close, tags: [['Synapse', '#ffffff', () => [2.6, 2.4, -3]]] }, shoot: { shot: close, tags: [['Perforin and granzymes', '#ff5cc8', () => [3, 2.4, -3.2]]] }, next: { shot: wide, tags: [['Tumour cell', '#ff5cc8', () => [0, 2, -4.4]]] }, why: { shot: wide },
  });
  job.items.forEach((it) => (it.on = () => { key = it.key; clock = 0; dead.length = 0; w.hold = { x: 0, z: 0, h: 0 }; w.reveal(key === 'next' || key === 'why'); still(); X.send(true); w.away = key === 'family'; A = B = null; mates.forEach((m) => { m.x = m.x0; m.z = m.z0; }); C.clear(); if (BEGIN[key]) BEGIN[key](); else if (key === 'why') { lay(5); C.list.filter((c) => c.x > 8 || c.x < -12).slice(0, 7).forEach(infect); } else if (key === 'next') { A = C.add({ x: 0, z: 0, r: 3.1, look: 'tumour', pins: { ...ILL } }); A.hits = 0; w.hold = { x: -6, z: 4, h: 0.5 }; } else { A = C.add({ x: 7, z: 0, r: 2.5, look: 'sick', pins: { ...ILL } }); B = C.add({ x: -7, z: 0, r: 2.5, pins: { ...OWN } }); } }));
  job.enter = () => { w.reveal(false); }; job.leave = () => { key = ''; still(); X.send(true); w.away = false; shots.on = seeds.on = 0; dead.length = 0; C.clear(); w.home = [0, 0, 0]; mates.forEach((m) => { m.x = m.x0; m.z = m.z0; m.lit = 0; }); };
  const amt = {}, still = () => { for (const k in F) F[k].on = 0; }, YOUNG = [[-12.4, -2.4], [-12, 3], [-5.6, 3.6]];
  const BEGIN = {
    origin() {}, hold() { X.bring('cortical', 6.8, 0, 0.4); X.bring('cortical', -9, 0, 2, 1); YOUNG.forEach(([x, z], i) => X.bring('young', x, z, i, i)); }, danger() { w.hold = { x: -7, z: 0, h: 0 }; X.bring('medullary', 2, 0, 0.4); X.bring('young', 7, -3); X.bring('young', 7, 3.4, 1, 1); X.bring('treg', 7, 3.4).seen = false; },
    leave() { w.hold = { x: -6, z: 0, h: 0 }; X.bring('pericyte', 10.4, 0, PI / 2); }, wake() { w.hold = { x: -4, z: 0, h: 0 }; X.bring('dendritic', 6.4, 0, 1); }, travel() { w.hold = { x: -10, z: 0, h: 0 }; [-7.5, -2.5, 2.5, 7.5].forEach((z, i) => X.bring('wall', -2.4, z, PI / 2, i)); [[13, -4], [15, 2.4], [11.4, 6]].forEach(([x, z]) => C.add({ x, z, r: 2.4, look: 'sick', pins: { ...ILL } })); },
    fas() { A = C.add({ x: 7, z: 0, r: 2.5, look: 'sick', pins: { ...ILL } }); }, alarm() { lay(5); C.list.forEach((c) => (c.pins = { mhc: 0.35, self: 0.35 })); infect(C.list.slice().sort((a, b) => hypot(a.x, a.z) - hypot(b.x, b.z))[0]); },
    family() { w.hold = { x: 0, z: 12, h: 0 }; ['#46d9ff', '#ffe14f', '#ff8f5c', '#5dffa0'].forEach((c, i) => { const x = -10.8 + i * 7.2, o = X.bring('th1', x, -5.6, 0, i); o.mats[o.mats.length - 1].uniforms.uColor.value.set(c); X.bring(['macrophage', 'eosinophil', 'neutrophil', 'bcell'][i], x, 1.2); }); },
    end() { w.hold = { x: -3, z: 0, h: 0 }; [[13, -4], [14.4, 1.6], [12.4, 6.4]].forEach(([x, z]) => C.add({ x, z, r: 2.4, pins: { ...OWN } })); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 3.4 + Math.sqrt(i) * 1.7; X.bring('mate', -3 + cos(a) * r, sin(a) * r * 0.8, i, i); } },
  };
  const GENE = Array.from({ length: 12 }, (_, i) => i), KEEP = [2, 6, 10], props = { // the pieces that stay, and the ones in between that are cut out
    origin: ['#8f98c8', '#ff9ad5', '#ffe14f', '#5dffa0'].map((color, m) => swarm(K, w.scene, new THREE.CapsuleGeometry(0.42, 0.7, 4, 8).rotateZ(PI / 2), 12, color, (i, t, q) => { const c = lap(), n = KEEP.indexOf(i); if (n + 1 !== m) { q.s = 0; return; } const join = step(2.6, 4.2, c); q.x = lerp(-8.8 + i * 1.6, n < 0 ? -8.8 + i * 1.6 : (n - 1) * 1.6, join); q.z = -3.2 + (n < 0 ? -join * 2.4 : 0); q.y = 1.6; q.s = (amt.origin || 0) * step(0, 0.6, c) * (n < 0 ? 1 - join : 1) * (1 - step(7.4, 8, c)); }, { fill: 0.5 })),
    danger: ALL.map((color, j) => swarm(K, w.scene, 'ball', 3, color, (i, t, q) => { const a = ((i * ALL.length + j) / 18) * TAU + t * 0.1; q.x = 2 + cos(a) * 3.1; q.z = sin(a) * 2.7; q.y = 1.7; q.s = (amt.danger || 0) * 0.8; }, { fill: 0.7 })),
    leave: [swarm(K, w.scene, 'ball', 22, '#ff3a5c', (i, t, q) => { const v = (t * 0.18 + i / 22) % 1; q.x = 14.4 + sin(i * 2.4) * 1.3; q.z = lerp(-13, 13, v); q.y = 1.2 + cos(i * 1.7) * 0.5; q.s = (amt.leave || 0) * 1.7 * sin(v * PI) ** 0.4; }, { fill: 0.35 })],
    travel: [swarm(K, w.scene, 'ball', 30, '#ff3a5c', (i, t, q) => { const v = (t * 0.14 + i / 30) % 1; q.x = -10 + sin(i * 2.4) * 4.6; q.z = lerp(-14, 14, v); q.y = 0.7 + cos(i * 1.7) * 0.4; q.s = (amt.travel || 0) * 1.7 * sin(v * PI) ** 0.4; }, { fill: 0.3 })],
    fas: [swarm(K, w.scene, 'ball', 5, '#ff9ad5', (i, t, q) => { q.x = 4.5; q.z = (i - 2) * 0.62; q.y = 1.8; q.s = (amt.fas || 0) * 0.8 * step(0.4, 1.4, lap()); }, { fill: 0.8 })],
  };
  const DAILY = {
    origin() { reach.on = 0; if (lap() > 4.2 && lap() < 7.6) { K.flash(0.35); F.il2.on = 0; } w.hold.h = sin(clock * 0.8) * 0.3; }, hold(dt) { const c = lap(); w.hold.x = lerp(w.hold.x, c > 0.8 && c < 6.6 ? 2.7 : 0, ease(3, dt)); if (c > 2 && c < 6.6) K.flash(0.25); YOUNG.forEach(([x, z], i) => { const o = X.all['young' + i], d = step(2 + i * 0.7, 4 + i * 0.7, c) * (1 - step(7.4, 8, c)); o.dim = d * 0.7; o.s = o.size * (1 - 0.9 * d); o.x = x + sin(clock * 1.4 + i * 2) * 0.6; }); },
    danger(dt) { const c = lap(), a = X.all.young0, b = X.all.young1, g = X.all.treg0; a.hot = 0; a.lit = 0.5 * step(0.6, 1.4, c); a.s = a.size * (1 - 0.95 * step(2, 3.6, c) * (1 - step(7.4, 8, c))); glide(a, c > 0.4 && c < 7 ? 5.4 : 7, -2.6, 2, dt); glide(b, c > 0.4 ? 5.6 : 7, 2.8, 2, dt); b.seen = c < 4; g.seen = c >= 4; g.x = b.x; g.z = b.z; },
    leave(dt) { F.s1p.on = 1; F.s1p.from = [10, 1.6, 0]; F.s1p.to = [-4, 1.6, 0]; w.hold.x = lerp(w.hold.x, lap() < 6.6 ? 5 : -6, ease(lap() < 6.6 ? 0.8 : 4, dt)); },
    wake() { F.show.on = clock < 3 ? 1 : 0; F.show.from = [4.4, 1.8, 0]; F.show.to = [-1.4, 1.8, 0]; F.il2.on = clock > 2 ? 1 : 0; F.il2.from = [-4, 1.6, 0]; if (clock > 1.4 && clock < 3) K.flash(0.35); const n = clock < 2.6 ? 0 : clock < 3.6 ? 1 : clock < 4.8 ? 3 : clock < 6 ? 7 : 13; for (let i = 0; i < n; i++) if (!X.all['mate' + i]?.seen) { const a = i * 2.4 + 1.8, r = 3.2 + Math.sqrt(i) * 1.6, o = X.bring('mate', -4 + cos(a) * r, sin(a) * r * 0.85, i, i); if (hypot(o.x - 6.4, o.z) < 4.4) o.x -= 6; o.flash = 0.8; } },
    travel(dt) { F.call.on = 1; F.call.from = [13, 1.6, 0]; F.call.to = [-5, 1.6, 0]; const c = clock % 9; w.hold.x = c < 1.6 ? -10 : c < 3.4 ? lerp(w.hold.x, -5, ease(2, dt)) : c < 8.2 ? lerp(w.hold.x, 7.6, ease(1, dt)) : lerp(w.hold.x, -10, ease(5, dt)); w.hold.z = c < 1.6 ? sin(clock) : 0; if (c > 3.4 && c < 4.6) K.kick(dt * 6); },
    fas(dt) { w.hold = { x: 2.7, z: 0, h: 0 }; const c = lap(); if (c > 2.6 && c < 7 && A.look !== 'dying') { A.look = 'dying'; A.pins = {}; A.flash = 1.2; } if (c > 2.6 && c < 7) A.s = lerp(A.s, 0.55, ease(0.8, dt)); else if (A.look === 'dying') Object.assign(A, { look: 'sick', pins: { ...ILL }, s: 1 }); },
    alarm(dt) { F.ifn.on = 1; F.ifn.from = [0, 1.7, 0]; C.list.forEach((c) => { if (c.look !== 'well') return; const v = step(1, 3, clock - hypot(c.x, c.z) * 0.16); c.pins.mhc = c.pins.self = 0.35 + v * 0.75; c.lit = v * 0.12; }); },
    family() { ['one', 'two', 'three', 'four'].forEach((f, i) => { const x = -10.8 + i * 7.2; F[f].on = 1; F[f].from = [x, 1.8, -4]; F[f].to = [x, 1.8, -0.4]; const o = X.all[['macrophage0', 'eosinophil0', 'neutrophil0', 'bcell0'][i]]; o.lit = 0.18 + 0.14 * sin(clock * 3 + i * 1.6); }); },
    end(dt) { for (let i = 0; i < 12; i++) { const o = X.all['mate' + i]; if (i < 2) { glide(o, clock > 4 ? [9.6, 9.8][i] : o.x0, clock > 4 ? [0, 4.6][i] : o.z0, 0.9, dt); o.lit = 0.3 * step(4, 6, clock) * (0.7 + 0.3 * sin(clock * 3)); } else { const d = step(1.4 + i * 0.22, 2.8 + i * 0.22, clock); o.dim = d * 0.7; o.s = o.size * (1 - 0.98 * d); } } },
  };
  function lesson(dt, t) {
    clock += dt; DAILY[key]?.(dt, t); const c2 = (clock * 0.34) % 1; shots.on = 0;
    if (key === 'scan') { w.hold = { x: -2.4 + sin(clock) * 0.5, z: sin(clock * 0.7), h: PI }; A.dim = 0.6; B.lit = 0.15; } if (key === 'match') { A.dim = 0; B.dim = 0.6; w.hold = { x: 2.4, z: 0, h: 0 }; if (clock > 0.8 && clock < 0.9) K.flash(1); A.lit = 0.1 + 0.1 * sin(t * 5); }
    if (key === 'dock' || key === 'shoot') { w.hold = { x: 2.7, z: 0, h: 0 }; B.dim = 0.6; grains.on = key === 'dock' ? 1 : 0; K.flash(0.12); }
    if (key === 'shoot') { shots.on = c2 > 0.08 && c2 < 0.55 ? 1 : 0; shots.from = [3.2, 1.5, 0]; shots.to = [6.4, 1.5, 0]; if (c2 > 0.4 && c2 < 0.9) { if (A.look !== 'dying') { A.look = 'dying'; A.pins = {}; A.flash = 1.2; } A.s = lerp(A.s, 0.6, ease(1.4, dt)); } else if (c2 >= 0.9 && A.look === 'dying') Object.assign(A, { look: 'sick', pins: { ...ILL }, s: 1 }); } else if (A && key !== 'next') A.s = 1;
    if (key === 'next') { mates.slice(0, 3).forEach((m, i) => { const a = i * 1.7 - 0.9, k = ease(1.1, dt); m.x = lerp(m.x, cos(a) * 5.4, k); m.z = lerp(m.z, sin(a) * 5.4, k); }); const n = Math.floor(clock / 1.1); if (n > (A.hits || 0) && A.look === 'tumour' && clock > 1.5) { A.hits = n; A.flash = 1; A.hot = 1; const m = mates[n % 3]; m.flash = 1; K.burst((m.x + A.x) / 2, 1.8, (m.z + A.z) / 2, '#ff5cc8', 10, 5); if (n >= 5) { A.look = 'dying'; A.pins = {}; } } if (A.look === 'dying') A.s = Math.max(0.1, A.s - dt * 0.35); if (clock > 9) { clock = 0; Object.assign(A, { look: 'tumour', s: 1, hits: 0, pins: { ...ILL } }); } }
    if (key === 'why') hunters(dt);
  }
  const hunters = (dt) => chase(K, mates, C, dt, 8, (c) => c.look === 'sick', (m, c) => { if (m.wait > 0.7) { m.flash = 1; K.burst((m.x + c.x) / 2, 1.7, (m.z + c.z) / 2, '#ff5cc8', 8, 5); kill(c); } });

  // ───────────────────────── the game: find the infected cells and stop them before they spread. Then a tumour that presses your brake
  const SET = [{ start: 3, every: 8.5, max: 13 }, { start: 4, every: 6.6, max: 13 }, { start: 5, every: 11, max: 13 }], bag = gifts(w, K, 3); let stage = '', lv = 0, dock = 0, target = null, rest = 0, free = 0, meter, said = 0, killed = 0, grew = 0;
  const say = (text, ok, s = 1.6) => { hint(text, ok); said = s; }, bad = () => C.list.filter((c) => !c.ghost && c.look !== 'well'), drop = () => { bag.list.forEach((g, i) => { if (g.on) return; const s = pick(C.list), a = R(0, TAU), x = s.x + cos(a) * 4.9, z = s.z + sin(a) * 4.9; if (hypot(x, z) < 28 && hypot(x - P.x, z - P.z) > 6 && C.list.every((c) => hypot(c.x - x, c.z - z) > 3.7)) bag.put(i, x, z); else w.after(0.05, drop); }); };
  function round() {
    lv = w.round; const q = SET[lv]; stage = 'go'; dock = rest = free = 0; target = null; killed = 0; grew = q.every; dead.length = 0; lay(4); bag.clear(); tell(w, w.round === 2 ? 'tumour' : 'spread'); verb(w, 'Shoot'); P.x = P.z = 0;
    const far = C.list.filter((c) => hypot(c.x, c.z) > 12); if (w.round < 2) for (let i = 0; i < q.start; i++) infect(pick(far.filter((c) => c.look === 'well'))).load = R(0, 0.5); else { const m = pick(far.filter((c) => hypot(c.x, c.z) < 22)); [m, ...next(m, () => true)].slice(0, q.start).forEach(turn); drop(); }
    meter = bar(K, S, w.round === 2 ? 'Tumour' : 'Infection', w.round === 2 ? [['pdl1', 'PD-L1'], ['viral', 'Tumour peptide'], ['ab', 'Antibody']] : [['self', 'Own peptide'], ['viral', 'Viral peptide']]); hint(w.hints.swim); said = 0; K.renderMe();
  }
  const turn = (c) => Object.assign(c, { look: 'tumour', pins: { ...ILL, pdl1: 1 }, hits: 0, heal: 0, flash: 1, r: 2.6 });
  w.begin = () => { w.hold = null; w.reveal(false, true); round(); };
  w.sub = () => `Round ${Math.min(w.round + 1, 3)} of 3: ${stage === 'go' ? bad().length : 0} ${w.round === 2 ? 'tumour' : 'infected'} cell${stage === 'go' && bad().length === 1 ? '' : 's'} left`;
  w.press = (down) => { if (!down || stage !== 'go' || dock > 0 || rest > 0) return; const c = C.near(1.7); if (!c) return; target = c; dock = 0.55; K.kick(5); Sound.tone(260, 0.3, 'sine', 0.08, 0, 1.3); };
  function strike(c) {
    if (c.look === 'well') { rest = 0.9; c.flash = 0.8; K.kick(-5); S.slip(w); buzz(); return say(w.hints.miss); }
    if (c.look === 'tumour') { if (free <= 0) { rest = 0.5; c.hot = 0; K.kick(-6); S.slip(w); buzz(); return say(w.hints.brake, false, 2.2); } c.hits++; c.heal = 6; c.hot = 1; c.flash = 1; K.burst(c.x, 2, c.z, '#ff5cc8', 14, 7); Sound.tone(PENTA[c.hits] / 2, 0.3, 'triangle', 0.13); if (c.hits < 3) return say(w.hints.one, true); }
    killed++; kill(c); K.burst(c.x, 2, c.z, '#ff5cc8', 20, 9); K.ring(c.x, c.z, '#8fa0ff', 7); Sound.tone(PENTA[killed % PENTA.length] / 2, 0.4, 'triangle', 0.14); say(w.hints.hit, true); K.renderMe();
    if (!bad().length) { stage = 'won'; say(w.hints.done, true, 9); C.list.forEach((q) => (q.flash = 0.6)); K.ring(P.x, P.z, '#5dffa0', 26, 0.6); bag.clear(); scored(w, round, 2.6); }
  }
  function play(dt, t) {
    const q = SET[lv], sick_ = bad(); meter.set(sick_.length / q.max); meter.text(lv === 2 && free > 0 ? `Brake blocked: ${Math.ceil(free)} s` : `${sick_.length} cell${sick_.length === 1 ? '' : 's'}`); said -= dt; rest -= dt; shots.on = 0; if (stage !== 'go') return;
    if (free > 0 && (free -= dt) <= 0) say(w.hints.slow, false, 2.4);
    if (lv < 2) for (const c of sick_) { c.load += dt / q.every; c.hide = lv === 1 && c.load < 0.6; c.lit = c.hide ? 0 : 0.05 + 0.3 * clamp(c.load, 0, 1) * (0.6 + 0.4 * sin(t * (3 + c.load * 5))); if (c.load >= 1) { c.load = 0; const n = pick(next(c, (z) => z.look === 'well')); if (n) { spread(c, n); infect(n); K.renderMe(); } } }
    else { for (const c of sick_) if (c.hits && (c.heal -= dt) <= 0) { c.hits--; c.heal = 6; c.flash = 0.7; if (said < 0) say(w.hints.heal, false, 1.6); } if ((grew -= dt) < 0) { grew = q.every; const c = pick(sick_), n = c && pick(next(c, (z) => z.look === 'well')); if (n) { turn(n); K.renderMe(); } } if (bag.take()) { free = 12; K.flash(1); say(w.hints.free, true, 2); w.after(4, drop); } if (free > 0) K.flash(0.3 + 0.1 * sin(t * 6)); w.want = free <= 0 ? bag.nearest() : null; }
    if (sick_.length >= q.max) { stage = 'lost'; S.slip(w, 2); buzz(); say(w.hints.over, false, 9); C.list.forEach((c) => (c.hot = 1)); w.after(2.6, round); return; }
    if (dock > 0 && target) { dock -= dt; const c = target, d = hypot(c.x - P.x, c.z - P.z), k = (c.r + P.radius * 0.7) / d; P.vx = P.vz = 0; P.x = lerp(P.x, c.x + (P.x - c.x) * k, ease(8, dt)); P.z = lerp(P.z, c.z + (P.z - c.z) * k, ease(8, dt)); shots.on = 1; shots.from = [P.x, 1.5, P.z]; shots.to = [c.x, 1.5, c.z]; shots.amp = 1; if (dock <= 0) { strike(c); target = null; } return; }
    const c = C.near(1.7); if (said < 0) hint(!c ? w.hints.swim : c.look === 'well' ? w.hints.self : c.look === 'sick' ? w.hints.virus : free > 0 ? w.hints.go : w.hints.brake, !!c && (c.look === 'sick' || (c.look === 'tumour' && free > 0)));
  }
  const spread = (c, n) => { seeds.from = [c.x, 1.7, c.z]; seeds.to = [n.x, 1.7, n.z]; seeds.on = 1; w.after(0.9, () => (seeds.on = 0)); Sound.tone(190, 0.2, 'sine', 0.05); };

  // ───────────────────────── health and disease
  let mode = '', age = 0, open = false, tick = 0; const drops = motes(w.scene, 60, '#7fe0ff', (i, t, q) => { const c = C.list[i % Math.max(1, C.list.length)], v = (t * 0.35 + i * 0.7549) % 1, a = i * 2.4; if (!c || c.look !== 'beta' || mode !== 't1d') { q.s = 0; return; } q.x = c.x + cos(a) * (1 + v * 4); q.z = c.z + sin(a) * (1 + v * 4); q.y = 1.7; q.s = sin(v * PI); }, 0.17);
  const cases = { name: w.parts[5], flow: true, shot: wide, items: w.cases.map(([key, name, text, verb, after]) => ({ key, name, text, verb, after, on() { mode = key; age = 0; tick = 1; open = false; setup(); } })), enter() { w.reveal(true, true); }, leave() { mode = ''; still(); dead.length = 0; C.clear(); mates.forEach((m) => { m.dim = m.lit = 0; m.slow = 1; m.x = m.x0; m.z = m.z0; }); } };
  const press = (k, fn) => (cases.items.find((q) => q.key === k).press = () => { open = true; age = 0; fn(); }); press('aps1', () => { mates.forEach((m) => { m.awake = false; m.t = null; }); K.ring(0, 0, '#ffffff', 26, 0.8); }); press('exhaustion', () => { mates.forEach((m, i) => { m.awake = i < 2; if (m.awake) m.flash = 1.2; }); C.list.forEach((c) => { if (c.pins.pdl1) c.pins = { ...ILL, ab: 1 }; }); K.ring(0, 0, '#ffffff', 26, 0.8); });
  const names = { aps1: [['T cells that slipped through', '#8fa0ff', () => [mates[0].x, 3, mates[0].z - 2.6]], ['Interferon gamma', '#46d9ff', () => (open ? null : [mates[1].x, 2.6, mates[1].z + 3])]] }; cases.items.forEach((it) => (it.tags = names[it.key]));
  function setup() {
    still(); dead.length = 0; mates.forEach((m) => { m.x = m.x0; m.z = m.z0; m.t = null; m.awake = true; m.wait = 0; }); lay(5); const tum = (n, pins) => C.list.slice().sort((a, b) => hypot(a.x - 6, a.z) - hypot(b.x - 6, b.z)).slice(0, n).forEach((c) => Object.assign(c, { look: 'tumour', pins, r: 2.7 }));
    if (mode === 'healthy') C.list.filter((_, i) => i % 5 === 2).forEach(infect); if (mode === 'exhaustion') { tum(12, { ...ILL, pdl1: 1 }); mates.forEach((m) => (m.awake = false)); } if (mode === 'hide') tum(12, {}); if (mode === 't1d' || mode === 'aps1') C.list.slice(0, 13).forEach((c) => Object.assign(c, { look: 'beta', pins: { ...OWN } }));
  }
  function sick(dt, t) {
    age += dt; tick -= dt; mates.forEach((m) => (m.dim = lerp(m.dim, m.awake ? 0 : 0.6, ease(2, dt))));
    if (mode === 'healthy') { hunters(dt); if (tick < 0) { tick = 2; const c = pick(C.list.filter((q) => q.look === 'well' && !q.ghost)); if (c) infect(c); } }
    const go = (look, v, hit) => chase(K, mates, C, dt, v, (c) => c.look === look, hit); mates.forEach((m) => (m.slow = m.awake ? 1 : 0.25));
    if (mode === 'exhaustion') go('tumour', 7, (m, c) => { if (m.awake && m.wait > 0.9) { m.wait = 0; c.hits = (c.hits || 0) + 1; c.hot = c.flash = 1; m.flash = 0.8; if (c.hits > 2) { kill(c, false); m.t = null; } } });
    if (mode === 't1d') go('beta', 5, (m, c) => { if (m.wait > 1.4) { m.flash = 1; K.burst(c.x, 1.8, c.z, '#ff3a5c', 14, 7); kill(c, false); m.t = null; } });
    if (mode === 'aps1') { F.ifn.on = open ? 0 : 1; F.ifn.from = [mates[1].x, 1.7, mates[1].z]; if (!open) go('beta', 5, (m, c) => { if (m.wait > 1.8) { m.flash = 1; K.burst(c.x, 1.8, c.z, '#ff3a5c', 14, 7); kill(c, false); m.t = null; } }); else if (tick < 0) { tick = 1.2; const n = C.list.filter((c) => c.look === 'beta').length; if (n < 13) { const c = pick(C.list.filter((q) => q.look === 'well' && !q.ghost)); if (c) Object.assign(c, { look: 'beta', flash: 1 }); } } }
    if (mode === 'hide') go('tumour', 7, (m, c) => { if (m.wait > 0.8) m.t = pick(C.list.filter((q) => q.look === 'tumour' && q !== c)) || null; });
  }

  w.quiet = () => { shots.on = seeds.on = 0; still(); };
  w.update = (dt, t) => {
    const item = w.act === you ? w.you[w.item][0] : ''; if (w.act === job && !w.done) lesson(dt, t); reach.on = item === 'tcr' || (key === 'origin' && w.act === job && lap() > 4.4 && lap() < 7.6) ? 1 : 0; for (const k in props) { amt[k] = lerp(amt[k] || 0, +(k === key && w.act === job), ease(4, dt)); const see = amt[k] > 0.01; props[k].forEach((f) => { f.m.visible = see; if (see) f(t); }); } X.run(dt, t); for (const k in F) F[k].run(dt, t); stop.on = item === 'brake' ? 1 : 0; grains.on = item === 'granules' || (key === 'dock' && w.act === job) ? 1 : 0; grains.from = [P.x + (key === 'dock' ? 0.8 : 0), 1.7, P.z]; if (item) K.flash(0.12);
    if (w.act.play) play(dt, t); else { if (mode) sick(dt, t); bag.clear(); } fade(dt); C.reach = w.act.play ? 5 : 99; C.update(dt, t); [seeds, shots, reach, grains, stop].forEach((s) => s.run(dt, t)); drops.m.visible = mode === 't1d'; if (drops.m.visible) drops(t); bag.update(dt, t);
  };
  w.peek = () => ({ stage, free, bad: bad().map((c) => ({ x: c.x, z: c.z, r: c.r, look: c.look, load: c.load, hits: c.hits })), gifts: bag.list.filter((g) => g.on).map((g) => ({ x: g.x, z: g.z })) }); // for automated checks
  w.acts = [first, cells, you, job, { name: w.parts[4], play: true, flow: true, leave() { stage = ''; w.want = null; target = null; dock = 0; dead.length = 0; bag.clear(); C.clear(); shots.on = seeds.on = 0; } }, cases];
}
