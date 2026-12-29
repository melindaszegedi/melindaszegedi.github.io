// usage: node game/dev/film/pace.mjs <folder>
// Writes timing.json: how long every sentence of the script stays on the screen. A sentence with a voice (voice.mjs) stays as long as it is spoken, but always long enough to read it.
// Without a voice, a longer sentence gets more time, and so does one with the names of molecules.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { INTRO } from '../../data.js';

const out = process.argv[2], spoken = `${out}/voice/long.json`, { long } = existsSync(spoken) ? JSON.parse(readFileSync(spoken)) : {}, LEAD = 0.45, GAP = long ? 0.3 : 0.25, TAIL = { cases: 1.3 }, timing = {}; let at = 0, fastest = 0;
for (const part of INTRO) {
  const marks = [], ends = []; let t = LEAD;
  for (const [i, line] of part.lines.entries()) { const voice = long?.[`${part.id}-${i}`] ?? 0, d = Math.max(voice, 0.3 + (line.length + 14 * (line.match(/\b[A-Z]+\d+\b/g) || []).length) / (voice ? 21 : 17.2)); marks.push(+t.toFixed(3)); ends.push(+(t + d).toFixed(3)); t += d + GAP; fastest = Math.max(fastest, line.length / (d + GAP)); }
  const dur = Math.round((t - GAP + (TAIL[part.id] || 0.4)) * 30) / 30; timing[part.id] = { at: +at.toFixed(4), dur, marks, ends }; at += dur;
}
mkdirSync(out, { recursive: true }); writeFileSync(`${out}/timing.json`, JSON.stringify(timing, null, 1));
console.log(Object.entries(timing).map(([k, q]) => `${k} ${q.dur.toFixed(1)}`).join('  '), ` total ${at.toFixed(1)} s, at most ${fastest.toFixed(1)} letters a second`);
