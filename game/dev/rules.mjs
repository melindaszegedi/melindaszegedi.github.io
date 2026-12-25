// Plays the neuron game thousands of times without a picture. Run: node game/dev/rules.mjs
// It checks that exactly one signal fits every time, that someone who thinks always wins, and that clicking at random rarely does.
import { puzzle, fits, ROUNDS } from '../worlds/rules.js';

const N = +process.argv[2] || 4000, KEYS = ['shape', 'color', 'count'];
const seeded = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const rules = (sets, parts) => (parts === 1 ? KEYS.flatMap((k) => sets[k].map((v) => ({ [k]: v }))) : KEYS.flatMap((a, i) => KEYS.slice(i + 1).flatMap((b) => sets[a].flatMap((v) => sets[b].map((u) => ({ [a]: v, [b]: u }))))));
let bad = 0; const fail = (s) => { if (bad++ < 5) console.log('✗ ' + s); };

function play(round, how, rand) {
  const p = puzzle(round, rand); let left = rules(p.sets, p.spec.parts);
  for (let turn = 0; turn < 300; turn++) {
    const ok = p.signals.filter((s) => fits(p.rule, s)); if (ok.length !== 1) fail(`round ${round + 1}: ${ok.length} signals fit`); if (p.blocked >= 0 && fits(p.rule, p.signals[p.blocked])) fail('GABA holds back the right one'); if (p.blocked < 0 !== !p.spec.block) fail('GABA block missing');
    const open = p.signals.map((_, i) => i).filter((i) => i !== p.blocked); let i;
    if (how === 'random') i = open[Math.floor(rand() * open.length)];
    else {
      if (how === 'strict') left = left.filter((r) => p.signals.filter((s) => fits(r, s)).length === 1); // knows that exactly one fits
      const votes = open.map((k) => left.filter((r) => fits(r, p.signals[k])).length), top = Math.max(...votes), best = open.filter((_, k) => votes[k] === top); i = best[Math.floor(rand() * best.length)];
    }
    const s = p.signals[i], kept = p.rule, r = p.pass(i); if (!r) { fail('a signal could not be passed on'); break; }
    if (r.over) return { won: r.over === 'won', turns: turn + 1, miss: p.tries.filter((q) => !q.fit).length };
    if (r.shift) { left = rules(p.sets, 2); if (JSON.stringify(kept) === JSON.stringify(p.rule)) fail('the rule did not change'); } else if (how !== 'random') { left = left.filter((q) => fits(q, s) === r.fit); if (!left.length) fail('no rule explains the answers'); }
    p.deal();
  }
  fail('a game never ended'); return { won: false, turns: 300, miss: 99 };
}

const say = { strict: 'uses every clue', simple: 'only learns from answers', random: 'clicks at random' };
for (let round = 0; round < ROUNDS.length; round++) for (const how of ['strict', 'simple', 'random']) {
  const rand = seeded(round * 7919 + how.length), list = Array.from({ length: N }, () => play(round, how, rand)), won = list.filter((q) => q.won), rate = won.length / N, mean = (k) => (list.reduce((a, q) => a + q[k], 0) / N).toFixed(1);
  console.log(`round ${round + 1}, ${say[how]}: wins ${(rate * 100).toFixed(1)}%, ${mean('turns')} signals, ${mean('miss')} mistakes, at most ${Math.max(...list.map((q) => q.miss))}`);
  if (how === 'strict' && rate < 1) fail(`round ${round + 1}: a player who uses every clue lost`); if (how === 'simple' && rate < 0.9) fail(`round ${round + 1} is too hard`); if (how === 'random' && rate > 0.15) fail(`round ${round + 1} is won by clicking at random`);
}
console.log(bad ? `${bad} problems` : 'The puzzle is fair.'); process.exit(bad ? 1 : 0);
