// The figures in the rows of cells, for the worlds that show the same cells: the brain with its vessels, the bone marrow, and the cells that turn up in many organs.
import * as THREE from 'three';
import { grow } from '../shapes.js?v=4';
import { step, flock } from './arena.js?v=2';

const { sin, cos, PI } = Math, TAU = PI * 2;

// the brain: used by the brain, the capillary and the blood-brain barrier
export const brainCast = (w, K, S) => {
  const { stain, lerp } = K, { motes } = S;
  const sheath = stain('#fff3dc', { fill: 0.24, rim: 0.9, pow: 1.7 });
  const drift = (color, n, path, size = 0.15) => (o, s) => motes(s, n, color, (i, t, q) => path((t * 0.24 + i * 0.7549) % 1, i, q, o), size), away = (from, to) => (v, i, q, o) => { const a = i * 2.4, r = lerp(from, to, v); q.x = o.x + Math.cos(a) * r; q.z = o.z + Math.sin(a) * r; q.y = 1.1; q.s = Math.sin(v * Math.PI) * 0.9; };
  const around = (o, s) => { const run = S.vessel(w, '#ff5a6e', 0, true)(o, s); o.y = 1.18 + o.low * o.s; const more = [-2.5, 2.5].map((x) => { const m = S.cell(s, grow(K, 'ring', '#ff6f91'), o.x + x, o.z, 0, o.s); m.y = o.y; return m; }); return (t, dt) => { run(t, dt); more.forEach((m) => { m.dim = o.dim; m.sq = o.sq; S.paint(m, dt || 0, t); }); }; }; // three rings around one vessel
  const patrol = (o, s) => { const h = o.x, z = o.z; return (t) => { o.x = h + sin(t * 0.9) * 0.55 * (1 - o.dim); o.z = z + cos(t * 0.7) * 0.35 * (1 - o.dim); }; }; // a guest from the blood, never still
  return {
    interneuron: [() => grow(K, 'interneuron', '#6f86ff'), 1.45, 0, drift('#8fa0ff', 20, away(1, 4.4))],
    opc: [() => grow(K, 'opc', '#7af0c0'), 1.7, 0, (o) => (t) => { o.sq = o.dim < 0.1 ? Math.max(0, Math.sin(t * 1.3)) * 0.07 : 0; }],
    ependymal: [() => grow(K, 'ependymal', '#7ad7ff'), 1.75, 0, drift('#bfeaff', 26, (v, i, q, o) => { q.x = o.x - 4 + v * 8; q.y = 5.4 + (i % 4) * 0.22 + Math.sin(v * 9 + i) * 0.12; q.z = o.z + ((i % 7) / 7 - 0.5) * 2.4; q.s = Math.sin(v * Math.PI) * 0.9; }), 5.6],
    choroid: [() => grow(K, 'choroid', '#ff9fc0'), 1.85, 0, drift('#bfeaff', 26, (v, i, q, o) => { const a = i * 2.4, r = 1.3 * Math.sqrt((i % 13) / 13); q.x = o.x + Math.cos(a) * r * (1 + v); q.z = o.z + Math.sin(a) * r * (1 + v); q.y = 2.9 + v * 2.6; q.s = Math.sin(v * Math.PI) * 0.9; }), 4.8],
    pericyte: [() => grow(K, 'pericyte', '#ffb52e'), 1.35, 0, S.vessel(w, '#2ff5d0', 1.35, true), 4.6],
    smooth: [() => grow(K, 'ring', '#ff6f91'), 1.32, 0, around, 4.6],
    fibroblast: [() => grow(K, 'fibroblast', '#c9b3ff'), 1.3, 0, S.vessel(w, '#ff5a6e', 2.35), 4.6],
    border: ['macrophage', 1, 0, (o, s) => { const a = S.vessel(w, '#ff5a6e', 2.35)(o, s), b = motes(s, 12, '#c9d2ff', (i, t, q) => { const u = (t * 0.21 + i / 12) % 1; q.x = o.x + (i % 2 ? 1 : -1) * 4.4 * (1 - u); q.z = o.z + Math.sin(i * 2.4) * 0.9 * (1 - u); q.y = 3; q.s = Math.min(1, u * 6) * Math.min(1, (1 - u) * 5) * 1.1; }, 0.18); return (t, dt) => { a(t, dt); b(t); }; }, 5],
    neuron: ['neuron', 1.15, 0, (o, s) => { const f = motes(s, 5, '#ffffff', (i, t, q) => { const u = (t * 0.55) % 1.6; q.x = o.x - 0.5 - u * 5.6 - i * 0.12; q.y = 1.1; q.z = o.z; q.s = u > 0.03 && u < 1 ? 1.5 - i * 0.25 : 0; }, 0.2); let was = 0; return (t) => { const u = (t * 0.55) % 1.6; if (u < was) o.flash = 1; was = u; f(t); }; }],
    astrocyte: ['astrocyte', 1.45, 0, (o, s) => motes(s, 22, '#c9b3ff', (i, t, q) => { const u = (t * 0.3 + i / 22) % 1, a = i * 2.4, r = 4.6 * (1 - u) + 0.4; q.x = o.x + Math.cos(a) * r; q.z = o.z + Math.sin(a) * r; q.y = 1.1; q.s = Math.min(1, u * 5) * Math.min(1, (1 - u) * 5) * 0.8; })],
    oligodendrocyte: [() => grow(K, 'oligodendrocyte', '#58b8ff'), 1.5, 0, (o, s) => { // two axons, wrapped by its arms
      const cap = new THREE.CapsuleGeometry(0.34, 1.35, 4, 12); cap.rotateZ(Math.PI / 2); const line = new THREE.CylinderGeometry(0.11, 0.11, 8.2, 8); line.rotateZ(Math.PI / 2);
      for (const z of [-2.75, 2.75]) { const l = new THREE.Mesh(line, stain('#ff5ce1', { fill: 0.4, rim: 0.7 })); l.position.set(o.x, 0.75, o.z + z); s.add(l); for (const x of [-3.05, -1.05, 0.95, 2.95]) { const m = new THREE.Mesh(cap, sheath); m.position.set(o.x + x, 0.75, o.z + z); s.add(m); } }
      return motes(s, 2, '#ffffff', (i, t, q) => { const u = (t * 0.7 + i * 0.5) % 1, n = u * 5, k = Math.floor(n), f = Math.min(1, (n - k) * 3); q.x = o.x - 4.05 + (k + f) * 1.65; q.y = 0.75; q.z = o.z + (i ? 2.75 : -2.75); q.s = 1.6; }, 0.24); }, 3.2], // it hops from gap to gap
    microglia: [() => grow(K, 'microglia', '#d4ff5c'), 1.7, 0, S.eat],
    endothelial: ['endothelial', 1.1, 0, S.vessel(w, '#2ff5d0', 2.35), 4.6],
    red: [() => grow(K, 'red', '#ff4a5e'), 1.6, 0, drift('#ffd7de', 20, away(1.3, 4.4))], // it hands out oxygen
    platelet: [() => grow(K, 'platelet', '#ffc3a8'), 1.35, 0, drift('#ffe6da', 16, away(1.2, 3.8), 0.12)],
    tcell: ['tcell', 1.6, 0, patrol], bcell: ['bcell', 1.6, 0, patrol],
    monocyte: [() => grow(K, 'monocyte', '#ffc95c'), 1.55, 0, patrol], neutrophil: ['neutrophil', 1.7, 0.4, patrol],
  };
};

// the bone marrow: used by the neutrophil and the blood stem cell
export const marrowCast = (w, K, S) => {
  const { stain, clamp } = K, { motes } = S;
  const puff = (color, n, size, r = 4) => (o, s) => motes(s, n, color, (i, t, q) => { const v = (t * 0.2 + i / n) % 1, a = i * 2.4; q.x = o.x + cos(a) * (1.2 + v * r); q.z = o.z + sin(a) * (1.2 + v * r) * 0.8; q.y = 1.2 + sin(v * PI); q.s = sin(v * PI); }, size);
  const tube = (color, y) => S.vessel(w, color, y, false), hold = (o, s, color, r = 0.16) => { const g = new THREE.CylinderGeometry(r, r, 8.4, 10).rotateZ(PI / 2), m = new THREE.Mesh(g, stain(color, { fill: 0.4, rim: 0.8 })); s.add(m); return m; };
  const bone = (o, s) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.8, 6.4, 6, 18).rotateZ(PI / 2), stain('#c9d2ff', { fill: 0.1, rim: 1, pow: 1.8 })); m.position.set(o.x, 0.6, o.z + 2.6); s.add(m); return m; };
  return {
    hsc: ['hsc', 1.6, 0, (o, s) => motes(s, 9, '#ffffff', (i, t, q) => { const v = (t * 0.16 + (i % 3) / 3) % 1, a = -0.6 + (i % 3) * 2.1; q.x = o.x + cos(a) * (0.6 + v * 3.6) + (i > 2 ? (i > 5 ? 0.35 : -0.35) * v : 0); q.z = o.z + sin(a) * (0.6 + v * 3.6); q.y = 1.2; q.s = Math.min(1, v * 6) * (1 - step(0.8, 1, v)); }, 0.42)],
    progenitor: [() => { const o = K.cloneCell('hsc'); o.mats.slice(-2).forEach((m) => m.uniforms.uColor.value.set('#ffa27a')); return o; }, 1.45, 0, (o, s) => { const kids = [[w.color, -0.5], ['#ffc95c', 1.1], ['#ff6fb0', 2.6]].map(([c, a], j) => motes(s, 3, c, (i, t, q) => { const v = (t * 0.17 + i / 3 + j * 0.11) % 1; q.x = o.x + cos(a) * (0.8 + v * 3.4); q.z = o.z + sin(a) * (0.8 + v * 3.4); q.y = 1.2; q.s = Math.min(1, v * 6) * (1 - step(0.8, 1, v)); }, 0.4)); return (t) => kids.forEach((f) => f(t)); }], // one cell, three kinds of offspring
    precursor: [() => grow(K, 'band', '#5fb4ff'), 1.6, 0, (o, s) => motes(s, 26, '#d6ecff', (i, t, q) => { const a = i * 2.4 + t * 0.1, r = 0.4 + 1.1 * Math.sqrt((i * 0.618) % 1); q.x = o.x + cos(a) * r; q.z = o.z + sin(a) * r; q.y = 1.5; q.s = clamp(((t * 0.16) % 1.3) * 30 - i, 0, 1); }, 0.11)], // it fills up with granules
    neutrophil: ['neutrophil', 1.7, 0.4, S.eat],
    monocyte: [() => grow(K, 'monocyte', '#ffc95c'), 1.55, 0, S.eat],
    eosinophil: [() => grow(K, 'granulocyte', '#ff6fb0'), 1.65, 0, puff('#ffb3d6', 24, 0.17)],
    basophil: [() => grow(K, 'granulocyte', '#9a86ff'), 1.5, 0.6, puff('#cfc4ff', 24, 0.14)],
    megakaryocyte: [() => grow(K, 'megakaryocyte', '#ff8f6b'), 1.4, 0, puff('#ffc3a8', 20, 0.24)],
    erythroblast: [() => grow(K, 'erythroblast', '#ff4d62'), 1.6, 0, (o, s) => motes(s, 2, '#7f9bff', (i, t, q) => { const v = (t * 0.2 + i * 0.5) % 1, r = 0.9 + v * 3.4; q.x = o.x + r * 0.9; q.z = o.z - r * 0.35; q.y = 1.2; q.s = Math.min(1, v * 6) * (1 - step(0.75, 1, v)); }, 0.42)], // out goes the nucleus
    bcell: ['bcell', 1.6, 0], tcell: ['tcell', 1.6, 0], nk: ['nk', 1.55, 0, puff('#ffd0a8', 14, 0.12, 2)],
    plasma: [() => grow(K, 'plasma', '#ffd75c'), 1.7, 0, (o, s) => { const f = flock(K, s, 12, '#ffffff', (i, t, q) => { const v = (t * 0.14 + i / 12) % 1, a = i * 2.4; q.x = o.x + cos(a) * (1.6 + v * 3.2); q.z = o.z + sin(a) * (1.4 + v * 3); q.y = 1.4; q.a = a + t; q.s = Math.min(1, v * 6) * (1 - step(0.75, 1, v)) * 0.55; }); f.m.visible = true; return f; }],
    macrophage: ['macrophage', 1.25, 0, S.eat],
    dendritic: ['dendritic', 1.2, 0, tube('#ff5a6e', 2.35), 4.6],
    stromal: [() => grow(K, 'reticular', '#46ff8f'), 1.4, 0, puff('#ffe14f', 26, 0.16)],
    fat: [() => grow(K, 'fat', '#ffe9a0'), 1.5, 0, puff('#fff3c4', 12, 0.14)],
    osteoblast: [() => grow(K, 'osteoblast', '#7af0ff'), 1.45, 0, (o, s) => { bone(o, s); return motes(s, 22, '#e8ecff', (i, t, q) => { const v = (t * 0.22 + i / 22) % 1; q.x = o.x + ((i * 0.618) % 1 - 0.5) * 3.4; q.z = o.z + 0.6 + v * 1.7; q.y = 1.2; q.s = sin(v * PI); }, 0.16); }],
    osteoclast: [() => grow(K, 'osteoclast', '#ff8f3d'), 1.3, 0, (o, s) => { bone(o, s); return motes(s, 22, '#e8ecff', (i, t, q) => { const v = (t * 0.26 + i / 22) % 1, a = i * 2.4; q.x = o.x + cos(a) * (0.8 + v * 2.6); q.z = o.z + 2.4 + sin(a) * v * 1.6; q.y = 1.2 + v; q.s = 1 - v; }, 0.17); }],
    endothelial: ['endothelial', 1.1, 0, tube('#2ff5d0', 2.35), 4.6],
    smooth: [() => grow(K, 'ring', '#ff6f91'), 1.32, 0, (o, s) => { const run = S.vessel(w, '#ff5a6e', 0, true)(o, s); o.y = 1.18 + o.low * o.s; const more = [-2.5, 2.5].map((x) => { const m = S.cell(s, grow(K, 'ring', '#ff6f91'), o.x + x, o.z, 0, o.s); m.y = o.y; return m; }); return (t, dt) => { run(t, dt); more.forEach((m) => { m.dim = o.dim; S.paint(m, dt || 0, t); }); }; }, 4.6],
    schwann: [() => grow(K, 'schwann', '#b7ff7a'), 1.4, 0, (o, s) => { const m = hold(o, s, '#ff5ce1'); m.position.set(o.x, 1.1, o.z); return motes(s, 3, '#ffffff', (i, t, q) => { const v = (t * 0.45 + i / 3) % 1; q.x = o.x - 4 + v * 8; q.z = o.z; q.y = 1.1; q.s = sin(v * PI) * 1.4; }, 0.24); }],
  };
};

// ways to set up, colour and move a figure
export const tricks = (w, K, S) => {
  const { motes } = S, glow = (color, n, fn, size = 0.17) => (o, s) => motes(s, n, color, (i, t, q) => { q.x = o.x; q.y = 1.4; q.z = o.z + 0.6; fn(i, t, q); }, size);
  return {
    glow, made: (name, color) => () => grow(K, name, color), both: (...l) => (o, s) => { const f = l.map((q) => q(o, s)); return (t, dt) => f.forEach((q) => q?.(t, dt)); },
    hue: (id, color, n = 1) => () => { const o = K.cloneCell(id); o.mats.slice(-n).forEach((m) => m.uniforms.uColor.value.set(color)); return o; }, // one of the models in another colour
    upright: (name, color) => () => { const o = grow(K, name, color), g = new THREE.Group(), lo = o.g; lo.rotation.x = PI / 2; g.add(lo); const b = lo.children[0].geometry.boundingBox; return { g, mats: o.mats, low: -b.max.z }; }, // sculpted lying down, shown standing
    up: (color, n, from, high, size) => glow(color, n, (i, t, q) => { const v = (t * 0.22 + i / n) % 1; q.x += sin(i * 2.4) * (0.35 + v * 1.1); q.y = from + v * high; q.z += cos(i * 1.9) * 0.6 - 0.1; q.s = sin(v * PI); }, size), // rises from the top
    ring: (color, n, r = 2.2, y = 1.3, size) => glow(color, n, (i, t, q) => { const v = (t * 0.2 + i / n) % 1, a = i * 2.4; q.x += cos(a) * (0.7 + v * r); q.z += sin(a) * (0.5 + v * r * 0.7); q.y = y + 0.4 * sin(v * PI); q.s = sin(v * PI); }, size), // signals that spread
    draw: (color, n, r = 3.4, y = 1.2, size) => glow(color, n, (i, t, q) => { const v = (t * 0.2 + i / n) % 1, a = i * 2.4; q.x += cos(a) * (0.6 + (1 - v) * r); q.z += sin(a) * (0.5 + (1 - v) * r * 0.7); q.y = y; q.s = sin(v * PI); }, size), // things it takes in
    speck: (color, n, r = 1, y = 1.7, size = 0.12) => glow(color, n, (i, t, q) => { const a = i * 2.4 + t * 0.1, d = r * Math.sqrt(((i + 0.5) / n)); q.x += cos(a) * d; q.z += sin(a) * d - 0.6; q.y = y; }, size), // granules inside
    beat: (every, dur = 0.5) => (o) => (t) => { const v = (t / every + o.x * 0.02) % 1; o.sq = 0.24 * Math.max(0, sin(Math.min(1, v / dur) * PI)); }, // squeezes in a rhythm
    split: (color) => (o) => { let was = 0; return (t) => { const u = (t * 0.35) % 1; if (u < was) { o.flash = 1.1; K.ring(o.x, o.z, color, 4, 0.8); } was = u; o.sq = 0.22 * Math.max(0, sin(u * TAU)); }; }, // divides now and then
    walk: (o) => { const x = o.x, z = o.z; return (t) => { o.x = x + sin(t * 0.9 + x) * 0.55 * (1 - o.dim); o.z = z + cos(t * 0.7 + x) * 0.35 * (1 - o.dim); }; }, // never still
    coat: (color, n = 9, r = 2.6, size = 1) => (o, s) => { const f = flock(K, s, n, color, (i, t, q) => { const a = (i / n) * TAU + t * 0.2; q.x = o.x + cos(a) * r; q.z = o.z + sin(a) * r * 0.85; q.y = 1.4; q.a = -a - PI / 2; }, size); f.m.visible = true; return f; }, // receptors around it
    shed: (color, n = 14, size = 0.9) => (o, s) => { const f = flock(K, s, n, color, (i, t, q) => { const v = (t * 0.2 + i / n) % 1, a = i * 2.4; q.x = o.x + cos(a) * (1.5 + v * 3); q.z = o.z + sin(a) * (1.4 + v * 2.6); q.y = 1.5; q.a = a + t; q.s = sin(v * PI); }, size); f.m.visible = true; return f; }, // antibodies that fly away
  };
};

// cells that only help in one step. Each is made when it is needed for the first time. looks: { name: [figure, size] }
export const troupe = (w, K, S, looks) => {
  const all = {}, T = { all, bring(k, x, z, h = 0, n = 0) { const [look, size = 1.4] = looks[k], o = (all[k + n] ??= Object.assign(S.cell(w.scene, typeof look === 'string' ? K.cloneCell(look) : look(), x, z, h, size), { show: 0, size })); Object.assign(o, { x, z, x0: x, z0: z, s: o.size, seen: true, dim: 0, lit: 0, sq: 0, ox: 0, y: 0 }); o.g.rotation.y = h; return o; }, send(now) { Object.values(all).forEach((o) => { o.seen = false; if (now) o.show = 0; }); }, at: (k, up = 3.4, dz = -1.8) => () => { const o = all[k] || all[k + 0]; return o?.seen ? [o.x, up, o.z + dz] : null; }, run(dt, t) { for (const k in all) if (all[k].seen || all[k].show > 0.005) S.paint(all[k], dt, t); else all[k].g.visible = false; } };
  return T;
};

// cells that turn up in many organs: used by the lung, the lymph node, the thymus, the liver and the germinal centre
export const bodyCast = (w, K, S) => {
  const { stain } = K, { made, hue, up, ring, draw, speck, beat, split, walk, coat, shed, both, glow } = tricks(w, K, S), LYM = 1.55, tube = (color, y = 2.35) => S.vessel(w, color, y);
  const line = (color, z = 0) => (o, s) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 8.4, 10).rotateZ(PI / 2), stain(color, { fill: 0.4, rim: 0.8 })); m.position.set(o.x, 1.1, o.z + z); s.add(m); return S.motes(s, 3, '#ffffff', (i, t, q) => { const v = (t * 0.45 + i / 3) % 1; q.x = o.x - 4 + v * 8; q.z = o.z + z; q.y = 1.1; q.s = sin(v * PI) * 1.4; }, 0.24); };
  return {
    fibroblast: [made('fibroblast', '#46ff8f'), 1.5, 0.3, ring('#c8ffdc', 20)], smooth: [made('spindle', '#ff8f5c'), 1.45, 0, beat(2.6)], pericyte: [made('pericyte', '#ffcf5c'), 1.35, 0, S.vessel(w, '#ff5470', 1.35, true), 4.6],
    endothelial: ['endothelial', 1.1, 0, tube('#2ff5d0'), 4.6], hev: [hue('endothelial', '#ff9ad5', 2), 1.25, 0, both(tube('#ff9ad5'), glow('#8fa0ff', 10, (i, t, q) => { const v = (t * 0.2 + i / 10) % 1; q.x += -3 + (i % 5) * 1.5; q.z += v * 3.4 - 0.4; q.y = 1.4 + sin(v * PI) * 1.2; q.s = sin(v * PI); }, 0.28)), 4.6], // lymphocytes squeeze out
    lymphatic: [made('oak', '#9dffb0'), 1.6, 0.2, glow('#ffe9a8', 12, (i, t, q) => { const v = (t * 0.14 + i / 12) % 1, a = i * 2.4; q.x += cos(a) * 2.7 * (1 - v); q.z += sin(a) * 1.9 * (1 - v); q.y = 1.6 - v * 0.8; q.s = sin(v * PI); }, 0.3)],
    schwann: [made('schwann', '#b7ff7a'), 1.4, 0, line('#ff5ce1')], mesothelial: [made('mesothelial', '#c79bff'), 1.7, 0.2, glow('#dfeaff', 26, (i, t, q) => { q.x += sin(t * 0.5 + i * 2.4) * 2.6; q.z += cos(i * 1.7) * 1.7; q.y = 1.7 + 0.12 * sin(t + i); q.s = 0.8; }, 0.13)], fat: [made('fat', '#ffe9a0'), 1.5, 0, ring('#fff3c4', 12, 3)],
    reticular: [made('reticular', '#46ff8f'), 1.45, 0, ring('#ff9ad5', 24, 3.6)], fdc: [made('fdc', '#c9d2ff'), 1.5, 0, glow('#ffe14f', 18, (i, t, q) => { const a = (i / 18) * TAU, r = 1.6 + (i % 3) * 0.75; q.x += cos(a) * r; q.z += sin(a) * r - 0.6; q.y = 1.2; q.s = 1 + 0.25 * sin(t * 3 + i); }, 0.18)],
    monocyte: [made('monocyte', '#ffc95c'), 1.55, 0, walk], neutrophil: ['neutrophil', 1.7, 0.4, S.eat], eosinophil: [made('granulocyte', '#ff6fb0'), 1.65, 0, ring('#ffb3d6', 20)], mast: [made('mast', '#ff6fb0'), 1.6, 0.2, ring('#ffd0e6', 26, 2.6)], macrophage: ['macrophage', 1.35, 0, S.eat],
    dendritic: ['dendritic', 1.35, 0.3, draw('#ffe9a8', 14)], cdc2: [hue('dendritic', '#5ce8ff', 2), 1.35, 1.2, ring('#d0f6ff', 18, 2.6)], pdc: [made('plasma', '#ff8f3d'), 1.6, 0.4, ring('#ffd9b0', 34, 3.4)],
    tcell: ['tcell', LYM, 0.3, walk], killer: ['tcell', LYM, 0.3, both(walk, speck('#ffffff', 9, 0.8))], helper: [hue('tcell', '#46d9ff'), LYM, 0, ring('#5dffa0', 20)], regulatory: [hue('tcell', '#ffb52e'), LYM, 0, ring('#ffe9a8', 14, 2.6, 1.3, 0.14)], gd: [hue('tcell', '#ff7f9f'), LYM, 0.8, both(walk, ring('#ffc9d6', 10, 2))], mait: [hue('tcell', '#c58bff'), LYM, 1.3, ring('#e6ccff', 14, 2)],
    memory: [hue('tcell', '#9dffcf'), LYM, 0.5, (o) => (t) => { o.flash = Math.max(o.flash, 0.35 * Math.max(0, sin(t * 1.4))); }], bcell: ['bcell', LYM, 0, coat('#ffd75e')], plasma: [made('plasma', '#ffd75c'), 1.7, 0.2, shed('#ffffff')], nk: ['nk', LYM, 0, speck('#ffffff', 14, 1)], ilc: [hue('nk', '#5dffd0'), 1.35, 0.3, up('#d0fff0', 20, 2, 2.6)],
  };
};
