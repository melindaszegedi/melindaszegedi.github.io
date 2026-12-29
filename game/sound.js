// Procedural soundtrack and sound effects (Web Audio, no files).
// Procedural sci-fi soundtrack: arpeggiated synth through a filter sweep and echo, sub bass,
// soft kick and ticks, a slow pad, and random "instrument" blips. A minor, 104 BPM.
export const Sound = {
  ctx: null, out: null, sfx: null, music: null, on: true, held: false, step: 0, next: 0, bar: 0,
  BPM: 104,
  CHORDS: [
    { root: 33, arp: [57, 60, 64, 67, 71] }, // Am9
    { root: 29, arp: [53, 57, 60, 64, 69] }, // Fmaj7
    { root: 36, arp: [55, 60, 64, 67, 72] }, // C
    { root: 31, arp: [55, 59, 62, 67, 74] }, // G
  ],
  PATTERN: [0, 2, 1, 3, 2, 4, 3, 1, 0, 2, 4, 3, 1, 3, 2, 4],
  init() {
    if (this.ctx) { if (this.on && !this.held && this.ctx.state !== 'running') this.ctx.resume(); return; }
    try {
      const C = window.AudioContext || window.webkitAudioContext, c = (this.ctx = new C());
      const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3.5; comp.connect(c.destination);
      this.out = c.createGain(); this.out.gain.value = this.on ? 0.75 : 0; this.out.connect(comp);
      this.sfx = c.createGain(); this.sfx.gain.value = 0.75; this.sfx.connect(this.out);
      this.music = c.createGain(); this.music.gain.value = 0.0001; this.music.connect(this.out);
      this.music.gain.setTargetAtTime(0.8, c.currentTime + 0.3, 2.2);
      // echo (dotted eighth) with a darkening feedback loop
      this.echo = c.createDelay(1.5); this.echo.delayTime.value = (60 / this.BPM) * 0.75;
      const fb = c.createGain(), dl = c.createBiquadFilter(), wet = c.createGain();
      fb.gain.value = 0.4; dl.type = 'lowpass'; dl.frequency.value = 2400; wet.gain.value = 0.4;
      this.echo.connect(dl); dl.connect(fb); fb.connect(this.echo); dl.connect(wet); wet.connect(this.music);
      // arpeggio filter, slowly sweeping
      this.arpF = c.createBiquadFilter(); this.arpF.type = 'lowpass'; this.arpF.Q.value = 8; this.arpF.frequency.value = 1300;
      const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.05; lg.gain.value = 950; lfo.connect(lg); lg.connect(this.arpF.frequency); lfo.start();
      this.arpF.connect(this.music); this.arpF.connect(this.echo);
      // pad bus
      this.padF = c.createBiquadFilter(); this.padF.type = 'lowpass'; this.padF.frequency.value = 650; this.padF.connect(this.music);
      // noise for ticks
      const nb = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate), d = nb.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.noise = nb;
      this.next = c.currentTime + 0.25;
      setInterval(() => this.schedule(), 25);
      document.addEventListener('visibilitychange', () => { if (!this.ctx) return; if (document.hidden) this.ctx.suspend(); else if (this.on && !this.held) this.ctx.resume(); });
    } catch { this.ctx = null; }
  },
  hz: (m) => 440 * 2 ** ((m - 69) / 12),
  env(t, a, peak, dec, dest) { const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); g.connect(dest); return g; },
  osc(type, f, t, dur, dest, detune = 0) { const o = this.ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = detune; o.connect(dest); o.start(t); o.stop(t + dur + 0.05); return o; },
  schedule() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const sd = 60 / this.BPM / 4;
    if (this.next < this.ctx.currentTime - 0.2) this.next = this.ctx.currentTime + 0.05;
    while (this.next < this.ctx.currentTime + 0.15) { this.play(this.step % 16, this.next, sd); this.next += sd; this.step++; if (this.step % 16 === 0) this.bar++; }
  },
  play(s, t, sd) {
    const ch = this.CHORDS[this.bar % 4], lift = this.bar % 8 >= 4;
    // arpeggio
    const n = ch.arp[this.PATTERN[s]] + (lift && s >= 8 ? 12 : 0), acc = s % 4 === 0 ? 1 : 0.6;
    const ga = this.env(t, 0.004, 0.09 * acc, 0.2, this.arpF);
    this.osc('sawtooth', this.hz(n), t, 0.25, ga); this.osc('square', this.hz(n), t, 0.25, ga, 7);
    // sub bass (syncopated)
    if (s === 0 || s === 6 || s === 8 || s === 14) { const gb = this.env(t, 0.006, 0.2, sd * 2.6, this.music); this.osc('sine', this.hz(ch.root + 12), t, sd * 3, gb); this.osc('triangle', this.hz(ch.root + 12), t, sd * 3, gb, -5); }
    // soft kick
    if (s === 0 || s === 8) { const gk = this.env(t, 0.003, 0.32, 0.28, this.music), o = this.osc('sine', 120, t, 0.32, gk); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); }
    // ticks
    if (s % 2 === 1 && (s % 4 === 2 || Math.random() < 0.55)) {
      const src = this.ctx.createBufferSource(), hp = this.ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7500;
      src.buffer = this.noise; src.connect(hp); hp.connect(this.env(t, 0.002, s % 4 === 3 ? 0.035 : 0.018, 0.03, this.music)); src.start(t); src.stop(t + 0.06);
    }
    // pad on each bar
    if (s === 0) {
      const dur = sd * 16, g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.022, t + 1.2); g.gain.setValueAtTime(0.022, t + dur - 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.4); g.connect(this.padF);
      ch.arp.slice(0, 3).forEach((m, i) => { this.osc('sawtooth', this.hz(m - 12), t, dur + 0.5, g, -9 + i * 6); this.osc('sawtooth', this.hz(m - 12), t, dur + 0.5, g, 8 - i * 5); });
    }
    // instrument blips and an occasional sonar ping
    if (Math.random() < 0.07) {
      const p = this.ctx.createStereoPanner(); p.pan.value = Math.random() * 1.6 - 0.8; p.connect(this.music); p.connect(this.echo);
      this.osc('sine', this.hz([81, 84, 86, 88, 91, 93][Math.floor(Math.random() * 6)]), t, 0.08, this.env(t, 0.003, 0.035, 0.06, p));
    }
    if (s === 0 && this.bar % 4 === 2) this.osc('sine', 1318.5, t + sd * 2, 1.4, this.env(t + sd * 2, 0.005, 0.05, 1.3, this.echo));
  },
  tone(f, d = 0.25, type = 'sine', v = 0.16, when = 0, slide = 0) {
    if (!this.ctx || !this.on) return;
    const t = this.ctx.currentTime + when, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(this.sfx); o.start(t); o.stop(t + d + 0.05);
  },
  hold(v) { this.held = v; if (!this.ctx) return; if (v) this.ctx.suspend(); else if (this.on && !document.hidden) this.ctx.resume(); }, // silence while the intro video plays
  duck(v = 0.8) { if (this.ctx) this.music.gain.setTargetAtTime(v, this.ctx.currentTime, 0.5); },
  set(on) {
    this.on = on; if (!this.ctx) return;
    this.out.gain.setTargetAtTime(on ? 0.75 : 0, this.ctx.currentTime, 0.08);
    if (on && !this.held) this.ctx.resume(); else setTimeout(() => { if (!this.on) this.ctx.suspend(); }, 400);
  },
};
export const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7];
