// The knee: a joint that walks, its cells, you and your matrix, everything you do, the game, then what goes wrong: too little or too much load, inflammation, growth and a hole.
import * as THREE from 'three';
import { knee, grow } from '../shapes.js?v=4';
import { stream } from './arena.js?v=2';
import { bodyCast, marrowCast, brainCast, tricks, troupe } from './cast.js?v=2';

export default function (w, K, S) {
  const { P, Sound, PENTA, R, TAU, clamp, lerp, ease, stain, place } = K, { panel, tell, hint, verb, buzz, scored, motes, gauge } = S;

  // ───────────────────────── the organ: it swings, stands and takes the load
  const first = { name: w.parts[0], text: w.organ, shot: { x: 0, y: 0.1, z: 0, w: 9, h: 12, el: 0.12, az: 0.35, turn: true }, build() {
    const s = (first.scene = S.stage(w, { floor: false })), m = knee(), g = new THREE.Group(), low = new THREE.Group(), bone = stain('#c9d2ff', { solid: true, fill: 0.1, rim: 1.1, pow: 1.8, edge: 0.5 }), pad = stain(w.color, { solid: true, fill: 0.35, rim: 0.9 }), add = (to, geo, mat) => { const q = new THREE.Mesh(geo, mat); to.add(q); return q; };
    s.add(g); g.add(low); add(g, m.femur, bone); add(g, m.patella, bone); add(g, m.upper, pad); const leg = new THREE.Group(); leg.position.y = -1.3; low.position.y = 1.3; low.add(leg); add(leg, m.tibia, bone); add(leg, m.fibula, bone); add(leg, m.lower, pad); let was = 0;
    first.update = (dt, t) => { const u = (t * 0.42) % 1, swing = u < 0.5 ? Math.sin((u / 0.5) * Math.PI) ** 2 : 0, load = u > 0.55 ? Math.sin(((u - 0.55) / 0.45) * Math.PI) ** 2 : 0; low.rotation.x = swing * 0.95; low.position.y = 1.3 + load * 0.09; pad.uniforms.uFlash.value = load * 0.75; if (was < 0.55 && u >= 0.55 && !w.done) Sound.tone(70, 0.3, 'sine', 0.16, 0.12, 0.7); was = u; };
  } };

  // ───────────────────────── the cells of the joint
  const slab = (o, s, z, sx = 4.1) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(sx, sx, 0.7, 56), stain('#fff0b8', { fill: 0.05, rim: 0.9, pow: 1.6, wob: 0.15 })); b.scale.z = 0.72; b.position.set(o.x, 0.35, o.z + z); s.add(b); return b; };
  const away = (color, n, speed, size) => (o, s) => motes(s, n, color, (i, t, q) => { const u = (t * speed + i / n) % 1, a = i * 2.4, r = 1.2 + u * 4.2; q.x = o.x + Math.cos(a) * r * 1.1; q.z = o.z + Math.sin(a) * r * 0.9; q.y = 1; q.s = Math.min(1, u * 6) * (1 - u); }, size);
  const body = bodyCast(w, K, S), { made, hue, split, glow, both } = tricks(w, K, S), PALE = '#fff0b8';
  const mates = (list, more) => (o, s) => { const extra = list.map(([x, z]) => { const m = S.cell(s, K.cloneCell('chondro'), o.x + x, o.z + z, 0, o.s); Object.assign(m, more); return m; }); Object.assign(o, more); return (t, dt) => extra.forEach((m) => { m.dim = o.dim; S.paint(m, dt || 0, t); }); }; // more of the same kind
  const ropes = (color, at, n = 6) => (o, s) => { const look = stain(color, { fill: 0.22, rim: 0.7 }); for (let i = 0; i < n; i++) { const m = new THREE.Mesh(at.arc ? new THREE.TorusGeometry(at.arc + i * 0.42, 0.09, 8, 60, Math.PI * 1.1) : new THREE.CylinderGeometry(0.13, 0.13, 8.2, 8).rotateZ(Math.PI / 2), look); if (at.arc) { m.rotation.set(Math.PI / 2, 0, -0.16); m.position.set(o.x, 0.5, o.z - 0.9); } else m.position.set(o.x, 0.5, o.z + (i - (n - 1) / 2) * 0.72); s.add(m); } }; // collagen around a cell
  const cells = S.lineup(w, {
    ...body,
    surface: ['chondro', 1.2, 0, both(mates([[-2.9, 0.15], [2.9, 0.15]], { sx: 1.25, sz: 0.5 }), glow('#b8fff0', 40, (i, t, q) => { q.x += (((i * 0.618 + t * 0.05) % 1) - 0.5) * 9; q.z += -2.1 + 0.22 * Math.sin(i * 1.7 + t * 2); q.y = 1.3; }, 0.15))],
    deep: ['chondro', 1.35, 0, both(mates([[0, -2.2], [0, 2.2]], { sx: 1.25, sz: 0.85 }), glow(PALE, 34, (i, t, q) => { q.x += Math.sin(i * 2.4) * 3; q.z += 1.7 + ((i * 0.618) % 1) * 1.6; q.y = 0.6; q.s = 0.7 + 0.4 * Math.sin(t * 2 + i); }, 0.13))],
    progenitor: [hue('chondro', '#5dffa0'), 1.1, 0, split('#5dffa0')],
    meniscus: [made('fibroblast', '#7ad7ff'), 1.35, 0.1, ropes('#8fb8ff', { arc: 1.5 }, 6)],
    osteoblast: marrowCast(w, K, S).osteoblast,
    sublining: [made('fibroblast', '#46ff8f'), 1.4, 0.3, S.vessel(w, '#ff5470', 2.5), 4.6],
    stem: [made('reticular', '#d4ff5c'), 1.4, 0, split('#d4ff5c')],
    ligament: [made('spindle', '#8fb8ff'), 1.4, 0, ropes('#8fb8ff', {}, 8)],
    neuron: brainCast(w, K, S).neuron,
    chondro: ['chondro', 1.6, 0, (o, s) => { const g = brushes(16, (i) => { const a = i * 2.4, r = 2.9 + (i % 3) * 0.9; return [o.x + Math.cos(a) * r * 1.1, o.z + Math.sin(a) * r * 0.85, a + 1]; }); s.add(g); return (t) => g.geometry.setDrawRange(0, Math.floor(clamp(((t * 0.3) % 1.4) * 1, 0, 1) * 16) * BR * 2); }],
    osteocyte: [() => grow(K, 'osteocyte', '#fff0b8'), 1.6, 0, (o, s) => { const rings = [1, 1.35, 1.7].map((k) => { const m = new THREE.Mesh(new THREE.TorusGeometry(2.5 * k, 0.045, 6, 80), stain('#fff0b8', { fill: 0.5, rim: 0.4 })); m.rotation.x = Math.PI / 2; m.scale.y = 0.72; m.position.set(o.x, 0.6, o.z); s.add(m); return m; }); return (t) => { const q = Math.max(0, Math.sin(t * 2.6)) ** 2; rings.forEach((m, i) => { m.scale.set(1 - q * 0.05, 0.72 - q * 0.05, 1); m.material.uniforms.uFlash.value = q * 0.5 * (1 - i * 0.25); }); o.sq = q * 0.05; }; }],
    osteoclast: [() => grow(K, 'osteoclast', '#ff7447'), 1.35, 0, (o, s) => { o.y = 0.55; slab(o, s, 0.3); return motes(s, 26, '#fff0b8', (i, t, q) => { const u = (t * 0.5 + i * 0.37) % 1, a = i * 2.4, r = 2.1 + (i % 4) * 0.4; q.x = o.x + Math.cos(a) * r; q.z = o.z + 0.3 + Math.sin(a) * r * 0.72; q.y = 0.8 + u * 2.6; q.s = Math.sin(u * Math.PI) * 0.8; }, 0.15); }],
    synovial: [() => grow(K, 'synovial', '#2ff5d0'), 1.6, 0, away('#b8fff0', 34, 0.16, 0.17)],
    macrophage: ['macrophage', 1.35, 0, S.eat],
  });

  // ───────────────────────── the tissue, cut from the joint surface (top) to the bone (bottom)
  const TOP = -21, BONE = 21, put = (x, z, s, more) => { const o = w.cell('chondro', x, z, more?.sx ? 0 : R(0, TAU), s); Object.assign(o, more, { d: Math.hypot(x, z), ox: 0, oz: 0 }); return o; };
  for (const [z, off] of [[-18, 0], [-14.6, 3.2]]) for (let x = -19.2; x <= 19.5; x += 6.4) if (Math.abs(x + off) < 21) put(x + off + R(-0.5, 0.5), z + R(-0.3, 0.3), 1.15, { sx: 1.35, sz: 0.55 });
  for (const [z, off] of [[-9.2, 0], [-2.6, 3.6], [3.8, 0]]) for (let x = -18; x <= 18.5; x += 7.2) { const q = x + off + R(-0.9, 0.9), y = z + R(-0.9, 0.9); if (Math.abs(q) < 21 && Math.hypot(q, y) > 6) put(q, y, R(1.2, 1.4)); }
  for (let c = 0; c < 6; c++) for (let r = 0; r < 3; r++) put(-18.5 + c * 7.4 + R(-0.3, 0.3), 9.8 + r * 3.5, 1.2, { sx: 1.1, sz: 0.72 });
  // collagen: it rises from the bone, bends over and runs along the surface. Aggrecan: brushes in between
  const net = (() => {
    const pts = [], line = (at, n = 26) => { for (let i = 0; i < n; i++) pts.push(...at(i / n), ...at((i + 1) / n)); };
    for (let i = 0; i < 74; i++) { const x = R(-24, 24), side = i % 2 ? 1 : -1, zt = R(-20, -13), len = R(5, 13), y = R(0.3, 1), ph = R(0, TAU), up = BONE - zt - 5; line((u) => { const s = u * (up + 8 + len); let a = x, b = BONE - s; if (s > up) { const k = Math.min(1, (s - up) / 8) * (Math.PI / 2); a = x + side * (5 * (1 - Math.cos(k)) + Math.max(0, s - up - 8)); b = BONE - up - 5 * Math.sin(k); } return [a + Math.sin(b * 0.45 + ph) * 0.3, y, b + Math.sin(a * 0.4 + ph) * 0.2]; }, 34); }
    for (let i = 0; i < 90; i++) { const x = R(-23, 23), z = R(-12, 8), a = R(0, TAU), L = R(3, 7), y = R(0.3, 1.1), ph = R(0, TAU); line((u) => [x + Math.cos(a) * (u - 0.5) * L, y, z + Math.sin(a) * (u - 0.5) * L + Math.sin(u * 5 + ph) * 0.35], 8); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); return g;
  })();
  const BR = 27; // lines in one brush
  function brushes(n, at) {
    const a = []; for (let i = 0; i < n; i++) { const [x, z, h] = at(i), c = Math.cos(h), s = Math.sin(h), p = (u, v) => [x + c * u - s * v, 0.9, z + s * u + c * v]; a.push(...p(-1, 0), ...p(1, 0)); for (let k = 0; k < 13; k++) { const u = -0.95 + (k / 12) * 1.9, L = 0.36 * (1 - Math.abs(u) * 0.35); a.push(...p(u, 0), ...p(u + 0.1, L), ...p(u, 0), ...p(u + 0.1, -L)); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); const m = new THREE.LineSegments(g, matrix('#ffd76a')); m.frustumCulled = false; return m;
  }
  function matrix(color) { // the look of the matrix: it gives under load, lights up where the pressure passes, thins and cracks
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uC: { value: new THREE.Color(color) }, uK: { value: 0.5 }, uP: { value: 0 }, uThin: { value: 0 }, uFront: { value: -9 }, uFlat: { value: 0 }, uFade: { value: 99 }, uCrack: { value: 0 }, uHole: { value: 0 } },
      vertexShader: `uniform float uP, uThin, uFront, uFlat, uFade, uCrack, uHole; varying float vK;
        float gap(vec3 p, float x, float deep){ return smoothstep(1.5, .4, abs(p.x - x - sin(p.z * .8 + x) * .8)) * smoothstep(deep + 1.5, deep - 1., p.z); }
        void main(){ vec3 p = position; float d = mix(length(p.xz), p.z + 22., uFlat), e = (d - uFront) / 1.7;
          vK = (.55 + exp(-e * e) * 1.9 * smoothstep(uFade + 5., uFade - 3., d)) * (1. - uCrack * min(1., gap(p, -9., -4.) + gap(p, 5., -8.) + gap(p, 15., -1.))) * (1. - uHole * smoothstep(1.08, .92, length((p.xz - vec2(2., -13.5)) / vec2(8.4, 8.))));
          p.z *= 1. - .34 * uThin; if (p.z < 0.) p.z *= 1. - .07 * uP; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
      fragmentShader: 'uniform vec3 uC; uniform float uK; varying float vK; void main(){ gl_FragColor = vec4(uC * vK * uK, 1.); }' });
    return m;
  }
  const collagen = new THREE.LineSegments(net, matrix('#8fb8ff')); collagen.frustumCulled = false; w.scene.add(collagen);
  const NB = 74, NET = net.attributes.position.count / 2, near = Array.from({ length: 12 }, (_, i) => [Math.cos(i * 0.5236 + 0.2) * (5 + (i % 2) * 1.5), Math.sin(i * 0.5236 + 0.2) * (3.8 + (i % 2) * 1.1), R(0, TAU)]), aggrecan = brushes(NB, (i) => near[i] || [R(-21, 21), R(-18, 18), R(0, TAU)]); w.scene.add(aggrecan); const looks = [collagen.material.uniforms, aggrecan.material.uniforms];
  const edge = (z, r, color) => { const g = new THREE.CapsuleGeometry(r, 60, 6, 28); g.rotateZ(Math.PI / 2); const m = new THREE.Mesh(g, stain(color, { fill: 0.09, rim: 0.85, pow: 1.7, wob: 0.18 })); m.position.set(0, 0.6, z); w.scene.add(m); return m; }, plate = edge(TOP - 3, 1.9, w.color), bone = edge(BONE + 2.4, 2.2, '#fff0b8');
  const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(3.1, 4), stain('#8fe3ff', { fill: 0.05, rim: 0.8, pow: 2.6, wob: 0.1 })); shell.position.y = 2; w.scene.add(shell);
  const drop = Array.from({ length: 120 }, (_, i) => (i < 46 ? [R(-9, 9), R(-6, 6), R(0, TAU)] : [R(-21, 21), R(-19, 19), R(0, TAU)])); let load = 0, wet = 0;
  const water = motes(w.scene, 120, '#7fd4ff', (i, t, q) => { const [x, z, p] = drop[i]; q.x = x + Math.sin(t * 0.6 + p) * 0.5 + (x / 9) * load * 1.6; q.z = (z + Math.cos(t * 0.5 + p) * 0.5) * (1 - thin * 0.34) - load * 3; q.y = 1.2 + Math.sin(p * 3) * 0.6; q.s = wet * (i < 46 ? 1 : 0.8); }, 0.15);
  const enzyme = motes(w.scene, 40, '#ff5470', (i, t, q) => { const c = CLUMP[i % 4], u = (t * 0.16 + i * 0.61) % 1, a = i * 2.4 + t * 0.2, r = 1.5 + u * 5; q.x = c[0] + Math.cos(a) * r; q.z = c[1] + Math.sin(a) * r; q.y = 1.8; q.s = sick * Math.sin(u * Math.PI); }, 0.17);
  const CLUMP = [[-13, -10], [1.5, -12.5], [10.5, -6.5], [-7, 3.5]]; w.cells.forEach((o) => { if (o.z > 6) return; const c = CLUMP.map((q) => [Math.hypot(q[0] - o.x, q[1] - o.z), q]).sort((a, b) => a[0] - b[0])[0]; if (c[0] < 6.5) { const a = Math.atan2(o.z - c[1][1], o.x - c[1][0]); o.pull = [c[1][0] + Math.cos(a) * 1.5 - o.x, c[1][1] + Math.sin(a) * 1.5 - o.z]; } });
  let thin = 0, sick = 0, crack = 0, front = -9, flat = 0, fade = 99, built = 0.45, shown = 0;

  const rifts = (() => { // the cracks, open at the surface
    const a = []; for (const [x, deep] of [[-9, -4], [5, -8], [15, -1]]) { const n = 11, mid = (z) => x + Math.sin(z * 0.8 + x) * 0.8, at = (i, side) => { const z = -20.5 + ((deep + 20.5) * i) / n, w = 1.15 * (1 - i / n) ** 0.8; return [mid(z) + side * w + (i % 2 ? 0.18 : -0.18), 1.3, z]; }; for (let i = 0; i < n; i++) for (const q of [-1, 1]) a.push(...at(i, q), ...at(i + 1, q)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); const m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#ff8a5c', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); m.frustumCulled = false; w.scene.add(m); return m; })();
  function send(from, reach) { front = 0; flat = from; fade = reach; Sound.tone(88, 0.6, 'sine', 0.3); } // a pressure wave, from you or from the surface
  function travel(dt) {
    if (front < -5) return; const was = front; front += dt * (flat ? 21 : 17);
    for (const o of w.cells) { const d = flat ? o.z + 22 : o.d; if (d > was && d <= front && d < fade && !o.dead) { o.flash = 1.2; if (!flat) o.fed = true; Sound.tone(PENTA[Math.floor(o.d) % PENTA.length] / 2, 0.22, 'sine', 0.03); } }
    if (flat && was < 22 && front >= 22 && fade > 22) K.flash(1); if (front > 60) front = -9;
  }

  // ───────────────────────── you, up close
  const you = { name: w.parts[2], shot: { x: 0, y: 1.6, z: 0, w: 15, h: 9, el: 0.95 }, items: w.you.map(([key, name, text]) => ({ key, name, text })), enter() { w.reveal(false); front = -9; } };
  Object.assign(you.items[0], { at: () => [-3, 3.6, -1.6] }); Object.assign(you.items[1], { at: () => [5, 1.4, -3.4] }); Object.assign(you.items[2], { at: () => [-5.6, 1.4, 2.6] });

  // ───────────────────────── one step: the load comes, the water carries it, you feel it, you build, the water comes back
  const step = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); }, wide = { x: 0, y: 0.6, z: -1.5, w: 50, h: 47, el: 1.02, drift: 0.02 }, HURT = [2, -11.5];
  let key = '', u = 0, open = 0, food = 0, lost = 0, clock = 0, phase = 0, hole = 0, better = false; const amt = {};
  const F = Object.fromEntries(Object.entries({
    cut: ['#ff5470', 34, { from: [0, 1.9, 0], r0: 1.6, r1: 6.4, speed: 0.26, size: 0.17 }], bits: ['#ffd76a', 34, { from: [0, 1.5, 0], r0: 3.4, r1: 10, speed: 0.15, size: 0.13 }],
    harmA: ['#ff8a5c', 26, { r0: 0.8, r1: 4.6, speed: 0.24, size: 0.17 }], harmB: ['#ff8a5c', 26, { r0: 0.8, r1: 4.6, speed: 0.22, size: 0.17 }], harmC: ['#ff8a5c', 26, { r0: 0.8, r1: 4.6, speed: 0.27, size: 0.17 }],
    tnf: ['#ff5470', 90, { from: [0, 1.8, -23], to: [0, 1.8, -9], spread: 15, end: 17, speed: 0.2, size: 0.18 }], cnp: ['#5dffa0', 40, { from: [9, 1.8, -17], to: [9, 1.8, 0], spread: 4, end: 5.4, speed: 0.26, size: 0.18 }],
  }).map(([k, [c, n, more]]) => [k, stream(K, S, w.scene, n, c, more)]));
  const X = troupe(w, K, S, { plate: ['chondro', 1.1], lining: [made('synovial', '#2ff5d0'), 2.1], eater: ['macrophage', 1.95], tee: ['tcell', 1.95], bee: ['bcell', 1.95], neutro: ['neutrophil', 1.85], clast: [made('osteoclast', '#ff7447'), 1.75] }), rest = () => { for (const k in F) F[k].on = 0; w.away = false; clock = phase = 0; better = false; w.cells.forEach((o) => { o.old = o.gone = false; }); X.send(true); };
  const near01 = (k) => amt[k] || 0, extra = (k, n, color, fn, size) => { const f = motes(w.scene, n, color, fn, size); return (t) => { f.m.visible = near01(k) > 0.02; if (f.m.visible) f(t); }; };
  const ringed = (i, n) => { const a = (i / n) * TAU - Math.PI / 2; return [Math.cos(a) * 4.7, Math.sin(a) * 3.7]; };
  const props = [
    ...['#5dffa0', '#ff9adf'].map((c, j) => extra('message', 22, c, (i, t, q) => { const a = ((i + j * 0.5) / 22) * TAU, v = clamp((u - 0.26 - (i % 5) * 0.03) / 0.3, 0, 1), r = v < 1 ? lerp(3, 1, v) : 3; q.x = Math.cos(a) * r * 1.05; q.z = Math.sin(a) * r * 0.9; q.y = 2.4; q.s = near01('message') * (v < 1 ? 1 - step(0.8, 1, v) : step(0.84, 1, u)); }, 0.2)), // growth factors sit in the shell and come free
    extra('smooth', 130, '#b8fff0', (i, t, q) => { q.x = (((i * 0.618034 + t * 0.012) % 1) - 0.5) * 44; q.z = TOP + 0.5 + 0.5 * Math.sin(i * 2.4 + t * 1.6); q.y = 1.6; q.s = near01('smooth'); }, 0.17), // lubricin
    extra('air', 150, '#ff9aa8', (i, t, q) => { const v = (i + 0.5) / 150; q.x = Math.sin(i * 12.9898) * 21 + Math.sin(t * 0.5 + i) * 0.7; q.z = -20.5 + 39 * v ** 2.3 + Math.cos(t * 0.4 + i * 1.7) * 0.6; q.y = 1.7; q.s = near01('air') * (1 - 0.45 * v); }, 0.32), // oxygen, less and less with depth
    extra('anchor', 110, PALE, (i, t, q) => { q.x = Math.sin(i * 12.9898) * 22; q.z = 14.2 + ((i * 0.618034) % 1) * 7; q.y = 1.2; q.s = near01('anchor') * (0.6 + 0.5 * Math.max(0, Math.sin(t * 1.8 + i * 2.4))); }, 0.18), // calcium in the lowest layer
    ...['#ffe14f', '#6f86ff'].map((c, j) => extra('clock', 12, c, (i, t, q) => { const [x, z] = ringed(i + j * 12, 24); q.x = x; q.z = z; q.y = 1.7; q.s = near01('clock') * 0.8; }, 0.17)), extra('clock', 1, '#ffffff', (i, t, q) => { const [x, z] = ringed(u * 24, 24); q.x = x; q.z = z; q.y = 1.9; q.s = near01('clock'); }, 0.42), // a day, and where you are in it
  ];
  const tide = (() => { const g = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 121 }, (_, i) => { const x = -24 + i * 0.4; return new THREE.Vector3(x, 1.5, 13.4 + 0.45 * Math.sin(x * 0.9) + 0.25 * Math.sin(x * 2.1)); })), m = new THREE.Line(g, new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); m.frustumCulled = false; w.scene.add(m); return m; })();
  const rim = (() => { const g = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 73 }, (_, i) => { const a = (i / 72) * TAU; return new THREE.Vector3(2 + Math.cos(a) * 8.4, 1.3, -13.5 + Math.sin(a) * 8 * (Math.sin(a) < 0 ? 0.9 : 1)); })), m = new THREE.Line(g, new THREE.LineBasicMaterial({ color: '#ff8a5c', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); m.frustumCulled = false; w.scene.add(m); return m; })(), inHole = (o) => Math.hypot((o.x - 2) / 8.4, (o.z + 13.5) / 8) < 1;
  // the growth plate: cells rest, divide in columns, swell and make room for bone. `slow` is the pace of the columns on the right
  const COLS = 6, ROWS = 6; let paceR = 1;
  function columns(dt, slow) {
    phase += dt * 0.045; paceR += dt * 0.045 * slow; const bright = w.act === job ? 0 : 0.15;
    for (let c = 0; c < COLS; c++) for (let i = 0; i < ROWS; i++) {
      const o = X.all['plate' + (c * ROWS + i)], right = c >= COLS / 2, v = (i / ROWS + (right ? paceR : phase) + c * 0.05) % 1, few = right && slow < 1, side = few ? 1 - (1 - slow) * 0.45 : 1, div = step(0.16, 0.26, v) * (1 - step(0.54, 0.7, v)), fat = step(0.6, 0.82, v) * side;
      o.x = (c - (COLS - 1) / 2) * 5.6 + (right ? 1 : -1) * (w.act === job ? 0 : 1.1); o.z = lerp(-11, 11.4, v); o.sx = 0.85 + 0.42 * div + 0.55 * fat; o.sz = 0.85 - 0.32 * div + 0.62 * fat; o.seen = v < 0.93 && !(few && slow < 0.6 && i % 3 === 2); if (v < 0.02) o.show = 0; o.lit = 0.06 * div; o.dim = few ? bright + 0.2 * (1 - slow) : 0;
    }
  }
  const tall = { x: 0, y: 0.6, z: 1.6, w: 42, h: 31, el: 1.02, drift: 0.02 }, plateOn = () => { w.away = true; w.reveal(false); for (let i = 0; i < COLS * ROWS; i++) X.bring('plate', 0, 0, 0, i); };
  const gates = Array.from({ length: 9 }, (_, i) => { const a = i * 0.7 + 0.2, m = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.1, 8, 20), stain(i % 3 ? '#46ff8f' : '#ff8f3d', { fill: 0.5, rim: 0.5 })); m.rotation.set(-0.6, 0, 0); m.position.set(Math.cos(a) * 2.7, 2.6, Math.sin(a) * 2.3); m.scale.setScalar(0); w.scene.add(m); return m; });
  const calcium = motes(w.scene, 54, '#46ff8f', (i, t, q) => { const a = (i % 9) * 0.7 + 0.2, v = clamp((u - 0.12 - (i % 6) * 0.05) / 0.34, 0, 1), r = lerp(4.6, 0.9 + (i % 5) * 0.25, v), f = Math.min(1, Math.abs(r - 2.6) + 0.15) * 0.4; q.x = Math.cos(a) * r * 1.05 + Math.sin(i * 2.4) * f; q.z = Math.sin(a) * r * 0.9 + Math.cos(i * 2.4) * f; q.y = 2.8; q.s = open * step(0, 0.15, v) * (1 - step(0.8, 1, u)); }, 0.13);
  const meal = motes(w.scene, 40, '#ff9adf', (i, t, q) => { const v = (t * 0.16 + i * 0.7549) % 1, a = i * 2.4, r = lerp(8.4, 1.6, v); q.x = Math.cos(a) * r * 1.05; q.z = Math.sin(a) * r * 0.7; q.y = 1.7; q.s = food * Math.sin(v * Math.PI); }, 0.15);
  const calm = () => { rest(); if (lost) w.cells.forEach((o) => { o.dead = false; o.dim = 0; }); lost = 0; front = -9; w.reveal(false); }, all = () => { rest(); lost = 0; front = -9; u = 0; w.reveal(true); };
  const OLD = w.cells.filter((o) => o.z < 8 && Math.hypot(o.x, o.z) > 8).filter((_, i) => i % 4 === 1), first3 = [OLD[0], OLD[Math.floor(OLD.length / 2)], OLD[OLD.length - 1]]; ['harmA', 'harmB', 'harmC'].forEach((k, i) => { F[k].from = [first3[i].x, 1.6, first3[i].z]; });
  const job = S.job(w, you.shot, {
    land: { shot: wide, on: all, tags: [['Joint surface', '#ffffff', () => [-13, 1, TOP - 2.2]], ['Bone', '#fff0b8', () => [-13, 1, BONE + 3]]] }, carry: { on: calm, tags: [['Water', '#7fd4ff', () => [5.6, 1.4, 3.4]]] }, sense: { on: calm, tags: [['Ca²⁺', '#46ff8f', () => [-5, 2, 2.6]], ['TRPV4', '#46ff8f', () => [4.5, 2, -1.4]], ['PIEZO1', '#ff8f3d', () => [4.4, 2, 2.6]]] },
    message: { on: calm, tags: [['FGF2', '#5dffa0', () => [4.7, 2, -2.2]], ['TGF-β', '#ff9adf', () => [-4.7, 2, 2.6]]] },
    net: { shot: wide, on: all, tags: [['Flat at the surface', '#8fb8ff', () => (w.read > 2.5 ? [-10, 1.4, -18.4] : null)], ['Upright deep down', '#8fb8ff', () => (w.read > 1.5 ? [11, 1.4, 12] : null)]] },
    brush: { on: calm, tags: [['Aggrecan', '#ffd76a', () => [5.6, 1.4, 3]], ['Water', '#7fd4ff', () => [-5.4, 1.4, -3]]] },
    trim: { on: calm, tags: [['Enzymes', '#ff5470', () => [-4.6, 2, -2.6]], ['Pieces of aggrecan', '#ffd76a', () => [5.2, 1.4, 3.6]]] },
    smooth: { shot: { x: 0, y: 0.6, z: -17.6, w: 32, h: 17, el: 0.95, drift: 0.02 }, on: all, tags: [['The other side of the joint', '#ffffff', () => [plate.position.x * 0.6 - 7, 1.4, TOP - 3.4]], ['Lubricin', '#b8fff0', () => [9.5, 1.6, TOP + 1]]] },
    air: { shot: wide, on: all, tags: [['About 7% oxygen', '#ff9aa8', () => [-12, 1.6, TOP + 2.2]], ['Less than 1%', '#ff9aa8', () => [11, 1.6, 16.6]]] },
    feed: { on: calm, tags: [['Nutrients', '#ff9adf', () => [5.4, 1.4, 3.6]], ['Water', '#7fd4ff', () => [-5.6, 1.4, 3.6]]] },
    anchor: { shot: { x: 0, y: 0.6, z: 16.4, w: 34, h: 19, el: 0.98, drift: 0.02 }, on: all, tags: [['Tidemark', '#ffffff', () => [-9.4, 1.6, 12.2]], ['Hardened layer', PALE, () => [9.4, 1.6, 19]], ['Bone', PALE, () => [-9.4, 1, BONE + 2.8]]] },
    grow: { shot: tall, on() { calm(); plateOn(); }, tags: [['Resting', '#ffffff', () => [-17.5, 1.4, -9.6]], ['Dividing', '#ffffff', () => [-18, 1.4, -1.6]], ['Swelling', '#ffffff', () => [-18.4, 1.4, 6.6]], ['New bone', PALE, () => [0, 1, 15.6]]] },
    clock: { on: calm, tags: [['Day', '#ffe14f', () => [5.8, 1.7, 0]], ['Night', '#6f86ff', () => [-5.9, 1.7, 0]]] },
    last: { shot: wide, on() { all(); }, tags: [['Senescent cell', '#ff8a5c', () => (clock > 2 ? [first3[1].x, 2, first3[1].z - 2.6] : null)]] },
    why: { shot: wide, on: all, tags: [['Damage stays', '#ff8a5c', () => [18, 1, -11]]] },
  }); job.leave = () => { calm(); key = ''; };

  // ───────────────────────── the game: hold to load, let go in the zone. Too little thins the matrix, too much kills cells
  const MAX = 18, WIDE = [3, 2.2, 1.9], RISE = [7, 10.5, 12], ALL = 12; let g, p = 0, v = 0, zone = [5, 8], held = false, wait = 0, hits = 0, total = 0, still = 0, dead = 0;
  w.home = [0, 0, 0]; w.sub = () => `${w.rounds[Math.min(w.round, 2)].name}, round ${Math.min(w.round + 1, 3)} of 3`;
  const need = () => w.rounds[Math.min(w.round, 2)].need, dots = () => { panel.querySelectorAll('.links5 i').forEach((d, i) => { d.classList.toggle('on', i < hits); d.hidden = i >= need(); }); built = 0.25 + 0.75 * Math.min(1, total / ALL); };
  const fresh = () => { const r = Math.min(w.round, 2), was = zone[0], most = 10 - WIDE[r]; let lo; do lo = R(3, most); while (Math.abs(lo - was) < 1.2); zone = [lo, lo + WIDE[r]]; v = RISE[r] * R(0.85, 1.15); p = still = 0; held = false; g.zone(...zone); }; // every step needs another pressure
  const round = () => { hits = dead = wait = 0; fresh(); dots(); hint(w.hints.ready); };
  w.begin = () => { w.focus = { x: 0, z: -1.5, w: 44, h: 38 }; w.reveal(true); w.cells.forEach((o) => { o.fed = o.dead = false; o.dim = 0.55; }); total = 0; front = -9; verb(w, 'Hold'); tell(w, 'play'); g = gauge('Pressure', 'MPa', MAX, 0, `<div class="links5" aria-hidden="true">Steps ${'<i></i>'.repeat(5)}</div>`); round(); };
  w.press = (down) => {
    if (down) { if (!wait && !held && hits < need()) { held = true; p = still = 0; hint(''); } return; }
    if (!held) return; held = false; if (p < 0.9) return hint(w.hints.ready); // a tap is not a step
    const [lo, hi] = zone;
    if (p >= lo && p <= hi) {
      hits++; total = Math.min(ALL, total + 1); dots(); wait = 0.6; send(0, 8 + total * 2.2); K.flash(1); K.kick(-4); K.ring(0, 0, w.color, 9 + total * 2, 0.8); K.burst(0, 2, 0, '#8fe3ff', 18, 8);
      if (hits === need()) { wait = 99; hint(w.hints.hit, true); scored(w, round, 2.1); } else hint(`${w.hints.hit} ${need() - hits} ${w.hints.more}`, true);
    } else if (p < lo) { hits = Math.max(0, hits - 1); total = Math.max(0, total - 1); dots(); wait = 1; S.slip(w); hint(w.hints.low); buzz(); }
    else { // the cells nearest to you die, and they do not come back
      hits = Math.max(0, hits - 2); total = Math.max(0, total - 2); dots(); wait = 1.3; S.slip(w); hint(w.hints.high); buzz(); K.kick(12); w.cells.filter((o) => !o.dead).sort((a, b) => a.d - b.d).slice(0, 2).forEach((o) => { o.dead = true; o.flash = 1.5; dead++; });
      if (dead >= 6) { wait = 99; hint(w.hints.dead); w.after(2.4, () => { w.cells.forEach((o) => (o.dead = false)); round(); }); }
    }
  };

  // ───────────────────────── the same tissue in health and disease. "Press" sends a load through it
  let mode = '', hit = 9, hard = 0, auto = 0; const squash = () => { hit = 0; hard = 0; send(1, mode === 'oa' ? 10 : mode === 'unload' ? 26 : 99); if (mode === 'healthy') built = Math.min(1, built + 0.14); };
  const BUILT = { healthy: 0.5, unload: 0.25, impact: 0.6, oa: 0.12, ra: 0.3, achondro: 0, repair: 0.7 }, GUESTS = [['lining', -15, -17.4], ['eater', -8.6, -16.2], ['tee', -2.6, -17.6], ['bee', 3.4, -16.4], ['neutro', 9.4, -17.6], ['eater', 15.4, -16.4], ['clast', -11, 18.4], ['clast', 10, 18.4]];
  const START = {
    ra() { GUESTS.forEach(([k, x, z], i) => { const o = X.bring(k, x, z + (z > 0 ? 9 : -14), i, i); Object.assign(o, { zz: z, show: 0 }); }); },
    achondro() { plateOn(); }, repair() { hole = 1; w.cells.forEach((o) => { if (inHole(o)) { o.gone = true; o.seen = false; o.show = 0; } }); },
  }, PRESS = {
    ra() { better = true; K.burst(0, 2, -14, '#7fe0ff', 40, 16); }, achondro() { better = true; K.burst(9, 2, -6, '#5dffa0', 30, 12); },
    repair() { better = true; w.cells.filter((o) => o.gone).sort((p, q) => q.z - p.z).forEach((o, i) => w.after(0.5 + i * 0.35, () => { if (mode !== 'repair') return; o.gone = false; o.seen = true; o.flash = 1.4; Sound.tone(PENTA[i % PENTA.length], 0.25, 'triangle', 0.1); })); },
  }, SHOWN = {
    oa: [['Cells in a cluster', '#ffffff', () => [-13, 1.8, -13.4]], ['Enzymes', '#ff5470', () => [11, 1.8, -10.4]], ['Crack', '#ff8a5c', () => [5, 1.2, TOP + 0.4]]], impact: [['Dead cells', '#ff8a5c', () => (hit > 0.8 && w.cells.some((o) => o.dead) ? [2, 1.8, -20] : null)]],
    ra: [['Inflamed lining', '#2ff5d0', () => (better ? null : [-11, 2, -21.4])], ['TNF', '#ff5470', () => (better ? null : [6.4, 2, -12.8])], ['Osteoclast', '#ff7447', () => (better ? null : [10, 2, 15.4])]], achondro: [['Usual growth', '#ffffff', () => [-9.6, 1.4, -14.4]], ['With achondroplasia', '#ffb03a', () => [9.6, 1.4, -14.4]], ['CNP copy', '#5dffa0', () => (better ? [17.8, 1.8, -5] : null)]], repair: [['Hole', '#ff8a5c', () => (better ? null : [2, 1.6, -13.5])], ['Your new cells', '#58b8ff', () => (better && clock > 1 ? [2, 2, -22] : null)]],
  };
  const cases = { name: w.parts[5], flow: true, shot: { x: 0, y: 0.6, z: -2.5, w: 46, h: 40, el: 1.02, drift: 0.02 }, items: w.cases.map(([key, name, text, verb, after]) => ({ key, name, text, verb, after, again: !PRESS[key], press: () => { clock = 0; (PRESS[key] || squash)(); }, tags: SHOWN[key], shot: key === 'achondro' ? tall : undefined, on() { rest(); mode = key; auto = 1.1; front = -9; hit = 9; hole = 0; w.reveal(true, true); w.cells.forEach((o) => (o.dead = false)); built = BUILT[key]; START[key]?.(); } })), enter() { w.reveal(true, true); }, leave() { mode = ''; hole = 0; rest(); w.cells.forEach((o) => { o.dead = false; o.dim = 0; }); } };
  function flare(dt, t) { // rheumatoid arthritis: cells crowd in from the lining, and stop when the signal is blocked
    F.tnf.on = !better && clock > 0.6 ? 1 : 0; GUESTS.forEach(([k], i) => { const o = X.all[k + i]; if (!o) return; const to = better ? o.zz + (o.zz > 0 ? 10 : -14) : o.zz, v = ease(better ? 0.8 : 1.3, dt); o.z = lerp(o.z, to, v); o.ox = Math.sin(t * 0.9 + i) * 0.3; o.seen = !(better && clock > 3); });
  }
  function blow() { hit = 0; hard = 1; send(1, 99); K.kick(14); Sound.tone(60, 0.7, 'triangle', 0.4, 0, 0.5); w.cells.forEach((o) => { if (o.z < -7 && Math.abs(o.x - 2) < 13 && Math.random() < 0.85) o.dead = true; }); }

  w.update = (dt, t) => {
    key = w.act === job && !w.done ? w.act.items[w.item].key : ''; const was0 = clock, bones = key === 'grow' || mode === 'achondro', far = /^(land|net|smooth|air|anchor|last|why)$/.test(key), up = w.act === you ? w.you[w.item][0] : bones ? 'grow' : far ? '' : key, play = w.act.play; let k = 0; clock += dt;
    if (w.act === job) { const was = u; u = (w.read * (key === 'land' || key === 'sense' ? 0.42 : key === 'clock' ? 0.13 : 0.2)) % 1; if (key === 'land') { k = u < 0.6 ? Math.sin((u / 0.6) * Math.PI) ** 2 : 0; if (u < was || (!was && u)) send(1, 99); } if (key === 'carry') k = step(0, 0.2, u) * (1 - step(0.88, 1, u)) * 1.3; if (key === 'sense') k = step(0.02, 0.16, u) * (1 - step(0.5, 0.75, u)); if (key === 'feed') k = 1.3 * (1 - step(0.1, 0.75, u)) * step(0, 0.05, u);
      if (key === 'message') k = step(0.1, 0.24, u) * (1 - step(0.5, 0.72, u)) * 1.2; if (key === 'smooth') k = 0.35; if (key === 'clock') { const day = step(0, 0.08, u) * (1 - step(0.46, 0.54, u)); k = day * Math.max(0, Math.sin(w.read * 5)) ** 2 * 0.8; K.flash(0.4 * day); }
      if (key === 'message' && u > 0.42 && u < 0.62) K.flash(0.5 * Math.sin(((u - 0.42) / 0.2) * Math.PI));
      if (key === 'trim') F.cut.on = F.bits.on = 1; if (key === 'last' && was0 < 1.8 && clock >= 1.8) { OLD.forEach((o) => { o.old = true; o.flash = 0.6; }); F.harmA.on = F.harmB.on = F.harmC.on = 1; Sound.tone(147, 0.5, 'triangle', 0.1); }
      if (key === 'why') { lost += dt; if (lost > 2.2) w.cells.forEach((o) => { if (Math.hypot((o.x - HURT[0]) / 9, (o.z - HURT[1]) / 6.5) < 1) o.dead = true; }); } }
    for (const q of ['message', 'smooth', 'air', 'anchor', 'clock']) amt[q] = lerp(amt[q] || 0, +(key === q), ease(4, dt)); props.forEach((f) => f(t)); if (bones) columns(dt, key === 'grow' ? 1 : better ? 0.8 : 0.4); if (mode === 'ra') flare(dt, t); if (mode === 'achondro') F.cnp.on = better ? 1 : 0; Object.values(F).forEach((f) => f.run(dt, t)); X.run(dt, t);
    open = lerp(open, +(key === 'sense'), ease(6, dt)); food = lerp(food, +(key === 'feed'), ease(5, dt)); gates.forEach((m, i) => { m.visible = open > 0.02; m.scale.setScalar(open * (0.75 + 0.6 * k * (i % 3 ? 1 : 0.45))); }); calcium(t); meal(t);
    if (up && !key) k = up === 'water' ? 0.5 - 0.5 * Math.cos(t * 1.7) : up === 'shell' ? Math.max(0, Math.sin(t * 2)) ** 2 * 0.6 : 0; const wetter = /water|carry|feed|brush/.test(up), making = up === 'fibres' || up === 'brush', spin = key === 'net';
    if (play) {
      if (wait) { wait = Math.max(0, wait - dt); if (!wait && hits < need()) { hint(''); fresh(); } } // the marker stays where you let go, so you can see it
      else if (held) { p += v * (0.6 + p * 0.06) * dt; if (p >= MAX) { p = MAX; w.press(false); } }
      else if (hits && (still += dt) > 5) { still = 2; hits--; total = Math.max(0, total - 1); dots(); S.slip(w); hint(w.hints.still); buzz(); }
      g.at(p); k = held ? (p / MAX) * 1.3 : 0;
    }
    if (mode) { if (auto && (auto -= dt) <= 0) { auto = 0; if (mode === 'impact') blow(); else if (!PRESS[mode]) squash(); } hit += dt; const long = hard ? 0.45 : 1.3; k = hit < long ? Math.sin((hit / long) * Math.PI) ** 2 * (hard ? 2.4 : 1) : 0; }
    load = lerp(load, k, ease(play ? 14 : 20, dt)); thin = lerp(thin, +(mode === 'unload'), ease(1.6, dt)); sick = lerp(sick, mode === 'oa' ? 1 : mode === 'ra' && !better && clock > 1.6 ? 0.8 : mode === 'ra' ? 0.15 : 0, ease(1.6, dt)); crack = lerp(crack, mode === 'oa' ? 1 : mode === 'ra' ? (better || clock > 3 ? 0.75 : 0) : lost > 2.6 ? 0.8 : 0, ease(1.4, dt)); hole = mode === 'repair' ? lerp(hole, better ? 0 : 1, ease(better ? 0.7 : 6, dt)) : 0; travel(dt);
    wet = lerp(wet, bones || key === 'air' ? 0 : wetter ? 1 : up ? 0.12 : mode === 'oa' || mode === 'unload' ? 0.35 : 0.6, ease(3, dt)); shown = lerp(shown, bones ? 0 : spin ? 1.25 : making ? 1 : up ? 0.22 : 0.62, ease(3, dt));
    looks.forEach((u, i) => { u.uP.value = load; u.uThin.value = thin; u.uFront.value = front; u.uFlat.value = flat; u.uFade.value = fade; u.uCrack.value = crack; u.uHole.value = hole; u.uK.value = shown * (i ? 1 : 0.62 - sick * 0.2); }); collagen.geometry.setDrawRange(0, spin ? 2 * Math.floor(NET * clamp(w.read * 0.16, 0, 1)) : Infinity); aggrecan.geometry.setDrawRange(0, Math.floor(NB * (bones || spin ? 0 : key === 'trim' ? 0.17 * (0.62 + 0.38 * Math.sin(w.read * 1.1 + 1.4)) : up ? (making ? Math.min(1, 0.15 + w.read * (key ? 0.22 : 0.5)) * 0.17 : 0.17) : far ? 0.5 : built)) * BR * 2);
    plate.position.z = (TOP - 3) * (1 - thin * 0.34) + (1 - load) * -2.2 + load * 1.2; bone.position.z = (BONE + 2.4) * (1 - thin * 0.34); plate.position.x = Math.sin(t * 1.3) * 3.4 * near01('smooth'); plate.visible = !up; bone.visible = !up || bones; if (bones) bone.position.z = 16.4; shell.visible = !bones; tide.material.opacity = 0.9 * near01('anchor'); tide.visible = near01('anchor') > 0.02; rim.material.opacity = hole; rim.visible = hole > 0.02; plate.material.uniforms.uFlash.value = Math.min(0.6, load * 0.35);
    shell.material.uniforms.uFlash.value = up === 'shell' ? 0.1 + 0.14 * Math.sin(t * 4) : key === 'sense' ? 0 : front >= 0 && !flat ? Math.max(0, 0.8 - front * 0.06) : 0; shell.material.uniforms.uRim.value = 0.8 - open * 0.62; shell.material.uniforms.uFill.value = 0.05 * (1 - open); shell.scale.set(1 + load * 0.04, 1, 1 - load * 0.07);
    for (const o of w.cells) { const pull = o.pull && sick > 0.01 ? sick : 0; o.ox = pull ? o.pull[0] * pull : 0; o.oz = (pull ? o.pull[1] * pull : 0) - o.z * thin * 0.34 + (o.z < 0 ? -o.z * 0.07 * load : 0); o.swell = lerp(o.swell || 0, +(key === 'anchor' && o.z > 15), ease(3, dt)); if (o.sx) { o.sx0 ??= o.sx; o.sz0 ??= o.sz; o.sx = o.sx0 * (1 + 0.28 * o.swell); o.sz = o.sz0 * (1 + 0.4 * o.swell); } if (play || mode || far) { o.dim = lerp(o.dim, o.dead ? 0.9 : o.old ? 0.6 : spin ? 0.55 : play && !o.fed ? 0.55 : mode === 'unload' ? 0.45 : mode === 'oa' ? 0.25 : 0, ease(o.dead ? 5 : 3, dt)); o.lit = lerp(o.lit, play && o.fed ? 0.05 : 0, ease(3, dt)); } }
    rifts.visible = crack > 0.01; rifts.material.opacity = crack * 0.95; rifts.scale.set(1, 1, 1 - load * 0.05);
    water(t); enzyme(t);
  };
  w.peek = () => ({ p, v, hits, need: need(), zone, wait, held, dead }); // for automated checks
  w.acts = [first, cells, you, job, { name: w.parts[4], play: true, flow: true, leave() { held = false; w.cells.forEach((o) => { o.lit = 0; o.fed = o.dead = false; }); w.reveal(true, true); } }, cases];
}
