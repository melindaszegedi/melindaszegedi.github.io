// The puzzle of the neuron game, without any picture: symbols, a hidden rule, and deals in which exactly one signal fits.
// The next neuron only responds to one kind of signal. dev/rules.mjs plays thousands of these to check that it is fair.
export const FEATURES = { shape: ['circle', 'triangle', 'square', 'star'], color: ['blue', 'yellow', 'white', 'red'], count: [1, 2, 3, 4] };
const KEYS = Object.keys(FEATURES), USED = 3; // every round uses three of the four values of a feature
//        features in the rule, signals on offer, held back by GABA, right in a row to win, mistakes before a new rule, right in a row before the rule changes
export const ROUNDS = [{ parts: 1, n: 3, block: 0, need: 4, miss: 5 }, { parts: 2, n: 3, block: 0, need: 4, miss: 7 }, { parts: 2, n: 4, block: 1, need: 4, miss: 9, shift: 3 }];

export const fits = (rule, s) => Object.keys(rule).every((k) => rule[k] === s[k]);
const same = (a, b) => KEYS.every((k) => a[k] === b[k]);
export const say = (s) => `${['one', 'two', 'three', 'four'][s.count - 1]} ${s.color} ${s.shape}${s.count > 1 ? 's' : ''}`;
// the rule in words: "blue symbols", "two circles", "two blue symbols"
export const name = (r) => [r.count && ['one', 'two', 'three', 'four'][r.count - 1], r.color, (r.shape || 'symbol') + (r.count === 1 ? '' : 's')].filter(Boolean).join(' ');

export function puzzle(round, rand = Math.random) {
  const spec = ROUNDS[round], pick = (a) => a[Math.floor(rand() * a.length)], mix = (a) => { const b = [...a]; for (let i = b.length - 1; i; i--) { const j = Math.floor(rand() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const sets = Object.fromEntries(KEYS.map((k) => [k, mix(FEATURES[k]).slice(0, USED)])), any = () => Object.fromEntries(KEYS.map((k) => [k, pick(sets[k])]));
  const rule = Object.fromEntries(mix(KEYS).slice(0, spec.parts).map((k) => [k, pick(sets[k])])), o = { spec, sets, rule, streak: 0, miss: 0, tries: [], signals: [], blocked: -1, changed: !spec.shift, over: '' };
  o.deal = () => {
    if (spec.parts === 1) { const cols = KEYS.map((k) => mix(sets[k])); o.signals = Array.from({ length: spec.n }, (_, i) => Object.fromEntries(KEYS.map((k, j) => [k, cols[j][i]]))); } // every value once, so any simple rule has one answer and the deal gives nothing away
    else { const list = [{ ...any(), ...o.rule }]; while (list.length < spec.n) { const s = any(); if (!fits(o.rule, s) && !list.some((q) => same(q, s))) list.push(s); } o.signals = mix(list); }
    o.blocked = spec.block ? pick(o.signals.map((s, i) => (fits(o.rule, s) ? -1 : i)).filter((i) => i >= 0)) : -1; return o.signals;
  };
  // pass on signal i. → { fit, shift: the rule has changed, over: 'won' or 'lost' }
  o.pass = (i) => {
    const s = o.signals[i]; if (!s || i === o.blocked || o.over) return null; const fit = fits(o.rule, s); let shift = false; o.tries.push({ ...s, fit });
    if (fit) o.streak++; else { o.streak = 0; o.miss++; }
    if (!o.changed && o.streak >= spec.shift) { const [keep, drop] = mix(Object.keys(o.rule)), free = KEYS.find((k) => !(k in o.rule)); o.rule = { [keep]: o.rule[keep], [free]: pick(sets[free]) }; o.changed = shift = true; o.dropped = drop; o.streak = o.miss = 0; }
    else if (o.changed && o.streak >= spec.need) o.over = 'won'; else if (o.miss >= spec.miss) o.over = 'lost'; return { fit, shift, over: o.over };
  };
  o.deal(); return o;
}
