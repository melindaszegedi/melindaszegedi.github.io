// The infected lung: the bone marrow, its cells, you, one chase step by step, a battle with three weapons (stop, swallow, net), then what happens when one is missing.
import * as THREE from 'three';
import { femur, grow } from '../shapes.js?v=3';
import { crowd, hex, step, stream, bar } from './arena.js?v=1';

export default function (w, K, S) {
  const { P, Sound, PENTA, R, V, TAU, clamp, lerp, ease, stain, place } = K, { panel, tell, hint, verb, buzz, scored, motes, gauge, pick } = S, { hypot, sin, cos, PI } = Math, MOULD = '#b6ff5c';

  // ───────────────────────── the organ: a thigh bone, open at the front, that sends out new cells
  const first = { name: w.parts[0], text: w.organ, shot: { x: 0, y: 0.1, z: 0, w: 9, h: 13, el: 0.1, az: 0.1, turn: true }, build() {
    const s = (first.scene = S.stage(w, { floor: false })), m = femur(), g = new THREE.Group(), red = stain('#ff3a5c', { solid: true, fill: 0.45, rim: 0.7, pow: 1.5 }); s.add(g); g.rotation.z = -0.12;
    g.add(new THREE.Mesh(m.marrow, red), new THREE.Mesh(m.bone, stain('#c9d2ff', { solid: true, fill: 0.1, rim: 1, pow: 1.8, edge: 0.4 })));
    const born = motes(g, 70, w.color, (i, t, q) => { const v = (t * 0.13 + i * 0.7549) % 1, a = i * 2.4, y = -2.6 + ((i * 0.618) % 1) * 5.6, out = step(0.35, 1, v); q.x = 0.15 + cos(a) * (0.3 + out * 3.6); q.y = y + out * 0.8; q.z = sin(a) * (0.3 + out * 1.4) + out * 1.2; q.s = Math.min(1, v * 6) * (1 - step(0.85, 1, v)); }, 0.12);
    first.update = (dt, t) => { red.uniforms.uFlash.value = 0.08 + 0.08 * sin(t * 1.8); born(t); };
  } };

  // ───────────────────────── the cells of the marrow
  const puff = (color, n, size, r = 4) => (o, s) => motes(s, n, color, (i, t, q) => { const v = (t * 0.2 + i / n) % 1, a = i * 2.4; q.x = o.x + cos(a) * (1.2 + v * r); q.z = o.z + sin(a) * (1.2 + v * r) * 0.8; q.y = 1.2 + sin(v * PI); q.s = sin(v * PI); }, size);
  const cells = S.lineup(w, {
    neutrophil: ['neutrophil', 1.7, 0.4, S.eat],
    hsc: ['hsc', 1.6, 0, (o, s) => motes(s, 9, '#ffffff', (i, t, q) => { const v = (t * 0.16 + (i % 3) / 3) % 1, a = -0.6 + (i % 3) * 2.1; q.x = o.x + cos(a) * (0.6 + v * 3.6) + (i > 2 ? (i > 5 ? 0.35 : -0.35) * v : 0); q.z = o.z + sin(a) * (0.6 + v * 3.6); q.y = 1.2; q.s = Math.min(1, v * 6) * (1 - step(0.8, 1, v)); }, 0.42)],
    stromal: [() => grow(K, 'reticular', '#46ff8f'), 1.4, 0, puff('#ffe14f', 26, 0.16)],
    megakaryocyte: [() => grow(K, 'megakaryocyte', '#ff8f6b'), 1.4, 0, puff('#ffc3a8', 20, 0.24)],
  });

  // ───────────────────────── the tissue, and the vessel you ride in first
  const flowG = new THREE.Group(), C = crowd(w, K, 40, []), slots = hex(10.4, 30).filter(([x, z]) => z > -21), WALL = 6.4, CELLS = 13, LONG = 7.2; w.scene.add(flowG);
  const lay = (far = 0) => { C.clear(); slots.forEach(([x, z]) => hypot(x, z) > far && C.add({ x: x + R(-1.2, 1.2), z: z + R(-1.2, 1.2), r: R(1.9, 2.4) })); };
  const flatCell = new THREE.IcosahedronGeometry(1, 3), wallI = new THREE.InstancedMesh(flatCell, stain('#2ff5d0', { fill: 0.07, rim: 1, pow: 1.8 }), CELLS * 2), wallN = new THREE.InstancedMesh(flatCell, stain('#3f6dff', { fill: 0.6, rim: 0.4 }), CELLS * 2), reds = new THREE.InstancedMesh(K.prop('prop_rbc')[0].geometry, K.bloodLook, 34), PATCH = 7, hooks = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.09, 0.7, 3, 6), stain('#ffe14f', { fill: 0.7, rim: 0.7 }), PATCH * 9);
  for (const m of [wallI, wallN, reds, hooks]) { m.frustumCulled = false; flowG.add(m); } const rides = Array.from({ length: 34 }, () => [R(0, 1), R(-5, 4.4), R(0.8, 2.6), R(0.8, 1.2), R(0, TAU)]);
  let roll = 0, blood = 0, open = 0, gapAt = 0; const seam = () => ((LONG * 1.5 - (roll % LONG)) % LONG) - LONG / 2; // the border between two cells that is closest to you
  const patches = [];
  function vessel(dt, t, v) { // the picture moves with you: a slower you means a slower wall and faster blood
    roll += v * 16 * dt; blood += (0.35 + (1 - v) * 0.55) * dt; const s = V(), W = CELLS * LONG;
    for (let i = 0; i < CELLS * 2; i++) { const low = i >= CELLS, x = ((((i % CELLS) * LONG + (low ? 0 : LONG / 2) - roll) % W) + W) % W - W / 2, off = low && open > 0.01 ? x - gapAt : 99, dx = Math.abs(off) < LONG * 1.05 ? Math.sign(off || 1) * open * 1.7 : 0, thin = Math.abs(off) < LONG * 1.05 ? 1 - open * 0.3 : 1; wallI.setMatrixAt(i, place(x + dx, 1.3, low ? WALL : -WALL - 0.4, 0, s.set(LONG * 0.53 * thin, 1.3, 0.75))); wallN.setMatrixAt(i, place(x + dx, 1.3, low ? WALL : -WALL - 0.4, 0, s.set(1.1, 0.7, 0.5))); }
    rides.forEach(([u, z, y, k, q], i) => reds.setMatrixAt(i, place((((u + blood * k * 0.4) % 1) - 0.5) * 78, y, z, q, 1.7, t * 0.8 + q, q)));
    let n = 0; patches.forEach((p) => { p.x -= v * 16 * dt; for (let j = 0; j < 9; j++) hooks.setMatrixAt(n++, place(p.x + (j % 3) * 0.75 - 0.75 + sin(j * 7) * 0.2, 1.1 + Math.floor(j / 3) * 0.55, WALL - 0.95, 0, p.s * (p.got ? 1.35 : 1), PI / 2 + sin(t * 3 + j) * 0.15)); }); hooks.count = n; hooks.visible = n > 0;
    for (const m of [wallI, wallN, reds, hooks]) m.instanceMatrix.needsUpdate = true;
  }

  // ───────────────────────── the mould: spores, and threads that grow at the tip and branch
  const spikes = (() => { const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.14 * sin(x * 9) * sin(y * 9 + 1) * sin(z * 9 + 2); p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); return g; })();
  const sporeI = new THREE.InstancedMesh(spikes, stain('#7dff9a', { fill: 0.35, rim: 0.9, pow: 1.6 }), 60), spores = [], rod = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.42, 1, 4, 9).rotateZ(PI / 2), stain(MOULD, { fill: 0.16, rim: 1, pow: 1.7 }), 420), threads = []; sporeI.frustumCulled = rod.frustumCulled = false; w.scene.add(sporeI, rod);
  const thread = (x, z, a, more) => { const h = { pts: [[x, z]], a, speed: 1.4, live: true, len: 0, dim: 0, born: 0, ...more }; threads.push(h); return h; }, tip = (h) => h.pts[h.pts.length - 1], tint = new THREE.Color();
  function mould(dt, t) {
    let n = 0; for (const s of [...spores]) { s.show = lerp(s.show, s.gone ? 0 : 1, ease(s.gone ? 9 : 5, dt)); if (s.gone && s.show < 0.03) { spores.splice(spores.indexOf(s), 1); continue; } sporeI.setMatrixAt(n++, place(s.x, 0.9 + sin(t * 1.4 + s.ph) * 0.15 + (s.y || 0), s.z, t * 0.3 + s.ph, s.show * (0.85 + (s.swell || 0) * 0.35))); } sporeI.count = n; sporeI.visible = n > 0; sporeI.instanceMatrix.needsUpdate = true;
    let k = 0; for (const h of threads) {
      if (h.live) { h.len += h.speed * dt; const T = tip(h); if (h.len > 1.15) { h.len = 0; h.a += R(-0.2, 0.2) + (h.aim !== undefined ? Math.atan2(sin(h.aim - h.a), cos(h.aim - h.a)) * 0.16 : 0); h.pts.push([T[0] + cos(h.a) * 1.15, T[1] + sin(h.a) * 1.15]); h.born++; h.onGrow?.(h); } } h.dim = lerp(h.dim, h.live ? 0 : 0.72, ease(1.6, dt));
      for (let i = 1; i < h.pts.length && k < 418; i++) { const [ax, az] = h.pts[i - 1], [bx, bz] = h.pts[i], last = i === h.pts.length - 1, g = last ? clamp(h.len / 1.15 + (h.live ? 0 : 1), 0.1, 1) : 1; rod.setColorAt(k, tint.setScalar((1 - h.dim) * (last && h.live ? 1.7 + sin(t * 6) * 0.4 : 1))); rod.setMatrixAt(k++, place(ax + (bx - ax) * 0.5 * g, 1.1, az + (bz - az) * 0.5 * g, -Math.atan2(bz - az, bx - ax), g)); }
    } rod.count = k; rod.visible = k > 0; rod.instanceMatrix.needsUpdate = true; if (rod.instanceColor) rod.instanceColor.needsUpdate = true;
  }

  // ───────────────────────── nets: a tangle of DNA, dotted with proteins
  const NETS = 9, KNOT = 150, nets = Array.from({ length: NETS }, () => { const g = new THREE.BufferGeometry(), pos = []; for (let i = 0; i < KNOT; i++) { const a = R(0, TAU), r = Math.sqrt(R(0, 1)), b = a + R(-1.1, 1.1), q = Math.sqrt(R(0, 1)); pos.push(cos(a) * r, R(0.1, 0.3), sin(a) * r, cos(b) * q, R(0.1, 0.3), sin(b) * q); } g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#9fe8ff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); l.visible = false; l.frustumCulled = false; w.scene.add(l); return { l, on: 0, s: 0, r: 5 }; }); let netH = 0;
  const cast = (x, z, r = 5.4) => { const n = nets[netH]; netH = (netH + 1) % NETS; Object.assign(n, { on: 1, s: 0, r }); n.l.position.set(x, 0.9, z); K.burst(x, 1.6, z, '#9fe8ff', 26, 12); K.ring(x, z, '#9fe8ff', r + 1); return n; }, sweep = () => nets.forEach((n) => (n.on = 0));
  const knots = motes(w.scene, NETS * 18, '#ffffff', (i, t, q) => { const n = nets[i % NETS], a = i * 2.4, r = Math.sqrt((i * 0.618) % 1) * n.r * n.s; q.x = n.l.position.x + cos(a) * r; q.z = n.l.position.z + sin(a) * r; q.y = 1.15; q.s = n.on ? n.s : 0; }, 0.15);
  const web = (dt, t) => { nets.forEach((n) => { n.s = lerp(n.s, n.on, ease(4, dt)); n.l.visible = n.s > 0.02; n.l.scale.set(n.s * n.r, 1, n.s * n.r); n.l.material.opacity = n.s * 0.42; }); knots(t); };

  // ───────────────────────── the swarm, and you up close
  const mates = [[-9, 9], [10, 10], [-15, 1], [15, 2], [0, 15]].map(([x, z]) => w.cell('neutrophil', x, z, R(0, TAU), 1.5)), grains = stream(K, S, w.scene, 26, '#ff9ad5', { speed: 0.06, r0: 0.5, r1: 1.35, from: [0, 1.6, 0], size: 0.12 }), scent = stream(K, S, w.scene, 30, '#ffe14f', { speed: 0.32, wide: 2.4, from: [9, 1.4, -3], to: [1.6, 1.4, 0] }), cry = stream(K, S, w.scene, 60, '#ffb3f0', { speed: 0.3, r0: 1.6, r1: 15, from: [0, 1.5, 0] });
  const you = { name: w.parts[2], steps: true, shot: { x: 0, y: 1, z: 0, w: 12, h: 8.5, el: 0.8 }, items: w.you.map(([key, name, text]) => ({ key, name, text })), enter() { w.reveal(false); C.clear(); flowG.visible = false; }, leave() { grains.on = scent.on = 0; } };
  Object.assign(you.items[0], { at: () => [0.2, 2.4, -2.9] }); Object.assign(you.items[1], { at: () => [-3.6, 1.4, 1.4] }); Object.assign(you.items[2], { at: () => [3.8, 1.4, 1] });

  // ───────────────────────── one chase, step by step
  let key = '', clock = 0, prey = null, meal = 0, last = null; const ride = { x: 0, y: 1, z: 1.5, w: 30, h: 17, el: 0.82, drift: 0.02 }, field = { x: 0, y: 1, z: -1, w: 38, h: 23, el: 0.9, drift: 0.02 }, near = { x: 1, y: 1, z: 0, w: 20, h: 12, el: 0.86, drift: 0.02 };
  const job = S.job(w, field, {
    roll: { shot: ride, tags: [['Selectins', '#ffe14f', () => [patches.reduce((a, p) => (Math.abs(p.x - 7) < Math.abs(a - 7) ? p.x : a), 40), 2.6, WALL + 2.6]]] }, stick: { shot: ride, tags: [['Gap between two cells', '#2ff5d0', () => [gapAt + 6.5, 2.4, WALL + 2.8]]] }, eat: { shot: near, tags: [['Mould spore', '#7dff9a', () => [5.4, 2, -2.6]]] },
    swarm: { tags: [['LTB4', '#ffb3f0', () => [4.4, 2, -5.4]], ['Mould threads', MOULD, () => [0, 2, -11.4]]] }, net: { tags: [['Net of DNA', '#9fe8ff', () => [0, 2, -12]]] }, why: { tags: [['Blood vessel', '#2ff5d0', () => [-11, 2, -15.4]]] },
  });
  const bush = (n, x, z, aim, speed, far) => { threads.length = 0; for (let i = 0; i < n; i++) { const a = aim + (i - (n - 1) / 2) * 0.55; thread(x, z, a, { speed, aim: a, onGrow: (h) => { if (h.born > far) h.live = false; else if (h.born % 5 === 3 && threads.length < 14) thread(...tip(h), h.a + pick([-0.75, 0.75]), { speed, born: h.born, aim: h.aim, onGrow: h.onGrow }); } }); } };
  job.items.forEach((it) => (it.on = () => { key = it.key; clock = 0; meal = 0; prey = null; spores.length = 0; sweep(); open = 0; const inside = key === 'roll' || key === 'stick'; flowG.visible = inside; flowG.position.z = 0; w.home[2] = 0; w.hold = { x: 0, z: inside ? WALL - 2.9 : 0, h: 0 }; patches.length = 0; if (key === 'roll') for (let i = 0; i < 6; i++) patches.push({ x: -20 + i * 9, s: 1 }); if (inside || key === 'eat') { C.clear(); threads.length = 0; w.reveal(false); } else { if (!C.list.length) lay(9); w.reveal(key === 'swarm' || key === 'net'); }
    if (key === 'eat') spores.push({ x: 5.4, z: 0, show: 0, ph: 0 }); if (key === 'swarm') { bush(4, 0, -5, 0.4, 2.4, 5); threads.forEach((h, i) => (h.aim = h.a = (i * TAU) / 4 + 0.4)); } if (key === 'net') { bush(5, 0, -9, -PI / 2, 2.4, 5); } if (key === 'why') { C.list.forEach((c) => (c.dim = 0)); flowG.visible = true; flowG.position.z = -20; roll = 0; bush(5, 0, 10, -PI / 2, 2.6, 24); } }));
  job.enter = () => { w.reveal(false); C.clear(); }; job.leave = () => { key = ''; scent.on = cry.on = 0; threads.length = spores.length = patches.length = 0; sweep(); flowG.position.z = 0; flowG.visible = false; w.reveal(false); mates.forEach((m, i) => { [m.x, m.z] = [m.x0, m.z0]; }); };
  mates.forEach((m) => { m.x0 = m.x; m.z0 = m.z; });
  function chase(dt, t) {
    clock += dt; cry.on = key === 'swarm' ? 1 : 0;
    if (key === 'roll') { const v = 0.42 + 0.16 * cos(clock * 2.2); vessel(dt, t, v); patches.forEach((p) => { if (p.x < -24) p.x += 54; }); P.heading -= dt * v * 5; w.hold.h = P.heading; }
    if (key === 'stick') { vessel(dt, t, 0); const u = (clock * 0.3) % 1; if (u < 0.03) gapAt = seam(); open = step(0.12, 0.35, u) * (1 - step(0.82, 0.97, u)); w.hold = { x: gapAt, z: lerp(WALL - 2.9, WALL + 4.6, step(0.3, 0.72, u)), h: -PI / 2 }; if (u > 0.4 && u < 0.62) K.kick(dt * 26); }
    if (key === 'eat') { const s = spores[0]; meal += dt; if (s && !s.gone && meal > 1.2) { s.x = lerp(s.x, 0, ease(4.5, dt)); if (s.x < 0.7) { s.gone = true; s.y = 0.6; K.kick(8); K.flash(0.9); K.burst(0, 2, 0, '#ffb3f0', 14, 5); meal = 0; } } else if (!s && meal > 1.6) { spores.push({ x: 5.4, z: 0, show: 0, ph: R(0, 6) }); meal = 0; } }
    if (key === 'swarm') { mates.forEach((m, i) => { const a = (i / 5) * TAU + 0.6, tx = cos(a) * 6.6, tz = -5 + sin(a) * 6.6, k = clock > 1.2 ? ease(0.9, dt) : 0; m.x = lerp(m.x, tx, k); m.z = lerp(m.z, tz, k); m.lit = clock > 3 ? 0.2 : 0; }); }
    if (key === 'net') { K.flash(clock < 2.4 ? clock * 0.35 : 0); if (clock < 2.4) K.kick(dt * 6); if (last !== 'net' && clock > 2.4) { cast(0, -10.5, 6.4); last = 'net'; threads.forEach((h) => (h.live = false)); P.x = 0; K.kick(-8); } } else last = key;
    if (key === 'why') { vessel(dt, t, 0.12); if (threads.some((h) => tip(h)[1] < -13)) { threads.forEach((h) => { if (tip(h)[1] < -13.4 && h.live) { h.live = false; K.burst(...[tip(h)[0], 1.5, tip(h)[1]], '#ff3a5c', 18, 9); } }); } C.list.forEach((c) => { const hit = threads.some((h) => hypot(tip(h)[0] - c.x, tip(h)[1] - c.z) < 3.4); if (hit) c.dim = Math.min(0.85, c.dim + dt * 2); }); }
  }

  // ───────────────────────── the battle
  const NEED = 4, EAT = 10; let stage = '', held = false, speed = 1, got = 0, g, meter, swell = 0, ate = 0, grown = 0, said = 0, due = 0, lane = 0; const say = (text, ok, s = 1.7) => { hint(text, ok); said = s; };
  w.begin = () => { w.focus = { x: 0, z: 2.5, w: 34, h: 20 }; w.reveal(false, true); C.clear(); threads.length = spores.length = patches.length = 0; sweep(); flowG.visible = true; flowG.position.z = 0; open = 0; ridein(); };
  function ridein() { stage = 'roll'; speed = 1; got = 0; lane = 24; patches.length = 0; w.hold = { x: 0, z: WALL - 2.9, h: 0 }; tell(w, 'roll'); verb(w, 'Grab'); g = gauge('Your speed', '%', 100); g.zone(0, 14); hint(w.hints.ready); }
  function hunt() { K.cut(() => { stage = 'eat'; ate = grown = 0; due = 0.4; w.hold = null; w.focus = null; P.x = 0; P.z = -8; flowG.visible = false; lay(); spores.length = threads.length = 0; tell(w, 'spores'); verb(w); meter = bar(K, S, 'Grown into threads'); }); }
  function war() { stage = 'net'; swell = 0; w.hold = null; w.focus = { x: 0, z: -1, w: 50, h: 44 }; C.clear(); lay(); C.list.forEach((c) => { if (c.z > 8) c.dim = 0.6; }); spores.length = threads.length = 0; sweep(); flowG.visible = true; flowG.position.z = -24.5; patches.length = 0; open = 0; P.x = 0; P.z = -14; tell(w, 'net'); verb(w, 'Throw net'); meter = bar(K, S, 'Way to the blood vessel'); hint(w.hints.far);
    for (let i = 0; i < 4; i++) thread((i - 1.5) * 9.5 + R(-2, 2), 27, -PI / 2 + (i - 1.5) * 0.08, { speed: 1.45, aim: -PI / 2, onGrow: grew }); }
  function grew(h) { h.onGrow = grew; const T = tip(h); h.aim = -PI / 2 + clamp(-T[0] * 0.02, -0.3, 0.3); if (h.born === 5 || h.born === 13) { const side = pick([-1, 1]); if (threads.filter((q) => q.live).length < 7) thread(T[0], T[1], h.a + side * 0.9, { speed: h.speed, aim: -PI / 2, born: h.born + 1, onGrow: grew }); } }
  w.sub = () => `Round ${Math.min(w.round + 1, 3)} of 3: ${['leave the blood', 'eat the spores', 'stop the threads'][Math.min(w.round, 2)]}`;
  w.press = (down) => {
    held = down && stage === 'net'; if (!down || stage === '') return;
    if (stage === 'roll') { const p = patches.find((q) => !q.got && Math.abs(q.x) < 2.1); if (p) { p.got = true; got++; speed = Math.max(0.1, speed - 0.23); K.kick(-7); Sound.tone(PENTA[got % PENTA.length] / 2, 0.25, 'triangle', 0.14); K.burst(p.x, 1.6, WALL - 1.2, '#ffe14f', 10, 5); say(w.hints.grab, true, 1.1); if (got >= NEED) stop(); } else { speed = Math.min(1, speed + 0.12); buzz(); say(w.hints.miss, false, 1.1); } }
    else if (stage === 'gap') { stage = 'out'; verb(w); Sound.tone(220, 0.5, 'sine', 0.12, 0, 1.4); lane = 0; }
  };
  function stop() { stage = 'brake'; verb(w); }
  function play(dt, t) {
    said -= dt;
    if (stage === 'roll' || stage === 'brake' || stage === 'gap' || stage === 'out') {
      const to = stage === 'roll' ? speed : 0; shown = lerp(shown, to, ease(stage === 'roll' ? 5 : 2.2, dt)); vessel(dt, t, shown); g.at(shown * 100); if (stage !== 'out') { P.heading -= shown * dt * 7; w.hold.h = P.heading; }
      if (stage === 'roll') { lane -= shown * 16 * dt; if (lane < 0) { lane = R(13, 19); patches.push({ x: 26, s: 1 }); } for (const p of [...patches]) { if (!p.got && !p.lost && p.x < -2.2) { p.lost = true; speed = Math.min(1, speed + 0.1); say(w.hints.miss, false, 1); } if (p.x < -30) patches.splice(patches.indexOf(p), 1); } if (said < 0) hint(w.hints.ready); }
      if (stage === 'brake' && shown < 0.02) { stage = 'gap'; gapAt = seam(); w.hold.x = gapAt; hint(w.hints.stop, true); verb(w, 'Squeeze'); K.ring(gapAt, WALL, '#2ff5d0', 7); }
      if (stage === 'gap') open = lerp(open, 0.35, ease(3, dt));
      if (stage === 'out') { lane += dt; open = lerp(open, 1, ease(4, dt)); w.hold = { x: gapAt, z: lerp(WALL - 2.9, WALL + 6, step(0.2, 1.5, lane)), h: -PI / 2 }; K.kick(lane < 1.2 ? dt * 24 : 0); if (lane > 1.7) { stage = 'free'; scored(w, hunt, 1.6); } }
      if (stage === 'free') vessel(dt, t, 0); return;
    }
    if (stage === 'free') { vessel(dt, t, 0); return; }
    if (stage === 'eat') {
      if ((due -= dt) < 0 && spores.filter((s) => !s.gone).length < 6) { due = R(1.1, 2); for (let i = 0; i < 9; i++) { const a = R(0, TAU), r = Math.sqrt(R(0, 1)) * 29, x = cos(a) * r, z = sin(a) * r; if (hypot(x - P.x, z - P.z) > 7 && C.list.every((c) => hypot(c.x - x, c.z - z) > 3.3)) { spores.push({ x, z, show: 0, ph: R(0, 6), life: 15 }); break; } } }
      for (const s of spores) { if (s.gone) continue; s.life -= dt; s.swell = clamp(1 - s.life / 8, 0, 1) + (s.life < 4 ? 0.25 * sin(t * 10) : 0);
        if (hypot(s.x - P.x, s.z - P.z) < P.radius + 1.1) { s.gone = true; ate++; K.kick(6); K.flash(0.6); K.burst(P.x, 1.8, P.z, '#ffb3f0', 10, 5); Sound.tone(PENTA[ate % PENTA.length] / 2, 0.22, 'triangle', 0.13); say(w.hints.eat, true, 1); K.renderMe(); if (ate >= EAT) { stage = 'won'; spores.forEach((q) => (q.gone = true)); say(w.hints.eat, true, 9); scored(w, () => K.cut(war), 1.8); return; } }
        else if (s.life <= 0) { s.gone = true; grown++; const a = R(0, TAU); thread(s.x, s.z, a, { speed: 2, onGrow: (h) => { if (h.born > 3) h.live = false; } }); buzz(); say(w.hints.grow, false, 2.2); if (grown >= 4) { stage = 'lost'; say(w.hints.lost, false, 9); w.after(2.4, () => { stage = 'eat'; ate = grown = 0; due = 0.4; spores.length = threads.length = 0; hint(''); }); } } }
      meter.set(grown / 4); meter.text(`Eaten ${Math.min(ate, EAT)} of ${EAT}`); if (said < 0) hint(''); return;
    }
    if (stage === 'net' || stage === 'won' || stage === 'lost') {
      if (w.round < 2) return; vessel(dt, t, 0.12); if (stage !== 'net') return;
      const live = threads.filter((h) => h.live), top = Math.min(26, ...live.map((h) => tip(h)[1])); meter.set((26 - top) / 43); meter.text(`Growing tips: ${live.length}`); live.forEach((h) => { h.speed = 1.45; });
      if (top < -16.6) { stage = 'lost'; threads.forEach((h) => (h.live = false)); buzz(); K.burst(P.x, 2, -17, '#ff3a5c', 24, 12); say(w.hints.vessel, false, 9); w.after(2.8, () => K.cut(war)); return; }
      const reach = live.filter((h) => hypot(tip(h)[0] - P.x, tip(h)[1] - P.z) < 6); if (held) { swell += dt / 0.95; K.flash(swell * 1.2); K.kick(dt * 9); say(w.hints.swell, true, 0.2); if (swell >= 1) throwNet(reach); } else { swell = Math.max(0, swell - dt * 2); if (said < 0) hint(reach.length ? w.hints.near : w.hints.far, reach.length > 0); }
      C.list.forEach((c) => { if (threads.some((h) => h.live && hypot(tip(h)[0] - c.x, tip(h)[1] - c.z) < 3.2)) c.dim = Math.min(0.8, c.dim + dt * 1.5); });
    }
  }
  let shown = 1;
  function throwNet(hit) { // it costs you your life; the next one of the swarm comes out of the vessel
    held = false; swell = 0; cast(P.x, P.z, 5.8); Sound.tone(520, 0.6, 'triangle', 0.12, 0, 0.5); hit.forEach((h) => (h.live = false)); const [x, z] = [clamp(P.x, -14, 14), -15.5]; P.x = x; P.z = z; P.vx = P.vz = 0; K.ring(x, z, w.color, 5); say(hit.length ? w.hints.net : w.hints.blank, hit.length > 0, 2.4);
    if (!threads.some((h) => h.live)) { stage = 'won'; say(w.hints.hit, true, 9); scored(w, () => {}, 2.6); }
  }

  // ───────────────────────── health and disease
  let mode = '', age = 0, given = false; const plug = Array.from({ length: 46 }, (_, i) => [R(-7, 7), R(-5, 4.6), R(0.8, 3), R(0, TAU), i]), cases = { name: w.parts[5], steps: true, flow: true, shot: field, items: w.cases.map(([key, name, text, verb, after]) => ({ key, name, text, verb, after, on() { mode = key; age = 0; given = false; setup(); } })), enter() {}, leave() { mode = ''; plates.on = 0; threads.length = spores.length = patches.length = 0; sweep(); C.clear(); flowG.position.z = 0; flowG.visible = false; mates.forEach((m) => { m.dim = 0; m.x = m.x0; m.z = m.z0; }); } };
  cases.items[1].press = () => { given = true; age = 0; w.reveal(true); K.ring(0, 0, w.color, 26, 0.7); };
  function setup() {
    threads.length = spores.length = 0; sweep(); C.clear(); lay(7); mates.forEach((m, i) => { m.x = m.x0; m.z = m.z0; m.t = null; }); flowG.position.z = 0; flowG.visible = false; w.hold = { x: 0, z: 0, h: 0 }; due = 0.2; w.reveal(mode !== 'neutropenia' && mode !== 'clots', true); cases.items.forEach((q) => (q.shot = q.key === 'clots' ? ride : field));
    if (mode === 'neutropenia') { bush(5, 0, 17, -PI / 2, 2.2, 26); } if (mode === 'clots') { C.clear(); flowG.visible = true; w.hold = { x: -19, z: 0, h: 0 }; [[-3, -1.5], [2.5, 1.5], [0, 3.4]].forEach(([x, z], i) => w.after(0.5 + i * 0.5, () => mode === 'clots' && cast(x, z, 4.4))); }
  }
  function sick(dt, t) {
    age += dt;
    if (mode === 'healthy' || mode === 'cgd') { // the swarm hunts spores; without oxygen radicals they stay alive inside and grow out again
      if ((due -= dt) < 0 && spores.length < 7) { due = mode === 'cgd' ? 1.7 : 1; const a = R(0, TAU), r = R(9, 21); spores.push({ x: cos(a) * r, z: sin(a) * r * 0.75, show: 0, ph: R(0, 6) }); }
      mates.forEach((m) => { if (!m.t || m.t.gone || !spores.includes(m.t)) m.t = spores.filter((s) => !s.gone && !mates.some((q) => q !== m && q.t === s)).sort((a, b) => hypot(a.x - m.x, a.z - m.z) - hypot(b.x - m.x, b.z - m.z))[0]; const s = m.t; if (!s) return; const d = hypot(s.x - m.x, s.z - m.z); if (d > 1.2) { m.x += ((s.x - m.x) / d) * 8 * dt; m.z += ((s.z - m.z) / d) * 8 * dt; m.g.rotation.y = Math.atan2(-(s.z - m.z), s.x - m.x); } else { s.gone = true; m.t = null; if (mode === 'healthy') { m.flash = 0.8; K.burst(m.x, 1.8, m.z, '#ffb3f0', 8, 5); } else { const [x, z] = [m.x, m.z]; w.after(1.4, () => { if (mode !== 'cgd') return; if (threads.length > 12) threads.shift(); thread(x, z, R(0, TAU), { speed: 2, onGrow: (h) => { if (h.born > 5) h.live = false; } }); }); } } });
    }
    if (mode === 'neutropenia') { if (given && age > 0.8) { threads.forEach((h, i) => { if (h.live) { h.live = false; } }); mates.forEach((m, i) => { const h = threads[i * 2]; if (!h) return; const T = tip(h), k = ease(1.2, dt); m.x = lerp(m.x, T[0], k); m.z = lerp(m.z, T[1] - 1.6, k); if (!m.net && hypot(m.x - T[0], m.z - T[1] + 1.6) < 1) { m.net = true; cast(T[0], T[1], 4); } }); } else mates.forEach((m) => (m.net = false)); C.list.forEach((c) => { const hit = !given && threads.some((h) => hypot(tip(h)[0] - c.x, tip(h)[1] - c.z) < 3.4); c.dim = hit ? Math.min(0.8, c.dim + dt * 2) : given ? Math.max(0, c.dim - dt * 0.2) : c.dim; }); }
    if (mode === 'clots') { const k = clamp((age - 1.5) / 6, 0, 1); vessel(dt, t, 0); blood -= dt * 0.9 * k; plug.forEach(([x, z, y, q, i]) => { if (i / 46 < k && i < 34) reds.setMatrixAt(i, place(x + sin(t + q) * 0.05, y, z, q, 1.7, q, q)); }); reds.instanceMatrix.needsUpdate = true; plates.on = k; } plates.on = mode === 'clots' ? plates.on : 0;
  }
  const plates = { on: 0 }, plateI = motes(w.scene, 50, '#ffb3a0', (i, t, q) => { const a = i * 2.4, r = Math.sqrt((i * 0.618) % 1) * 7; q.x = cos(a) * r; q.z = sin(a) * r * 0.7 + 0.6; q.y = 1 + ((i * 0.37) % 1) * 2; q.s = clamp(plates.on * 50 - i, 0, 1); }, 0.32);

  w.update = (dt, t) => {
    const item = w.act === you ? w.you[w.item][0] : ''; if (w.act !== job || w.done) key = key && w.act === job ? key : ''; else chase(dt, t); grains.on = item === 'granules' ? 1 : 0; scent.on = item === 'sensors' ? 1 : 0; scent.from = [6.4, 1.4, 1.2]; if (item) { w.hold = { x: 0, z: 0, h: 0 }; K.flash(item === 'nucleus' ? 0.3 + 0.2 * sin(t * 4) : 0.1); if (item === 'nucleus') K.kick(dt * sin(t * 4) * 5); }
    if (w.act.play) play(dt, t); else if (mode) sick(dt, t); mould(dt, t); web(dt, t); C.update(dt, t); [grains, scent, cry].forEach((s) => s.run(dt, t)); plateI.m.visible = plates.on > 0; if (plates.on) plateI(t);
  };
  w.peek = () => ({ stage, speed, got, ate, grown, patches: patches.map((p) => [p.x, !!p.got]), spores: spores.filter((s) => !s.gone).map((s) => ({ x: s.x, z: s.z, life: s.life })), tips: threads.filter((h) => h.live).map((h) => ({ x: tip(h)[0], z: tip(h)[1] })) }); // for automated checks
  w.acts = [first, cells, you, job, { name: w.parts[4], play: true, flow: true, leave() { stage = ''; held = false; w.home = [0, 0, 0]; threads.length = spores.length = patches.length = 0; sweep(); C.clear(); flowG.visible = false; flowG.position.z = 0; w.reveal(false, true); } }, cases];
}
