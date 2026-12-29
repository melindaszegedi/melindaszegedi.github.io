// The game. Words live in data.js, the look in neon.js, the cells' own worlds in worlds.js, models are built in blender/, sound in sound.js.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { TIME, INK, stain, light, neon, dressCell, backdrop, floorText, disc, pool, Bloom } from './neon.js?v=3';
import { PROFILE, ZONES, PROJECTS, CELLS, FACTORS, WORLDS, INTRO } from './data.js?v=29';
import { REFS, RECIPES, CITE } from './sources.js?v=14';
import { MOLECULES, NAMES, finder, wordsOf } from './molecules.js?v=1';
import { Sound, PENTA } from './sound.js?v=4';
import { makeWorlds } from './worlds.js?v=27';
import { makeWall, makeSignal, turnTo } from './wall.js?v=1';
import { makeLesson } from './lesson.js?v=1';
import { makeParty } from './party.js?v=1';
import { makeFilm } from './film.js?v=5';

// ───────────────────────── helpers
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
const ease = (k, dt) => 1 - Math.exp(-k * dt);
const angLerp = (a, b, t) => a + ((((b - a + Math.PI) % TAU) + TAU) % TAU - Math.PI) * t;
let seed = 20261224;
const rng = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const R = (a, b) => a + rng() * (b - a);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches, coarse = matchMedia('(pointer: coarse)').matches;

const WORLD_R = 90;           // radius of the wall of cells around the tissue
const PS = 1.6;               // the player is this much bigger than its neighbours
const GLOW = 1.5, FADE = 1.5; // cells you bump into light up this much, for this many seconds
const IDS = Object.keys(CELLS), IMMUNE = IDS.filter((k) => CELLS[k].from);
{
  let i = 0;
  for (const p of PROJECTS) {
    if (p.pos) [p.x, p.z] = p.pos;
    else { const r = i++ % 2 ? 66 : 50, a = (p.angle * Math.PI) / 180; p.x = r * Math.sin(a); p.z = -r * Math.cos(a); }
    p.color = ZONES[p.zone].color;
  }
}

const KEY = 'ms-organoid-v1'; let lesson, party, movie; // made further down
let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const visited = new Set((saved.visited || []).filter((id) => PROJECTS.some((p) => p.id === id))), found = new Set((saved.found || []).filter((k) => CELLS[k])), won = new Set((saved.worlds || []).filter((k) => WORLDS[k])), played = new Set([...won, ...(saved.played || []).filter((k) => WORLDS[k])]); // won: the whole story, played: the game in it
found.add('ipsc');
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify({ visited: [...visited], found: [...found], worlds: [...won], played: [...played], taught: lesson?.taught, invited: party?.invited, cheered: party?.cheered, film: movie?.seen })); } catch {} };

// ───────────────────────── interface
let started = false, cardFor = null, dismissed = null, noteT = 0, world = null; // world: the one you are in, or null in the tissue
const fate = { cur: 'ipsc', s: {}, goal: null, done: {} };
const clearScores = () => { for (const k of IDS) fate.s[k] = 0; }; clearScores();

// Sources. cite('huxley caire') gives short links, one for each key in sources.js
const listed = (keys) => (keys || '').split(' ').filter(Boolean).map((k) => REFS[k]);
const short = (r) => `${r.authors.replace(/ \p{Lu}{1,4}(,.*| et al\.)?$/u, '')} ${r.year}`.trim();
const citeHTML = (keys) => { const l = listed(keys); return l.length ? `<div class="src">Source${l.length > 1 ? 's' : ''} ${l.map((r) => `<a href="${esc(r.url)}" target="_blank" rel="noopener" title="${esc(`${r.title}. ${r.journal}`)}">${esc(short(r))}</a>`).join(' ')}</div>` : ''; };

function note(title, text = '', ms = 3600, src = '') {
  const n = $('#note'); n.innerHTML = `<b>${esc(title)}</b>${esc(text)}${citeHTML(src)}`; n.classList.add('on');
  clearTimeout(noteT); noteT = setTimeout(() => n.classList.remove('on'), ms);
}
// the bars: how far each molecule has pushed you towards every cell you can become from here
const inLine = (k) => (/^[TB] /.test(CELLS[k].name) ? CELLS[k].name : CELLS[k].name.toLowerCase()), aCell = (k) => (/^[AEIOU]/.test(CELLS[k].name) ? 'an ' : 'a ') + inLine(k);
let barsFor = '', cueT = 0;
function renderFates(open, top) {
  const box = $('#fates'); box.hidden = !open; if (!open) { barsFor = ''; return; }
  const ids = IDS.filter((k) => k !== 'ipsc' && (CELLS[k].from || 'ipsc') === fate.cur), next = step();
  if (barsFor !== fate.cur) {
    barsFor = fate.cur; cueT = 0;
    box.innerHTML = ids.map((k) => `<div class="bar" data-k="${k}" style="--b:${CELLS[k].color}"><span>${esc(CELLS[k].name)}</span><i><u></u></i><b></b></div>`).join('') + '<p></p>';
  }
  const best = ids.filter((k) => fate.s[k] >= 0.5).sort((a, b) => fate.s[b] - fate.s[a]).slice(0, 3);
  for (const el of box.querySelectorAll('.bar')) {
    const k = el.dataset.k, v = Math.round(fate.s[k]);
    el.querySelector('u').style.width = v + '%'; el.querySelector('b').textContent = v ? v + '%' : '';
    el.classList.toggle('on', v > 0 || k === next); el.classList.toggle('best', v > 0 && k === top); el.classList.toggle('low', !best.includes(k));
  }
  box.classList.toggle('empty', !best.length);
  if (!best.length) cueT = 0;
  if (performance.now() < cueT) return;
  const k = next || (best.length ? top : null);
  box.querySelector('p').textContent = k ? `For ${aCell(k)}: ${CELLS[k].recipe}.` : fate.cur === 'hsc' ? 'Collect cytokines. Each one pushes you towards an immune cell.' : 'Collect molecules. Each one pushes you towards a cell.';
}
function cue(text) { const p = $('#fates p'); if (!p || $('#fates').hidden) return; p.textContent = text; cueT = performance.now() + 3200; setTimeout(() => { if (performance.now() >= cueT) renderMe(); }, 3300); }
const leader = () => IDS.reduce((a, k) => (fate.s[k] > fate.s[a] ? k : a), 'ipsc');
function renderMe() {
  const C = CELLS[fate.cur], open = !world && (fate.cur === 'ipsc' || fate.cur === 'hsc'), top = leader(), pct = open ? fate.s[top] : 0;
  $('#who').textContent = C.name; $('#face img').src = `assets/cells/${fate.cur}.webp`;
  document.documentElement.style.setProperty('--c', pct ? CELLS[top].color : C.color);
  $('#face .p').style.strokeDasharray = `${open ? pct : 100} 100`;
  const goal = fate.goal && fate.goal !== fate.cur ? CELLS[fate.goal].name : '';
  $('#sub').textContent = world ? world.sub() : goal ? `Next: ${goal}` : pct ? `${Math.round(pct)}% ${inLine(top)}` : C.prey && gate.quiet ? `${fate.done[fate.cur] || 0} ${C.did}` : gate.at && !gate.quiet ? `${WORLDS[fate.cur].signal[0]} signal ${strength()}%` : fate.cur === 'hsc' ? 'Find cytokines' : open ? 'Find molecules' : `${visited.size} of ${PROJECTS.length} found`;
  $('#reset').hidden = fate.cur === 'ipsc' && !pct;
  $('#reset').textContent = world ? 'Stem cell' : 'Reset'; $('#leave').hidden = !world;
  const does = world?.verb; $('#act').hidden = !does; $('#act span').textContent = does || ''; $('#act').style.setProperty('--c', world?.tint || ''); $('#act').classList.toggle('tint', !!world?.tint);
  renderFates(open, top);
}
const linksHTML = (l) => (l?.length ? `<div class="links">${l.map((x) => `<a href="${esc(x.url)}"${x.url.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${esc(x.label)}</a>`).join('')}</div>` : '');
const linksOf = (p) => (p.profile ? (p.id === 'contact' ? [...PROFILE.links].reverse() : PROFILE.links) : p.links);
const moreHTML = (p) => (p.more ? `<details><summary>Details</summary><div class="long">${p.more.map((m) => `<p>${esc(m)}</p>`).join('')}${citeHTML(CITE.projects[p.id])}</div></details>` : '');
const card = $('#card');
function openCard(p) {
  if (cardFor === p) return;
  cardFor = p;
  card.innerHTML = `<button class="x" aria-label="Close"></button><h2>${esc(p.title)}</h2>${p.when ? `<p class="when">${esc(p.when)}</p>` : ''}<p class="sum">${esc(p.summary)}</p>${moreHTML(p)}${linksHTML(linksOf(p))}`;
  card.classList.add('on'); card.inert = false; card.scrollTop = 0;
  if (!visited.has(p.id)) {
    visited.add(p.id); persist(); renderMe();
    Sound.tone(PENTA[3], 0.35, 'triangle', 0.1); Sound.tone(PENTA[5], 0.4, 'triangle', 0.08, 0.08);
    if (visited.size === PROJECTS.length) setTimeout(() => note('You found everything', `All ${PROJECTS.length} landmarks.`, 6000), 900);
  }
}
function closeCard() { if (cardFor) { card.classList.remove('on'); card.inert = true; cardFor = null; } }
card.addEventListener('click', (e) => { if (e.target.closest('.x')) { dismissed = cardFor; closeCard(); $('#scene').focus(); } });

$('#projects .body').innerHTML = Object.entries(ZONES).map(([k, z]) => `<h3 style="--c:${z.color}">${esc(z.name)}</h3>` + PROJECTS.filter((p) => p.zone === k).map((p) => `<article class="row"><h4>${esc(p.id === 'about' ? p.label : p.title)}</h4><p>${esc(p.summary)}</p><button class="go" data-go="${p.id}">Visit</button>${moreHTML(p)}${linksHTML(linksOf(p))}</article>`).join('')).join('');
function renderCells() {
  const grid = (ids) => `<div class="cellgrid">${ids.map((k) => `<button data-cell="${k}" class="${found.has(k) ? '' : 'new'}${k === fate.cur ? ' cur' : ''}${won.has(k) ? ' won' : ''}"><img src="assets/cells/${k}.webp" alt="" loading="lazy"><b>${esc(CELLS[k].name)}</b>${esc(CELLS[k].recipe)}${WORLDS[k] ? `<em>${won.has(k) ? 'World finished' : `World: ${esc(WORLDS[k].name)}`}</em>` : ''}</button>`).join('')}</div>`;
  const again = IDS.filter((k) => won.has(k) && WORLDS[k]);
  $('#cells .body').innerHTML = (again.length ? `<h3 style="--c:#fff">Play a world again</h3><div class="again">${again.map((k) => `<button data-world="${k}" style="--k:${CELLS[k].color}">${esc(WORLDS[k].name)}</button>`).join('')}</div>` : '') + grid(IDS.filter((k) => !CELLS[k].from)) + `<h3 style="--c:#fff">Immune cells, from a blood stem cell</h3>` + grid(IMMUNE);
}
// every statement with its sources, cell by cell, then the full list of what was used for it
function renderSources() {
  const box = $('#sources .body'); if (box.firstChild) return;
  const row = (name, text, keys) => (keys ? `<li>${name ? `<b>${esc(name)}</b> ` : ''}${esc(text)}${citeHTML(keys)}</li>` : '');
  const full = (rows) => { const seen = [...new Set(rows.flatMap((r) => (r[2] || '').split(' ')).filter(Boolean))].map((k) => REFS[k]).sort((a, b) => a.authors.localeCompare(b.authors)); return `<h4>Full references</h4><ul class="refs">${seen.map((r) => `<li>${esc(r.authors)}${r.year ? ` (${r.year})` : ''}. <a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.title)}</a>. ${esc(r.journal)}.</li>`).join('')}</ul>`; };
  const part = (id, color, name, rows) => `<details class="paper" id="src-${id}" style="--c:${color}"><summary>${esc(name)}<span>${rows.length} statement${rows.length > 1 ? 's' : ''}</span></summary><ul class="facts">${rows.map((r) => row(...r)).join('')}</ul>${full(rows)}</details>`;
  const cells = Object.keys(CELLS).map((k) => {
    const w = WORLDS[k], c = CITE.worlds[k], rows = [['Recipe', ...RECIPES[k]]]; if (CELLS[k].fact) rows.push(['', CELLS[k].fact, CITE.fact[k]]);
    if (w) {
      const list = (part) => w[part].flatMap(([key, name, text, , after]) => [[name, text, c[part][key]], ...(after ? [[name, after, c.after[key]]] : []), ...(w.more?.[part]?.[key] ? [[name, w.more[part][key], c.more[part][key]]] : [])]); // the caption, what follows a button, and the details
      rows.push([w.signal[0], w.signal[1], c.signal], [w.parts[0], w.organ, c.organ], ...(w.more?.organ ? [[w.parts[0], w.more.organ, c.more.organ]] : []), ...list('who'), ...list('you'), ...list('job'), ...Object.entries(c.steps).map(([key, keys]) => ['In the game', w.told[key], keys]));
      rows.push(...list('cases'), [w.win[0], w.win[1], c.win]);
    }
    return part(k, CELLS[k].color, w ? `${CELLS[k].name} and its world` : CELLS[k].name, rows);
  });
  const work = PROJECTS.filter((p) => CITE.projects[p.id]).map((p) => [p.title, p.when || '', CITE.projects[p.id]]);
  const film = INTRO.filter((q) => CITE.intro[q.id]).map((q) => ['', q.lines.join(' '), CITE.intro[q.id]]);
  const mols = [...NAMES, ...MOLECULES.flatMap((g) => g.list.map(([name, , text, keys]) => [name, text, keys]))];
  box.innerHTML = cells.join('') + part('intro', '#fff', 'The intro video', film) + part('molecules', '#fff', 'The Molecules menu', mols) + part('projects', '#fff', 'Background to my projects', work);
}

// every molecule in plain words, and where in the game it turns up
function renderMolecules() {
  const box = $('#molecules .body'); if (box.firstChild) { const f = $('#molecules input'); f.value = ''; return f.oninput(); }
  const places = [...Object.values(WORLDS).map((w) => [w.name, wordsOf(w)]), ['recipes', Object.entries(CELLS).map(([k, c]) => `${RECIPES[k]?.[0]}\n${c.fact || ''}`).join('\n')], ['intro video', INTRO.flatMap((q) => q.lines).join('\n')]], makes = Object.fromEntries(Object.values(FACTORS).flat().map((f) => [f.name, Object.keys(f.fx).map((k) => CELLS[k].name)]));
  const line = (label, l) => (l.length ? `<p class="at"><b>${label}</b> ${esc(l.join(', '))}</p>` : '');
  const entry = (m) => { const re = finder(m); return `<li><h4>${esc(m[0])}</h4>${m[1] ? `<p class="full">${esc(m[1])}</p>` : ''}<p>${esc(m[2])}</p>${line('Helps to make:', makes[m[0]] || [])}${line('Named in:', places.filter((w) => re.test(w[1])).map((w) => w[0]))}${citeHTML(m[3])}</li>`; };
  const part = (color, name, list, word) => `<details class="paper" style="--c:${color}"><summary>${esc(name)}<span>${list.length}<i> ${word}</i></span></summary><ul class="mols">${list.map(entry).join('')}</ul></details>`;
  box.innerHTML = part('#fff', 'How to read the names', NAMES.map(([name, text, keys]) => [name, '', text, keys, '(?!)']), 'hints') + MOLECULES.map((g) => part(g.color, g.name, g.list, 'molecules')).join('');
  const field = $('#molecules input'), hits = $('#molecules .hits'), plain = (t) => t.normalize('NFKC').toLowerCase().replace(/[αβγδ]/g, (c) => ({ α: 'alpha', β: 'beta', γ: 'gamma', δ: 'delta' }[c])).replace(/[ao]e/g, 'e').replace(/tumour/g, 'tumor').replace(/sulph/g, 'sulf').replace(/[^a-z0-9+]/g, ''); // "tgf beta" finds TGF-β, "hemoglobin" haemoglobin and "Na+" sodium
  const groups = [...box.children].map((g) => [g, [...g.querySelectorAll('li')].map((li) => [li, plain([...li.querySelectorAll('h4,.full')].map((n) => n.textContent).join(' ')), plain(li.querySelector('p:not(.full):not(.at)').textContent)])]);
  const first = () => groups.forEach(([g, l]) => { g.hidden = g.open = false; l.forEach(([li]) => { li.hidden = false; }); });
  field.oninput = () => {
    const q = plain(field.value); box.classList.toggle('found', !!q); if (!q) { hits.textContent = ''; return first(); }
    const named = groups.some(([, l]) => l.some((x) => x[1].includes(q))); let n = 0; // the names first, the explanations only if no name fits
    for (const [g, l] of groups) { let any = 0; for (const x of l) { const ok = x[named ? 1 : 2].includes(q); x[0].hidden = !ok; any += ok; } g.hidden = !any; g.open = !!any; n += any; }
    hits.textContent = n ? `${n} found` : 'Nothing found. Try a shorter piece of the name.';
  };
  first();
}

const anyDialog = () => !!document.querySelector('dialog[open]');
const outside = (e) => { const r = e.target.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };
function openDialog(id, at) {
  document.querySelectorAll('dialog[open]').forEach((d) => d.close()); if (id === 'cells') renderCells(); if (id === 'sources') renderSources(); if (id === 'molecules') renderMolecules(); keys.clear(); $('#' + id).showModal(); $('#' + id).scrollTop = 0;
  const el = at && $('#src-' + at); if (el) { el.open = true; el.scrollIntoView({ block: 'start' }); }
}
document.addEventListener('click', (e) => {
  const o = e.target.closest('[data-open]'); if (o) return openDialog(o.dataset.open, o.dataset.at);
  if (e.target.closest('[data-close]') || (e.target.tagName === 'DIALOG' && outside(e))) return e.target.closest('dialog').close();
  const go = e.target.closest('[data-go]'); if (go) { go.closest('dialog').close(); if (ready) { start(); swimTo(PROJECTS.find((p) => p.id === go.dataset.go)); } return; }
  const w = e.target.closest('[data-world]'); if (w) { w.closest('dialog').close(); if (ready) { start(); replay(w.dataset.world); } return; }
  const c = e.target.closest('[data-cell]'); if (c) { c.closest('dialog').close(); if (ready) { start(); setGoal(c.dataset.cell); } }
});
document.querySelectorAll('dialog').forEach((d) => d.addEventListener('close', () => started && !anyDialog() && $('#scene').focus()));
$('#hud').addEventListener('click', (e) => { if (e.detail && started && !anyDialog()) $('#scene').focus(); });
$('#sound').onclick = () => { const on = !Sound.on; if (on) Sound.init(); Sound.set(on); $('#sound').setAttribute('aria-pressed', on); };

// ───────────────────────── renderer
const canvas = $('#scene');
let ready = false, renderer;
const keys = new Set();
const fail = (msg) => { $('#play').textContent = msg; $('#play').disabled = false; $('#play').onclick = () => openDialog('projects'); };
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); }
catch (e) { fail('Show the projects'); throw e; }
let sharp = true;
const pixelRatio = () => Math.min(devicePixelRatio || 1, sharp ? (coarse ? 1.5 : 1.75) : 1);
renderer.setPixelRatio(pixelRatio()); renderer.setSize(innerWidth, innerHeight); renderer.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene(); scene.background = new THREE.Color(INK);
const camera = new THREE.PerspectiveCamera(34, innerWidth / innerHeight, 1, 420);
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(innerWidth, innerHeight, { type: THREE.HalfFloatType, samples: coarse ? 2 : 4 }));
const view = new RenderPass(scene, camera); composer.addPass(view); composer.addPass(new Bloom());

// ───────────────────────── models
function tune(mesh) {
  // undo the compression, so one unit is one unit everywhere
  const g = mesh.geometry.clone();
  for (const k of ['position', 'normal']) { const a = g.attributes[k], f = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) f.set([a.getX(i), a.getY(i), a.getZ(i)], i * 3); g.setAttribute(k, new THREE.BufferAttribute(f, 3)); }
  mesh.updateMatrix(); g.applyMatrix4(mesh.matrix); mesh.geometry = g; mesh.position.set(0, 0, 0); mesh.quaternion.identity(); mesh.scale.set(1, 1, 1);
  const [kind, hex] = mesh.material.name.split('|'); Object.assign(mesh.userData, { kind, hex }); // which stain it gets, see neon.js
  return mesh;
}

// ───────────────────────── load
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
let cellsG, marksG, propsG;
try {
  [cellsG, marksG, propsG] = await Promise.all(['cells', 'landmarks', 'props'].map((n) => loader.loadAsync(`assets/${n}.glb`)));
  await Promise.race([document.fonts.load('400 150px Audiowide'), new Promise((r) => setTimeout(r, 2500))]).catch(() => {});
} catch (e) { fail('Show the projects'); throw e; }
for (const g of [cellsG, marksG, propsG]) { const ms = []; g.scene.traverse((o) => o.isMesh && ms.push(o)); ms.forEach(tune); }
// several objects of one model: collect geometry and material by name
const prop = (name) => { const o = propsG.scene.getObjectByName(name); return o.isMesh ? [o] : o.children.filter((c) => c.isMesh); };
function instanced(name, n, look) { // look: a material, or a function from the Blender colour to one
  const parts = prop(name).map((o) => { const m = new THREE.InstancedMesh(name === 'prop_nucleus' ? new THREE.IcosahedronGeometry(1, 3) : o.geometry, typeof look === 'function' ? look(o.userData.hex) : look, n); m.frustumCulled = false; scene.add(m); return m; });
  return { parts, set(i, m) { for (const p of parts) p.setMatrixAt(i, m); }, color(i, c) { for (const p of parts) p.setColorAt(i, c); }, dirty(c) { for (const p of parts) { p.instanceMatrix.needsUpdate = true; if (c && p.instanceColor) p.instanceColor.needsUpdate = true; } } };
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = V(), _p = V(), _e = new THREE.Euler(), _c = new THREE.Color(), UP = V(0, 1, 0);
const place = (x, y, z, ry = 0, s = 1, rx = 0, rz = 0) => _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), typeof s === 'number' ? _s.setScalar(s) : _s.copy(s));

// ───────────────────────── ground
const back = backdrop(scene, WORLD_R, { coarse, rand: R });
const zoneAt = Object.keys(ZONES).map((k) => { const ps = PROJECTS.filter((p) => p.zone === k && !p.pos), a = Math.atan2(ps.reduce((s, p) => s + p.z, 0), ps.reduce((s, p) => s + p.x, 0)); return { ...ZONES[k], x: Math.cos(a) * 36, z: Math.sin(a) * 36 }; });
zoneAt.forEach((z) => floorText(scene, z.name, z.x, z.z, { color: z.color, opacity: 0.26 }));
floorText(scene, PROFILE.role, 0, 0.8, { size: 1.15, color: '#c9d0ff', opacity: 0.5 });

// ───────────────────────── the way out: a gap in the wall of cells (wall.js) that leads to your cell's own world. A signal shows where it is
const gate = { at: null, id: '', quiet: false, armed: false, wait: 0, beat: 0, best: 0, lost: 0, level: 0, glow: pool('#ffffff'), label: document.createElement('div'), name: document.createElement('div') };
gate.glow.visible = false; scene.add(gate.glow); gate.label.className = 'lm gate'; gate.name.className = 'pick sig-name'; $('#labels').append(gate.label, gate.name);
const reach = () => (gate.at ? Math.hypot(P.x - gate.at.x, P.z - gate.at.z) : 1e9), strength = () => Math.round(clamp(Math.exp(-(reach() - 5) / 42), 0.03, 1) * 100); // how much of the signal you sense here
function setGate(id) { // no id, or a cell without a world: the wall is closed
  gate.at = null; gate.id = id; gate.quiet = false; gate.glow.visible = false; wall.gap = null; const w = WORLDS[id]; if (!w) return;
  const a = wall.between(Math.atan2(P.z, P.x) + (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.35)), r = wall.inner - 1.2; gate.at = { a, x: Math.cos(a) * r, z: Math.sin(a) * r }; wall.gap = a; // not right in front of you, so there is something to find
  Object.assign(gate, { armed: false, wait: 2.5, beat: 0, lost: 0, best: reach(), level: 0 }); signal.color(CELLS[id].color);
  gate.label.textContent = w.name; gate.name.textContent = w.signal[0]; gate.glow.position.set(gate.at.x, 0.07, gate.at.z); gate.glow.scale.setScalar(1.7); gate.glow.material.uniforms.uC.value.set(CELLS[id].color); gate.glow.visible = true; worlds.load(id).catch(() => {}); // its code is there before you are
}
function updateGate(dt, t) {
  wall.wide = lerp(wall.wide, gate.at ? 1.15 + squeeze * P.radius * 0.35 : 0, ease(5, dt)); wall.update(dt); signal.update(dt, t, gate.at, P, gate.at && started ? (gate.quiet ? 0.35 : 1) : 0);
  const g = gate.at; screen(gate.label, 0, 0, 0, 0); if (!g) return screen(gate.name, 0, 0, 0, 0); const d = reach();
  if ((gate.beat -= dt) < 0) { gate.beat = 1.75; if (d < 50) ring(g.x, g.z, CELLS[gate.id].color, 6, 0.8); }
  if (started && !warp) screen(gate.label, Math.cos(g.a) * WORLD_R, 6.6, Math.sin(g.a) * WORLD_R, clamp(2.4 - d / 26, 0, 1));
  const q = started && !warp && !gate.quiet && d > 13 && signal.ahead(g, d - 7.5); if (q) screen(gate.name, q[0], 3.4, q[1], 0.95); else screen(gate.name, 0, 0, 0, 0); // the name of the signal, in the stream just ahead of you
  if (d > 10 || (gate.wait -= dt) <= 0) gate.armed = true;
  if (d < gate.best - 4) { gate.best = d; gate.lost = 0; } else if (started && !warp && !cardFor && !anyDialog()) gate.lost += dt; // the arrow only helps when you lose the trail
  const n = Math.floor(strength() / 7); if (n !== gate.level) { if (n > gate.level && gate.level && !gate.quiet) Sound.tone(PENTA[n % PENTA.length] * (n > 5 ? 2 : 1), 0.16, 'sine', 0.05); gate.level = n; renderMe(); }
}
// the wall holds, except in the gap: there you get thin and slip through
let squeeze = 0, leaning = 0, hinted = -99;
function atWall(dt, t, ix, iz) {
  const rr = Math.hypot(P.x, P.z), a = Math.atan2(P.z, P.x), nx = Math.cos(a), nz = Math.sin(a), lim = wall.inner - P.radius * 0.85, out = ix * nx + iz * nz, d = gate.at ? turnTo(a, gate.at.a) * rr : 1e9; let thin = 0;
  if (rr > lim && gate.at && gate.armed && Math.abs(d) < 2.6) {
    thin = clamp((rr - lim) / 2, 0, 1); const b = a - (d / rr) * ease(8, dt), slow = Math.exp(-3.2 * thin * dt), deep = Math.min(rr, wall.outer + 4); P.x = Math.cos(b) * deep; P.z = Math.sin(b) * deep; P.vx *= slow; P.vz *= slow;
    if (out > -0.2) { P.vx += nx * 34 * dt; P.vz += nz * 34 * dt; } P.heading = angLerp(P.heading, -a, ease(9, dt)); if (squeeze < 0.05 && thin > 0.05) Sound.tone(190, 0.5, 'sine', 0.14, 0, 2.2);
    if (rr > wall.outer + P.radius * 0.5) enter(gate.id);
  } else if (rr > lim) {
    P.x = nx * lim; P.z = nz * lim; const v = P.vx * nx + P.vz * nz; if (v > 0) { P.vx -= v * nx * 1.15; P.vz -= v * nz * 1.15; } wall.press(a, clamp(v * 0.14 + Math.max(0, out) * 0.7, 0, 1.6)); if (v > 7) { sqv += v * 0.35; Sound.tone(130, 0.14, 'sine', 0.1, 0, 0.7); }
    if (out > 0.35) {
      leaning += dt; sq = Math.max(sq, 0.1);
      if (fate.cur === 'ipsc') { push('chondro', 16 * dt); if ((shear += dt) > 0.3) { shear = 0; renderMe(); cue('Pressure pushes you towards a cartilage cell.'); } }
      else if (leaning > 0.5 && t - hinted > 9 && gate.at) { hinted = t; note('The cells hold tight here', `Follow ${WORLDS[gate.id].signal[0]} to the gap.`, 3000); }
    }
  }
  if (rr < lim - 0.5 || out <= 0) leaning = 0;
  squeeze = lerp(squeeze, thin, ease(9, dt));
}
const drift = Array.from({ length: 90 }, () => ({ a: R(0, TAU), r: R(WORLD_R + 7, WORLD_R + 48), y: R(0.6, 3), s: R(1.6, 3), w: R(0.2, 0.7), p: R(0, TAU) }));
const bloodLook = stain('#ff3d5a', { solid: true, fill: 0.09, rim: 1, pow: 1.8, edge: 0.25 }), bloodI = instanced('prop_rbc', drift.length, bloodLook);

// ───────────────────────── neighbours
const neighbours = [];
{
  const LET = { x: 27, z0: -24, z1: 2 };
  const clear = (x, z, r) => !PROJECTS.some((p) => Math.hypot(x - p.x, z - p.z) < 9 + r) && !(Math.abs(x) < LET.x && z > LET.z0 && z < LET.z1) && Math.hypot(x, z - 9) > 9 + r && !zoneAt.some((q) => Math.hypot(x - q.x, z - q.z) < 9 + r);
  const hubs = Array.from({ length: 30 }, () => { const r = Math.sqrt(rng()) * (WORLD_R - 10), a = R(0, TAU); return [r * Math.cos(a), r * Math.sin(a)]; });
  let tries = 0; const want = coarse ? 210 : 300;
  while (neighbours.length < want && tries++ < 40000) {
    const r = R(1.2, 2.2); let x, z;
    if (rng() < 0.72) { const h = hubs[Math.floor(rng() * hubs.length)]; x = h[0] + R(-1, 1) * R(0, 10); z = h[1] + R(-1, 1) * R(0, 10); }
    else { const q = Math.sqrt(rng()) * (WORLD_R - 7), a = R(0, TAU); x = q * Math.cos(a); z = q * Math.sin(a); }
    if (Math.hypot(x, z) > WORLD_R - 6 - r || !clear(x, z, r) || neighbours.some((c) => Math.hypot(c.hx - x, c.hz - z) < c.r + r + 0.15)) continue;
    neighbours.push({ hx: x, hz: z, ox: 0, oz: 0, vx: 0, vz: 0, r, rot: R(0, TAU), q: 0, glow: 0, state: '', tag: 0, into: 0, dead: 0 });
  }
}
const nbI = instanced('prop_tissue', neighbours.length, stain('#ffffff', { fill: 0.02, rim: 0.8, pow: 2.5, wob: 0.14 })), nuI = instanced('prop_nucleus', neighbours.length, stain('#ffffff', { fill: 0.6, rim: 0.35, pow: 1.6, marker: '#4a5cff' }));
const PALE = ['#46ff8f', '#46ff8f', '#ff5ce1', '#2ff5d0', '#ff8f3d', '#ab8cff'].map((c) => new THREE.Color(c)), NUCC = new THREE.Color('#3f6dff'), STAIN = { infected: ['#d4ff1f', '#ff3050'], dying: ['#c9d2ff', '#f2f6ff'], tagged: ['#ffb52e', '#ff3050'] };
neighbours.forEach((c) => { c.col = PALE[Math.floor(rng() ** 1.5 * PALE.length)].clone().multiplyScalar(R(0.4, 0.75)); });
function putNeighbour(i) {
  const c = neighbours[i], sick = c.state === 'dying', k = (1 - c.dead) * (1 - c.into) * (sick ? 0.74 : 1), n = sick ? 0.7 : 1, sq = 1 - Math.min(0.25, Math.hypot(c.ox, c.oz) * 0.09), x = c.hx + c.ox, z = c.hz + c.oz;
  place(x, c.r * 0.62, z, c.rot, _s.set(c.r * sq * k, c.r * 0.78 * k * (2 - sq), c.r * k).clone()); nbI.set(i, _m);
  place(x, c.r * 0.6, z, c.rot, _s.set(c.r * 0.46 * k * n, c.r * 0.4 * k * n, c.r * 0.46 * k * n).clone()); nuI.set(i, _m);
}
const lit = (c, glow) => c.multiplyScalar(1 + GLOW * glow * glow), litBy = (c, col) => lit(typeof col === 'string' ? _c.set(col) : _c.copy(col), c.glow);
const tintNeighbour = (i) => { const c = neighbours[i], s = STAIN[c.tag ? 'tagged' : c.state]; nbI.color(i, litBy(c, s ? s[0] : c.col)); nuI.color(i, litBy(c, s ? s[1] : NUCC)); };
// Work for the immune cells. Infected cells show viral protein; dying cells shrink, bleb and condense their nucleus.
const targets = Array.from({ length: 20 }, (_, slot) => ({ slot, state: slot % 2 ? 'dying' : 'infected', i: -1, wait: 0 }));
const BLEBS = 8, blebI = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), stain('#aab4e8', { fill: 0.05, rim: 0.9, pow: 2 }), (targets.length / 2) * BLEBS); blebI.frustumCulled = false; scene.add(blebI);
function fallIll(q) {
  for (let k = 0; k < 80; k++) { const i = Math.floor(rng() * neighbours.length), c = neighbours[i]; if (c.state || c.dead || Math.hypot(c.hx - P.x, c.hz - P.z) < 14) continue; c.state = q.state; q.i = i; tintNeighbour(i); putNeighbour(i); nbI.dirty(true); nuI.dirty(true); return; }
}

// ───────────────────────── her name, in tiny cells you can swim through
const beads = (() => {
  const pts = [], pal = ['#58b8ff', '#ff5ce1', '#46ff8f', '#ffe14f', '#ff8f3d', '#ab8cff', '#2ff5d0'], H = 200, gap = 9;
  const c = document.createElement('canvas'), k = c.getContext('2d', { willReadFrequently: true }), font = '400 150px Audiowide, "Arial Black", sans-serif';
  PROFILE.name.toUpperCase().split(' ').forEach((word, row) => {
    k.font = font; const w = Math.ceil(k.measureText(word).width); c.width = w + 20; c.height = H; k.font = font; k.fillStyle = '#fff'; k.textBaseline = 'middle'; k.fillText(word, 10, H / 2 + 6);
    const px = k.getImageData(0, 0, c.width, H).data, S = 44 / w, ends = [...word].map((_, i) => 10 + k.measureText(word.slice(0, i + 1)).width);
    for (let y = 0; y < H; y += gap) for (let x = (y / gap) % 2 ? gap / 2 : 0; x < c.width; x += gap) {
      if (px[(y * c.width + Math.floor(x)) * 4 + 3] < 140) continue; const letter = Math.max(0, ends.findIndex((e) => x < e));
      pts.push({ hx: (x - c.width / 2) * S, hz: -16.5 + row * 10 + (y - H / 2) * S, ox: 0, oy: 0, oz: 0, vx: 0, vy: 0, vz: 0, glow: 0, letter, col: new THREE.Color(pal[(letter + row * 3) % pal.length]).multiplyScalar(R(0.75, 1.05)) });
    }
  });
  const mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), stain('#ffffff', { fill: 0.16, rim: 0.95, pow: 1.8 }), pts.length); mesh.frustumCulled = false; scene.add(mesh);
  const put = (b, i) => mesh.setMatrixAt(i, place(b.hx + b.ox, 0.3 + b.oy, b.hz + b.oz, 0, 0.27));
  pts.forEach((b, i) => { mesh.setColorAt(i, b.col); put(b, i); });
  return { pts, mesh, put, rang: 0 };
})();
function updateBeads(dt) {
  const pr = P.radius + 0.3; let moved = false, tinted = false; beads.rang -= dt;
  if (Math.abs(P.z + 11.5) < 12 && Math.abs(P.x) < 28) for (const b of beads.pts) {
    const dx = b.hx + b.ox - P.x, dz = b.hz + b.oz - P.z, d = Math.hypot(dx, dz) || 0.01; if (d > pr) continue; b.glow = 1;
    const sp = 4 + P.speed * 0.6; b.vx += (dx / d) * sp + P.vx * 0.4; b.vz += (dz / d) * sp + P.vz * 0.4; b.vy += 2 + P.speed * 0.25; b.ox += (dx / d) * (pr - d); b.oz += (dz / d) * (pr - d);
    if (beads.rang <= 0) { beads.rang = 0.12; Sound.tone(PENTA[b.letter % PENTA.length], 0.12, 'sine', 0.05); }
  }
  beads.pts.forEach((b, i) => {
    if (b.glow) { b.glow = Math.max(0, b.glow - dt / FADE); beads.mesh.setColorAt(i, lit(_c.copy(b.col), b.glow)); tinted = true; }
    if (!(b.ox || b.oy || b.oz || b.vx || b.vy || b.vz)) return; moved = true;
    b.vy -= 22 * dt; b.oy += b.vy * dt; if (b.oy < 0) { b.oy = 0; b.vy *= -0.35; if (Math.abs(b.vy) < 0.4) b.vy = 0; }
    const low = b.oy < 0.05, k = low ? 3.2 : 0.6, damp = low ? 2.6 : 0.4; b.vx += (-k * b.ox - damp * b.vx) * dt; b.vz += (-k * b.oz - damp * b.vz) * dt; b.ox += b.vx * dt; b.oz += b.vz * dt;
    if (Math.abs(b.ox) + Math.abs(b.oz) + b.oy + Math.abs(b.vx) + Math.abs(b.vz) + Math.abs(b.vy) < 0.004) b.ox = b.oy = b.oz = b.vx = b.vy = b.vz = 0;
    beads.put(b, i);
  });
  if (moved) beads.mesh.instanceMatrix.needsUpdate = true;
  if (tinted) beads.mesh.instanceColor.needsUpdate = true;
}

// ───────────────────────── landmarks
const stations = PROJECTS.map((p) => {
  const g = new THREE.Group(); g.position.set(p.x, 0, p.z); scene.add(g);
  const glow = disc(p.color); g.add(glow);
  const o = marksG.scene.getObjectByName('lm_' + p.model); o.removeFromParent(); o.position.set(0, 0.1, 0); g.add(o);
  o.traverse((m) => { if (!m.isMesh) return; const { kind, hex } = m.userData, n = neon(hex, p.color); m.material = kind === 'glass' ? stain(n.color, { fill: 0.03, rim: 0.8, pow: 2 }) : stain(n.color, { solid: true, fill: n.fill, rim: 0.75, pow: 1.9, edge: 0.85 }); });
  // fits inside its ring
  const b = new THREE.Box3().setFromObject(o), w = Math.max(b.max.x - b.min.x, b.max.z - b.min.z); if (w > 9.6) o.scale.setScalar(9.6 / w);
  const part = (n) => o.getObjectByName(`${p.model}_${n}`), top = (b.max.y - b.min.y) * o.scale.x;
  const label = document.createElement('div'); label.className = 'lm'; label.textContent = p.label; $('#labels').append(label);
  return { p, g, o, glow, part, anim: ANIM(p.model, part, o), label, top: top + 1.2, pop: 0, near: 0 };
});
function ANIM(model, part, o) {
  switch (model) {
    case 'helix': { const s = part('spin'); return (t) => { s.rotation.y = t * 0.5; }; }
    case 'fluidfm': { const b = part('beam'), c = part('cell'), y = c.position.y; return (t) => { const s = (t % 6) / 6, up = s < 0.25 ? 0 : s < 0.7 ? (s - 0.25) / 0.45 : Math.max(0, 1 - (s - 0.7) / 0.12), held = s > 0.25 && s < 0.7; b.rotation.z = up * 0.28; const st = held ? Math.min(up, 0.45) : 0; c.position.y = y + (held && up > 0.45 ? (up - 0.45) * 2 : 0); c.scale.set(1 - st * 0.45, 1 + st * 0.9, 1 - st * 0.45); }; }
    case 'plate': { const q = part('pipette'), x = q.position.x, y = q.position.y; return (t) => { const s = t * 0.8, k = Math.floor(s), f = s - k; q.position.x = x + ((k % 5) + (f > 0.6 ? (f - 0.6) / 0.4 : 0)) * -0.68 + 1; q.position.y = y + 0.5 - Math.sin(Math.min(1, f / 0.6) * Math.PI) * 0.5; }; }
    case 'organoid': { const s = part('spin'), y = s.position.y; return (t) => { s.rotation.y = t * 0.3; s.position.y = y + Math.sin(t * 1.2) * 0.15; }; }
    case 'robot': { const b = part('body'), q = o.getObjectByName('robot_prop'), y = b.position.y; return (t) => { b.position.y = y + Math.sin(t * 1.3) * 0.3; b.rotation.y = Math.sin(t * 0.35) * 0.6; b.rotation.z = Math.sin(t * 0.9) * 0.06; q.rotation.x = t * 9; }; }
    case 'rheometer': { const s = part('top'); return (t) => { s.rotation.y = Math.sin(t * 2) * 0.6; }; }
    case 'zstack': { const s = [0, 1, 2, 3].map((i) => part('slab' + i)), y = s.map((a) => a.position.y); return (t) => s.forEach((a, i) => { a.position.y = y[i] + Math.max(0, Math.sin(t * 1.4 - i * 0.9)) * 0.28; }); }
    case 'radar': { const s = part('dish'); return (t) => { s.rotation.y = t * 0.8; }; }
    case 'trophy': { const s = part('spin'); return (t) => { s.rotation.y = Math.sin(t * 0.8) * 0.7; }; }
    case 'book': { const s = part('pen'), x = s.position.x, z = s.position.z; return (t) => { s.position.x = x + Math.sin(t * 2.2) * 0.55; s.position.z = z + Math.sin(t * 6) * 0.08; }; }
    case 'golgi': { const s = part('mail'), y = s.position.y; return (t) => { s.position.y = y + Math.sin(t * 1.8) * 0.3; s.rotation.z = Math.sin(t * 1.3) * 0.08; }; }
    case 'vessel': { // blood running through
      const n = 14, m = new THREE.InstancedMesh(prop('prop_rbc')[0].geometry, bloodLook, n), f = Array.from({ length: n }, () => [R(0, 1), R(-0.7, 0.7), R(-0.6, 0.6), R(0, TAU)]); m.frustumCulled = false; o.add(m);
      return (t) => { f.forEach(([u, y, z, p], i) => { const k = (u + t * 0.09) % 1; m.setMatrixAt(i, place(-4.3 + k * 8.6, 1.7 + y, z, p, Math.min(1, k * 12, (1 - k) * 12), t + p, p)); }); m.instanceMatrix.needsUpdate = true; };
    }
    default: return null;
  }
}

// ───────────────────────── pickups
const MOLN = 64, mols = [], molI = instanced('prop_factor', MOLN, stain('#ffffff', { fill: 0.1, rim: 1.25, pow: 1.5 }));
const lead = (f) => Object.entries(f.fx).sort((a, b) => b[1] - a[1])[0][0];
let stock = 'ipsc';
function molSpot(near) {
  for (let k = 0; k < 60; k++) {
    const a = R(0, TAU), r = near ? R(9, 22) : Math.sqrt(rng()) * (WORLD_R - 9), x = Math.cos(a) * r, z = (near ? 10 : 0) + Math.sin(a) * r;
    if (PROJECTS.some((p) => Math.hypot(x - p.x, z - p.z) < 9.5) || (Math.abs(x) < 26 && z > -24 && z < 0)) continue;
    return [x, z];
  }
  return [0, 20];
}
for (let i = 0; i < MOLN; i++) { const [x, z] = molSpot(i < 10); mols.push({ i, x, z, vx: 0, vz: 0, ph: R(0, TAU), s: 1, on: true, wait: 0 }); }
function restock(kind) { stock = kind; mols.forEach((m) => { m.f = FACTORS[kind][m.i % FACTORS[kind].length]; m.k = lead(m.f); m.s = 0; molI.color(m.i, _c.set(CELLS[m.k].color)); }); molI.dirty(true); }
restock('ipsc');

// ───────────────────────── antibodies
const SHOTS = 36, shotI = instanced('prop_antibody', SHOTS, stain('#ffd75e', { fill: 0.9, rim: 0.6 })), shots = Array.from({ length: SHOTS }, () => ({ t: 0 }));

// ───────────────────────── blobs and rings for effects
const FXN = 220, fxI = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.2, 1), stain('#ffffff', { fill: 0.5, rim: 0.9, pow: 1.6 }), FXN), fx = Array.from({ length: FXN }, () => ({ t: 0 })); let fxH = 0;
fxI.frustumCulled = false; for (let i = 0; i < FXN; i++) { fxI.setColorAt(i, _c.set('#fff')); fxI.setMatrixAt(i, _m.makeScale(0, 0, 0)); } scene.add(fxI);
function burst(x, y, z, color, n = 16, sp = 8) {
  for (let k = 0; k < n; k++) { const i = fxH; fxH = (fxH + 1) % FXN; const a = Math.random() * TAU, v = sp * (0.35 + Math.random() * 0.75); fx[i] = { x, y, z, vx: Math.cos(a) * v, vy: 3 + Math.random() * sp * 0.8, vz: Math.sin(a) * v, t: 1, d: 0.9 + Math.random() * 0.8, s: 0.6 + Math.random() * 1.2 }; fxI.setColorAt(i, _c.set(k % 4 ? color : '#ffffff')); }
  fxI.instanceColor.needsUpdate = true;
}
const bands = [new THREE.RingGeometry(0.86, 1, 64), new THREE.RingGeometry(0.965, 1, 96)]; // wide waves get a thin line
const rings = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(bands[0], light('#ffffff', 0)); m.rotation.x = -Math.PI / 2; m.position.y = 0.12; m.userData.t = 1; scene.add(m); return m; }); let ringH = 0;
function ring(x, z, color, size = 6, sp = 1.6) { const r = rings[ringH]; ringH = (ringH + 1) % rings.length; r.geometry = bands[+(size > 12.5)]; r.position.x = x; r.position.z = z; r.material.color.set(color); r.userData = { t: 0, size, sp }; }
// arrow to the next molecule you need, or to the nearest cell that needs you
const arrow = (() => { const s = new THREE.Shape(); s.moveTo(1.1, 0); s.lineTo(-0.5, 0.75); s.lineTo(-0.15, 0); s.lineTo(-0.5, -0.75); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.18, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 3 }), light('#ffffff', 0.85)); m.rotation.x = -Math.PI / 2; const g = new THREE.Group(); g.add(m); g.visible = false; scene.add(g); return g; })();

// ───────────────────────── you
const P = { x: 0, z: 9, vx: 0, vz: 0, heading: -Math.PI / 2, speed: 0, radius: 1.6 };
const player = new THREE.Group(), body = new THREE.Group(), halo = pool('#ffffff'); player.add(body, halo); scene.add(player);
const rig = {};
for (const id of IDS) {
  const g = cellsG.scene.getObjectByName('cell_' + id); g.removeFromParent(); g.position.set(0, 0, 0); g.updateMatrixWorld(true);
  const skin = dressCell(id, CELLS[id].color, g); g.visible = id === 'ipsc'; body.add(g); rig[id] = { g, skin, low: new THREE.Box3().setFromObject(g).min.y };
}
const cloneCell = (id) => { const g = rig[id].g.clone(true), mats = []; g.visible = true; dressCell(id, CELLS[id].color, g); g.traverse((o) => o.isMesh && mats.push(o.material)); return { g, mats, low: rig[id].low }; };
const wall = makeWall({ scene, R0: WORLD_R, cloneCell, coarse, clamp, ease }), signal = makeSignal({ scene, coarse, lerp, ease }); wall.become('ipsc', 0, true);
let morph = 1, morphTo = 'ipsc', shown = 'ipsc', sq = 0, sqv = 0, flash = 0, grow = 1, here = 1; // here: 0 when a disease leaves you out
function setMorph(id) { morphTo = id; morph = 0; }

// ───────────────────────── becoming something
function commit(k) {
  const C = CELLS[k], first = !found.has(k); fate.cur = k; clearScores(); found.add(k); persist(); setMorph(k); if (!(k === 'hsc' && CELLS[fate.goal]?.from)) fate.goal = null;
  burst(P.x, 2.5, P.z, C.color, 44, 13); ring(P.x, P.z, C.color, 13); flash = 0.7;
  [0, 2, 4, 6].forEach((n, i) => Sound.tone(PENTA[n] * 0.5, 0.9, 'triangle', 0.12, i * 0.09));
  note(C.name, C.fact, first ? 6000 : 4200, CITE.fact[k]);
  if (k === 'hsc') restock('hsc');
  hinted = TIME.value + 8; wall.become(k, Math.atan2(P.z, P.x)); setGate(k); if (gate.at) { const [name, text] = WORLDS[k].signal; setTimeout(() => { if (gate.id === k && !world && !warp) note(`Follow ${name}`, `${text} Swim to where there is more of it, and through the gap in the wall.`, 9000, CITE.worlds[k].signal); }, first ? 6100 : 4300); }
  if (first && found.size === IDS.length) setTimeout(() => note('You found all 14 cells', '', 6000), 5000);
  renderMe();
}
function push(k, v) { const to = step(); if (to && k !== to) return; if (!(k in fate.s) || (CELLS[k].from || 'ipsc') !== fate.cur) return; fate.s[k] = clamp(fate.s[k] + v, 0, 100); if (fate.s[k] >= 100) commit(k); }
function collect(m) {
  lesson.took(m.f.name, CELLS[m.k].name);
  m.on = false; m.wait = R(6, 12); const c = CELLS[m.k].color;
  burst(m.x, 1.6, m.z, c, 12, 7); pop(m.f.name, c); flash = Math.max(flash, 0.3); sqv += 4;
  const n = PENTA[IDS.indexOf(m.k) % PENTA.length]; Sound.tone(n, 0.22, 'sine', 0.15); Sound.tone(n * 2, 0.18, 'sine', 0.05, 0.04);
  if (fate.cur === stock) { const was = fate.cur; if (!fate.goal) for (const k of IDS) if (!m.f.fx[k]) fate.s[k] = Math.max(0, fate.s[k] - 4); for (const [k, v] of Object.entries(m.f.fx).sort((a, b) => b[1] - a[1])) { push(k, v); if (fate.cur !== was) break; }
    const to = Object.keys(m.f.fx).filter((k) => !step() || k === step()); if (fate.cur === was && to.length) cue(`${m.f.name} pushes you towards ${to.map(aCell).join(' and ')}.`); }
  renderMe();
}
// press on your own cell and it is squeezed. A stem cell under pressure turns into a cartilage cell
let hug = null, hugged = 0;
const onMe = (x, y) => { const [a, b] = point(P.x, 1, P.z), r = Math.abs(point(P.x + P.radius * 1.15, 1, P.z)[0] - a); return Math.hypot(x - a, y - b) < Math.max(r, coarse ? 34 : 18); };
function pressure(v) {
  if (fate.cur !== 'ipsc') return; const was = fate.s.chondro; push('chondro', v);
  if (fate.cur === 'chondro') { hug = null; return lesson.stop(); } if (fate.s.chondro > was && TIME.value - hugged > 0.2) { hugged = TIME.value; renderMe(); cue('Pressure pushes you towards a cartilage cell.'); }
}
function hugMe(x, y) { hug = { x, y }; hugged = -9; autopilot = null; ring(P.x, P.z, fate.cur === 'ipsc' ? CELLS.chondro.color : '#ffffff', 4.5); Sound.tone(150, 0.25, 'sine', 0.14, 0, 0.7); pressure(10); }
function reset(quiet) {
  if (later(() => reset(quiet))) return;
  if (world) return leave(() => { Object.assign(P, { x: 0, z: 9 }); revert(quiet); }); // back to the middle, where the molecules are
  revert(quiet);
}
function revert(quiet) {
  if (fate.cur === 'ipsc' && !fate.s[leader()]) { sqv += 6; return; }
  const was = fate.cur; fate.cur = 'ipsc'; clearScores(); setGate(''); wall.become('ipsc', Math.atan2(P.z, P.x)); if (stock !== 'ipsc') restock('ipsc');
  if (was !== 'ipsc') { setMorph('ipsc'); burst(P.x, 2.5, P.z, CELLS.ipsc.color, 34, 10); ring(P.x, P.z, CELLS.ipsc.color, 10); Sound.tone(220, 1.1, 'triangle', 0.12, 0, 4); if (!quiet) note('Stem cell again', 'Reprogrammed with four factors.', 2600); }
  renderMe();
}
$('#reset').onclick = () => { fate.goal = null; reset(); canvas.focus(); };
function setGoal(k) {
  lesson.stop();
  if (later(() => setGoal(k))) return;
  if (world) return k === fate.cur ? null : leave(() => setGoal(k));
  if (k === fate.cur) return; fate.goal = null;
  if (k === 'ipsc') return reset();
  if (!(fate.cur === 'ipsc' || (fate.cur === 'hsc' && CELLS[k].from))) reset(true);
  fate.goal = k; renderMe(); note(CELLS[k].name, CELLS[k].from && fate.cur !== 'hsc' ? 'Collect SCF to become a blood stem cell first.' : `Collect ${CELLS[k].recipe}.`, 4200); canvas.focus();
}
function replay(id) { // straight into a world you finished before
  if (later(() => replay(id))) return;
  const go = () => { fate.goal = null; if (fate.cur !== id) commit(id); enter(id); };
  world ? leave(go) : go();
}
const step = () => (!fate.goal ? null : CELLS[fate.goal].from && fate.cur === 'ipsc' ? 'hsc' : fate.goal);

const pops = [];
function pop(text, color) { const el = document.createElement('div'); el.className = 'pop'; el.textContent = text; $('#labels').append(el); pops.push({ el, t: 0, x: P.x, z: P.z }); }

// ───────────────────────── what immune cells do in the tissue
let cool = 0;
function score(c, color) { fate.done[fate.cur] = (fate.done[fate.cur] || 0) + 1; burst(c.hx + c.ox, 1.4, c.hz + c.oz, color, 14, 8); ring(c.hx + c.ox, c.hz + c.oz, color, 3); Sound.tone(PENTA[Math.floor(Math.random() * 5)] / 2, 0.16, 'square', 0.05, 0, 1.6); renderMe(); }
const slotOf = (c) => targets.find((q) => neighbours[q.i] === c);
// gone: a neighbour divides and fills the gap, and later another cell falls ill
function clear(c) { const q = slotOf(c), i = neighbours.indexOf(c); q.i = -1; Object.assign(c, { state: '', tag: 0, into: 0, dead: 0.99, ox: 0, oz: 0, vx: 0, vz: 0 }); tintNeighbour(i); putNeighbour(i); nbI.dirty(true); nuI.dirty(true); q.wait = 7; }
function meet(c) { // you touch a target
  if (c.into || c.tag || c.state !== CELLS[fate.cur].prey || fate.cur === 'bcell') return;
  if (c.state === 'dying') c.into = 0.001; else { score(c, STAIN.infected[0]); clear(c); }
}
const closest = (state, range) => targets.map((q) => neighbours[q.i]).filter((c) => c && c.state === state && !c.into && !c.tag).map((c) => [Math.hypot(c.hx + c.ox - P.x, c.hz + c.oz - P.z), c]).filter((a) => a[0] < range).sort((a, b) => a[0] - b[0]).map((a) => a[1]);
// B cells work from a distance: near an infected cell they let antibodies go. The other immune cells touch their target
function release() { cool = 2.4; sqv -= 5; for (let n = 0; n < 10; n++) { const s = shots.find((q) => q.t <= 0); if (s) Object.assign(s, { t: 4.5, x: P.x, z: P.z, a: (n / 10) * TAU + Math.random() * 0.4, v: 16 + Math.random() * 8, on: null, spin: Math.random() * TAU }); } } // they only drift, no homing
$('#act').onclick = (e) => { if (world && !e.detail) { press(true); press(false); } canvas.focus(); }; // in a world the button also knows holding down
const press = (down) => { if (world && (!down || (!warp && !anyDialog()))) world.press?.(down); };
$('#act').addEventListener('pointerdown', () => press(true)); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) $('#act').addEventListener(n, () => press(false));

// ───────────────────────── from the tissue to another world and back
let warp = null;
const iris = $('#iris');
const later = (fn) => { if (warp) warp.next = fn; return !!warp; }; // asked for something while the iris is closed: do it right after
function warpTo(color, land) { // the iris closes, land() moves you, the iris opens again
  if (warp) return;
  warp = { t: 0, color, land, moved: false, next: null }; autopilot = null; steer = null; dropStick(); closeCard();
  Sound.tone(700, 0.7, 'sine', 0.16, 0, 0.18); burst(P.x, 2, P.z, '#ffffff', 20, 9);
}
function landAt(s) { // at a landmark, with its card open
  P.x = s.p.x; P.z = s.p.z + 9.6; if (Math.hypot(P.x, P.z) > WORLD_R - 6) P.z = s.p.z - 9.6; dismissed = null;
}
const crew = [player, fxI, arrow, ...rings]; // these come along into a world
function setScene(s, me = true) { // the picture you see; you come along, or stay out of it
  crew.forEach((o) => s.add(o)); view.scene = s; player.visible = me; cam.turn = 0; cam.snap = true;
  fx.forEach((f, i) => { f.t = 0; fxI.setMatrixAt(i, _m.makeScale(0, 0, 0)); }); fxI.instanceMatrix.needsUpdate = true; rings.forEach((r) => (r.userData.t = 1)); s.userData.back?.resize(innerHeight * renderer.getPixelRatio(), camera.fov);
}
function stage(w) {
  if (w) lesson.stop();
  world = w; document.body.classList.toggle('inworld', !!w); if (!w) setScene(scene);
  $('#note').classList.remove('on'); P.vx = P.vz = squeeze = 0; autopilot = steer = null; dropStick(); keys.clear(); endCut(); // out of the gap you are round again
}
function enter(id) {
  if (later(() => enter(id)) || enter.busy) return;
  const inside = () => warpTo(CELLS[id].color, () => { stage(worlds.open(id)); renderMe(); });
  if (worlds.ready(id)) return inside();
  enter.busy = true; worlds.load(id).then(() => { enter.busy = false; if (fate.cur === id && !world) inside(); }, () => { enter.busy = false; gate.armed = false; gate.wait = 8; note('This world did not load', 'Check your connection and swim in again.', 4200); });
}
function leave(then) { // back to the tissue, next to the gate
  if (later(() => leave(then)) || !world) return;
  warpTo(CELLS[fate.cur].color, () => {
    gate.quiet = world.done; worlds.close(world); stage(null); const g = gate.at; if (g) { P.x = Math.cos(g.a) * (WORLD_R - 14); P.z = Math.sin(g.a) * (WORLD_R - 14); }
    then?.(); renderMe();
  });
}
$('#leave').onclick = () => { leave(); canvas.focus(); };
function updateWarp(dt) {
  if (!warp) return;
  warp.t += dt; const OUT = reduced ? 0.05 : 0.6, HOLD = 0.15, IN = reduced ? 0.05 : 0.7, t = warp.t;
  let k = t < OUT ? 1 - t / OUT : t < OUT + HOLD ? 0 : (t - OUT - HOLD) / IN;
  grow = t < OUT ? Math.max(0.02, 1 - (t / OUT) ** 2) : t < OUT + HOLD ? 0.02 : Math.min(1, k * 1.15);
  if (t > OUT && !warp.moved) {
    warp.moved = true; warp.t = OUT; P.vx = P.vz = 0; P.heading = -Math.PI / 2; warp.land(); cam.look.set(P.x, 0.8, P.z);
    Sound.tone(180, 0.7, 'sine', 0.16, 0, 4.5); ring(P.x, P.z, warp.color, 12);
  }
  if (t > OUT + HOLD + IN) { const { color, next } = warp; warp = null; grow = 1; sqv = 7; iris.style.visibility = 'hidden'; burst(P.x, 2, P.z, color, 24, 10); return next?.(); }
  _p.set(P.x, 1.6, P.z).project(camera); const R0 = Math.hypot(innerWidth, innerHeight) * 0.75 * k * k, x = (_p.x * 0.5 + 0.5) * innerWidth, y = (-_p.y * 0.5 + 0.5) * innerHeight;
  iris.style.visibility = 'visible'; iris.style.background = `radial-gradient(circle at ${x.toFixed(0)}px ${y.toFixed(0)}px, transparent ${R0.toFixed(1)}px, #9b6bff ${(R0 + 2).toFixed(1)}px, ${INK} ${(R0 + 5).toFixed(1)}px)`;
}

// a soft cut between two scenes of a world: the picture dives in, goes dark and opens again
let cut = null; const veil = $('#veil');
const endCut = () => { if (cut) { cut = null; veil.style.opacity = 0; cam.push = 1; } };
function updateCut(dt) {
  if (!cut) return; cut.t += dt; const A = 0.34, B = 0.6;
  if (cut.t < A) { const u = cut.t / A; veil.style.opacity = u; cam.push = 1 - 0.4 * u * u; return; }
  if (cut.fn) { const fn = cut.fn; cut.fn = null; cut.t = A; fn(); }
  const u = Math.min(1, (cut.t - A) / B); veil.style.opacity = 1 - u; cam.push = 1 + 0.35 * (1 - u) ** 3; if (u === 1) endCut();
}

// ───────────────────────── input
let steer = null, autopilot = null, pinch = null, stick = null, tapped = null; const pointers = new Map(), stickEl = $('#stick'); // stick: the joystick that appears under your thumb
const STICK = 38; // pixels until you swim at normal speed. Further out you swim fast
function moveStick(x, y) { stick.dx = x - stick.x; stick.dy = y - stick.y; const l = Math.hypot(stick.dx, stick.dy), far = STICK * 1.9; if (l > far) { stick.x += stick.dx * (1 - far / l); stick.y += stick.dy * (1 - far / l); stick.dx *= far / l; stick.dy *= far / l; } stick.far = Math.max(stick.far, l); // it follows a thumb that wanders off
  stickEl.hidden = stick.far < 8; stickEl.style.transform = `translate(${stick.x}px,${stick.y}px)`; stickEl.firstElementChild.style.transform = `translate(${stick.dx}px,${stick.dy}px)`; stickEl.classList.toggle('fast', Math.hypot(stick.dx, stick.dy) > STICK * 1.55); }
const dropStick = () => { stick = null; stickEl.hidden = true; };
addEventListener('keydown', (e) => {
  if (anyDialog() || e.metaKey || e.ctrlKey || e.altKey || !started) return;
  const k = e.key.toLowerCase();
  if (k === 'escape') { if (world) leave(); else if (cardFor) { dismissed = cardFor; closeCard(); } return; }
  if (e.target.closest?.('button,a,summary') && (k === ' ' || k === 'enter') && !(world && k === ' ' && e.target.id === 'act')) return;
  if (world && !warp && world.key?.(k)) return e.preventDefault(); // the number of a signal, or the heart rate
  if (k === ' ') { e.preventDefault(); if (!e.repeat) world ? press(true) : !warp && hugMe(); return; }
  if (k === 'r') { fate.goal = null; return reset(); }
  if (k.startsWith('arrow')) e.preventDefault();
  if (/^(arrow(up|down|left|right)|[wasd]|shift)$/.test(k)) { keys.add(k); if (k !== 'shift') autopilot = null; }
});
addEventListener('keyup', (e) => { keys.delete(e.key.toLowerCase()); if (e.key === ' ') { hug = null; press(false); } }); addEventListener('blur', () => { keys.clear(); hug = null; press(false); });
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), ground = new THREE.Plane(UP, 0), hitV = V();
const floorAt = (x, y) => { ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); return ray.ray.intersectPlane(ground, hitV); };
canvas.addEventListener('pointerdown', (e) => {
  if (!started) return; canvas.setPointerCapture(e.pointerId); pointers.set(e.pointerId, [e.clientX, e.clientY]); Sound.init();
  if (world?.shot) { cam.grab = [e.clientX, e.clientY, 0]; return; } // in the story you turn the model
  if (world?.hold) { world.tap?.(e.clientX, e.clientY); return world.slides && e.pointerType !== 'mouse' ? undefined : press(true); } // anywhere on the picture works, and some games look at what you hit. Where a finger slides, only the button presses
  if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: cam.zoom }; steer = tapped = hug = null; dropStick(); return; }
  if (!world && !warp && onMe(e.clientX, e.clientY)) return hugMe(e.clientX, e.clientY);
  tapped = { x: e.clientX, y: e.clientY, at: performance.now() }; autopilot = null;
  if (e.pointerType === 'touch') { stick = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, far: 0 }; moveStick(e.clientX, e.clientY); } else steer = [e.clientX, e.clientY];
});
canvas.addEventListener('pointermove', (e) => {
  if (cam.grab && pointers.has(e.pointerId)) { const dx = e.clientX - cam.grab[0]; cam.grab[2] += Math.abs(dx) + Math.abs(e.clientY - cam.grab[1]); cam.grab[0] = e.clientX; cam.grab[1] = e.clientY; if (world?.shot?.turn) cam.turn -= dx * 0.007; return; }
  if (!pointers.has(e.pointerId)) { if (e.pointerType === 'mouse') canvas.style.cursor = started && !world && !warp && onMe(e.clientX, e.clientY) ? 'pointer' : ''; return; } pointers.set(e.pointerId, [e.clientX, e.clientY]);
  if (hug) { if (Math.hypot(e.clientX - hug.x, e.clientY - hug.y) < 14) return; if (e.pointerType === 'touch') stick = { x: hug.x, y: hug.y, dx: 0, dy: 0, far: 0 }; else steer = [e.clientX, e.clientY]; hug = null; } // you drag away from your cell: swim
  if (pinch && pointers.size === 2) { const [a, b] = [...pointers.values()]; cam.zoom = clamp(pinch.z * (pinch.d / Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1]))), 24, 90); } else if (stick) moveStick(e.clientX, e.clientY); else if (steer) steer = [e.clientX, e.clientY];
});
const lift = (e) => { pointers.delete(e.pointerId); if (cam.grab) { const [x, y, far] = cam.grab; cam.grab = null; if (far < 8 && e.type === 'pointerup') world?.tap?.(x, y); return; } if (world) press(false); if (pointers.size < 2) pinch = null; if (pointers.size) return; steer = hug = null; dropStick();
  const q = tapped; tapped = null; if (!q || e.type !== 'pointerup' || warp || world?.hold || world?.shot || performance.now() - q.at > 280 || Math.hypot(e.clientX - q.x, e.clientY - q.y) > 12) return; // a quick tap: swim there
  const f = floorAt(e.clientX, e.clientY); if (f) { autopilot = { x: f.x, z: f.z, left: 5 }; ring(f.x, f.z, '#ffffff', 1.6, 1.8); } };
canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift);
canvas.addEventListener('wheel', (e) => { e.preventDefault(); cam.zoom = clamp(cam.zoom * Math.exp(e.deltaY * 0.0012), 24, 90); }, { passive: false });
function swimTo(p) { if (later(() => swimTo(p))) return; if (world) return leave(() => landAt(stations.find((s) => s.p === p))); autopilot = { x: p.x, z: p.z + 9.3, p }; dismissed = null; closeCard(); canvas.focus(); }

// ───────────────────────── map
const map = $('#map'), mx = map.getContext('2d');
function sizeMap() { const d = Math.min(2, devicePixelRatio || 1); map.width = map.clientWidth * d; map.height = map.clientHeight * d; }
function drawMap() {
  const w = map.width, c = w / 2, s = (c - w * 0.05) / WORLD_R, u = w / 150, dot = (x, z, r, col) => { mx.fillStyle = col; mx.beginPath(); mx.arc(c + x * s, c + z * s, r * u, 0, TAU); mx.fill(); };
  mx.clearRect(0, 0, w, w); mx.fillStyle = 'rgba(6,8,18,.82)'; mx.beginPath(); mx.arc(c, c, c, 0, TAU); mx.fill();
  mx.strokeStyle = CELLS[fate.cur].color; mx.lineWidth = 3 * u; mx.beginPath(); gate.at ? mx.arc(c, c, WORLD_R * s, gate.at.a + 0.12, gate.at.a - 0.12 + TAU) : mx.arc(c, c, WORLD_R * s, 0, TAU); mx.stroke();
  for (const st of stations) { dot(st.p.x, st.p.z, 4.6, st.p.color); if (!visited.has(st.p.id)) dot(st.p.x, st.p.z, 3, '#080a16'); }
  const g = step(); if (g) for (const m of mols) if (m.on && m.f.fx[g]) dot(m.x, m.z, 1.8, CELLS[g].color);
  const prey = CELLS[fate.cur].prey; if (prey) for (const c of closest(prey, 1e9)) dot(c.hx, c.hz, 2, prey === 'dying' ? '#fff' : STAIN.infected[0]);
  if (gate.at && !gate.quiet) { const r = 5 + Math.sin(TIME.value * 3.6) * 1.5; dot(gate.at.x, gate.at.z, r, CELLS[gate.id].color); }
  const q = Math.min(1, (WORLD_R + 6) / Math.max(1, Math.hypot(P.x, P.z)));
  mx.save(); mx.translate(c + P.x * q * s, c + P.z * q * s); mx.rotate(-P.heading); mx.fillStyle = '#fff'; mx.beginPath(); mx.moveTo(8 * u, 0); mx.lineTo(-5 * u, 5 * u); mx.lineTo(-2.5 * u, 0); mx.lineTo(-5 * u, -5 * u); mx.fill(); mx.restore();
}
map.addEventListener('click', (e) => {
  const r = map.getBoundingClientRect(), s = (r.width * 0.45) / WORLD_R, x = (e.clientX - r.left - r.width / 2) / s, z = (e.clientY - r.top - r.height / 2) / s;
  const st = stations.map((q) => [Math.hypot(q.p.x - x, q.p.z - z), q]).sort((a, b) => a[0] - b[0])[0]; if (st[0] < 13) swimTo(st[1].p); else autopilot = { x, z };
});

// ───────────────────────── camera
const portrait = () => innerWidth / innerHeight < 0.8;
const cam = { zoom: portrait() ? 58 : 46, d: 60, el: 0.62, look: V(0, 1, -4), sway: 0, turn: 0, push: 1, snap: false, grab: null };
let sized = ''; // the window size the picture was last made for
function resize() { sized = innerWidth + ' ' + innerHeight;
  renderer.setPixelRatio(pixelRatio()); renderer.setSize(innerWidth, innerHeight); composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); for (const b of [back, view.scene.userData.back]) b?.resize(innerHeight * renderer.getPixelRatio(), camera.fov); sizeMap();
}
addEventListener('resize', resize);

// ───────────────────────── the first steps, and what happens when you win
lesson = makeLesson({ $, coarse, reduced, keys, taught: saved.taught, done: () => persist(), tone: (n) => Sound.tone(PENTA[n], 0.22, 'sine', 0.12) });
party = makeParty({ $, reduced, saved, persist, tone: (n, at = 0) => Sound.tone(PENTA[n % PENTA.length] * (n >= PENTA.length ? 2 : 1), 0.5, 'triangle', 0.1, at), open: openDialog, leaving: () => !!warp });
movie = makeFilm({ $, reduced, seen: saved.film, sound: Sound, words: INTRO.flatMap((q) => q.lines).join(' '), done: () => { persist(); $('#again').hidden = false; } }); $('#again').hidden = !movie.seen;

// ───────────────────────── every frame
const molLabel = document.createElement('div'); molLabel.className = 'pick'; $('#labels').append(molLabel);
let frameN = 0, idle = 0, shear = 0; const tmp = V(), dummy = V();
function screen(el, x, y, z, op, dy = -100, keep = false) { // `keep` holds a label inside the window
  _p.set(x, y, z).project(camera); if (_p.z > 1 || op < 0.02) { if (el._o !== 0) { el.style.opacity = 0; el._o = 0; } return; }
  const half = keep ? el.offsetWidth / 2 + 8 : 0, sx = (_p.x * 0.5 + 0.5) * innerWidth; el.style.opacity = op.toFixed(2); el._o = op; el.style.transform = `translate(${(keep ? clamp(sx, half, innerWidth - half) : sx).toFixed(1)}px,${((-_p.y * 0.5 + 0.5) * innerHeight).toFixed(1)}px) translate(-50%,${dy}%)`;
}
const point = (x, y, z) => { _p.set(x, y, z).project(camera); return [(_p.x * 0.5 + 0.5) * innerWidth, (-_p.y * 0.5 + 0.5) * innerHeight]; }; // where a place in the scene is on the screen, in pixels
let aim = null; // where the arrow points. It turns, it does not jump
function pointAt(want, color, t, dt) {
  arrow.visible = !!want && started && !warp; if (!want) return (aim = null);
  const to = Math.atan2(want.z - P.z, want.x - P.x), a = (aim = aim === null ? to : angLerp(aim, to, ease(9, dt))), r = P.radius + 2.6 + Math.sin(t * 5) * 0.25; arrow.position.set(P.x + Math.cos(a) * r, 0.7, P.z + Math.sin(a) * r); arrow.rotation.y = -a; arrow.children[0].material.color.set(color);
}
const flat = () => coarse && innerHeight < 480 && innerWidth > innerHeight;
function update(dt) {
  const t = (TIME.value += dt); swim(dt, t); drawMe(dt, t);
  if (!world) tissue(dt, t); else if (!anyDialog() && !flat()) world.update(dt, t); // an open dialog pauses a round, and so does a phone on its side
  effects(dt, t); updateCut(dt); film(dt, t); updateWarp(dt);
}
function swim(dt, t) {
  const C = CELLS[fate.cur]; cool = Math.max(0, cool - dt);
  // steering
  let ix = 0, iz = 0, fast = keys.has('shift');
  if (world?.hold) { const h = world.hold; P.vx = P.vz = 0; P.x = lerp(P.x, h.x, ease(5, dt)); P.z = lerp(P.z, h.z, ease(5, dt)); P.heading = angLerp(P.heading, h.h, ease(4, dt)); }
  else if (started && !anyDialog() && !warp) {
    ix = (keys.has('d') || keys.has('arrowright')) - (keys.has('a') || keys.has('arrowleft')); iz = (keys.has('s') || keys.has('arrowdown')) - (keys.has('w') || keys.has('arrowup'));
    if (steer) { const f = floorAt(...steer); if (f) { const dx = f.x - P.x, dz = f.z - P.z, d = Math.hypot(dx, dz); if (d > 0.8) { const k = clamp(d / 6, 0, 1); ix = (dx / d) * k; iz = (dz / d) * k; if (d > 15) fast = true; } } }
    if (stick) { const l = Math.hypot(stick.dx, stick.dy); if (l > 7) { const k = clamp(l / STICK, 0.25, 1); ix = (stick.dx / l) * k; iz = (stick.dy / l) * k; if (l > STICK * 1.55) fast = true; } }
    if (autopilot?.left && (autopilot.left -= dt) <= 0) autopilot = null; // something is in the way
    if (autopilot && !ix && !iz) {
      const dx = autopilot.x - P.x, dz = autopilot.z - P.z, d = Math.hypot(dx, dz);
      if (d < 1.6 || (autopilot.p && Math.hypot(autopilot.p.x - P.x, autopilot.p.z - P.z) < 9.9)) autopilot = null;
      else { ix = dx / d; iz = dz / d; fast = d > 14; if (!world) for (const s of stations) { const ax = P.x - s.p.x, az = P.z - s.p.z, q = Math.hypot(ax, az); if (s.p !== autopilot.p && q < 11 && ax * ix + az * iz < 0) { const side = Math.sign(ax * -iz + az * ix) || 1; ix += -iz * side * 1.3; iz += dx / d * side * 1.3; } } }
    }
  }
  const il = Math.hypot(ix, iz); if (il > 1) { ix /= il; iz /= il; } idle = il > 0.1 ? 0 : idle + dt; if (il > 0.1 && !autopilot) lesson.moved(dt * Math.min(1, il), P.speed * dt);
  const A = 78 * C.speed * (fast ? 1.75 : 1); P.vx += ix * A * dt; P.vz += iz * A * dt;
  const damp = Math.exp(-5.2 * dt); P.vx *= damp; P.vz *= damp; P.x += P.vx * dt; P.z += P.vz * dt; P.speed = Math.hypot(P.vx, P.vz);
  if (P.speed > 0.8) P.heading = angLerp(P.heading, Math.atan2(-P.vz, P.vx), ease(8, dt)); else if ((idle > 1.6 || !started) && !world?.hold) P.heading = angLerp(P.heading, -Math.PI / 2 + Math.sin(t * 0.5) * 0.35, ease(2, dt));
  if (P.speed > 20 && fate.cur === 'ipsc' && (keys.has('shift') || steer || stick)) { push('endothelial', 5 * dt); if ((shear += dt) > 0.4) { shear = 0; renderMe(); } }
  P.radius = lerp(P.radius, C.r, ease(5, dt));
  if (world) {
    const rr = Math.hypot(P.x, P.z); if (rr > world.R - 3) { P.x *= (world.R - 3) / rr; P.z *= (world.R - 3) / rr; }
    if (!world.hold) for (const s of world.solids) { const dx = P.x - s.x, dz = P.z - s.z, d = Math.hypot(dx, dz) || 0.01, min = s.r + P.radius * 0.8; if (d < min) { P.x += (dx / d) * (min - d); P.z += (dz / d) * (min - d); if (!s.q) s.flash = 0.45; s.q = 0.4; } }
    return;
  }
  for (const s of stations) { const dx = P.x - s.p.x, dz = P.z - s.p.z, d = Math.hypot(dx, dz) || 0.01, min = 6.3 + P.radius * 0.8; if (d < min) { P.x += (dx / d) * (min - d); P.z += (dz / d) * (min - d); } }
  atWall(dt, t, ix, iz);
}
function drawMe(dt, t) { // your body
  const C = CELLS[fate.cur]; if (morph < 1) { morph = Math.min(1, morph + dt * 3.2); if (morph > 0.4 && shown !== morphTo) { rig[shown].g.visible = false; shown = morphTo; rig[shown].g.visible = true; sqv = 13; flash = 0.8; } }
  here = Math.max(0.001, lerp(here, world?.away ? 0 : 1, ease(4, dt))); sqv += (-170 * sq - 11 * sqv) * dt; sq = clamp(sq + sqv * dt, -0.5, 0.6); if (hug) { if (world || warp || anyDialog()) hug = null; else { sq = Math.max(sq, lerp(sq, 0.42, ease(16, dt))); sqv = Math.max(sqv, 0); pressure(26 * dt); } } flash *= Math.exp(-5 * dt);
  const me = rig[shown], beat = shown === 'cardio' ? (world ? world.beat || 0 : Math.max(0, Math.sin(t * 7)) ** 6) * 0.12 : 0, mk = (morph < 0.4 ? 1 - morph * 1.4 : 0.44 + (morph - 0.4) * 0.94) * grow * here, st = clamp(P.speed / 30, 0, 1) * 0.16, br = Math.sin(t * 2.2) * 0.015;
  player.position.set(P.x, 0, P.z); body.rotation.y = P.heading; body.scale.set(PS * mk * (1 - sq * 0.4 + st - beat) * (1 + 0.5 * squeeze), PS * mk * (1 + sq * 0.7 - st * 0.4 + br), PS * mk * (1 - sq * 0.4 - st * 0.5 + beat) * (1 - 0.5 * squeeze));
  body.position.y = -me.low * body.scale.y + 0.12 + Math.sin(t * 1.8) * 0.06; body.rotation.z = Math.sin(t * 9) * Math.min(0.05, P.speed * 0.002);
  me.skin.uniforms.uFlash.value = flash * 0.5; halo.material.uniforms.uC.value.lerp(_c.set(C.color), ease(6, dt)); halo.scale.setScalar(grow * here * (1 + flash * 0.5));

}
function tissue(dt, t) {
  const C = CELLS[fate.cur];
  // neighbours make room
  let moved = false, tinted = false;
  neighbours.forEach((c, i) => {
    if (c.glow) { c.glow = Math.max(0, c.glow - dt / FADE); tintNeighbour(i); tinted = true; }
    const dx = c.hx + c.ox - P.x, dz = c.hz + c.oz - P.z, min = P.radius + c.r * 0.88, d2 = dx * dx + dz * dz;
    if (c.into) { // swallowed
      c.into = Math.min(1, c.into + dt * 1.9); c.ox = lerp(c.ox, P.x - c.hx, ease(7, dt)); c.oz = lerp(c.oz, P.z - c.hz, ease(7, dt)); putNeighbour(i); moved = true;
      if (c.into === 1) { score(c, C.color); sqv += 5; clear(c); } return;
    }
    if (d2 < min * min && !c.dead) {
      const d = Math.sqrt(d2) || 0.01, k = min - d; c.ox += (dx / d) * k * 0.7; c.oz += (dz / d) * k * 0.7; c.vx += (dx / d) * k * 3; c.vz += (dz / d) * k * 3; P.x -= (dx / d) * k * 0.22; P.z -= (dz / d) * k * 0.22;
      if (!c.q) Sound.tone(R(280, 360), 0.08, 'sine', 0.025); c.q = 0.5; c.glow = 1;
      if (c.state) meet(c);
    }
    if (c.q) c.q = Math.max(0, c.q - dt);
    if (c.dead) { c.dead = Math.max(0, c.dead - dt * 0.35); moved = true; putNeighbour(i); }
    if (c.ox || c.oz || c.vx || c.vz) {
      c.vx += (-11 * c.ox - 4.5 * c.vx) * dt; c.vz += (-11 * c.oz - 4.5 * c.vz) * dt; c.ox += c.vx * dt; c.oz += c.vz * dt;
      if (Math.abs(c.ox) + Math.abs(c.oz) + Math.abs(c.vx) + Math.abs(c.vz) < 0.004) c.ox = c.oz = c.vx = c.vz = 0; putNeighbour(i); moved = true;
    }
  });
  if (moved || tinted) { nbI.dirty(tinted); nuI.dirty(tinted); }
  targets.forEach((q, s) => { // blebs swell and pinch off a dying cell
    if (q.i < 0 && (q.wait -= dt) <= 0) fallIll(q);
    const c = neighbours[q.i]; if (c?.tag && (c.tag -= dt) <= 0) { burst(c.hx, 1.4, c.hz, STAIN.tagged[0], 12, 7); clear(c); }
    if (q.state !== 'dying') return;
    for (let k = 0; k < BLEBS; k++) { const n = ((s - 1) / 2) * BLEBS + k; if (!c) { blebI.setMatrixAt(n, _m.makeScale(0, 0, 0)); continue; } const a = k * 2.4 + c.rot, u = (t * 0.22 + k * 0.37) % 1, r = c.r * (0.62 + u * 0.32) * (1 - c.into); blebI.setMatrixAt(n, place(c.hx + c.ox + Math.cos(a) * r, c.r * (0.55 + 0.45 * Math.sin(k * 1.7)), c.hz + c.oz + Math.sin(a) * r, 0, c.r * 0.34 * Math.sin(u * Math.PI) * (1 - c.into))); }
  }); blebI.instanceMatrix.needsUpdate = true;
  drift.forEach((d, i) => { d.a += (d.w / d.r) * dt * 2; bloodI.set(i, place(Math.cos(d.a) * d.r, d.y + Math.sin(t * 0.7 + d.p) * 0.4, Math.sin(d.a) * d.r, d.p + t * 0.2, d.s, Math.sin(t * 0.4 + d.p) * 0.9)); }); bloodI.dirty();

  updateBeads(dt); updateGate(dt, t);

  // pickups
  let near = null, nd = 8, want = null, wd = 1e9; const g = step();
  for (const m of mols) {
    if (!m.on) { m.wait -= dt; if (m.wait <= 0) { [m.x, m.z] = molSpot(false); m.on = true; m.s = 0; } molI.set(m.i, _m.makeScale(0, 0, 0)); continue; }
    m.s = Math.min(1, m.s + dt * 1.8); m.vx = (m.vx + (Math.random() - 0.5) * 3 * dt) * 0.985; m.vz = (m.vz + (Math.random() - 0.5) * 3 * dt) * 0.985; m.x += m.vx * dt; m.z += m.vz * dt;
    if (Math.hypot(m.x, m.z) > WORLD_R - 8) { m.x *= 0.998; m.z *= 0.998; }
    for (const s of stations) { const ax = m.x - s.p.x, az = m.z - s.p.z, q = Math.hypot(ax, az) || 0.01; if (q < 8.8) { m.x += (ax / q) * (8.8 - q); m.z += (az / q) * (8.8 - q); } }
    if (!started) { const ax = m.x - P.x, az = m.z - P.z, q = Math.hypot(ax, az) || 0.01; if (q < 8) { m.x += (ax / q) * (8 - q); m.z += (az / q) * (8 - q); } }
    const d = Math.hypot(m.x - P.x, m.z - P.z); if (started && !warp && m.s > 0.5 && d < P.radius + 1) { collect(m); molI.set(m.i, _m.makeScale(0, 0, 0)); continue; }
    if (d < nd) { nd = d; near = m; } if (g && m.f.fx[g] && d < wd) { wd = d; want = m; }
    molI.set(m.i, place(m.x, 1.55 + Math.sin(t * 1.8 + m.ph) * 0.22, m.z, t * 0.8 + m.ph, m.s * 1.12, 0.3));
  }
  molI.dirty();
  const job = started && !g && C.prey ? closest(C.prey, 1e9)[0] : null, jd = job ? Math.hypot(job.hx - P.x, job.hz - P.z) : 99; // immune cells follow the signal of the nearest target
  if (job && jd < 13 && jd < nd + 4) { const n = job.state === 'dying' ? 'Dying cell' : 'Infected cell'; if (molLabel._n !== n) molLabel.textContent = molLabel._n = n; screen(molLabel, job.hx + job.ox, job.r * 1.5 + 0.6, job.hz + job.oz, 1); }
  else if (near && started && fate.cur === stock) { if (molLabel._n !== near.f.name) molLabel.textContent = molLabel._n = near.f.name; screen(molLabel, near.x, 3, near.z, 1.4 - nd / 7); } else screen(molLabel, 0, 0, 0, 0);
  if (gate.at && !gate.quiet && !g) want = gate.lost > 9 ? gate.at : null; else if (job && jd > 6) want = { x: job.hx, z: job.hz };
  if (cool <= 0 && fate.cur === 'bcell' && started && !warp && closest('infected', 17)[0]) release();
  if (lesson.step === 'take') want = mols.reduce((a, m) => (m.on && (!a || Math.hypot(m.x - P.x, m.z - P.z) < Math.hypot(a.x - P.x, a.z - P.z)) ? m : a), null); // the lesson points at the nearest molecule
  pointAt(lesson.step === 'move' ? null : want, CELLS[g || fate.cur].color, t, dt);

  // antibodies diffuse outward and stick to whatever infected cell they bump into
  shots.forEach((s, i) => {
    if (s.t <= 0) return shotI.set(i, _m.makeScale(0, 0, 0)); s.t -= dt;
    if (s.on) { if (!s.on.tag) { s.t = 0; return shotI.set(i, _m.makeScale(0, 0, 0)); } s.x = s.on.hx + s.on.ox + Math.cos(s.a) * s.on.r * 1.05; s.z = s.on.hz + s.on.oz + Math.sin(s.a) * s.on.r * 1.05; s.t = 1; }
    else {
      s.v = lerp(s.v, 4, ease(1.4, dt)); s.a += (Math.random() - 0.5) * 7 * dt; s.x += Math.cos(s.a) * s.v * dt; s.z += Math.sin(s.a) * s.v * dt; s.spin += dt * 2;
      for (const q of targets) { const c = neighbours[q.i]; if (!c || c.state !== 'infected' || Math.hypot(c.hx + c.ox - s.x, c.hz + c.oz - s.z) > c.r + 0.5) continue; s.on = c; s.a = Math.atan2(s.z - c.hz - c.oz, s.x - c.hx - c.ox); s.spin = -s.a; if (!c.tag) { c.tag = 4; tintNeighbour(q.i); nbI.dirty(true); nuI.dirty(true); score(c, STAIN.tagged[0]); } break; }
    }
    shotI.set(i, place(s.x, 1.5, s.z, s.spin, 1.5 * Math.min(1, s.t * 2)));
  }); shotI.dirty();

  // landmarks
  let close = null, cd = 1e9;
  for (const s of stations) {
    const d = Math.hypot(P.x - s.p.x, P.z - s.p.z), far = Math.hypot(cam.look.x - s.p.x, cam.look.z - s.p.z); if (d < cd) { cd = d; close = s; }
    if (s.anim && far < 60) s.anim(t); s.near = lerp(s.near, d < 11 ? 1 : 0, ease(7, dt)); s.glow.material.uniforms.uHot.value = s.near;
    screen(s.label, s.p.x, s.top, s.p.z, started ? clamp(2.2 - far / 30, 0, 1) : 0);
  }
  if (started && !warp && !lesson.step) { if (cd < 10.6) { if (dismissed !== close.p) openCard(close.p); } else if (cd > 13) { closeCard(); dismissed = null; } }

}
function effects(dt, t) {
  if (world) pointAt(world.hold ? null : world.want, CELLS[fate.cur].color, t, dt);
  for (let i = 0; i < FXN; i++) { const f = fx[i]; if (f.t <= 0) continue; f.t -= dt / f.d; f.vy -= 16 * dt; f.x += f.vx * dt; f.y = Math.max(0.15, f.y + f.vy * dt); f.z += f.vz * dt; f.vx *= 0.97; f.vz *= 0.97; fxI.setMatrixAt(i, place(f.x, f.y, f.z, 0, Math.max(0, f.s * Math.min(1, f.t * 2)))); } fxI.instanceMatrix.needsUpdate = true;
  for (const r of rings) { const u = r.userData; if (u.t >= 1) { r.visible = false; continue; } r.visible = true; u.t = Math.min(1, u.t + dt * u.sp); r.scale.setScalar(1 + (1 - (1 - u.t) ** 2) * u.size); r.material.opacity = (1 - u.t) * 0.75; }
  for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; if (p.t > 1.1) { p.el.remove(); pops.splice(i, 1); } else screen(p.el, p.x, 4 + p.t * 2.4, p.z, Math.min(1, (1.1 - p.t) * 3)); }

}
// the part of the screen that is free between the goal on top and the panel below, as fractions of the height
const room = { mid: 0.4, size: 0.5, wait: 0 };
function measure() { const H = innerHeight, a = $('#goal').getBoundingClientRect().bottom + 6, low = ['#tale', '#panel'].map($).find((e) => !e.hidden), small = innerWidth <= 830 && low?.id === 'tale', top = low?.getBoundingClientRect().top; if (small) ['#next', '#prev'].forEach((q) => $(q).style.setProperty('--tale', H - top + 'px')); const b = low ? top - (small ? 74 : 6) : H - 120; room.mid = (a + b) / 2 / H; room.size = Math.max(0.2, (b - a) / H); }
function film(dt, t) { // the camera: a low title shot of the name, then above and behind you; in a world it can frame a scene
  const f = world?.focus, s = world?.shot || (f?.el ? f : null); if (world && (room.wait -= dt) <= 0) { room.wait = 0.25; measure(); }
  if (s) { // a scene of the story: s.w by s.h around a point, in the free part of the screen
    const k = cam.snap ? 1 : ease(s.k || 2.4, dt), up = (room.mid - 0.5) * 0.611; cam.snap = false;
    cam.d = lerp(cam.d, Math.max(s.w / (0.611 * camera.aspect), s.h / (0.611 * room.size)), k); cam.el = lerp(cam.el, s.el ?? 0.5, k); cam.sway = lerp(cam.sway, (s.az || 0) + cam.turn + (reduced ? 0 : Math.sin(t * 0.4) * (s.drift ?? 0.07)), k);
    const S = Math.sin(cam.el), C = Math.cos(cam.el), u = up * cam.d, D = cam.d * cam.push; cam.look.lerp(dummy.set(s.x - Math.sin(cam.sway) * S * u, s.y + C * u, s.z - Math.cos(cam.sway) * S * u), k);
    camera.position.set(cam.look.x + Math.sin(cam.sway) * C * D, cam.look.y + S * D, cam.look.z + Math.cos(cam.sway) * C * D); return camera.lookAt(cam.look);
  }
  cam.snap = false;
  const titleD = Math.max(58, 74 / Math.max(0.42, camera.aspect)), k = ease(started ? 2.6 : 1.5, dt);
  cam.d = lerp(cam.d, f ? Math.max(36, f.w / (0.611 * camera.aspect), f.h / (0.78 * room.size)) : started ? cam.zoom : titleD, k); cam.el = lerp(cam.el, started ? 0.9 : 0.72, k); cam.sway = lerp(cam.sway, started || reduced ? 0 : Math.sin(t * 0.25) * 0.05, k);
  if (f) dummy.set(f.x, 0.8, f.z + cam.d * 0.78 * (0.5 - room.mid));
  else dummy.set(started ? P.x + P.vx * 0.22 : 0, 0.8, started ? P.z + P.vz * 0.22 + (world ? cam.d * 0.78 * (0.5 - room.mid) : cardFor && innerWidth <= 640 ? cam.d * 0.14 : 0) : portrait() ? 2 : 0.5); cam.look.lerp(dummy, ease(started ? 5 : 2, dt));
  camera.position.set(cam.look.x + Math.sin(cam.sway) * Math.cos(cam.el) * cam.d, cam.look.y + Math.sin(cam.el) * cam.d, cam.look.z + Math.cos(cam.sway) * Math.cos(cam.el) * cam.d); camera.lookAt(cam.look);
}

// ───────────────────────── the cells' own worlds
const worlds = makeWorlds({ WORLDS, CELLS, PROJECTS, PENTA, Sound, P, PS, INK, R, V, TAU, clamp, lerp, ease, coarse, reduced, esc, $, cite: citeHTML, CITE, stain, light, disc, pool, backdrop, place, prop, bloodLook, cloneCell, burst, ring, screen, point, renderMe, scene: setScene, busy: () => !!warp || !!cut, cut: (fn) => { if (!cut) cut = { t: 0, fn }; }, measure: () => { room.wait = 0; },
  kick: (v) => { sqv += v; }, flash: (v) => { flash = Math.max(flash, v); }, floor: floorAt, focus: () => canvas.focus(), leave: () => leave(),
  visit: (id) => swimTo(PROJECTS.find((p) => p.id === id)), win: (id) => { const first = !won.has(id); won.add(id); played.add(id); persist(); party.finish(WORLDS[id].name, Object.keys(WORLDS).every((k) => played.has(k))); return first; },
  beaten: (id) => { played.add(id); persist(); }, feedback: () => party.ask() });

const drawFrame = () => composer.render();
let last = 0, slowN = 0, slowT = 0;
function frame(now) {
  if (movie.open) { last = now; return requestAnimationFrame(frame); } // the intro video covers everything
  const raw = (now - last) / 1000; last = now; frameN++;
  if (started && slowN >= 0 && raw < 0.5) { slowN++; slowT += raw; if (slowN === 120) { if (slowT / slowN > 0.021 && sharp) { sharp = false; resize(); } slowN = -1; } }
  if (sized !== innerWidth + ' ' + innerHeight) resize(); // some browsers skip the event
  update(Math.min(0.05, raw)); if (frameN % 2 && !world) drawMap(); drawFrame(); requestAnimationFrame(frame);
}
function start() {
  if (started) return; started = true; document.body.classList.remove('title'); $('#intro').inert = true; Sound.init(); canvas.focus(); sqv = 9;
}

neighbours.forEach((_, i) => { putNeighbour(i); tintNeighbour(i); }); nbI.dirty(true); nuI.dirty(true); targets.forEach(fallIll);
resize(); renderMe(); ready = true;
$('#play').textContent = 'Play'; $('#play').disabled = false; $('#play').onclick = () => { const go = () => { start(); if (!lesson.taught) lesson.start(); }; movie.seen ? go() : movie.play(go); };
document.querySelectorAll('[data-film]').forEach((b) => { b.onclick = () => movie.play(); }); $('#say').onclick = () => party.ask();
$('#teach').onclick = () => { $('#help').close(); const go = () => { start(); lesson.start(); }; world ? leave(go) : go(); };
requestAnimationFrame((n) => { last = n; frame(n); });

// for automated checks
window.game = { P, fate, cam, gate, won, enter, leave, press, worlds, stations, targets, closest, neighbours, mols, shots, keys, arrow, step, visited, found, pops, beads, wall, signal, party, lesson, movie, Sound, rig, renderer, scene, composer, commit, setGoal, reset, start, swimTo: (id) => swimTo(PROJECTS.find((p) => p.id === id)), tick: (s) => { for (let i = 0; i < Math.round(s * 30); i++) update(1 / 30); if (s > 0.1) drawFrame(); }, world: () => world,
  studio: { view, cloneCell, setScene, neighbours, pilot: (x, z) => { autopilot = { x, z }; }, sharp: (k) => { slowN = -1; renderer.setPixelRatio(k); composer.setPixelRatio(k); composer.setSize(innerWidth, innerHeight); renderer.setSize(innerWidth, innerHeight); } }, // for the intro video, see dev/film/
  state: () => ({ warp: !!warp, world: world?.id, phase: world?.phase, round: world?.round, card: cardFor?.id, shown, goal: fate.goal, cur: fate.cur, done: { ...fate.done }, stock }), info: () => renderer.info.render };
