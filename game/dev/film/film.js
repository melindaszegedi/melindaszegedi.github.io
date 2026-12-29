// The director of the intro video: what happens in each part, picture by picture. record.swift asks for one picture after the other.
// Every part is a generator. `yield* until(t)` lets time run up to t seconds and hands over one picture for every 1/30 s of it.
import * as THREE from 'three';
import { TIME, INK, stain, backdrop } from '/game/neon.js?v=3';
import { INTRO } from '/game/data.js';

const g = window.game, S = g.studio, C = window.clock, FPS = 30, DT = 1 / FPS, $ = (s) => document.querySelector(s), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const film = (window.film = { sounds: [], tall: false }), camera = S.view.camera, NAME = { ipsc: 'Stem cell', neuron: 'Neuron', cardio: 'Heart muscle cell', entero: 'Gut cell', chondro: 'Cartilage cell' };
let nudge = 0, T, tall = false, now = 0, base = 0, show = null, render, quiet = false, steps;

// ───────────────────────── words and a pointer on top of the picture
document.head.append(Object.assign(document.createElement('style'), { textContent: `
  #reel{position:fixed;inset:0;width:100%;height:100%;margin:0;padding:0;border:0;background:none;overflow:hidden;pointer-events:none;color:#fff}
  #reel>*{position:absolute;left:0;top:0;opacity:0;white-space:nowrap}
  #reel .big{left:50%;top:9%;transform:translateX(-50%);font:400 44px/1.15 Audiowide,Arial,sans-serif;text-align:center;text-shadow:0 0 5px #000,0 0 18px #000,0 0 34px var(--k,#ff4fb8)}
  #reel .sub{top:calc(9% + 62px);font:600 26px/1.3 -apple-system,BlinkMacSystemFont,sans-serif;color:#d6dbff}
  #reel .name{font-size:28px;font-weight:700;text-shadow:0 0 4px #000,0 0 14px #000}
  #reel .name small{display:block;margin-top:1px;text-align:center;font-size:.74em;font-weight:600;line-height:1.2;color:#d6dbff}
  #reel .shade{inset:0 0 auto;height:34%;background:linear-gradient(rgba(2,3,9,.86) 35%,transparent)}
  #reel .floor{inset:auto 0 0;top:auto;height:40%;opacity:1;background:linear-gradient(transparent,rgba(2,3,9,.82) 46%,rgba(2,3,9,.94))}
  #reel .line{left:50%;top:auto;bottom:10.5%;transform:translateX(-50%);width:max-content;max-width:min(860px,90%);white-space:normal;text-wrap:balance;text-align:center;font:600 31px/1.32 -apple-system,BlinkMacSystemFont,sans-serif;text-shadow:0 0 4px #000,0 0 14px #000}
  .tall #reel .line{bottom:9.5%;max-width:88%;font-size:22px}.filming{--sb:19vh}.filming.tall{--sb:22vh}.filming.tall #fates{bottom:calc(88px + var(--sb))}.filming.playing{--sb:6vh}.filming.playing #me,.filming.playing #prev{visibility:hidden}
  .filming #cells{margin-top:10px;max-height:76vh}.filming.tall #cells{max-height:72vh}
  #reel .dark{inset:0;background:${INK}}
  #reel .hand{width:34px;height:34px;margin:-3px 0 0 -7px;filter:drop-shadow(0 2px 5px #000)}#reel .hand path{fill:#fff;stroke:#0a0c1a;stroke-width:1.4}
  .tall #reel .big{font-size:30px;top:10%;width:92%;white-space:normal}.tall #reel .sub{top:calc(10% + 80px);font-size:19px}.tall #reel .sub.one{top:calc(10% + 46px)}.tall #reel .name{font-size:18px}.tall #reel .name small{font-size:15px;line-height:1.16}
  .tall #reel .hand{width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(255,255,255,.34);border:2px solid #fff;filter:none}.tall #reel .hand svg{display:none}
  .bare #hud{visibility:hidden}.bare #hud *{visibility:hidden!important}.bare #tale{top:88vh!important;bottom:auto!important;height:0!important}.bare #goal{top:0!important;height:19vh!important;padding:0!important}
  .bare #labels .wl{font-size:25px}.bare.tall #labels .wl{font-size:16px}.hushed #note{visibility:hidden}.bare #labels .spot:not(.on){visibility:hidden}.bare #labels .spot.on{font-size:24px}.bare.tall #labels .spot.on{font-size:19px}
  .filming:not(.bare) #labels .pick,.filming:not(.bare) #labels .pop{font-size:22px}.filming.tall:not(.bare) #labels .pick,.filming.tall:not(.bare) #labels .pop{font-size:17px}
  #reel .pad{left:50%;top:13%;transform:translateX(-50%)}#reel .caps{grid-template-columns:repeat(3,58px);gap:7px}#reel .caps kbd{width:58px;height:58px;font-size:23px;border-radius:13px;background:rgba(12,16,36,.86);border:2px solid rgba(255,255,255,.42)}#reel .caps kbd.on{background:#46ff8f;border-color:#46ff8f;box-shadow:0 0 26px #46ff8f}
  #reel .phone{width:104px;height:186px;border-radius:19px;border:3px solid #fff;background:rgba(8,11,27,.9);box-shadow:0 0 30px rgba(70,255,143,.45);position:relative}#reel .phone i,#reel .phone b,#reel .phone u{position:absolute;left:50%;border-radius:50%}#reel .phone u{top:44px;width:24px;height:24px;margin:-12px;background:#46ff8f;box-shadow:0 0 16px #46ff8f}#reel .phone i{top:128px;width:66px;height:66px;margin:-33px;border:2px solid rgba(255,255,255,.5)}#reel .phone b{top:128px;width:32px;height:32px;margin:-16px;background:#fff}
  .tall #reel .pad{top:12%}.tall #reel .caps{grid-template-columns:repeat(3,46px)}.tall #reel .caps kbd{width:46px;height:46px;font-size:19px}
  body.filming #intro,body.filming #act,.filming #turn{display:none}.filming ::-webkit-scrollbar{display:none}` }));
const layer = Object.assign(document.createElement('div'), { id: 'reel', popover: 'manual' }); document.body.append(layer); layer.showPopover();
const raise = () => { layer.hidePopover(); layer.showPopover(); }; // above a dialog that has just opened
const put = (cls, html) => { const e = Object.assign(document.createElement('div'), { className: cls, innerHTML: html }); layer.append(e); return e; };
const shade = put('shade', ''), floor = put('floor', ''), dark = put('dark', ''), hand = put('hand', '<svg viewBox="0 0 24 24" width="34" height="34"><path d="M5 2.5v16l4.2-3.9 2.7 6.2 3-1.3-2.7-6.1 5.8-.3z"/></svg>');
let words = [], fades = [];
// a word on the screen from a to b. `at` gives a place in the scene to stand at
function say(cls, html, a, b, { color, at } = {}) { const e = put(cls, html); if (color) e.style.setProperty('--k', color); words.push({ e, a, b, at }); }
const big = (html, a, b, color) => say('big', html, a, b, { color }), name = (text, a, b, at) => say('name', text, a, b, { at });
const full = (short, long) => `<div style="text-align:center">${short}</div><small>${long.replace(/\|/g, tall ? '<br>' : ' ').replace(/\//g, '<br>')}</small>`; // a short name with the full one below it. | breaks the line on the phone, / always
const onScreen = (p) => { const q = p.clone().project(camera); return [(q.x * 0.5 + 0.5) * innerWidth, (-q.y * 0.5 + 0.5) * innerHeight]; };
function overlay() {
  for (const w of words) { w.e.style.opacity = Math.min(step(w.a, w.a + 0.25, now), 1 - step(w.b - 0.25, w.b, now)).toFixed(3); if (w.at) { const [x, y] = onScreen(w.at()); w.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; } }
  shade.style.opacity = show ? 0 : (document.body.classList.contains('bare') ? 1 : 0.72) * Math.max(0, ...words.map((w) => (w.e.classList.contains('big') ? +w.e.style.opacity : 0)));
  dark.style.opacity = fades.reduce((m, [a, b, from, to]) => (now < a ? m : lerp(from, to, step(a, b, now))), 0);
}

// ───────────────────────── time
const game = () => C.step(1000 * DT), alone = () => { C.step(1000 * DT, false); TIME.value += DT; }; // the game runs, or only a scene of our own
function* until(t, each) { while (now < t - 1e-6) { if (!show) lift(document.body.classList.contains('bare') ? (tall ? 0.02 : 0.04 + nudge) : 0); (show ? alone : game)(); each?.(now, DT); show?.(now, DT); overlay(); if (show && !quiet) render(); now += DT; yield; } }
function skip(s) { const q = quiet, on = g.Sound.tone; quiet = true; g.Sound.tone = () => {}; for (let i = 0; i < s * FPS; i++) game(); quiet = q; g.Sound.tone = on; } // time passes without pictures
const hush = (f) => { const on = g.Sound.tone; g.Sound.tone = () => {}; f(); g.Sound.tone = on; }; // something happens without its sound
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

// ───────────────────────── a short dark moment, and a stage of our own between two shots of the game
const dips = new Set(), dip = (t) => { if (!dips.has(t)) { dips.add(t); fades.push([t - 0.16, t, 0, 1], [t, t + 0.24, 1, 0]); } };
function* aside(from, to, make) { dip(from); dip(to); yield* until(from); const old = S.view.scene, was = document.body.classList.contains('bare'); make(stage()); yield* until(to); show = null; S.view.scene = old; document.body.classList.toggle('bare', was); $('#labels').style.visibility = ''; lift(0); }

// ───────────────────────── one cell sends a signal to another
let factorG; const factor = () => { if (!factorG) g.scene.traverse((o) => { if (o.isInstancedMesh && o.count === g.mols.length) factorG ??= o.geometry; }); return factorG; };
const dot = (s, color, size = 1.25) => { const m = new THREE.Mesh(factor(), stain(color, { fill: 0.1, rim: 1.25, pow: 1.5 })); m.visible = false; m.scale.setScalar(size); s.add(m); return m; };
// `sends(t)` says whether the sender lets go of anything at that moment
function talk(s, { from, color, sends, size = 2.1 }) {
  const A = tall ? [0, -7.5] : [-11.5, 0], B = tall ? [0, 9] : [11.5, 0], N = 18, TRIP = 1.5, q = { A, B, a: cell(s, from, ...A, from === 'ipsc' ? size : 1.9), b: cell(s, 'ipsc', ...B, size), hit: 0, fly: sparks(s) }, l = Array.from({ length: N }, (_, i) => ({ m: dot(s, color, 0.95), i, off: Math.sin(i * 2.4) * 2.3 }));
  q.draw = (t, dt) => {
    q.hit *= 0.93;
    for (const d of l) { const round = t / TRIP + d.i / N, k = round % 1, out = t - k * TRIP; d.m.visible = out > 0 && sends(out); if (!d.m.visible) { d.k = 0; continue; } if (d.k > 0.9 && k < 0.5) q.hit = 1; d.k = k; const e = 0.17 + k * 0.66, side = d.off * Math.sin(k * Math.PI); d.m.position.set(lerp(A[0], B[0], e) + (tall ? side : 0), 1.7 + Math.sin(t * 3 + d.i) * 0.2, lerp(A[1], B[1], e) + (tall ? 0 : side)); d.m.rotation.set(0.3, t + d.i, 0); }
    q.a.draw(t); q.b.draw(t); q.fly.draw(dt);
  };
  return q;
}

// ───────────────────────── the muscle threads: calcium lands on troponin, and then the heads can grab and pull
function threads(s, from, to) {
  const len = to - from, fall = from + len * 0.3, on = from + len * 0.5, half = tall ? 14 : 24, za = -2.2, zm = 4.6, fly = sparks(s), ball = (r, color, look) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 3), stain(color, look)); s.add(m); return m; };
  const beads = Array.from({ length: Math.ceil((half * 2 + 12) / 1.3) * 2 }, (_, i) => ({ m: ball(0.84, '#58b8ff', { fill: 0.16, rim: 1 }), x: Math.floor(i / 2) * 1.3 - half, side: i % 2 ? 1 : -1 }));
  const knobs = []; for (let x = -half + 3.5; x < half + 12; x += 7) knobs.push({ x, m: [ball(0.95, '#ffb03a', { fill: 0.5, rim: 0.9 }), ball(0.62, '#ffb03a', { fill: 0.5, rim: 0.9 })], ca: ball(0.55, '#46ff8f', { fill: 1.1, rim: 0.9 }) });
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, half * 2 + 12, 20).rotateZ(Math.PI / 2), stain('#ff3d5a', { fill: 0.3, rim: 0.9 })); rod.position.set(0, 1.2, zm); s.add(rod);
  const heads = []; for (let x = -half; x < half + 4; x += 3.5) heads.push({ x, ball: ball(0.78, '#ff7a8f', { fill: 0.5, rim: 0.9 }), arm: (() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 1, 8).rotateX(Math.PI / 2), stain('#ff3d5a', { fill: 0.6, rim: 0.7 })); s.add(m); return m; })() });
  const GREEN = new THREE.Color('#46ff8f'), AMBER = new THREE.Color('#ffb03a'); let rang = false, last = 0;
  const tag = (text, color, x, z, t0) => name(`<span style="color:${color}">${text}</span>`, t0, to, () => V(x, 1.4, z)), row = za - (tall ? 5.4 : 5);
  tag('Actin', '#7fc8ff', tall ? -5.8 : -13, row, from + 0.2); tag('Troponin', '#ffb03a', tall ? 0.4 : 0, row, from + 0.2); tag('Calcium', '#46ff8f', tall ? 6 : 13, row, fall - 0.1); tag('Myosin', '#ff6b81', tall ? -5.8 : -13, zm + (tall ? 1.4 : 1.2), from + 0.2);
  show = (t, dt) => {
    const lit = step(on, on + 0.35, t), run = Math.max(0, (t - on - 0.3) / 0.95), n = Math.floor(run), k = run - n, grab = lit * (run > 0 ? step(0, 0.2, k) * (1 - step(0.72, 0.95, k)) : 0), pull = run > 0 ? step(0.2, 0.66, k) : 0, shift = -(n + pull) * 1.75; if (n !== last) { last = n; g.Sound.tone(196, 0.35, 'triangle', 0.09); }
    if (lit > 0.02 && !rang) { rang = true; chord(1); knobs.forEach((q) => fly.burst(q.x, za, '#46ff8f', 10, 5)); }
    beads.forEach((q) => { const u = q.x * 0.62; q.m.position.set(q.x + 6 + shift, 1.4 + Math.cos(u) * 0.4 * q.side, za + Math.sin(u) * 0.55 * q.side); });
    knobs.forEach((q, i) => { const land = step(fall + (i % 3) * 0.1, on, t), x = q.x + shift + (tall ? 3.5 : 0); q.m.forEach((m, j) => { m.position.set(x + j * 1.05, 2.5 + (j ? 0.1 : 0.3 * lit), za - 0.5); m.material.uniforms.uColor.value.copy(AMBER).lerp(GREEN, lit); m.material.uniforms.uFlash.value = 0.5 * lit * (1 - step(on + 0.2, on + 1, t)); }); q.ca.visible = t > fall - 0.2; q.ca.position.set(x + 0.4 + (1 - land) * 3, 3.3 + (1 - land) * 1.5, za - 0.6 - (1 - land) * 8); });
    heads.forEach((q, i) => { const x = q.x - pull * 1.75 * (grab > 0.05 ? 1 : 0), z = lerp(zm - 2.6, za + 1.75, grab) + (1 - lit) * Math.sin(t * 4 + i) * 0.14; q.ball.position.set(x, 1.5, z); q.arm.position.set((x + q.x) / 2, 1.4, (z + zm - 0.6) / 2); q.arm.scale.set(1, 1, Math.max(0.2, Math.hypot(zm - 0.6 - z, x - q.x))); q.arm.rotation.y = Math.atan2(q.x - x, zm - 0.6 - z); });
    fly.draw(dt); Object.assign(look, { x: 0, y: 1, z: tall ? 0.6 : -0.6, w: tall ? 17 : 38, h: tall ? 24 : 21, up: tall ? 0.05 : 0.07, el: 0.86, az: Math.sin(t * 0.4) * 0.04 }); shoot();
  };
}

// ───────────────────────── the parts
const PARTS = {
  // what a stem cell is, what it is good for, and what decides its fate
  stem: { of: () => T.stem.dur, async *run() {
    const s = stage(), [, two, use, sig] = T.stem.marks, off = use + (T.stem.ends[2] - use) * 0.42 - 0.2, split = two + 0.15, turn = two + 1.75, fly = sparks(s), a = cell(s, 'ipsc', 0, 0, 2.6), b = cell(s, 'ipsc', 0, 0, 2.6); b.show = 0;
    const KIN = [['neuron', '#ff5ce1'], ['cardio', '#ff3d5a'], ['entero', '#ab8cff']], spot = tall ? [[2, 2.4], [1.2, 9], [2.6, 17]] : [[-7.2, 1.6], [5, 5], [15.2, 1.8]], drop = [3.4, 2.7, 3.9];
    const kin = KIN.map(([id, color], i) => ({ id, color, from: cell(s, 'ipsc', 0, 0, 1.7), to: cell(s, id, ...spot[i], id === 'neuron' ? 1.7 : 1.9), at: turn + 0.75 + i * 0.42, x: spot[i][0], z: spot[i][1], d: drop[i] })); kin.forEach((q) => { q.from.show = q.to.show = 0; });
    const TOOLS = [['organoid', 'Disease models'], ['plate', 'Drug tests'], ['marrow', 'Cell therapies']], len = T.stem.ends[2] - use, tools = TOOLS.map(([model, label], i) => { const q = g.stations.find((x) => x.p.model === model); q.at = use + len * [0.42, 0.64, 0.82][i]; q.words = label; q.spot = tall ? [[-6, -3], [6, -3], [0, 13]][i] : [(i - 1) * 13, 0]; return q; });
    big('Pluripotent stem cell', 0.35, split - 0.05, '#46ff8f'); big('Self-renewal', split, turn - 0.05, '#46ff8f'); big('Differentiation', turn + 0.1, off, '#ff5ce1');
    kin.forEach((q, i) => name(NAME[q.id], q.at + 0.3, off, () => (tall ? V([-4.6, -3.7, -2.4][i], 0, q.z + [2.6, 3.4, 0.4][i]) : V(q.x, 0, q.z + q.d)))); tools.forEach((q) => name(q.words, q.at + 0.15, sig - 0.15, () => V(q.spot[0], 0, q.spot[1] + (tall ? 6.4 : 7))));
    // two stem cells and two kinds of signals
    const said = T.stem.ends[3] - sig;
    const lanes = [['chondro', '#58b8ff', 'Growth factor', 'TGF-β3', 0.5], ['cardio', '#ff3d5a', 'Small molecules', 'CHIR99021, IWP2', 0.73]].map(([id, color, kind, which, k], i) => {
      const x = tall ? 0 : [-10.5, 10.5][i], z = tall ? [-4.6, 10.4][i] : 1.4, at = sig + said * k, q = { id, color, x, z, at, done: at + 0.75, a: cell(s, 'ipsc', x, z, 2.1), b: cell(s, id, x, z, id === 'cardio' ? 2.1 : 1.9) }; q.a.show = q.b.show = 0;
      q.dots = Array.from({ length: 7 }, (_, n) => { const m = dot(s, color); return { m, a: n * 0.9 + i, r: 5 + (n % 3) * 0.75, at: at + n * 0.07 }; });
      name(tall ? `${kind}: ${which}` : `<div style="text-align:center">${kind}<br><span style="font-weight:500;font-size:.84em">${which}</span></div>`, at - 0.2, T.stem.dur + 1, () => V(x, 0, z - (tall ? [9, 7.4][i] : 9.2))); name(NAME[id], q.done + 0.05, T.stem.dur + 1, () => V(x, 0, z + (tall ? 5 : 4.8))); return q;
    });
    big('Signals decide', sig - 0.1, T.stem.dur + 1, '#58b8ff');
    let rang = 0; const ring = (n) => { if (rang < n) { rang = n; chord(n); } };
    show = (t, dt) => {
      const u = step(split, split + 1.5, t), go = step(turn, turn + 0.9, t), end = step(off - 0.25, off + 0.2, t), apart = Math.max(0, u - 0.32) / 0.68;
      a.light = lerp(1, 0.62, u > 0.32 ? 1 - apart : 0); b.light = a.light; b.show = u > 0.32 ? 1 : 0; const wide = tall ? 3 : 4; a.sx = b.sx = u < 0.32 ? 1 + u * 1.25 : lerp(1.2, 1, apart); a.sz = b.sz = u < 0.32 ? 1 - u * 0.5 : lerp(0.92, 1, apart); if (u > 0.32) ring(1);
      a.x = -apart * wide * (1 - go); b.x = apart * wide * (1 - go * 1); a.s = b.s = lerp(2.6, 2.1, apart); a.z = lerp(0, tall ? -4.6 : -4.4, go); b.z = lerp(0, tall ? -4.6 : -4.4, go); if (go > 0.02) { b.light = a.light = lerp(1, 0.55, go); b.light *= 1 - step(0.6, 1, go); if (go === 1) { b.show = 0; a.light = 1; } } a.show = 1 - end; if (end) b.show = 0;
      kin.forEach((q, i) => { const k = step(q.at - 0.75, q.at, t), done = t >= q.at; q.from.show = done ? 0 : step(0, 0.25, k); q.from.x = lerp(0, q.x, k); q.from.z = lerp(-4.4, q.z, k); q.to.show = done ? Math.min(1, 0.55 + (t - q.at) * 2.6) * (1 - end) : 0; if (done && !q.did) { q.did = true; q.to.flash = 1.6; fly.burst(q.x, q.z, q.color); g.Sound.tone([523, 659, 880][i], 0.5, 'triangle', 0.12); } });
      for (const c of [a, b, ...kin.flatMap((q) => [q.from, q.to])]) c.draw(t); fly.draw(dt);
      lanes.forEach((q, i) => {
        const on = step(sig - 0.25, sig + 0.25, t), was = t >= q.done; q.a.show = was ? 0 : on; q.b.show = was ? Math.min(1, 0.55 + (t - q.done) * 2.6) : 0; if (was && !q.did) { q.did = true; q.b.flash = 1.6; fly.burst(q.x, q.z, q.color, 40, 9); g.Sound.tone([659, 523][i], 0.6, 'triangle', 0.13); }
        for (const d of q.dots) { const k = step(d.at, d.at + 0.42, t), r = lerp(d.r, 0.6, k), a = d.a + t * 0.55; d.m.visible = on > 0.02 && k < 1; d.m.scale.setScalar(1.25 * on * (1 - 0.5 * k)); d.m.position.set(q.x + Math.cos(a) * r, 1.6 + Math.sin(t * 2 + d.a) * 0.3, q.z + Math.sin(a) * r * 0.86); d.m.rotation.set(0.3, t + d.a, 0); if (k === 1 && !d.in) { d.in = true; q.a.flash = 0.7; g.Sound.tone(700 + i * 90 + d.r * 40, 0.14, 'sine', 0.06); } }
        q.a.draw(t); q.b.draw(t);
      });
      tools.forEach((q, i) => { if (t > off - 0.3 && q.g.parent !== s) { s.add(q.g); q.g.position.set(q.spot[0], 0, q.spot[1]); } const k = step(q.at - 0.15, q.at + 0.4, t); const gone = 1 - step(sig - 0.45, sig - 0.12, t); q.g.visible = k * gone > 0; q.g.scale.setScalar(0.9 * k * gone); q.anim?.(t); if (k > 0 && !q.rang) { q.rang = true; g.Sound.tone([392, 494, 587][i], 0.6, 'triangle', 0.12); } });
      const L = step(turn, turn + 1.2, t), M = step(off - 0.4, off + 0.35, t), N = step(sig - 0.4, sig + 0.3, t); look.w = lerp(lerp(lerp(tall ? 9.5 : 15, tall ? 13.5 : 15, u), tall ? 19.8 : 43, L), tall ? 25 : 42, M) * (1 - 0.05 * step(0, two, t)); look.h = lerp(lerp(tall ? 13 : 12.8, tall ? 24 : 20, L), tall ? 30 : 23, M); look.up = lerp(lerp(tall ? 0.05 : 0.035, tall ? 0.09 : 0.06, L), 0.06, M); look.z = lerp(lerp(-1, tall ? 5 : 0.2, L), tall ? 4 : 0.6, M); look.w = lerp(look.w, tall ? 16.5 : 41, N); look.h = lerp(look.h, tall ? 34 : 22, N); look.z = lerp(look.z, tall ? 3 : 0, N); look.y = 1; look.el = lerp(0.62, 0.72, L); look.az = Math.sin(t * 0.35) * 0.09; shoot();
    };
    fades.push([0, 0.35, 1, 0], [T.stem.dur - 0.3, T.stem.dur, 0, 1]); yield* until(T.stem.dur);
  } },

  // who I am, how to swim, two recipes, the menu, and the gap in the wall: the real game
  tour: { of: () => T.me.dur + T.how.dur + cut(), async *run() {
    const me = T.me, H = me.dur, [swim, any, heart, wnt, chir, iwp, gel, factors, menu] = T.how.marks.map((m) => m + H), ends = T.how.ends.map((m) => m + H), end = H + T.how.dur + cut(), P = g.P; fades.push([0, 0.3, 1, 0]); let n = 0;
    // another place, with nothing around but what the shot needs. The picture is dark for a moment
    const cutTo = function* (t, x, z, ready) { dip(t); yield* until(t); hush(() => { g.keys.clear(); if (g.state().cur !== 'ipsc' || g.fate.goal || Object.values(g.fate.s).some(Boolean)) { g.fate.goal = null; g.reset(true); } g.closeCard?.(); Object.assign(P, { x, z, vx: 0, vz: 0 }); S.pilot(x, z); ready?.(); }); skip(1.4); Object.assign(P, { x, z, vx: 0, vz: 0 }); clear(x, z, 46); hushed(true); };
    const hushed = (on) => document.body.classList.toggle('hushed', on), clear = (x, z, d) => { for (const q of g.mols) if (Math.hypot(q.x - x, q.z - z) < d) { q.on = false; q.wait = 99; } };
    const put1 = (kind, x, z) => { const m = g.mols.find((q) => q.f.name === kind && !q.mine); if (!m) throw new Error('no ' + kind); m.mine = m.on = true; m.s = 0.3; m.vx = m.vz = 0; m.x = x; m.z = z; return m; };
    // swims from one molecule to the next, and reaches each at its time. [name, time, x, z]
    const collect = function* (list, each) {
      const ms = list.map(([k, , x, z]) => put1(k, x, z));
      for (const [i, m] of ms.entries()) { const at = list[i][1]; while (m.on) { const left = at - now, d = Math.hypot(m.x - P.x, m.z - P.z) - 2.6; m.vx = m.vz = 0; if (left < d / 14 + 0.16) S.pilot(m.x + (m.x - P.x) * 0.25, m.z + (m.z - P.z) * 0.25); if (left < -0.3) { m.x = P.x; m.z = P.z; } yield* until(now + DT, each); } m.mine = false; m.wait = 99; n++; }
    };

    // who I am. You are the stem cell
    yield* until(me.marks[0] + 1.75); g.start(); hushed(true); clear(0, 0, 60); name('You', me.marks[0] + 2.3, me.ends[0] + 0.3, () => V(P.x, 0, P.z + 4.2));
    yield* until(me.marks[1] + 0.35); g.swimTo('tudelft'); yield* until(swim - 0.1);

    // keyboard, then thumb
    const pad = put('pad', `<div class="caps">${['w', 'a', 's', 'd'].map((k) => `<kbd data-k="${k}">${k.toUpperCase()}</kbd>`).join('')}</div>`), phone = put('pad', '<div class="phone"><u></u><i></i><b></b></div>'), knob = phone.querySelector('b'), t1 = swim + 1.72, t2 = swim + 3.5;
    const show2 = (t) => { pad.style.opacity = Math.min(step(swim - 0.05, swim + 0.15, t), 1 - step(t1 - 0.1, t1 + 0.05, t)); phone.style.opacity = Math.min(step(t1, t1 + 0.18, t), 1 - step(t2 - 0.05, t2 + 0.15, t)); for (const k of pad.querySelectorAll('kbd')) k.classList.toggle('on', g.keys.has(k.dataset.k)); const v = Math.hypot(P.vx, P.vz) || 1, f = Math.min(1, v / 9) * 21; knob.style.transform = `translate(${((P.vx / v) * f).toFixed(1)}px,${((P.vz / v) * f).toFixed(1)}px)`; };
    const press = (...k) => { g.keys.clear(); k.forEach((x) => g.keys.add(x)); }; S.pilot(P.x, P.z);
    press('d'); yield* until(swim + 0.55, show2); press('d', 's'); yield* until(swim + 1.25, show2); press('s'); yield* until(t1, show2); press();
    for (const [x, z, t] of [[29, -4, t1 + 0.7], [12, 13, t2 - 0.3]]) { S.pilot(x, z); yield* until(t, show2); }

    // any molecules, then one kind of cell
    const say1 = ends[0] - swim, say2 = ends[1] - any; big('Neuron', any + say2 * 0.86, heart - 0.16, '#ff5ce1');
    yield* collect([['VEGF-A', swim + say1 * 0.72, 5, 24], ['Activin A', swim + say1 * 0.86, -4, 31], ['Noggin', ends[0] + 0.05, -14, 27], ['SB431542', any + say2 * 0.27, -21, 15], ['Retinoic acid', any + say2 * 0.55, -10, 11], ['Noggin', any + say2 * 0.83, -2, 23]], show2);

    // two recipes: the heart needs two small molecules, cartilage a growth factor
    const len = ends[2] - heart, on = heart + len * 0.24, off = heart + len * 0.83; yield* cutTo(heart - 0.05, -30, 26);
    big('Wnt signalling on', on, off - 0.15, '#46ff8f'); big('Wnt signalling off', off, wnt - 0.16, '#ff3d5a');
    yield* collect([['CHIR99021', on, -18, 14], ['CHIR99021', heart + len * 0.55, -6, 26], ['IWP2', off, 7, 32]]);
    // what these molecules do
    yield* aside(wnt - 0.05, gel - 0.05, (s) => {
      const quietAt = iwp + (ends[5] - iwp) * 0.5, lockAt = chir + (ends[4] - chir) * 0.62, near = [chir - 0.25, chir + 0.55], back = [iwp - 0.35, iwp + 0.45];
      const q = talk(s, { from: 'ipsc', color: '#46ff8f', sends: (t) => t < chir - 0.9 || (t > iwp - (tall ? 0.9 : 1.6) && t < quietAt) }), { A, B, a, b, fly } = q, c = cell(s, 'ipsc', ...B, 2.1); c.show = 0;
      const brake = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25, 3), stain('#ffb03a', { fill: 0.45, rim: 0.9 })), lock = [0, 1].map(() => dot(s, '#ff3d5a', 1.5)), stop = Array.from({ length: 6 }, () => dot(s, '#ff3d5a', 1.2)); s.add(brake);
      const part = wnt + (ends[3] - wnt) * 0.42, wide = tall ? 2.7 : 3.4; let shut = false, off = false;
      big('Wnt', wnt, chir - 0.15, '#46ff8f'); big('Wnt signalling on', lockAt, iwp - 0.15, '#46ff8f'); big('Wnt signalling off', quietAt + 0.1, gel - 0.2, '#ff3d5a');
      name(full('Wnt proteins', 'named after|Wingless|and Int-1'), wnt + 0.2, chir - 0.3, () => (tall ? V(-5.6, 0, 0.6) : V(0, 0, -8))); name(full('GSK-3', 'Glycogen|synthase/kinase 3'), chir + 0.55, iwp - 0.4, () => V(B[0] - (tall ? 3.6 : 4.4), 4.1, B[1] + 0.3)); name(full('CHIR99021', 'laduviglusib'), chir + (tall ? 0.5 : 1.65), iwp - 0.4, () => V(lock[0].position.x + (tall ? 0.6 : 6.2), lock[0].position.y + (tall ? 1.9 : 0.4), lock[0].position.z - 0.8)); name(full('IWP2', 'Inhibitor|of Wnt|Production 2'), iwp + 0.1, gel - 0.2, () => (tall ? V(-6.3, 0, A[1]) : V(A[0], 0, A[1] - 9.4)));
      show = (t, dt) => {
        const two = step(part, part + 0.9, t) * (1 - step(chir - 0.7, chir - 0.25, t)), Z = step(...near, t) * (1 - step(...back, t)), free = step(lockAt, lockAt + 0.3, t), end = step(quietAt, quietAt + 1.1, t);
        c.show = two > 0.01 ? 1 : 0; b.x = B[0] - (tall ? wide : 0) * two; c.x = B[0] + (tall ? wide : 0) * two; b.z = B[1] - (tall ? 0 : wide) * two; c.z = B[1] + (tall ? 0 : wide) * two; b.s = c.s = lerp(2.1, 1.75, two);
        const listening = t < chir - 0.5 ? 0.75 + q.hit * 0.45 : t < iwp - 0.3 ? lerp(0.5, 1.25, free) : lerp(1.15, 0.45, end); b.light = c.light = listening; a.show = 1 - Z;
        // the brake inside the cell, and the molecule that blocks it
        const show1 = step(chir - 0.05, chir + 0.4, t) * (1 - step(iwp - 0.35, iwp, t)); brake.visible = show1 > 0.01; brake.scale.setScalar(show1 * (1 + (1 - free) * Math.sin(t * 9) * 0.05)); brake.position.set(B[0] - 0.9, 4.1, B[1] + 0.3); brake.material.uniforms.uFill.value = lerp(0.45, 0.06, free); brake.material.uniforms.uRim.value = lerp(0.9, 0.25, free);
        lock.forEach((m, i) => { const k = step(chir + 0.35 + i * 0.12, lockAt + i * 0.1, t), fx = B[0] + (tall ? 5.4 : 8), fz = B[1] - (tall ? 6.4 : 4.6) + i * 2; m.visible = show1 > 0.01; m.scale.setScalar(1.5 * show1); m.position.set(lerp(fx, B[0] - 0.9 + (i ? 1.2 : 0.3), k), lerp(3, 4.7, k), lerp(fz, B[1] + (i ? 1.1 : 0), k)); m.rotation.set(0.3, t * (1 - k) + i, 0); });
        if (free > 0.02 && !shut) { shut = true; b.flash = 1.3; fly.burst(B[0], B[1], '#46ff8f', 36, 9); chord(1); }
        // the molecule that stops the sender
        stop.forEach((m, i) => { const at = iwp + 0.1 + i * 0.09, k = step(at, at + 1, t), turn = (i / 6) * 6.283 + 0.4; m.visible = t > at; const r = lerp(tall ? 9 : 11, 3.1, k); m.position.set(A[0] + Math.cos(turn + t * 0.2) * r, 1.7, A[1] + Math.sin(turn + t * 0.2) * r * 0.85); m.rotation.set(0.3, t + i, 0); }); if (t > quietAt && !off) { off = true; g.Sound.tone(330, 0.7, 'triangle', 0.12, 0, 0.6); }
        c.draw(t); q.draw(t, dt);
        Object.assign(look, { x: lerp(0, B[0] * 0.92, Z), y: 1, z: lerp(tall ? 1 : 0, B[1] - (tall ? 1 : 0.6), Z), w: lerp(tall ? 17.5 : 43, tall ? 15 : 27, Z), h: lerp(tall ? 34 : 21, tall ? 20 : 14.5, Z), up: tall ? 0.07 : 0.06, el: 0.72, az: Math.sin(t * 0.4) * 0.05 }); shoot();
      };
    });

    const l3 = ends[6] - gel; yield* cutTo(gel - 0.05, -26, 20); big('Cartilage cell', gel + l3 * 0.9, factors - 0.16, '#58b8ff');
    yield* collect([['TGF-β3', gel + l3 * 0.66, -11, 18], ['TGF-β3', gel + l3 * 0.76, -5, 22], ['TGF-β3', gel + l3 * 0.87, 1, 18]]);
    yield* aside(factors - 0.05, menu - 0.05, (s) => { // a cartilage cell sends the growth factor to a stem cell
      const len = ends[7] - factors, done = factors + len * 0.8, q = talk(s, { from: 'chondro', color: '#58b8ff', sends: (t) => t < done + 0.2 }), { B, b, fly } = q, c = cell(s, 'chondro', ...B, 1.9); c.show = 0; let did = false;
      big('Growth factor', factors, menu - 0.2, '#58b8ff'); name(full('TGF-β3', 'Transforming|growth factor|beta 3'), factors + 0.2, menu - 0.2, () => (tall ? V(-5.4, 0, 0.6) : V(0, 0, -8))); name('Stem cell', factors + 0.3, done - 0.05, () => V(B[0], 0, B[1] + (tall ? 5 : 6.2))); name('Cartilage cell', done + 0.05, menu - 0.2, () => V(B[0], 0, B[1] + (tall ? 5 : 6.2)));
      show = (t, dt) => {
        const was = t >= done; b.light = 0.85 + q.hit * 0.4; b.show = was ? 0 : 1; c.show = was ? Math.min(1, 0.55 + (t - done) * 2.6) : 0; if (was && !did) { did = true; c.flash = 1.6; fly.burst(B[0], B[1], '#58b8ff', 44, 10); chord(2); } c.draw(t); q.draw(t, dt);
        Object.assign(look, { x: 0, y: 1, z: tall ? 1 : 0, w: tall ? 17.5 : 43, h: tall ? 34 : 21, up: tall ? 0.07 : 0.06, el: 0.72, az: Math.sin(t * 0.4) * 0.05 }); shoot();
      };
    });

    // the menu
    yield* cutTo(menu - 0.05, -14, 22);
    const from = tall ? [innerWidth * 0.5, innerHeight * 0.55] : [innerWidth * 0.62, innerHeight * 0.5], centre = (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }; let at = from, to = from, t0 = 0, t9 = 1, tap = 0;
    const move = (e, a, b) => { at = [...to]; to = e ? centre(e) : to; t0 = a; t9 = b; }, pointer = (t) => { const k = step(t0, t9, t); hand.style.transform = `translate(${lerp(at[0], to[0], k).toFixed(1)}px,${lerp(at[1], to[1], k).toFixed(1)}px) scale(${1 - 0.22 * Math.max(0, 1 - Math.abs(t - tap) / 0.12)})`; hand.style.opacity = Math.min(step(menu + 0.1, menu + 0.3, t), 1 - step(tap + 0.25, tap + 0.5, t)); };
    const open = menu + 1.3, pick = menu + 2.95; tap = 1e6; move($('#menu [data-open=cells]'), menu + 0.25, open - 0.08); yield* until(open, pointer);
    const keep = now + 0.02; $('#menu [data-open=cells]').click(); raise(); await Promise.all([...document.querySelectorAll('#cells img')].map((i) => { i.loading = 'eager'; return i.decode().catch(() => {}); })); if (tall) $('[data-cell=cardio]').scrollIntoView({ block: 'center', behavior: 'instant' }); yield* until(open + 0.25, (t) => { tap = keep; pointer(t); hand.style.opacity = 1; tap = 1e6; });
    move($('[data-cell=cardio]'), open + 0.3, pick - 0.12); yield* until(pick - 0.02, pointer); tap = pick;
    yield* until(pick, pointer); $('[data-cell=cardio]').click(); raise(); hushed(false); clear(P.x, P.z, 60); const m = put1('CHIR99021', tall ? 0 : 6, 31);
    yield* until(pick + 0.55, pointer); S.pilot(m.x + 4, m.z); yield* until(H + T.how.dur + 0.1, pointer); m.mine = false;

    // through the wall
    const A0 = -0.73; yield* cutTo(H + T.how.dur + 0.12, Math.cos(A0) * 67, Math.sin(A0) * 67, () => g.commit('cardio'));
    const a = g.wall.between(A0), far = g.wall.inner - 1.2; Object.assign(g.gate.at, { a, x: Math.cos(a) * far, z: Math.sin(a) * far }); g.wall.gap = a; g.gate.glow.position.set(g.gate.at.x, 0.07, g.gate.at.z); g.gate.armed = true;
    yield* until(end, () => { if (!g.state().warp && !g.world()) S.pilot(g.gate.at.x * 1.2, g.gate.at.z * 1.2); });
  } },

  // the neighbours, your own cell, the heart, the brain, the minigames
  cells: { of: () => T.world.dur - cut(), async *run() {
    const o = cut(), [, near, heart, switchOn, brain, spark, play, roles] = T.world.marks.map((m) => m - o), end = T.world.dur - o, own = near + 4.3, body = document.body.classList;
    body.add('bare'); big('Neighbouring cells', 0.05, own - 0.1, '#2ff5d0'); big('Your own cell', own, heart - 0.12, '#ff3d5a');
    nudge = 0.045; await world('cardio', 1, '', 0.5); for (const [key, to] of [['pacemaker', 1.85], ['fibroblast', 2.7], ['pericyte', 3.35], ['macrophage', 4.25]]) { turn(key); skip(key === 'pacemaker' ? 1.2 : tall ? 1 : 0.4); yield* until(near + to); }
    await world('cardio', 2, 'sarcomere', 1.2); yield* until(heart - 0.12);
    nudge = 0; big('Heart', now + 0.1, brain - 0.12, '#ff3d5a'); await world('cardio', 0, '', 2); yield* until(heart + (switchOn - heart) * 0.33); await world('cardio', 3, 'calcium', 1.2); yield* until(heart + (switchOn - heart) * 0.68); turn('pull'); skip(0.6); yield* aside(switchOn - 0.1, brain - 0.12, (s) => threads(s, switchOn, brain - 0.12));
    big('Brain', now + 0.1, play - 0.12, '#ff5ce1'); await world('neuron', 3, 'fire', 1); yield* until(brain + (spark - brain) * 0.52); turn('pass'); skip(1); yield* until(spark - 0.1); turn('jump'); skip(0.6); yield* until(spark + (play - spark) * 0.5); turn('pass'); skip(1.4); nudge = 0.075; yield* until(play - 0.12); nudge = 0;
    // the games play themselves: the heart slows down to the beat of the tissue, the neuron passes a signal on, the macrophage eats a dying cell
    const at = (l, f) => { const todo = [...l]; return (t) => { while (todo.length && t >= todo[0]) { todo.shift(); f(); } }; }, tap = (sel) => { const b = document.querySelector(sel); if (b && !b.disabled) b.click(); };
    body.remove('bare'); body.add('playing'); await world('cardio', 4, '', 3); yield* until(roles - 0.1, at(Array.from({ length: 7 }, (_, i) => play + 0.5 + i * 0.2), () => tap('#panel [data-r="-1"]')));
    await world('neuron', 4, '', 3); yield* until(roles + 2.2, at([roles + 0.45], () => { const { rule, signals } = g.world().peek(), i = signals.findIndex((q) => Object.keys(rule).every((k) => rule[k] === q[k])); tap(`#sigs button:nth-of-type(${i + 1})`); }));
    await world('macrophage', 4, '', 2); const prey = () => g.world().solids.filter((c) => c.look === 'dying').map((c) => [Math.hypot(c.x - g.P.x, c.z - g.P.z), c]).sort((a, b) => a[0] - b[0])[0], hunt = () => { const q = prey(); if (!q) return g.press(false); if (q[0] - q[1].r - g.P.radius * 0.8 < 1.2) { S.pilot(g.P.x, g.P.z); g.press(true); } else S.pilot(q[1].x, q[1].z); };
    for (let i = 0; i < 300 && !(prey()?.[0] < 9.5); i++) { hunt(); skip(DT); } yield* until(end, hunt); g.press(false);
  } },

  cases: { of: () => T.cases.dur, async *run() {
    const [, mi, ms, my] = T.cases.marks, end = T.cases.dur, ibd = T.cases.ends[3] + 0.05, bare = my + (T.cases.ends[3] - my) * 0.46; document.body.classList.add('bare');
    big('When it goes wrong', 0.2, mi - 0.12, '#ffffff'); big('Heart attack', mi, ms - 0.12, '#ff3d5a'); big('Multiple sclerosis', ms, my - 0.1, '#ff5ce1'); big('Myelin', my, bare - 0.1, '#ff5ce1'); big('Without myelin', bare, ibd - 0.05, '#ff3d5a'); big('Inflammatory bowel disease', ibd + 0.05, end + 1, '#ab8cff');
    await world('cardio', 5, '', 1.5); yield* until(mi); turn('mi'); yield* until(ms - 0.1);
    { // immune cells take the myelin off an axon. Then the same axon with a signal in it, with and without myelin
      const old = S.view.scene, s = stage({ edge: '#7a1f6e' }), fly = sparks(s, 240), me = cell(s, 'neuron', tall ? 3.6 : 5.6, 0, tall ? 2.1 : 3.1), wraps = [], TEAM = [['tcell', -2.1, -3.1], ['tcell', -3.5, 3], ['macrophage', -4.9, -2.9], ['tcell', -6.2, 2.8]].map(([id, x, z], i) => { const c = cell(s, id, 0, 0, tall ? 0.95 : 1.35); return { c, k: tall ? 0.68 : 1, x, z, i, hit: ms + 0.75 + i * 0.32 }; });
      me.o.traverse((o) => { if (o.isMesh && o.userData.kind === 'myelin') wraps.push(o); });
      const box = new THREE.Box3(), pulse = Array.from({ length: 5 }, (_, i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62 - i * 0.09, 2), stain('#ffe14f', { fill: 1.1 - i * 0.18, rim: 1 })); m.visible = false; s.add(m); return m; }); let beat = -1, spot = V(), way;
      const signal = (t) => { // how far along the axon it is, and how strong
        if (t < my + 0.15) return [0, 0]; if (t < bare) { const u = (t - my - 0.15) / 0.62; if (Math.floor(u) !== beat) { beat = Math.floor(u); g.Sound.tone(880, 0.1, 'sine', 0.06); } return [u % 1, 1]; }
        const u = clamp((t - bare - 0.25) / 2.1); return [0.52 * (1 - (1 - u) ** 2), 1 - step(0.72, 1, u)];
      };
      show = (t, dt) => {
        const rest = step(my - 0.25, my + 0.15, t), gone = step(bare - 0.1, bare + 0.5, t); TEAM.forEach((q) => { q.c.show = 1 - rest; });
        TEAM.forEach((q) => { const u = step(ms - 0.5 + q.i * 0.12, q.hit, t), out = 1 + (1 - u) * 2.6, bite = t > q.hit ? Math.sin((t - q.hit) * 11) * 0.22 : 0; q.c.x = me.x + (q.x * 1.55) * q.k; q.c.z = (q.z * out - Math.sign(q.z) * (0.7 + bite)) * q.k; q.c.h = t * 0.4 + q.i; q.c.draw(t); if (t > q.hit && t < my - 0.2 && Math.random() < 0.34) fly.burst(q.c.x, q.c.z * 0.35, '#ffb3ec', 3, 4); });
        me.draw(t); wraps.forEach((o, i) => { o.material.uniforms.uFill.value = t < my - 0.25 ? 0.5 * (1 - 0.85 * step(ms + 1 + i * 0.1, ms + 2.6 + i * 0.1, t)) : lerp(0.075, 0.62, rest) * (1 - 0.88 * gone); o.scale.setScalar(1 - 0.999 * gone); }); fly.draw(dt);
        if (t > my && !way) { me.o.updateWorldMatrix(true, true); const dots = []; wraps.forEach((o) => { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i += 3) dots.push(V().fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld)); }); box.setFromPoints(dots); const N = 7, wide = (box.max.x - box.min.x) / N, mid = Array.from({ length: N }, (_, i) => dots.filter((q) => Math.min(N - 1, Math.floor((box.max.x - q.x) / wide)) === i)).filter((l) => l.length).map((l) => { const c = l.reduce((a, q) => a.add(q), V()).multiplyScalar(1 / l.length); return c.setY(box.max.y + 0.35); }), z = mid.length - 1; way = new THREE.CatmullRomCurve3([mid[0].clone().add(V(tall ? 1.7 : 2.5, 0, tall ? 0.1 : 0.15)), ...mid, mid[z].clone().add(mid[z].clone().sub(mid[z - 1]).multiplyScalar(0.8))]); } const [k, much] = signal(t); if (way) pulse.forEach((m, i) => { const u = Math.max(0, k - i * (t < bare ? 0.045 : 0.02)); m.visible = much > 0.02; m.scale.setScalar(much); m.position.copy(way.getPointAt(u)); if (!i) spot = m.position; });
        Object.assign(look, { x: tall ? 0 : 0.6, y: 1, z: tall ? 0.4 : -0.6, w: tall ? 15.5 : 34, h: tall ? 22 : 19, up: tall ? 0.05 : 0.03, el: 0.78, az: Math.sin(t * 0.5) * 0.05 }); shoot();
      };
      name('Signal', my + 0.15, ibd - 0.5, () => (now < bare ? V(me.x - (tall ? 5 : 7.5), 0.6, tall ? -3.7 : -4.3) : V(spot.x, 0.6, spot.z - (tall ? 4 : 5)))); name('T cell', ms + 0.9, my - 0.15, () => V(TEAM[1].c.x, 0.4, TEAM[1].c.z + (tall ? 1.8 : 2.5))); name('Myelin', my + 0.1, bare, () => V(me.x - (tall ? 6.6 : 10), 0.6, tall ? 2.2 : 2.6)); name('Myelin', ms + 0.5, my - 0.1, () => V(me.x - (tall ? 8.4 : 13), 0.6, tall ? -3.7 : -4.3)); name('Macrophage', ms + 1.5, my - 0.15, () => V(TEAM[2].c.x, 0.4, TEAM[2].c.z - (tall ? 3.3 : 4.3)));
      yield* until(ibd); show = null; S.view.scene = old; $('#labels').style.visibility = '';
    }
    await world('entero', 5, 'ibd', 3); yield* until(end);
  } },

  next: { of: () => T.next.dur, async *run() {
    const end = T.next.dur, flip = T.next.marks[0] + (T.next.ends[0] - T.next.marks[0]) * 0.55; document.body.classList.add('bare'); if (tall) floor.style.height = '56%'; // four lines of text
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
const cut = () => T.world.marks[1] - 0.1; // when the picture goes from the gap in the wall to the neighbouring cells
const START = { stem: () => 0, tour: () => T.me.at, cells: () => T.world.at + cut(), cases: () => T.cases.at, next: () => T.next.at, end: () => T.end.at };

// the script: every sentence stands at the bottom until the next one comes
function text(long) {
  for (const p of INTRO) p.lines.forEach((l, i) => { const q = T[p.id], a = q.at + q.marks[i] - base, b = Math.min((q.marks[i + 1] ?? q.dur + 1) - q.marks[i], q.ends[i] - q.marks[i] + 0.4) + a; if (b > 0 && a < long) say('line', l, a - 0.12, b - 0.02); });
}

film.start = async (part, timing, upright) => {
  T = timing; tall = film.tall = upright; document.body.classList.add('filming'); document.documentElement.classList.toggle('tall', upright); document.body.classList.toggle('tall', upright);
  g.Sound.init = () => {}; base = START[part](); text(PARTS[part].of()); g.Sound.tone = (f, d = 0.25, type = 'sine', v = 0.16, when = 0, slide = 0) => film.sounds.push([+(base + now + when).toFixed(3), f, d, type, v, slide]);
  g.lesson.taught = true; g.party.invited = g.party.cheered = true; S.sharp(2); await document.fonts.load('400 44px Audiowide'); await document.fonts.ready;
  await C.sleep(300); render = g.composer.render.bind(g.composer); g.composer.render = () => { if (!quiet) render(); }; C.hold(); steps = PARTS[part].run(); film.length = PARTS[part].of();
};
// the next picture. `drawn` is false when nobody will look at it
film.next = async (drawn) => { quiet = !drawn; const r = await steps.next(); return !r.done; };
