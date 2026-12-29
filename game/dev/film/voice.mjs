// usage: node game/dev/film/voice.mjs <work folder> <recording> [<second recording> …]
// Cuts Melinda's recordings into the sentences of the script and makes them sound good on top of music. Writes <work folder>/voice/stem-0.wav … and long.json with their lengths.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';

// where each sentence is, in seconds, one list for every recording. A sentence has several pieces where the voice stops for a moment
const CUTS = [{
  'stem-0': [[2.28, 3.96]], 'stem-1': [[4.74, 5.88], [6.2, 9.51]], 'stem-2': [[10.7, 12.51], [12.89, 14.74], [15.14, 15.83], [16.13, 17.51]], 'stem-3': [[18.7, 24.1]],
  'me-0': [[25.29, 26.27], [27, 27.87], [28.25, 29.33]], 'me-1': [[30.33, 32.43], [33.04, 34.44], [34.98, 37.03]],
  'how-0': [[38.38, 39.88], [40.2, 41.74], [42.13, 43.82]], 'how-1': [[44.7, 48.5]], 'how-2': [[49.38, 50.91], [51.56, 55.76], [56.39, 58.32]], 'how-6': [[59.27, 63.41]], 'how-8': [[64.59, 66.25], [66.54, 69.01]],
}, {
  'world-0': [[1.76, 3.42]], 'world-1': [[4.72, 8.75], [9.32, 11.27]], 'world-2': [[12.52, 15.77], [16.06, 16.84]], 'world-4': [[17.65, 18.41], [18.86, 21.12]], 'world-6': [[22.46, 24.31]], 'world-7': [[25.43, 28.49], [28.83, 29.8]],
  'cases-0': [[31.26, 32.28], [32.57, 35.57]], 'cases-1': [[37.2, 40.81]], 'cases-2': [[41.98, 45.29]],
  'next-0': [[46.82, 49.12], [49.42, 51.68]], 'end-0': [[52.76, 55.54]], 'end-1': [[56.74, 59.18]], 'end-2': [[59.99, 61.7], [62.48, 63.22]],
}, { // what the molecules are
  'how-3': [[1.55, 5.42]], 'how-4': [[6.45, 12.05]], 'how-5': [[13.42, 17.1], [17.42, 18.62]], 'how-7': [[20.14, 23.38], [24.41, 27.32]],
  'world-3': [[28.42, 30.17], [30.68, 31.81], [32.14, 33.42]], 'world-5': [[35.31, 37.72], [38.13, 40.7]], 'cases-3': [[42.61, 44.7], [45.05, 47.7]],
}];
const PAUSE = 0.32, BEFORE = 0.06, AFTER = 0.24; // the longest pause inside a sentence, and what is kept around it so that no sound is cut off
const TONE = [[], [], [['bell', 2150, 7, 1.1], ['bell', 1200, 1.5, 1.2], ['bell', 420, -1.5, 1]]]; // what a recording needs on top to sound like the others: the last one was dull around 2 kHz
const LOUD = -18.5; // LUFS on one channel, so about -16 on two, as usual on the web

const here = new URL('.', import.meta.url).pathname, [, , work, ...from] = process.argv, R = 48000, out = `${work}/voice`, tool = `${work}/isolate`; rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
if (!existsSync(tool) || statSync(tool).mtimeMs < statSync(`${here}isolate.swift`).mtimeMs) execFileSync('swiftc', ['-suppress-warnings', '-O', `${here}isolate.swift`, '-o', tool]);
if (from.length !== CUTS.length) throw new Error(`The times above are for ${CUTS.length} recordings, not ${from.length}`);

// ── one filter after the other
const db = (v) => 10 ** (v / 20), run = (x, [b0, b1, b2, a1, a2]) => { const y = new Float32Array(x.length); let p = 0, q = 0, r = 0, s = 0; for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + b1 * p + b2 * q - a1 * r - a2 * s; q = p; p = x[i]; s = r; r = v; y[i] = v; } return y; };
function eq(kind, f, gain, Q = 0.71) { // the usual formulas (RBJ)
  const A = 10 ** (gain / 40), w = (2 * Math.PI * f) / R, c = Math.cos(w), a = Math.sin(w) / (2 * Q), k = 2 * Math.sqrt(A) * a;
  const [b0, b1, b2, a0, a1, a2] = { high: [(1 + c) / 2, -(1 + c), (1 + c) / 2, 1 + a, -2 * c, 1 - a], bell: [1 + a * A, -2 * c, 1 - a * A, 1 + a / A, -2 * c, 1 - a / A], shelf: [A * (A + 1 + (A - 1) * c + k), -2 * A * (A - 1 + (A + 1) * c), A * (A + 1 + (A - 1) * c - k), A + 1 - (A - 1) * c + k, 2 * (A - 1 - (A + 1) * c), A + 1 - (A - 1) * c - k] }[kind];
  return [b0, b1, b2, a1, a2].map((v) => v / a0);
}
export function lufs(x) { // loudness as broadcasters measure it (ITU-R BS.1770)
  const k = run(run(x, [1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585]), [1, -2, 1, -1.99004745483398, 0.99007225036621]), H = R * 0.1, W = R * 0.4, l = [];
  for (let i = 0; i + W <= k.length || !i; i += H) { let s = 0; for (let j = i; j < Math.min(k.length, i + W); j++) s += k[j] ** 2; l.push(s / Math.min(W, k.length)); } const L = (v) => -0.691 + 10 * Math.log10(v + 1e-12), mean = (v) => v.reduce((a, b) => a + b, 0) / v.length, g = l.filter((v) => L(v) > -70), m = L(mean(g)) - 10; return L(mean(g.filter((v) => L(v) > m)));
}
// how loud it is right now, quick to rise and slower to fall
function follow(x, up, down) { const y = new Float32Array(x.length), a = Math.exp(-1 / (R * up)), b = Math.exp(-1 / (R * down)); let v = 0; for (let i = 0; i < x.length; i++) { const p = x[i] * x[i]; v = p > v ? a * v + (1 - a) * p : b * v + (1 - b) * p; y[i] = 10 * Math.log10(v + 1e-10); } return y; }

const said = {}, long = {};
for (const [n, cuts] of CUTS.entries()) {
  console.log(execFileSync(tool, [from[n], `${work}/isolated.wav`]).toString().trim());
  const raw = readFileSync(`${work}/isolated.wav`); let at = 12; while (raw.toString('latin1', at, at + 4) !== 'data') at += 8 + raw.readUInt32LE(at + 4); const size = Math.floor((raw.length - at - 8) / 8);
  // 1. the voice alone, with a little of the real room left in, or it sounds dead
  let x = new Float32Array(size); for (let i = 0; i < size; i++) x[i] = raw.readFloatLE(at + 8 + i * 8) * 0.88 + raw.readFloatLE(at + 12 + i * 8) * 0.12;
  // 2. the tone: no rumble, less boom, clearer consonants, some air
  for (const f of [eq('high', 75, 0), eq('high', 75, 0), eq('bell', 260, -4.5, 0.7), eq('bell', 1350, -1.5, 1), eq('bell', 3200, 4, 1), eq('shelf', 4300, 6.5), ...(TONE[n] || []).map((t) => eq(...t))]) x = run(x, f);
  // 3. every sentence: its pieces with shorter pauses, soft at the ends, all equally loud
  for (const [key, list] of Object.entries(cuts)) {
    const bits = list.map(([a, b], i) => { const prev = list[i - 1]?.[1] ?? -9, next = list[i + 1]?.[0] ?? 1e9; return { a: a - Math.min(BEFORE, (a - prev) / 2), b: b + Math.min(AFTER, (next - b) / 2), gap: i ? Math.min(PAUSE, a - prev) : 0, s: a, e: b }; });
    let t = BEFORE; bits.forEach((q, i) => { q.at = i ? t + q.gap : t; t = q.at + (q.e - q.s); }); const y = new Float32Array(Math.ceil((t + AFTER) * R));
    for (const q of bits) { const a = Math.round(q.a * R), n = Math.round((q.b - q.a) * R), o = Math.round((q.at - (q.s - q.a)) * R), i1 = R * Math.min(0.03, q.s - q.a), i2 = R * Math.min(0.12, (q.b - q.e) * 0.8); for (let i = 0; i < n; i++) if (o + i >= 0 && o + i < y.length) y[o + i] += (x[a + i] || 0) * Math.min(1, i / i1, (n - i) / i2); }
    const g = db(Math.max(-6, Math.min(9, -23 - lufs(y)))); said[key] = y.map((v) => v * g); long[key] = +(t - BEFORE).toFixed(3);
  }
}
// 4. sharp "s" sounds softer, then the difference between loud and quiet words smaller
for (const key in said) {
  let y = said[key]; const s = run(run(y, eq('high', 5200, 0)), eq('high', 5200, 0)), ls = follow(s, 0.001, 0.04), la = follow(y, 0.004, 0.12); let g = 1;
  y = y.map((v, i) => { const cut = Math.min(8, Math.max(0, ls[i] - Math.max(-44, la[i] - 9)) * 0.7); g += (db(-cut) - g) * 0.02; return v - s[i] * (1 - g); });
  const l = follow(y, 0.004, 0.14), T = -25, K = 10; let h = 1; said[key] = y.map((v, i) => { const o = l[i] - T, less = o < -K / 2 ? 0 : o > K / 2 ? o * 0.5 : (0.5 * (o + K / 2) ** 2) / (2 * K); h += (db(-less) - h) * 0.01; return v * h; });
}
// 5. the usual loudness for speech, and never too loud for a moment
const all = Float32Array.from(Object.values(said).flatMap((y) => [...y])), up = db(LOUD - lufs(all)); let top = 0, held = 0, count = 0;
for (const [key, y] of Object.entries(said)) {
  const CEIL = db(-2.5), LOOK = Math.round(R * 0.003), n = y.length, need = new Float32Array(n); for (let i = 0; i < n; i++) need[i] = Math.min(1, CEIL / (Math.abs(y[i] * up) + 1e-9)); let g = 1; const w = Buffer.alloc(44 + n * 2);
  w.write('RIFF', 0); w.writeUInt32LE(36 + n * 2, 4); w.write('WAVEfmt ', 8); w.writeUInt32LE(16, 16); w.writeUInt16LE(1, 20); w.writeUInt16LE(1, 22); w.writeUInt32LE(R, 24); w.writeUInt32LE(R * 2, 28); w.writeUInt16LE(2, 32); w.writeUInt16LE(16, 34); w.write('data', 36); w.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) { let m = 1; for (let k = i; k < Math.min(n, i + LOOK); k++) if (need[k] < m) m = need[k]; g += (m - g) * (m < g ? 0.06 : 0.0003); count++; if (g < 0.63) held++; const v = Math.max(-CEIL * 1.06, Math.min(CEIL * 1.06, y[i] * up * g)); top = Math.max(top, Math.abs(v)); w.writeInt16LE(Math.round(v * 32767), 44 + i * 2); }
  writeFileSync(`${out}/${key}.wav`, w);
}
writeFileSync(`${out}/long.json`, JSON.stringify({ before: BEFORE, long }, null, 1)); console.log(`${Object.keys(said).length} sentences, ${Object.values(long).reduce((a, b) => a + b, 0).toFixed(1)} s of speech, highest peak ${(20 * Math.log10(top)).toFixed(1)} dB, held back by more than 4 dB in ${((100 * held) / count).toFixed(1)}% of the time`);
