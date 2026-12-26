// For checks in the browser: await import('/game/dev/play.js'), then play.open('cardio'), play.act(4), play.see(2)
const g = window.game, wait = (ms) => new Promise((r) => setTimeout(r, ms)), $ = (s) => document.querySelector(s), w = () => g.world();
const errs = []; addEventListener('error', (e) => errs.push(e.message)); addEventListener('unhandledrejection', (e) => errs.push(String(e.reason)));
const until = async (ok, step = 0.5, most = 60) => { for (let i = 0; i < most && !ok(); i++) { g.tick(step); await wait(15); } return ok(); };
const key = (k) => dispatchEvent(Object.assign(new KeyboardEvent('keydown', { key: k, bubbles: true }), {}));
const play = (window.play = {
  errs, key, until, wait,
  async out() { if (w()) { g.leave(); await until(() => !w() && !g.state().warp); } },
  async open(id) { g.start(); await play.out(); await g.worlds.load(id); g.commit(id); g.enter(id); await until(() => w()?.id === id && !g.state().warp); return play.at(); },
  at: () => (w() ? `${w().id} ${w().n}:${w().act?.items ? w().item : '-'}` : 'tissue'),
  async act(n) { g.worlds.go(n); await until(() => w().n === n, 0.3); g.tick(1.2); return play.at(); },
  // a finger on the picture: from [x, y] past every next point, then up
  async drag(points, hold = 0.6) { const c = $('#scene'), send = (type, [x, y]) => c.dispatchEvent(new PointerEvent(type, { pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, bubbles: true })); c.setPointerCapture = () => {}; send('pointerdown', points[0]); for (const p of points.slice(1)) { send('pointermove', p); g.tick(hold); } send('pointerup', points.at(-1)); },
  async see(i, s = 2) { $(`#tale .dots button[data-i="${i}"]`)?.click(); g.tick(s); return play.at(); },
  // go through every card with the big arrow, as a player does: what comes by, in order
  async walk(id, most = 140) { await play.open(id); const seen = []; for (let i = 0; i < most; i++) { if (w().done) break; if (w().act.play) { seen.push('GAME'); w().beaten = true; g.worlds.go(5); await until(() => w().n === 5, 0.3); g.tick(1.6); continue; } const a = play.at(); if (seen.at(-1) === a) { seen.push('STUCK'); break; } seen.push(a); await until(() => !$('#next').hidden, 0.3, 20); $('#next').click(); await until(() => w().done || play.at() !== a, 0.2, 25); } return seen; },
});
