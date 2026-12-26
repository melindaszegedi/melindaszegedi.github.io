// The brain: its cells, you, one signal step by step, the game of the hidden rule, then what breaks it.
import * as THREE from 'three';
import { brain, grow } from '../shapes.js?v=4';
import { brainCast } from './cast.js?v=2';
import { puzzle, name as ruleName, say } from './rules.js?v=1';
import { tag } from './bits.js?v=2';

export const cortex = (w, K, S, veins) => { // the organ, also used by the capillary world
  const scene = S.stage(w, { floor: false }), g = new THREE.Group(), m = brain(), { stain } = K; scene.add(g); g.position.y = -0.3;
  const look = (c, o) => stain(c, { solid: true, fill: 0.15, rim: 0.75, pow: 1.5, edge: 0.2, ...o }), soft = veins ? 0.55 : 1, skin = look(new THREE.Color('#ff5ce1').multiplyScalar(soft)), add = (geo, mat) => { const q = new THREE.Mesh(geo, mat); g.add(q); return q; };
  add(m.cortex, skin); add(m.small, look(new THREE.Color('#c77dff').multiplyScalar(soft), { rim: 1, edge: 0.4 })); add(m.stem, look(new THREE.Color('#ff9adf').multiplyScalar(soft)));
  const blood = stain('#ff4a5e', { solid: true, fill: 0.75, rim: 0.5 }); if (veins) m.tree.forEach((t) => add(t, blood));
  return { scene, g, skin, blood, shot: { x: 0, y: 0, z: 0, w: 10.5, h: 9.6, el: 0.16, az: -0.12, turn: true } };
};

export default function (w, K, S) {
  const { P, PS, Sound, PENTA, R, V, TAU, clamp, lerp, ease, stain, place, esc } = K, { cite, panel, tell, hint, buzz, chime, scored, motes, gauge, ROUNDS } = S;

  // ───────────────────────── the organ, with sparks running over the folds
  let organ; const first = { name: w.parts[0], text: w.organ, build() {
    organ = cortex(w, K, S); first.scene = organ.scene; first.shot = organ.shot; const p = brain().cortex.attributes.position, n = brain().cortex.attributes.normal, spot = Array.from({ length: 70 }, () => ({ i: 0, t: R(0, 1), v: R(0.5, 1.3) })), run = motes(organ.g, 70, '#ffe9fb', (i, t, q) => { const s = spot[i]; q.x = p.getX(s.i) + n.getX(s.i) * 0.06; q.y = p.getY(s.i) + n.getY(s.i) * 0.06; q.z = p.getZ(s.i) + n.getZ(s.i) * 0.06; q.s = Math.sin(s.t * Math.PI) ** 2; }, 0.1);
    first.update = (dt, t) => { spot.forEach((s) => { if ((s.t += dt * s.v) >= 1) { s.t = 0; s.i = Math.floor(Math.random() * p.count); } }); run(t); };
  } };

  // ───────────────────────── the cells of the brain
  const cells = S.lineup(w, brainCast(w, K, S));

  // ───────────────────────── the network: six neurons around you, your axon branches to three of them
  const N = 8, places = [18, 80, 128, 198, 250, 322].map((d, i) => { const a = (d * Math.PI) / 180, r = i % 2 ? 21 : 18; return w.cell('neuron', Math.cos(a) * r, -Math.sin(a) * r, 0, 1.15); });
  places.forEach((o) => { o.home = [o.x, o.z, o.s]; o.g.rotation.y = Math.atan2(o.z, -o.x); w.solids.push(Object.assign(o, { r: 1.6 })); }); // dendrites towards the middle, axon out
  const cap = new THREE.CapsuleGeometry(0.34, 1, 4, 10); cap.rotateZ(Math.PI / 2);
  const myelin = stain('#ffffff', { fill: 0.2, rim: 0.9, pow: 1.7 }), hot = new THREE.Color('#ffffff'), cold = new THREE.Color(w.color).multiplyScalar(0.42), col = new THREE.Color();
  const bead = () => { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 3), stain('#ffffff', { fill: 1.1, rim: 0.8 })); s.visible = false; w.scene.add(s); return s; };
  const lines = Array.from({ length: ROUNDS }, () => {
    const m = new THREE.InstancedMesh(cap, myelin, N); m.frustumCulled = false; for (let i = 0; i < N; i++) { m.setColorAt(i, cold); m.setMatrixAt(i, place(0, 0, 0, 0, 0)); } w.scene.add(m);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(25 * 3), 3)); const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: w.color, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })); l.frustumCulled = false; w.scene.add(l);
    return { m, l, to: null, n: 8, u: 0, bend: 0, grow: 0, full: 1, wrap: Array(N).fill(1), spark: bead(), s: 0, wait: 0, fade: 1 };
  });
  const tip = V(), A = V(), B = V(), at = (L, u, out) => { const k = 1 - u; return out.set(k * k * tip.x + 2 * k * u * L.cx + u * u * L.to.x, 1.1, k * k * tip.z + 2 * k * u * L.cz + u * u * L.to.z); };
  const links = () => lines.filter((L) => L.to), size = new THREE.Vector3(), clean = () => lines.forEach((L) => { L.to = null; L.u = L.grow = L.s = 0; L.n = 8; L.full = L.fade = 1; L.wrap.fill(1); L.m.visible = L.l.visible = L.spark.visible = false; });
  const link = (o) => Object.assign(lines[links().length], { to: o, u: 0, grow: 0, bend: R(-3, 3) });

  // ───────────────────────── you, up close: signals run in through the dendrites, add up, and leave through the axon
  let show = 0, key = ''; const inn = motes(w.scene, 21, '#ffe14f', (i, t, q) => { const a = ((i % 7) / 7) * 4.6 - 2.3, u = (t * 0.5 + i * 0.37) % 1, r = 4.8 * (1 - u) + 0.8; q.x = Math.cos(a) * r * 0.85; q.z = -Math.sin(a) * r * 0.85; q.y = 1.4; q.s = show * Math.sin(u * Math.PI) * 0.8; });
  const calmers = motes(w.scene, 12, '#8fa0ff', (i, t, q) => { const a = (i % 2 ? 1 : -1) * (1.9 + (i % 3) * 0.22), u = (t * 0.4 + i * 0.41) % 1, r = 5 * (1 - u) + 1.5; q.x = Math.cos(a) * r; q.z = -Math.sin(a) * r; q.y = 1.4; q.s = key === 'sum' ? show * Math.sin(u * Math.PI) * 0.9 : 0; }); // GABA, close to the cell body
  const outs = motes(w.scene, 4, '#ffffff', (i, t, q) => { const u = (t * 0.5) % 1, k = Math.floor(u * 5), f = Math.min(1, (u * 5 - k) * 2.4); q.x = -1.6 - (k + f) * 1.32 - i * 0.14; q.z = 0; q.y = 1.3; q.s = run * (1.5 - i * 0.3); }, 0.24); let run = 0;
  const you = { name: w.parts[2], steps: true, shot: { x: -2.6, y: 1, z: 0, w: 18, h: 9.5, el: 0.9 }, items: w.you.map(([key, name, text]) => ({ key, name, text })), enter() { clean(); w.reveal(false); w.hold = { x: 0, z: 0, h: 0 }; P.heading = P.z = 0; } };
  Object.assign(you.items[0], { at: () => [2.6, 1.5, -3] }); Object.assign(you.items[1], { at: () => [-0.6, 0.5, 4] }); Object.assign(you.items[2], { at: () => [-5.6, 1.5, -1.2] });

  // ───────────────────────── one signal, step by step: charged, firing, along the myelin, over the synapse, and what it leaves behind
  const step = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); }, END = -8.3, GAP = -11.6;
  let u = 0, amp = 0, gap = 0, use = 1; const near = { x: -11.5, y: 1, z: 0, w: 15, h: 8.5, el: 0.9 }, wide = { x: 0, y: 1, z: -5, w: 46, h: 26, el: 0.98, drift: 0.02 };
  const next = S.cell(w.scene, K.cloneCell('neuron'), -15.4, 0, 0, 1.15); next.seen = false; next.show = 0;
  const pumps = motes(w.scene, 40, '#ffb03a', (i, t, q) => { // sodium: pumped out at rest, rushing in when you fire
    const a = i * 2.4, d = (i * 0.7549) % 1; if (key === 'fire') { const r = lerp(3.6 + (i % 4) * 0.4, 0.25 + (i % 3) * 0.25, step(0.12 + d * 0.12, 0.4 + d * 0.12, u)); q.x = -1.1 + Math.cos(a) * r * 1.1; q.z = Math.sin(a) * r; q.s = amp * step(0, 0.06, u) * (1 - step(0.85, 1, u)); } else { const v = (t * 0.22 + d) % 1, r = 0.9 + v * 3.2; q.x = -0.2 + Math.cos(a) * r; q.z = Math.sin(a) * r; q.s = key === 'rest' ? amp * Math.sin(v * Math.PI) : 0; } q.y = 1.7; }, 0.15);
  const potash = motes(w.scene, 28, '#c9b3ff', (i, t, q) => { // potassium: pumped in at rest, streaming out to reset you
    const a = i * 2.4 + 1.1, d = (i * 0.7549) % 1; q.y = 1.7; if (key === 'reset') { const r = lerp(0.5 + (i % 3) * 0.25, 4.4 + (i % 4) * 0.4, step(0.2 + d * 0.2, 0.7 + d * 0.2, u)); q.x = -0.8 + Math.cos(a) * r; q.z = Math.sin(a) * r; q.s = amp * step(0.05, 0.2, u) * (1 - step(0.7, 0.95, u)); return; }
    const v = (t * 0.22 + d) % 1, r = 0.9 + (1 - v) * 3.2; q.x = -0.2 + Math.cos(a) * r; q.z = Math.sin(a) * r; q.s = key === 'rest' ? amp * Math.sin(v * Math.PI) : 0; }, 0.15);
  const calcium = motes(w.scene, 18, '#46ff8f', (i, t, q) => { const a = i * 2.4, k = step(0, 0.2, u), r = lerp(2.6, 0.2 + (i % 3) * 0.15, k); q.x = END + 0.5 + Math.cos(a) * r; q.z = Math.sin(a) * r; q.y = 1.7; q.s = key === 'pass' ? gap * step(0, 0.04, u) * (1 - step(0.24, 0.36, u)) : 0; }, 0.13);
  const star = S.cell(w.scene, K.cloneCell('astrocyte'), -10.2, -5.6, 0.4, 0.95); star.seen = false; star.show = 0;
  const ampa = motes(w.scene, 16, '#2ff5d0', (i, t, q) => { const a = (i / 15 - 0.5) * 1.5; q.x = -15.4 + Math.cos(a) * (3.35 + (i % 2) * 0.24); q.z = Math.sin(a) * (3.35 + (i % 2) * 0.24); q.y = 1.7; q.s = key === 'learn' ? gap * step(i / 16 - 0.05, i / 16 + 0.05, use) : 0; }, 0.17);
  const glu = motes(w.scene, 46, '#ffe14f', (i, t, q) => { const d = (i % 8) * 0.018, k = step(0.24 + d, 0.48 + d, u); if (key === 'clear') { const c = step(0.12 + d * 3, 0.6 + d * 3, u); q.x = lerp(-10.6 + Math.cos(i * 1.3) * 0.9, star.x + 0.6, c); q.z = lerp(Math.sin(i * 2.4) * 1.3, star.z + 1.6, c); q.y = 1.6; q.s = gap * step(0, 0.08, u) * (1 - step(0.5 + d * 3, 0.68 + d * 3, u)); return; } q.x = lerp(END, GAP, k) - (i % 3) * 0.12; q.z = Math.sin(i * 2.4) * (0.25 + k * 1.1) * (0.6 + use * 0.4); q.y = 1.5 + Math.cos(i * 1.7) * 0.3; q.s = (i / 46 < use ? 1 : 0) * gap * step(0.2, 0.27, u) * (1 - step(0.55, 0.68, u)); }, 0.15);
  const bulb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 3), stain(w.color, { fill: 0.5, rim: 0.9 })); bulb.position.set(END, 1.2, 0); bulb.visible = false; w.scene.add(bulb);
  const calm = () => { if (mode === 'lost') { mode = ''; places.forEach((o) => (o.dim = 0)); } clean(); w.reveal(false); w.hold = { x: 0, z: 0, h: 0 }; };
  const job = S.job(w, you.shot, {
    rest: { tags: [['Na⁺ out', '#ffb03a', () => [2.7, 1.8, -2.6]], ['K⁺ in', '#c9b3ff', () => [-2.4, 1.8, 3.6]]] }, sum: { tags: [['Glutamate', '#ffe14f', () => [3.6, 1.8, -2.6]], ['GABA', '#8fa0ff', () => [-2, 1.8, 4.4]]] }, fire: { tags: [['Na⁺ in', '#ffb03a', () => [-2.4, 1.8, 3.6]]] }, reset: { tags: [['K⁺ out', '#c9b3ff', () => [-2.4, 1.8, 3.9]]] }, jump: {},
    pass: { shot: near, tags: [['Ca²⁺', '#46ff8f', () => [END + 1, 1.8, 2.7]], ['Glutamate', '#ffe14f', () => [(END + GAP) / 2 - 0.2, 1.8, -1.7]], ['Next neuron', '#ffffff', () => [-15.4, 1.8, 4.4]]] }, clear: { shot: { ...near, z: -1.4, h: 10.5 }, tags: [['Glutamate', '#ffe14f', () => [END + 1.4, 1.8, 1.9]], ['Astrocyte', '#ff8f3d', () => [star.x + 3.4, 2.4, star.z - 0.4]]] }, learn: { shot: near, tags: [['AMPA receptors', '#2ff5d0', () => [-12.4, 1.8, -3.2]]] }, why: { shot: wide },
  }); job.items.forEach((it) => (it.on = it.key === 'why' ? () => { clean(); w.reveal(true); [0, 2, 3].forEach((i) => link(places[i])); mode = 'lost'; storm = fixed = 0; lines.forEach((L, i) => Object.assign(L, { s: 0, wait: 1 + i * 0.4, fade: 1 })); w.hold = { x: 0, z: 0, h: -Math.PI / 2 }; } : calm));
  job.leave = () => { calm(); key = ''; [next, star].forEach((o) => { o.seen = false; o.show = 0; o.g.visible = false; }); bulb.visible = false; };
  function signal(dt, t) { // what moves in the picture during these steps
    const was = u; u = (w.read * 0.42) % 1; const syn = key === 'pass' || key === 'clear' || key === 'learn'; amp = lerp(amp, +(key === 'rest' || key === 'fire' || key === 'reset'), ease(6, dt)); gap = lerp(gap, +syn, ease(6, dt)); use = key === 'learn' ? 0.55 - 0.45 * Math.cos(w.read * 0.7) : 1;
    next.seen = syn; if (syn && key !== 'clear' && was < 0.46 && u >= 0.46) next.flash = 0.3 + use * 1.5; S.paint(next, dt, t); star.seen = key === 'clear'; if (star.seen && was < 0.5 && u >= 0.5) star.flash = 0.8; S.paint(star, dt, t); bulb.visible = gap > 0.02; bulb.scale.setScalar(gap * (0.75 + use * 0.5));
    if (key === 'rest') K.flash(0.12); if (key === 'sum') K.flash(0.55 * step(0, 0.75, u) * (1 - step(0.8, 1, u))); if (key === 'reset') K.flash(1 - step(0.15, 0.6, u)); if (key === 'fire') K.flash(1.3 * step(0.36, 0.44, u) * (1 - step(0.5, 0.8, u)));
    pumps(t); potash(t); calcium(t); glu(t); ampa(t);
  }

  // ───────────────────────── the game. You sit in the network. Each neighbour offers a signal with a symbol, and you pass one on.
  // The next neuron only answers to a hidden rule (rules.js). Its answer is all you have to go on
  const REST = -70, FIRE = -55, IN = 0.55, OUT = 0.6, SYN = 16.2, LAST = 20.2, HEX = { blue: '#4a9dff', yellow: '#ffe14f', white: '#ffffff', red: '#ff5a4a' }, TINT = '#6f86ff';
  const box = Object.assign(document.createElement('div'), { id: 'sigs' }); box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Signals'); K.$('#labels').after(box);
  const chips = [0, 1, 2, 3].map((i) => { const b = document.createElement('button'); b.type = 'button'; b.onclick = () => { choose(i); K.focus(); }; b.style.opacity = b._o = 0; b.hidden = true; box.append(b); return b; });
  const FORM = {
    circle: (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`, square: (x, y, r) => `<rect x="${x - r * 0.9}" y="${y - r * 0.9}" width="${r * 1.8}" height="${r * 1.8}"/>`, triangle: (x, y, r) => `<path d="M${x} ${y - r * 1.08}L${x + r * 1.08} ${y + r * 0.86}H${x - r * 1.08}Z"/>`,
    star: (x, y, r) => `<path d="M${Array.from({ length: 10 }, (_, k) => { const a = (k * Math.PI) / 5 - Math.PI / 2, q = r * (k % 2 ? 0.52 : 1.2); return (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); }).join('L')}Z"/>` };
  const art = (q) => `<svg viewBox="0 0 100 26" style="fill:${HEX[q.color]};stroke:none" aria-hidden="true">${Array.from({ length: q.count }, (_, i) => FORM[q.shape](50 + (i - (q.count - 1) / 2) * 24.5, 13.4, 10)).join('')}</svg>`; // one straight row, always the same size
  const goal2 = { x: SYN - 0.5, z: 0, flash: 0 }; // the signal runs from left to right, and your axon ends here
  let pz = null, st = '', took = 0, clock = 0, volt = REST, thick = 0.5, last = null, from = 0, g = null, srcs = [], spare = [], nxt = null, told = '', glow = 0;
  const gates = [0, 1, 2].map(() => { const o = S.cell(w.scene, grow(K, 'interneuron', TINT), 0, 0, 0, 0.72); o.seen = o.g.visible = false; o.show = 0; return o; }), gabaTag = tag(K, 'GABA', TINT), dopaTag = tag(K, 'Dopamine', '#ff9a3d'), nextTag = tag(K, 'Next neuron', '#ffffff');
  const wires = [0, 1, 2, 3].map(() => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3)); const l = new THREE.Line(q, new THREE.LineBasicMaterial({ color: '#ffe14f', transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false })); l.frustumCulled = false; l.visible = false; w.scene.add(l); return l; });
  const along = (o, v, q) => { const k = lerp(o.tip, o.touch, v); q.x = o.x * k; q.z = o.z * k; q.y = 1.4; };
  const trickle = motes(w.scene, 16, '#ffe14f', (i, t, q) => { const o = srcs[i % 4]; if (!o || !pz) { q.s = 0; return; } const v = (t * 0.45 + i * 0.37) % 1; along(o, v, q); q.s = i % 4 === pz.blocked || st !== 'pick' ? 0 : Math.sin(v * Math.PI) * 0.75; }, 0.17); // every neighbour is trying
  const burst = motes(w.scene, 22, '#ffe14f', (i, t, q) => { const o = srcs[took], v = clamp((clock - (i % 11) * 0.02) / 0.36, 0, 1); if (!o || st !== 'run') { q.s = 0; return; } along(o, v, q); q.x += Math.sin(i * 2.4) * 0.5; q.z += Math.cos(i * 2.4) * 0.5; q.s = v > 0 && v < 1 ? 1.2 : 0; }, 0.2);
  const block = motes(w.scene, 14, TINT, (i, t, q) => { const o = srcs[pz?.blocked], a = gates[Math.min(pz?.blocked ?? 0, 2)]; if (!o) { q.s = 0; return; } const v = (t * 0.7 + i / 14) % 1; q.x = lerp(a.x, o.x * o.tip * 0.94, v) + Math.sin(i * 2.4) * 0.25; q.z = lerp(a.z, o.z * o.tip * 0.94, v) + Math.cos(i * 2.4) * 0.25; q.y = 1.7; q.s = Math.sin(v * Math.PI) * 1.1; }, 0.17);
  const spill = motes(w.scene, 24, '#ffe14f', (i, t, q) => { const v = clamp((clock - IN - OUT - (i % 6) * 0.02) / 0.4, 0, 1), a = lerp(SYN, SYN + 1.7, v); q.x = a; q.z = Math.sin(i * 2.4) * (0.2 + v * 1.1); q.y = 1.5; q.s = st === 'run' && v > 0 && v < 1 && i < 24 * thick ? Math.sin(v * Math.PI) * 1.2 : 0; }, 0.16);
  const dopa = motes(w.scene, 20, '#ff9a3d', (i, t, q) => { const v = clamp(glow * 1.5 - (i % 10) * 0.05, 0, 1), a = i * 2.4, r = lerp(5, 0.7, v); q.x = SYN + 0.6 + Math.cos(a) * r; q.z = Math.sin(a) * r; q.y = 2; q.s = glow > 0 && glow < 1 ? Math.sin(Math.min(1, glow * 1.25) * Math.PI) * 1.2 : 0; }, 0.17);
  const knob = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), stain(w.color, { fill: 0.5, rim: 0.9 })); knob.visible = false; w.scene.add(knob); // your synapse on the next neuron. It grows and shrinks with what you pass on
  const strength = () => clamp(0.5 + (pz ? pz.streak * 0.13 - (pz.miss / pz.spec.miss) * 0.34 : 0), 0.16, 1.05);

  function set() { // everyone takes their place: your neighbours in one straight column, with their signals next to them
    const n = pz.spec.n, small = innerWidth <= 640, far = small ? 10 : 14.5, gap = small ? [9.6, 8.6][n - 3] : [8.8, 7.3][n - 3], size = small ? 0.62 : 0.95; srcs = places.slice(0, n); nxt = places[4]; spare = places.filter((o) => o !== nxt && !srcs.includes(o));
    const at = (o, a, b, s, away) => { o.x = a; o.z = b; o.s = s; o.g.rotation.y = away ? Math.atan2(o.z, -o.x) : Math.atan2(-o.z, o.x); };
    srcs.forEach((o, i) => { const z = (i - (n - 1) / 2) * gap; at(o, -far * (1 - z * (small ? 0.0034 : 0.0068)), z, size); const d = Math.hypot(o.x, o.z); o.tip = 1 - (6.1 * size) / 0.95 / d; o.touch = 3.9 / d; }); // number 1 is on top. The shift makes the column straight on the screen
    at(nxt, LAST, 0, 1.15, true);
    gates.forEach((o, i) => { const p = srcs[i], q = srcs[Math.min(i + 1, n - 1)], a = Math.atan2(p.z + q.z, p.x + q.x), d = small ? 8 : 9.6; o.x = Math.cos(a) * d; o.z = Math.sin(a) * d; });
    srcs.forEach((o, i) => { const p = wires[i].geometry.attributes.position; p.setXYZ(0, o.x * o.tip, 1.2, o.z * o.tip); p.setXYZ(1, o.x * o.touch, 1.2, o.z * o.touch); p.needsUpdate = true; });
    knob.position.set(SYN - 0.3, 1.2, 0); w.hold = { x: 0, z: 0, h: Math.PI }; w.focus = small ? { x: -0.4, z: 0.8, w: 53, h: 30 } : { x: 0.4, z: 0.8, w: 54, h: n === 4 ? 32 : 28 };
  }
  addEventListener('resize', () => { if (pz && w.act === turn) set(); });
  let free = [0, 1e9], look = 0;
  function stack() { // the signals: one straight column, evenly spaced, left of your neighbours. They stay where they are
    const all = srcs.map((o) => K.point(o.x - 2.7 * o.s, 1.4, o.z)), H = chips[0].offsetHeight, W = chips[0].offsetWidth, n = all.length; if (!n || !H) return;
    const x = Math.round(Math.max(8, Math.min(...all.map((q) => q[0])) - W - 6)), most = Math.max(H + (innerWidth <= 640 ? 5 : 8), (all[n - 1][1] - all[0][1]) / (n - 1));
    if (look-- <= 0) { look = 12; free = [K.$('#goal').getBoundingClientRect().bottom + 4, panel.hidden ? innerHeight : panel.getBoundingClientRect().top - 4]; } // between the goal and the panel
    const step = Math.min(most, Math.max(H + 2, (free[1] - free[0] - H) / (n - 1))), half = ((n - 1) * step + H) / 2, mid = clamp((all[0][1] + all[n - 1][1]) / 2, free[0] + half, Math.max(free[0] + half, free[1] - half));
    chips.forEach((b, i) => { if (b.hidden || !srcs[i]) return; const at = `translate(${x}px,${Math.round(mid + (i - (n - 1) / 2) * step - H / 2)}px)`; if (b._at !== at) b.style.transform = b._at = at; const on = srcs[i].show > 0.6 ? 1 : 0; if (b._o !== on) b.style.opacity = b._o = on; });
  }
  const fact = (k) => { if (told === k) return; told = k; const p = panel.querySelector('.stand'); if (!p) return; p.querySelector('span').textContent = w.told[k]; cite(p, K.CITE.worlds.neuron.steps[k]); K.measure(); };
  function board() { // in a row, what is left, and what you tried before
    const s = pz.spec, seen = pz.tries.slice(-6), cut = pz.tries.length - seen.length; panel.querySelectorAll('.links5 i').forEach((e, i) => e.classList.toggle('on', i < pz.streak)); panel.querySelector('.left').textContent = s.miss - pz.miss;
    panel.querySelector('.tries').innerHTML = seen.map((q, i) => `<li class="${q.fit ? 'yes' : 'no'}${i + cut < from ? ' old' : ''}" aria-label="${say(q)}: ${q.fit ? 'it answered' : 'silence'}">${art(q)}<b aria-hidden="true">${q.fit ? '✓' : '✕'}</b></li>`).join('') || '<li class="none">Your earlier signals show up here.</li>';
  }
  function offer() { // new signals
    st = 'pick'; clock = 0; box.classList.remove('wait'); chips.forEach((b, i) => { const q = pz.signals[i], shut = i === pz.blocked; b.hidden = !q; b.className = shut ? 'shut' : ''; b.setAttribute('aria-disabled', shut); if (!q) return; b.innerHTML = `<kbd>${i + 1}</kbd>${art(q)}`; b.setAttribute('aria-label', `Signal ${i + 1}: ${say(q)}${shut ? ', held back by GABA' : ''}`); });
    srcs.forEach((o, i) => { o.flash = i === pz.blocked ? 0 : 0.8; });
  }
  function start(fresh) {
    pz = puzzle(w.round); from = 0; thick = strength(); set(); board(); offer(); hint(fresh ? w.hints.fresh : w.hints.pick);
  }
  function round() {
    const k = ['one', 'two', 'shift'][w.round]; tell(w, k); told = '';
    g = gauge('You are at', 'mV', -50, -75, `<div class="tally"><span class="links5"><span>In a row</span>${'<i></i>'.repeat(4)}</span><span>Mistakes left <b class="left"></b></span></div><ul class="tries" aria-label="Signals you passed on"></ul><div class="stand"><span></span> <span class="cites"></span></div>`); g.zone(FIRE, -50); g.at(REST);
    panel.classList.add('brainy'); w.reveal(true); start(false); fact(w.round ? k : 'note'); K.measure();
  }
  function choose(i) {
    if (w.act !== turn || st !== 'pick' || !pz?.signals[i]) return; if (i === pz.blocked) { hint(w.hints.gaba); buzz(); gates[Math.min(i, 2)].flash = 1.6; return; }
    st = 'run'; took = i; clock = 0; last = null; box.classList.add('wait'); chips.forEach((b, k) => b.classList.toggle('on', k === i)); srcs[i].flash = 1.8; Sound.tone(PENTA[i], 0.2, 'sine', 0.13); hint('');
  }
  function result() {
    last = pz.pass(took); thick = strength(); board();
    if (last.fit) { nxt.flash = 2.4; nxt.lit = 0.2; K.burst(LAST, 2, 0, '#ffffff', 30, 11); K.ring(LAST, 0, w.color, 11); K.kick(5); glow = 0.001; [0, 2, 4].forEach((n, k) => Sound.tone(PENTA[clamp(pz.streak - 1 + n, 0, PENTA.length - 1)], 0.26, 'triangle', 0.12, k * 0.06)); if (!w.round) fact('reward'); } else { nxt.dim = 0.6; buzz(); }
    if (last.over === 'won') { st = 'end'; hint(`${w.hints.won} ${ruleName(pz.rule)}.`, true); scored(w, round, 3); }
    else if (last.over === 'lost') { st = 'end'; hint(`${w.hints.lost} ${ruleName(pz.rule)}.`); w.after(3.4, () => start(true)); }
    else { if (last.shift) { from = pz.tries.length; w.after(0.9, board); } hint(last.shift ? w.hints.shift : last.fit ? w.hints.fit : w.hints.miss, last.fit); w.after(last.shift ? 1.8 : last.fit ? 0.9 : 1.1, () => { pz.deal(); offer(); }); st = 'end'; }
  }
  function playing(dt, t) {
    clock += dt; if (glow) glow = Math.min(1, glow + dt * 0.62); nxt.lit = lerp(nxt.lit, 0, ease(1.6, dt)); nxt.dim = lerp(nxt.dim, 0.25, ease(1.2, dt)); srcs.forEach((o, i) => { o.dim = lerp(o.dim, i === pz.blocked ? 0.7 : st !== 'pick' && i !== took ? 0.5 : 0, ease(5, dt)); wires[i].visible = o.show > 0.6; wires[i].material.opacity = i === pz.blocked ? 0.1 : st === 'run' && i === took ? 0.9 : 0.35; });
    if (st === 'run') { // it reaches you, lifts you over the threshold, and runs down your axon
      const was = clock - dt; volt = clock < IN ? lerp(REST, FIRE, Math.min(1, clock / (IN - 0.1)) ** 1.4) : clock < IN + 0.12 ? -50 : lerp(-50, -73, clamp((clock - IN - 0.12) / 0.4, 0, 1));
      if (was < IN && clock >= IN) { K.flash(1.6); K.kick(6); K.ring(P.x, P.z, w.color, 9); Sound.tone(PENTA[2], 0.22, 'square', 0.04); }
      if (clock >= IN + OUT + 0.3) result();
    } else volt = lerp(volt, REST + Math.sin(t * 3.1) * 0.5 + (st === 'pick' ? Math.sin(t * 7.3) * 0.6 : 0), ease(4, dt));
    g.at(volt); g.in(volt >= FIRE);
    knob.visible = true; knob.scale.setScalar(lerp(knob.scale.x, 0.45 + thick * 0.95, ease(4, dt)));
    spare.forEach((o) => (o.seen = false)); stack();
    K.screen(nextTag.d, LAST, 3, -3.6, nxt.show > 0.6 ? 0.9 : 0, -100, true); dopaTag.at(SYN - 0.6, 2, 6, glow > 0.05 && glow < 0.95 ? 1 : 0); const q = gates[Math.min(Math.max(pz.blocked, 0), 2)]; gabaTag.at(q.x, 2.2, q.z - 0.8, pz.blocked >= 0 && q.show > 0.6 ? 1 : 0);
  }
  function tidy(dt, t) { // the parts that also run while they fade out
    const on = w.act === turn; gates.forEach((o, i) => { o.seen = on && pz?.blocked >= 0; o.lit = o.seen && i === Math.min(pz.blocked, 2) ? 0.12 : 0; o.dim = o.seen && !o.lit ? 0.5 : 0; S.paint(o, dt, t); }); [trickle, burst, block, spill, dopa].forEach((f) => f(t));
  }
  const turn = { name: w.parts[4], play: true, flow: true, leave() {
    pz = null; srcs = []; st = ''; glow = 0; panel.classList.remove('brainy'); knob.visible = false; wires.forEach((l) => (l.visible = false)); chips.forEach((b) => { b.hidden = true; }); [gabaTag, dopaTag, nextTag].forEach((q) => { q.d.style.opacity = q.d._o = 0; }); gates.forEach((o) => { o.seen = false; o.show = 0; o.g.visible = false; }); tidy(0, 0);
    places.forEach((o) => { [o.x, o.z, o.s] = o.home; o.dim = o.lit = 0; o.g.rotation.y = Math.atan2(o.z, -o.x); }); clean(); w.reveal(true, true);
  } };
  w.home = [0, 0.5, -Math.PI / 2];
  w.begin = () => { clean(); w.reveal(false); round(); const L = link(goal2); L.bend = 0; L.n = 4; L.spark.visible = false; };
  w.sub = () => `Round ${Math.min(w.round + 1, ROUNDS)} of ${ROUNDS}`;
  w.key = (k) => { if (!/^[1-4]$/.test(k)) return false; choose(+k - 1); return true; };
  w.tap = (x, y) => { const q = chips.map((b, i) => { const c = b.getBoundingClientRect(); return [b.hidden ? 1e9 : Math.hypot(c.left + c.width / 2 - x, c.top + c.height / 2 - y), i]; }).sort((a, b) => a[0] - b[0])[0]; if (q[0] < 90) choose(q[1]); }; // a tap on the neuron works too

  // ───────────────────────── what goes wrong: the same network, three signals running
  let mode = '', storm = 0, fixed = 0; const clump = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), stain('#ffab4a', { fill: 0.22, rim: 0.9, wob: 0.7 })), a = i * 0.7 + 0.3, r = 8 + (i % 3) * 3; m.position.set(Math.cos(a) * r, 0.8, Math.sin(a) * r); m.scale.setScalar(0); w.scene.add(m); return m; });
  const BARE = [[2, 3, 5, 6], [1, 3, 4, 6], [2, 4, 5]];
  const cases = { name: w.parts[5], steps: true, flow: true, shot: { x: 0, y: 1, z: -5, w: 46, h: 27, el: 0.98, drift: 0.02 }, items: w.cases.map(([key, name, text, verb, after]) => ({ key, name, text, verb, after, on() { mode = key; fixed = storm = 0; lines.forEach((L, i) => Object.assign(L, { s: 0, wait: i * 0.5, fade: 1 })); } })), enter() {
    w.home[1] = 0; w.reveal(true, true); clean(); [0, 2, 3].forEach((i) => link(places[i])); lines.forEach((L) => (L.grow = 1)); w.hold = { x: 0, z: 0, h: -Math.PI / 2 };
  }, leave() { mode = ''; w.home[1] = 0.5; clump.forEach((m) => m.scale.setScalar(0)); clean(); places.forEach((o) => (o.dim = 0)); } };
  cases.items[1].press = () => { fixed = 0.01; chime(2); };
  function sick(dt, t) {
    if (fixed) fixed = Math.min(1, fixed + dt * 0.7); storm += dt; const wave = mode === 'epilepsy' ? Math.max(0, Math.sin(t * 13)) ** 3 : 0; // about two bursts a second
    lines.forEach((L, i) => {
      L.wrap.forEach((_, k) => { const bare = mode === 'ms' && BARE[i].includes(k); L.wrap[k] = lerp(L.wrap[k], bare ? 0.12 + fixed * 0.8 : 1, ease(2.4, dt)); }); L.full = lerp(L.full, mode === 'alzheimer' ? [0.62, 0.5, 0.7][i] : mode === 'lost' && i === 1 && storm > 3.4 ? 0 : 1, ease(1.2, dt)); L.grow = L.full;
      if ((L.wait -= dt) > 0 || L.full < 0.3) { L.spark.visible = false; return; }
      if (!L.s) { K.flash(0.5); L.s = 0.001; L.fade = 1; } const k = Math.min(N - 1, Math.floor(L.s * L.n)), bare = L.wrap[k] < 0.6; L.s += dt * (bare ? 0.13 : mode === 'epilepsy' ? 1.6 : 1.05); if (bare) L.fade -= dt * 0.55;
      const end = L.full * 0.99, gone = L.fade <= 0.1 || L.s >= end; at(L, Math.min(L.s, end), L.spark.position); L.spark.visible = !gone; L.spark.scale.setScalar(Math.max(0, L.fade) * (1 + Math.sin(t * 9) * 0.08));
      if (gone) { if (L.full > 0.95 && L.fade > 0.1) { L.to.flash = Math.max(L.to.flash, 1.2); if (!w.done) Sound.tone(PENTA[i * 2], 0.18, 'sine', 0.05); } L.s = 0; L.wait = mode === 'epilepsy' ? 0.15 : 1.1; }
    });
    places.forEach((o, i) => { o.lit = wave * (K.reduced ? 0.1 : 0.32); o.dim = lerp(o.dim, mode === 'alzheimer' && lines.some((L) => L.to === o) ? 0.7 : mode === 'lost' && lines[1].to === o && storm > 3 ? 0.92 : 0, ease(1.5, dt)); }); if (wave > 0.5) K.flash(0.5);
    clump.forEach((m, i) => m.scale.setScalar(lerp(m.scale.x, mode === 'alzheimer' ? 0.7 + (i % 3) * 0.25 : 0, ease(1.3, dt))));
  }

  w.update = (dt, t) => {
    const a = w.act; key = a === job && !w.done ? a.items[w.item].key : ''; const up = a === you ? w.you[w.item][0] : key === 'why' ? '' : key; show = lerp(show, up === 'dendrites' || up === 'sum' ? 1 : up === 'soma' ? 0.6 : 0, ease(4, dt)); run = lerp(run, up === 'axon' || up === 'jump' ? 1 : 0, ease(5, dt)); inn(t); outs(t); calmers(t); if (a === job) signal(dt, t); if (up === 'soma') K.flash(0.35 + 0.35 * Math.sin(t * 3)); if (up) return;
    // your axon trails behind you, and its branches reach every neuron you met
    const reach = 6 * PS; tip.set(P.x - Math.cos(P.heading) * reach, 1.1, P.z + Math.sin(P.heading) * reach); const rr = Math.hypot(tip.x, tip.z); if (rr > w.R - 1) tip.multiplyScalar((w.R - 1) / rr).setY(1.1);
    if (a.play) playing(dt, t); if (mode) sick(dt, t); tidy(dt, t);
    lines.forEach((L, i) => {
      L.m.visible = L.l.visible = !!L.to; if (!L.to) return; if (!mode) L.grow = Math.min(1, L.grow + dt * 2.2);
      const dx = L.to.x - tip.x, dz = L.to.z - tip.z, d = Math.hypot(dx, dz) || 1; L.cx = (tip.x + L.to.x) / 2 - (dz / d) * L.bend; L.cz = (tip.z + L.to.z) / 2 + (dx / d) * L.bend;
      const now = a.play && st === 'run' && clock > IN; if (a.play) L.u = now ? clamp((clock - IN) / OUT, 0, 1) : 0;
      const p = L.l.geometry.attributes.position; for (let k = 0; k <= 24; k++) { at(L, (k / 24) * L.grow, A); p.setXYZ(k, A.x, A.y, A.z); } p.needsUpdate = true;
      for (let k = 0; k < N; k++) {
        if (k >= L.n) { L.m.setMatrixAt(k, place(0, 0, 0, 0, 0)); continue; }
        at(L, (k + 0.12) / L.n, A); at(L, (k + 0.88) / L.n, B); const s = Math.hypot(B.x - A.x, B.z - A.z), on = mode ? L.s && Math.abs(L.s * L.n - k - 0.5) < 0.9 : now && Math.abs(L.u * L.n - k - 0.5) < 0.9, wrap = L.wrap[k], len = clamp(L.grow * L.n - k, 0, 1);
        L.m.setMatrixAt(k, place((A.x + B.x) / 2, 1.1, (A.z + B.z) / 2, -Math.atan2(B.z - A.z, B.x - A.x), size.set((s / 1.68) * len * (0.3 + 0.7 * wrap), len * wrap, len * wrap))); L.m.setColorAt(k, on ? col.copy(cold).lerp(hot, now || mode ? 0.75 : 0.4) : cold);
      }
      L.m.instanceMatrix.needsUpdate = L.m.instanceColor.needsUpdate = true;
      if (a.play) { L.spark.visible = now && L.u < 1; at(L, L.u, L.spark.position); L.spark.scale.setScalar(1.1); }
    });
  };
  w.peek = () => pz && { st, rule: pz.rule, signals: pz.signals, blocked: pz.blocked, streak: pz.streak, miss: pz.miss, over: pz.over, volt }; // for automated checks
  w.acts = [first, cells, you, job, turn, cases];
}
