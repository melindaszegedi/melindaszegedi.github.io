// The germinal centre: the lymph node with its bright spots, the cells, you and your antibody, one antibody step by step, the game "better every round", then what happens when B cells err or are missing.
import * as THREE from 'three';
import { lymphnode, grow } from '../shapes.js?v=3';
import { crowd, hex, step, stream, flock, chase, tinted, PIN } from './arena.js?v=1';

export default function (w, K, S) {
  const { P, Sound, PENTA, R, TAU, clamp, lerp, ease, stain } = K, { panel, tell, hint, verb, buzz, scored, motes, pick } = S, { hypot, sin, cos, PI } = Math, VIRUS = '#ff5c7a', PART = '#ffe14f';

  // ───────────────────────── the organ: a lymph node at work
  const first = { name: w.parts[0], text: w.organ, shot: { x: 0, y: 0.1, z: 0, w: 8.4, h: 7.4, el: 0.12, az: 0.15, turn: true }, build() {
    const s = (first.scene = S.stage(w, { floor: false })), m = lymphnode(), g = new THREE.Group(), add = (geo, c, o) => g.add(new THREE.Mesh(geo, stain(c, o))); s.add(g); add(m.shell, '#19ffb2', { fill: 0.02, rim: 0.7, pow: 2.2 }); m.into.forEach((q) => add(q, '#bfe9ff', { fill: 0.04, rim: 0.6 })); add(m.out, '#bfe9ff', { fill: 0.05, rim: 0.6 });
    const spots = m.spots.map(([x, y, z, r], i) => { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 3), stain(w.color, { fill: 0.12, rim: 0.9, pow: 1.5 })); b.position.set(x, y, z); g.add(b); return b; });
    const busy = motes(g, 140, w.color, (i, t, q) => { const [x, y, z, r] = m.spots[i % 7], a = i * 2.4 + t * (i % 2 ? 0.9 : -0.7), k = r * (0.25 + 0.6 * ((i * 0.618) % 1)); q.x = x + cos(a) * k; q.y = y + sin(a) * k * 0.9; q.z = z + sin(a * 1.3 + i) * k * 0.7; q.s = 0.8 + 0.4 * sin(t * 2 + i); }, 0.055);
    first.update = (dt, t) => { spots.forEach((b, i) => { b.material.uniforms.uFlash.value = 0.12 + 0.12 * sin(t * 1.7 + i); b.scale.setScalar(1 + 0.05 * sin(t * 1.7 + i)); }); busy(t); };
  } };

  // ───────────────────────── its cells
  const out = (color, n, size, r = 3.2) => (o, s) => motes(s, n, color, (i, t, q) => { const v = (t * 0.24 + i / n) % 1, a = i * 2.4; q.x = o.x + cos(a) * (1.3 + v * r); q.z = o.z + sin(a) * (1.3 + v * r) * 0.85; q.y = 1.3 + sin(v * PI) * 0.7; q.s = sin(v * PI); }, size);
  const cells = S.lineup(w, {
    bcell: ['bcell', 1.75, 0, (o, s) => { const f = flock(K, s, 9, '#ffd75e', (i, t, q) => { const a = (i / 9) * TAU + t * 0.2; q.x = o.x + cos(a) * 2.6; q.z = o.z + sin(a) * 2.2; q.y = 1.4; q.a = -a - PI / 2; q.tilt = 0; }, 1); f.m.visible = true; return f; }], helper: [tinted(K, 'tcell', '#46d9ff'), 1.75, 0, out('#5dffa0', 22, 0.17)],
    fdc: [() => grow(K, 'fdc', '#c9d2ff'), 1.5, 0, (o, s) => motes(s, 18, PART, (i, t, q) => { const a = (i / 18) * TAU, r = 1.6 + (i % 3) * 0.75; q.x = o.x + cos(a) * r; q.z = o.z + sin(a) * r; q.y = 1.2; q.s = 1 + 0.25 * sin(t * 3 + i); }, 0.18)], macrophage: ['macrophage', 1.5, 0, S.eat],
    plasma: [() => grow(K, 'plasma', '#ff9ad5'), 1.8, 0, (o, s) => { const f = flock(K, s, 26, '#ffd75e', (i, t, q) => { const v = (t * 0.34 + i / 26) % 1, a = i * 2.4; q.x = o.x + cos(a) * (1.5 + v * 3.4); q.z = o.z + sin(a) * (1.5 + v * 3.4) * 0.85; q.y = 1.5; q.s = sin(v * PI); q.a = a + t; }, 0.85); f.m.visible = true; return f; }],
  });

  // ───────────────────────── the tissue: a follicular dendritic cell with pieces of the virus, helpers, and other B cells
  const FX = 11, holder = S.cell(w.scene, grow(K, 'fdc', '#c9d2ff'), FX, -1, 0, 2.6), helper = S.cell(w.scene, tinted(K, 'tcell', '#46d9ff')(), -9, -4, 0, 1.6), eater = S.cell(w.scene, K.cloneCell('macrophage'), -2, 11, 0, 1.4); w.cells.push(holder, helper, eater);
  const kin = Array.from({ length: 10 }, (_, i) => { const o = S.cell(w.scene, K.cloneCell('bcell'), 0, 0, R(0, TAU), 1.25); o.seen = false; o.show = 0; return o; }), HUES = ['#ffb52e', '#ff7a4d', '#ffe14f', '#ff5ca8', '#b6ff5c', '#ff9ad5'], hue = (o, c) => o.mats[0].uniforms.uColor.value.set(c), hideKin = () => kin.forEach((o) => { o.seen = false; o.dim = o.lit = 0; });
  const bait = motes(w.scene, 34, PART, (i, t, q) => { const a = i * 2.39996, r = 1.8 + (i % 5) * 1.05; q.x = holder.x + cos(a) * r; q.z = holder.z + sin(a) * r; q.y = 2.2 + 0.2 * sin(t * 2 + i); q.s = holder.show * (1 + 0.2 * sin(t * 3 + i)); }, 0.24), C = crowd(w, K, 40, ['viral', 'mhc', 'self', 'ab']);
  let rim = 0, rimTo = 0, pour = 0, pourTo = 0; const mine = flock(K, w.scene, 12, '#ffd75e', (i, t, q) => { const a = (i / 12) * TAU + t * 0.12; q.x = P.x + cos(a) * 2.35; q.z = P.z + sin(a) * 2.35; q.y = 1.6; q.a = -a - PI / 2; q.s = rim; }, 1.05), river = flock(K, w.scene, 90, '#ffd75e', (i, t, q) => { const v = (t * 0.15 + i * 0.7549) % 1, a = i * 2.4; q.x = P.x + cos(a) * (2 + v * 20); q.z = P.z + sin(a) * (2 + v * 15); q.y = 1.8 + sin(i) * 0.5; q.a = a + t; q.s = pour * Math.min(1, v * 6, (1 - v) * 5); }, 1.2);
  const catchIt = stream(K, S, w.scene, 22, PART, { speed: 0.35, wide: 1.4, size: 0.2 }), sparks = stream(K, S, w.scene, 26, '#ffffff', { speed: 0.7, r0: 0.1, r1: 1, from: [0, 1.9, 0], size: 0.11 }), help = stream(K, S, w.scene, 24, '#5dffa0', { speed: 0.6, wide: 1 }), bits = stream(K, S, w.scene, 12, PIN.mhc, { speed: 0.05, r0: 1.9, r1: 2.1, from: [0, 1.5, 0], size: 0.18 });

  // ───────────────────────── you, up close
  const you = { name: w.parts[2], steps: true, shot: { x: 0, y: 1, z: 0, w: 12, h: 8.4, el: 0.8 }, items: w.you.map(([key, name, text]) => ({ key, name, text })), enter() { w.reveal(false); C.clear(); hideKin(); }, leave() { rimTo = 0; sparks.on = bits.on = 0; } };
  Object.assign(you.items[0], { at: () => [4, 1, 1.8] }); Object.assign(you.items[1], { at: () => [0, 2, -3.4] }); Object.assign(you.items[2], { at: () => [-3.8, 1.5, 1] });

  // ───────────────────────── one antibody, step by step
  let key = '', clock = 0; const near = { x: 1, y: 1, z: 0, w: 24, h: 14, el: 0.86, drift: 0.02 }, both = { x: 4, y: 1, z: 0, w: 32, h: 19, el: 0.9, drift: 0.02 }, wide = { x: 0, y: 1, z: 0, w: 46, h: 29, el: 0.95, drift: 0.02 };
  const job = S.job(w, both, {
    meet: { shot: { ...near, x: -1 }, tags: [['Piece of the virus', PART, () => [5, 2, -3.4]], ['Helper T cell', '#46d9ff', () => [helper.x, 2, helper.z - 3]]] }, mutate: { shot: near }, test: { tags: [['Follicular dendritic cell', '#c9d2ff', () => [FX, 2, -7]]] }, lose: { tags: [['Macrophage', '#ff7447', () => [eater.x - 3.6, 2, eater.z]]] }, plasma: { tags: [['Antibodies', '#ffd75e', () => [7, 2, -5]]] }, why: { shot: wide },
  });
  job.items.forEach((it) => (it.on = () => { key = it.key; clock = 0; w.hold = { x: 0, z: 0, h: 0 }; C.clear(); hideKin(); Object.assign(eater, { x: -2, z: 11 }); Object.assign(helper, { x: -9, z: -4 }); for (const [o, on] of [[holder, key === 'test' || key === 'lose'], [helper, key === 'meet' || key === 'test'], [eater, key === 'lose']]) { o.seen = on; if (!on) o.show = 0; } if (key === 'why') hex(9.6, 28).filter(([x, z]) => hypot(x, z) > 7).forEach(([x, z]) => C.add({ x, z, r: 2.2, pins: { mhc: 0.7, self: 0.7 } })); }));
  job.enter = () => { w.reveal(false, true); }; job.leave = () => { key = ''; rimTo = pourTo = 0; [catchIt, help, sparks].forEach((s) => (s.on = 0)); hideKin(); C.clear(); };
  function lesson(dt, t) {
    clock += dt; const c = clock; rimTo = key === 'plasma' || key === 'why' ? 0 : 1; pourTo = key === 'plasma' || key === 'why' ? 1 : 0; catchIt.on = key === 'meet' ? 1 : 0; catchIt.from = [7, 1.7, -2]; catchIt.to = [1.6, 1.7, -0.4]; sparks.on = key === 'mutate' ? 1 : 0; help.on = (key === 'meet' && c > 2.4) || (key === 'test' && c > 4) ? 1 : 0; help.from = [helper.x + 1, 1.6, helper.z]; help.to = [-1.4, 1.6, -0.6];
    if (key === 'meet') { helper.x = lerp(helper.x, -4.6, ease(1.1, dt)); helper.z = lerp(helper.z, -1.6, ease(1.1, dt)); }
    if (key === 'mutate') { const n = Math.min(6, Math.max(0, Math.floor((c - 0.8) / 0.55))); kin.slice(0, 6).forEach((o, i) => { if (i < n && !o.seen) { o.seen = true; o.x = o.z = 0; hue(o, HUES[i]); o.flash = 1; K.kick(4); } const a = (i / 6) * TAU + 0.3; o.x = lerp(o.x, cos(a) * 6.6, ease(2, dt)); o.z = lerp(o.z, sin(a) * 4.8, ease(2, dt)); }); K.flash(0.12); if (c > 9) { hideKin(); clock = 0; } }
    if (key === 'test') { const k = step(0.4, 2.2, c); w.hold = { x: lerp(0, FX - 6, k), z: -0.6 * k, h: 0 }; helper.x = lerp(helper.x, c > 3 ? FX - 9.4 : -9, ease(1.4, dt)); helper.z = lerp(helper.z, c > 3 ? 1.6 : -4, ease(1.4, dt)); help.to = [P.x - 1, 1.6, P.z]; if (k === 1) K.flash(0.2 + (c > 4 ? 0.25 : 0)); }
    if (key === 'lose') { w.hold = { x: FX - 6, z: -0.6, h: 0 }; kin.slice(0, 5).forEach((o, i) => { if (c < 0.2) { hue(o, HUES[i + 1]); o.x = -9 + i * 3; o.z = 4 + sin(i * 2) * 2.4; o.seen = true; } }); const i = Math.floor((c - 1.6) / 1.5); kin.slice(0, 5).forEach((o, j) => { o.dim = lerp(o.dim, c > 0.8 ? 0.6 : 0, ease(2, dt)); if (j === i) { eater.x = lerp(eater.x, o.x, ease(3, dt)); eater.z = lerp(eater.z, o.z + 1, ease(3, dt)); } if (j < i && o.seen) { o.seen = false; eater.flash = 0.8; K.burst(o.x, 1.6, o.z, '#ffb52e', 8, 5); } }); K.flash(0.25); if (c > 11) clock = 0; }
    if (key === 'why') C.list.forEach((q) => (q.lit = 0.12 + 0.1 * sin(t * 1.6 - hypot(q.x, q.z) * 0.25)));
  }

  // ───────────────────────── the game, part one: keep the receptor that fits the virus best
  const ERR = [[0.5, 0.85, 1.25], [0.28, 0.55, 0.9], [0.05, 0.24, 0.5]], STICK = [0.45, 0.7, 0.95], FALL = [0.3, 0.1, 0]; let stage = '', spike = [], fit = [], order = [], held = false;
  const COL = 5, X = 150, line = (h) => { const p = h.map((v, i) => [(i / (COL - 1)) * X, v]); let d = `L${p[0][0]} ${p[0][1].toFixed(1)}`; for (let i = 1; i < COL; i++) { const mx = (p[i - 1][0] + p[i][0]) / 2; d += ` C${mx} ${p[i - 1][1].toFixed(1)} ${mx} ${p[i][1].toFixed(1)} ${p[i][0]} ${p[i][1].toFixed(1)}`; } return d; };
  const art = (gap) => `<svg viewBox="-2 -2 154 108" aria-hidden="true"><path class="spike" d="M0 104 ${line(spike)} L${X} 104 Z"/><path class="pocket" d="M0 0 ${line(spike.map((v, i) => v - 3 - gap[i]))} L${X} 0 Z"/></svg>`;
  function choose() {
    stage = 'pick'; verb(w); held = false; spike = Array.from({ length: COL }, (_, i) => 62 + (i % 2 ? -1 : 1) * R(6, 18)); order = [0, 1, 2].sort(() => Math.random() - 0.5); fit = order.map((k) => Array.from({ length: COL }, () => ERR[w.round][k] * R(16, 40)));
    tell(w, 'pick'); panel.innerHTML = `<div class="trio">${fit.map((g, i) => `<button data-i="${i}" aria-label="Receptor ${i + 1}">${art(g)}<kbd>${i + 1}</kbd></button>`).join('')}</div>${`<div class="key"><span style="--k:#ffb52e"><i></i>Your receptor</span><span style="--k:${VIRUS}"><i></i>The virus</span></div>`}<p class="hint" role="status"></p>`; panel.hidden = false; K.measure(); hint(w.hints.pick);
    panel.querySelectorAll('.trio button').forEach((b) => (b.onclick = () => { take(+b.dataset.i); K.focus(); }));
    rimTo = 1; pourTo = 0; w.reveal(true); hideKin(); order.forEach((k, i) => { const o = kin[i]; o.x = -8 + i * 8; o.z = 7.5; o.seen = true; o.flash = 0.6; hue(o, HUES[(i + w.round * 2) % HUES.length]); });
  }
  function take(i) {
    if (stage !== 'pick' || K.busy()) return; const b = panel.querySelectorAll('.trio button')[i], k = order[i], o = kin[i]; if (!b || b.disabled) return;
    if (k) { b.disabled = true; buzz(); o.dim = 0.7; eater.t = o; w.after(1.1, () => { if (o.dim > 0.3) { o.seen = false; eater.flash = 1; K.burst(o.x, 1.6, o.z, '#ffb52e', 10, 6); } }); return hint(k === 1 ? w.hints.ok : w.hints.worse); }
    stage = 'kept'; b.classList.add('yes'); panel.querySelectorAll('.trio button').forEach((q) => q !== b && (q.disabled = true)); hint(w.hints.best, true); o.flash = 1.4; Sound.tone(PENTA[w.round * 2] / 2, 0.5, 'triangle', 0.15); K.kick(8); K.flash(1); help.from = [helper.x, 1.6, helper.z]; help.to = [o.x, 1.6, o.z]; help.on = 1;
    for (let j = 3; j < 10; j++) w.after(0.5 + (j - 3) * 0.16, () => { const a = j * 2.4; Object.assign(kin[j], { x: o.x + cos(a) * 3.6, z: o.z + sin(a) * 2.6, seen: true, flash: 0.8 }); hue(kin[j], HUES[(i + w.round * 2) % HUES.length]); }); w.after(2.6, () => { help.on = 0; K.cut(shoot); });
  }

  // ───────────────────────── part two, zoomed in to the size of a virus: cover each one before it reaches the cells
  const zoom = S.stage(w, { size: 46 }), VN = 12, MAXY = 220, spiky = (() => { const g = new THREE.Group(), ball = new THREE.IcosahedronGeometry(1, 3), n = 26, stem = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.05, 0.4, 6).translate(0, 1.12, 0), stain(VIRUS, { fill: 0.4, rim: 0.6 }), n), head = new THREE.InstancedMesh(new THREE.SphereGeometry(0.14, 8, 6).scale(1.2, 0.8, 1.2).translate(0, 1.36, 0), stain('#ff9db0', { fill: 0.7, rim: 0.7 }), n), up = new THREE.Vector3(0, 1, 0), m = new THREE.Matrix4(); for (let i = 0; i < n; i++) { const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), v = new THREE.Vector3(cos(i * 2.4) * r, y, sin(i * 2.4) * r); m.makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(up, v)); stem.setMatrixAt(i, m); head.setMatrixAt(i, m); } g.add(new THREE.Mesh(ball, stain(VIRUS, { fill: 0.1, rim: 1.1, pow: 1.8 })), stem, head); return g; })();
  const germs = Array.from({ length: VN }, () => { const g = spiky.clone(true), look = g.children.map((c) => (c.material = c.material.clone())); look.forEach((m, i) => { m.uniforms.uTime = spiky.children[i].material.uniforms.uTime; }); g.visible = false; zoom.add(g); return { g, look, on: false, x: 0, z: 0, n: 0, s: 0, dead: 0 }; });
  const FLOOR = 12, sheet = crowd(w, K, 9, [], zoom), arrows = [], darts = flock(K, zoom, MAXY, '#ffd75e', (i, t, q) => { const a = arrows[i]; if (!a) { q.s = 0; return; } q.x = a.x; q.z = a.z; q.y = a.y; q.a = a.a; q.s = a.s; }, 1.35), muzzle = new THREE.Mesh(new THREE.IcosahedronGeometry(1.3, 3), stain(w.color, { fill: 0.16, rim: 1.1 })); muzzle.scale.set(1.3, 0.8, 1); zoom.add(muzzle); darts.m.visible = true;
  let aim = 0, cool = 0, due = 0, sent = 0, blocked = 0, leaked = 0, keysAim = 0; const MANY = [6, 8, 10], PACE = [1.9, 2.4, 3], REST = [2.4, 1.9, 1.5];
  addEventListener('pointermove', (e) => { if (P.world === w.id && stage === 'shoot' && e.target.tagName === 'CANVAS') aim = clamp(K.floor(e.clientX, e.clientY)?.x ?? aim, -13, 13); }); addEventListener('pointerdown', (e) => { if (P.world === w.id && stage === 'shoot' && e.target.tagName === 'CANVAS') aim = clamp(K.floor(e.clientX, e.clientY)?.x ?? aim, -13, 13); }, true);
  function shoot() {
    if (!w.act.play) return; stage = 'shoot'; K.scene(zoom, false); w.focus = { x: 0, z: -1, w: 31, h: 29 }; aim = 0; cool = sent = blocked = leaked = 0; due = 0.8; arrows.length = 0; germs.forEach((v) => { v.on = false; v.g.visible = false; }); tell(w, 'shoot'); verb(w, 'Shoot'); help.on = 0; sheet.clear(); for (let i = 0; i < 6; i++) sheet.add({ x: -17.5 + i * 7, z: FLOOR + 5, r: 5, h: 0, tint: new THREE.Color('#2ff5d0').multiplyScalar(0.55) });
    panel.innerHTML = `<div class="ends tight"><span>Infected cells</span><b></b></div><div class="held"><i></i></div><p class="hint" role="status"></p>`; K.measure(); hint(w.hints[['weak', 'mid', 'strong'][w.round]], w.round > 0);
  }
  function battle(dt, t) {
    const r = w.round, done = blocked + leaked; panel.querySelector('.ends b').textContent = `Blocked ${blocked} of ${MANY[Math.min(r, 2)]}`; const bar = panel.querySelector('.held i'); bar.style.width = (leaked / 3) * 100 + '%'; bar.classList.add('bad'); w.hold = { x: aim, z: FLOOR - 3, h: 0 }; muzzle.position.set(P.x, 0.9, FLOOR - 2.2); muzzle.material.uniforms.uFlash.value *= Math.exp(-6 * dt); cool -= dt;
    if (stage === 'shoot') { if (held && cool <= 0 && arrows.length < MAXY - 2) { cool = 0.17; muzzle.material.uniforms.uFlash.value = 0.5; const s = R(-0.05, 0.05); arrows.push({ x: P.x + R(-0.4, 0.4), y: 1.4, z: FLOOR - 3.6, vx: s * 25, vz: -25, a: PI + s, s: 1, life: 2 }); Sound.tone(520 + R(-30, 30), 0.05, 'triangle', 0.035); }
      if ((due -= dt) < 0 && sent < MANY[r] + leaked) { const v = germs.find((q) => !q.on); if (v) { due = REST[r]; sent++; Object.assign(v, { on: true, x: R(-11.5, 11.5), z: -21, n: 0, s: 1, dead: 0, ph: R(0, 9), v: PACE[r] * R(0.85, 1.15) }); v.look.forEach((m) => { m.uniforms.uRim.value = 1; }); } } }
    for (const a of [...arrows]) {
      if (a.on) { const v = a.on; if (!v.on) { a.life = 0; } a.x = v.x + a.dx; a.z = v.z + a.dz; if (!v.dead && Math.random() < FALL[r] * dt) { a.on = null; v.n--; a.vx = a.dx * 5; a.vz = 6; a.life = 0.7; } }
      else { a.x += a.vx * dt; a.z += a.vz * dt; a.life -= dt; if (a.spin) a.a += a.spin * dt; a.s = Math.min(1, a.life * 3); if (!a.spin) for (const v of germs) { if (!v.on || v.dead || hypot(v.x - a.x, v.z - a.z) > 2.15) continue; if (Math.random() < STICK[r]) { a.on = v; a.dx = a.x - v.x; a.dz = a.z - v.z; const l = hypot(a.dx, a.dz) || 1; a.dx *= 2.35 / l; a.dz *= 2.35 / l; a.a = Math.atan2(-a.dz, a.dx) + PI / 2; a.s = 1; v.n++; Sound.tone(PENTA[v.n % PENTA.length], 0.12, 'sine', 0.06); if (v.n >= 5) { v.dead = 0.01; blocked++; K.burst(v.x, 1.6, v.z, '#ffd75e', 16, 7); hint(w.hints.block, true); K.renderMe(); } } else { a.spin = R(-8, 8); a.vx = R(-9, 9); a.vz = R(3, 9); a.life = 0.8; } break; } }
      if (a.life <= 0) arrows.splice(arrows.indexOf(a), 1);
    }
    for (const v of germs) {
      if (!v.on) { v.g.visible = false; continue; } v.g.visible = true; if (v.dead) { v.dead += dt; v.x += dt * 0.6; v.look.forEach((m) => { m.uniforms.uRim.value = lerp(m.uniforms.uRim.value, 0.25, ease(2, dt)); }); if (v.dead > 1.4) v.s = Math.max(0, v.s - dt * 1.4); if (v.s <= 0) v.on = false; } else { v.z += v.v * dt; v.x += sin(t * 0.9 + v.ph) * dt * 1.5; if (v.z > FLOOR - 0.6 && stage === 'shoot') { v.on = false; leaked++; const c = sheet.list.reduce((a, b) => (Math.abs(b.x - v.x) < Math.abs(a.x - v.x) ? b : a)); c.look = 'sick'; c.flash = 1; K.burst(v.x, 1.8, v.z, VIRUS, 24, 10); buzz(); hint(w.hints.in); K.renderMe(); } }
      v.g.position.set(v.x, 1.7, v.z); v.g.rotation.set(t * 0.4 + v.ph, t * 0.3, 0); v.g.scale.setScalar(1.35 * v.s);
    }
    if (stage === 'shoot' && leaked >= 3) { stage = 'lost'; held = false; hint(w.hints.over); w.after(2.6, () => K.cut(shoot)); } else if (stage === 'shoot' && blocked >= MANY[r]) { stage = 'won'; held = false; verb(w); hint(w.hints.hit, true); germs.forEach((v) => { if (v.on && !v.dead) { v.dead = 0.01; } }); scored(w, () => K.cut(() => { if (!w.act.play) return; K.scene(w.scene, true); w.hold = { x: 0, z: 0, h: 0 }; w.focus = FIELD; choose(); }), 2.4); }
    sheet.update(dt, t); w.solids = []; darts(t);
  }
  const FIELD = { x: 1, z: 2, w: 34, h: 21 }; w.begin = () => { w.hold = { x: 0, z: 0, h: 0 }; w.focus = FIELD; w.reveal(false, true); C.clear(); choose(); };
  w.press = (down) => { held = down && stage === 'shoot'; };
  w.key = (k) => { if (stage === 'pick' && '123'.includes(k)) { take(+k - 1); return true; } if (stage === 'shoot' && ['arrowleft', 'arrowright', 'a', 'd'].includes(k)) { aim = clamp(aim + (k === 'arrowleft' || k === 'a' ? -1.7 : 1.7), -13, 13); return true; } return false; };
  w.sub = () => `Round ${Math.min(w.round + 1, 3)} of 3: ${stage === 'shoot' || stage === 'won' || stage === 'lost' ? `${blocked} of ${MANY[Math.min(w.round, 2)]} blocked` : 'choose a receptor'}`;

  // ───────────────────────── health and disease
  let mode = '', age = 0, open = false, tick = 0; const cars = [[-15, -8], [-16, 6], [-6, -13], [-5, 14]].map(([x, z]) => Object.assign(S.cell(w.scene, tinted(K, 'tcell', '#8fa0ff')(), x, z, 0, 1.5), { x0: x, z0: z, seen: false, show: 0 }));
  const clumps = flock(K, w.scene, 60, '#ffd75e', (i, t, q) => { const c = C.list[i % Math.max(1, C.list.length)]; if (!c || mode !== 'lupus') { q.s = 0; return; } const a = i * 2.4 + t * 0.1, k = clamp(age / 5 - (i % 7) * 0.08, 0, 1), r = lerp(12, 2.4 + (i % 3) * 0.5, k); q.x = c.x + cos(a) * r; q.z = c.z + sin(a) * r; q.y = 2.4; q.a = -a - PI / 2; q.s = Math.min(1, age); }, 1.15), dust = motes(w.scene, 46, '#ff3050', (i, t, q) => { const c = C.list[i % Math.max(1, C.list.length)], a = i * 1.9; if (!c || mode !== 'lupus') { q.s = 0; return; } const k = clamp(age / 5, 0, 1); q.x = c.x + cos(a) * 2.7; q.z = c.z + sin(a) * 2.7; q.y = 2.7; q.s = k; }, 0.24);
  const cases = { name: w.parts[5], steps: true, flow: true, shot: wide, items: w.cases.map(([key, name, text, verb, after]) => ({ key, name, text, verb, after, on() { mode = key; age = tick = 0; open = false; setup(); } })), enter() { w.reveal(false, true); }, leave() { mode = ''; pourTo = 0; C.clear(); hideKin(); cars.forEach((m) => (m.seen = false)); } };
  cases.items[2].press = () => { open = true; age = 0; cars.forEach((m) => { m.seen = true; m.show = 0; m.x = m.x0; m.z = m.z0; m.t = null; m.flash = 1; }); K.ring(0, 0, '#8fa0ff', 26, 0.8); }; cases.items[3].press = () => { open = true; age = 0; pourTo = 1; K.ring(0, 0, '#ffd75e', 26, 0.8); };
  function setup() {
    C.clear(); hideKin(); cars.forEach((m) => { m.seen = false; m.t = null; }); pourTo = 0; rimTo = 1; w.hold = { x: 0, z: 0, h: 0 }; for (const o of [holder, helper, eater]) { o.seen = mode === 'healthy'; if (!o.seen) o.show = 0; } Object.assign(helper, { x: -9, z: -4 }); Object.assign(eater, { x: -2, z: 11 });
    const field = () => hex(9.4, 28).filter(([x, z]) => hypot(x, z) > 7).forEach(([x, z]) => C.add({ x, z, r: 2.4, pins: { mhc: 0.7, self: 0.7 } })); if (mode === 'lupus' || mode === 'xla') field(); if (mode === 'xla') { [3, 9, 14].forEach((i) => infect(C.list[i])); rimTo = 0; w.hold = { x: 0, z: 0, h: 0 }; }
    if (mode === 'lymphoma') for (let i = 0; i < 9; i++) lump(i);
  }
  const lump = (i) => { const a = i * 2.39996 + 0.4, r = 5 + Math.sqrt(i) * 3.3; C.add({ x: cos(a) * r + 2, z: sin(a) * r * 0.8, r: 2.4, look: 'tumour', pins: {} }).flash = 1; }, infect = (c) => c && Object.assign(c, { look: 'sick', pins: { mhc: 0.7, viral: 0.7 }, flash: 1 });
  function sick(dt, t) {
    age += dt; tick -= dt; catchIt.on = mode === 'healthy' ? 1 : 0; if (mode === 'healthy') { catchIt.from = [20, 1.7, -10]; catchIt.to = [FX, 1.9, -1]; const n = Math.min(8, Math.floor(age / 0.8)); kin.slice(0, 8).forEach((o, i) => { if (i < n && !o.seen) { o.seen = true; o.x = o.z = 0; o.flash = 1; hue(o, HUES[i % 6]); } const a = i * 0.785 + age * 0.12; o.x = lerp(o.x, cos(a) * 6.6 - 1, ease(1.6, dt)); o.z = lerp(o.z, sin(a) * 6, ease(1.6, dt)); }); if (age > 7) pourTo = 0.7; }
    if (mode === 'lupus') C.list.forEach((c, i) => { const k = clamp(age / 5 - 0.5, 0, 1); c.hot = Math.max(c.hot, k * (0.35 + 0.2 * sin(t * 2 + i))); c.dim = k * 0.25; });
    if (mode === 'lymphoma') { if (!open && tick < 0 && C.list.length < 26) { tick = 0.8; lump(C.list.length); } if (open) chase(K, cars, C, dt, 10, (c) => c.look === 'tumour', (m, c) => { if (m.wait > 0.35) { m.flash = 1; K.burst(c.x, 1.8, c.z, '#ff5cc8', 14, 7); C.drop(c); } }); }
    if (mode === 'xla' && tick < 0) { tick = open ? 1.1 : 1.3; const ill = C.list.filter((c) => c.look === 'sick'); if (open) { const c = pick(ill); if (c && ill.length > 2) Object.assign(c, { look: 'well', pins: { mhc: 0.7, self: 0.7 }, flash: 1 }); } else if (ill.length < C.list.length * 0.7) { const c = pick(ill); infect(C.list.filter((q) => q.look === 'well').sort((a, b) => hypot(a.x - c.x, a.z - c.z) - hypot(b.x - c.x, b.z - c.z))[0]); } }
  }

  w.update = (dt, t) => {
    const item = w.act === you ? w.you[w.item][0] : ''; if (w.act === job && !w.done) lesson(dt, t); if (item) { rimTo = item === 'receptor' ? 1 : 0.5; sparks.on = item === 'genes' ? 1 : 0; bits.on = item === 'mhc' ? 1 : 0; pourTo = 0; } else if (key !== 'mutate') sparks.on = 0; if (!item) bits.on = 0;
    if (w.act.play && 'shoot won lost'.includes(stage) && stage) battle(dt, t); if (mode) sick(dt, t); else if (w.act !== job) catchIt.on = 0; if (w.act.play && eater.t && eater.t.dim > 0.3) { eater.x = lerp(eater.x, eater.t.x, ease(3, dt)); eater.z = lerp(eater.z, eater.t.z + 1.4, ease(3, dt)); }
    kin.forEach((o) => S.paint(o, dt, t)); cars.forEach((o) => S.paint(o, dt, t)); C.update(dt, t); w.solids = []; rim = lerp(rim, rimTo, ease(4, dt)); pour = lerp(pour, pourTo, ease(3, dt)); for (const [f, on] of [[mine, rim], [river, pour], [clumps, mode === 'lupus'], [dust, mode === 'lupus'], [bait, holder.show]]) { f.m.visible = on > 0.02; if (f.m.visible) f(t); } [catchIt, sparks, help, bits].forEach((s) => s.run(dt, t));
  };
  w.quiet = () => { stage = ''; held = false; };
  w.peek = () => ({ stage, best: order.indexOf(0), order, aim, blocked, leaked, germs: germs.filter((v) => v.on && !v.dead).map((v) => ({ x: v.x, z: v.z, n: v.n })) }); w.aim = (x) => { aim = x; }; // for automated checks
  w.acts = [first, cells, you, job, { name: w.parts[4], play: true, flow: true, leave() { stage = ''; held = false; help.on = 0; hideKin(); rimTo = pourTo = 0; w.home = [0, 0, 0]; } }, cases];
}
