// The director of the intro video: what happens in each part, picture by picture. record.swift asks for one picture after the other.
// Every part is a generator. `yield* until(t)` lets time run up to t seconds and hands over one picture for every 1/30 s of it.
import * as THREE from 'three';
import { TIME, INK, stain, backdrop } from '/game/neon.js?v=3';
import { INTRO } from '/game/data.js';

const g = window.game, S = g.studio, C = window.clock, FPS = 30, DT = 1 / FPS, $ = (s) => document.querySelector(s), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const film = (window.film = { sounds: [], tall: false }), camera = S.view.camera, NAME = { ipsc: 'Stem cell', neuron: 'Neuron', cardio: 'Heart muscle cell', entero: 'Gut cell' };
let T, tall = false, now = 0, base = 0, show = null, render, quiet = false, steps;

// ───────────────────────── words and a pointer on top of the picture
document.head.append(Object.assign(document.createElement('style'), { textContent: `
  #reel{position:fixed;inset:0;width:100%;height:100%;margin:0;padding:0;border:0;background:none;overflow:hidden;pointer-events:none;color:#fff}
  #reel>*{position:absolute;left:0;top:0;opacity:0;white-space:nowrap}
  #reel .big{left:50%;top:9%;transform:translateX(-50%);font:400 44px/1.15 Audiowide,Arial,sans-serif;text-align:center;text-shadow:0 0 5px #000,0 0 18px #000,0 0 34px var(--k,#ff4fb8)}
  #reel .sub{top:calc(9% + 62px);font:600 26px/1.3 -apple-system,BlinkMacSystemFont,sans-serif;color:#d6dbff}
  #reel .name{font-size:28px;font-weight:700;text-shadow:0 0 4px #000,0 0 14px #000}
  #reel .shade{inset:0 0 auto;height:34%;background:linear-gradient(rgba(2,3,9,.86) 35%,transparent)}
  #reel .floor{inset:auto 0 0;top:auto;height:40%;opacity:1;background:linear-gradient(transparent,rgba(2,3,9,.82) 46%,rgba(2,3,9,.94))}
  #reel .line{left:50%;top:auto;bottom:10.5%;transform:translateX(-50%);width:max-content;max-width:min(860px,90%);white-space:normal;text-wrap:balance;text-align:center;font:600 31px/1.32 -apple-system,BlinkMacSystemFont,sans-serif;text-shadow:0 0 4px #000,0 0 14px #000}
  .tall #reel .line{bottom:9.5%;max-width:88%;font-size:22px}.filming{--sb:19vh}.filming.tall{--sb:22vh}.filming.tall #fates{bottom:calc(88px + var(--sb))}.filming.playing{--sb:6vh}.filming.playing #me,.filming.playing #prev{visibility:hidden}
  .filming #cells{margin-top:10px;max-height:76vh}.filming.tall #cells{max-height:72vh}
  #reel .dark{inset:0;background:${INK}}
  #reel .hand{width:34px;height:34px;margin:-3px 0 0 -7px;filter:drop-shadow(0 2px 5px #000)}#reel .hand path{fill:#fff;stroke:#0a0c1a;stroke-width:1.4}
  .tall #reel .big{font-size:30px;top:10%;width:92%;white-space:normal}.tall #reel .sub{top:calc(10% + 80px);font-size:19px}.tall #reel .sub.one{top:calc(10% + 46px)}.tall #reel .name{font-size:18px}
  .tall #reel .hand{width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(255,255,255,.34);border:2px solid #fff;filter:none}.tall #reel .hand svg{display:none}
  .bare #hud{visibility:hidden}.bare #hud *{visibility:hidden!important}.bare #tale{top:88vh!important;bottom:auto!important;height:0!important}.bare #goal{top:0!important;height:19vh!important;padding:0!important}
  .bare #labels .wl{font-size:25px}.bare.tall #labels .wl{font-size:16px}.hushed #note{visibility:hidden}.bare #labels .spot:not(.on){visibility:hidden}.bare #labels .spot.on{font-size:24px}.bare.tall #labels .spot.on{font-size:19px}
  body.filming #intro,body.filming #act,.filming #turn{display:none}.filming ::-webkit-scrollbar{display:none}` }));
const layer = Object.assign(document.createElement('div'), { id: 'reel', popover: 'manual' }); document.body.append(layer); layer.showPopover();
const raise = () => { layer.hidePopover(); layer.showPopover(); }; // above a dialog that has just opened
const put = (cls, html) => { const e = Object.assign(document.createElement('div'), { className: cls, innerHTML: html }); layer.append(e); return e; };
const shade = put('shade', ''), floor = put('floor', ''), dark = put('dark', ''), hand = put('hand', '<svg viewBox="0 0 24 24" width="34" height="34"><path d="M5 2.5v16l4.2-3.9 2.7 6.2 3-1.3-2.7-6.1 5.8-.3z"/></svg>');
let words = [], fades = [];
// a word on the screen from a to b. `at` gives a place in the scene to stand at
function say(cls, html, a, b, { color, at } = {}) { const e = put(cls, html); if (color) e.style.setProperty('--k', color); words.push({ e, a, b, at }); }
const big = (html, a, b, color) => say('big', html, a, b, { color }), name = (text, a, b, at) => say('name', text, a, b, { at });
const onScreen = (p) => { const q = p.clone().project(camera); return [(q.x * 0.5 + 0.5) * innerWidth, (-q.y * 0.5 + 0.5) * innerHeight]; };
function overlay() {
  for (const w of words) { w.e.style.opacity = Math.min(step(w.a, w.a + 0.25, now), 1 - step(w.b - 0.25, w.b, now)).toFixed(3); if (w.at) { const [x, y] = onScreen(w.at()); w.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; } }
  shade.style.opacity = document.body.classList.contains('bare') && !show ? Math.max(0, ...words.map((w) => (w.e.classList.contains('big') ? +w.e.style.opacity : 0))) : 0;
  dark.style.opacity = fades.reduce((m, [a, b, from, to]) => (now < a ? m : lerp(from, to, step(a, b, now))), 0);
}

// ───────────────────────── time
const game = () => C.step(1000 * DT), alone = () => { C.step(1000 * DT, false); TIME.value += DT; }; // the game runs, or only a scene of our own
function* until(t, each) { while (now < t - 1e-6) { if (!show) lift(document.body.classList.contains('bare') ? (tall ? 0.02 : 0.04) : 0); (show ? alone : game)(); each?.(now, DT); show?.(now, DT); overlay(); if (show && !quiet) render(); now += DT; yield; } }
function skip(s) { const q = quiet, on = g.Sound.tone; quiet = true; g.Sound.tone = () => {}; for (let i = 0; i < s * FPS; i++) game(); quiet = q; g.Sound.tone = on; } // time passes without pictures
const wait = async (ok, most = 12) => { for (let i = 0; i < most / 0.2 && !ok(); i++) { skip(0.2); await C.sleep(0); } if (!ok()) throw new Error('waited too long: ' + ok); };

// ───────────────────────── into the world of a cell, to one of its cards
async function world(id, act, key = '', settle = 1.5) {
  if (g.world()?.id !== id) { if (g.world()) { g.leave(); await wait(() => !g.world() && !g.state().warp); } await g.worlds.load(id); g.start(); g.commit(id); g.enter(id); await wait(() => g.world()?.id === id && !g.state().warp); }
  if (g.world().n !== act || g.world().act.items) { g.worlds.go(act); await wait(() => g.world().n === act); skip(0.7); }
  if (key) turn(key); skip(settle);
}
const turn = (key) => $(`#tale .dots button[data-i="${g.world().act.items.findIndex((q) => q.key === key)}"]`).click(); // to a card of the part you are in

// ───────────────────────── a scene of our own
function stage({ edge = '#2b3a8f', fibres = 40 } = {}) {
  const s = new THREE.Scene(); s.background = new THREE.Color(INK); const back = backdrop(s, 46, { coarse: false, rand: (a, b) => a + Math.random() * (b - a), fibres, dust: 420, edge: new THREE.Color(edge) });
  back.resize(innerHeight * g.renderer.getPixelRatio(), camera.fov); S.view.scene = s; document.body.classList.add('bare'); $('#labels').style.visibility = 'hidden'; return s;
}
const look = { x: 0, y: 1, z: 0, w: 20, h: 14, el: 0.5, az: 0, up: 0.06 }; // what the camera frames: w by h around a point, and how much higher than the middle
function shoot(k = 1) { const d = Math.max(look.w / (0.611 * camera.aspect), look.h / 0.611) * k, c = Math.cos(look.el); camera.position.set(look.x + Math.sin(look.az) * c * d, look.y + Math.sin(look.el) * d, look.z + Math.cos(look.az) * c * d); camera.lookAt(look.x, look.y, look.z); lift(look.up); }
function lift(u) { if (u) camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * u, innerWidth, innerHeight); else if (camera.view?.enabled) camera.clearViewOffset(); } // the picture a little higher, because the text stands below
function cell(scene, id, x, z, size) {
  const { g: o, mats, low } = S.cloneCell(id), base = mats.map((m) => [m.uniforms.uFill.value, m.uniforms.uRim.value]), q = { o, x, z, y: 0, s: size, sx: 1, sz: 1, show: 1, light: 1, flash: 0, h: 0, ph: Math.random() * 6 }; scene.add(o);
  q.draw = (t) => { q.flash *= 0.9; o.visible = q.show > 0.01; mats.forEach((m, i) => { m.uniforms.uFlash.value = q.flash * 0.5; m.uniforms.uFill.value = base[i][0] * q.light; m.uniforms.uRim.value = base[i][1] * q.light; }); const s = q.s * q.show; o.rotation.y = q.h; o.scale.set(s * q.sx, s * (1 + Math.sin(t * 1.7 + q.ph) * 0.015), s * q.sz); o.position.set(q.x, q.y - low * s + 0.12 + Math.sin(t * 1.5 + q.ph) * 0.07, q.z); };
  q.top = (up = 0) => V(q.x, q.y + 0.5, q.z + up); return q;
}
// sparks that fly off
function sparks(scene, n = 160) {
  const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.16, 1), stain('#ffffff', { fill: 0.6, rim: 0.8 }), n), l = Array.from({ length: n }, () => ({ t: 0 })), M = new THREE.Matrix4(), c = new THREE.Color(); let k = 0; m.frustumCulled = false; for (let i = 0; i < n; i++) { m.setColorAt(i, c.set('#fff')); m.setMatrixAt(i, M.makeScale(0, 0, 0)); } scene.add(m);
  return { burst(x, z, color, many = 26, v = 7) { for (let i = 0; i < many; i++) { const a = Math.random() * 6.28, q = v * (0.4 + Math.random() * 0.7); l[k] = { x, y: 1.4, z, vx: Math.cos(a) * q, vy: 2 + Math.random() * 5, vz: Math.sin(a) * q, t: 1 }; m.setColorAt(k, c.set(i % 4 ? color : '#ffffff')); k = (k + 1) % n; } m.instanceColor.needsUpdate = true; },
    draw(dt) { l.forEach((q, i) => { if (q.t <= 0) return; q.t -= dt * 1.1; q.vy -= 9 * dt; q.x += q.vx * dt; q.y = Math.max(0.15, q.y + q.vy * dt); q.z += q.vz * dt; q.vx *= 0.96; q.vz *= 0.96; const s = Math.max(0, q.t); m.setMatrixAt(i, M.makeScale(s, s, s).setPosition(q.x, q.y, q.z)); }); m.instanceMatrix.needsUpdate = true; } };
}
const chord = (from = 0) => [0, 2, 4].forEach((n, i) => g.Sound.tone([523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7][(from + n) % 7] / 2, 0.8, 'triangle', 0.12, i * 0.09));

// ───────────────────────── the parts
const PARTS = {
  // what a stem cell is, and what it is good for
  stem: { of: () => T.stem.dur, async *run() {
    const s = stage(), [, two, use] = T.stem.marks, off = use + 1.2, split = two + 0.15, turn = two + 1.9, fly = sparks(s), a = cell(s, 'ipsc', 0, 0, 2.6), b = cell(s, 'ipsc', 0, 0, 2.6); b.show = 0;
    const KIN = [['neuron', '#ff5ce1'], ['cardio', '#ff3d5a'], ['entero', '#ab8cff']], spot = tall ? [[2, 2.4], [1.2, 9], [2.6, 17]] : [[-7.2, 1.6], [5, 5], [15.2, 1.8]], drop = [3.4, 2.7, 3.9];
    const kin = KIN.map(([id, color], i) => ({ id, color, from: cell(s, 'ipsc', 0, 0, 1.7), to: cell(s, id, ...spot[i], id === 'neuron' ? 1.7 : 1.9), at: turn + 0.75 + i * 0.42, x: spot[i][0], z: spot[i][1], d: drop[i] })); kin.forEach((q) => { q.from.show = q.to.show = 0; });
    const TOOLS = [['organoid', 'Disease models'], ['plate', 'Drug tests'], ['marrow', 'Cell therapies']], len = T.stem.ends[2] - use, tools = TOOLS.map(([model, label], i) => { const q = g.stations.find((x) => x.p.model === model); q.at = use + len * [0.27, 0.5, 0.72][i]; q.words = label; q.spot = tall ? [[-6, -3], [6, -3], [0, 13]][i] : [(i - 1) * 13, 0]; return q; });
    big('Pluripotent stem cell', 0.35, split - 0.05, '#46ff8f'); big('Self-renewal', split, turn - 0.05, '#46ff8f'); big('Differentiation', turn + 0.1, off, '#ff5ce1');
    kin.forEach((q, i) => name(NAME[q.id], q.at + 0.3, off, () => (tall ? V([-4.6, -3.7, -2.4][i], 0, q.z + [2.6, 3.4, 0.4][i]) : V(q.x, 0, q.z + q.d)))); tools.forEach((q) => name(q.words, q.at + 0.15, T.stem.dur + 1, () => V(q.spot[0], 0, q.spot[1] + (tall ? 6.4 : 7))));
    let rang = 0; const ring = (n) => { if (rang < n) { rang = n; chord(n); } };
    show = (t, dt) => {
      const u = step(split, split + 1.5, t), go = step(turn, turn + 0.9, t), end = step(off - 0.25, off + 0.2, t), apart = Math.max(0, u - 0.32) / 0.68;
      a.light = lerp(1, 0.62, u > 0.32 ? 1 - apart : 0); b.light = a.light; b.show = u > 0.32 ? 1 : 0; const wide = tall ? 3 : 4; a.sx = b.sx = u < 0.32 ? 1 + u * 1.25 : lerp(1.2, 1, apart); a.sz = b.sz = u < 0.32 ? 1 - u * 0.5 : lerp(0.92, 1, apart); if (u > 0.32) ring(1);
      a.x = -apart * wide * (1 - go); b.x = apart * wide * (1 - go * 1); a.s = b.s = lerp(2.6, 2.1, apart); a.z = lerp(0, tall ? -4.6 : -4.4, go); b.z = lerp(0, tall ? -4.6 : -4.4, go); if (go > 0.02) { b.light = a.light = lerp(1, 0.55, go); b.light *= 1 - step(0.6, 1, go); if (go === 1) { b.show = 0; a.light = 1; } } a.show = 1 - end; if (end) b.show = 0;
      kin.forEach((q, i) => { const k = step(q.at - 0.75, q.at, t), done = t >= q.at; q.from.show = done ? 0 : step(0, 0.25, k); q.from.x = lerp(0, q.x, k); q.from.z = lerp(-4.4, q.z, k); q.to.show = done ? Math.min(1, 0.55 + (t - q.at) * 2.6) * (1 - end) : 0; if (done && !q.did) { q.did = true; q.to.flash = 1.6; fly.burst(q.x, q.z, q.color); g.Sound.tone([523, 659, 880][i], 0.5, 'triangle', 0.12); } });
      for (const c of [a, b, ...kin.flatMap((q) => [q.from, q.to])]) c.draw(t); fly.draw(dt);
      tools.forEach((q, i) => { if (t > off - 0.3 && q.g.parent !== s) { s.add(q.g); q.g.position.set(q.spot[0], 0, q.spot[1]); } const k = step(q.at - 0.15, q.at + 0.4, t); q.g.visible = k > 0; q.g.scale.setScalar(0.9 * k); q.anim?.(t); if (k > 0 && !q.rang) { q.rang = true; g.Sound.tone([392, 494, 587][i], 0.6, 'triangle', 0.12); } });
      const L = step(turn, turn + 1.2, t), M = step(off - 0.4, off + 0.35, t); look.w = lerp(lerp(lerp(tall ? 9.5 : 15, tall ? 13.5 : 15, u), tall ? 19.8 : 43, L), tall ? 25 : 42, M) * (1 - 0.05 * step(0, two, t)); look.h = lerp(lerp(tall ? 13 : 12.8, tall ? 24 : 20, L), tall ? 30 : 23, M); look.up = lerp(lerp(tall ? 0.05 : 0.035, tall ? 0.09 : 0.06, L), 0.06, M); look.z = lerp(lerp(-1, tall ? 5 : 0.2, L), tall ? 4 : 0.6, M); look.y = 1; look.el = lerp(0.62, 0.72, L); look.az = Math.sin(t * 0.35) * 0.09; shoot();
    };
    fades.push([0, 0.35, 1, 0], [T.stem.dur - 0.3, T.stem.dur, 0, 1]); yield* until(T.stem.dur);
  } },

  // who I am, my projects, and how to become a cell: the real game, up to the gap in the wall
  tour: { of: () => T.me.dur + T.how.dur + cut(), async *run() {
    const me = T.me, how = { ...T.how, marks: T.how.marks.map((m) => m + me.dur), end: me.dur + T.how.dur }, end = how.end + cut(); fades.push([0, 0.3, 1, 0]);
    yield* until(me.marks[1] - 0.15); g.start(); g.swimTo('tudelft');
    yield* until(how.marks[0] + 0.05); g.swimTo('oxford');
    // the menu
    const from = tall ? [innerWidth * 0.5, innerHeight * 0.55] : [innerWidth * 0.62, innerHeight * 0.5], centre = (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }; let at = from, to = from, t0 = 0, t1 = 1, press = 0;
    const move = (e, a, b) => { at = [...to]; to = e ? centre(e) : to; t0 = a; t1 = b; }, pointer = (t) => { const k = step(t0, t1, t); hand.style.transform = `translate(${lerp(at[0], to[0], k).toFixed(1)}px,${lerp(at[1], to[1], k).toFixed(1)}px) scale(${1 - 0.22 * Math.max(0, 1 - Math.abs(t - press) / 0.12)})`; hand.style.opacity = Math.min(step(how.marks[1] - 0.35, how.marks[1] - 0.15, t), 1 - step(press + 0.25, press + 0.5, t)); };
    const open = how.marks[1] + 0.55, pick = open + 1.45; press = pick + 9; move($('#menu [data-open=cells]'), how.marks[1] - 0.3, open - 0.08); yield* until(open, pointer);
    press = now + 0.02; const keep = press; $('#menu [data-open=cells]').click(); raise(); await Promise.all([...document.querySelectorAll('#cells img')].map((i) => { i.loading = 'eager'; return i.decode().catch(() => {}); })); if (tall) $('[data-cell=cardio]').scrollIntoView({ block: 'center', behavior: 'instant' }); press = 99; yield* until(open + 0.25, (t) => { press = keep; pointer(t); hand.style.opacity = 1; press = 99; });
    move($('[data-cell=cardio]'), open + 0.3, pick - 0.1); press = pick; yield* until(pick, pointer);
    $('[data-cell=cardio]').click(); raise(); const gone = (t) => pointer(t);
    // the molecules, each at the moment its name is said
    document.body.classList.remove('hushed'); const m2 = how.marks[2], len = how.ends[2] - T.how.marks[2], when = [m2 + len * 0.24, m2 + len * 0.44, m2 + len * 0.76], KEY = ['CHIR99021', 'CHIR99021', 'IWP2'], P = g.P; let n = 0;
    const clear = (x, z, d) => { for (const q of g.mols) if (Math.hypot(q.x - x, q.z - z) < d) { q.x = -q.x; q.z = 60; } }; // nothing else in the way
    const SPOT = [[51, -49.5], [57, -41], [62, -32.5]], place = (i) => { const m = g.mols.filter((q) => q.f.name === KEY[i])[i]; m.on = true; m.s = 0.4; m.vx = m.vz = 0; [m.x, m.z] = SPOT[i]; return m; };
    big('Wnt signalling on', when[0], when[2] - 0.15, '#46ff8f'); big('Wnt signalling off', when[2], when[2] + 1.5, '#ff3d5a');
    yield* until(pick + 0.45, gone); for (const [x, z] of [...SPOT, [42, -53]]) clear(x, z, 13); let m = place(0); S.pilot(42.5, -54.5);
    while (n < 3) {
      const left = when[n] - now, d = Math.hypot(m.x - P.x, m.z - P.z) - 2.6; if (left < 0.9) document.body.classList.add('hushed');
      if (left < d / 14 + 0.16) S.pilot(m.x + (m.x - P.x) * 0.25, m.z + (m.z - P.z) * 0.25);
      if (m.on && left < -0.25) { m.x = P.x; m.z = P.z; } if (!m.on) { if (++n < 3) m = place(n); continue; } yield* until(now + DT, gone);
    }
    // through the wall
    const a = g.wall.between(Math.atan2(P.z, P.x) + 0.16), far = g.wall.inner - 1.2; Object.assign(g.gate.at, { a, x: Math.cos(a) * far, z: Math.sin(a) * far }); g.wall.gap = a; g.gate.glow.position.set(g.gate.at.x, 0.07, g.gate.at.z);
    yield* until(end - 3); g.gate.armed = true; yield* until(end, () => { if (!g.state().warp && !g.world()) S.pilot(g.gate.at.x * 1.2, g.gate.at.z * 1.2); });
  } },

  // minigames, the heart, the brain, the neighbours
  cells: { of: () => T.world.dur - cut(), async *run() {
    const o = cut(), [, heart, brain, near] = T.world.marks.map((m) => m - o), games = [['neuron', 'Brain'], ['macrophage', 'Lung'], ['entero', 'Gut']], each = (heart - 0.15) / games.length;
    document.body.classList.add('playing'); for (const [i, [id]] of games.entries()) { await world(id, 4, '', 3); yield* until((i + 1) * each); }
    document.body.classList.remove('playing'); document.body.classList.add('bare'); big('Heart', now + 0.1, brain - 0.12, '#ff3d5a');
    await world('cardio', 0, '', 2); yield* until(heart + (brain - heart) * 0.3); await world('cardio', 3, 'calcium', 1.2); yield* until(heart + (brain - heart) * 0.62); turn('pull'); skip(0.6); yield* until(brain - 0.12);
    big('Brain', now + 0.1, near - 0.12, '#ff5ce1');
    await world('neuron', 3, 'fire', 1); yield* until(brain + (near - brain) * 0.52); turn('pass'); skip(1); yield* until(near - 0.12);
    big('Neighbouring cells', now + 0.1, T.world.dur - o + 1, '#2ff5d0'); await world('cardio', 1, '', 0.5); const end = T.world.dur - o, len = T.world.ends[3] - T.world.marks[3];
    for (const [key, to] of [['pacemaker', 0.37], ['fibroblast', 0.55], ['pericyte', 0.72], ['macrophage', 9]]) { turn(key); skip(key === 'pacemaker' ? 1.2 : tall ? 1 : 0.4); yield* until(Math.min(end, near + len * to)); }
  } },

  cases: { of: () => T.cases.dur, async *run() {
    const [, mi, ms] = T.cases.marks, end = T.cases.dur, ibd = T.cases.ends[2] - 0.2; document.body.classList.add('bare');
    big('When it goes wrong', 0.2, mi - 0.12, '#ffffff'); big('Heart attack', mi, ms - 0.12, '#ff3d5a'); big('Multiple sclerosis', ms, ibd - 0.05, '#ff5ce1'); big('Inflammatory bowel disease', ibd + 0.05, end + 1, '#ab8cff');
    await world('cardio', 5, '', 1.5); yield* until(mi); turn('mi'); yield* until(ms - 0.1);
    { // immune cells take the myelin off an axon
      const old = S.view.scene, s = stage({ edge: '#7a1f6e' }), fly = sparks(s, 240), me = cell(s, 'neuron', tall ? 3.6 : 5.6, 0, tall ? 2.1 : 3.1), wraps = [], TEAM = [['tcell', -2.1, -3.1], ['tcell', -3.5, 3], ['macrophage', -4.9, -2.9], ['tcell', -6.2, 2.8]].map(([id, x, z], i) => { const c = cell(s, id, 0, 0, tall ? 0.95 : 1.35); return { c, k: tall ? 0.68 : 1, x, z, i, hit: ms + 0.75 + i * 0.32 }; });
      me.o.traverse((o) => { if (o.isMesh && o.userData.kind === 'myelin') wraps.push(o); });
      show = (t, dt) => {
        TEAM.forEach((q) => { const u = step(ms - 0.5 + q.i * 0.12, q.hit, t), out = 1 + (1 - u) * 2.6, bite = t > q.hit ? Math.sin((t - q.hit) * 11) * 0.22 : 0; q.c.x = me.x + (q.x * 1.55) * q.k; q.c.z = (q.z * out - Math.sign(q.z) * (0.7 + bite)) * q.k; q.c.h = t * 0.4 + q.i; q.c.draw(t); if (t > q.hit && Math.random() < 0.34) fly.burst(q.c.x, q.c.z * 0.35, '#ffb3ec', 3, 4); });
        me.draw(t); wraps.forEach((o, i) => { o.material.uniforms.uFill.value = 0.5 * (1 - 0.85 * step(ms + 1 + i * 0.1, ms + 2.6 + i * 0.1, t)); }); fly.draw(dt);
        Object.assign(look, { x: tall ? 0 : 0.6, y: 1, z: tall ? 0.4 : -0.6, w: tall ? 15.5 : 34, h: tall ? 22 : 19, up: tall ? 0.05 : 0.03, el: 0.78, az: Math.sin(t * 0.5) * 0.05 }); shoot();
      };
      name('T cell', ms + 0.9, ibd, () => V(TEAM[1].c.x, 0.4, TEAM[1].c.z + (tall ? 1.8 : 2.5))); name('Myelin', ms + 0.5, ibd, () => V(me.x - (tall ? 8.4 : 13), 0.6, tall ? -3.7 : -4.3)); name('Macrophage', ms + 1.5, ibd, () => V(TEAM[2].c.x, 0.4, TEAM[2].c.z - (tall ? 3.3 : 4.3)));
      yield* until(ibd); show = null; S.view.scene = old; $('#labels').style.visibility = '';
    }
    await world('entero', 5, 'ibd', 3); yield* until(end);
  } },

  next: { of: () => T.next.dur, async *run() {
    const end = T.next.dur, flip = T.next.marks[0] + (T.next.ends[0] - T.next.marks[0]) * 0.55; document.body.classList.add('bare');
    big('Next: a game about diseases', 0.3, end + 1, '#ff4fb8'); say('big sub', 'Healthy lung', 0.6, flip); say('big sub', 'Lung fibrosis', flip + 0.05, end + 1); await world('macrophage', 5, '', 2); yield* until(flip); turn('ipf'); yield* until(end);
  } },

  end: { of: () => T.end.dur, async *run() {
    const s = stage({ edge: '#7a2bff' }), [, enjoy] = T.end.marks, end = T.end.dur, ids = Object.keys(g.rig).filter((k) => k !== 'ipsc'), me = cell(s, 'ipsc', 0, tall ? 6.8 : 5.2, 2.2), fly = sparks(s);
    const ROWS = tall ? [[-15, 3, 6], [-8, 3, 6], [-1, 3, 6], [6.5, 2, 13], [14, 2, 6.4]] : [[-8.6, 5, 8.6], [-2, 4, 11.4], [5, 4, 9.6]], spots = ROWS.flatMap(([z, n, gap], r) => Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * gap + (!tall && r && n === 4 ? Math.sign(i - 1.5) * (r === 1 ? -1.4 : 2.4) : 0), z]));
    const all = ids.map((id, i) => { const [x, z] = spots[i], c = cell(s, id, x, z, id === 'neuron' ? 1.05 : 1.25); c.h = -0.3 + Math.random() * 0.6; c.show = 0; return { c, at: 0.15 + i * 0.12, x, z }; });
    big('Enjoy the game!', enjoy - 0.05, end + 1, '#46ff8f'); say('big sub one', 'Send feedback under “How to play”', T.end.marks[2], end + 1); let rang = false;
    show = (t, dt) => {
      const go = step(enjoy - 0.1, enjoy + 0.9, t); all.forEach((q) => { q.c.show = step(q.at, q.at + 0.4, t) * (1 - step(0.35, 1, go)); q.c.x = lerp(q.x, 0, go * go); q.c.z = lerp(q.z, me.z, go * go); q.c.draw(t); });
      if (t >= enjoy + 0.55 && !rang) { rang = true; chord(0); me.flash = 0.55; fly.burst(me.x, me.z, '#46ff8f', 60, 11); } me.s = lerp(2.3, 3, go); me.draw(t); fly.draw(dt);
      look.w = lerp(tall ? 19 : 44, tall ? 13 : 24, go); look.h = lerp(tall ? 41 : 25, tall ? 20 : 18.5, go); look.up = lerp(tall ? 0.07 : 0.05, tall ? 0.05 : 0.025, go); look.z = lerp(tall ? 0 : -1.4, me.z - (tall ? 1.5 : 1.6), go); look.y = 1; look.el = 0.72; look.az = Math.sin(t * 0.3) * 0.06; shoot();
    };
    fades.push([0, 0.3, 1, 0], [end - 0.5, end, 0, 1]); yield* until(end);
  } },
};
const cut = () => T.world.marks[1] - 2.35; // when the picture goes from the gap in the wall to the first minigame
const START = { stem: () => 0, tour: () => T.me.at, cells: () => T.world.at + cut(), cases: () => T.cases.at, next: () => T.next.at, end: () => T.end.at };

// the script: every sentence stands at the bottom until the next one comes. The last screen says "Enjoy the game!" in big letters already
function text(long) {
  for (const p of INTRO) p.lines.forEach((l, i) => { const q = T[p.id], a = q.at + q.marks[i] - base, b = Math.min((q.marks[i + 1] ?? q.dur + 1) - q.marks[i], q.ends[i] - q.marks[i] + 0.4) + a; if (b > 0 && a < long && !(p.id === 'end' && i === 1)) say('line', l, a - 0.12, b - 0.02); });
}

film.start = async (part, timing, upright) => {
  T = timing; tall = film.tall = upright; document.body.classList.add('filming'); document.documentElement.classList.toggle('tall', upright); document.body.classList.toggle('tall', upright);
  g.Sound.init = () => {}; base = START[part](); text(PARTS[part].of()); g.Sound.tone = (f, d = 0.25, type = 'sine', v = 0.16, when = 0, slide = 0) => film.sounds.push([+(base + now + when).toFixed(3), f, d, type, v, slide]);
  g.lesson.taught = true; g.party.invited = g.party.cheered = true; S.sharp(2); await document.fonts.load('400 44px Audiowide'); await document.fonts.ready;
  await C.sleep(300); render = g.composer.render.bind(g.composer); g.composer.render = () => { if (!quiet) render(); }; C.hold(); steps = PARTS[part].run(); film.length = PARTS[part].of();
};
// the next picture. `drawn` is false when nobody will look at it
film.next = async (drawn) => { quiet = !drawn; const r = await steps.next(); return !r.done; };
