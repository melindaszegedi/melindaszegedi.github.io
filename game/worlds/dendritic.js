// The lymph node: the organ, its cells, you with your long arms, one message step by step, the game "find the match", then what happens when the message is wrong or missing.
import * as THREE from 'three';
import { lymphnode, grow } from '../shapes.js?v=4';
import { crowd, hex, step, stream, flock } from './arena.js?v=2';
import { swarm } from './bits.js?v=2';
import { bodyCast, tricks, troupe } from './cast.js?v=2';

export default function (w, K, S) {
  const { P, Sound, PENTA, R, TAU, clamp, lerp, ease, stain, place } = K, { panel, tell, hint, verb, buzz, scored, motes, pick } = S, { hypot, sin, cos, PI } = Math, VIRUS = '#ffe14f';

  // ───────────────────────── the organ: vessels bring dendritic cells in, awake T cells leave below
  const first = { name: w.parts[0], text: w.organ, shot: { x: 0, y: -0.3, z: 0, w: 10, h: 10.5, el: 0.12, az: 0.15, turn: true }, build() {
    const s = (first.scene = S.stage(w, { floor: false })), m = lymphnode(), g = new THREE.Group(), add = (geo, c, o) => g.add(new THREE.Mesh(geo, stain(c, o))); s.add(g);
    add(m.shell, w.color, { fill: 0.03, rim: 1.1, pow: 1.9 }); m.into.forEach((q) => add(q, '#bfe9ff', { fill: 0.06, rim: 0.9 })); add(m.out, '#bfe9ff', { fill: 0.08, rim: 0.9 }); add(m.blood[0], '#ff3a5c', { fill: 0.2, rim: 0.7 }); add(m.blood[1], '#4a7dff', { fill: 0.2, rim: 0.7 });
    const zone = stain('#ffb52e', { fill: 0.16, rim: 0.7, pow: 1.4 }); m.spots.forEach(([x, y, z, r]) => { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 3), zone); b.position.set(x, y, z); g.add(b); });
    const roads = m.into.map((q) => q.parameters.path), out = m.out.parameters.path, p = new THREE.Vector3(), come = motes(g, 26, w.color, (i, t, q) => { const v = (t * 0.12 + i * 0.7549) % 1, a = Math.min(1, v / 0.6); roads[i % 4].getPoint(a, p); const k = step(0.6, 1, v); q.x = lerp(p.x, sin(i * 2.4) * 1.1, k); q.y = lerp(p.y, cos(i * 1.7) * 0.6, k); q.z = lerp(p.z, 0.2, k); q.s = Math.min(1, v * 8) * (1 - step(0.92, 1, v)); }, 0.12), leave = motes(g, 40, '#8fa0ff', (i, t, q) => { const v = (t * 0.16 + i * 0.618) % 1; if (v < 0.4) { q.x = sin(i * 2.4) * 1.6 * (1 - v * 2.4); q.y = lerp(cos(i * 1.7) * 0.8, -1.2, v / 0.4); q.z = 0.1; } else { out.getPoint((v - 0.4) / 0.6, p); q.x = p.x; q.y = p.y; q.z = p.z; } q.s = Math.min(1, v * 8) * (1 - step(0.92, 1, v)); }, 0.09);
    first.update = (dt, t) => { zone.uniforms.uFlash.value = 0.06 + 0.06 * sin(t * 2); come(t); leave(t); };
  } };

  // ───────────────────────── its cells
  const { made, hue, ring, draw: drawn, both, glow } = tricks(w, K, S), body = bodyCast(w, K, S);
  const cells = S.lineup(w, {
    ...body, dendritic: ['dendritic', 1.45, 0, S.eat], macrophage: [hue('macrophage', '#ffb52e', 2), 1.35, 0, both(S.eat, glow('#ffe14f', 12, (i, t, q) => { const a = (i / 12) * TAU; q.x += cos(a) * 2.5; q.z += sin(a) * 2 - 0.6; q.y = 1.5; q.s = 1 + 0.3 * sin(t * 3 + i); }, 0.2))],
    marginal: [made('reticular', '#ff9f5c'), 1.4, 0.8, ring('#ffd75e', 24, 3.6)], tzone: [hue('macrophage', '#c58bff', 2), 1.3, 0.7, drawn('#8fa0ff', 10, 3.4, 1.2, 0.3)],
  });

  // ───────────────────────── the tissue: a scaffold, and T cells that crawl along it
  const net = (() => { const at = hex(9, 34), pos = []; for (const a of at) for (const b of at) if (a !== b && a[0] <= b[0] && hypot(a[0] - b[0], a[1] - b[1]) < 9.4 && Math.random() < 0.72) { let [x, z] = a; for (let i = 1; i <= 6; i++) { const X = lerp(a[0], b[0], i / 6) + (i < 6 ? R(-0.5, 0.5) : 0), Z = lerp(a[1], b[1], i / 6) + (i < 6 ? R(-0.5, 0.5) : 0); pos.push(x, 0.3, z, X, 0.3, Z); x = X; z = Z; } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#2f9f6a', transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false })); w.scene.add(l); return l; })();
  const T = hex(9.6, 29).filter(([x, z]) => hypot(x, z) > 6).slice(0, 24).map(([x, z], i) => { const o = w.cell('tcell', x, z, R(0, TAU), 1.45); Object.assign(o, { x0: x, z0: z, r: 1.9, id: i, lock: [], tested: false, on: true }); return o; });
  const kids = Array.from({ length: 28 }, () => { const o = S.cell(w.scene, K.cloneCell('tcell'), 0, 0, 0, 1.3); o.seen = false; o.show = 0; return o; }), show = (n) => T.forEach((o, i) => { o.on = i < n; });
  const C = crowd(w, K, 30, ['mhc', 'viral', 'self']), HEAD = { x: 0, y: 1, z: 0, w: 20, h: 12, el: 0.86, drift: 0.02 }, wide = { x: 0, y: 1, z: -1, w: 44, h: 28, el: 0.95, drift: 0.02 };
  const bits = stream(K, S, w.scene, 24, '#ffd0ff', { speed: 0.3, r0: 7, r1: 1, from: [0, 1.5, 0] }), germ = stream(K, S, w.scene, 26, VIRUS, { speed: 0.35, wide: 1.4 }), road = stream(K, S, w.scene, 70, '#ff9ad5', { speed: 0.2, wide: 4, spread: 5, end: 4 }), talk = stream(K, S, w.scene, 34, VIRUS, { speed: 0.6, wide: 1.4, end: 0.5 });
  const held_ = motes(w.scene, 18, '#ffffff', (i, t, q) => { const a = (i / 18) * TAU + t * 0.15, r = 2.5 + (i % 2) * 0.5; q.x = P.x + cos(a) * r; q.z = P.z + sin(a) * r; q.y = 1.9; q.s = carry; }, 0.17), piece = motes(w.scene, 18, VIRUS, (i, t, q) => { const a = (i / 18) * TAU + t * 0.15, r = 2.5 + (i % 2) * 0.5; q.x = P.x + cos(a) * (r + 0.25); q.z = P.z + sin(a) * (r + 0.25); q.y = 2.15; q.s = carry * loaded; }, 0.15); let carry = 0, carryTo = 0, loaded = 0, loadedTo = 0;

  // one T cell becomes many, and they leave
  let clones = null; const clone = (o, n) => { clones = { o, n, t: 0, x: o.x, z: o.z }; kids.forEach((k, i) => { k.x = o.x; k.z = o.z; k.seen = false; k.show = 0; k.go = R(0, TAU); }); };
  function divide(dt) { if (!clones) return; clones.t += dt; const { t, n, x, z } = clones, have = Math.min(n, Math.round(2 ** (t * 2.1)) - 1); kids.forEach((k, i) => { k.seen = i < have && t < 5; if (!k.seen) return; const a = i * 2.39996, r = 2 + Math.sqrt(i + 1) * 1.9 + Math.max(0, t - 2.6) * 14; k.x = lerp(k.x, x + cos(a) * r, ease(4, dt)); k.z = lerp(k.z, z + sin(a) * r, ease(4, dt)); k.lit = 0.18; }); if (t > 6) clones = null; }

  // ───────────────────────── you, up close
  const you = { name: w.parts[2], shot: { x: 0, y: 1, z: 0, w: 15, h: 10.5, el: 0.82 }, items: w.you.map(([key, name, text]) => ({ key, name, text })), enter() { w.reveal(false); C.clear(); show(0); }, leave() { carryTo = 0; germ.on = 0; } };
  Object.assign(you.items[0], { at: () => [4.9, 1.6, -1.8] }); Object.assign(you.items[1], { at: () => [-4.8, 1.8, -1.6] }); Object.assign(you.items[2], { at: () => [0.4, 1.8, 4.8] });

  // ───────────────────────── one message, step by step
  let key = '', clock = 0, mode = '', age = 0, given = false; const mate = T[0], tcells = (list) => { show(list.length); list.forEach(([x, z], i) => { T[i].x = x; T[i].z = z; }); };
  const near = { ...HEAD, w: 25, h: 14 }, F = Object.fromEntries(Object.entries({ flt: ['#ff9ad5', 24, {}], hand: [VIRUS, 24, { wide: 1.2 }], tell: ['#ff5c7f', 24, { wide: 2 }], two: ['#ffb52e', 26, { wide: 1.2 }], key: ['#5dffa0', 30, { wide: 1.4 }], one: ['#8fa0ff', 26, { wide: 1.4 }], third: ['#ffb52e', 26, { wide: 1.4 }], acid: ['#ff8f3d', 34, { wide: 1.8 }], inf: ['#ff9a5c', 60, { speed: 0.26, r0: 1.8, r1: 15 }], pull: ['#ff9ad5', 30, { wide: 2 }], il17: ['#ff5c7f', 50, { speed: 0.3, wide: 6, spread: 5 }] }).map(([k, [c, n, more]]) => [k, stream(K, S, w.scene, n, c, { speed: 0.36, ...more })]));
  const X = troupe(w, K, S, { stem: ['hsc', 1.6], young: ['dendritic', 1], resident: [hue('dendritic', '#5ce8ff', 2), 1.35], killer: ['tcell', 1.45], helper: [hue('tcell', '#46d9ff'), 1.45], th17: [hue('tcell', '#ff8f5c'), 1.45], th2: [hue('tcell', '#ffe14f'), 1.45], treg: [hue('tcell', '#ffb52e'), 1.5], bcell: ['bcell', 1.5], nk: ['nk', 1.5], pdc: [made('plasma', '#ff8f3d'), 1.6], gut: [made('epithelial', '#ff9fb4'), 1.5] }), at = X.at, glide = (o, x, z, k, dt) => { if (o) { o.x = lerp(o.x, x, ease(k, dt)); o.z = lerp(o.z, z, ease(k, dt)); } };
  const job = S.job(w, HEAD, {
    origin: { shot: near, tags: [['Blood stem cell', '#ff9ad5', at('stem')], ['FLT3L', '#ff9ad5', () => [-2.6, 2.4, 3]], ['Young dendritic cells', w.color, at('young', 3, -2.6)]] },
    share: { shot: { ...near, x: 2.6 }, tags: [['It lives in the lymph node', '#5ce8ff', at('resident', 3.4, -3)], ['Piece', VIRUS, () => [3.8, 2.4, 2.4]], ['Danger signal', '#ff5c7f', () => [3.8, 2.4, -2.6]]] },
    cross: { shot: near, tags: [['Killer T cell: class I', '#8fa0ff', at('killer')], ['Helper T cell: class II', '#46d9ff', at('helper')], ['A dead cell you ate', VIRUS, () => [0, 2.4, 4.4]]] },
    licence: { shot: near, tags: [['Helper T cell', '#46d9ff', at('helper')], ['Killer T cell', '#8fa0ff', at('killer')], ['CD40L', '#5dffa0', () => [-3.6, 2.4, 2.2]]] },
    steer: { shot: { ...HEAD, w: 27, h: 16 }, tags: [['IL-12: Th1', '#8fa0ff', at('killer')], ['IL-23: Th17', '#ff8f5c', () => [4.6, 2.2, 5.6]], ['Th2', '#ffe14f', at('th2')]] },
    address: { shot: { ...HEAD, w: 34, h: 18, x: 3 }, tags: [['Retinoic acid', '#ff8f3d', () => [2.4, 2.4, 3]], ['T cell', '#8fa0ff', at('killer')], ['Gut', '#ff9fb4', at('gut', 3.4, -4)]] },
    antibody: { shot: { ...HEAD, w: 32, h: 17, x: 4 }, tags: [['Helper T cell', '#46d9ff', at('helper')], ['B cell', '#ffd75e', at('bcell')], ['Antibodies', '#ffffff', () => [13, 2, 5]]] },
    warn: { shot: { ...HEAD, w: 30, h: 17 }, tags: [['Natural killer cell', '#5dffd0', at('nk')], ['IL-12 and IL-15', '#5dffa0', () => [4, 2.4, 2.8]], ['Plasmacytoid cell', '#ff8f3d', at('pdc')], ['Interferon', '#ff9a5c', () => [-9, 2, 5.6]]] },
    peace: { shot: near, tags: [['Piece of a healthy cell', '#ffffff', () => [-4.4, 2.4, 3.4]], ['T cell', '#8fa0ff', at('killer')], ['Regulatory T cell', '#ffb52e', at('treg')]] },
    stop: { shot: { ...near, x: 2 }, tags: [['Regulatory T cell', '#ffb52e', at('treg')], ['CD80 and CD86', '#ff9ad5', () => [3.6, 2.4, 2.6]], ['Your brake: PD-L1', '#ff5c5c', () => [-3.6, 2.4, 3.4]]] },
    sample: { shot: { ...HEAD, w: 28, h: 16 }, tags: [['Infected cell', '#d4ff1f', () => [8.5, 2, -7]]] }, alarm: { tags: [['MHC molecule', '#ffffff', () => [3.9, 2.4, -3]], ['Piece of the virus', VIRUS, () => [-4.2, 2.4, 3.6]]] }, travel: { shot: { ...HEAD, w: 32, h: 17 }, tags: [['CCL19 and CCL21', '#ff9ad5', () => [9, 2, -4.4]]] },
    show: { shot: { ...HEAD, w: 30, h: 17 }, tags: [['T cells', '#8fa0ff', () => [T[1].x, 2, T[1].z - 3]]] }, signals: { shot: { ...HEAD, x: 2.6 }, tags: [['T cell', '#8fa0ff', () => [5.6, 2, 3.6]], ['Signal', '#ffffff', () => [2.9, 2.8, -3.4]]] }, why: { shot: wide, tags: [['One T cell', '#8fa0ff', () => [7, 2, -3.4]]] },
  });
  job.items.forEach((it) => (it.on = () => { key = it.key; clock = 0; clones = null; kids.forEach((k) => (k.seen = false)); C.clear(); w.hold = { x: 0, z: 0, h: 0 }; show(0); still(); X.send(true); net.visible = !['sample', 'alarm', 'origin', 'address'].includes(key); BEGIN[key]?.();
    if (key === 'sample') [[8.5, -3.4, 1], [-9, 3.6, 0], [-7, -6, 0], [4, 7.6, 0], [12, 4, 1]].forEach(([x, z, ill]) => C.add({ x, z, r: 2.4, look: ill ? 'sick' : 'well', pins: { mhc: 0.8, [ill ? 'viral' : 'self']: 0.8 } })); if (key === 'show') tcells([[7, -3], [-8, 2], [3, 7], [-5, -6.4], [12, 4]]); if (key === 'signals' || key === 'why') tcells([[key === 'why' ? 7 : 5.6, 0]]); T.forEach((o) => { o.lit = o.dim = 0; if (o.on) { o.seen = true; } }); }));
  job.enter = () => { w.reveal(false); }; job.leave = () => { key = ''; still(); X.send(true); carryTo = loadedTo = 0; [bits, germ, road, talk].forEach((s) => (s.on = 0)); C.clear(); show(0); clones = null; kids.forEach((k) => (k.seen = false)); T.forEach((o) => { o.lit = o.dim = 0; }); net.visible = true; };
  const amt = {}, turn = () => clock % 8, still = () => { for (const k in F) F[k].on = 0; }; // in the newer steps something happens every eight seconds
  const BEGIN = {
    origin() { X.bring('stem', -8.6, 0); for (let i = 0; i < 4; i++) X.bring('young', -8.6, 0, i, i); w.hold = { x: 7.4, z: 0, h: 0 }; }, share() { X.bring('resident', 7.6, 0, 1.4); }, cross() { X.bring('killer', 7.4, -1.6); X.bring('helper', -7.4, -1.6); }, licence() { X.bring('helper', -7.4, 0); X.bring('killer', 7.4, 0); },
    steer() { X.bring('killer', -8, -2.6); X.bring('th17', 0, 5.4); X.bring('th2', 8, -2.6); }, address() { w.hold = { x: -6, z: 0, h: 0 }; X.bring('killer', 1.6, 0); for (let i = 0; i < 4; i++) X.bring('gut', 16.4, -5.7 + i * 3.8, PI / 2, i); }, antibody() { w.hold = { x: -5, z: 0, h: 0 }; X.bring('helper', 2.6, 0); X.bring('bcell', 9.4, 0); },
    warn() { X.bring('nk', 8, -1); X.bring('pdc', -9, 0); }, peace() { X.bring('killer', 6.4, 0); }, stop() { X.bring('treg', 7, 0); },
  };
  const props = {
    origin: [swarm(K, w.scene, new THREE.CapsuleGeometry(0.5, 1.3, 4, 8).rotateZ(PI / 2), 9, '#ffe3c4', (i, t, q) => { q.x = -13 + i * 0.2 + (i % 3) * 1.6; q.z = -6 + i * 1.5; q.y = 0.4; q.a = i; q.s = (amt.origin || 0) * 1.1; }, { fill: 0.25 })], // bone
    cross: [swarm(K, w.scene, 'toxin', 5, VIRUS, (i, t, q) => { const c = turn(), k = step(0.4 + i * 0.2, 2.4 + i * 0.2, c), a = i * 1.26; q.x = sin(a) * 0.8 * (1 - k * 0.4); q.z = lerp(7, 0.4, k) + cos(a) * 0.8; q.y = 2.4; q.a = t + i; q.s = (amt.cross || 0) * 0.7 * (1 - step(2.6, 3.4, c)) * step(0, 0.3, c); })],
    antibody: [flock(K, w.scene, 16, '#ffffff', (i, t, q) => { const v = (t * 0.2 + i / 16) % 1, a = i * 2.4; q.x = 9.4 + cos(a) * (1.8 + v * 5); q.z = sin(a) * (1.8 + v * 5); q.y = 1.6; q.a = a + t; q.s = (amt.antibody || 0) * sin(v * PI) * step(4, 5, clock); }, 1)],
    stop: [swarm(K, w.scene, 'ball', 5, '#ff5c5c', (i, t, q) => { const a = 2.2 + i * 0.45; q.x = P.x + cos(a) * 2.7; q.z = P.z + sin(a) * 2.7; q.y = 2.2; q.s = (amt.stop || 0) * 0.9; }, { fill: 0.7 })],
    psoriasis: [flock(K, w.scene, 20, '#ffffff', (i, t, q) => { const v = clamp(age * 0.5 - (i % 5) * 0.12, 0, 1), a = i * 2.4; q.x = lerp(cos(a) * 18, cos(a) * 3.8, v); q.z = lerp(sin(a) * 12, -6 + sin(a) * 2.8, v); q.y = 2; q.a = a + t * 0.4; q.s = given ? (amt.psoriasis || 0) : 0; }, 1.1)],
    gata2: [swarm(K, w.scene, 'toxin', 26, VIRUS, (i, t, q) => { const a = i * 2.4 + t * 0.06, r = 3 + Math.sqrt(i) * 3; q.x = cos(a) * r; q.z = sin(a) * r * 0.7; q.y = 2; q.a = t + i; q.s = (amt.gata2 || 0) * step(i * 0.35, i * 0.35 + 0.8, age); })],
  };
  const DAILY = {
    origin(dt) { F.flt.on = 1; F.flt.from = [-14, 1.6, 4]; F.flt.to = [-9.2, 1.6, 0.6]; for (let i = 0; i < 4; i++) { const o = X.all['young' + i], v = (clock * 0.12 + i * 0.25) % 1; o.x = lerp(-7, 13, v); o.z = sin(v * PI) * (i % 2 ? 4.4 : -4.4); o.s = o.size * step(0, 0.3, v) * (1 - step(0.86, 1, v)) + 0.01; } },
    share() { const c = turn(); F.hand.on = c < 5 ? 1 : 0; F.tell.on = c > 0.8 && c < 5.4 ? 1 : 0; F.hand.from = [1.8, 1.9, 0.6]; F.tell.from = [1.8, 1.9, -0.6]; F.hand.to = [6, 1.8, 0.6]; F.tell.to = [6, 1.8, -0.6]; X.all.resident0.lit = 0.4 * step(3, 5, c) * (1 - step(7.2, 8, c)); },
    cross() { const c = turn(); F.one.on = c > 3 ? 1 : 0; F.two.on = c > 3 ? 1 : 0; F.one.from = [1.8, 1.8, -0.4]; F.one.to = [6, 1.8, -1.4]; F.two.from = [-1.8, 1.8, -0.4]; F.two.to = [-6, 1.8, -1.4]; X.all.killer0.lit = X.all.helper0.lit = 0.35 * step(4.6, 5.6, c) * (1 - step(7.4, 8, c)); loadedTo = c > 2.6 ? 1 : 0; },
    licence() { const c = turn(); F.key.on = c < 3.4 ? 1 : 0; F.key.from = [-5.6, 1.8, 0]; F.key.to = [-1.6, 1.8, 0]; F.one.on = c > 3.6 ? 1 : 0; F.one.from = [1.8, 1.8, 0]; F.one.to = [6, 1.8, 0]; if (c > 2 && c < 7.4) K.flash(0.3); X.all.killer0.lit = 0.4 * step(4.8, 6, c) * (1 - step(7.4, 8, c)); },
    steer() { const n = Math.floor(clock / 2.4) % 3, l = [['one', 'killer0', -6.4, -2.2], ['tell', 'th17', 0, 3.8], ['third', 'th20', 6.4, -2.2]]; l.forEach(([f, k, x, z], i) => { F[f].on = i === n ? 1 : 0; F[f].from = [x * 0.25, 1.8, z * 0.4]; F[f].to = [x, 1.8, z]; const o = X.all[k] || X.all[k + 0]; if (o) o.lit = lerp(o.lit, i === n ? 0.4 : 0, 0.06); }); },
    address(dt) { const c = turn(), o = X.all.killer0; F.acid.on = c < 3.2 ? 1 : 0; F.acid.from = [-4.2, 1.8, 0]; F.acid.to = [0.4, 1.8, 0]; o.lit = 0.35 * step(2, 3, c); if (c < 0.2) { o.x = 1.6; o.show = 0; } glide(o, c > 3.4 ? 12.6 : 1.6, 0, 1.5, dt); },
    antibody() { F.key.on = clock < 3.4 ? 1 : 0; F.key.from = [-3.2, 1.8, 0]; F.key.to = [1.2, 1.8, 0]; F.one.on = clock > 2.4 ? 1 : 0; F.one.from = [4.2, 1.8, 0]; F.one.to = [7.8, 1.8, 0]; X.all.helper0.lit = 0.3 * step(1.6, 2.6, clock); X.all.bcell0.lit = 0.3 * step(3.6, 4.6, clock); },
    warn() { F.key.on = 1; F.key.from = [1.8, 1.8, 0]; F.key.to = [6.4, 1.8, -0.8]; F.inf.on = 1; F.inf.from = [-9, 1.6, 0]; X.all.nk0.lit = 0.25 + 0.15 * sin(clock * 4); },
    peace(dt) { const o = X.all.killer0; if (clock > 3.4 && o.seen) { o.seen = false; X.bring('treg', o.x, o.z).show = 0; K.ring(o.x, o.z, '#ffb52e', 5, 0.8); } o.dim = 0.5 * step(1.4, 3, clock); },
    stop() { const c = turn(); F.pull.on = c > 0.6 && c < 5 ? 1 : 0; F.pull.from = [2.2, 1.9, 0]; F.pull.to = [5.6, 1.8, 0]; carryTo = c > 2 && c < 7 ? 0.25 : 1; X.all.treg0.lit = 0.25 * step(1, 3, c) * (1 - step(6, 8, c)); },
  };
  const BARE = ['origin', 'address', 'antibody', 'warn'];
  function message(dt, t) {
    clock += dt; bits.on = key === 'sample' ? 1 : 0; germ.on = key === 'sample' || (key === 'alarm' && clock < 3) ? 1 : 0; germ.from = key === 'sample' ? [8.5, 1.6, -3.4] : [6.5, 1.6, 0]; germ.to = [0.6, 1.6, 0]; road.on = key === 'travel' ? 1 : 0; road.from = [22, 1.4, 0]; road.to = [-22, 1.4, 0]; carryTo = key === 'sample' || BARE.includes(key) ? 0 : 1; loadedTo = key === 'sample' || key === 'peace' || key === 'stop' || BARE.includes(key) ? 0 : 1; DAILY[key]?.(dt, t); if (key === 'alarm') K.flash(0.35 + 0.3 * sin(t * 6) * +(clock < 4));
    if (key === 'travel') { w.hold = { x: sin(t * 0.8) * 1.2, z: cos(t * 0.6) * 0.6, h: 0 }; net.position.x = (net.position.x - dt * 5) % 9; } else net.position.x = lerp(net.position.x, 0, ease(3, dt));
    if (key === 'show') T.slice(0, 5).forEach((o, i) => { const a = clock * 0.5 + i * 1.26, near = 0.5 - 0.5 * cos(clock * 1.1 + i * 1.9), r = lerp(9.5, 4.6, near); o.x = cos(a) * r; o.z = sin(a) * r * 0.75; if (near > 0.98 && !(o.q > 0)) { o.q = 1; o.flash = 0.5; } });
    if (key === 'signals') { const n = Math.floor(clock / 1.7) % 4; talk.on = n < 3 ? 1 : 0; talk.m_ = n; talk.from = [1.4, 1.9, 0]; talk.to = [4.6, 1.8, 0]; const [name, c] = [['1: the piece', VIRUS], ['2: surface proteins', '#ff9ad5'], ['3: cytokines', '#5dffa0'], ['Awake!', '#ffffff']][n]; job.items.find((q) => q.key === 'signals').tags[1][0] = name; label(1, name, c); mate.lit = lerp(mate.lit, n === 3 ? 0.35 : n * 0.08, ease(4, dt)); } else talk.on = 0;
    if (key === 'why') { if (clock > 0.9 && !clones && clock < 1.5) clone(mate, 28); if (clock > 7.4) clock = 0.4; }
  }
  const label = (i, text, color) => { const d = document.querySelectorAll('#labels .wl.tag')[i]; if (d && d.textContent !== text) { d.textContent = text; d.style.setProperty('--k', color); } };

  // ───────────────────────── the game: your piece is a key, each T cell's receptor a lock
  const SET = [{ cells: 9, teeth: 3, time: 62 }, { cells: 14, teeth: 4, time: 66 }, { cells: 20, teeth: 5, time: 74 }], SIG = ['Piece', 'Surface proteins', 'Cytokines']; let stage = '', held = false, mine = [], virus = 0, hold = 0, cur = null, said = 0, shut = 0;
  const say = (text, ok, s = 1.8) => { hint(text, ok); said = s; }, fits = (o) => o.lock.every((v, i) => v === mine[i]), rnd = (n) => Array.from({ length: n }, () => Math.floor(R(0, 3.99)));
  // teeth as a picture: the piece from below, the receptor from above. Where they fit, no gap is left
  const W = 34, H = 11, path = (list, up) => { let d = `M0 ${up ? 0 : 92}`; list.forEach((v, i) => { const y = 46 + (v - 1.5) * H; d += ` L${i * W + (i ? 0 : 0)} ${y} L${(i + 1) * W} ${y}`; }); return d + ` L${list.length * W} ${up ? 0 : 92} Z`; };
  const draw = () => { const n = mine.length * W, o = cur; panel.querySelector('svg').setAttribute('viewBox', `-3 -3 ${n + 6} 98`); panel.querySelector('.mine').setAttribute('d', path(mine, false)); const l = panel.querySelector('.lock'); l.setAttribute('d', o ? path(o.lock, true) : ''); };
  function board() {
    panel.innerHTML = `<div class="ends tight"><span>Virus in the body</span><b></b></div><div class="held"><i></i></div><div class="fit"><svg role="img" aria-label="Your piece and the receptor of the T cell"><path class="mine"/><path class="lock"/></svg><p><b class="who"></b><span class="you">Your piece</span></p></div><div class="sig" aria-hidden="true">${SIG.map((s) => `<i>${s}</i>`).join('')}</div><p class="hint" role="status"></p>`; panel.hidden = false; K.measure();
  }
  function round() {
    const q = SET[w.round]; stage = 'seek'; virus = 0.12; hold = shut = 0; cur = null; held = false; clones = null; kids.forEach((k) => (k.seen = false)); show(q.cells); mine = rnd(q.teeth); while (new Set(mine).size < Math.min(3, q.teeth)) mine = rnd(q.teeth);
    const order = T.slice(0, q.cells); order.forEach((o) => { o.x = o.x0; o.z = o.z0; o.tested = false; o.lit = o.dim = 0; do { o.lock = [...mine]; const off = w.round === 0 ? 3 : R(0, 1) < 0.4 + w.round * 0.25 ? 1 : 2; for (let i = 0; i < off; i++) o.lock[Math.floor(R(0, q.teeth - 0.01))] = Math.floor(R(0, 3.99)); } while (fits(o)); });
    pick(order.filter((o) => hypot(o.x - P.x, o.z - P.z) > 14)).lock = [...mine]; board(); draw(); tell(w, 'search'); verb(w); hint(w.hints.swim); said = 0; T.forEach((o) => (o.seen = o.on)); K.renderMe();
  }
  w.begin = () => { w.hold = null; w.reveal(true); C.clear(); carryTo = loadedTo = 1; round(); };
  w.press = (down) => { held = down && !!cur && stage === 'seek'; if (!down && hold > 0.12 && stage === 'seek') { hold = 0; if (cur && fits(cur)) S.slip(w); say(w.hints.early); } if (!down) hold = 0; };
  const tried = () => T.filter((o) => o.on && o.tested).length;
  w.sub = () => `Round ${Math.min(w.round + 1, 3)} of 3: ${tried()} T cell${tried() === 1 ? '' : 's'} tested`;
  function play(dt, t) {
    const bar = panel.querySelector('.held i'); bar.style.width = clamp(virus, 0, 1) * 100 + '%'; bar.classList.toggle('bad', virus > 0.66); said -= dt; shut -= dt;
    w.solids = T.filter((o) => o.on && o.show > 0.3); T.forEach((o, i) => { if (!o.on || o === cur) return; o.x = lerp(o.x, o.x0 + sin(t * 0.33 + i * 2) * 1.3, ease(1, dt)); o.z = lerp(o.z, o.z0 + cos(t * 0.29 + i * 1.3) * 1.3, ease(1, dt)); });
    if (stage === 'won') { virus = lerp(virus, 0, ease(1.4, dt)); return; } if (stage !== 'seek') return; virus += (dt / SET[w.round].time) * 0.88;
    if (virus >= 1) { stage = 'lost'; held = false; S.slip(w, 2); buzz(); say(w.hints.over, false, 9); K.flash(1); w.after(2.8, round); return; }
    const near = T.filter((o) => o.on).map((o) => [hypot(o.x - P.x, o.z - P.z) - o.r - P.radius * 0.8, o]).sort((a, b) => a[0] - b[0])[0], now = near[0] < 1.7 ? near[1] : null;
    if (now !== cur) { if (cur) cur.lit = 0; cur = now; hold = 0; held = false; draw(); panel.querySelector('.who').textContent = cur ? 'Its receptor' : ''; verb(w, cur ? 'Hold on' : ''); if (cur) { if (!cur.tested) { cur.tested = true; K.renderMe(); } Sound.tone(440, 0.1, 'sine', 0.07); } }
    T.forEach((o) => { if (o.on && o !== cur) o.dim = lerp(o.dim, o.tested ? 0.62 : 0, ease(3, dt)); }); panel.querySelector('.fit').classList.toggle('yes', !!cur && fits(cur) && (hold > 0.45 || stage === 'won'));
    if (!cur) { if (said < 0) hint(w.hints.swim); talk.on = 0; sig(-1); return; } cur.dim = 0; cur.lit = 0.18; const ok = fits(cur); if (said < 0) hint(w.hints.look); if (!held || shut > 0) { talk.on = 0; sig(-1); return; }
    hold += dt; if (ok && hold > 0.45 && said < 0) hint(w.hints.yes, true); if (!ok) { cur.ox = sin(t * 34) * 0.08; if (hold > 0.45) { hold = 0; held = false; shut = 0.8; cur.ox = 0; virus += 0.09; S.slip(w); buzz(); K.kick(-5); say(w.hints.wrong); } return; }
    if (phase !== 'signals') { phase = 'signals'; tell(w, 'signals'); } const n = Math.floor(hold / 0.85); talk.on = 1; talk.from = [P.x, 1.9, P.z]; talk.to = [cur.x, 1.7, cur.z]; if (sig(n)) { Sound.tone(PENTA[n * 2] / 2, 0.35, 'triangle', 0.14); K.kick(5); cur.flash = 0.8; } K.flash(0.25 + n * 0.2);
    if (n >= 3) { stage = 'won'; held = false; hold = 0; talk.on = 0; sig(3); say(w.hints.hit, true, 9); verb(w); const o = cur; o.flash = 1.4; clone(o, 28); K.ring(o.x, o.z, '#8fa0ff', 18, 0.8); scored(w, round, 4.2); }
  }
  let phase = '', lit = -1; const sig = (n) => { const was = lit; lit = n; if (n !== was) panel.querySelectorAll('.sig i').forEach((e, i) => { e.classList.toggle('on', i < n); e.classList.toggle('now', i === n); }); if (n < 0 && phase) { phase = ''; tell(w, 'search'); } return n > was && n > 0; };

  // ───────────────────────── health and disease
  const wall = Array.from({ length: 14 }, (_, i) => i), pollen = motes(w.scene, 30, '#ffb52e', (i, t, q) => { const v = (t * 0.12 + i * 0.7549) % 1, a = i * 2.4; q.x = cos(a) * lerp(20, 2.6, v); q.z = sin(a) * lerp(15, 2, v); q.y = 1.6 + sin(t + i) * 0.4; q.s = dusty * Math.min(1, v * 6, (1 - v) * 6); }, 0.36); let dusty = 0, beat = 0;
  const cases = { name: w.parts[5], flow: true, shot: wide, items: w.cases.map(([key, name, text, verb, after]) => ({ key, name, text, verb, after, on() { mode = key; age = 0; given = false; setup(); } })), enter() { w.reveal(true, true); }, leave() { mode = ''; w.away = false; still(); X.send(true); carryTo = loadedTo = 0; talk.on = 0; clones = null; kids.forEach((k) => (k.seen = false)); C.clear(); T.forEach((o) => { o.lit = o.dim = 0; }); } };
  const pressed = (k, fn) => (cases.items.find((q) => q.key === k).press = () => { given = true; age = 0; fn(); }); pressed('cancer', () => { loadedTo = 1; carryTo = 1; K.flash(1); K.ring(P.x, P.z, w.color, 20, 0.8); }); pressed('psoriasis', () => K.ring(P.x, P.z, '#ffffff', 26, 0.8));
  const names = { psoriasis: [['Th17 cells', '#ff8f5c', () => [-12.6, 2.4, -4.4]], ['Skin cells', '#ffffff', () => [16, 2.4, 6.4]]], gata2: [['Waiting T cells', '#8fa0ff', () => [0, 2.4, -7]], ['Microbes', VIRUS, () => [-13, 2, 3]]] }; cases.items.forEach((it) => (it.tags = names[it.key]));
  const skin = (n) => { for (let i = C.list.length; i < n; i++) { const row = Math.floor(i / 9); C.add({ x: -17.6 + (i % 9) * 4.4 + (row % 2) * 1.6, z: 10.4 - row * 3.3, r: 2, look: 'well', pins: {} }).flash = 1; } };
  function setup() {
    clones = null; kids.forEach((k) => (k.seen = false)); C.clear(); T.forEach((o) => { o.lit = o.dim = 0; o.x = o.x0; o.z = o.z0; o.seen = o.on = true; }); w.hold = { x: 0, z: 0, h: 0 }; carryTo = 1; loadedTo = 0; show(0); still(); X.send(true);
    if (mode === 'psoriasis') { w.hold = { x: 0, z: -6, h: 0 }; [[-9, -2.4], [9, -2.4], [-4.4, 0.6], [4.4, 0.6]].forEach(([x, z], i) => X.bring('th17', x, z, i, i)); skin(9); } w.away = mode === 'gata2'; if (w.away) { carryTo = 0; show(7); }
    if (mode === 'healthy') { show(6); } if (mode === 'asthma') show(6); if (mode === 'cancer') { w.hold = { x: -17, z: 6, h: 0 }; carryTo = 0; wall.forEach((i) => { const a = i * 2.39996, r = 1.4 + Math.sqrt(i) * 3.1; C.add({ x: 7 + cos(a) * r, z: -1 + sin(a) * r * 0.85, r: 2.4, look: 'tumour', pins: { mhc: 0.7, viral: 0.7 } }); }); show(7); }
    T.forEach((o) => (o.seen = o.on)); T.slice(0, 7).forEach((o, i) => { if (mode === 'gata2') { const a = i * 2.4, r = 4 + Math.sqrt(i) * 4.4; o.x = cos(a) * r; o.z = sin(a) * r * 0.7; o.dim = 0.5; return; } const a = (i / (mode === 'cancer' ? 7 : 6)) * TAU, r = mode === 'cancer' ? 0 : 8; o.x = mode === 'cancer' ? -17 + cos(a) * 6 : cos(a) * r; o.z = mode === 'cancer' ? 6 + sin(a) * 6 : sin(a) * r * 0.8; });
  }
  function sick(dt, t) {
    age += dt; dusty = lerp(dusty, mode === 'asthma' ? 1 : 0, ease(2, dt));
    if (mode === 'psoriasis') { const k = given ? 1 - step(0.6, 2.4, age) : 1; F.hand.on = +(k > 0.5); F.hand.from = [-1.6, 1.8, -5]; F.hand.to = [-4.4, 1.8, -0.8]; F.third.on = +(k > 0.5); F.third.from = [1.6, 1.8, -5]; F.third.to = [4.4, 1.8, -0.8]; F.il17.on = +(k > 0.3); F.il17.from = [0, 1.7, 1.4]; F.il17.to = [0, 1.7, 8]; for (let i = 0; i < 4; i++) { const o = X.all['th17' + i]; if (!o) continue; o.lit = 0.3 * k; o.dim = 0.5 * (1 - k); o.x = o.x0 + sin(t * 1.4 + i) * 0.5; } if (!given && (beat -= dt) < 0 && C.list.length < 24) { beat = 0.42; skin(C.list.length + 1); } if (given && age > 2) C.list.forEach((c, i) => { if (i > 8 && age > 2 + (i - 8) * 0.16) { c.look = 'dying'; c.s = Math.max(0.01, c.s - dt * 1.2); } }); }
    if (mode === 'gata2') T.slice(0, 7).forEach((o, i) => { o.dim = 0.5; o.x += sin(t * 0.5 + i) * dt * 0.4; }); // the T cells wait, and nobody tells them
    if (mode === 'healthy') T.slice(0, 6).forEach((o, i) => { const a = (i / 6) * TAU + age * 0.12; o.x = cos(a) * 8; o.z = sin(a) * 6.4; o.lit = 0; o.dim = 0.15; }); // they read, and stay calm
    if (mode === 'asthma') { T.slice(0, 6).forEach((o, i) => { const k = clamp(age / 3 - i * 0.2, 0, 1); o.lit = k * (0.2 + 0.18 * sin(t * 5 + i)); o.x += sin(t * 9 + i * 3) * dt * k * 3; o.z += cos(t * 8 + i * 2) * dt * k * 3; const a = (i / 6) * TAU, x = cos(a) * lerp(8, 12, k), z = sin(a) * lerp(6.4, 9.4, k); o.x = lerp(o.x, x, ease(2, dt)); o.z = lerp(o.z, z, ease(2, dt)); }); if (age > 3.4 && (beat -= dt) < 0) { beat = 1.6; K.ring(0, 0, '#ff3a5c', 20, 0.8); } }
    if (mode === 'cancer') { const go = given ? step(3.4, 6, age) : 0; talk.on = given && age < 3.4 ? 1 : 0; talk.from = [P.x, 1.8, P.z]; talk.to = [T[0].x, 1.7, T[0].z]; if (given && age > 1.6 && !clones && age < 2) clone(T[0], 24); T.slice(0, 7).forEach((o, i) => { if (given && i === 0) o.lit = 0.25; if (!given) { const a = (i / 7) * TAU + age * 0.1; o.x = -17 + cos(a) * 6; o.z = 6 + sin(a) * 6; } });
      if (given && age > 4) { if (clones) clones.t = Math.min(clones.t, 2.4); kids.forEach((k, i) => { if (!k.seen) return; const c = C.list[i % Math.max(1, C.list.length)]; if (!c) return; const a = i * 2.4; k.x = lerp(k.x, c.x + cos(a) * 3, ease(1.4, dt)); k.z = lerp(k.z, c.z + sin(a) * 3, ease(1.4, dt)); }); if (age > 6) C.list.forEach((c, i) => { if (i % 3 && age > 6 + i * 0.35) { c.look = 'dying'; c.pins = {}; c.s = Math.max(0.4, c.s - dt * 0.2); } }); } else if (!given && (beat -= dt) < 0 && C.list.length < 22) { beat = 2.4; const i = C.list.length, a = i * 2.39996, r = 1.4 + Math.sqrt(i) * 3.1; C.add({ x: 7 + cos(a) * r, z: -1 + sin(a) * r * 0.85, r: 2.4, look: 'tumour', pins: { mhc: 0.7, viral: 0.7 } }).flash = 1; } }
  }

  w.quiet = () => { talk.on = 0; still(); };
  w.update = (dt, t) => {
    const item = w.act === you ? w.you[w.item][0] : ''; if (w.act === job && !w.done) message(dt, t); if (item) { net.visible = false; carryTo = item === 'mhc' || item === 'alarm' ? 1 : 0; loadedTo = item === 'mhc' ? 1 : 0; germ.on = item === 'alarm' ? 1 : 0; germ.from = [6.5, 1.6, -1]; germ.to = [2.2, 1.6, -0.4]; if (item === 'alarm') K.flash(0.3 + 0.25 * sin(t * 5)); if (item === 'arms') K.kick(dt * sin(t * 2.6) * 7); } else if (w.act !== job) net.visible = true;
    if (w.act !== job) key = ''; for (const k in props) { amt[k] = lerp(amt[k] || 0, +(k === key || k === mode), ease(4, dt)); const see = amt[k] > 0.01; props[k].forEach((f) => { f.m.visible = see; if (see) f(t); }); } X.run(dt, t); for (const k in F) F[k].run(dt, t);
    if (w.act.play) play(dt, t); else if (mode) sick(dt, t); if (!mode) dusty = lerp(dusty, 0, ease(4, dt)); divide(dt); kids.forEach((k) => S.paint(k, dt, t)); C.update(dt, t); if (w.act.play) w.solids = T.filter((o) => o.on); else w.solids = [];
    carry = lerp(carry, carryTo, ease(4, dt)); loaded = lerp(loaded, loadedTo, ease(4, dt)); held_.m.visible = carry > 0.02; if (carry > 0.02) held_(t); piece.m.visible = carry * loaded > 0.02; if (piece.m.visible) piece(t); pollen.m.visible = dusty > 0.02; if (pollen.m.visible) pollen(t); [bits, germ, road, talk].forEach((s) => s.run(dt, t)); T.forEach((o) => { if (!o.on) o.seen = false; });
  };
  w.peek = () => ({ stage, virus, hold, cur: cur?.id, cells: T.filter((o) => o.on).map((o) => ({ x: o.x, z: o.z, id: o.id, fits: fits(o), tested: o.tested })) }); // for automated checks
  w.acts = [first, cells, you, job, { name: w.parts[4], play: true, flow: true, leave() { stage = ''; held = false; cur = null; talk.on = 0; carryTo = loadedTo = 0; clones = null; kids.forEach((k) => (k.seen = false)); T.forEach((o) => { o.lit = o.dim = 0; o.ox = 0; }); } }, cases];
}
