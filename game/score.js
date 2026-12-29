// Points for the minigames, and the leaderboard that opens at the end of each one.
// A round is worth up to 1,000 points: half for being quick, half for making few mistakes. The world files call S.slip(w) where a mistake happens.
// CLOUD is a free Firestore database that everyone shares, see dev/scores/README.md. While it is empty, the scores stay in the player's own browser.
const CLOUD = { project: '', key: '' }, API = 'https://firestore.googleapis.com/v1/';
const HALF = 500, KEEP = 0.85, SHOWN = 10, STORED = 50, LONGEST = 16, KEY = 'ms-organoid-scores-v1';
// how long a very good player needs for each round, in seconds. Twice as long gives half of the points for speed
const BEST = {
  neuron: [14, 14, 22], chondro: [5, 4.5, 5.5], astrocyte: [7.5, 8, 8.5], cardio: [10, 11, 7], macrophage: [17, 22, 23], neutrophil: [11, 15, 12], dendritic: [6, 8, 10],
  tcell: [6, 8, 13], nk: [17, 22, 34], bcell: [22, 21.5, 21.5], endothelial: [14.5, 18, 20], entero: [16, 17.5, 20], hsc: [10], // the other two rounds of hsc have a fixed length
};

const count = (n) => Math.round(n).toLocaleString('en-US'), tidy = (s) => [...s.normalize('NFC').replace(/[\p{C}\s]+/gu, ' ').trim()].slice(0, LONGEST).join('').trim();

// ───────────────────────── where the scores are. top: the best ones, and how many are at least as good as yours. add: put one in
const memory = { read() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, write(more) { try { localStorage.setItem(KEY, JSON.stringify({ ...memory.read(), ...more })); return true; } catch { return false; } } };
const here = {
  note: 'Names and scores are kept in this browser only.',
  async top(game, score) { const all = memory.read().boards?.[game] || []; return { list: all.slice(0, SHOWN), above: all.filter((q) => q.score >= score).length }; },
  async add(game, name, score) { const boards = memory.read().boards || {}, all = [...(boards[game] || []), { name, score }].sort((a, b) => b.score - a.score).slice(0, STORED); if (!memory.write({ boards: { ...boards, [game]: all } })) throw new Error('no storage'); },
};
const online = {
  note: 'Everyone who plays can see your name and score.',
  root: `projects/${CLOUD.project}/databases/(default)/documents`,
  async ask(path, body) { const r = await fetch(`${API}${online.root}${path}?key=${CLOUD.key}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(9000) }); if (!r.ok) throw new Error('leaderboard: ' + r.status); return r.json(); },
  async top(game, score) {
    const from = [{ collectionId: 'scores' }], field = { fieldPath: 'score' }, value = { integerValue: String(score) };
    const [rows, above] = await Promise.all([
      online.ask(`/boards/${game}:runQuery`, { structuredQuery: { from, orderBy: [{ field, direction: 'DESCENDING' }], limit: SHOWN } }),
      online.ask(`/boards/${game}:runAggregationQuery`, { structuredAggregationQuery: { structuredQuery: { from, where: { fieldFilter: { field, op: 'GREATER_THAN_OR_EQUAL', value } } }, aggregations: [{ alias: 'n', count: {} }] } }),
    ]);
    return { list: rows.filter((q) => q.document).map(({ document: { fields: f } }) => ({ name: f.name.stringValue, score: +f.score.integerValue })), above: +above[0].result.aggregateFields.n.integerValue };
  },
  add: (game, name, score) => online.ask(':commit', { writes: [{ update: { name: `${online.root}/boards/${game}/scores/${crypto.randomUUID()}`, fields: { name: { stringValue: name }, score: { integerValue: String(score) } } }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false } }] }),
};
const board = CLOUD.project && CLOUD.key ? online : here;

export function makeScores({ $, esc, coarse, focus, tone }) {
  const box = $('#rank'), hud = $('#goal .pts');
  let shown = 0; // which card is open, so that a slow answer does not land in the next one
  const S = {
    total: (w) => w.tally.rounds.reduce((a, q) => a + q.points, 0),
    show(w, news) { const on = w.act?.play && w.tally; hud.textContent = on ? `Score ${count(S.total(w))}` : ''; hud.classList.remove('up'); if (news) { void hud.offsetWidth; hud.classList.add('up'); } },
    // the clock stands still between two rounds. A round you have to start again goes on counting
    begin(w) { w.tally = { rounds: [] }; S.next(w); }, next(w) { Object.assign(w.tally, { time: 0, slips: 0, load: 0, on: true }); },
    tick(w, dt) { if (w.tally?.on) w.tally.time += dt; },
    slip(w, load = 1) { const q = w.tally; if (!q?.on || !w.act.play) return; q.slips++; q.load += load; }, // `load` is how much this mistake weighs
    // a round is won. When its length is fixed, `more` says how well it went instead: { part: 0 to 1, text }
    round(w, more) {
      const q = w.tally, n = q.rounds.length, best = BEST[w.id][n], quick = more ? more.part : best / Math.max(best, q.time); q.on = false;
      q.rounds.push({ points: Math.round(HALF * quick + HALF * KEEP ** q.load), text: `${more?.text || `${Math.round(q.time)} s`}<br>${q.slips || 'no'} mistake${q.slips === 1 ? '' : 's'}` });
    },
    close() { shown++; box.hidden = true; box.innerHTML = ''; },
    // the card at the end of the game: your points, your name, and the best ten
    open(w, { next, onward, again }) {
      const me = ++shown, mine = { score: S.total(w), name: '', saved: false }, rows = (q) => (mine.board = q) && draw();
      box.innerHTML = `<h2 id="rankh">${count(mine.score)} points</h2><div class="rounds">${w.tally.rounds.map((q, i) => `<div><span>Round ${i + 1}</span><b>${count(q.points)}</b><small>${q.text}</small></div>`).join('')}</div>
        <form novalidate><label for="nick">Your name</label><div><input id="nick" name="nick" type="text" maxlength="${LONGEST}" autocomplete="nickname" autocapitalize="words" spellcheck="false" enterkeyhint="done"><button class="go">Save score</button></div><p class="fine">${board.note}</p></form><p class="status" role="status"></p>
        <h3>${esc(w.name)} leaderboard</h3><ol></ol><div class="btns"><button data-to="next">Next: ${esc(next)}</button><button data-to="again">Play again</button></div>`;
      const form = box.querySelector('form'), nick = form.nick, list = box.querySelector('ol'), status = box.querySelector('.status'), send = form.querySelector('button'), say = (text, kind = '') => { status.textContent = text; status.className = 'status ' + kind; };
      const line = (place, q, own) => `<li${own ? ' class="me"' : ''}><span>${place}</span><b>${esc(own ? mine.name || tidy(nick.value) || 'You' : q.name)}</b><i>${count(q.score)}</i></li>`;
      const draw = () => { // your own line stands where it belongs, also before you save it
        const { list: best, above } = mine.board, i = Math.min(above, best.length), all = [...best.slice(0, i).map((q, n) => line(n + 1, q)), ...(above < SHOWN ? [line(above + 1, mine, true)] : []), ...best.slice(i).map((q, n) => line(i + n + 2, q))].slice(0, SHOWN);
        list.innerHTML = all.join('') + (above < SHOWN ? '' : line(count(above + 1), mine, true)); const own = list.querySelector('.me'), h = own.offsetHeight; list.scrollTop = Math.ceil((own.offsetTop - list.offsetTop - list.clientHeight / 2) / h) * h; // a small screen shows a part of the list
      };
      const load = async () => {
        list.innerHTML = '<li class="wait">Loading…</li>';
        try { const q = await board.top(w.id, mine.score); if (me === shown) rows(q); } catch { if (me !== shown) return; list.innerHTML = '<li class="wait">The leaderboard did not load. <button type="button">Try again</button></li>'; list.querySelector('button').onclick = load; }
      };
      form.addEventListener('submit', async (e) => {
        e.preventDefault(); if (mine.saved || send.disabled) return; const name = tidy(nick.value); if (!name) { say('Type a name first.', 'err'); return nick.focus(); }
        send.disabled = true; say('Saving…');
        try { await board.add(w.id, name, mine.score); } catch { if (me === shown) { send.disabled = false; say('Your score was not saved. Try again.', 'err'); } return; }
        memory.write({ name }); if (me !== shown) return; mine.saved = true; mine.name = name; form.hidden = true; say(mine.board ? `Saved. You are number ${count(mine.board.above + 1)}.` : 'Saved.', 'ok'); if (mine.board) draw(); else load(); tone(); box.querySelector('[data-to=next]').focus({ preventScroll: true });
      });
      nick.addEventListener('input', () => { if (mine.board) draw(); }); nick.value = memory.read().name || '';
      for (const type of ['keydown', 'keyup']) form.addEventListener(type, (e) => { e.stopPropagation(); if (e.key === 'Escape' && type === 'keydown') focus(); }); // the letters are for the name, not for swimming
      box.querySelectorAll('.btns button').forEach((b) => { b.onclick = () => (b.dataset.to === 'next' ? onward : again)(); });
      box.hidden = false; box.scrollTop = 0; load(); if (!coarse) nick.focus({ preventScroll: true }); // on a phone the keyboard would cover the board
    },
  };
  return S;
}
