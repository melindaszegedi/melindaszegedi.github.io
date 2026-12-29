// The sound of the intro video: the game's own music and effects, and the voice on top. record.swift runs this in the game page.
import { Sound } from '/game/sound.js';

const BEFORE = 0.06; // voice.mjs leaves this much in front of every sentence

// timing: as in timing.json. effects: the list film.sounds of all parts. voice: { 'stem-0': base64, … } from voice.mjs, or {}
export async function mix(timing, effects, voice = {}) {
  const parts = Object.values(timing), long = Math.max(...parts.map((q) => q.at + q.dur)), rate = 48000, c = new OfflineAudioContext(2, Math.ceil(long * rate), rate), S = Object.create(Sound);
  window.AudioContext = function () { return c; }; S.ctx = null; S.on = true; S.schedule = () => {}; S.init(); // the same chain of filters, echo and compressor as in the game, but not its timer, or it would add every note again
  const music = c.createGain(), sfx = c.createGain(); S.music.disconnect(); S.music.connect(music); music.connect(S.out); S.sfx.disconnect(); S.sfx.connect(sfx); sfx.connect(S.out);
  // the music steps back while somebody speaks, most of all where the consonants are
  const said = Object.entries(timing).flatMap(([id, q]) => q.marks.map((m, i) => ({ key: `${id}-${i}`, a: q.at + m }))).filter((q) => voice[q.key]).sort((p, q) => p.a - q.a), HIGH = said.length ? 0.75 : 0.95, LOW = 0.38; music.gain.setValueAtTime(HIGH, 0); sfx.gain.value = said.length ? 0.36 : 0.6;
  if (said.length) { const room = c.createBiquadFilter(); room.type = 'peaking'; room.frequency.value = 2600; room.Q.value = 0.6; room.gain.value = -5; music.disconnect(); music.connect(room); room.connect(S.out); }
  await Promise.all(said.map(async (q) => { q.sound = await c.decodeAudioData(Uint8Array.from(atob(voice[q.key]), (x) => x.charCodeAt(0)).buffer); q.b = q.a - BEFORE + q.sound.duration - 0.24; }));
  said.forEach((q, i) => { const s = c.createBufferSource(); s.buffer = q.sound; s.connect(c.destination); s.start(q.a - BEFORE); if (!i || q.a - said[i - 1].b > 0.9) music.gain.setTargetAtTime(LOW, Math.max(0.01, q.a - 0.3), 0.12); if (!said[i + 1] || said[i + 1].a - q.b > 0.9) music.gain.setTargetAtTime(HIGH, q.b + 0.05, 0.3); });
  S.music.gain.cancelScheduledValues(0); S.music.gain.setValueAtTime(0.0001, 0); S.music.gain.setTargetAtTime(0.8, 0.05, 0.6); S.music.gain.setTargetAtTime(0, long - 1.1, 0.3);
  // the notes a few seconds at a time, or the calculation gets slower and slower
  const sd = 60 / S.BPM / 4, STEP = 4; let t = 0.15, n = 0;
  const lay = (from) => { for (; t < Math.min(from + STEP, long - 0.4); t += sd, n++) { S.bar = Math.floor(n / 16); S.play(n % 16, t, sd); } for (const [at, f, d, type, v, slide] of effects) if (at >= (from || -9) && at < from + STEP && at < long - 0.1) S.tone(f, d, type, v, Math.max(0, at - c.currentTime), slide); };
  lay(0); for (let from = STEP; from < long; from += STEP) c.suspend(from - 0.1).then(() => { lay(from); c.resume(); });
  const b = await c.startRendering(), L = b.getChannelData(0), R = b.getChannelData(1), out = new Int16Array(b.length * 2); let peak = 0; for (let i = 0; i < b.length; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const k = Math.min(1, 0.89 / peak); for (let i = 0; i < b.length; i++) { out[i * 2] = L[i] * k * 32767; out[i * 2 + 1] = R[i] * k * 32767; }
  const bytes = new Uint8Array(out.buffer); let s = ''; for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode(...bytes.subarray(i, i + 32768)); return { pcm: btoa(s), peak };
}
