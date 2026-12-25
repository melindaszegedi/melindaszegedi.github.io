// The knee: a joint that walks, its cells, you and your matrix, one step from load to repair, the game, then what happens without load or with too much.
import * as THREE from 'three';
import { knee, grow } from '../shapes.js?v=4';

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
  const cells = S.lineup(w, {
    chondro: ['chondro', 1.6, 0, (o, s) => { const g = brushes(16, (i) => { const a = i * 2.4, r = 2.9 + (i % 3) * 0.9; return [o.x + Math.cos(a) * r * 1.1, o.z + Math.sin(a) * r * 0.85, a + 1]; }); s.add(g); return (t) => g.geometry.setDrawRange(0, Math.floor(clamp(((t * 0.3) % 1.4) * 1, 0, 1) * 16) * BR * 2); }],
    osteocyte: [() => grow(K, 'osteocyte', '#fff0b8'), 1.6, 0, (o, s) => { const rings = [1, 1.35, 1.7].map((k) => { const m = new THREE.Mesh(new THREE.TorusGeometry(2.5 * k, 0.045, 6, 80), stain('#fff0b8', { fill: 0.5, rim: 0.4 })); m.rotation.x = Math.PI / 2; m.scale.y = 0.72; m.position.set(o.x, 0.6, o.z); s.add(m); return m; }); return (t) => { const q = Math.max(0, Math.sin(t * 2.6)) ** 2; rings.forEach((m, i) => { m.scale.set(1 - q * 0.05, 0.72 - q * 0.05, 1); m.material.uniforms.uFlash.value = q * 0.5 * (1 - i * 0.25); }); o.sq = q * 0.05; }; }],
    osteoclast: [() => grow(K, 'osteoclast', '#ff7447'), 1.35, 0, (o, s) => { o.y = 0.55; slab(o, s, 0.3); return motes(s, 26, '#fff0b8', (i, t, q) => { const u = (t * 0.5 + i * 0.37) % 1, a = i * 2.4, r = 2.1 + (i % 4) * 0.4; q.x = o.x + Math.cos(a) * r; q.z = o.z + 0.3 + Math.sin(a) * r * 0.72; q.y = 0.8 + u * 2.6; q.s = Math.sin(u * Math.PI) * 0.8; }, 0.15); }],
    synovial: [() => grow(K, 'synovial', '#2ff5d0'), 1.6, 0, away('#b8fff0', 34, 0.16, 0.17)],
    macrophage: ['macrophage', 1.5, 0, S.eat],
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
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uC: { value: new THREE.Color(color) }, uK: { value: 0.5 }, uP: { value: 0 }, uThin: { value: 0 }, uFront: { value: -9 }, uFlat: { value: 0 }, uFade: { value: 99 }, uCrack: { value: 0 } },
      vertexShader: `uniform float uP, uThin, uFront, uFlat, uFade, uCrack; varying float vK;
        float gap(vec3 p, float x, float deep){ return smoothstep(1.5, .4, abs(p.x - x - sin(p.z * .8 + x) * .8)) * smoothstep(deep + 1.5, deep - 1., p.z); }
        void main(){ vec3 p = position; float d = mix(length(p.xz), p.z + 22., uFlat), e = (d - uFront) / 1.7;
          vK = (.55 + exp(-e * e) * 1.9 * smoothstep(uFade + 5., uFade - 3., d)) * (1. - uCrack * min(1., gap(p, -9., -4.) + gap(p, 5., -8.) + gap(p, 15., -1.)));
          p.z *= 1. - .34 * uThin; if (p.z < 0.) p.z *= 1. - .07 * uP; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
      fragmentShader: 'uniform vec3 uC; uniform float uK; varying float vK; void main(){ gl_FragColor = vec4(uC * vK * uK, 1.); }' });
    return m;
  }
  const collagen = new THREE.LineSegments(net, matrix('#8fb8ff')); collagen.frustumCulled = false; w.scene.add(collagen);
  const NB = 74, near = Array.from({ length: 12 }, (_, i) => [Math.cos(i * 0.5236 + 0.2) * (5 + (i % 2) * 1.5), Math.sin(i * 0.5236 + 0.2) * (3.8 + (i % 2) * 1.1), R(0, TAU)]), aggrecan = brushes(NB, (i) => near[i] || [R(-21, 21), R(-18, 18), R(0, TAU)]); w.scene.add(aggrecan); const looks = [collagen.material.uniforms, aggrecan.material.uniforms];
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
  const you = { name: w.parts[2], steps: true, shot: { x: 0, y: 1.6, z: 0, w: 15, h: 9, el: 0.95 }, items: w.you.map(([key, name, text]) => ({ key, name, text })), enter() { w.reveal(false); front = -9; } };
  Object.assign(you.items[0], { at: () => [-3, 3.6, -1.6] }); Object.assign(you.items[1], { at: () => [5, 1.4, -3.4] }); Object.assign(you.items[2], { at: () => [-5.6, 1.4, 2.6] });

  // ───────────────────────── one step: the load comes, the water carries it, you feel it, you build, the water comes back
  const step = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); }, wide = { x: 0, y: 0.6, z: -1.5, w: 50, h: 47, el: 1.02, drift: 0.02 }, HURT = [2, -11.5];
  let key = '', u = 0, open = 0, food = 0, lost = 0;
  const gates = Array.from({ length: 9 }, (_, i) => { const a = i * 0.7 + 0.2, m = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.1, 8, 20), stain(i % 3 ? '#46ff8f' : '#ff8f3d', { fill: 0.5, rim: 0.5 })); m.rotation.set(-0.6, 0, 0); m.position.set(Math.cos(a) * 2.7, 2.6, Math.sin(a) * 2.3); m.scale.setScalar(0); w.scene.add(m); return m; });
  const calcium = motes(w.scene, 54, '#46ff8f', (i, t, q) => { const a = (i % 9) * 0.7 + 0.2, v = clamp((u - 0.12 - (i % 6) * 0.05) / 0.34, 0, 1), r = lerp(4.6, 0.9 + (i % 5) * 0.25, v), f = Math.min(1, Math.abs(r - 2.6) + 0.15) * 0.4; q.x = Math.cos(a) * r * 1.05 + Math.sin(i * 2.4) * f; q.z = Math.sin(a) * r * 0.9 + Math.cos(i * 2.4) * f; q.y = 2.8; q.s = open * step(0, 0.15, v) * (1 - step(0.8, 1, u)); }, 0.13);
  const meal = motes(w.scene, 40, '#ff9adf', (i, t, q) => { const v = (t * 0.16 + i * 0.7549) % 1, a = i * 2.4, r = lerp(8.4, 1.6, v); q.x = Math.cos(a) * r * 1.05; q.z = Math.sin(a) * r * 0.7; q.y = 1.7; q.s = food * Math.sin(v * Math.PI); }, 0.15);
  const calm = () => { if (lost) w.cells.forEach((o) => { o.dead = false; o.dim = 0; }); lost = 0; front = -9; w.reveal(false); }, all = () => { lost = 0; front = -9; u = 0; w.reveal(true); };
  const job = S.job(w, you.shot, {
    land: { shot: wide, on: all, tags: [['Joint surface', '#ffffff', () => [-13, 1, TOP - 2.2]], ['Bone', '#fff0b8', () => [-13, 1, BONE + 3]]] }, carry: { on: calm, tags: [['Water', '#7fd4ff', () => [5.6, 1.4, 3.4]]] }, sense: { on: calm, tags: [['Ca²⁺', '#46ff8f', () => [-5, 2, 2.6]], ['TRPV4', '#46ff8f', () => [4.5, 2, -1.4]], ['PIEZO1', '#ff8f3d', () => [4.4, 2, 2.6]]] },
    build: { on: calm, tags: [['Aggrecan', '#ffd76a', () => [5.6, 1.4, 3]], ['Collagen', '#8fb8ff', () => [-5.4, 1.4, -3]]] }, feed: { on: calm, tags: [['Nutrients', '#ff9adf', () => [5.4, 1.4, 3.6]], ['Water', '#7fd4ff', () => [-5.6, 1.4, 3.6]]] }, why: { shot: wide, on: all, tags: [['Damage stays', '#ff8a5c', () => [18, 1, -11]]] },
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
    } else if (p < lo) { hits = Math.max(0, hits - 1); total = Math.max(0, total - 1); dots(); wait = 1; hint(w.hints.low); buzz(); }
    else { // the cells nearest to you die, and they do not come back
      hits = Math.max(0, hits - 2); total = Math.max(0, total - 2); dots(); wait = 1.3; hint(w.hints.high); buzz(); K.kick(12); w.cells.filter((o) => !o.dead).sort((a, b) => a.d - b.d).slice(0, 2).forEach((o) => { o.dead = true; o.flash = 1.5; dead++; });
      if (dead >= 6) { wait = 99; hint(w.hints.dead); w.after(2.4, () => { w.cells.forEach((o) => (o.dead = false)); round(); }); }
    }
  };

  // ───────────────────────── the same tissue in health and disease. "Press" sends a load through it
  let mode = '', hit = 9, hard = 0, auto = 0; const squash = () => { hit = 0; hard = 0; send(1, mode === 'oa' ? 10 : mode === 'unload' ? 26 : 99); if (mode === 'healthy') built = Math.min(1, built + 0.14); };
  const cases = { name: w.parts[5], steps: true, flow: true, shot: { x: 0, y: 0.6, z: -2.5, w: 46, h: 40, el: 1.02, drift: 0.02 }, items: w.cases.map(([key, name, text, verb]) => ({ key, name, text, verb, again: true, press: squash, on() { mode = key; auto = 1.1; front = -9; hit = 9; w.cells.forEach((o) => (o.dead = false)); built = { healthy: 0.5, unload: 0.25, impact: 0.6, oa: 0.12 }[key]; } })), enter() { w.reveal(true, true); }, leave() { mode = ''; w.cells.forEach((o) => { o.dead = false; o.dim = 0; }); } };
  function blow() { hit = 0; hard = 1; send(1, 99); K.kick(14); Sound.tone(60, 0.7, 'triangle', 0.4, 0, 0.5); w.cells.forEach((o) => { if (o.z < -7 && Math.abs(o.x - 2) < 13 && Math.random() < 0.85) o.dead = true; }); }

  w.update = (dt, t) => {
    key = w.act === job && !w.done ? w.act.items[w.item].key : ''; const far = key === 'land' || key === 'why', up = w.act === you ? w.you[w.item][0] : far ? '' : key, play = w.act.play; let k = 0;
    if (w.act === job) { const was = u; u = (w.read * (key === 'land' || key === 'sense' ? 0.42 : 0.2)) % 1; if (key === 'land') { k = u < 0.6 ? Math.sin((u / 0.6) * Math.PI) ** 2 : 0; if (u < was || (!was && u)) send(1, 99); } if (key === 'carry') k = step(0, 0.2, u) * (1 - step(0.88, 1, u)) * 1.3; if (key === 'sense') k = step(0.02, 0.16, u) * (1 - step(0.5, 0.75, u)); if (key === 'feed') k = 1.3 * (1 - step(0.1, 0.75, u)) * step(0, 0.05, u);
      if (key === 'why') { lost += dt; if (lost > 2.2) w.cells.forEach((o) => { if (Math.hypot((o.x - HURT[0]) / 9, (o.z - HURT[1]) / 6.5) < 1) o.dead = true; }); } }
    open = lerp(open, +(key === 'sense'), ease(6, dt)); food = lerp(food, +(key === 'feed'), ease(5, dt)); gates.forEach((m, i) => { m.visible = open > 0.02; m.scale.setScalar(open * (0.75 + 0.6 * k * (i % 3 ? 1 : 0.45))); }); calcium(t); meal(t);
    if (up && !key) k = up === 'water' ? 0.5 - 0.5 * Math.cos(t * 1.7) : up === 'shell' ? Math.max(0, Math.sin(t * 2)) ** 2 * 0.6 : 0; const wetter = /water|carry|feed/.test(up), making = up === 'fibres' || up === 'build';
    if (play) {
      if (wait) { wait = Math.max(0, wait - dt); if (!wait && hits < need()) { hint(''); fresh(); } } // the marker stays where you let go, so you can see it
      else if (held) { p += v * (0.6 + p * 0.06) * dt; if (p >= MAX) { p = MAX; w.press(false); } }
      else if (hits && (still += dt) > 5) { still = 2; hits--; total = Math.max(0, total - 1); dots(); hint(w.hints.still); buzz(); }
      g.at(p); k = held ? (p / MAX) * 1.3 : 0;
    }
    if (mode) { if (auto && (auto -= dt) <= 0) { auto = 0; mode === 'impact' ? blow() : squash(); } hit += dt; const long = hard ? 0.45 : 1.3; k = hit < long ? Math.sin((hit / long) * Math.PI) ** 2 * (hard ? 2.4 : 1) : 0; }
    load = lerp(load, k, ease(play ? 14 : 20, dt)); thin = lerp(thin, +(mode === 'unload'), ease(1.6, dt)); sick = lerp(sick, +(mode === 'oa'), ease(1.6, dt)); crack = lerp(crack, mode === 'oa' ? 1 : lost > 2.6 ? 0.8 : 0, ease(1.4, dt)); travel(dt);
    wet = lerp(wet, wetter ? 1 : up ? 0.12 : mode === 'oa' || mode === 'unload' ? 0.35 : 0.6, ease(3, dt)); shown = lerp(shown, making ? 1 : up ? 0.22 : 0.62, ease(3, dt));
    looks.forEach((u, i) => { u.uP.value = load; u.uThin.value = thin; u.uFront.value = front; u.uFlat.value = flat; u.uFade.value = fade; u.uCrack.value = crack; u.uK.value = shown * (i ? 1 : 0.62 - sick * 0.2); }); aggrecan.geometry.setDrawRange(0, Math.floor(NB * (up ? (making ? Math.min(1, 0.15 + w.read * (key ? 0.22 : 0.5)) * 0.17 : 0.17) : far ? 0.5 : built)) * BR * 2);
    plate.position.z = (TOP - 3) * (1 - thin * 0.34) + (1 - load) * -2.2 + load * 1.2; bone.position.z = (BONE + 2.4) * (1 - thin * 0.34); plate.visible = bone.visible = !up; plate.material.uniforms.uFlash.value = Math.min(0.6, load * 0.35);
    shell.material.uniforms.uFlash.value = up === 'shell' ? 0.1 + 0.14 * Math.sin(t * 4) : key === 'sense' ? 0 : front >= 0 && !flat ? Math.max(0, 0.8 - front * 0.06) : 0; shell.material.uniforms.uRim.value = 0.8 - open * 0.62; shell.material.uniforms.uFill.value = 0.05 * (1 - open); shell.scale.set(1 + load * 0.04, 1, 1 - load * 0.07);
    for (const o of w.cells) { const pull = o.pull && sick > 0.01 ? sick : 0; o.ox = pull ? o.pull[0] * pull : 0; o.oz = (pull ? o.pull[1] * pull : 0) - o.z * thin * 0.34 + (o.z < 0 ? -o.z * 0.07 * load : 0); if (play || mode || far) { o.dim = lerp(o.dim, o.dead ? 0.9 : play && !o.fed ? 0.55 : mode === 'unload' ? 0.45 : mode === 'oa' ? 0.25 : 0, ease(o.dead ? 5 : 3, dt)); o.lit = lerp(o.lit, play && o.fed ? 0.05 : 0, ease(3, dt)); } }
    rifts.visible = crack > 0.01; rifts.material.opacity = crack * 0.95; rifts.scale.set(1, 1, 1 - load * 0.05);
    water(t); enzyme(t);
  };
  w.peek = () => ({ p, v, hits, need: need(), zone, wait, held, dead }); // for automated checks
  w.acts = [first, cells, you, job, { name: w.parts[4], play: true, flow: true, leave() { held = false; w.cells.forEach((o) => { o.lit = 0; o.fed = o.dead = false; }); w.reveal(true, true); } }, cases];
}
