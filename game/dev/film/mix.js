// The sound of the intro video: the game's own music and effects. record.swift runs this in the game page.
import { Sound } from '/game/sound.js';

// timing: as in timing.json. effects: the list film.sounds of all parts
export async function mix(timing, effects) {
  const parts = Object.values(timing), long = Math.max(...parts.map((q) => q.at + q.dur)), rate = 48000, c = new OfflineAudioContext(2, Math.ceil(long * rate), rate), S = Object.create(Sound);
  window.AudioContext = function () { return c; }; S.ctx = null; S.on = true; S.init(); // the same chain of filters, echo and compressor as in the game
  const music = c.createGain(), sfx = c.createGain(); S.music.disconnect(); S.music.connect(music); music.connect(S.out); music.gain.value = 0.95; S.sfx.disconnect(); S.sfx.connect(sfx); sfx.connect(S.out); sfx.gain.value = 0.6;
  S.music.gain.cancelScheduledValues(0); S.music.gain.setValueAtTime(0.0001, 0); S.music.gain.setTargetAtTime(0.8, 0.05, 0.6); S.music.gain.setTargetAtTime(0, long - 1.1, 0.3);
  const sd = 60 / S.BPM / 4; for (let t = 0.15, n = 0; t < long - 0.4; t += sd, n++) { S.bar = Math.floor(n / 16); S.play(n % 16, t, sd); }
  for (const [t, f, d, type, v, slide] of effects) if (t < long - 0.1) S.tone(f, d, type, v, Math.max(0, t), slide);
  const b = await c.startRendering(), L = b.getChannelData(0), R = b.getChannelData(1), out = new Int16Array(b.length * 2); let peak = 0; for (let i = 0; i < b.length; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const k = Math.min(1, 0.89 / peak); for (let i = 0; i < b.length; i++) { out[i * 2] = L[i] * k * 32767; out[i * 2 + 1] = R[i] * k * 32767; }
  const bytes = new Uint8Array(out.buffer); let s = ''; for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode(...bytes.subarray(i, i + 32768)); return { pcm: btoa(s), peak };
}
