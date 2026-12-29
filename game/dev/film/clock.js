// Runs before the game does. Once clock.hold() is called, time only moves when clock.step(ms) says so, and chance is the same every time:
// that is how every picture of the video can take as long as it needs.
(() => {
  let s = 20261229; Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const raf = requestAnimationFrame.bind(window), now = performance.now.bind(performance), later = setTimeout.bind(window), forget = clearTimeout.bind(window);
  const C = (window.clock = { held: false, t: 0, frames: [], waiting: new Set(), timers: new Map(), id: 1e6, sleep: (ms) => new Promise((r) => later(r, ms)) }), seen = new WeakSet();
  window.requestAnimationFrame = (f) => { if (C.held) C.frames.push(f); else { C.waiting.add(f); raf((t) => { if (C.waiting.delete(f)) f(t); }); } return C.id++; };
  performance.now = () => (C.held ? C.t : now());
  window.setTimeout = (f, ms = 0, ...a) => { if (!C.held) return later(f, ms, ...a); C.timers.set(++C.id, { at: C.t + ms, f: () => f(...a) }); return C.id; };
  window.clearTimeout = (id) => { if (!C.timers.delete(id)) forget(id); };
  C.hold = () => { C.t = now(); C.held = true; C.frames.push(...C.waiting); C.waiting.clear(); }; // takes over what waits for the next picture, because that never comes while the screen of the Mac sleeps
  C.step = (ms, game = true) => {
    C.t += ms; for (const [id, q] of [...C.timers].sort((a, b) => a[1].at - b[1].at)) if (q.at <= C.t && C.timers.delete(id)) q.f();
    if (game) { const q = C.frames; C.frames = []; for (const f of q) f(C.t); }
    for (const a of document.getAnimations()) { // CSS transitions and animations
      if (!seen.has(a)) { seen.add(a); a.pause(); a.currentTime = 0; } const end = a.effect.getComputedTiming().endTime, t = (a.currentTime || 0) + ms; if (t >= end) a.finish(); else a.currentTime = t;
    }
  };
  window.failed = []; addEventListener('error', (e) => failed.push(`${e.message} ${e.filename}:${e.lineno}`)); addEventListener('unhandledrejection', (e) => failed.push(String(e.reason?.stack || e.reason)));
})();
