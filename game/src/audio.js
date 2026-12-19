// GUSTWARD procedural audio: WebAudio only, no external files.
// Wind noise tied to speed, engine hum, ring chime, gust whoosh,
// cargo creak, delivery stamp thunk, win/loss stingers.
export class GustAudio {
  constructor() {
    this.ctx = null; this.muted = false;
    this.windGain = null; this.humOsc = null; this.humGain = null;
  }
  ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    this.ctx = new AC();
    const ctx = this.ctx;
    this.master = ctx.createGain(); this.master.gain.value = this.muted ? 0 : 0.9;
    this.master.connect(ctx.destination);
    // Looping filtered noise = wind.
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.04 * w) / 1.04; data[i] = last * 3.2; }
    this.noiseBuf = buf;
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    this.windFilter = ctx.createBiquadFilter(); this.windFilter.type = 'bandpass';
    this.windFilter.frequency.value = 520; this.windFilter.Q.value = 0.7;
    this.windGain = ctx.createGain(); this.windGain.gain.value = 0.0;
    src.connect(this.windFilter).connect(this.windGain).connect(this.master);
    src.start();
    // Engine hum: two detuned saws through a lowpass.
    this.humGain = ctx.createGain(); this.humGain.gain.value = 0.0;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
    this.humOsc = ctx.createOscillator(); this.humOsc.type = 'sawtooth'; this.humOsc.frequency.value = 82;
    const sub = ctx.createOscillator(); sub.type = 'triangle'; sub.frequency.value = 41;
    this.humOsc.connect(lp); sub.connect(lp); lp.connect(this.humGain).connect(this.master);
    this.humOsc.start(); sub.start();
    return true;
  }
  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.linearRampToValueAtTime(this.muted ? 0 : 0.9, this.ctx.currentTime + 0.12);
    return this.muted;
  }
  setFlight(speed, flying) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const s = flying ? Math.min(1, speed / 240) : 0;
    this.windGain.gain.linearRampToValueAtTime(0.05 + s * 0.30, t + 0.18);
    this.windFilter.frequency.linearRampToValueAtTime(380 + s * 900, t + 0.18);
    this.humGain.gain.linearRampToValueAtTime(flying ? 0.028 + s * 0.03 : 0, t + 0.2);
    this.humOsc.frequency.linearRampToValueAtTime(70 + s * 66, t + 0.2);
  }
  tone(freq, dur, type = 'sine', gain = 0.16, slideTo = null, delay = 0) {
    if (!this.ensure()) return;
    const ctx = this.ctx, t0 = ctx.currentTime + delay;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(this.master); o.start(t0); o.stop(t0 + dur + 0.05);
  }
  noiseBurst(dur, freqFrom, freqTo, gain = 0.22) {
    if (!this.ensure()) return;
    const ctx = this.ctx, t0 = ctx.currentTime;
    const src = ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.1;
    bp.frequency.setValueAtTime(freqFrom, t0);
    bp.frequency.exponentialRampToValueAtTime(freqTo, t0 + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + dur * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(bp).connect(g).connect(this.master); src.start(t0); src.stop(t0 + dur + 0.05);
  }
  ring() { this.tone(1180, 0.5, 'sine', 0.14); this.tone(1760, 0.65, 'sine', 0.10, null, 0.07); this.tone(2340, 0.4, 'triangle', 0.05, null, 0.13); }
  gust() { this.noiseBurst(0.9, 300, 1500, 0.3); this.creak(0.25); }
  creak(delay = 0) { this.tone(150 + Math.random() * 60, 0.32, 'sawtooth', 0.035, 88, delay); }
  storm() { this.noiseBurst(1.4, 160, 700, 0.34); this.tone(58, 1.1, 'sine', 0.22, 40); }
  stamp() { this.tone(120, 0.18, 'sine', 0.3, 55); this.noiseBurst(0.12, 900, 300, 0.14); }
  click() { this.tone(660, 0.07, 'triangle', 0.08); }
  win() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.55, 'triangle', 0.15, null, i * 0.13)); this.stamp(); }
  loss() { [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.7, 'triangle', 0.13, null, i * 0.17)); this.noiseBurst(0.8, 500, 120, 0.16); }
}
