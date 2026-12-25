// The brain: its cells, you, one signal step by step, the game from the first glutamate to the next neuron, then what breaks it.
import * as THREE from 'three';
import { brain, grow } from '../shapes.js?v=3';

export const cortex = (w, K, S, veins) => { // the organ, also used by the capillary world
  const scene = S.stage(w, { floor: false }), g = new THREE.Group(), m = brain(), { stain } = K; scene.add(g); g.position.y = -0.3;
  const look = (c, o) => stain(c, { solid: true, fill: 0.15, rim: 0.75, pow: 1.5, edge: 0.2, ...o }), soft = veins ? 0.55 : 1, skin = look(new THREE.Color('#ff5ce1').multiplyScalar(soft)), add = (geo, mat) => { const q = new THREE.Mesh(geo, mat); g.add(q); return q; };
  add(m.cortex, skin); add(m.small, look(new THREE.Color('#c77dff').multiplyScalar(soft), { rim: 1, edge: 0.4 })); add(m.stem, look(new THREE.Color('#ff9adf').multiplyScalar(soft)));
  const blood = stain('#ff4a5e', { solid: true, fill: 0.75, rim: 0.5 }); if (veins) m.tree.forEach((t) => add(t, blood));
  return { scene, g, skin, blood, shot: { x: 0, y: 0, z: 0, w: 10.5, h: 9.6, el: 0.16, az: -0.12, turn: true } };
};

export default function (w, K, S) {
  const { P, PS, Sound, PENTA, WORDS, R, V, TAU, clamp, lerp, ease, stain, place, esc } = K, { goal, cite, panel, tell, hint, verb, buzz, chime, scored, pick, motes, gauge, ROUNDS } = S;

  // ───────────────────────── the organ, with sparks running over the folds
  let organ; const first = { name: w.parts[0], text: w.organ, build() {
    organ = cortex(w, K, S); first.scene = organ.scene; first.shot = organ.shot; const p = brain().cortex.attributes.position, n = brain().cortex.attributes.normal, spot = Array.from({ length: 70 }, () => ({ i: 0, t: R(0, 1), v: R(0.5, 1.3) })), run = motes(organ.g, 70, '#ffe9fb', (i, t, q) => { const s = spot[i]; q.x = p.getX(s.i) + n.getX(s.i) * 0.06; q.y = p.getY(s.i) + n.getY(s.i) * 0.06; q.z = p.getZ(s.i) + n.getZ(s.i) * 0.06; q.s = Math.sin(s.t * Math.PI) ** 2; }, 0.1);
    first.update = (dt, t) => { spot.forEach((s) => { if ((s.t += dt * s.v) >= 1) { s.t = 0; s.i = Math.floor(Math.random() * p.count); } }); run(t); };
  } };

  // ───────────────────────── the cells of the brain
  const sheath = stain('#fff3dc', { fill: 0.24, rim: 0.9, pow: 1.7 });
  const cells = S.lineup(w, {
    neuron: ['neuron', 1.15, 0, (o, s) => { const f = motes(s, 5, '#ffffff', (i, t, q) => { const u = (t * 0.55) % 1.6; q.x = o.x - 0.5 - u * 5.6 - i * 0.12; q.y = 1.1; q.z = o.z; q.s = u > 0.03 && u < 1 ? 1.5 - i * 0.25 : 0; }, 0.2); let was = 0; return (t) => { const u = (t * 0.55) % 1.6; if (u < was) o.flash = 1; was = u; f(t); }; }],
    astrocyte: ['astrocyte', 1.45, 0, (o, s) => motes(s, 22, '#c9b3ff', (i, t, q) => { const u = (t * 0.3 + i / 22) % 1, a = i * 2.4, r = 4.6 * (1 - u) + 0.4; q.x = o.x + Math.cos(a) * r; q.z = o.z + Math.sin(a) * r; q.y = 1.1; q.s = Math.min(1, u * 5) * Math.min(1, (1 - u) * 5) * 0.8; })],
    oligodendrocyte: [() => grow(K, 'oligodendrocyte', '#58b8ff'), 1.5, 0, (o, s) => { // two axons, wrapped by its arms
      const cap = new THREE.CapsuleGeometry(0.34, 1.35, 4, 12); cap.rotateZ(Math.PI / 2); const line = new THREE.CylinderGeometry(0.11, 0.11, 8.2, 8); line.rotateZ(Math.PI / 2);
      for (const z of [-2.75, 2.75]) { const l = new THREE.Mesh(line, stain('#ff5ce1', { fill: 0.4, rim: 0.7 })); l.position.set(o.x, 0.75, o.z + z); s.add(l); for (const x of [-3.05, -1.05, 0.95, 2.95]) { const m = new THREE.Mesh(cap, sheath); m.position.set(o.x + x, 0.75, o.z + z); s.add(m); } }
      return motes(s, 2, '#ffffff', (i, t, q) => { const u = (t * 0.7 + i * 0.5) % 1, n = u * 5, k = Math.floor(n), f = Math.min(1, (n - k) * 3); q.x = o.x - 4.05 + (k + f) * 1.65; q.y = 0.75; q.z = o.z + (i ? 2.75 : -2.75); q.s = 1.6; }, 0.24); }, 3.2], // it hops from gap to gap
    microglia: [() => grow(K, 'microglia', '#d4ff5c'), 1.7, 0, S.eat],
    endothelial: ['endothelial', 1.1, 0, S.vessel(w, '#2ff5d0', 2.35), 4.6],
  });

  // ───────────────────────── the network: six neurons around you, your axon branches to three of them
  const N = 11, places = [18, 80, 128, 198, 250, 322].map((d, i) => { const a = (d * Math.PI) / 180, r = i % 2 ? 21 : 18; return w.cell('neuron', Math.cos(a) * r, -Math.sin(a) * r, 0, 1.15); });
  places.forEach((o) => { o.g.rotation.y = Math.atan2(o.z, -o.x); w.solids.push(Object.assign(o, { r: 1.6 })); }); // dendrites towards the middle, axon out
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
  let show = 0; const inn = motes(w.scene, 21, '#ffe14f', (i, t, q) => { const a = ((i % 7) / 7) * 4.6 - 2.3, u = (t * 0.5 + i * 0.37) % 1, r = 4.8 * (1 - u) + 0.8; q.x = Math.cos(a) * r * 0.85; q.z = -Math.sin(a) * r * 0.85; q.y = 1.4; q.s = show * Math.sin(u * Math.PI) * 0.8; });
  const outs = motes(w.scene, 4, '#ffffff', (i, t, q) => { const u = (t * 0.5) % 1, k = Math.floor(u * 5), f = Math.min(1, (u * 5 - k) * 2.4); q.x = -1.6 - (k + f) * 1.32 - i * 0.14; q.z = 0; q.y = 1.3; q.s = run * (1.5 - i * 0.3); }, 0.24); let run = 0;
  const you = { name: w.parts[2], steps: true, shot: { x: -2.6, y: 1, z: 0, w: 18, h: 9.5, el: 0.9 }, items: w.you.map(([key, name, text]) => ({ key, name, text })), enter() { clean(); w.reveal(false); w.hold = { x: 0, z: 0, h: 0 }; P.heading = P.z = 0; } };
  Object.assign(you.items[0], { at: () => [2.6, 1.5, -3] }); Object.assign(you.items[1], { at: () => [-0.6, 0.5, 4] }); Object.assign(you.items[2], { at: () => [-5.6, 1.5, -1.2] });

  // ───────────────────────── one signal, step by step: charged, firing, along the myelin, over the synapse, and what it leaves behind
  const step = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); }, END = -8.3, GAP = -10.3;
  let key = '', u = 0, amp = 0, gap = 0, use = 1; const near = { x: -11.5, y: 1, z: 0, w: 15, h: 8.5, el: 0.9 }, wide = { x: 0, y: 1, z: -5, w: 46, h: 26, el: 0.98, drift: 0.02 };
  const next = S.cell(w.scene, K.cloneCell('neuron'), -15.4, 0, 0, 1.15); next.seen = false; next.show = 0;
  const pumps = motes(w.scene, 40, '#ffb03a', (i, t, q) => { // sodium: pumped out at rest, rushing in when you fire
    const a = i * 2.4, d = (i * 0.7549) % 1; if (key === 'fire') { const r = lerp(3.6 + (i % 4) * 0.4, 0.25 + (i % 3) * 0.25, step(0.12 + d * 0.12, 0.4 + d * 0.12, u)); q.x = -1.1 + Math.cos(a) * r * 1.1; q.z = Math.sin(a) * r; q.s = amp * step(0, 0.06, u) * (1 - step(0.85, 1, u)); } else { const v = (t * 0.22 + d) % 1, r = 0.9 + v * 3.2; q.x = -0.2 + Math.cos(a) * r; q.z = Math.sin(a) * r; q.s = key === 'rest' ? amp * Math.sin(v * Math.PI) : 0; } q.y = 1.7; }, 0.15);
  const potash = motes(w.scene, 28, '#c9b3ff', (i, t, q) => { const a = i * 2.4 + 1.1, v = (t * 0.22 + i * 0.7549) % 1, r = 0.9 + (1 - v) * 3.2; q.x = -0.2 + Math.cos(a) * r; q.z = Math.sin(a) * r; q.y = 1.7; q.s = key === 'rest' ? amp * Math.sin(v * Math.PI) : 0; }, 0.15);
  const calcium = motes(w.scene, 18, '#46ff8f', (i, t, q) => { const a = i * 2.4, k = step(0, 0.2, u), r = lerp(2.6, 0.2 + (i % 3) * 0.15, k); q.x = END + 0.5 + Math.cos(a) * r; q.z = Math.sin(a) * r; q.y = 1.7; q.s = key === 'pass' ? gap * step(0, 0.04, u) * (1 - step(0.24, 0.36, u)) : 0; }, 0.13);
  const glu = motes(w.scene, 46, '#ffe14f', (i, t, q) => { const d = (i % 8) * 0.018, k = step(0.24 + d, 0.48 + d, u); q.x = lerp(END, GAP, k) - (i % 3) * 0.12; q.z = Math.sin(i * 2.4) * (0.25 + k * 1.1) * (0.6 + use * 0.4); q.y = 1.5 + Math.cos(i * 1.7) * 0.3; q.s = (i / 46 < use ? 1 : 0) * gap * step(0.2, 0.27, u) * (1 - step(0.55, 0.68, u)); }, 0.15);
  const bulb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 3), stain(w.color, { fill: 0.5, rim: 0.9 })); bulb.position.set(END, 1.2, 0); bulb.visible = false; w.scene.add(bulb);
  const calm = () => { if (mode === 'lost') { mode = ''; places.forEach((o) => (o.dim = 0)); } clean(); w.reveal(false); w.hold = { x: 0, z: 0, h: 0 }; };
  const job = S.job(w, you.shot, {
    rest: { tags: [['Na⁺ out', '#ffb03a', () => [2.7, 1.8, -2.6]], ['K⁺ in', '#c9b3ff', () => [-2.4, 1.8, 3.6]]] }, fire: { tags: [['Na⁺', '#ffb03a', () => [-2.4, 1.8, 3.6]]] }, jump: {},
    pass: { shot: near, tags: [['Ca²⁺', '#46ff8f', () => [END + 1, 1.8, 2.7]], ['Glutamate', '#ffe14f', () => [(END + GAP) / 2 - 0.2, 1.8, -1.7]], ['Next neuron', '#ffffff', () => [-15.4, 1.8, 4.4]]] }, learn: { shot: near }, why: { shot: wide },
  }); job.items.forEach((it) => (it.on = it.key === 'why' ? () => { clean(); w.reveal(true); [0, 2, 3].forEach((i) => link(places[i])); mode = 'lost'; storm = fixed = 0; lines.forEach((L, i) => Object.assign(L, { s: 0, wait: 1 + i * 0.4, fade: 1 })); w.hold = { x: 0, z: 0, h: -Math.PI / 2 }; } : calm));
  job.leave = () => { calm(); key = ''; next.seen = false; next.show = 0; next.g.visible = bulb.visible = false; };
  function signal(dt, t) { // what moves in the picture during these steps
    const was = u; u = (w.read * 0.42) % 1; const syn = key === 'pass' || key === 'learn'; amp = lerp(amp, +(key === 'rest' || key === 'fire'), ease(6, dt)); gap = lerp(gap, +syn, ease(6, dt)); use = key === 'learn' ? 0.55 - 0.45 * Math.cos(w.read * 0.7) : 1;
    next.seen = syn; if (syn && was < 0.46 && u >= 0.46) next.flash = 0.3 + use * 1.5; S.paint(next, dt, t); bulb.visible = gap > 0.02; bulb.scale.setScalar(gap * (0.75 + use * 0.5));
    if (key === 'rest') K.flash(0.12); if (key === 'fire') K.flash(1.3 * step(0.36, 0.44, u) * (1 - step(0.5, 0.8, u)));
    pumps(t); potash(t); calcium(t); glu(t);
  }

  // ───────────────────────── the game. Connect, catch glutamate up to the threshold, then guess the word that carries the signal
  const REST = -70, FIRE = -55, BAD = [0.12, 0.26, 0.36], LEAK = [0.2, 0.21, 0.22], EVERY = [0.4, 0.38, 0.38], TRIES = [6, 5, 4], tries = () => TRIES[Math.min(w.round, 2)], pool = Array.from({ length: 34 }, () => ({ on: false })), dot = (c) => { const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.42, 2), stain(c, { fill: 0.7, rim: 0.8 }), 34); m.frustumCulled = false; for (let i = 0; i < 34; i++) m.setMatrixAt(i, place(0, 0, 0, 0, 0)); w.scene.add(m); return m; }, gluI = dot('#ffe14f'), gabaI = dot('#6f86ff');
  let word = '', clue = '', got, wrong = 0, spelling = false, decks = [], v = REST, g, spawn = 0, spike = 0;
  w.home = [0, 0.5, -Math.PI / 2];
  w.begin = () => { w.words = []; clean(); spelling = false; word = ''; v = REST; pool.forEach((o) => (o.on = false)); w.hold = null; w.reveal(true); tell(w, 'connect'); };
  w.sub = () => (w.phase === 'connect' ? `${links().length} of ${ROUNDS} connected` : `Signal ${Math.min(w.round + 1, ROUNDS)} of ${ROUNDS}`);
  function charge() {
    v = REST; spike = 0; w.hold = null; w.focus = null; tell(w, 'charge'); g = gauge('You are at', 'mV', -50, -75, `<p class="key"><span><i style="--k:#ffe14f"></i>Glutamate excites you</span><span><i style="--k:#6f86ff"></i>GABA calms you</span></p>`); g.zone(FIRE, -50); g.at(v); pool.forEach((o) => (o.on = false)); spawn = 0;
  }
  function deal() {
    const n = w.round; if (!decks[n]?.length) decks[n] = WORDS.filter((q) => q[2] === n).sort(() => Math.random() - 0.5); // from well known to hard
    [word, clue] = decks[n].pop(); got = new Set(); wrong = 0; spelling = true; const L = lines[w.round]; L.n = word.length; L.u = 0; L.spark.visible = true; tell(w, 'word');
    const o = L.to, d = Math.hypot(o.x, o.z); w.hold = { x: 0, z: 0, h: Math.atan2(o.z / d, -o.x / d) }; w.focus = { x: o.x / 2, z: o.z / 2, w: 15 + Math.abs(o.x), h: 10 + Math.abs(o.z) };
    panel.innerHTML = `<p class="clue">${esc(clue)}</p><div class="word" role="img"></div><p class="hint" role="status"></p><div class="abc">${['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].map((r) => `<div>${[...r].map((c) => `<button data-l="${c}">${c}</button>`).join('')}</div>`).join('')}</div>`; panel.hidden = false; spell(); K.measure();
  }
  function spell() { const b = panel.querySelector('.word'); b.innerHTML = [...word].map((c) => `<i class="${got.has(c) ? 'on' : ''}">${got.has(c) ? c : ''}</i>`).join(''); b.setAttribute('aria-label', [...word].map((c) => (got.has(c) ? c : 'blank')).join(' ')); }
  function guess(c) {
    const b = panel.querySelector(`[data-l="${c}"]`); if (!spelling || !b || b.disabled) return; b.disabled = true;
    if (word.includes(c)) {
      got.add(c); b.classList.add('yes'); spell(); const n = [...word].filter((q) => got.has(q)).length; Sound.tone(PENTA[Math.min(6, n)], 0.22, 'sine', 0.14); K.flash(0.3); hint('');
      if (n === word.length) { spelling = false; w.words.push(word); cite(goal, K.CITE.words[word]); hint(w.hints.hit, true); panel.querySelectorAll('.abc button').forEach((q) => (q.disabled = true)); }
    } else {
      buzz(); if (++wrong < tries()) hint(`${w.hints.miss} ${tries() - wrong} ${wrong === tries() - 1 ? 'try' : 'tries'} left.`);
      else { spelling = false; got.clear(); cite(goal, K.CITE.words[word]); hint(`${w.hints.lost} ${word}.`); panel.querySelectorAll('.abc button').forEach((q) => (q.disabled = true)); w.after(2.6, deal); }
    }
  }
  panel.addEventListener('click', (e) => { const b = e.target.closest('[data-l]'); if (b) guess(b.dataset.l); });
  w.key = (k) => { if (w.phase !== 'word' || !/^[a-z]$/.test(k)) return false; guess(k.toUpperCase()); return true; }; // r and wasd are letters here
  function drifting(dt, t) { // transmitter from the endings of your neighbours
    if (w.phase === 'charge' && !spike && (spawn -= dt) < 0) { spawn = EVERY[w.round]; const o = pool.find((q) => !q.on), from = pick(places), a = Math.atan2(-from.z, -from.x) + R(-1.1, 1.1), s = R(4.5, 7.5); if (o) { Object.assign(o, { on: true, bad: Math.random() < BAD[w.round], x: from.x + Math.cos(a) * 3.4, z: from.z + Math.sin(a) * 3.4, vx: Math.cos(a) * s, vz: Math.sin(a) * s, s: 0, life: 7, ph: R(0, TAU) }); from.flash = Math.max(from.flash, 0.5); } }
    let near = 1e9, next = null;
    pool.forEach((o, i) => {
      if (o.on) {
        o.x += (o.vx + Math.cos(t * 2 + o.ph) * 1.4) * dt; o.z += (o.vz + Math.sin(t * 1.7 + o.ph) * 1.4) * dt; o.life -= dt; o.s = Math.min(1, o.s + dt * 4) * Math.min(1, Math.max(0, o.life)); const d = Math.hypot(o.x - P.x, o.z - P.z);
        if (o.life <= 0 || Math.hypot(o.x, o.z) > w.R - 2 || w.phase !== 'charge') o.on = false;
        else if (d < P.radius + 1.6 && !spike) { o.on = false; v += o.bad ? -4 : 2.7; K.burst(o.x, 1.4, o.z, o.bad ? '#6f86ff' : '#ffe14f', 9, 6); K.flash(o.bad ? 0 : 0.35); o.bad ? (hint(w.hints.gaba), buzz()) : (hint(''), Sound.tone(PENTA[clamp(Math.floor((v - REST) / 2.7), 0, 6)], 0.2, 'sine', 0.13)); }
        else if (!o.bad && d > 6 && d < near) { near = d; next = o; }
      }
      const s = o.on ? 1 + Math.sin(t * 5 + i) * 0.08 : 0; gluI.setMatrixAt(i, place(o.x || 0, 1.4, o.z || 0, 0, o.bad ? 0 : s * (o.s || 0))); gabaI.setMatrixAt(i, place(o.x || 0, 1.4, o.z || 0, 0, o.bad ? s * (o.s || 0) : 0));
    }); gluI.instanceMatrix.needsUpdate = gabaI.instanceMatrix.needsUpdate = true;
    if (w.phase !== 'charge') return; const h = w.want; if (spike) w.want = null; else if (!h?.on || h.bad || Math.hypot(h.x - P.x, h.z - P.z) < 5) w.want = next; // the arrow stays with one until you have it
    if (spike) { spike += dt; g.at(spike < 0.12 ? lerp(FIRE, -50, spike / 0.12) : -50); }
    else { v = Math.max(-75, v + (REST - v) * LEAK[w.round] * dt); g.at(v); if (v >= FIRE) { spike = 0.01; hint(w.hints.fire, true); K.flash(1.6); K.kick(12); K.burst(P.x, 2, P.z, '#ffffff', 36, 13); K.ring(P.x, P.z, w.color, 12); [0, 3, 6].forEach((n, i) => Sound.tone(PENTA[n], 0.3, 'square', 0.05, i * 0.05)); w.after(1.1, deal); } }
  }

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
    const a = w.act; key = a === job && !w.done ? a.items[w.item].key : ''; const up = a === you ? w.you[w.item][0] : key === 'why' ? '' : key; show = lerp(show, up === 'dendrites' ? 1 : up === 'soma' ? 0.6 : 0, ease(4, dt)); run = lerp(run, up === 'axon' || up === 'jump' ? 1 : 0, ease(5, dt)); inn(t); outs(t); if (a === job) signal(dt, t); if (up === 'soma') K.flash(0.35 + 0.35 * Math.sin(t * 3)); if (up) return;
    // your axon trails behind you, and its branches reach every neuron you met
    const reach = 6 * PS; tip.set(P.x - Math.cos(P.heading) * reach, 1.1, P.z + Math.sin(P.heading) * reach); const rr = Math.hypot(tip.x, tip.z); if (rr > w.R - 1) tip.multiplyScalar((w.R - 1) / rr).setY(1.1);
    if (a.play && w.phase === 'connect') {
      const free = places.filter((o) => !lines.some((L) => L.to === o)).map((o) => [Math.hypot(o.x - P.x, o.z - P.z), o]).sort((a, b) => a[0] - b[0]); if (!free.some((q) => q[1] === w.want)) w.want = free[0][1]; // the arrow stays with one neuron until you reach it
      if (free[0][0] < 4.6) {
        const o = free[0][1]; link(o); o.lit = 0.1; o.flash = 1; K.burst(o.x, 1.6, o.z, w.color, 20, 8); K.ring(o.x, o.z, w.color, 6); chime(links().length); K.renderMe(); if (links().length === ROUNDS) { w.want = null; w.phase = 'wait'; w.after(0.9, charge); }
      }
    }
    if (a.play) drifting(dt, t); if (mode) sick(dt, t);
    lines.forEach((L, i) => {
      L.m.visible = L.l.visible = !!L.to; if (!L.to) return; if (!mode) L.grow = Math.min(1, L.grow + dt * 2.2);
      const dx = L.to.x - tip.x, dz = L.to.z - tip.z, d = Math.hypot(dx, dz) || 1; L.cx = (tip.x + L.to.x) / 2 - (dz / d) * L.bend; L.cz = (tip.z + L.to.z) / 2 + (dx / d) * L.bend;
      const now = !mode && w.phase === 'word' && i === w.round, target = now && word ? [...word].filter((c) => got.has(c)).length / word.length : i < w.round && !mode ? 1 : 0; L.u = lerp(L.u, target, ease(now ? 4 : 9, dt)); if (Math.abs(L.u - target) < 0.004) L.u = target;
      const p = L.l.geometry.attributes.position; for (let k = 0; k <= 24; k++) { at(L, (k / 24) * L.grow, A); p.setXYZ(k, A.x, A.y, A.z); } p.needsUpdate = true;
      for (let k = 0; k < N; k++) {
        if (k >= L.n) { L.m.setMatrixAt(k, place(0, 0, 0, 0, 0)); continue; }
        at(L, (k + 0.12) / L.n, A); at(L, (k + 0.88) / L.n, B); const s = Math.hypot(B.x - A.x, B.z - A.z), on = mode ? L.s && Math.abs(L.s * L.n - k - 0.5) < 0.9 : L.u >= (k + 1) / L.n - 0.02, wrap = L.wrap[k], len = clamp(L.grow * L.n - k, 0, 1);
        L.m.setMatrixAt(k, place((A.x + B.x) / 2, 1.1, (A.z + B.z) / 2, -Math.atan2(B.z - A.z, B.x - A.x), size.set((s / 1.68) * len * (0.3 + 0.7 * wrap), len * wrap, len * wrap))); L.m.setColorAt(k, on ? col.copy(cold).lerp(hot, now || mode ? 0.75 : 0.4) : cold);
      }
      L.m.instanceMatrix.needsUpdate = L.m.instanceColor.needsUpdate = true;
      if (now) {
        at(L, L.u, L.spark.position); L.spark.scale.setScalar((spelling ? 1 - (wrong / tries()) * 0.72 : wrong >= tries() ? Math.max(0, L.spark.scale.x - dt * 1.5) : 1) * (1 + Math.sin(t * 9) * 0.08));
        if (!spelling && word && L.u === 1) { const o = L.to; word = ''; L.spark.visible = false; o.flash = 2; o.lit = 0.2; K.burst(o.x, 2, o.z, '#ffffff', 34, 12); K.ring(o.x, o.z, w.color, 14); scored(w, charge); }
      }
    });
  };
  w.peek = () => ({ v, word, links: links().length, spike, pool: pool.filter((o) => o.on).map((o) => ({ x: o.x, z: o.z, bad: o.bad })) }); // for automated checks
  w.acts = [first, cells, you, job, { name: w.parts[4], play: true, flow: true, leave() { pool.forEach((o) => (o.on = false)); w.reveal(true, true); } }, cases];
}
