// The first steps: you learn to swim by swimming, then you pick up one molecule. It comes up once, and again from "How to play".
const KEYS = { w: 'W', a: 'A', s: 'S', d: 'D' }, ARROWS = { arrowup: '↑', arrowleft: '←', arrowdown: '↓', arrowright: '→' };
const caps = (set) => `<div class="caps">${Object.entries(set).map(([k, name]) => `<kbd data-k="${k}">${name}</kbd>`).join('')}</div>`;
const MOUSE = '<svg class="mouse" viewBox="0 0 48 64" aria-hidden="true"><path class="press" d="M23 5C12 5 6 12 6 22v5h17z"/><rect x="6" y="5" width="36" height="54" rx="18"/><path d="M6 27h36M24 5v22"/></svg>';
const THUMB = '<div class="thumb" aria-hidden="true"><i></i><b></b></div>';

export function makeLesson({ $, coarse, reduced, keys, taught, done, tone }) {
  const box = $('#lesson'), say = box.querySelector('p'), title = box.querySelector('h2'), art = box.querySelector('.art'), bar = box.querySelector('.bar2 u'), skip = box.querySelector('button');
  let time = 0, way = 0, timer = 0;
  const L = { step: '', taught: !!taught };
  const show = (step, head, text, picture = '', button = 'Skip') => { L.step = step; box.hidden = false; box.dataset.step = step; title.textContent = head; say.textContent = text; art.innerHTML = picture; art.hidden = !picture; skip.textContent = button; bar.style.width = '0'; document.body.classList.add('learning'); };
  L.start = () => {
    clearTimeout(timer); time = way = 0; box.classList.toggle('still', reduced);
    coarse ? show('move', 'Swim', 'Drag with your thumb, anywhere. Drag further to swim faster. You can also tap a place to swim there.', THUMB)
      : show('move', 'Swim', 'Use WASD or the arrow keys, with Shift to swim faster. Or hold the mouse button and point.', caps(KEYS) + caps(ARROWS) + MOUSE);
  };
  L.stop = () => { clearTimeout(timer); if (!L.step) return; L.step = ''; box.hidden = true; document.body.classList.remove('learning'); if (!L.taught) { L.taught = true; done(); } };
  // called while you steer yourself
  L.moved = (dt, far) => {
    if (L.step !== 'move') return; time += dt; way += far; const k = Math.min(1, time / 1.6, way / 14); bar.style.width = k * 100 + '%';
    for (const c of art.querySelectorAll('kbd')) c.classList.toggle('on', keys.has(c.dataset.k)); if (k < 1) return;
    tone(4); show('take', 'Now find a molecule', 'Follow the arrow and swim into it.');
  };
  L.took = (name, cell) => {
    if (L.step !== 'take') return; tone(6); show('grow', name + ' collected', `It pushes you towards one kind of cell: ${cell.toLowerCase().replace(/^t cell/, 'T cell').replace(/^b cell/, 'B cell')}. Collect more until you turn into it. Every cell has a world of its own.`, '', 'Got it');
    timer = setTimeout(L.stop, 14000);
  };
  addEventListener('keyup', () => { for (const c of art.querySelectorAll('kbd')) c.classList.remove('on'); });
  skip.onclick = () => { L.stop(); $('#scene').focus(); };
  return L;
}
