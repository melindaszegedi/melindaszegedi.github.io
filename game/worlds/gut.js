// The small intestine: the organ, its cells, you between your neighbours, one meal step by step, the game "cut and take up", then what happens when the lining fails.
import * as THREE from 'three';
import { gut, grow } from '../shapes.js?v=3';
import { tinted } from './arena.js?v=1';
import { swarm, flow, bars, step } from './bits.js?v=2';

export default function (w, K, S) {
  const { P, Sound, PENTA, R, TAU, clamp, lerp, ease, stain, place } = K, { panel, tell, hint, verb, buzz, chime, scored, motes, pick } = S, { sin, cos, abs, hypot, PI } = Math, GLU = '#ffd75e', GAL = '#ff9adf', FRU = '#ff8f3d', NA = '#8fd6ff', COLOR = { glu: GLU, gal: GAL, fru: FRU };

  // ───────────────────────── the organ, with a meal on its way
  const first = { name: w.parts[0], text: w.organ, shot: { x: 0, y: -0.3, z: 0, w: 9.4, h: 9.6, el: 0.1, az: 0.12, turn: true }, build() {
    const s = (first.scene = S.stage(w, { floor: false })), m = gut(), g = new THREE.Group(), p = new THREE.Vector3(); s.add(g); g.add(new THREE.Mesh(m.large, stain('#ff7fb0', { fill: 0.05, rim: 0.95, pow: 1.9 })), new THREE.Mesh(m.small, stain(w.color, { solid: true, fill: 0.16, rim: 0.85, pow: 1.5, edge: 0.15 })));
    const food = motes(g, 90, '#ffe9a8', (i, t, q) => { const v = (t * 0.03 + i / 90 + (i % 3) * 0.004) % 1; m.path.getPointAt(v, p); q.x = p.x + sin(i * 2.4) * 0.1; q.y = p.y + cos(i * 1.7) * 0.1; q.z = p.z + 0.36; q.s = Math.min(1, v * 14, (1 - v) * 14); }, 0.075), rest = motes(g, 26, '#ffb3cf', (i, t, q) => { const v = (t * 0.02 + i / 26) % 1; m.out.getPointAt(v, p); q.x = p.x; q.y = p.y; q.z = p.z + 0.2; q.s = Math.min(1, v * 14, (1 - v) * 14); }, 0.1); first.update = (dt, t) => { food(t); rest(t); };
  } };

  // ───────────────────────── its cells. Those sculpted in shapes.js lie flat, so they are set upright
  const upright = (name, color) => () => { const o = grow(K, name, color), g = new THREE.Group(), lo = o.g; lo.rotation.x = PI / 2; g.add(lo); const b = lo.children[0].geometry.boundingBox; return { g, mats: o.mats, low: -b.max.z }; };
  const up = (color, n, from, high, size = 0.17) => (o, s) => motes(s, n, color, (i, t, q) => { const v = (t * 0.22 + i / n) % 1; q.x = o.x + sin(i * 2.4) * (0.35 + v * 1.1); q.y = from + v * high; q.z = o.z + 0.5 + cos(i * 1.9) * 0.6; q.s = sin(v * PI); }, size);
  const cells = S.lineup(w, {
    entero: ['entero', 1.5, 0, (o, s) => { const F = [['glu', GLU], ['gal', GAL], ['fru', FRU]].map(([k, c], n) => swarm(K, s, { glu: 'glucose', gal: 'galactose', fru: 'fructose' }[k], 4, c, (i, t, q) => { const v = (t * 0.16 + i / 4 + n / 12) % 1; q.x = o.x + sin(i * 2.4 + n) * 0.7 * (1 - v * 0.6); q.y = 7.6 - v * 6.6; q.z = o.z + 1.4; q.tilt = 1.2; q.s = 0.5 * sin(v * PI); })); return (t) => F.forEach((f) => f(t)); }, 5.7],
    goblet: [upright('goblet', '#46d9ff'), 1.5, 0, up('#bff4ff', 26, 3.9, 2.4, 0.24), 5.7], paneth: [upright('paneth', '#ff8f3d'), 1.5, 0, up('#ff5c7a', 22, 3.6, 2.6), 5.7],
    stem: [tinted(K, 'ipsc', '#5dffa0'), 1.55, 0, (o) => { let was = 0; return (t) => { const u = (t * 0.35) % 1; if (u < was) { o.flash = 1.1; K.ring(o.x, o.z, '#5dffa0', 4, 0.8); } was = u; o.sq = 0.22 * Math.max(0, sin(u * TAU)); }; }], eec: [upright('eec', '#ff5ce1'), 1.6, 0, (o, s) => motes(s, 24, '#ffd0f5', (i, t, q) => { const v = (t * 0.2 + i / 24) % 1; q.x = o.x + 0.6 + v * 2.6 + sin(i) * 0.2; q.y = 1.4 - v * 0.7 + 0.2 * cos(i * 2); q.z = o.z + 0.6 + sin(i * 2.4) * v; q.s = sin(v * PI); }, 0.15), 5.7],
  });

  // ───────────────────────── the tissue: a row of cells, food above, a blood vessel below
  w.scene.children[0].visible = false; w.meAt = [0, 0.7, 2.4];
  const GAP = 3.1, dome = (x) => -0.012 * x * x, row = [], back = []; for (let i = -9; i <= 9; i++) { if (i) { const g = i === -4 || i === 5, o = g ? S.cell(w.scene, upright('goblet', '#46d9ff')(), i * GAP, 0, 0, 1.18) : S.cell(w.scene, K.cloneCell('entero'), i * GAP, 0, R(0, TAU), 1.6); o.y = o.y0 = dome(o.x); o.s0 = o.s; o.x0 = o.x; o.id = i; row.push(o); w.cells.push(o); } const o = S.cell(w.scene, K.cloneCell('entero'), (i + 0.5) * GAP, -3, R(0, TAU), 1.6); o.y = o.y0 = dome(o.x) + 0.1; o.dim = 0.62; o.s0 = o.s; o.x0 = o.x; back.push(o); w.cells.push(o); }
  const line = new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const x = -36 + i * 6; return new THREE.Vector3(x, dome(x) - 2, 0.6); })), vesselLook = stain('#ff5470', { fill: 0.05, rim: 0.8, pow: 1.9 }), pipe = new THREE.Mesh(new THREE.TubeGeometry(line, 90, 1.35, 24), vesselLook); w.scene.add(pipe);
  const red = new THREE.InstancedMesh(K.prop('prop_rbc')[0].geometry, K.bloodLook, 24), RB = Array.from({ length: 24 }, (_, i) => [i / 24 + R(-0.01, 0.01), R(-0.6, 0.6), R(-0.6, 0.6), R(0, TAU)]); red.frustumCulled = false; w.scene.add(red); let run = 0;

  // your tools: enzymes on the microvilli, doors on both sides, pumps below
  const ENZ = [['Maltase', 'glu', 'glu'], ['Sucrase', 'glu', 'fru'], ['Lactase', 'glu', 'gal']], clip = new THREE.TorusGeometry(0.33, 0.12, 8, 22, PI * 1.45).rotateZ(PI * 0.78), enz = ['#ffe9a8', FRU, GAL].map((c, i) => { const m = new THREE.Mesh(clip, stain(c, { fill: 0.5, rim: 0.8 })); m.position.set((i - 1) * 1.15, 5, 1.1); m.pop = 0; w.scene.add(m); return m; });
  const half = new THREE.CapsuleGeometry(0.17, 0.62, 5, 12), port = (x, y, color) => { const g = new THREE.Group(), look = stain(color, { fill: 0.35, rim: 1 }); const p = [-1, 1].map((s) => { const m = new THREE.Mesh(half, look); m.position.x = s * 0.3; g.add(m); return m; }); g.position.set(x, y, 1.3); w.scene.add(g); return { g, look, hot: 0, x, y, run(dt, on) { this.hot = Math.max(0, this.hot - dt * 2.2); look.uniforms.uFlash.value = on * 0.35 + this.hot * 0.6; p.forEach((m, i) => { m.position.x = (i ? 1 : -1) * (0.3 + this.hot * 0.1); m.rotation.z = (i ? 1 : -1) * 0.22 * this.hot; }); } }; };
  const sglt = port(-0.72, 4.15, GLU), glut5 = port(0.72, 4.15, FRU), glut2 = port(0, 0.3, '#5dffa0'), pumps = [port(-1.22, 1.5, NA), port(1.22, 1.5, NA)]; let kit = 0;

  // ───────────────────────── sugars. A pair drifts by, gets cut, the halves wait at your surface, go through you and into the blood
  const pairs = [], bits = [], look = (kind) => (i, t, q) => { const b = bits.filter((c) => c.kind === kind)[i]; if (!b) { q.s = 0; return; } q.x = b.x; q.y = b.y; q.z = b.z; q.tilt = 1.25 + sin(t * 1.3 + b.ph) * 0.25; q.a = sin(t * 0.9 + b.ph) * 0.35; q.s = b.s * 0.78; }, drawn = [['glu', 'glucose'], ['gal', 'galactose'], ['fru', 'fructose']].map(([k, g]) => swarm(K, w.scene, g, 40, COLOR[k], look(k))), bond = swarm(K, w.scene, 'ball', 24, '#ffffff', (i, t, q) => { const p = pairs[i]; if (!p) { q.s = 0; return; } q.x = p.x; q.y = p.y; q.z = 1.2; q.s = 0.42 * p.s; });
  const ringI = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.05, 6, 48), stain('#ffffff', { fill: 0.8, rim: 0.4 })); ringI.position.z = 1.3; w.scene.add(ringI);
  const NN = 26, ions = Array.from({ length: NN }, (_, i) => ({ x: 0, y: 6, z: 1.4, s: 0, in: false, side: i % 2 ? 1 : -1 })), naI = swarm(K, w.scene, 'ball', NN, NA, (i, t, q) => { const o = ions[i]; q.x = o.x; q.y = o.y + sin(t * 2 + i) * 0.05; q.z = o.z; q.s = o.s * 0.62; }, { fill: 0.6 });
  let sodium = 0, held = false, sip = 0, full = false, lock = 0, count = 0, missed = 0, combo = 0; const ZONE = 4.4;
  const send = (type, v = 2.8, x = -15) => { const [, a, b] = ENZ[type], p = { type, x, y: 7.4 + R(-0.5, 0.5), v, s: 0, ph: R(0, 9), st: 'drift' }; pairs.push(p); p.bits = [a, b].map((kind, i) => { const o = { kind, side: i ? 1 : -1, x, y: p.y, z: 1.2, s: 0, st: 'pair', ph: R(0, 9), age: 0, p }; bits.push(o); return o; }); return p; };
  const target = () => pairs.filter((p) => p.st === 'drift' && abs(p.x) < ZONE).sort((a, b) => b.x - a.x)[0];
  function split(p) { p.st = 'cut'; pairs.splice(pairs.indexOf(p), 1); enz[p.type].pop = 1; K.burst(p.x, p.y, 1.4, '#ffffff', 8, 4); p.bits.forEach((b) => { b.st = 'wait'; b.age = 0; b.hx = R(-1.5, 1.5); b.hy = R(5.6, 6.5); }); Sound.tone(PENTA[combo++ % PENTA.length], 0.16, 'triangle', 0.1); }
  function drink() { const b = bits.filter((q) => q.st === 'wait' && q.age > 0.35).sort((a, c) => c.age - a.age)[0]; if (!b) return false; b.st = 'in'; b.leg = 0; const salt = b.kind !== 'fru', d = salt ? sglt : glut5; b.way = [[d.x, 5.1], [d.x, 3.5], [0, 1.2], [0, -0.5], [0.3, -1.9]]; d.hot = 1; if (salt) sodium = Math.min(1, sodium + 0.125); return true; }
  function chemistry(dt, t) {
    for (const p of [...pairs]) { p.x += p.v * dt; p.s = lerp(p.s, 1, ease(5, dt)); p.y += sin(t * 1.4 + p.ph) * dt * 0.35; if (p.x > 17) { pairs.splice(pairs.indexOf(p), 1); p.bits.forEach((b) => bits.splice(bits.indexOf(b), 1)); } }
    for (const b of [...bits]) {
      b.age += dt; b.s = lerp(b.s, b.st === 'gone' ? 0 : 1, ease(6, dt));
      if (b.st === 'pair') { b.x = b.p.x + b.side * 0.56; b.y = b.p.y; }
      else if (b.st === 'wait') { b.x = lerp(b.x, b.hx + sin(t + b.ph) * 0.2, ease(3, dt)); b.y = lerp(b.y, b.hy + sin(t * 1.7 + b.ph) * 0.15, ease(3, dt)); if (b.age > 9) { b.st = 'drift'; if (w.act.play && stage === 'play') { missed += 0.5; hint(w.hints.lost); } } }
      else if (b.st === 'drift') { b.x += dt * 3.4; b.y = lerp(b.y, 7.2, ease(1, dt)); if (b.x > 16) b.st = 'gone'; }
      else if (b.st === 'in') { const [x, y] = b.way[b.leg], dx = x - b.x, dy = y - b.y, d = hypot(dx, dy), v = 8 * dt; if (d < v + 0.05) { if (b.leg === 2) glut2.hot = 1; if (b.leg === 3) { count++; K.renderMe(); } if (++b.leg >= b.way.length) b.st = 'blood'; } else { b.x += (dx / d) * v; b.y += (dy / d) * v; } }
      else if (b.st === 'blood') { b.x += dt * 6; b.y = dome(b.x) - 2 + sin(b.ph) * 0.4; if (b.x > 16) b.st = 'gone'; }
      if (b.st === 'gone' && b.s < 0.05) bits.splice(bits.indexOf(b), 1);
    }
    const n = Math.round(sodium * 20); ions.forEach((o, i) => { const want = i < n; if (want && !o.in) { o.in = true; o.x = sglt.x + R(-0.3, 0.3); o.y = 5.6; } if (!want && o.in) { o.in = false; pumps[i % 2].hot = 1; } const [x, y] = o.in ? [sin(i * 2.4) * 0.85, 1.3 + ((i * 0.618) % 1) * 2.2] : [o.side * 2.1, -0.2 - (i % 3) * 0.2], e = ease(o.in ? 4 : 3, dt); o.x = lerp(o.x, x, e); o.y = lerp(o.y, y, e); o.s = lerp(o.s, +o.in, ease(o.in ? 6 : 1.8, dt)); });
    enz.forEach((m) => { m.pop = Math.max(0, m.pop - dt * 2.4); }); drawn.forEach((f) => f(t)); bond(t); naI(t);
  }
  const wipe = () => { pairs.length = bits.length = 0; sodium = count = missed = 0; held = full = false; };

  // ───────────────────────── you, up close
  const NEAR = { x: 0, y: 3.4, z: 0, w: 9, h: 8, el: 0.2, drift: 0.05 }, MID = { x: 0, y: 3.6, z: 0, w: 14, h: 12.5, el: 0.2, drift: 0.04 }, WIDE = { x: 0, y: 2.8, z: 0, w: 27, h: 14.5, el: 0.24, drift: 0.04 };
  const you = { name: w.parts[2], steps: true, shot: NEAR, items: w.you.map(([key, name, text]) => ({ key, name, text })), enter() { wipe(); w.reveal(true, true); } };
  Object.assign(you.items[0], { at: () => [-3.6, 6, 0.6] }); Object.assign(you.items[1], { at: () => [2.6, 5.8, 1] }); Object.assign(you.items[2], { at: () => [-3.7, 2.7, 1.3] });

  // ───────────────────────── one meal, step by step. The cells do by themselves what you will do in the game
  let key = '', clock = 0, due = 0, turn = 0; const job = S.job(w, MID, {
    cut: { shot: { ...MID, y: 5.9, w: 12, h: 8.6 }, tags: [['Table sugar', FRU, () => [-4.4, 8.5, 1]], ['Enzyme', '#ffffff', () => [3, 5, 1]]] }, in: { shot: { ...MID, y: 4.6, w: 11, h: 8.4 }, tags: [['SGLT1', GLU, () => [-2.9, 4.2, 1.3]], ['Sodium', NA, () => [2.8, 2.4, 1.3]]] }, out: { shot: { ...MID, y: 1.4, w: 12, h: 9 }, tags: [['GLUT2', '#5dffa0', () => [2.4, 0.4, 1.3]], ['Blood', '#ff6b81', () => [-6.4, -1.9, 1.3]]] },
    pump: { shot: { ...MID, y: 2.2, w: 10, h: 8 }, tags: [['Pump', NA, () => [3, 1.5, 1.3]]] }, renew: { shot: { ...WIDE, w: 20, h: 13, y: 3.8 }, tags: [['Worn-out cell', '#ffffff', () => [old.x + (old.ox || 0) + 3.4, 2.6 + (old.y - old.y0), 0]]] }, why: { shot: WIDE, tags: [['Food', GLU, () => [-9, 9.4, 1]], ['Blood', '#ff6b81', () => [-9, -4.4, 1]]] },
  }), old = row.find((o) => o.id === 2);
  job.items.forEach((it) => (it.on = () => { key = it.key; clock = 0; due = 0; if (key === 'cut') wipe(); })); job.enter = () => { wipe(); w.reveal(true); }; job.leave = () => { key = ''; wipe(); old.y = old.y0; old.seen = true; old.oz = 0; };
  // work without a player: send food, cut it, take it up
  function auto(dt, { food = [1, 0, 2], every = 1.5, cut = true, take = true, speed = 3 } = {}) { if ((due -= dt) < 0) { due = every; send(food[turn++ % food.length], speed, -13); } const p = target(); if (cut && p && p.x > -0.6 && (typeof cut !== 'function' || cut(p))) split(p); sip -= dt; if (take && sip < 0 && sodium < 0.7) { sip = 0.45; drink(); } sodium = Math.max(0, sodium - dt * (key === 'pump' ? 0.16 : 0.2)); }

  // ───────────────────────── the game
  const NEED = [10, 14, 20], LOSE = [4, 5, 6], EVERY = [2.6, 2.1, 1.7], SPEED = [2.5, 2.9, 3.3]; let stage = '', B = null, talk = 0;
  const poly = (n, cx, r, c, hole) => { const pt = (q) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU - PI / 2; return `${(cx + cos(a) * q).toFixed(1)},${(20 + sin(a) * q).toFixed(1)}`; }).join(' '); return `<polygon points="${pt(r)}" fill="${hole ? 'none' : c}" stroke="${c}" stroke-width="${hole ? 6 : 2}" stroke-linejoin="round"/>`; }, icon = { glu: (x) => poly(6, x, 14, GLU), gal: (x) => poly(6, x, 12, GAL, true), fru: (x) => poly(5, x, 14, FRU) };
  const say = (text, ok, s = 1.6) => { hint(text, ok); talk = s; };
  function round() {
    if (!w.act.play) return; const r = w.round; wipe(); stage = 'play'; due = 0.3; sip = lock = talk = 0; combo = 0; tell(w, ['bread', 'milk', 'feast'][r]); verb(w, 'Hold');
    B = bars(K, S, [['Taken up', GLU], ['Sodium', NA], ['Moved on', '#ff5c7a']], `<div class="trio enz">${ENZ.map(([name, a, b], i) => `<button data-i="${i}"${i === 2 && !r ? ' disabled' : ''}><svg viewBox="0 0 90 40" aria-hidden="true">${icon[a](28)}<path d="M41 20h8" stroke="#fff" stroke-width="3"/>${icon[b](62)}</svg><span>${name} <kbd>${i + 1}</kbd></span></button>`).join('')}</div>`);
    panel.querySelectorAll('.trio button').forEach((b) => (b.onclick = () => { snip(+b.dataset.i); K.focus(); })); say(w.told[['bread', 'milk', 'feast'][r]], true, 4);
  }
  function snip(i) {
    if (stage !== 'play' || lock > 0 || K.busy() || (i === 2 && !w.round)) return; const p = target(); if (!p) return say(w.hints.none); enz[i].pop = 1;
    if (p.type !== i) { lock = 0.7; combo = 0; buzz(); return say(w.hints.wrong); } split(p); say(w.hints.cut, true);
  }
  function eat(dt, t) {
    const r = Math.min(w.round, 2), live = stage === 'play'; talk -= dt; lock -= dt; sip -= dt;
    if (live) {
      if ((due -= dt) < 0) { due = EVERY[r] * R(0.85, 1.15); send(r ? Math.floor(R(0, 2.99)) : Math.floor(R(0, 1.99)), SPEED[r] * R(0.92, 1.08)); }
      for (const p of pairs) if (p.st === 'drift' && p.x > ZONE) { p.st = 'past'; missed++; buzz(); say(w.hints.lost); }
      if (sodium >= 0.99 && !full) { full = true; buzz(); } if (full && sodium < 0.4) full = false; if (held && !full && sip < 0) { sip = 0.26; if (drink()) say(w.hints.in, true, 1); }
    }
    sodium = Math.max(0, sodium - dt * (held && !full ? 0.05 : 0.2)); if (full && talk < 0.2) say(w.hints.full); else if (live && talk < 0) hint(bits.some((b) => b.st === 'wait') ? w.hints.cut : '');
    B?.set(0, count / NEED[r], `${Math.min(count, NEED[r])}/${NEED[r]}`); B?.set(1, sodium, full ? 'full' : ''); B?.set(2, missed / LOSE[r], `${Math.floor(missed)}/${LOSE[r]}`);
    if (live && missed >= LOSE[r]) { stage = 'lost'; held = false; hint(w.hints.over); buzz(); verb(w); w.after(2.6, round); } else if (live && count >= NEED[r]) { stage = 'won'; held = false; verb(w); hint(w.hints.done, true); row.forEach((o) => { o.flash = 0.9; }); scored(w, round, 2.4); }
  }
  w.begin = () => { w.focus = { x: 0, y: 3.5, z: 0, w: 13, h: 13, el: 0.2, drift: 0 }; w.reveal(true, true); round(); }; w.press = (down) => { held = down && stage === 'play'; }; w.key = (k) => { if (stage === 'play' && '123'.includes(k)) { snip(+k - 1); return true; } return false; };
  w.sub = () => `${['Bread and jam', 'A glass of milk', 'A big meal'][Math.min(w.round, 2)]}, round ${Math.min(w.round + 1, 3)} of 3`;

  // ───────────────────────── health and disease
  let mode = '', age = 0, open = false; const guards = [-7.6, -1.6, 4.4, 9].map((x, i) => { const o = S.cell(w.scene, tinted(K, 'tcell', '#8fa0ff')(), x, 1.4, 0, 0.72); o.y = -3.9; o.seen = false; o.show = 0; o.g.visible = false; o.x0 = x; return o; });
  const F = {
    gas: flow(K, w.scene, new THREE.IcosahedronGeometry(0.5, 2), 26, '#b6ff5c', (v, i, q) => { q.x = 6 + ((i * 0.618) % 1) * 9; q.y = 5.6 + v * 6; q.z = 0.8 + sin(i); q.s = 0.4 + (i % 3) * 0.3; }, { speed: 0.3, look: { fill: 0.06, rim: 1.1 } }), gluten: flow(K, w.scene, new THREE.TorusGeometry(0.42, 0.11, 7, 18, 4.2), 20, '#ffe14f', (v, i, q) => { q.x = -14 + v * 28; q.y = 6.8 + sin(i * 2.4 + v * 6) * 1; q.z = 1; q.tilt = 0.3; }, { speed: 0.1 }),
    leak: flow(K, w.scene, 'toxin', 26, '#ff5c7a', (v, i, q) => { const e = (Math.floor(i % 6) - 2.5) * GAP, k = step(0, 0.4, v); q.x = lerp(-14 + ((i * 0.618) % 1) * 28, e, k); q.y = lerp(9, -3.2, v); q.z = 1.2; }, { size: 0.42, speed: 0.16 }), salt: flow(K, w.scene, 'ball', 40, NA, (v, i, q) => { q.x = ((i % 9) - 4) * GAP + sin(i) * 0.5; q.y = 3.2 + v * 6.5; q.z = 1.4; }, { size: 0.65, speed: 0.34 }), water: flow(K, w.scene, new THREE.SphereGeometry(0.34, 12, 9).scale(0.8, 1.15, 0.8), 70, '#4aa8ff', (v, i, q) => { q.x = -13 + ((i * 0.618) % 1) * 26 + sin(v * 5 + i) * 0.4; q.y = -0.6 + v * 11; q.z = 0.6 + (i % 3) * 0.5; }, { size: 0.7, speed: 0.26, look: { fill: 0.3 } }),
    back: flow(K, w.scene, new THREE.SphereGeometry(0.34, 12, 9).scale(0.8, 1.15, 0.8), 60, '#4aa8ff', (v, i, q) => { q.x = -13 + ((i * 0.618) % 1) * 26; q.y = 9.5 - v * 11; q.z = 0.6 + (i % 3) * 0.5; }, { size: 0.65, speed: 0.22, look: { fill: 0.3 } }), saltIn: flow(K, w.scene, 'ball', 36, NA, (v, i, q) => { q.x = ((i % 9) - 4) * GAP - 0.4 + sin(i) * 0.2; q.y = 8.6 - v * 6.5; q.z = 1.4; }, { size: 0.65, speed: 0.3 }), sweet: flow(K, w.scene, 'glucose', 18, GLU, (v, i, q) => { q.x = ((i % 9) - 4) * GAP + 0.4; q.y = 8.8 - v * 9.6; q.z = 1.4; q.tilt = 1.25; q.a = 0; }, { size: 0.6, speed: 0.26 }), pills: flow(K, w.scene, 'pill', 10, '#ffffff', (v, i, q) => { q.x = -14 + v * 26; q.y = 8.4 + sin(i * 2.4) * 0.6; q.z = 1.6; }, { size: 0.9, speed: 0.14 }),
  };
  const cases = { name: w.parts[5], steps: true, flow: true, shot: WIDE, items: w.cases.map(([key, name, text, verb, after]) => ({ key, name, text, verb, after, on() { mode = key; age = due = 0; open = false; wipe(); } })), enter() { wipe(); w.reveal(true, true); }, leave() { mode = ''; wipe(); row.concat(back).forEach((o) => { o.s = o.s0; o.ox = 0; o.x = o.x0; }); back.forEach((o) => (o.dim = 0.62)); row.forEach((o) => (o.dim = 0)); guards.forEach((o) => (o.seen = false)); } };
  [1, 2, 4].forEach((i) => { cases.items[i].press = () => { open = true; age = 0; chime(1); row.forEach((o) => (o.flash = 0.8)); }; });
  function sick(dt, t) {
    age += dt; const low = mode === 'coeliac' ? (open ? lerp(0.6, 0.94, clamp(age / 6, 0, 1)) : lerp(1, 0.6, clamp(age / 3, 0, 1))) : 1, wide = mode === 'ibd' ? clamp(age / 2, 0, 1) : 0;
    if (mode === 'healthy') auto(dt, { every: 1.1 }); if (mode === 'lactose') { auto(dt, { food: [2, 2, 1], every: 1.2, cut: (p) => open || p.type !== 2 }); } if (mode === 'ibd' || mode === 'coeliac') auto(dt, { every: 2.4 });
    row.forEach((o) => { o.s = lerp(o.s, o.s0 * low * (wide ? 0.93 : 1), ease(3, dt)); o.dim = lerp(o.dim, (1 - low) * 1.1 + wide * 0.25, ease(2, dt)); o.ox = lerp(o.ox || 0, Math.sign(o.id) * wide * 0.32, ease(3, dt)); }); back.forEach((o) => { o.s = lerp(o.s, o.s0 * low, ease(3, dt)); });
    guards.forEach((o, i) => { o.seen = mode === 'ibd' || (mode === 'coeliac' && !open); o.ox = sin(t * 0.8 + i * 2) * 0.9; o.oz = 0; });
  }

  w.quiet = () => { wipe(); held = false; }; w.solids = [];
  w.update = (dt, t) => {
    const act = w.act, item = act === you ? w.you[w.item][0] : ''; key = act === job && !w.done ? job.items[w.item].key : ''; clock += dt; if (act !== cases) mode = ''; if (!act.play && stage) { stage = ''; held = false; }
    if (key === 'cut') auto(dt, { food: [1], every: 2.6, take: false }); else if (key === 'in' || key === 'out') auto(dt, { every: 1.2 }); else if (key === 'pump') { auto(dt, { every: 1.3 }); } else if (key === 'why') auto(dt, { every: 0.9 }); else if (key === 'renew') auto(dt, { every: 2 }); else if (act === you) auto(dt, { every: 2.2, cut: item !== 'brush', take: item === 'carrier' }); else if (act.play) eat(dt, t); else if (mode) sick(dt, t);
    if (key === 'renew') { const c = clock % 7.5, k = step(0.8, 4.6, c); old.y = old.y0 + k * 5.4; old.ox = k * 3; old.dim = k * 0.5; if (c > 4.6 && c < 5) { old.seen = false; old.show = 0; } if (c > 5) { old.y = old.y0; old.ox = 0; old.dim = 0; if (!old.seen) { old.seen = true; old.flash = 1.2; K.ring(old.x, 0, '#5dffa0', 4); } } } else if (old.y !== old.y0 && act !== cases) { old.y = old.y0; old.ox = old.dim = 0; old.seen = true; }
    F.gas.on = mode === 'lactose' && !open && age > 2 ? 1 : 0; F.gluten.on = mode === 'coeliac' && !open ? 1 : 0; F.leak.on = mode === 'ibd' ? 1 : 0; F.salt.on = F.water.on = mode === 'cholera' && !open ? 1 : 0; F.sweet.on = F.saltIn.on = F.back.on = mode === 'cholera' && open ? 1 : 0; F.pills.on = mode === 'lactose' && open ? 1 : 0; for (const k in F) F[k].run(dt, t); guards.forEach((o) => S.paint(o, dt, t));
    chemistry(dt, t); kit = lerp(kit, act === you || key || act.play || mode ? 1 : 0, ease(4, dt));
    const on = (yes) => (yes ? 0.6 + 0.4 * sin(t * 5) : 0); [sglt, glut5, glut2, ...pumps].forEach((p) => p.run(dt, on(p === sglt ? item === 'carrier' || key === 'in' : p === glut2 ? key === 'out' : p === glut5 ? key === 'in' : key === 'pump'))); enz.forEach((m, i) => { m.scale.setScalar(kit * (1 + m.pop * 0.5)); m.rotation.z = m.pop * 0.7; m.material.uniforms.uFlash.value = m.pop * 0.8 + on(item === 'enzymes' || key === 'cut') * 0.35; m.visible = !(i === 2 && ((act.play && !w.round) || (mode === 'lactose' && !open))); });
    const p = act.play && stage === 'play' ? target() : null; ringI.visible = !!p; if (p) { ringI.position.set(p.x, p.y, 1.3); ringI.scale.setScalar(1 + 0.05 * sin(t * 8)); } if (item === 'brush') K.flash(0.2); if (held && !full) K.flash(0.15);
    run += dt * 0.03; RB.forEach(([u, y, z, a], i) => { const s = (u + run) % 1, x = -34 + s * 68; red.setMatrixAt(i, place(x, dome(x) - 2 + y, 0.6 + z, a, 0.62, t * 0.8 + a, a)); }); red.instanceMatrix.needsUpdate = true;
  };
  w.peek = () => ({ stage, count, missed, sodium, full, held, wait: bits.filter((b) => b.st === 'wait').length, target: target()?.type ?? null, tx: target()?.x }); // for automated checks
  w.acts = [first, cells, you, job, { name: w.parts[4], play: true, flow: true, leave() { stage = ''; held = false; wipe(); } }, cases];
}
