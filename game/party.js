// When you reach the Finish of a world: confetti, and a small form for feedback. When you have played all the games: a lot of confetti.
const FORM_ID = 'mgayozwj'; // the same Formspree form as on the contact page
const COLORS = ['#ff4fb8', '#58b8ff', '#46ff8f', '#ffe14f', '#ff8f3d', '#ab8cff', '#2ff5d0', '#ffffff'], TAU = Math.PI * 2;

export function makeParty({ $, reduced, saved, persist, tone, open, leaving }) {
  const canvas = $('#confetti'), g = canvas.getContext('2d'), box = $('#thanks'), form = $('#feedback'), status = form.querySelector('.status'), send = form.querySelector('[type=submit]');
  const party = { invited: !!saved.invited, cheered: !!saved.cheered }; // invited: the form has opened by itself once
  let bits = [], last = 0, running = false;
  const cannon = (x, y, aim, n, power) => { for (let i = 0; i < n; i++) { const a = aim + (Math.random() - 0.5) * 1.1, v = power * (0.45 + Math.random() * 0.75); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 6 + Math.random() * 7, h: 4 + Math.random() * 5, r: Math.random() * TAU, vr: (Math.random() - 0.5) * 9, f: Math.random() * TAU, vf: 5 + Math.random() * 9, c: COLORS[Math.floor(Math.random() * COLORS.length)], round: Math.random() < 0.3, t: 3.2 + Math.random() * 1.8 }); } };
  function draw(now) {
    const real = Math.min(0.5, (now - last) / 1000 || 0.016), dt = Math.min(0.05, real), d = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight; last = now;
    if (canvas.width !== Math.round(W * d) || canvas.height !== Math.round(H * d)) { canvas.width = Math.round(W * d); canvas.height = Math.round(H * d); } g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
    for (const b of bits) {
      b.t -= real; b.vy += 620 * dt; const drag = Math.exp(-1.5 * dt); b.vx *= drag; b.vy *= drag; b.x += (b.vx + Math.sin(b.f * 0.5) * 28) * dt; b.y += b.vy * dt; b.r += b.vr * dt; b.f += b.vf * dt;
      g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.scale(1, Math.cos(b.f)); g.globalAlpha = Math.max(0, Math.min(1, b.t)); g.fillStyle = b.c; if (b.round) { g.beginPath(); g.arc(0, 0, b.h * 0.7, 0, TAU); g.fill(); } else g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); g.restore();
    }
    bits = bits.filter((b) => b.t > 0 && b.y < H + 30); if (bits.length) return requestAnimationFrame(draw);
    running = false; g.clearRect(0, 0, W, H); if (canvas.matches(':popover-open')) canvas.hidePopover();
  }
  function lift() { try { if (canvas.matches(':popover-open')) canvas.hidePopover(); canvas.showPopover(); } catch {} } // above an open dialog too
  function throwIt(big) {
    if (reduced) return; const W = innerWidth, H = innerHeight, k = Math.min(1, W / 900) * 0.5 + 0.5, power = Math.min(1300, H * 1.35), both = (n, p) => { cannon(-10, H * 0.82, -1.05, n * k, p); cannon(W + 10, H * 0.82, Math.PI + 1.05, n * k, p); };
    lift(); both(big ? 90 : 45, power); if (big) for (const s of [0.5, 1.1, 1.8, 2.6, 3.5, 4.4]) setTimeout(() => { both(45, power * (0.8 + Math.random() * 0.4)); cannon(W * (0.2 + Math.random() * 0.6), -10, Math.PI / 2, 40 * k, 260); run(); }, s * 1000);
    run();
  }
  function run() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(draw); } }

  const say = (text, kind = '') => { status.textContent = text; status.className = 'status ' + kind; };
  party.ask = (big = false) => { // the form. After the last game it starts with the congratulations
    $('#thanks h2').textContent = big ? 'Congratulations!' : 'What did you think?'; const lead = box.querySelector('.cheer'); lead.hidden = !big; box.classList.toggle('big', big); $('#tour').hidden = !big;
    say(''); form.hidden = false; open('thanks'); party.invited = true; persist();
  };
  party.finish = (name, all) => { // the Finish card of a world is on the screen
    const big = all && !party.cheered; party.last = name; throwIt(big); if (big) [4, 5, 7, 9].forEach((n, i) => tone(n, 1 + i * 0.14));
    if (big) { party.cheered = true; persist(); setTimeout(() => { party.ask(true); lift(); }, 1300); }
    else if (!party.invited) setTimeout(() => { if (!$('#win').hidden && !leaving() && !document.querySelector('dialog[open]')) party.ask(); }, 1800); // whoever left within two seconds is asked at the next Finish
  };
  party.throw = throwIt;
  form.addEventListener('submit', (e) => {
    e.preventDefault(); const mail = form.email.value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) { say('Enter an email address I can reply to.', 'err'); return form.email.focus(); }
    const data = new FormData(form); data.set('topic', 'Feedback on the game'); if (party.last) data.set('last_game', party.last); if (!form.message.value.trim()) data.set('message', '(no message)');
    send.disabled = true; say('Sending…');
    fetch('https://formspree.io/f/' + FORM_ID, { method: 'POST', headers: { Accept: 'application/json' }, body: data })
      .then((r) => { if (!r.ok) throw 0; form.reset(); say('Thanks, your message was sent.', 'ok'); })
      .catch(() => say('The message could not be sent. Try again in a minute, or use the contact page.', 'err')).then(() => { send.disabled = false; });
  });
  return party;
}
