// The lung: the airways, the cells of an air sac, you and how you eat, one meal step by step, the game "eat or spare", then what happens when no one clears up.
import * as THREE from 'three';
import { lungs, grow } from '../shapes.js?v=3';
import { crowd, hex, step, stream, bar, gifts, chase, PIN } from './arena.js?v=1';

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

  // ───────────────────────── the cells of an air sac
  const cells = S.lineup(w, {
    macrophage: ['macrophage', 1.5, 0, S.eat],
    type1: [() => grow(K, 'type1', '#8fb4ff'), 1.25, 0, (o, s) => motes(s, 24, '#7fe0ff', (i, t, q) => { const v = (t * 0.3 + i / 24) % 1; q.x = o.x - 3 + ((i * 2.7) % 6); q.z = o.z + sin(i * 2.4) * 0.9; q.y = 4 - v * 3.8; q.s = Math.min(1, v * 5) * Math.min(1, (1 - v) * 5); }, 0.15)],
    type2: [() => grow(K, 'type2', '#46ff8f'), 1.7, 0, (o, s) => motes(s, 26, '#ffe9a8', (i, t, q) => { const v = (t * 0.22 + i / 26) % 1, a = i * 2.4, r = 1.3 + v * 2.6; q.x = o.x + cos(a) * r; q.z = o.z + sin(a) * r * 0.8; q.y = 1.4 + sin(v * PI) * 1.1; q.s = sin(v * PI); })],
    endothelial: ['endothelial', 1.1, 0, S.vessel(w, '#2ff5d0', 2.35), 4.6],
    neutrophil: ['neutrophil', 1.7, 0.4, S.eat],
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

  // ───────────────────────── one meal, step by step
  let key = '', A, B, wait = 0; const leak = { x: 0, z: -9 }; const near = { x: 1.2, y: 1, z: 0, w: 25, h: 14, el: 0.86, drift: 0.02 }, wide = { x: 0, y: 1, z: -1, w: 46, h: 30, el: 0.95, drift: 0.02 };
  const pair = () => { A = C.add({ x: 8.6, z: -0.6, r: 2.4, ...ILL }); B = C.add({ x: -8, z: 0.8, r: 2.5, pins: { cd47: 1 } }); };
  const job = S.job(w, near, {
    find: { tags: [['ATP', '#ffd0ff', () => [4.6, 2, 3]], ['Dying cell', '#c9d2ff', () => [8.6, 2, 4.2]]] }, read: { tags: [['Phosphatidylserine', PIN.ps, () => [8.6, 3, -4.6]]] }, spare: { shot: { ...near, x: -2.6 }, tags: [['CD47', PIN.cd47, () => [-8, 3, -4.4]], ['Healthy cell', '#46ff8f', () => [-8, 2, 4.6]]] },
    eat: { shot: { ...near, x: 2, w: 21, h: 12 }, tags: [['Enzymes', '#ffe14f', () => [0, 2, 4.4]]] }, calm: { shot: wide, tags: [['IL-10', '#5dffa0', () => [6, 2, -6.5]]] }, why: { shot: wide, tags: [['Leaking cell', '#ff3a5c', () => [leak.x, 2, leak.z - 3.6]]] },
  }); job.items.forEach((it) => (it.on = () => { const was = key; key = it.key; if (key === 'calm' || key === 'why') { if (was !== 'calm' && was !== 'why') { lay(); A = B = null; } wait = 1.2; } else if (!A || !C.list.includes(A) || was === 'calm') { C.clear(); pair(); } }));
  job.enter = () => { w.reveal(false); C.clear(); A = null; }; job.leave = () => { key = ''; call.on = calmer.on = acid.on = 0; meals.length = 0; C.clear(); };
  function meal(dt) {
    call.on = key === 'find' ? 1 : 0; call.from = [8.6, 1.7, -0.6]; call.to = [0.6, 1.7, 0]; calmer.on = key === 'calm' ? 1 : 0; calmer.from = [0, 1.7, 0]; acid.on = key === 'eat' && meals.length === 0 && !A ? 1 : 0;
    if (A) { A.lit = key === 'read' ? 0.15 : 0; A.dim = key === 'spare' ? 0.5 : 0; B.dim = key === 'spare' ? 0 : 0.45; }
    if (key === 'eat') { if (A && w.read > 1.1) { const a = A; A = null; eat(a, P); wait = 3.4; } else if (!A && (wait -= dt) < 0) A = C.add({ x: 8.6, z: -0.6, r: 2.4, ...ILL }); }
    if (key === 'calm') { if ((wait -= dt) < 0) { wait = 2.6; K.ring(0, 0, '#5dffa0', 24, 0.6); } C.list.forEach((c) => { c.lit = 0.25 + 0.15 * sin(TIME() * 2 + c.ph); }); }
    if (key === 'why') { C.list.forEach((c) => (c.lit = 0)); if ((wait -= dt) < 0) { wait = 1.5; const c = pick(C.list.filter((q) => q.look === 'well')); if (c) { Object.assign(c, ILL, { pins: { ps: 1 }, die: 2.6 }); } } for (const c of [...C.list]) if (c.die && (c.die -= dt) <= 0) { const q = { x: c.x, z: c.z, r: c.r }; Object.assign(leak, q); spill(c); C.add({ ...q, pins: { cd47: 0.6 } }); } }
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
  let mode = '', age = 0, open = false; const cases = { name: w.parts[5], steps: true, flow: true, shot: wide, items: w.cases.map(([key, name, text, verb, after]) => ({ key, name, text, verb, after, on() { mode = key; age = 0; open = false; wait = 0.5; meals.length = 0; lay(); mates.forEach((m) => { m.t = null; m.x = m.x0; m.z = m.z0; }); set(); } })), enter() { w.reveal(true, true); }, leave() { mode = ''; flood = 0; meals.length = 0; C.clear(); mates.forEach((m) => (m.dim = 0)); } };
  cases.items[3].press = () => { open = true; age = 0; C.list.forEach((c) => { if (c.look === 'tumour') { c.pins = { ab: 1.2, ps: 0.8 }; c.flash = 1; c.soft = Math.random() < 0.5; } }); K.ring(0, 0, '#ffffff', 26, 0.8); };
  function set() {
    if (mode === 'athero') { C.clear(); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 4.8 + Math.sqrt(i) * 2.7; C.add({ x: cos(a) * r, z: sin(a) * r * 0.8 - 1, r: 2, lift: (i % 3) * 0.7, ...ILL, pins: { ps: 0.6 }, seen: false, at: 0.4 + i * 0.16 }); } }
    if (mode === 'cancer') { C.list.filter((_, i) => i % 2 === 0).forEach((c) => Object.assign(c, { look: 'tumour', pins: { cd47: 1.3 }, r: 2.6 })); }
  }
  function sick(dt) {
    age += dt; const slow = mode === 'athero' || mode === 'pap'; mates.forEach((m) => (m.dim = lerp(m.dim, slow ? 0.55 : 0, ease(2, dt)))); flood = lerp(flood, mode === 'pap' ? clamp(age / 7, 0, 1) : 0, ease(mode === 'pap' ? 2 : 4, dt));
    if (mode === 'healthy') { if ((wait -= dt) < 0) { wait = 1.7; const c = pick(C.list.filter((q) => q.look === 'well')); if (c) Object.assign(c, ILL, { pins: { ps: 1 } }); } roam(dt, (q) => q.look === 'dying'); if (C.list.length < 18) lay(); }
    if (mode === 'athero') { C.list.forEach((c) => { if (!c.seen && age > c.at) { c.seen = true; c.flash = 0.6; } }); if ((wait -= dt) < 0) { wait = 1.8; const c = pick(C.list.filter((q) => q.seen)); if (c) { K.burst(c.x, 1.6, c.z, '#ff3a5c', 14, 8); c.hot = 1; } } }
    if (mode === 'cancer') roam(dt, (q) => q.look === 'tumour' && (!open || q.soft) && !(q.skip > age), (m, c) => { if (c.soft) return eat(c, m); if (m.wait > 0.9) { c.flash = 0.6; c.skip = age + 7; } }); // they touch it, feel the CD47 and move on
  }

  w.quiet = () => { meals.length = 0; };
  w.update = (dt, t) => {
    now = t; const item = w.act === you ? w.you[w.item][0] : '', on = w.act === job && !w.done; if (!on) key = ''; else meal(dt); if (item) { prey.t += dt; rim.on = item === 'receptors' ? 1 : 0; acid.on = item === 'lysosome' ? 1 : 0; if (item === 'receptors') K.flash(0.15); if (item === 'arms' && !C.list.length && prey.t > 0.4) { const c = C.add({ x: 5.6, z: 0.4, r: 1.7, ...ILL }); w.after(1.3, () => C.list.includes(c) && eat(c, P, () => (prey.t = -0.8))); } }
    if (w.act.play) play(dt); else if (mode) sick(dt); if (!w.act.play) { bag.clear(); if (!on) call.on = 0; }
    digest(dt); C.reach = w.act.play ? 5.5 : 99; C.update(dt, t); [call, calmer, acid, rim].forEach((s) => s.run(dt, t)); foam.m.visible = flood > 0.01; if (foam.m.visible) foam(t); bag.update(dt, t);
  };
  w.peek = () => ({ stage, heat, ate, need: need(), carry, cells: C.list.filter((c) => c.look !== 'well').map((c) => ({ x: c.x, z: c.z, r: c.r, look: c.look, mask: c.mask, die: c.die })), gifts: bag.list.filter((g) => g.on) }); // for automated checks
  w.acts = [first, cells, you, job, { name: w.parts[4], play: true, flow: true, leave() { stage = ''; held = false; w.want = null; bag.clear(); meals.length = 0; C.clear(); mates.forEach((m) => (m.g.visible = true)); } }, cases];
}
