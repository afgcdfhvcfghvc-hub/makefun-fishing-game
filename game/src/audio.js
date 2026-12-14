// Procedural WebAudio sound bank: every effect is synthesized, no audio files.
// Cast whoosh, splash, nibble tick, bite ding, reel clicks, catch arpeggio,
// coin chime and a soft water loop. Starts on first user gesture; M mutes.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.ambientOn = false;
  }
  ensure() {
    if (this.ctx) { if (this.ctx.state === "suspended") this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    this.startAmbient();
  }
  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }
  tone(freq, dur, type = "sine", vol = 0.2, slideTo = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(this.master);
    osc.start(t); osc.stop(t + dur + 0.02);
  }
  noise(dur, vol = 0.2, filterFreq = 1200, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass"; filter.frequency.value = filterFreq; filter.Q.value = 0.7;
    const gain = this.ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t);
  }
  startAmbient() {
    if (!this.ctx || this.ambientOn) return;
    this.ambientOn = true;
    const len = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.03 * w) / 1.03; data[i] = last * 2.4; }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer; src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass"; filter.frequency.value = 520;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.055;
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.14;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.03;
    lfo.connect(lfoGain).connect(gain.gain);
    src.connect(filter).connect(gain).connect(this.master);
    src.start(); lfo.start();
  }
  cast() { this.noise(0.32, 0.16, 1800); }
  splash(big = false) { this.noise(big ? 0.5 : 0.28, big ? 0.34 : 0.2, 900); this.tone(320, 0.18, "sine", 0.06, 140); }
  nibble() { this.tone(880, 0.06, "triangle", 0.08); }
  bite() { this.tone(1320, 0.14, "triangle", 0.22); this.tone(1760, 0.2, "triangle", 0.18, null, 0.08); }
  hook() { this.noise(0.15, 0.22, 2400); this.tone(520, 0.16, "square", 0.07, 780); }
  reelTick() { this.tone(2100, 0.025, "square", 0.035); }
  strain() { this.tone(140, 0.2, "sawtooth", 0.05, 110); }
  snap() { this.noise(0.2, 0.3, 3200); this.tone(900, 0.3, "sawtooth", 0.1, 180); }
  escape() { this.splash(true); this.tone(660, 0.35, "sine", 0.1, 330); }
  catchFanfare(rarity = 0) {
    const base = [523, 659, 784, 1047];
    base.forEach((f, i) => this.tone(f, 0.32, "triangle", 0.16, null, i * 0.09));
    if (rarity >= 3) [1319, 1568].forEach((f, i) => this.tone(f, 0.45, "triangle", 0.15, null, 0.38 + i * 0.12));
  }
  coin() { this.tone(1568, 0.1, "square", 0.07); this.tone(2093, 0.22, "square", 0.07, null, 0.07); }
  buy() { this.coin(); this.tone(784, 0.18, "triangle", 0.12, null, 0.12); }
  questDone() { [784, 988, 1175].forEach((f, i) => this.tone(f, 0.3, "triangle", 0.14, null, i * 0.1)); }
  uiClick() { this.tone(740, 0.05, "triangle", 0.06); }
  dayEnd() { [392, 494, 587].forEach((f, i) => this.tone(f, 0.5, "sine", 0.12, null, i * 0.16)); }
}
