// The heart: a beating heart, its cells, you, everything you do, the rate and the beat of the tissue, then what goes wrong: the pump and the rhythm.
import * as THREE from 'three';
import { heart, grow } from '../shapes.js?v=4';
import { step, stream } from './arena.js?v=2';
import { bodyCast, brainCast, tricks, troupe } from './cast.js?v=2';

export default function (w, K, S) {
  const { P, Sound, R, TAU, clamp, lerp, ease, stain, place } = K, { panel, tell, hint, verb, buzz, scored, pick, motes } = S;
  const squeeze = (s, len = 0.34) => (s > 0 && s < len ? Math.sin((s / len) * Math.PI) ** 2 : 0);

  // ───────────────────────── the electric rhythm of a heart: when the atria and the ventricles are switched on, and the ECG
  const calm = (k) => /^(sinus|mi|hf|hcm)$/.test(k), WELL = [1, 0.3], PUMP = { mi: [0.6, 0.3, 0.85, 0.3], hf: [0.38, 0.3, 0.68, 0.3], hcm: [1.3, 0.56, 1.05, 0.36] }; // how hard the muscle pulls and how long it takes to let go, before and after treatment
  const pull = (d, [gain, slack]) => (d < 0 ? 0 : gain * step(0, 0.16, d) * (1 - step(0.18, 0.18 + slack, d)));
  function rhythm() {
    const r = { kind: 'sinus', st: 0, force: [...WELL], t: 0, since: -9, a: 9, v: 9, ps: [], qs: [], nextA: 0.1, nextV: 1e9 };
    r.set = (k) => Object.assign(r, { kind: k, since: r.t, a: 9, v: 9, ps: [], qs: [], nextA: r.t + 0.25, st: k === 'mi' ? 1 : 0, force: (PUMP[k] || WELL).slice(0, 2), nextV: calm(k) || k === 'flat' ? 1e9 : r.t + 0.3 });
    r.step = (dt) => {
      const k = r.kind; r.t += dt; r.a += dt; r.v += dt; let beat = false;
      if (k === 'flat') { if (r.t - r.since > 1.3) r.set('sinus'); return false; }
      if ((calm(k) || k === 'block') && r.t >= r.nextA) { r.a = 0; r.ps.push(r.t); r.nextA += k === 'block' ? 0.78 : 0.86; if (calm(k)) r.nextV = r.t + 0.17; }
      if (k !== 'vf' && r.t >= r.nextV) { r.v = 0; beat = true; r.qs.push(r.t); r.nextV = calm(k) ? 1e9 : r.nextV + (k === 'af' ? pick([0.42, 0.5, 0.62, 0.78, 0.95, 1.1]) : k === 'block' ? 1.65 : 0.37); }
      while (r.ps[0] < r.t - 6) r.ps.shift(); while (r.qs[0] < r.t - 6) r.qs.shift(); return beat;
    };
    const hump = (d, w) => Math.exp(-((d / w) ** 2));
    r.at = (t) => { // the ECG at time t, in the units of a normal R wave
      if (t < r.since || r.kind === 'flat') return 0; const k = r.kind; let y = 0;
      if (k === 'vf') return (Math.sin(t * 27 + 2.2 * Math.sin(t * 1.7)) * (0.34 + 0.2 * Math.sin(t * 1.1)) + Math.sin(t * 41 + 3 * Math.sin(t * 2.3)) * 0.16 + Math.sin(t * 17 + 1) * 0.14) * Math.min(1, (t - r.since) * 3);
      if (k === 'af') y += 0.05 * Math.sin(t * 39 + 2 * Math.sin(t * 3)) + 0.035 * Math.sin(t * 57 + 1);
      for (const p of r.ps) y += 0.17 * hump(t - p - 0.05, 0.035);
      for (const q of r.qs) { const d = t - q; if (d < -0.2 || d > 0.7) continue; y += k === 'vt' ? 0.95 * hump(d - 0.08, 0.065) - 0.55 * hump(d - 0.24, 0.075) : -0.1 * hump(d + 0.01, 0.012) + hump(d - 0.03, 0.016) * (k === 'block' ? 0.85 : 1) - 0.24 * hump(d - 0.068, 0.014) + 0.26 * hump(d - 0.31, 0.055) + 0.36 * r.st * hump(d - 0.19, 0.095); }
      return y;
    };
    r.pump = (t) => r.qs.reduce((y, q) => Math.max(y, pull(t - q, r.force)), 0); // how hard the ventricles pull at time t
    return r;
  }

  // ───────────────────────── the organ. The light that runs over it is the electric signal, the squeeze follows it
  const organ = (() => {
    let scene, group; const now = { uSq: { value: new THREE.Vector2() }, uWild: { value: new THREE.Vector2() }, uT: { value: new THREE.Vector3(9, 9, 0) }, uHurt: { value: new THREE.Vector4(2.35, -0.7, 1.15, 0) }, uThick: { value: 0 } };
    const o = { r: rhythm(), scar: null, better: false, get scene() { return scene; }, build() {
      if (scene) return scene; scene = S.stage(w, { floor: false }); group = new THREE.Group(); scene.add(group); const m = heart(), look = (c, more) => stain(c, { solid: true, fill: 0.1, rim: 1.05, pow: 1.8, edge: 0.35, ...more });
      const red = look('#ff3d5a'); Object.assign(red.uniforms, now);
      red.vertexShader = red.vertexShader.replace('void main(){', 'attribute vec3 aPull, aLat; uniform vec2 uSq, uWild; uniform vec3 uT; uniform float uThick; varying float vOn; varying vec3 vO;\nvoid main(){').replace('vec4 w = vec4(p, 1.)', `float v = aLat.z, wild = mix(uWild.x, uWild.y, v); vO = position; p += normal * uThick * v; p += aPull * mix(uSq.x, uSq.y, v);
        if (wild > 0.) p += normal * (vn(position * 1.7 + vec3(uTime * 7.)) - .5) * .17 * wild;
        float s = mix(uT.x - aLat.x, uT.y - (uT.z > .5 ? aLat.y : aLat.x), v); vOn = max(exp(-s * s / .0016), wild * smoothstep(.55, .78, vn(position * .95 + vec3(uTime * 2.1, uTime * 1.3, -uTime))));
        vec4 w = vec4(p, 1.)`);
      red.fragmentShader = red.fragmentShader.replace('varying float vUp;', 'varying float vUp, vOn; varying vec3 vO; uniform vec4 uHurt;').replace('vec4(c * k, 1.)', 'vec4(mix(c * k + vec3(1., .5, .32) * vOn * .5, vec3(.13, .15, .34) * (.5 + k * .5), uHurt.w * smoothstep(1.9, 1.1, distance(vO, uHurt.xyz))), 1.)');
      const tube = [[m.muscle, red], [m.aorta, look('#ff8a4a')], [m.blue, look('#4a7bff')], ...m.art.map((g) => [g, look('#ffc0c9', { fill: 0.55, rim: 0.4 })])].map(([g, mat]) => { const q = new THREE.Mesh(g, mat); q.frustumCulled = false; group.add(q); return q; }); o.vessels = tube.slice(3);
      o.scar = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), stain('#c9d2ff', { fill: 0.4, rim: 0.7, wob: 0.3 })); o.scar.position.set(2.35, -0.7, 1.15); o.scar.scale.set(0.5, 0.75, 0.4); o.scar.visible = false; group.add(o.scar);
      const near = new THREE.Vector3(9, 9, 9), v = new THREE.Vector3(), want = new THREE.Vector3(2.1, 0.75, 1.5); m.art.forEach((g) => { const a = g.attributes.position; for (let i = 0; i < a.count; i += 3) if (v.fromBufferAttribute(a, i).distanceTo(want) < near.distanceTo(want)) near.copy(v); }); // the clot sits on the artery above that muscle
      o.clot = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 2), stain('#ffe14f', { fill: 0.85, rim: 0.6, wob: 0.2 })); o.clot.position.copy(near); o.clot.visible = false; group.add(o.clot); return scene;
    }, update(dt) {
      const r = o.r, k = r.kind, beat = r.step(dt), slow = k === 'vt' ? 0.55 : 1;
      now.uT.value.set(k === 'af' || k === 'vf' ? 9 : r.a, r.v, k === 'vt' ? 1 : 0); now.uSq.value.set(k === 'af' ? 0 : squeeze(r.a - 0.03, 0.22) * 0.9, squeeze(r.v - 0.04, 0.4 * (k === 'vt' ? 0.8 : 1)) * slow);
      const sick = PUMP[k], to = sick ? sick.slice(o.better ? 2 : 0, o.better ? 4 : 2) : WELL, e = ease(1.4, dt); r.force = r.force.map((v, i) => lerp(v, to[i], e)); if (sick) now.uSq.value.y = pull(r.v - 0.04, r.force);
      r.st = lerp(r.st, k === 'mi' && !o.better ? 1 : 0, e); now.uHurt.value.w = lerp(now.uHurt.value.w, k === 'mi' ? (o.better ? 0.3 : 0.94) : 0, ease(k === 'mi' ? 0.9 : 6, dt)); now.uThick.value = lerp(now.uThick.value, k === 'hcm' ? 0.3 : 0, ease(1.6, dt)); o.big = lerp(o.big || 1, k === 'hf' ? (o.better ? 1.07 : 1.13) : 1, ease(1.6, dt)); group.scale.setScalar(o.big); o.clot.visible = k === 'mi' && !o.better;
      now.uWild.value.set(k === 'af' ? 1 : 0, 0); if (k === 'vf') now.uWild.value.set(0.7, 1); o.scar.visible = k === 'vt';
      const q = now.uSq.value.y; o.vessels.forEach((v) => v.scale.setScalar(1 - q * 0.03)); group.position.y = -q * 0.05;
      if (beat && !w.done) { Sound.tone(k === 'vt' ? 92 : 62, 0.16, 'sine', 0.3, 0, 0.7); if (k !== 'vt') Sound.tone(88, 0.1, 'sine', 0.16, 0.3, 0.75); } return beat;
    } };
    return o;
  })();
  const frame = { x: 0, y: 1, z: 0, w: 11, h: 12.6, el: 0.1, turn: true };

  // ───────────────────────── the cells of the heart
  const { made, hue, both, ring, glow, beat } = tricks(w, K, S), body = bodyCast(w, K, S);
  const cells = S.lineup(w, {
    ...body, neuron: brainCast(w, K, S).neuron, glia: body.schwann,
    atrial: [hue('cardio', '#ff9a5c'), 1.35, 0, both(beat(1.1, 0.4), ring('#d3b8ff', 22, 3.4))], // it sends out a hormone
    purkinje: [hue('cardio', '#ffe98a'), 1.35, 0, (o, s) => { o.sz = 0.62; o.sx = 1.12; return motes(s, 9, '#ffffff', (i, t, q) => { const v = ((t * 0.9 + Math.floor(i / 3) / 3) % 1) - (i % 3) * 0.03; q.x = o.x - 4.6 + v * 9.2; q.y = 1.7; q.z = o.z; q.s = v > 0 ? Math.sin(v * Math.PI) * (1.5 - (i % 3) * 0.35) : 0; }, 0.2); }],
    endocardial: [made('mesothelial', '#ff8fa8'), 1.7, 0.2, glow('#ff4a5e', 16, (i, t, q) => { const v = (t * 0.2 + i * 0.7549) % 1; q.x += -4 + v * 8; q.z += ((i * 0.618) % 1 - 0.5) * 3 - 0.6; q.y = 2.1 + 0.2 * Math.sin(i * 3); q.s = Math.sin(v * Math.PI); }, 0.3)], // blood flows past it
    valve: [made('stellate', '#ffd0a0'), 1.45, 0.2, (o, s) => { const g = new THREE.CapsuleGeometry(0.62, 1.7, 6, 16).rotateX(Math.PI / 2).scale(1, 0.16, 1), flaps = [-1, 1].map((k) => { const m = new THREE.Mesh(g.clone().translate(-k * 0.62, 0, 0), stain('#ffe9dc', { fill: 0.14, rim: 0.95 })); m.position.set(o.x + k * 1.36, 0.9, o.z - 3.7); s.add(m); return m; }); return (t) => { const v = Math.max(0, Math.sin(t * 2.6)); flaps.forEach((m, i) => { m.rotation.z = (i ? -1 : 1) * v * 1.15; }); }; }, 4.4], // two flaps that open and close
    cardio: ['cardio', 1.5, 0, (o) => (t) => { o.sq = squeeze((t * 1.1) % 1) * 0.14; }],
    pacemaker: [() => grow(K, 'pacemaker', '#ffe14f'), 1.75, 0.2, (o, s) => { let last = 0; const sig = motes(s, 26, '#ffe14f', (i, t, q) => { const u = (t * 1.1) % 1, a = (i / 26) * TAU, r = 2 + u * 4; q.x = o.x + Math.cos(a) * r * 1.25; q.z = o.z + Math.sin(a) * r; q.y = 1; q.s = (1 - u) * 0.9; }); return (t) => { const n = Math.floor(t * 1.1); if (n !== last) { last = n; o.flash = 1; } sig(t); }; }],
    fibroblast: [() => grow(K, 'fibroblast', '#ff8f3d'), 1.55, 0.1, (o, s) => { // it lays down fibres that wave slowly
      const N = 14, P = 22, g = new THREE.BufferGeometry(), a = new Float32Array(N * (P - 1) * 6); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#ffd9ad', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })); l.frustumCulled = false; s.add(l);
      return (t) => { let k = 0; for (let i = 0; i < N; i++) { const z = (i / (N - 1) - 0.5) * 5.6, at = (j) => { const x = (j / (P - 1) - 0.5) * 8; return [o.x + x, 0.35 + (i % 3) * 0.35, o.z + z + Math.sin(x * 0.9 + i + t * 0.5) * 0.28]; }; for (let j = 0; j < P - 1; j++) { a.set(at(j), k); a.set(at(j + 1), k + 3); k += 6; } } g.attributes.position.needsUpdate = true; }; }],
    endothelial: ['endothelial', 1.1, 0, S.vessel(w, '#2ff5d0', 2.35), 4.6],
    pericyte: [() => grow(K, 'pericyte', '#ffb52e'), 1.35, 0, S.vessel(w, '#2ff5d0', 1.35, true), 4.6],
    macrophage: ['macrophage', 1.5, 0, S.eat],
  });

  // ───────────────────────── the tissue: cells in rows, end to end
  const DZ = 3.5, DX = 8.3; for (let r = -1; r < 5; r++) for (let q = -2; q <= 2; q++) { const odd = Math.abs(r) % 2, x = DX * (q + odd / 2), z = -DZ * r; if ((!r && !q) || Math.abs(x) > 19) continue; const o = w.cell('cardio', x, z, odd ? Math.PI : 0, 1.55); o.d = Math.hypot(x, z * 1.6); }
  w.home = [0, 0, 0];
  // parts of you, for the close-up: mitochondria between the stripes, gap junctions at both ends
  const inside = new THREE.Group(); w.scene.add(inside); const mitoLook = stain('#ffb03a', { fill: 0.55, rim: 0.8 }), gapLook = stain('#6ff0ff', { fill: 0.7, rim: 0.7 });
  { const g = new THREE.CapsuleGeometry(0.17, 0.42, 4, 10); g.rotateZ(Math.PI / 2); for (let i = 0; i < 26; i++) { const x = (i % 13) * 0.5 - 3, side = i < 13 ? 1 : -1, m = new THREE.Mesh(g, mitoLook); m.position.set(x, 1.7 + Math.sin(i * 2.1) * 0.25, side * (0.32 + 0.24 * Math.sin(i * 1.7) ** 2)); inside.add(m); } }
  const plaque = (x, z, h = 0) => { const g = new THREE.Group(); for (let i = 0; i < 9; i++) { const d = new THREE.Mesh(new THREE.IcosahedronGeometry(0.13, 1), gapLook); d.position.set(0, 0.6 + Math.floor(i / 3) * 0.42, ((i % 3) - 1) * 0.42); g.add(d); } g.position.set(x, 0, z); g.rotation.y = h; w.scene.add(g); return g; };
  const ends = [plaque(4.15, 0.75), plaque(4.15, -0.75), plaque(-4.15, 0.75), plaque(-4.15, -0.75)];
  let mito = 0, gaps = 0;
  const you = { name: w.parts[2], flow: false, shot: { x: 0, y: 1.4, z: -2.1, w: 14, h: 12.4, el: 0.85 }, items: w.you.map(([key, name, text]) => ({ key, name, text })), enter() { w.reveal(false); } };
  Object.assign(you.items[0], { at: () => (w.item ? [-1.6, 2.4, -1.5] : [0, 2.2, -6.2]) }); Object.assign(you.items[1], { at: () => [0, 0.4, 3.1] }); Object.assign(you.items[2], { at: () => [7, 1, 0.9] });

  // ───────────────────────── one heartbeat, step by step. Above you, three sarcomeres enlarged: actin slides in between myosin
  const sarc = (() => {
    const g = new THREE.Group(), rod = (r, l) => { const c = new THREE.CylinderGeometry(r, r, l, 8); c.rotateZ(Math.PI / 2); return c; }, inst = (geo, color, n, more) => { const m = new THREE.InstancedMesh(geo, stain(color, { fill: 0.55, rim: 0.6, ...more }), n); m.frustumCulled = false; g.add(m); return m; };
    const disc = inst(new THREE.CapsuleGeometry(0.09, 2, 4, 10).rotateX(Math.PI / 2), '#ffffff', 4), actin = inst(rod(0.055, 0.98), '#7fc8ff', 24), myosin = inst(rod(0.1, 1.3), w.color, 9, { fill: 0.8 }), heads = inst(new THREE.IcosahedronGeometry(0.1, 1), '#ff9aa8', 54);
    g.position.set(0, 2.2, -4.5); g.visible = false; w.scene.add(g); let on = 0;
    return { g, draw(dt, want, c, t) { // c: 0 relaxed, 1 fully shortened
      on = lerp(on, want, ease(6, dt)); g.visible = on > 0.02; if (!g.visible) return; g.scale.setScalar(on * 1.25); const L = lerp(2.5, 1.9, c); let a = 0, m = 0, h = 0;
      for (let i = 0; i < 4; i++) disc.setMatrixAt(i, place((i - 1.5) * L, 0, 0));
      for (let i = 0; i < 3; i++) { const x = (i - 1) * L; for (let r = 0; r < 4; r++) for (const s of [-1, 1]) actin.setMatrixAt(a++, place(x + s * (L / 2 - 0.49), 0, (r - 1.5) * 0.52)); for (let r = 0; r < 3; r++) { const z = (r - 1) * 0.52; myosin.setMatrixAt(m++, place(x, 0, z)); for (let k = 0; k < 6; k++) { const s = k < 3 ? -1 : 1, pull = c > 0.02 && c < 0.98 ? Math.sin(t * 16 + k) * 0.07 : 0; heads.setMatrixAt(h++, place(x + s * (0.22 + (k % 3) * 0.19) - s * pull, 0.02, z + (k % 2 ? 0.15 : -0.15))); } } }
      for (const q of [disc, actin, myosin, heads]) q.instanceMatrix.needsUpdate = true;
    } };
  })();
  let u = 0, na = 0, ca = 0, key = '', clock2 = 0, tug = 0, phase = 0, live = 1; const wide = { x: 0, y: 1, z: -5, w: 40, h: 23, el: 0.92 }, up = [0, 2.3, -3.9];
  const spark = motes(w.scene, 7, '#ffffff', (i, t, q) => { const k = u * 4.2 - i * 0.05; q.x = lerp(-7.6, 3.4, clamp(k, 0, 1)); q.y = 1.7; q.z = Math.sin(i * 2) * 0.1; q.s = na * (k > 0 && k < 1 ? 1.7 - i * 0.2 : 0); }, 0.2);
  const sodium = motes(w.scene, 48, '#ffb03a', (i, t, q) => { const a = i * 2.4, f = 1 + (i % 5) * 0.1, d = (i % 7) * 0.02, r = lerp(1, 0.3 + (i % 4) * 0.13, step(0.24 + d, 0.5 + d, u)); q.x = Math.cos(a) * 6.3 * f * r; q.z = Math.sin(a) * 3.5 * f * r + Math.sin(t + i) * 0.08; q.y = 1.8; q.s = na * step(0, 0.08, u) * (1 - step(0.86, 1, u)); }, 0.14);
  const calcium = motes(w.scene, 90, '#46ff8f', (i, t, q) => { // a few come in from outside, most from the stores, and back
    const a = i * 2.4, few = i % 9 === 0, x = ((i % 15) / 14 - 0.5) * 6.4, z = ((i * 0.7549) % 1 - 0.5) * 2, home = ((i % 5) - 2) * 1.5; let r = 1, s = 1;
    if (key === 'calcium') { if (few) { r = 1 - step(0.05, 0.32, u); s = step(0, 0.05, u) * (1 - step(0.86, 1, u)); q.x = lerp(x, Math.cos(a) * 6, r); q.z = lerp(z, Math.sin(a) * 3.6, r); } else { r = 1 - step(0.34, 0.56, u); s = (0.35 + 0.65 * (1 - r)) * (1 - step(0.86, 1, u)) * step(0, 0.06, u); q.x = lerp(x, home, r); q.z = lerp(z, (i % 2 ? 0.62 : -0.62), r); } }
    else if (key === 'rest') { r = step(0.08, 0.6, u); s = step(0, 0.06, u) * (1 - (few ? step(0.5, 0.7, u) : 0.65 * r)); q.x = few ? lerp(x, Math.cos(a) * 6.4, r) : lerp(x, home, r); q.z = few ? lerp(z, Math.sin(a) * 3.8, r) : lerp(z, (i % 2 ? 0.62 : -0.62), r); }
    else { q.x = x; q.z = z; s = key === 'rush' ? 0.15 + 0.85 * tug : 1; }
    q.x += Math.sin(t * 2 + i) * 0.08; q.z += 0.45; q.y = 1.9; q.s = ca * s; }, 0.12);
  // the scar of a heart attack: it takes the place of cells that died, and does not beat
  const scar = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 4), stain('#c9d2ff', { fill: 0.16, rim: 0.55, wob: 0.35 })), HURT = [9.5, -7.5]; scar.position.set(HURT[0], 0.5, HURT[1]); scar.scale.setScalar(0); w.scene.add(scar); let lost = 0;
  // helpers for one step each: molecules on their way, neighbours, a vessel, a nerve
  const F = Object.fromEntries(Object.entries({
    fat: ['#ffe9a0', 26, { from: [0, 1.7, 7], to: [0, 1.8, 0.8], spread: 3.4, end: 1.6, size: 0.24 }], atp: ['#ffffff', 40, { from: [0, 2, 0], r0: 0.4, r1: 3.6, speed: 0.6, size: 0.12 }], nor: ['#5dffa0', 40, { from: [0, 1.7, -5.6], to: [0, 1.7, -0.9], spread: 3.6, end: 2.4, size: 0.16 }],
    horm: ['#d3b8ff', 60, { from: [0, 1.7, 0], r0: 1.8, r1: 10, speed: 0.2, size: 0.18 }], hormA: ['#d3b8ff', 26, { from: [-8.6, 1.7, 0], r0: 1.4, r1: 6, speed: 0.24, size: 0.18 }], hormB: ['#d3b8ff', 26, { from: [8.6, 1.7, 0], r0: 1.4, r1: 6, speed: 0.24, size: 0.18 }],
    old: ['#8f98c8', 22, { from: [0, 2.3, -4.5], r0: 0.4, r1: 5.4, speed: 0.22, size: 0.17 }], fresh: ['#ff9aa8', 26, { from: [0, 2.3, -4.5], r0: 5.4, r1: 0.5, speed: 0.22, size: 0.15 }], worn: ['#ffb03a', 9, { from: [1.4, 1.8, 0.5], to: [7.4, 1.6, 2.5], speed: 0.24, wide: 0.6, size: 0.3 }],
    vegf: ['#5dffd0', 34, { from: [0, 1.7, 0.6], to: [0, 1.7, 5.4], spread: 0.8, end: 3.4, size: 0.17 }], alarm: ['#ff5c7a', 44, { from: [-9, 1.7, 0], r0: 1, r1: 7, speed: 0.26, size: 0.16 }],
  }).map(([k, [c, n, more]]) => [k, stream(K, S, w.scene, n, c, { speed: 0.36, ...more })]));
  const X = troupe(w, K, S, { mate: ['cardio', 1.55], atrial: [hue('cardio', '#ff9a5c'), 1.3], fit: ['cardio', 1.3], thick: [hue('cardio', '#ff5cc8'), 1.3], eater: ['macrophage', 1.5], neutro: ['neutrophil', 1.35], mono: [made('monocyte', '#ffc95c'), 1.35] }), amt = {}, still = () => { for (const k in F) F[k].on = 0; w.away = false; X.send(true); };
  const pipe = new THREE.Group(), flowing = S.vessel(w, '#ff5470', 2.35)({ x: 0, z: 0, y: 0, dim: 1 }, pipe); w.scene.add(pipe); let pipeOn = 0, pipeZ = 7.4;
  const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 20, 10).rotateZ(Math.PI / 2), stain('#ff5ce1', { fill: 0.4, rim: 0.8 })); wire.position.set(0, 1.4, -6); w.scene.add(wire);
  const shots = motes(w.scene, 4, '#ffffff', (i, t, q) => { const v = (t * 0.55 + i / 4) % 1; q.x = -9 + v * 18; q.y = 1.5; q.z = -6; q.s = (amt.rush || 0) * Math.sin(v * Math.PI) * 1.4; }, 0.28);
  const rivets = [4.15, -4.15].map((x) => { const g = new THREE.Group(), geo = new THREE.CapsuleGeometry(0.11, 0.75, 4, 10).rotateZ(Math.PI / 2), look = stain('#ffe14f', { fill: 0.75, rim: 0.7 }); for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(geo, look); m.position.set(0, 0.9 + Math.floor(i / 3) * 0.75, ((i % 3) - 1) * 0.62); g.add(m); } g.position.x = x; g.visible = false; w.scene.add(g); return g; });
  // your charge over time: up at once, a long plateau, then back
  const charge = (v) => (v < 0.1 ? 0 : v < 0.125 ? (v - 0.1) / 0.025 : v < 0.17 ? 1 - 2.6 * (v - 0.125) : lerp(0.88, 0.72, step(0.17, 0.5, v)) * (1 - step(0.48, 0.66, v)));
  const lap = (n) => (clock2 % n) / n, trail = [motes(w.scene, 110, '#7fc8ff', (i, t, q) => { const v = i / 109, on = v <= lap(6); q.x = -5.6 + 11.2 * v; q.y = 2.2; q.z = -3.1 - 3.2 * charge(v); q.s = (amt.hold || 0) * (on ? 1.15 : 0.42); }, 0.1), motes(w.scene, 1, '#ffffff', (i, t, q) => { const v = lap(6); q.x = -5.6 + 11.2 * v; q.y = 2.3; q.z = -3.1 - 3.2 * charge(v); q.s = amt.hold || 0; }, 0.3)];
  const poke = motes(w.scene, 12, '#ffffff', (i, t, q) => { const two = i > 5, v = lap(6), k = (v - (two ? 0.3 : 0.02)) / 0.09 - (i % 6) * 0.05; q.x = two ? lerp(-9.4, -4.7, clamp(k, 0, 1)) : lerp(-9.4, 3.4, clamp(k, 0, 1)); q.y = 1.8; q.z = 0; q.s = (amt.hold || 0) * (k > 0 && k < 1 ? 1.6 - (i % 6) * 0.22 : 0); }, 0.2);
  const close = { x: 0, y: 1.4, z: -2.1, w: 14, h: 12.4, el: 0.85 }, row = { x: 0, y: 1, z: 0, w: 28, h: 15, el: 0.85 };
  const job = S.job(w, close, {
    in: { tags: [['Na⁺', '#ffb03a', () => [2.8, 1.8, 4.6]], ['From the next cell', '#ffffff', () => [-5.4, 1.8, 3.4]]] }, hold: { tags: [['Plateau', '#7fc8ff', () => (lap(6) > 0.2 ? [-1.6, 2.2, -7.2] : null)], ['Second signal: refused', '#ffffff', () => (lap(6) > 0.36 && lap(6) < 0.66 ? [-4.6, 1.8, 2.6] : null)]] }, calcium: { tags: [['Ca²⁺', '#46ff8f', () => [-2.6, 1.8, 3.6]]] },
    pull: { tags: [['Actin', '#7fc8ff', () => [2.9, up[1], up[2] - 2]], ['Myosin', '#ff6b81', () => [-1.4, up[1], up[2] - 2]]] }, rest: { tags: [['Ca²⁺', '#46ff8f', () => [2.6, 1.8, 3.6]]] },
    link: { shot: row, tags: [['Desmosomes', '#ffe14f', () => [4.15, 2.4, -2.8]], ['The next cell', '#ffffff', () => [-8.4, 2, -2.8]]] },
    fuel: { shot: { ...close, z: 2, w: 17, h: 14 }, tags: [['Fatty acids', '#ffe9a0', () => [4.4, 1.8, 4.6]], ['ATP', '#ffffff', () => [-3.8, 1.8, -2.6]], ['Vessel', '#ff5470', () => [-6.4, 1.4, 4.4]]] },
    fill: { tags: [['A little blood', '#ffffff', () => (u < 0.42 ? [0, up[1], up[2] - 2] : null)], ['More blood: stretched', '#ffe14f', () => (u > 0.45 && u < 0.7 ? [0, up[1], up[2] - 2] : null)], ['A stronger pull', '#ff6b81', () => (u >= 0.72 ? [0, up[1], up[2] - 2] : null)]] },
    rush: { shot: { ...close, w: 17, z: -1.6 }, tags: [['Nerve', '#ff5ce1', () => [5.4, 1.6, -7.2]], ['Noradrenaline', '#5dffa0', () => [-5.8, 1.7, -3.6]], ['Ca²⁺', '#46ff8f', () => [2.6, 1.8, 3.6]]] },
    hormone: { shot: { ...row, z: 2.4, h: 18 }, tags: [['Cell of the atria', '#ff9a5c', () => [-8.6, 2, -2.8]], ['ANP and BNP', '#d3b8ff', () => [4.6, 1.8, -5]], ['Vessel', '#ff5470', () => [-9.6, 1.4, 4.4]]] },
    grow: { shot: { ...row, w: 32, h: 16 }, tags: [['With training', '#5dffa0', () => [-10.2, 2, 4]], ['You now', '#ffffff', () => [0, 2, 4]], ['With high blood pressure', '#ff5cc8', () => [10.2, 2, 4.4]]] },
    renew: { shot: { ...close, x: 1.6, w: 20, h: 13.4 }, tags: [['Old proteins', '#8f98c8', () => [-5.6, 2.2, -6]], ['New proteins', '#ff9aa8', () => [5.4, 2.2, -6]], ['Macrophage', '#ff7447', () => [9.4, 2, 5.8]], ['Worn-out mitochondria', '#ffb03a', () => [2.8, 1.8, 4.4]]] },
    call: { shot: { ...row, x: -2.4, z: 1.4, w: 31, h: 18 }, tags: [['VEGF', '#5dffd0', () => [4.2, 1.8, 3]], ['New vessel', '#ff5470', () => (clock2 > 2.4 ? [8.4, 1.4, pipeZ - 3] : null)], ['Dying cell', '#ff5c7a', () => [-6.6, 2, -3.2]], ['Neutrophil', '#4da3ff', () => (X.all.neutro0?.seen ? [X.all.neutro0.x, 2.4, X.all.neutro0.z - 2.2] : null)]] },
    why: { shot: wide, tags: [['Scar', '#c9d2ff', () => [HURT[0], 2, HURT[1] - 1]]] },
  });
  const BEGIN = {
    why() { w.reveal(true); }, link() { X.bring('mate', -8.4, 0); X.bring('mate', 8.4, 0, Math.PI, 1); }, hormone() { X.bring('atrial', -8.6, 0); X.bring('atrial', 8.6, 0, Math.PI, 1); }, grow() { w.away = true; X.bring('fit', -10.2, 0); X.bring('fit', 0, 0, 0, 1); X.bring('thick', 10.2, 0); },
    renew() { X.bring('eater', 9.4, 3); }, call() { X.bring('mate', -9, 0); X.bring('neutro', -17, -6); X.bring('mono', -17, 6.4); }, rush() { phase = 0; },
  };
  job.items.forEach((it) => (it.on = () => { still(); lost = 0; clock2 = 0; key = it.key; if (key !== 'why') w.reveal(false); BEGIN[key]?.(); })); job.enter = () => { w.reveal(false); lost = 0; }; job.leave = () => { lost = 0; key = ''; still(); };

  // ───────────────────────── the game: find the rate, then beat in time until the gap junctions are open. In round 2 extra beats come early, in round 3 the heart speeds up
  const FOCUS = [12, -11], NEED = [5, 7, 9], need = () => NEED[Math.min(w.round, 2)], lo = 0.5, hi = 3, near = K.light('#ffffff', 0), here = K.light(w.color, 0);
  // the outline of your own cell, and the white one that closes in on it. They lie at the height of the cell, so on a small screen too they are around you and not around a neighbour
  const HALF = [5.5, 2.75], band = (look, y, wide) => { const out = new THREE.Shape(), hole = new THREE.Path(); for (const [q, d] of [[out, 0], [hole, wide]]) { const a = HALF[0] - d, b = HALF[1] - d, k = b * 0.8; q.moveTo(-a + k, -b); q.lineTo(a - k, -b); q.quadraticCurveTo(a, -b, a, 0); q.quadraticCurveTo(a, b, a - k, b); q.lineTo(-a + k, b); q.quadraticCurveTo(-a, b, -a, 0); q.quadraticCurveTo(-a, -b, -a + k, -b); } out.holes.push(hole); const m = new THREE.Mesh(new THREE.ShapeGeometry(out, 24), look); look.depthTest = false; m.rotation.x = -Math.PI / 2; m.position.y = y; m.renderOrder = 5; m.visible = false; w.scene.add(m); return m; };
  const mark = band(here, 1.5, 0.2), closing = band(near, 1.52, 0.26), tall = () => innerWidth / innerHeight < 0.8, tight = () => (tall() ? { x: 0, z: -0.6, w: 23, h: 13 } : { x: 0, z: -1.6, w: 34, h: 17 }), far = () => ({ x: 0, z: -4, w: tall() ? 34 : 40, h: 21 });
  const blip = (s) => (s < 0 || s > 0.6 ? 0 : s < 0.05 ? -0.18 * Math.sin((s / 0.05) * Math.PI) : s < 0.12 ? Math.sin(((s - 0.05) / 0.07) * Math.PI) : s < 0.16 ? -0.25 * Math.sin(((s - 0.12) / 0.04) * Math.PI) : s > 0.3 && s < 0.46 ? 0.22 * Math.sin(((s - 0.3) / 0.16) * Math.PI) : 0), part = (q) => ((q % 1) + 1) % 1;
  let odd = 9, extraAt = 1e9, skip = -9, goalHz = 0, seen = 0, target = 1.2, rate = 1.8, them = 0, you_ = 0.4, fit = 0, off = 0, open = 0, last = -1, bad = 0, tapped = -9, idle = 0, clock = 0, log = [], cv, cx, slider, stage = '';
  w.sub = () => `${w.rounds[Math.min(w.round, 2)].name}, round ${Math.min(w.round + 1, 3)} of 3`;
  const dots = () => panel.querySelectorAll('.links5 i').forEach((d, i) => { d.classList.toggle('on', i < open); d.hidden = i >= need(); });
  const soon = () => { extraAt = Math.floor(them) + pick([1, 2, 3]) + Math.min(0.62, 0.46 * target); }, broad = (s) => (s < 0.3 ? Math.sin((s / 0.3) * Math.PI) * 1.05 : s < 0.55 ? -0.4 * Math.sin(((s - 0.3) / 0.25) * Math.PI) : 0); // an extra beat starts in the ventricle and looks broad
  function next() { const r = w.rounds[w.round]; target = pick(r.hz); goalHz = r.to ? pick(r.to) : 0; odd = 9; extraAt = 1e9; skip = -9; fit = off = open = bad = idle = 0; last = -1; stage = 'rate'; slider.disabled = false; panel.classList.remove('beating'); panel.querySelector('.links5').hidden = true; w.focus = far(); K.measure(); panel.querySelectorAll('[data-r]').forEach((b) => (b.disabled = false)); dots(); hint(''); verb(w); tell(w, 'rate'); }
  const show = (v) => { slider.value = v; const s = `<b>${v.toFixed(1)} Hz</b>${Math.round(v * 60)} beats a minute`, h = panel.querySelector('.hz'); if (h._s !== s) h.innerHTML = h._s = s; };
  const set = (v) => { if (stage !== 'rate' || !slider) return; rate = clamp(Math.round(v * 10) / 10, lo, hi); show(rate); fit = off = 0; hint(''); };
  w.begin = () => {
    rate = 1.8; them = 0; you_ = 0.4; log = []; w.reveal(true); Sound.duck(0.12);
    panel.innerHTML = `<canvas aria-hidden="true"></canvas><p class="hz"></p><div class="rate"><button data-r="-1" aria-label="Slower">−</button><input type="range" min="${lo}" max="${hi}" step="0.1" aria-label="Your beats per second"><button data-r="1" aria-label="Faster">+</button></div><div class="links5" aria-hidden="true">Gap junctions ${'<i></i>'.repeat(9)}</div><p class="hint" role="status"></p>`; panel.hidden = false;
    cv = panel.querySelector('canvas'); size(cv); cx = cv.getContext('2d'); slider = panel.querySelector('input'); slider.oninput = () => set(+slider.value); stage = 'rate'; set(1.8); next();
  };
  const knob = K.$('#act'); // on a phone the button under your thumb shows the time as well
  const size = (c) => { const d = Math.min(2, devicePixelRatio || 1); c.width = c.clientWidth * d; c.height = c.clientHeight * d; };
  panel.addEventListener('click', (e) => { const b = e.target.closest('[data-r]'); if (b) set(rate + b.dataset.r * 0.1); });
  w.key = (k) => { const s = /^(arrow(right|up)|d|w)$/.test(k) ? 1 : /^(arrow(left|down)|a|s)$/.test(k) ? -1 : 0; if (s) set(rate + s * 0.1); return !!s; };
  w.press = (down) => {
    if (!down || stage !== 'beat') return; const f = part(them), s = (f < 0.5 ? f : f - 1) / target, n = Math.round(them), ok = clamp(0.16 / target, 0.072, 0.115) * (bad > 6 ? 1.35 : 1) * (K.coarse ? 1.35 : 1), fooled = n === skip; if (n === last) return; last = n; tapped = clock; idle = 0;
    if (Math.abs(s) <= ok && !fooled) { open++; dots(); hint(w.hints.good, true); K.flash(0.8); K.kick(-5); K.ring(0, 0, '#6ff0ff', 7, 2.2); Sound.tone([523, 587, 659, 784, 880, 1047, 1175, 1319, 1568][open - 1], 0.3, 'triangle', 0.14); if (open === need()) { stage = 'linked'; verb(w); hint(w.hints.hit, true); scored(w, next, 3.2); } }
    else { bad++; S.slip(w); open = Math.max(0, open - 1); dots(); hint(fooled ? w.hints.fooled : s < 0 ? w.hints.early : w.hints.late); buzz(); }
  };
  function trace() { // the last four seconds: the tissue above, you below
    const W = cv.width, H = cv.height, from = H * 0.62; cx.clearRect(0, 0, W, H); cx.lineJoin = 'round'; cx.font = `600 ${H * 0.135}px -apple-system,Arial,sans-serif`;
    [[1, '#ff3d5a', 'Tissue', 0.33], [2, '#ffffff', 'You', 0.86]].forEach(([n, c, name, y]) => { cx.strokeStyle = c; cx.lineWidth = H * 0.024; cx.beginPath(); let on = false; for (const s of log) { const x = W - ((clock - s[0]) / 4) * W, q = H * y - s[n] * H * 0.27; if (x < from) continue; on ? cx.lineTo(x, q) : cx.moveTo(x, q); on = true; } cx.stroke(); cx.fillStyle = c; cx.globalAlpha = 0.85; cx.fillText(name, 0, H * (y + 0.04)); cx.globalAlpha = 1; });
  }
  w.quiet = () => { Sound.duck(); knob.classList.remove('timed', 'now'); }; const pt = new THREE.Vector3();
  const LINKS = (v, t) => { gaps = lerp(gaps, v, 0.12); ends.forEach((g) => { g.visible = gaps > 0.02; g.scale.setScalar(gaps); }); gapLook.uniforms.uFlash.value = 0.3 + 0.3 * Math.sin(t * 5); };
  const power = (want, dt, t, glow = true) => { mito = lerp(mito, want, ease(5, dt)); inside.visible = mito > 0.02; mitoLook.uniforms.uFill.value = 0.6 * mito; mitoLook.uniforms.uRim.value = 0.8 * mito; mitoLook.uniforms.uFlash.value = want > 0.5 && glow ? 0.25 + 0.25 * Math.sin(t * 4) : 0; };
  const DAILY = {
    hold() { const v = lap(6), c = charge(v); K.flash(0.5 * c); w.beat = 1.1 * step(0.16, 0.3, v) * (1 - step(0.46, 0.7, v)); if (v > 0.39 && v < 0.4 && !tug) { tug = 1; K.ring(-4.7, 0, '#ff5c7a', 3, 0.7); } if (v < 0.1) tug = 0; },
    link(dt, t) { const q = squeeze(part(t * 0.7), 0.5); w.beat = q * 1.5; [0, 1].forEach((i) => { const o = X.all['mate' + i]; o.sq = q * 0.17; o.x = o.x0 * (1 - q * 0.03); o.dim = 0.15; }); rivets.forEach((g) => { g.children.forEach((m, i) => { m.scale.x = 1 + q * 0.55; m.material.uniforms.uFlash.value = 0.2 + q * 0.6; }); }); },
    fuel(dt, t) { F.fat.on = F.atp.on = 1; w.beat = squeeze(part(t * 0.9), 0.4) * 1.1; inside.scale.set(1 - w.beat * 0.12, 1, 1 + w.beat * 0.12); },
    fill(dt, t, c) { w.beat = c * 1.7; },
    rush(dt) { const hz = lerp(0.8, 2.3, step(1.6, 5, clock2)); phase += hz * dt; tug = squeeze(part(phase), 0.46); w.beat = tug * lerp(0.9, 1.7, step(1.6, 5, clock2)); F.nor.on = clock2 > 0.8 ? 1 : 0; K.flash(tug * 0.3); },
    hormone(dt, t) { F.horm.on = F.hormA.on = F.hormB.on = 1; const q = squeeze(part(t * 0.7), 0.44); w.beat = -0.7 + q * 1.4; [0, 1].forEach((i) => { X.all['atrial' + i].sq = -0.07 + 0.16 * squeeze(part(t * 0.7 + 0.16), 0.4); }); },
    grow(dt, t) { const k = step(1.2, 5.5, clock2), q = squeeze(part(t * 0.8), 0.42), a = X.all.fit0, b = X.all.fit1, c = X.all.thick0; a.sq = q * 0.17; b.sq = q * 0.13; c.sq = q * lerp(0.13, 0.07, step(5, 8, clock2)); a.sx = 1 + 0.17 * k; a.sz = 1 + 0.2 * k; c.sx = 1 + 0.04 * k; c.sz = 1 + 0.75 * k; c.dim = 0.35 * step(5, 8, clock2); },
    renew(dt, t) { F.old.on = F.fresh.on = 1; F.worn.on = clock2 > 1 ? 1 : 0; w.beat = squeeze(part(t * 0.7), 0.4) * 0.8; const o = X.all.eater0; o.flash = Math.max(o.flash, 0.3 * Math.max(0, Math.sin(t * 2))); },
    call(dt) { F.vegf.on = 1; F.alarm.on = 1; w.beat = -0.2; const o = X.all.mate0, n = X.all.neutro0, m = X.all.mono0, k = step(1.4, 4.6, clock2), l = step(3, 6.4, clock2); o.dim = 0.92 * step(0, 1.4, clock2); o.s = o.size * (1 - 0.12 * l); n.x = lerp(-17, -12, k); n.z = lerp(-6, -3.4, k) + Math.sin(clock2 * 1.7) * 0.25; m.x = lerp(-17, -12.2, l); m.z = lerp(6.4, 3.6, l); },
  };
  function beatOnce(dt, t, c) { // what you do, step by step, then what happens when cells like you die
    clock2 += dt; LINKS(+(key === 'in'), t); power(key === 'fuel' ? 1 : key === 'renew' ? 0.7 : 0, dt, t); inside.scale.setScalar(1);
    w.beat = c * 1.8; if (key === 'in') K.flash(0.9 * step(0.24, 0.34, u) * (1 - step(0.4, 0.75, u))); if (key === 'calcium') K.flash(0.4 * step(0.4, 0.55, u) * (1 - step(0.7, 0.9, u))); DAILY[key]?.(dt, t, c); if (key !== 'why') return;
    const was = lost, f = part(t * 0.9); lost += dt; w.beat = squeeze(f / 0.9); if (was < 2.4 && lost >= 2.4) Sound.tone(110, 0.7, 'triangle', 0.14, 0, 0.6);
    for (const o of w.cells) { const dead = lost > 2.4 && Math.hypot((o.x - HURT[0]) / 6.4, (o.z - HURT[1]) / 4.4) < 1, s = dead ? 0 : squeeze(part(t * 0.9 - (o.x + 19) * 0.006 + 0.114) / 0.9); o.sq = s * 0.13; o.lit = s * 0.07; o.dim = lerp(o.dim, dead ? 0.9 : 0.15, ease(2.4, dt)); }
  }
  function extras(dt, t) { // everything that belongs to one step fades in and out with it
    const now = w.act === job && !w.done ? key : ''; for (const k of ['hold', 'link', 'rush']) amt[k] = lerp(amt[k] || 0, +(now === k), ease(5, dt)); live = now ? 1.5 : live - dt; if (live < 0) return;
    trail.forEach((f) => { f.m.visible = amt.hold > 0.02; if (f.m.visible) f(t); }); poke.m.visible = amt.hold > 0.02; if (poke.m.visible) poke(t); wire.visible = shots.m.visible = amt.rush > 0.02; wire.scale.set(1, amt.rush, amt.rush); if (wire.visible) shots(t); rivets.forEach((g) => { g.visible = amt.link > 0.02; g.scale.setScalar(Math.max(0.01, amt.link)); });
    const vessel = /fuel|hormone|call/.test(now); pipeOn = lerp(pipeOn, +vessel, ease(4, dt)); if (now === 'call') pipeZ = lerp(13, 6.6, step(2, 6.5, clock2)); else if (vessel) pipeZ = now === 'hormone' ? 7.8 : 7.4; pipe.visible = pipeOn > 0.02; pipe.position.z = pipeZ; pipe.scale.set(now === 'fuel' ? 1.5 : 2.6, Math.max(0.01, pipeOn), Math.max(0.01, pipeOn)); if (pipe.visible) flowing(t, dt);
    Object.values(F).forEach((f) => f.run(dt, t)); X.run(dt, t);
  }
  w.update = (dt, t) => {
    const a = w.act, up = a === you, item = up ? w.you[w.item][0] : ''; key = a === job && !w.done ? a.items[w.item].key : ''; u = (w.read * 0.34) % 1; na = lerp(na, +(key === 'in'), ease(6, dt)); ca = lerp(ca, +/calcium|pull|rest|rush/.test(key), ease(6, dt)); spark(t); sodium(t); calcium(t); extras(dt, t);
    scar.scale.lerp(pt.set(5.4, 1, 3.6).multiplyScalar(lost > 2.4 ? 1 : 0.001), ease(1.6, dt)); scar.visible = scar.scale.x > 0.05;
    const c = key === 'pull' ? step(0.12, 0.45, u) * (1 - step(0.72, 0.95, u)) : key === 'rest' ? step(0, 0.06, u) * (1 - step(0.2, 0.7, u))  : key === 'fill' ? (u < 0.42 ? 0.45 * step(0.06, 0.18, u) * (1 - step(0.24, 0.4, u)) : -0.6 * step(0.44, 0.62, u) * (1 - step(0.7, 0.8, u)) + step(0.7, 0.8, u) * (1 - step(0.9, 1, u))) : item === 'sarcomere' ? squeeze(part(t * 0.5), 0.8) : 0; sarc.draw(dt, +(item === 'sarcomere' || /pull|rest|fill|renew/.test(key)), c, t);
    if (key) return beatOnce(dt, t, c);
    mito = lerp(mito, up ? (item === 'mito' ? 1 : 0.1) : 0, ease(5, dt)); gaps = lerp(gaps, item === 'gap' ? 1 : 0, ease(5, dt));
    inside.visible = mito > 0.02; inside.scale.setScalar(1); mitoLook.uniforms.uFill.value = 0.6 * mito; mitoLook.uniforms.uRim.value = 0.8 * mito; mitoLook.uniforms.uFlash.value = item === 'mito' ? 0.25 + 0.25 * Math.sin(t * 4) : 0;
    if (up) { const q = item === 'sarcomere' ? c : squeeze(part(t * 0.8), 0.4); w.beat = item === 'sarcomere' ? q * 1.8 : q * 0.6; inside.scale.set(1 - w.beat * 0.12, 1, 1 + w.beat * 0.12); K.flash(item === 'sarcomere' ? q * 0.35 : 0); ends.forEach((g) => { g.visible = gaps > 0.02; g.scale.setScalar(gaps); }); gapLook.uniforms.uFlash.value = 0.3 + 0.3 * Math.sin(t * 5); return; }
    if (!a.play) return; clock += dt; const was = Math.floor(them), mine = Math.floor(you_); them += target * dt; const f = part(them), gap = part(them - you_ + 0.5) - 0.5;
    if (stage === 'rate') {
      you_ += rate * dt; if (Math.abs(rate - target) < 0.05) { fit += dt * target; you_ += gap * ease(2.4, dt); if (fit > 1.6) hint(w.hints.hold, true); if (fit > 3.4) { stage = 'beat'; slider.disabled = true; panel.querySelectorAll('[data-r]').forEach((b) => (b.disabled = true)); verb(w, 'Beat'); panel.classList.add('beating'); w.focus = tight(); panel.querySelector('.links5').hidden = false; K.measure(); tell(w, ['beat', 'extra', 'run'][w.round]); hint(w.hints.tap); last = seen = Math.round(them); idle = 0; if (w.round === 1) soon(); } }
      else if ((off += dt) > [6, 9, 11][w.round]) hint(rate > target ? w.hints.fast : w.hints.slow);
      if (Math.floor(you_) > mine) Sound.tone(330, 0.07, 'triangle', 0.07);
    } else if (stage === 'beat') {
      if ((idle += dt * target) > 5) { idle = 0; hint(w.hints.tap); }
      if (goalHz) { target = Math.min(goalHz, target + dt * 0.09); show(target); } // you run, and the heart speeds up
      if (them > extraAt) { skip = Math.floor(them) + 1; odd = 0; extraAt = 1e9; hint(w.hints.extra); Sound.tone(98, 0.22, 'triangle', 0.3, 0, 0.6); w.cells.reduce((a, o) => (Math.hypot(o.x - FOCUS[0], o.z - FOCUS[1]) < Math.hypot(a.x - FOCUS[0], a.z - FOCUS[1]) ? o : a)).flash = 1.6; }
      const n = Math.round(them); if (n > seen) { if (seen !== last && seen !== skip && open && w.round) { open--; S.slip(w); dots(); hint(w.hints.missed); } if (seen === skip) soon(); seen = n; }
    }
    odd += dt; const gone = Math.floor(them) === skip; // the beat that would come next is left out: the heart pauses
    if (Math.floor(them) > was && !gone) { Sound.tone(66, 0.2, 'sine', 0.32, 0, 0.7); if (stage === 'linked') K.ring(0, 0, w.color, 24, 1.1); }
    // you beat with your own rate, then with every tap, then with the tissue
    const mineS = stage === 'rate' ? part(you_) / rate : stage === 'beat' ? clock - tapped : f / target; w.beat = squeeze(mineS * (stage === 'beat' ? 1 : Math.max(1, stage === 'rate' ? rate : target)));
    log.push([clock, odd < 0.55 ? broad(odd) : gone ? 0 : blip(f / target), blip(mineS)]); while (log.length && log[0][0] < clock - 4.1) log.shift(); trace();
    const on = stage === 'beat' ? 1 : 0, wait = odd < 1.5 && Math.floor(them) < skip, d = (tall() ? 3.6 : 5) * (1 - f); // while the heart pauses there is nothing to follow
    near.opacity = lerp(near.opacity, on * (0.35 + 0.65 * f), ease(12, dt)); here.opacity = lerp(here.opacity, on * 0.9, ease(6, dt)); closing.scale.set(1 + d / HALF[0], 1 + d / HALF[1], 1); mark.visible = here.opacity > 0.02; closing.visible = mark.visible && !!on && !wait;
    knob.classList.toggle('timed', !!on); if (on) knob.style.setProperty('--f', wait ? 0 : f.toFixed(3)); knob.classList.toggle('now', !!on && !wait && (f > 0.9 || f < 0.1));
    ends.forEach((g, i) => { g.visible = i < Math.ceil((open * 4) / need()); g.scale.setScalar(1); }); gapLook.uniforms.uFlash.value = 0.2;
    for (const o of w.cells) { const at = them - (o.x + 19) * 0.006 + 0.114, s = odd < 0.9 ? squeeze(odd - Math.hypot(o.x - FOCUS[0], o.z - FOCUS[1]) * 0.009) : Math.floor(at) === skip ? 0 : squeeze(part(at) / Math.max(0.9, target) * Math.max(1, target)); o.sq = s * 0.13; o.lit = 0.02 * w.round + s * (stage === 'linked' ? 0.17 : 0.07); o.dim = lerp(o.dim, stage === 'linked' ? 0 : on ? 0.8 : 0.5, ease(3, dt)); }
  };
  w.peek = () => ({ stage, target, rate, phase: part(them), them, open, need: need(), skip, odd, extraAt }); // for automated checks

  // ───────────────────────── the acts. In the last one two monitors run: a healthy heart and the sick one
  const well = rhythm(); let ecg, ex;
  const strip = (r, y, h, color, name, wave = r.at) => { const W = ecg.width, H = ecg.height, from = name ? Math.max(W * 0.13, H * 0.62) : 0; ex.strokeStyle = color; ex.lineWidth = H * 0.02; ex.lineJoin = 'round'; ex.beginPath(); for (let x = from; x <= W; x += 1.5) { const v = y - wave(r.t - ((W - x) / W) * 4.2) * h; x > from ? ex.lineTo(x, v) : ex.moveTo(x, v); } ex.stroke(); if (name) { ex.fillStyle = color; ex.font = `600 ${H * 0.125}px -apple-system,Arial,sans-serif`; ex.fillText(name, 0, y + H * 0.04); } };
  const spot = (x, y, z) => () => { const v = organ.vessels[0].parent.localToWorld(pt.set(x, y, z)); return [v.x, v.y, v.z]; }, SEEN = { mi: [['Clot', '#ffe14f', () => (organ.better ? null : spot(...organ.clot.position.toArray())())], ['No oxygen', '#8fa0ff', () => (organ.better ? null : spot(2.7, -1.2, 1.5)())]], hcm: [['Thick muscle', '#ff6b81', spot(2.4, -0.6, 1.2)]], vt: [['Scar', '#c9d2ff', spot(2.6, -0.8, 1.4)]] };
  const cases = { name: w.parts[5], shot: frame, items: w.cases.map(([key, name, text, verb, after]) => ({ key, name, text, verb, after, on() { organ.better = false; organ.r.set(key); }, tags: SEEN[key] })), extra(box) { box.innerHTML = '<canvas aria-hidden="true"></canvas>'; ecg = box.firstChild; ex = ecg.getContext('2d'); size(ecg); } };
  cases.build = () => { cases.scene = organ.build(); }; cases.enter = () => Sound.duck(0.12);
  const pressed = (k, fn) => (cases.items.find((q) => q.key === k).press = fn), help = (color) => () => { organ.better = true; K.burst(0.8, 0, 2.4, color, 26, 10); };
  pressed('mi', help('#ff6b81')); pressed('hf', help('#7fe0ff')); pressed('hcm', help('#d3b8ff')); pressed('vf', () => { organ.r.set('flat'); Sound.tone(90, 0.5, 'sawtooth', 0.12, 0, 0.4); K.burst(0.8, 0, 2.4, '#ffffff', 40, 14); });
  cases.update = (dt) => {
    organ.update(dt); if (!ecg.width) size(ecg); const H = ecg.height, r = organ.r, solo = r.kind === 'sinus' && w.item === 0, force = r.kind === 'hf' || r.kind === 'hcm'; ex.clearRect(0, 0, ecg.width, H); if (well.kind !== 'sinus') well.set('sinus'); well.step(dt);
    if (solo) strip(r, H * 0.72, H * 0.55, '#46ff8f'); else if (force) { strip(well, H * 0.44, H * 0.24, 'rgba(70,255,143,.55)', 'Healthy', well.pump); strip(r, H * 0.95, H * 0.24, '#ff6b81', 'Pull now', r.pump); } else { strip(well, H * 0.4, H * 0.27, 'rgba(70,255,143,.55)', 'Healthy'); strip(r, H * 0.93 - (r.kind === 'vf' || r.kind === 'vt' ? H * 0.12 : 0), H * 0.3, '#ff6b81', 'Now'); }
  };
  const first = { name: w.parts[0], text: w.organ, shot: frame, build() { first.scene = organ.build(); }, enter() { organ.r.set('sinus'); Sound.duck(0.25); }, update: (dt) => organ.update(dt) };
  w.acts = [first, cells, you, job, { name: w.parts[4], play: true, flow: true, leave() { closing.visible = mark.visible = false; knob.classList.remove('timed', 'now'); panel.classList.remove('beating'); ends.forEach((g) => (g.visible = false)); } }, cases];
}
