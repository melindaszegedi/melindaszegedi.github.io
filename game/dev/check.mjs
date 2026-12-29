// usage: node game/dev/check.mjs
// Checks the texts in data.js against sources.js: every statement has a source, every source exists, is recent and is used, and no cell is left out.
import { readFileSync } from 'node:fs';
import { WORLDS, CELLS, PROJECTS, INTRO, FACTORS } from '../data.js';
import { REFS, RECIPES, CITE } from '../sources.js';
import { MOLECULES, NAMES, finder, wordsOf } from '../molecules.js';

const OLDEST = 2017, bad = [], used = new Set(), say = (...a) => bad.push(a.join(' '));
const need = (where, keys) => { if (!keys) return say('no source:', where); for (const k of keys.split(' ')) { used.add(k); if (!REFS[k]) say('unknown source', k, 'at', where); } };
const match = (where, texts, cites = {}) => { for (const k of texts) need(`${where}.${k}`, cites[k]); for (const k of Object.keys(cites)) if (!texts.includes(k)) say('source without a text:', `${where}.${k}`); };

const FILE = { neuron: 'brain', cardio: 'heart', chondro: 'cartilage', astrocyte: 'capillary', endothelial: 'barrier', entero: 'gut', hsc: 'marrow' }, file = (n) => readFileSync(new URL(`../worlds/${n}.js`, import.meta.url), 'utf8'), CASTS = file('cast').split('export const ').slice(1); // the figures some worlds share

for (const [k, c] of Object.entries(CELLS)) { if (c.fact) need(`fact.${k}`, CITE.fact[k]); if (RECIPES[k]?.[1]) need(`recipe.${k}`, RECIPES[k][1]); }
for (const [id, w] of Object.entries(WORLDS)) {
  const c = CITE.worlds[id], own = file(FILE[id] || id), code = own + CASTS.filter((q) => own.includes(q.split(' ')[0] + '(w')).join('');
  if (!w.signal?.[1]) say('no signal for the gap:', id); else need(`${id}.signal`, c.signal);
  need(`${id}.organ`, c.organ); need(`${id}.win`, c.win); match(`${id}.steps`, Object.keys(w.told), c.steps);
  for (const part of ['who', 'you', 'job', 'cases']) {
    const keys = w[part].map((q) => q[0]); if (new Set(keys).size < keys.length) say('a key is used twice:', `${id}.${part}`); match(`${id}.${part}`, keys, c[part]);
    const more = w.more?.[part]; if (more) { match(`${id}.more.${part}`, Object.keys(more), c.more?.[part]); for (const k of Object.keys(more)) if (!keys.includes(k)) say('details without a caption:', `${id}.${part}.${k}`); }
  }
  if (w.more?.organ) need(`${id}.more.organ`, c.more?.organ);
  match(`${id}.after`, w.cases.filter((q) => q[4]).map((q) => q[0]), c.after);
  const who = w.who.map((q) => q[0]); for (const k of who) if (!new RegExp(`\\b${k}\\b`).test(code)) say('no figure for the cell', `${id}.${k}`);
  if (w.groups) { const all = w.groups.flatMap((q) => q[1]); for (const k of who) if (all.filter((q) => q === k).length !== 1) say('not in exactly one group:', `${id}.${k}`); for (const k of all) if (!who.includes(k)) say('group has an unknown cell:', `${id}.${k}`); }
}
for (const [id, keys] of Object.entries(CITE.intro)) { need(`intro.${id}`, keys); if (!INTRO.some((q) => q.id === id)) say('source without a text:', `intro.${id}`); }
for (const q of INTRO) if (!CITE.intro[q.id] && !['me', 'next', 'end'].includes(q.id)) say('no source:', `intro.${q.id}`); // these three say nothing scientific
for (const [id, keys] of Object.entries(CITE.projects)) { need(`projects.${id}`, keys); if (!PROJECTS.some((p) => p.id === id)) say('unknown project', id); }
const mols = MOLECULES.flatMap((g) => g.list), factors = Object.values(FACTORS).flat().map((f) => f.name), text = [...Object.values(WORLDS).map(wordsOf), ...INTRO.flatMap((q) => q.lines), ...Object.values(CELLS).map((c) => `${c.recipe}\n${c.fact || ''}`), ...Object.values(RECIPES).map((r) => r[0]), ...factors].join('\n');
for (const [name, , keys] of NAMES) need(`names.${name}`, keys);
for (const m of mols) { need(`molecules.${m[0]}`, m[3]); if (!m[2]) say('no explanation:', m[0]); if (!finder(m).test(text)) say('not in the game:', m[0]); if (mols.filter((q) => q[0] === m[0]).length > 1) say('molecule is there twice:', m[0]); }
for (const f of factors) if (!mols.some((m) => m[0] === f)) say('no explanation for the molecule', f);
for (const [k, r] of Object.entries(REFS)) { if (r.year < OLDEST) say('older than', OLDEST + ':', k); if (!used.has(k)) say('source is not used:', k); if (!/^https:\/\/doi\.org\/10\.\d{4,}\//.test(r.url)) say('no DOI:', k); }
const dois = Object.entries(REFS).map(([k, r]) => [r.url.toLowerCase(), k]); dois.forEach(([u, k], i) => { const j = dois.findIndex((d) => d[0] === u); if (j < i) say('same paper twice:', dois[j][1], k); });

const n = Object.values(WORLDS); console.log(`${n.length} worlds, ${n.reduce((a, w) => a + w.who.length, 0)} cells, ${mols.length} molecules, ${Object.keys(REFS).length} papers`);
if (bad.length) { console.log(bad.join('\n')); process.exit(1); } console.log('all good');
