// The bone marrow: the bone, the cells of the niche, you, the way home after a transplant, the game "find a niche, then keep the blood going", then what happens when the supply fails.
import * as THREE from 'three';
import { pelvis, grow } from '../shapes.js?v=3';
import { crowd, hex, tinted } from './arena.js?v=1';
import { swarm, flow, bars, tag, step } from './bits.js?v=2';

export default function (w, K, S) {
  const { P, Sound, PENTA, R, TAU, clamp, lerp, ease, stain, place } = K, { panel, tell, hint, verb, buzz, chime, scored, motes, pick } = S, { sin, cos, abs, hypot, sqrt, exp, PI } = Math, CX = '#46d9ff', SCF = '#5dffa0', TINT = ['#ff3d5a', '#c58bff', '#8fd6ff']; let grip = 0, antenna = 0, hunting = false;

  // ───────────────────────── the organ: bone, with red and yellow marrow lit up inside
  const first = { name: w.parts[0], text: w.organ, shot: { x: 0, y: 0.5, z: 0, w: 10.4, h: 9.4, el: 0.12, az: 0.2, turn: true }, build() {
    const s = (first.scene = S.stage(w, { floor: false })), m = pelvis(), g = new THREE.Group(); s.add(g); g.add(new THREE.Mesh(m.bone, stain('#dfe6ff', { fill: 0.045, rim: 0.85, pow: 1.9 })));
    const lights = (color, from, size) => { const at = m.inside.filter((_, i) => (i % 3 === 0) === from); return motes(g, at.length, color, (i, t, q) => { const p = at[i]; q.x = p[0] + sin(t * 0.7 + i) * 0.03; q.y = p[1] + cos(t * 0.6 + i * 2) * 0.03; q.z = p[2]; q.s = 0.75 + 0.35 * sin(t * 1.7 + i * 1.3); }, size); }, a = lights('#ff5470', false, 0.07), b = lights(w.color, true, 0.06); first.update = (dt, t) => { a(t); b(t); };
  } };

  // ───────────────────────── the cells of the niche
  const around = (color, n, r0, r1, size = 0.15) => (o, s) => motes(s, n, color, (i, t, q) => { const v = (t * 0.17 + i / n) % 1, a = i * 2.4, r = r0 + v * (r1 - r0); q.x = o.x + cos(a) * r; q.z = o.z + sin(a) * r; q.y = 1.3 + 0.3 * sin(i + t); q.s = sin(v * PI); }, size);
  const cells = S.lineup(w, {
    hsc: ['hsc', 1.7, 0, (o) => { let was = 0; return (t) => { const u = (t * 0.18) % 1; if (u < was) { o.flash = 1; K.ring(o.x, o.z, w.color, 4.4, 0.8); } was = u; }; }], reticular: [() => grow(K, 'reticular', '#46b8ff'), 1.15, 0.2, around(CX, 34, 1.2, 4)], endothelial: ['endothelial', 1.35, 0, S.vessel(w, '#ff5470', 2.4)],
    megakaryocyte: [() => grow(K, 'megakaryocyte', '#c58bff'), 1.5, 0.3, (o, s) => swarm(K, s, new THREE.SphereGeometry(0.26, 10, 8).scale(1, 0.5, 1), 22, '#e2c4ff', (i, t, q) => { const v = (t * 0.13 + i / 22) % 1, a = i * 2.4, r = 2 + v * 2.4; q.x = o.x + cos(a) * r; q.z = o.z + sin(a) * r; q.y = 1.2; q.s = sin(v * PI); })], macrophage: ['macrophage', 1.35, 0.4, S.eat],
  });

  // ───────────────────────── the tissue: a blood vessel, and the marrow on both sides of it
  const VZ = -11, VR = 3, OUTER = [[-7.2, -3], [7.2, -3], [-8.4, 3.4], [8.4, 3.4], [0, 6.2]], wallLook = stain('#ff5470', { fill: 0.035, rim: 0.85, pow: 2 }), tube = new THREE.Mesh(new THREE.CylinderGeometry(VR, VR, 80, 40, 40, true).rotateZ(PI / 2), wallLook); tube.position.set(0, 1.7, VZ); w.scene.add(tube);
  const wallNuclei = swarm(K, w.scene, new THREE.SphereGeometry(0.62, 14, 10).scale(1.7, 0.6, 0.8), 18, '#4a7bff', (i, t, q) => { const s = i % 2 ? 1 : -1; q.x = (i - 8.5) * 4.4; q.z = VZ + s * (VR - 0.1); q.y = 2; }, { fill: 0.45 });
  const support = [[-3.9, 2.5], [3.9, 2.5], [-13, 1.2], [12.8, 1.4], [-4.6, 9.6], [5.6, 10.4]].map(([x, z], i) => { const o = S.cell(w.scene, grow(K, 'reticular', '#46b8ff'), x, z, i * 1.3, i < 2 ? 0.92 : 1.05); w.cells.push(o); return o; }), mega = [[-14.6, -4, '#c58bff'], [14.4, 9.4, '#c58bff']].map(([x, z, c], i) => { const o = S.cell(w.scene, grow(K, 'megakaryocyte', c), x, z, i, 1.25); w.cells.push(o); return o; }), nurse = w.cell('macrophage', 14, -3.6, 0.6, 1);
  const pool = OUTER.map(([x, z], i) => { const o = S.cell(w.scene, K.cloneCell('hsc'), x, z, i * 1.7, 1.18); o.x0 = x; o.z0 = z; o.on = true; o.tint = o.mats[0].uniforms.uColor.value.clone(); w.cells.push(o); return o; }), rings = [[0, 0], ...OUTER].map(([x, z], i) => { const d = K.disc(w.color); d.position.set(x, 0.05, z); d.scale.setScalar(i ? 0.42 : 0.6); w.scene.add(d); d.s = d.scale.x; return d; });
  const C = crowd(w, K, 46, []), solid = hex(6.4, 31).filter(([x, z]) => abs(z - VZ) > VR + 2.6 && hypot(x, z - 3) > 14.5), fill = () => { C.clear(); solid.forEach(([x, z], i) => { if (i % 5 < 3) C.add({ x: x + R(-1, 1), z: z + R(-1, 1), r: R(1.3, 1.9), dim: 0.25 }); }); };

  // the blood: three kinds of cell. lev says how much there is of each
  const lev = [1, 1, 1], see = [1, 1, 1], pace = { v: 1, to: 1 }; let run = 0, bend = 0, bendTo = 0, clog = 0;
  const lane = (n) => Array.from({ length: n }, (_, i) => [((i * 0.618034) % 1), R(-0.7, 0.9), R(-1.9, 1.9), R(0, TAU), R(0.85, 1.15)]), LR = lane(K.coarse ? 44 : 64), LP = lane(44), LW = lane(14), spot = (l, k, i, n) => { const s = (l[0] + run * k) % 1; return [-38 + s * 76, 1.7 + l[1], VZ + l[2], clamp(see[n] * 1.05 * [LR, LP, LW][n].length - i, 0, 1) * l[4]]; };
  const red = new THREE.InstancedMesh(K.prop('prop_rbc')[0].geometry, K.bloodLook, LR.length); red.frustumCulled = false; w.scene.add(red);
  const crescent = swarm(K, w.scene, 'sickle', LR.length, '#ff3d5a', (i, t, q) => { const l = LR[i], [x, y, z, s] = spot(l, 1, i, 0); q.x = x; q.y = y; q.z = z; q.a = l[3] + t * 0.3; q.tilt = 0.4; q.s = s * bend * 0.95; }, { fill: 0.25 });
  const plates = swarm(K, w.scene, new THREE.SphereGeometry(0.24, 10, 8).scale(1, 0.5, 1), LP.length, TINT[1], (i, t, q) => { const [x, y, z, s] = spot(LP[i], 1.2, i, 1); q.x = x; q.y = y; q.z = z; q.s = s * 1.1; q.a = t + i; }), whites = swarm(K, w.scene, new THREE.IcosahedronGeometry(0.7, 3), LW.length, TINT[2], (i, t, q) => { const [x, y, z, s] = spot(LW[i], 0.72, i, 2); q.x = x; q.y = y; q.z = z; q.s = s; }, { fill: 0.22, rim: 1.1, wob: 0.12 });

  // a stem cell that goes on to become blood: it leaves its niche, grows, and its offspring enter the vessel
  const born = [], NB = 9, young = [0, 1, 2].map((k) => { const m = swarm(K, w.scene, new THREE.IcosahedronGeometry(1, 3), NB, TINT[k], (i, t, q) => { const b = born.filter((c) => c.k === k)[i]; if (!b) { q.s = 0; return; } const v = step(0, 1, b.t); q.x = lerp(b.x, b.tx, v); q.z = lerp(b.z, VZ + VR + 1.7, v); q.y = 1.5; q.s = (0.8 + (k === 1 ? 1 : 0.45) * v) * step(0, 0.15, b.t) * (1 - step(0.92, 1, b.t)); }, { fill: 0.14, rim: 1.1, wob: 0.14 }); return m; });
  const spray = [], NS = 150, sprayI = [0, 1, 2].map((k) => swarm(K, w.scene, new THREE.SphereGeometry([0.36, 0.22, 0.52][k], 10, 8).scale(1, k < 2 ? 0.55 : 1, 1), NS / 3, TINT[k], (i, t, q) => { const b = spray.filter((c) => c.k === k)[i]; if (!b) { q.s = 0; return; } const v = b.t; q.x = b.x + b.dx * v + v * v * 7; q.z = lerp(VZ + VR + 1.7, VZ + b.dz, step(0, 0.7, v)); q.y = 1.8; q.s = step(0, 0.1, v) * (1 - step(0.8, 1, v)); }));
  const become = (k, x, z, gain = 0) => { born.push({ k, x, z, tx: x * 0.75 + R(-1, 1), t: 0, gain }); };
  function growing(dt) {
    for (const b of [...born]) if ((b.t += dt * 0.95) >= 1) { born.splice(born.indexOf(b), 1); const n = [14, 14, 6][b.k]; for (let i = 0; i < n; i++) spray.push({ k: b.k, x: b.tx + R(-0.8, 0.8), dx: R(-1.6, 1.6), dz: R(-1.8, 1.8), t: -i * 0.03 }); K.burst(b.tx, 1.6, VZ + VR + 1.7, TINT[b.k], 8, 5); if (b.gain) { lev[b.k] = Math.min(1, lev[b.k] + b.gain); Sound.tone(PENTA[b.k * 2] / 2, 0.3, 'triangle', 0.1); } }
    for (const b of [...spray]) if ((b.t += dt * 0.7) >= 1) spray.splice(spray.indexOf(b), 1);
  }
  const wipe = () => { born.length = spray.length = 0; }, home = () => { w.hold = { x: 0, z: 0, h: 0 }; }, whole = () => { lev.fill(1); pool.forEach((o) => { o.on = o.seen = true; o.x = o.x0; o.z = o.z0; o.dim = 0; }); };

  // the two signals of the niche, the sticky proteins of the vessel, and your antennas
  const F = {
    cx: flow(K, w.scene, new THREE.IcosahedronGeometry(0.2, 1), 90, CX, (v, i, q) => { const o = support[i % 2 ? 0 : 1], a = i * 2.4, k = 1 - (1 - v) ** 1.5; q.x = o.x + cos(a) * 1.4 * (1 - k) + ((i % 9) - 4) * 1.1 * k; q.z = lerp(o.z, VZ + 1 + sin(i) * 1.5, k); q.y = 1.6; }, { speed: 0.13 }), near: flow(K, w.scene, new THREE.IcosahedronGeometry(0.17, 1), 40, CX, (v, i, q) => { const o = support[i % 2]; q.x = lerp(o.x, sin(i * 2.4) * 1.5, v); q.z = lerp(o.z, 0.6 + cos(i * 2.4) * 0.9, v); q.y = 1.9; }, { speed: 0.35 }), scf: flow(K, w.scene, new THREE.OctahedronGeometry(0.24), 26, SCF, (v, i, q) => { const o = support[(i + 1) % 2]; q.x = lerp(o.x, cos(i * 1.7) * 1.5, v); q.z = lerp(o.z, 0.9 + sin(i * 1.7) * 0.8, v); q.y = 2.1; }, { speed: 0.3 }),
  }, sticky = swarm(K, w.scene, new THREE.CapsuleGeometry(0.09, 0.5, 3, 8).rotateX(PI / 2), 30, '#ffb52e', (i, t, q) => { q.x = (i - 14.5) * 0.62 + sin(i * 5) * 0.15; q.z = VZ + VR - 0.5; q.y = 1.7 + sin(i * 2.4) * 0.7; q.s = grip; }), pins = swarm(K, w.scene, new THREE.CapsuleGeometry(0.1, 0.34, 3, 8).rotateZ(PI / 2), 16, CX, (i, t, q) => { const a = (i / 16) * TAU + t * 0.12; q.x = P.x + cos(a) * 1.95; q.z = P.z + sin(a) * 1.95; q.y = 1.5; q.a = -a; q.s = antenna; }, { fill: 0.8 });

  // ───────────────────────── you, up close
  const NEAR = { x: 0, y: 1.2, z: 0.4, w: 12, h: 8.4, el: 0.85, drift: 0.03 }, MID = { x: 0, y: 1, z: -2.6, w: 23, h: 15, el: 0.88, drift: 0.02 }, WIDE = { x: 0, y: 1, z: -1.6, w: 36, h: 24, el: 0.92, drift: 0.02 };
  const you = { name: w.parts[2], steps: true, shot: NEAR, items: w.you.map(([key, name, text]) => ({ key, name, text })), enter() { wipe(); whole(); w.reveal(false, true); C.clear(); } }, future = [[4.4, -1.6], [4.9, 1.4], [3.4, 3.6]];
  Object.assign(you.items[0], { at: () => [-3.3, 1.8, -1.6] }); Object.assign(you.items[1], { at: () => [0, 1, 3.7] }); Object.assign(you.items[2], { at: () => [4.6, 2, -2.6] });
  const kinds = [0, 1, 2].map((k) => { const m = k ? new THREE.Mesh(k === 1 ? new THREE.SphereGeometry(0.42, 16, 12).scale(1, 0.5, 1) : new THREE.IcosahedronGeometry(0.78, 3), stain(TINT[k], { fill: 0.25, rim: 1, wob: k === 2 ? 0.12 : 0 })) : new THREE.Mesh(K.prop('prop_rbc')[0].geometry, stain(TINT[0], { solid: true, fill: 0.25, rim: 0.9 })); m.v = 0; w.scene.add(m); return m; });

  // ───────────────────────── the way home, step by step
  let key = '', clock = 0, due = 0, turn = 0, twin = null; const job = S.job(w, MID, {
    float: { shot: { ...MID, z: VZ + 1, w: 21, h: 12 }, tags: [['Blood', '#ff6b81', () => [-7, 2, VZ - 3.6]]] }, follow: { shot: { ...MID, z: -5, w: 21, h: 15 }, tags: [['CXCL12', CX, () => [4.4, 2, -4.6]], ['Stromal cell', '#46b8ff', () => [-7.6, 2, 1.6]]] }, hold: { shot: { ...MID, z: -7, w: 17, h: 11 }, tags: [['E-selectin', '#ffb52e', () => [5.4, 2, VZ + VR + 1.4]]] },
    settle: { shot: { ...MID, z: 0.6, w: 17, h: 11.5 }, tags: [['CXCL12', CX, () => [-3.9, 2, 5.6]], ['SCF', SCF, () => [3.9, 2, 5.6]]] }, divide: { shot: { ...MID, z: -3, w: 21, h: 15 }, tags: [['Stem cell', w.color, () => [-4.6, 2, 0.8]], ['Future blood cells', TINT[0], () => [6.6, 2, -4.4]]] }, why: { shot: WIDE, tags: [['Red cells', TINT[0], () => [-13, 1, VZ - 4]], ['Platelets', TINT[1], () => [0, 1, VZ - 4]], ['White cells', TINT[2], () => [13, 1, VZ - 4]]] },
  });
  job.items.forEach((it) => (it.on = () => { key = it.key; clock = 0; due = 0.4; wipe(); const alone = ['float', 'follow', 'hold'].includes(key); pool.forEach((o) => (o.seen = key === 'why')); rings.forEach((d, i) => (d.to = key === 'why' || (!i && !alone) ? 1 : !i ? 0.35 : 0)); if (key === 'float') { P.x = -6; P.z = VZ; } }));
  job.enter = () => { whole(); w.reveal(true); pool.forEach((o) => { o.seen = false; o.show = 0; }); fill(); }; job.leave = () => { key = ''; wipe(); home(); whole(); };
  function way(dt, t) {
    if (key === 'float') w.hold = { x: sin(t * 0.35) * 2.4, z: VZ + sin(t * 0.8) * 0.5, h: t * 0.5 }; else if (key === 'follow') w.hold = { x: lerp(-1.5, 0, step(0, 3, clock)), z: lerp(VZ, VZ + 1.2, step(0.5, 4, clock)), h: -PI / 2 };
    else if (key === 'hold') { const c = clock % 7, z = c < 2.6 ? VZ + 1.2 : lerp(VZ + 1.2, -4.4, step(2.6, 4.8, c)); w.hold = { x: c < 2.6 ? lerp(-3.4, 0, step(0, 2.4, c)) : 0, z, h: -PI / 2 }; if (c > 2.8 && c < 4 && Math.random() < dt * 5) K.kick(-2.4); } else home();
    if (key === 'divide' && (due -= dt) < 0) { due = 3.6; K.kick(-6); K.flash(0.8); K.ring(0, 0, w.color, 5); w.after(0.35, () => key === 'divide' && become(turn++ % 3, 2, -0.8)); } if (key === 'why' || key === 'all') work(dt, 0.62);
  }
  const work = (dt, every) => { if ((due -= dt) < 0) { due = every; const o = pick(pool.filter((q) => q.seen && q.dim < 0.3)); if (o) { o.flash = 0.8; become(turn++ % 3, o.x, o.z); } } };

  // ───────────────────────── round 1: find a free niche by its signal
  const SPOTS = [[-21, 5], [-9, 16], [7, 6], [22, 13], [4, -27], [-15, -26], [21, -22]], hunt = Array.from({ length: 5 }, (_, i) => { const n = S.cell(w.scene, grow(K, 'reticular', '#46b8ff'), 0, 0, i, 1), g = S.cell(w.scene, K.cloneCell('hsc'), 0, 0, i * 2, 1.18), d = K.disc(w.color); w.scene.add(d); [n, g].forEach((o) => { o.seen = false; o.show = 0; o.g.visible = false; }); d.visible = false; return { n, g, d, x: 0, z: 0 }; });
  const scent = swarm(K, w.scene, new THREE.IcosahedronGeometry(0.2, 1), 150, CX, (i, t, q) => { const h = hunt[i % 5], v = (t * 0.1 + i * 0.7549) % 1, a = i * 2.4, r = 1.5 + v * 13; q.x = h.x + cos(a) * r; q.z = h.z + sin(a) * r; q.y = 1.5; q.s = hunting && !h.been ? sin(v * PI) * (1.1 - v * 0.5) : 0; }); let sig = 0, was = 0, sniff = 0, stay = 0, look = 0, quiet = 0;
  const say = (text, ok, s = 1.8) => { hint(text, ok); quiet = s; };
  function seek() {
    stage = 'seek'; hunting = true; sig = was = stay = look = quiet = 0; sniff = 1; w.hold = w.focus = null; w.reveal(false, true); wipe(); lev.fill(1); rings.forEach((d) => (d.to = 0)); P.x = -26; P.z = VZ; P.vx = P.vz = 0; tell(w, 'home'); verb(w);
    const s = [...SPOTS].sort(() => Math.random() - 0.5).slice(0, 5); hunt.forEach((h, i) => { [h.x, h.z] = s[i]; h.free = null; h.been = false; h.n.x = h.x + 2.7; h.n.z = h.z + 1.6; h.g.x = h.x; h.g.z = h.z; h.d.position.set(h.x, 0.05, h.z); });
    C.clear(); hex(8.2, 32).forEach(([x, z]) => { if (abs(z - VZ) > VR + 2.4 && hunt.every((h) => hypot(h.x - x, h.z - z) > 6.2)) C.add({ x: x + R(-1, 1), z: z + R(-1, 1), r: R(1.5, 2.1), dim: 0.2 }); });
    B = bars(K, S, [['CXCL12 signal', CX]]); say(w.told.home, true, 4);
  }
  function smell(dt, t) {
    look += dt; quiet -= dt; const inFlow = abs(P.z - VZ) < VR - 0.4; if (inFlow) P.vx += dt * 26; const edge = abs(abs(P.z - VZ) - VR) < 0.9; if (edge) { P.vz *= exp(-7 * dt); if (abs(P.vz) > 1.5 && Math.random() < dt * 6) K.kick(-2); }
    const open = hunt.filter((h) => !h.been), d = (h) => hypot(h.x - P.x, h.z - P.z), best = open.sort((a, b) => d(a) - d(b))[0]; if (!best) return; const s = exp(-Math.max(0, d(best) - 2) / 15); sig = lerp(sig, s, ease(6, dt)); B?.set(0, sig, `${Math.round(sig * 100)}%`);
    if ((sniff -= dt) < 0) { sniff = 0.7; const c = sig - was; was = sig; if (quiet < 0 && P.speed > 3) hint(c > 0 ? w.hints.warm : w.hints.cold, c > 0); if (c > 0.004) Sound.tone(220 + sig * 440, 0.1, 'sine', 0.04); }
    w.want = look > 40 ? best : null;
    hunt.forEach((h) => { if (h.free === null && d(h) < 11) { const n = hunt.filter((q) => q.free === false).length; h.free = n > 1 || (n === 1 && Math.random() < 0.4); } const seen = d(h) < 11 || h.been; h.n.seen = seen; h.g.seen = seen && !h.free; });
    if (d(best) < 4.2) { if (!best.free) { best.been = true; best.g.flash = 1.3; buzz(); K.kick(-5); say(w.hints.taken, false, 2.6); was = 0; } else { stay += dt; K.flash(stay * 0.25); if (quiet < 0 || stay < 0.1) hint(w.hints.stay, true); P.vx *= exp(-2 * dt); P.vz *= exp(-2 * dt); if (stay > 1.8) { stage = 'won'; w.want = null; w.hold = { x: best.x, z: best.z, h: 0 }; best.n.flash = 1.4; K.ring(best.x, best.z, w.color, 9); say(w.hints.settled, true, 9); scored(w, () => K.cut(round), 2.2); } } } else stay = Math.max(0, stay - dt * 2);
  }

  // ───────────────────────── rounds 2 and 3: keep the blood going without using up the stem cells
  const DRAIN = [0.017, 0.029, 0.041], GAIN = [0.32, 0.34, 0.36], LONG = [32, 36], DO = [['Copy', w.color], ['Red cell', TINT[0]], ['Platelet', TINT[1]], ['White cell', TINT[2]]], ICON = ['<circle cx="15" cy="16" r="9"/><circle cx="29" cy="16" r="9"/>', '<circle cx="22" cy="16" r="11"/><circle cx="22" cy="16" r="4" opacity=".35" fill="#000"/>', '<ellipse cx="14" cy="12" rx="5" ry="3.4"/><ellipse cx="28" cy="10" rx="5" ry="3.4"/><ellipse cx="21" cy="21" rx="5" ry="3.4"/>', '<circle cx="22" cy="16" r="12" opacity=".55"/><circle cx="19" cy="14" r="4"/><circle cx="25" cy="15" r="4"/><circle cx="21" cy="20" r="4"/>'];
  let stage = '', B = null, left = 0, busy = 0, alarm = '', event = 0; const news = tag(K, 'Wound', '#ff5c7a'), stems = () => pool.filter((o) => o.on).length + 1;
  function round() {
    if (!w.act.play) return; if (!w.round) return seek(); hunting = false; hunt.forEach((h) => { h.n.seen = h.g.seen = false; h.n.show = h.g.show = 0; }); stage = 'keep'; const r = w.round; home(); P.x = P.z = 0; w.want = null; w.focus = { x: 0, z: -2.4, w: 25, h: 25 }; wipe(); w.reveal(true, true); fill(); rings.forEach((d) => (d.to = 1));
    lev[0] = 0.92; lev[1] = 0.88; lev[2] = 0.84; pool.forEach((o, i) => { o.on = o.seen = i < 3; o.show = +o.on; }); left = LONG[r - 1]; busy = 0; alarm = ''; event = 0; quiet = 0; tell(w, r === 1 ? 'day' : 'alarm'); verb(w, 'Copy yourself');
    B = bars(K, S, [['Red cells', TINT[0]], ['Platelets', TINT[1]], ['White cells', TINT[2]]], `<div class="trio quad">${DO.map(([name, c], i) => `<button data-i="${i}" style="--c:${c}"><svg viewBox="0 0 44 32" aria-hidden="true" style="fill:${c};stroke:none">${ICON[i]}</svg><span>${name} <kbd>${i + 1}</kbd></span></button>`).join('')}</div>`); panel.querySelectorAll('.quad button').forEach((b) => (b.onclick = () => { act(+b.dataset.i); K.focus(); })); say(w.told[r === 1 ? 'day' : 'alarm'], true, 5);
  }
  function act(i) {
    if (stage !== 'keep' || K.busy()) return; if (!i) { if (busy > 0) return; const o = pool.find((q) => !q.on); if (!o) { buzz(); return say(w.hints.full); } busy = 1.1; o.on = o.seen = true; o.x = 0; o.z = 0; o.show = 0.4; o.flash = 1.2; K.kick(-6); K.flash(0.8); Sound.tone(PENTA[3], 0.25, 'triangle', 0.1); return say(w.hints.copy, true, 1.1); }
    const o = pool.filter((q) => q.on && hypot(q.x - q.x0, q.z - q.z0) < 1).pop() || pool.find((q) => q.on); if (!o) { buzz(); return say(w.hints.last); } o.on = o.seen = false; o.show = 0; become(i - 1, o.x, o.z, GAIN[i - 1]); Sound.tone(PENTA[i], 0.2, 'triangle', 0.09); say(w.hints.made, true, 1.2);
  }
  function keep(dt, t) {
    quiet -= dt; busy -= dt; const live = stage === 'keep', hot = [1, 1, 1];
    if (live) {
      const s0 = Math.ceil(left); left -= dt; if (Math.ceil(left) !== s0) K.renderMe(); event += dt;
      if (w.round === 2) { const a = event > 5 && event < 14 ? 'wound' : event > 19 && event < 29 ? 'germs' : ''; if (a !== alarm) { alarm = a; if (a) { buzz(); say(w.hints[a], false, 3); K.ring(a === 'wound' ? 10 : -10, VZ, a === 'wound' ? '#ff5c7a' : TINT[2], 9); if (a === 'wound') { lev[0] = Math.max(0.2, lev[0] - 0.2); lev[1] = Math.max(0.2, lev[1] - 0.25); } } } if (a === 'wound') { hot[0] = 1.9; hot[1] = 2.1; } if (a === 'germs') hot[2] = 2.2; }
      lev.forEach((v, i) => { lev[i] = Math.max(0, v - DRAIN[i] * hot[i] * (w.round === 2 ? 1.05 : 1) * dt); }); if (alarm === 'wound' && Math.random() < dt * 9) K.burst(10 + R(-1, 1), 1.7, VZ - VR, TINT[Math.random() < 0.6 ? 0 : 1], 3, 5);
      const n = stems(), low = lev.indexOf(Math.min(...lev)); if (quiet < 0) hint(n < 2 ? w.hints.last : lev[low] > 0.8 ? w.hints.calm : '', lev[low] > 0.8 && n > 1);
      if (lev[low] <= 0) { stage = 'lost'; verb(w); buzz(); K.kick(-7); hint(w.hints.over); w.after(2.8, round); } else if (left <= 0) { stage = 'won'; alarm = ''; verb(w); hint(w.hints.done || w.hints.calm, true); pool.forEach((o) => (o.flash = 1)); K.ring(0, 0, w.color, 20); scored(w, round, 2.4); }
    }
    lev.forEach((v, i) => B?.set(i, v, `${Math.round(v * 100)}%`)); panel.querySelectorAll('.bars .held i').forEach((b, i) => b.classList.toggle('bad', lev[i] < 0.25)); panel.querySelectorAll('.quad button').forEach((b, i) => { const off = i ? stems() < 2 : stems() > 5; if (b.classList.contains('off') !== off) b.classList.toggle('off', off); });
    news.text(alarm === 'germs' ? 'Infection' : 'Wound'); news.at(alarm === 'germs' ? -9 : 9, 2, VZ - 3.6, alarm && live ? 1 : 0);
  }
  w.begin = () => { whole(); round(); }; w.press = (down) => { if (down && w.round) act(0); }; w.key = (k) => { if (stage === 'keep' && '1234'.includes(k)) { act(+k - 1); return true; } return false; };
  w.sub = () => (w.round ? `Round ${Math.min(w.round + 1, 3)} of 3: ${Math.max(0, Math.ceil(left))} s left` : 'Find a niche, round 1 of 3');

  // ───────────────────────── health and disease
  let mode = '', age = 0, open = false, fatTo = 0; const raid = Array.from({ length: 5 }, (_, i) => { const o = S.cell(w.scene, tinted(K, 'tcell', '#8fa0ff')(), 0, 0, 0, 0.95); o.seen = false; o.show = 0; o.g.visible = false; o.a = i * 1.26; return o; }), FAT = [[-7.2, -3, 2.3], [7.2, -2.8, 2.5], [-8.4, 3.4, 2.6], [8.2, 3.6, 2.4], [0.2, 6.4, 2.4], [-11, 9, 2.6], [11, 9.4, 2.4], [-3.6, 2.6, 1.6], [3.8, 2.4, 1.7], [-13, 0.2, 2.2], [12.6, 0.2, 2.1]];
  const fat = FAT.map(([x, z, r], i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 4), stain('#ffe9b0', { fill: 0.05, rim: 1, pow: 2.3 })); m.position.set(x, r * 0.7, z); m.scale.setScalar(0); m.r = r; m.d = i * 0.3; w.scene.add(m); return m; }), odd = new THREE.Color('#ff4fc3'), donor = new THREE.Color(SCF);
  const cases = { name: w.parts[5], steps: true, flow: true, shot: WIDE, items: w.cases.map(([key, name, text, verb, after]) => ({ key, name, text, verb, after, on() { mode = key; age = 0; due = 0.3; open = false; wipe(); whole(); rings.forEach((d) => (d.to = 1)); pool.forEach((o) => { o.odd = 0; o.gift = 0; }); raid.forEach((o, i) => { o.seen = key === 'aplastic'; o.show = 0; o.x = -9 + i * 4.4; o.z = VZ + 3.6; }); } })), enter() { fill(); w.reveal(true, true); }, leave() { mode = ''; raid.forEach((o) => (o.seen = false)); wipe(); whole(); } };
  cases.items[1].press = () => { open = true; age = 0; chime(1); pool.forEach((o, i) => { o.gift = 1; o.x = -12 + i * 5; o.z = VZ; o.seen = false; o.show = 0; }); }; cases.items[2].press = () => { open = true; age = 0; chime(1); pool.forEach((o) => { o.flash = 1.6; K.ring(o.x, o.z, '#ffffff', 5); }); };
  function sick(dt, t) {
    age += dt; bendTo = mode === 'sickle' ? (open ? 1 - step(1.5, 5, age) : 1) : 0; clog = mode === 'sickle' && !open ? 1 : 0; fatTo = mode === 'aplastic' ? (open ? 0 : 1) : 0; C.list.forEach((c, i) => (c.seen = !(fatTo && i % 4 && age > 1 + i * 0.12)));
    if (mode === 'aplastic') { const back = open && age > 4; lev.forEach((v, i) => { lev[i] = lerp(v, back ? 1 : 0.16, ease(back ? 0.9 : 0.5, dt)); }); pool.forEach((o, i) => { if (!open) { o.dim = lerp(o.dim, clamp((age - 0.8 - i * 0.7) * 0.7, 0, 0.85), ease(3, dt)); o.seen = age < 2.6 + i * 0.8; } else { o.seen = true; o.dim = 0; if (age > 0.6 + i * 0.35) { o.x = lerp(o.x, o.x0, ease(1.5, dt)); o.z = lerp(o.z, o.z0, ease(1.5, dt)); } } });
      raid.forEach((o, i) => { o.seen = !open; const q = pool[i], a = o.a + t * 0.4; o.x = lerp(o.x, q.x0 + cos(a) * 3, ease(1.2, dt)); o.z = lerp(o.z, q.z0 + sin(a) * 2.6, ease(1.2, dt)); }); if (open && age > 4) work(dt, 0.7); }
    else work(dt, 0.62); if (mode === 'clone') pool.forEach((o, i) => { const v = [4, 1, 6.5, 2.5, 9][i]; if (age > v && !o.odd) { o.odd = 1; o.flash = 1.4; K.ring(o.x, o.z, '#ff4fc3', 5); } });
  }

  w.quiet = () => { news.at(0, 0, 0, 0); wipe(); };
  w.update = (dt, t) => {
    const a = w.act, item = a === you ? w.you[w.item][0] : ''; if (!(a === job && !w.done)) key = ''; clock += dt; if (a !== cases) { mode = ''; bendTo = clog = fatTo = 0; } if (!a.play && stage) { stage = ''; w.quiet(); }
    if (key) way(dt, t); else if (a.play) stage === 'seek' || hunting ? stage === 'seek' && smell(dt, t) : keep(dt, t); else if (mode) sick(dt, t);
    pool.forEach((o) => { if (stage === 'keep' || stage === 'won') { o.x = lerp(o.x, o.x0, ease(4, dt)); o.z = lerp(o.z, o.z0, ease(4, dt)); } o.mats[0].uniforms.uColor.value.lerp(mode === 'clone' && o.odd ? odd : o.gift && mode ? donor : o.tint, ease(3, dt)); }); [...hunt.flatMap((h) => [h.n, h.g]), ...raid].forEach((o) => S.paint(o, dt, t)); hunt.forEach((h) => { h.d.visible = h.n.show > 0.02 && hunting; h.d.scale.setScalar(0.5 * h.n.show); h.d.material.uniforms.uHot.value = h.free ? 0.6 + 0.4 * sin(t * 5) : 0; });
    rings.forEach((d, i) => { d.to ??= 0; d.v = lerp(d.v || 0, a === you ? 0 : d.to, ease(4, dt)); d.visible = d.v > 0.02; d.scale.setScalar(d.s * d.v); d.material.uniforms.uHot.value = lerp(d.material.uniforms.uHot.value, stage === 'keep' && (!i || pool[i - 1].on) ? 1 : 0, ease(4, dt)); });
    antenna = lerp(antenna, +(item === 'antenna' || key === 'follow' || hunting), ease(4, dt)); grip = lerp(grip, +(key === 'hold'), ease(4, dt)); pins(t); pins.m.visible = antenna > 0.01; sticky(t); sticky.m.visible = grip > 0.01; F.cx.on = key === 'follow' || key === 'hold' ? 1 : 0; F.near.on = item === 'antenna' || key === 'settle' ? 1 : 0; F.scf.on = key === 'settle' ? 1 : 0; for (const k in F) F[k].run(dt, t); scent(t); scent.m.visible = hunting; if (item === 'sleep') K.flash(0.1 + 0.1 * sin(t * 1.2));
    kinds.forEach((m, i) => { m.v = lerp(m.v, item === 'choice' ? 1 : 0, ease(4, dt)); m.visible = m.v > 0.02; const [x, z] = future[i]; m.position.set(lerp(0, x, m.v), 1.6 + 0.12 * sin(t * 1.6 + i), lerp(0, z, m.v)); m.scale.setScalar(m.v * (i ? 1.15 : 1.25)); m.rotation.set(0.5, t * 0.5, 0); });
    fat.forEach((m) => { m.scale.setScalar(lerp(m.scale.x, fatTo && age > m.d + 1.5 ? m.r : 0, ease(1.4, dt))); m.visible = m.scale.x > 0.02; });
    bend = lerp(bend, bendTo, ease(3, dt)); pace.v = lerp(pace.v, clog ? 0.28 + 0.22 * Math.max(0, sin(t * 0.9)) : 1, ease(2, dt)); run += dt * 0.045 * pace.v; see.forEach((v, i) => { see[i] = lerp(v, lev[i], ease(2.5, dt)); }); if (key === 'float' || key === 'why') lev.fill(1);
    LR.forEach((l, i) => { const [x, y, z, s] = spot(l, 1, i, 0); red.setMatrixAt(i, place(x, y, z, l[3], s * 1.02 * (1 - bend * (i % 5 ? 1 : 0)), t * 0.7 + l[3], l[3])); }); red.instanceMatrix.needsUpdate = true; crescent.m.visible = bend > 0.02; if (crescent.m.visible) crescent(t); plates(t); whites(t); whites.m.material.uniforms.uColor.value.lerp(mode === 'clone' && age > 4 ? odd : tintW, ease(1, dt)); growing(dt); young.forEach((f) => f(t)); sprayI.forEach((f) => f(t)); wallNuclei(t); C.update(dt, t); if (!a.play || !hunting) w.solids = [];
  };
  const tintW = new THREE.Color(TINT[2]);
  w.peek = () => ({ stage, sig, lev: [...lev], stems: stems(), left, alarm, stay, hunt: hunt.map((h) => ({ x: h.x, z: h.z, free: h.free, been: h.been })) }); // for automated checks
  w.acts = [first, cells, you, job, { name: w.parts[4], play: true, flow: true, leave() { stage = ''; hunting = false; alarm = ''; w.want = null; w.quiet(); hunt.forEach((h) => { h.n.seen = h.g.seen = false; h.n.show = h.g.show = 0; }); home(); whole(); } }, cases];
}
