// The cells' own worlds, behind the gate in the membrane. Words live in data.js, each world has its own file in worlds/.
// A world is a row of acts: the organ, its cells, you up close, your job step by step, the game, and what goes wrong in disease.
//   act: name, text or items        what the caption says; items have a label in the picture
//        groups                     [{ name, from, to }] when the items stand in groups: one group is on stage at a time
//        scene                      its own scene, or none for the tissue you play in
//        shot                       what the camera frames          play     this act is the game
//        steps                      the arrow walks the items (else they play by themselves and the arrow goes on)
//        build, enter, leave, update(dt, t), extra(box)
//   item: name, text, at() where its label floats, tags: [[text, color, at()]] names in the picture, shot, on(), verb and press() for a button, after: text once pressed
// A world file sets w.acts, w.home, w.update(dt, t) for the tissue, w.begin() to start the game, and w.press, w.key, w.sub for it.
import * as THREE from 'three';

const FILES = { cardio: () => import('./worlds/heart.js?v=10'), neuron: () => import('./worlds/brain.js?v=10'), chondro: () => import('./worlds/cartilage.js?v=8'), astrocyte: () => import('./worlds/capillary.js?v=10'),
  macrophage: () => import('./worlds/macrophage.js?v=4'), neutrophil: () => import('./worlds/neutrophil.js?v=4'), dendritic: () => import('./worlds/dendritic.js?v=4'), tcell: () => import('./worlds/tcell.js?v=4'), nk: () => import('./worlds/nk.js?v=4'), bcell: () => import('./worlds/bcell.js?v=4'),
  endothelial: () => import('./worlds/barrier.js?v=11'), entero: () => import('./worlds/gut.js?v=8'), hsc: () => import('./worlds/marrow.js?v=9') };

export function makeWorlds(K) {
  const { $, P, Sound, PENTA, CELLS, WORLDS, R, V, TAU, clamp, lerp, ease, stain, place, esc } = K;
  const ROUNDS = 3, PART = ['', 'who', 'you', 'job', '', 'cases'], goal = $('#goal'), panel = $('#panel'), win = $('#win'), tale = $('#tale'), arrow = $('#next'), rear = $('#prev'), pick = (a) => a[Math.floor(Math.random() * a.length)];

  const glue = (s) => s.replace(/(\d) (mV|mM|MPa|mm|Hz)\b/g, '$1\u00a0$2'); // a number stays with its unit

  // ───────────────────────── what the games share
  // the links under a text to where it comes from. `keys` are from sources.js
  const cite = (box, keys) => { const c = box.querySelector('.cites'); if (c._k !== keys) { c._k = keys; c.innerHTML = K.cite(keys); } };
  const tell = (w, step) => { w.phase = step; goal.querySelector('p').textContent = w.steps[step] || ''; cite(goal, K.CITE.worlds[w.id].steps[step] || ''); K.renderMe(); };
  const pips = (w) => { goal.querySelector('.pips').innerHTML = w.act?.play ? Array.from({ length: ROUNDS }, (_, i) => `<i class="${i < w.round ? 'on' : ''}"></i>`).join('') : ''; };
  const hint = (text, ok) => { const h = panel.querySelector('.hint'); if (h && h.textContent !== text) { h.textContent = text; h.classList.toggle('ok', !!ok); } };
  const verb = (w, v = '') => { if (w.verb !== v) { w.verb = v; K.renderMe(); } };
  const chime = (from = 0) => [0, 2, 4].forEach((n, i) => Sound.tone(PENTA[(from + n) % PENTA.length] / 2, 0.5, 'triangle', 0.12, i * 0.08));
  const buzz = () => Sound.tone(150, 0.28, 'triangle', 0.14, 0, 0.7);
  // a bar from `min` to `max` with a zone to hit and a marker
  function gauge(name, unit, max, min = 0, more = '') {
    panel.innerHTML = `<div class="track"><i class="zone"></i><u class="mark"></u></div><div class="ends"><span>${String(min).replace('-', '−')}</span><b></b><span>${String(max).replace('-', '−')} ${unit}</span></div>${more}<p class="hint" role="status"></p>`; panel.hidden = false;
    const zone = panel.querySelector('.zone'), mark = panel.querySelector('.mark'), b = panel.querySelector('.ends b'), at = (v) => clamp((v - min) / (max - min), 0, 1) * 100;
    return { zone(lo, hi) { zone.style.left = at(lo) + '%'; zone.style.width = at(hi) - at(lo) + '%'; }, in(yes) { zone.classList.toggle('in', yes); }, at(v, digits = 0) { mark.style.left = at(v) + '%'; const s = `${name} ${v.toFixed(digits).replace('-', '−')} ${unit}`; if (b._s !== s) b.textContent = b._s = s; } };
  }
  // small lights that move along a path; fn(i, t, q) puts number i at q
  function motes(scene, n, color, fn, size = 0.16) {
    const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(size, 1), stain(color, { fill: 0.75, rim: 0.7 }), n), q = { x: 0, y: 0, z: 0, s: 1 }; m.frustumCulled = false; for (let i = 0; i < n; i++) m.setMatrixAt(i, place(0, 0, 0, 0, 0)); scene.add(m); // out of sight until they move
    return Object.assign((t) => { for (let i = 0; i < n; i++) { q.s = 1; fn(i, t, q); m.setMatrixAt(i, place(q.x, q.y, q.z, 0, Math.max(0, q.s))); } m.instanceMatrix.needsUpdate = true; }, { m });
  }

  // ───────────────────────── a cell in any of the scenes. `lit` is its steady glow, `flash` fades, `dim` darkens it, `seen` grows it in
  function cell(scene, look, x, z, h, s) {
    const { g, mats, low } = look, o = { g, mats, x, z, h, s, low, lit: 0, flash: 0, sq: 0, dim: 0, show: 1, seen: true, ph: R(0, TAU), base: mats.map((m) => [m.uniforms.uFill.value, m.uniforms.uRim.value]) }; g.rotation.y = h; scene.add(g); return o;
  }
  function paint(o, dt, t) {
    o.flash *= Math.exp(-2.6 * dt); if (o.q) o.q = Math.max(0, o.q - dt); o.show = lerp(o.show, +o.seen, ease(6, dt)); o.g.visible = o.show > 0.01;
    o.mats.forEach((m, i) => { m.uniforms.uFlash.value = (o.lit + o.flash * 0.5) * (1 - o.dim * 0.8); m.uniforms.uFill.value = o.base[i][0] * (1 - o.dim * 0.8); m.uniforms.uRim.value = o.base[i][1] * (1 - o.dim * 0.72); });
    const b = 1 + Math.sin(t * 1.6 + o.ph) * 0.012 * (1 - o.dim), s = o.s * o.show * (1 - o.dim * 0.12); o.g.scale.set(s * (1 - o.sq) * (o.sx || 1), s * b * (1 + o.sq * 0.6), s * (1 + o.sq * 0.5) * (o.sz || 1)); o.g.position.set(o.x + (o.ox || 0), (o.y || 0) - o.low * s + 0.12, o.z + (o.oz || 0));
  }

  // ───────────────────────── the acts
  const spots = []; // labels in the picture
  const you = Object.assign(document.createElement('div'), { className: 'wl', textContent: 'You' }); you.style.opacity = 0; $('#labels').append(you);
  const tags = [0, 1, 2, 3].map(() => { const d = document.createElement('div'); d.className = 'wl tag'; d.style.opacity = d._o = 0; $('#labels').append(d); return d; }), untag = () => tags.forEach((d) => { d.style.opacity = d._o = 0; }); // names of what moves in the picture
  const ahead = (w) => w.n + (w.beaten && w.n + 1 === w.play ? 2 : 1); // a game you won is not in the way when you go back and read on
  const storyOf = (w) => w && !w.act.play && !w.done, groupOf = (a, i) => a.groups?.find((q) => i >= q.from && i <= q.to), deep = tale.querySelector('.deep'), dig = tale.querySelector('.dig');
  function details(open) { deep.hidden = !open; dig.setAttribute('aria-expanded', !!open); dig.textContent = open ? 'Close details' : 'Details'; deep.scrollTop = 0; K.measure(); } // the longer text under a caption
  function caption(w) {
    const a = w.act, it = a.items?.[w.item], src = K.CITE.worlds[w.id], q = groupOf(a, w.item), then = q && a.groups[a.groups.indexOf(q) + 1], last = !a.items || w.item === a.items.length - 1, n = then ? then.name : a.steps && !last ? a.items[w.item + 1].name : w.parts[ahead(w)] || 'Finish', part = PART[w.n];
    tale.querySelector('h2').textContent = it?.name || a.name; tale.querySelector('p').textContent = glue((it?.used && it.after) || it?.text || a.text);
    cite(tale, !it ? src.organ : it.used && it.after ? src.after[it.key] : src[part][it.key]); const g = tale.querySelector('.grp'); g.hidden = !q; if (q) g.textContent = `${q.name}, ${w.item - q.from + 1} of ${q.to - q.from + 1}`;
    const more = it ? w.more?.[part]?.[it.key] : w.more?.organ; dig.hidden = !more; if (more) { deep.querySelector('p').textContent = glue(more); cite(deep, it ? src.more[part][it.key] : src.more.organ); }
    tale.querySelectorAll('.dots button').forEach((b, i) => { b.setAttribute('aria-current', i === w.item); b.hidden = !!q && (i < q.from || i > q.to); }); tale.querySelector('.dots').classList.toggle('many', !q && a.items?.length > 10); spots.forEach((s, i) => { s.classList.toggle('on', i === w.item); s.hidden = !!q && (i < q.from || i > q.to); });
    arrow.querySelector('span').textContent = n; arrow.setAttribute('aria-label', 'Next: ' + n); rear.hidden = !behind(w); verb(w, it && !it.used ? it.verb : ''); const act = tale.querySelector('.do'); act.hidden = !w.verb; act.textContent = w.verb;
  }
  function choose(w, i, quiet) {
    const a = w.act, it = a.items[i]; if (!it) return; w.item = i; w.read = 0; it.used = false; untag(); tags.forEach((d, n) => { const q = it.tags?.[n]; if (q) { d.textContent = q[0]; d.style.setProperty('--k', q[1]); } }); w.shot = it.shot || a.shot; details(false); it.on?.(); caption(w);
    if (!quiet) Sound.tone(PENTA[i % PENTA.length], 0.18, 'sine', 0.08);
  }
  // the card before this one: [act, item]. From the game, or from the first card after it, that is the card where you left the story
  function behind(w) { if (!w.act || w.done) return null; if (storyOf(w) && w.item) return [w.n, w.item - 1]; if (w.act.play || w.acts[w.n - 1]?.play) return w.from; const a = w.acts[w.n - 1]; return a ? [w.n - 1, a.items ? a.items.length - 1 : 0] : null; }
  function back(w) { const to = behind(w); if (!to || K.busy()) return; w.auto = false; Sound.tone(PENTA[1], 0.2, 'sine', 0.09); to[0] === w.n ? choose(w, to[1], true) : go(w, to[0], false, to[1]); }
  function go(w, n, now, item = 0) {
    const a = w.acts[n]; if (!a) return finish(w); if (w.act && w.n < w.play && n >= w.play) w.from = [w.n, w.item];
    const turn = () => {
      w.act?.leave?.(); spots.splice(0).forEach((s) => s.remove()); untag(); w.jobs = []; w.n = n; w.item = 0; w.act = a; w.age = w.read = w.beat = 0; w.done = false; w.auto = !a.steps; w.want = w.focus = null; w.phase = ''; panel.hidden = win.hidden = arrow.hidden = true; panel.innerHTML = ''; goal.querySelector('p').textContent = ''; cite(goal, '');
      if (a.build) { a.build(); a.build = null; }
      const [x, z, h] = w.home; w.hold = { x, z, h }; P.x = x; P.z = z; P.heading = h; w.shot = a.shot || null; K.scene(a.scene || w.scene, !a.scene); tale.hidden = !!a.play; verb(w);
      if (a.play) { w.round = 0; a.enter?.(); w.begin(); }
      else {
        tale.classList.toggle('solo', !a.items); details(false); tale.querySelector('.extra').innerHTML = ''; a.extra?.(tale.querySelector('.extra')); tale.querySelector('.skip').innerHTML = `Skip<span> to the ${n < w.play ? 'game' : 'end'}</span>`;
        tale.querySelector('.dots').innerHTML = a.items ? a.items.map((it, i) => `<button data-i="${i}" aria-label="${esc(it.name)}"><i></i></button>`).join('') : '';
        a.items?.forEach((it, i) => { if (!it.at) return spots.push(Object.assign(document.createElement('i'), { _o: 0 })); const b = document.createElement('button'); b.className = 'spot'; b.tabIndex = -1; b.textContent = it.label || it.name; b.style.opacity = 0; b.onclick = () => { w.auto = false; choose(w, i); K.focus(); }; $('#labels').append(b); spots.push(b); });
        a.enter?.(); a.items ? choose(w, item, true) : caption(w); if (item) w.auto = false;
      }
      rear.hidden = !behind(w);
      pips(w); K.renderMe(); K.measure();
    };
    now || a.flow ? turn() : K.cut(turn);
  }
  function next(w) { if (K.busy() || !storyOf(w)) return; w.auto = false; Sound.tone(PENTA[4], 0.2, 'sine', 0.1); const a = w.act, q = groupOf(a, w.item); if (q && q.to < a.items.length - 1) { w.auto = true; choose(w, q.to + 1); } else a.steps && w.item < a.items.length - 1 ? choose(w, w.item + 1) : go(w, ahead(w)); }
  function story(w, dt) {
    if (w.done) return; const a = w.act; w.read += dt; if (arrow.hidden && w.age > 1.4) arrow.hidden = false;
    if (a.items && !a.steps) { // it plays like a film until you pick something yourself
      const need = 2.4 + a.items[w.item].text.length * 0.05, dot = tale.querySelectorAll('.dots i')[w.item]; if (dot) dot.style.setProperty('--p', w.auto ? clamp(w.read / need, 0, 1) : 1);
      const end = groupOf(a, w.item)?.to ?? a.items.length - 1; if (w.auto && w.read > need) w.item < end ? choose(w, w.item + 1) : (w.auto = false); // a group ends with the arrow, so you decide when to go on
      arrow.classList.toggle('hot', !w.auto && w.item === end);
    } else arrow.classList.toggle('hot', w.age > 6 || !!a.steps);
    a.items?.forEach((it, i) => { if (it.at && !spots[i].hidden) K.screen(spots[i], ...it.at(), w.age > 0.5 ? 1 : 0, -100, i === w.item); });
    a.items?.[w.item].tags?.forEach((q, i) => { const p = q[2](); if (p) K.screen(tags[i], ...p, clamp((w.read - 0.5) * 3, 0, 1), -100, true); else tags[i].style.opacity = tags[i]._o = 0; }); // no place means nothing to name right now
  }
  for (const ev of ['pointerover', 'focusin', 'click']) tale.querySelectorAll('.cites').forEach((c) => c.addEventListener(ev, () => { const w = made[P.world]; if (w) w.auto = false; })); // time to look something up
  dig.addEventListener('click', () => { const w = made[P.world]; if (w) w.auto = false; details(deep.hidden); });
  tale.addEventListener('click', (e) => { const w = made[P.world], b = e.target.closest('button'); if (!b || !storyOf(w) || K.busy()) return; if (b.dataset.i) { w.auto = false; choose(w, +b.dataset.i); } else if (b.className === 'do') { w.press(true); K.focus(); } else if (b.className === 'skip') w.n < w.play ? go(w, w.play) : finish(w); });
  arrow.addEventListener('click', () => { const w = made[P.world]; if (w) next(w); K.focus(); });
  rear.addEventListener('click', () => { const w = made[P.world]; if (w) back(w); K.focus(); });

  // one more round done: go on, or end the game
  function scored(w, then, wait = 1.9) { w.round++; pips(w); K.renderMe(); chime(w.round); K.kick(7); K.flash(0.6); w.beaten ||= w.round >= ROUNDS; w.after(wait, () => (w.round < ROUNDS ? then() : go(w, w.n + 1))); }
  function finish(w) {
    const first = K.win(w.id), well = w.act.items?.[0]; if (!w.act.play && well) { w.item = 0; w.shot = well.shot || w.act.shot; well.on?.(); } // the last picture is the healthy one
    w.done = true; w.jobs = []; untag(); verb(w); tale.hidden = arrow.hidden = rear.hidden = panel.hidden = true; spots.forEach((s) => { s.style.opacity = 0; s._o = 0; }); K.renderMe(); chime(1); if (first) [0, 2, 4, 6].forEach((n, i) => Sound.tone(PENTA[n], 0.9, 'triangle', 0.1, 0.2 + i * 0.1));
    win.innerHTML = `<h2 id="wonh">${esc(w.win[0])}</h2><p>${esc(glue(w.win[1]))}</p>${K.cite(K.CITE.worlds[w.id].win)}<div class="btns">${w.project ? `<button class="go" data-do="visit">${esc(w.link)}</button>` : ''}<button data-do="again">Play again</button><button data-open="sources" data-at="${w.id}">All sources</button><button data-do="leave">Leave</button></div>`;
    win.hidden = false; win.querySelector('button').focus({ preventScroll: true });
  }
  win.addEventListener('click', (e) => { const b = e.target.closest('[data-do]'), w = made[P.world]; if (!b || !w || K.busy()) return; if (b.dataset.do === 'visit') K.visit(w.project); else if (b.dataset.do === 'again') { win.hidden = true; go(w, w.play); K.focus(); } else K.leave(); });

  // ───────────────────────── a scene of its own, and the row of cells every organ has
  function stage(w, { floor = true, size = 44 } = {}) {
    const s = new THREE.Scene(); s.background = new THREE.Color(K.INK); const kids = s.children.length, back = K.backdrop(s, size, { coarse: K.coarse, rand: R, fibres: floor ? 40 : 0, dust: K.coarse ? 160 : 300, edge: new THREE.Color(w.color).multiplyScalar(0.5) });
    if (!floor) s.children[kids].visible = false; s.userData.back = back; return s;
  }
  // `cast` says how each cell looks: [cell from cells.glb or a function, size, heading, extra(o, scene) → fn(t) for what it does]
  // With w.groups the cells come on in groups. A group is built when you first see it, so a long list does not hold up the page
  function lineup(w, cast) {
    const GAP = 8.6, all = Object.fromEntries(w.who.map((q) => [q[0], q])), sets = (w.groups || [['', w.who.map((q) => q[0])]]).map(([name, keys]) => ({ name, keys, made: false })), a = { name: w.parts[1], items: [] }; let s, cur = null;
    for (const q of sets) { q.from = a.items.length; q.keys.forEach((k) => { const [key, name, text] = all[k]; a.items.push({ key, name, text, q }); }); q.to = a.items.length - 1; q.list = a.items.slice(q.from); } if (w.groups) a.groups = sets;
    const make = (q) => {
      const n = q.list.length; q.made = true; q.box = new THREE.Group(); s.add(q.box);
      q.list.forEach((it, i) => {
        const [look, size = 1.5, h = 0, extra, top = 3.6] = cast[it.key], u = i - (n - 1) / 2, x = u * GAP, z = -u * u * 0.55 + 2;
        const o = (it.o = cell(q.box, typeof look === 'string' ? K.cloneCell(look) : look(), x, z, h, size)), d = K.disc(it.key === w.id ? w.color : '#5a63a8'); d.position.set(x, 0.05, z); d.scale.setScalar(0.62); q.box.add(d); it.disc = d; it.run = extra?.(o, q.box);
        it.at = () => [x, top, z - 0.6]; it.shot = { x: x * 0.86, y: top > 5 ? 3.3 : 1.4, z, w: 20, h: top > 5 ? 15.5 : 11.5, el: top > 5 ? 0.5 : 0.62 };
      });
    };
    const show = (q) => { if (q === cur) return; cur = q; if (!q.made) make(q); sets.forEach((p) => { if (p.box) p.box.visible = p === q; }); q.list.forEach((it) => { it.o.show = 0; }); };
    a.build = () => { s = a.scene = stage(w); show(sets[0]); };
    a.items.forEach((it) => { it.at = () => [0, 0, 0]; it.on = () => { show(it.q); w.shot = it.shot; it.o.flash = 1; K.ring(it.o.x, it.o.z, w.color, 5); }; });
    a.update = (dt, t) => cur.list.forEach((it) => { const on = it === a.items[w.item]; it.o.lit = lerp(it.o.lit, on ? 0.07 : 0, ease(4, dt)); it.o.dim = lerp(it.o.dim, on ? 0 : 0.35, ease(4, dt)); it.disc.material.uniforms.uHot.value = lerp(it.disc.material.uniforms.uHot.value, +on, ease(4, dt)); paint(it.o, dt, t); it.run?.(t, dt); });
    return a;
  }

  // your job, one step after the other. `more` has what a step adds: shot, tags, on()
  const job = (w, shot, more) => ({ name: w.parts[3], steps: true, flow: true, shot, items: w.job.map(([key, name, text]) => ({ key, name, text, ...more[key] })) });

  // small things the cells in the row do: eat debris, or carry a piece of vessel with blood in it
  const eat = (o, s) => motes(s, 15, '#c9d2ff', (i, t, q) => { const u = (t * 0.21 + i / 15) % 1, a = i * 2.4, r = 5 * (1 - u); q.x = o.x + Math.cos(a) * r; q.z = o.z + Math.sin(a) * r; q.y = 1.1; q.s = Math.min(1, u * 6) * (0.65 + (i % 3) * 0.45) * Math.min(1, r / 1.2); }, 0.18);
  const vessel = (w, color, y, breathes) => (o, s) => {
    const g = new THREE.CylinderGeometry(1.25, 1.25, 8.4, 40, 12, true); g.rotateZ(Math.PI / 2); const tube = new THREE.Mesh(g, stain(color, { fill: 0.03, rim: 0.9, pow: 2, wob: 0.08 })); tube.position.set(o.x, 1.3, o.z); s.add(tube);
    const n = 7, red = new THREE.InstancedMesh(K.prop('prop_rbc')[0].geometry, K.bloodLook, n); red.frustumCulled = false; s.add(red); o.y = y; let q = 0;
    return (t, dt) => { q = lerp(q, breathes && o.dim < 0.1 ? Math.max(0, Math.sin(t * 1.4)) : 0, ease(3, dt || 0)); tube.scale.set(1, 1 - q * 0.22, 1 - q * 0.22); for (let i = 0; i < n; i++) { const u = (i / n + t * 0.11) % 1; red.setMatrixAt(i, place(o.x - 3.9 + u * 7.8, 1.3 + Math.sin(i * 2.4) * 0.25, o.z + Math.cos(i * 3.1) * 0.25, i, Math.min(1, u * 9, (1 - u) * 9) * 0.62, t + i, i)); } red.instanceMatrix.needsUpdate = true; };
  };

  const S = { job, eat, vessel, cite, ROUNDS, goal, panel, tale, pick, tell, pips, hint, verb, chime, buzz, gauge, motes, cell, paint, caption, scored, stage, lineup };
  function make(id) {
    const c = CELLS[id].color, w = { id, ...WORLDS[id], color: c, scene: new THREE.Scene(), R: 36, solids: [], cells: [], home: [0, 0, 0], hold: null, focus: null, shot: null, want: null, verb: '', beat: 0, round: 0, phase: '', jobs: [], acts: [], act: null, n: 0, item: 0, play: 4, done: false };
    w.scene.background = new THREE.Color(K.INK);
    w.scene.userData.back = K.backdrop(w.scene, w.R, { coarse: K.coarse, rand: R, fibres: id === 'chondro' ? 0 : 60, dust: K.coarse ? 260 : 520, edge: new THREE.Color(c).multiplyScalar(0.7) });
    w.after = (s, fn) => w.jobs.push({ s, fn }); // waits with the game, so a dialog pauses it too
    w.cell = (kind, x, z, h, s) => { const o = cell(w.scene, K.cloneCell(kind), x, z, h, s); w.cells.push(o); return o; };
    // the tissue around you: hidden while you look at yourself, then it grows in from near to far
    w.reveal = (yes, now) => { w.jobs = w.jobs.filter((j) => !j.grow); w.cells.forEach((o) => { if (!yes) { o.seen = false; o.show = 0; } else if (now) { o.seen = true; o.show = 1; } else if (!o.seen) w.jobs.push({ grow: true, s: 0.15 + Math.hypot(o.x - w.home[0], o.z - w.home[1]) * 0.035, fn: () => { o.seen = true; o.flash = 0.6; } }); }); };
    code[id](w, K, S);
    const step = w.update, { press, key, sub, tap } = w;
    w.update = (dt, t) => {
      for (const j of [...w.jobs]) if ((j.s -= dt) <= 0) { const i = w.jobs.indexOf(j); if (i < 0) continue; w.jobs.splice(i, 1); j.fn(); }
      const a = w.act; w.age += dt; a.update?.(dt, t); if (!a.scene) { step(dt, t); w.cells.forEach((o) => paint(o, dt, t)); } if (!a.play) story(w, dt);
      K.screen(you, ...(w.meAt || [P.x, 3.4, P.z - 1.2]), a.play && w.hold && w.age > 0.8 ? 1 : 0);
    };
    w.sub = () => (w.done ? 'World finished' : w.act.play ? sub?.() || `Round ${Math.min(w.round + 1, ROUNDS)} of ${ROUNDS}` : w.parts[w.n]);
    w.press = (down) => { if (w.act.play) return press?.(down); const it = w.act.items?.[w.item]; if (down && storyOf(w) && it?.verb && !it.used) { if (!it.again) it.used = true; it.press(); caption(w); } };
    w.key = (k) => {
      if (w.act.play) return key?.(k); if (w.done) return false;
      if (k === 'arrowright' || k === 'enter' || (k === ' ' && !w.verb)) { const q = groupOf(w.act, w.item); if (k === 'arrowright' && q && w.item < q.to) { w.auto = false; choose(w, w.item + 1); } else next(w); return true; }
      if (k === 'arrowleft') { back(w); return true; } return false;
    };
    w.tap = (x, y) => { if (w.act.play) return tap?.(x, y); if (!storyOf(w) || !w.act.items?.[0].at) return; const near = spots.map((s, i) => { if (s.hidden) return [1e9, i]; const b = s.getBoundingClientRect(); return [Math.hypot(b.left + b.width / 2 - x, b.bottom + 40 - y), i]; }).sort((a, b) => a[0] - b[0])[0]; if (near[0] < 110) { w.auto = false; choose(w, near[1]); } }; // a tap on the cell itself works too
    return w;
  }

  const made = {}, code = {}, waits = {};
  return {
    ready: (id) => !!code[id], load: (id) => (waits[id] ??= FILES[id]().then((m) => { code[id] = m.default; }).catch((e) => { delete waits[id]; throw e; })),
    open(id) { const w = (made[id] ??= make(id)); P.world = id; w.act = w.from = null; w.beaten = false; goal.querySelector('strong').textContent = w.name; goal.hidden = false; go(w, 0, true); return w; },
    close(w) { w.act?.leave?.(); w.quiet?.(); K.screen(you, 0, 0, 0, 0); w.jobs = []; w.act = w.acts[0]; spots.splice(0).forEach((s) => s.remove()); untag(); P.world = null; goal.hidden = panel.hidden = win.hidden = tale.hidden = arrow.hidden = rear.hidden = true; panel.innerHTML = ''; },
    list: made, go: (n) => go(made[P.world], n), next: () => next(made[P.world]), back: () => back(made[P.world]),
  };
}
