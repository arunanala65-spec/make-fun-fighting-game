// SENJA CLASH — synthesised sound: hits, blocks, whiffs, projectiles, KO
// and a looping gamelan-flavoured bass line, all from WebAudio oscillators
// and noise so the game ships no audio files and never touches the network.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.musicTimer = 0;
    this.stepIndex = 0;
  }

  ensure() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
  }

  tone(freq, seconds, type = 'square', gain = 0.18, slideTo = null) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + seconds);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + seconds);
    osc.connect(g).connect(this.master);
    osc.start(t);
    osc.stop(t + seconds);
  }

  noise(seconds, gain = 0.22, freq = 900) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const buffer = this.ctx.createBuffer(1, Math.ceil(this.ctx.sampleRate * seconds), this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + seconds);
    src.connect(filter).connect(g).connect(this.master);
    src.start(t);
  }

  hit(heavy = false) {
    this.noise(heavy ? 0.18 : 0.1, heavy ? 0.34 : 0.22, heavy ? 500 : 900);
    this.tone(heavy ? 110 : 160, heavy ? 0.2 : 0.12, 'triangle', 0.28, 50);
  }

  block() {
    this.tone(620, 0.08, 'square', 0.12, 420);
    this.noise(0.06, 0.1, 1800);
  }

  throwHit() {
    this.noise(0.22, 0.3, 320);
    this.tone(90, 0.24, 'triangle', 0.3, 42);
  }

  whiff() {
    this.noise(0.09, 0.07, 1400);
  }

  jump() {
    this.tone(300, 0.14, 'sine', 0.1, 560);
  }

  projectile() {
    this.tone(240, 0.3, 'sawtooth', 0.12, 720);
    this.noise(0.24, 0.08, 700);
  }

  superMove() {
    this.tone(90, 0.5, 'sawtooth', 0.2, 420);
    this.noise(0.4, 0.16, 500);
  }

  ko() {
    this.tone(400, 0.7, 'triangle', 0.26, 40);
    this.noise(0.5, 0.3, 350);
  }

  select() {
    this.tone(660, 0.09, 'square', 0.12);
    this.tone(990, 0.12, 'square', 0.1);
  }

  announce() {
    this.tone(523, 0.12, 'square', 0.14);
    this.tone(784, 0.18, 'square', 0.14);
  }

  /** A slow pelog-flavoured loop under the fight; call every frame. */
  music(dt, active) {
    if (!this.ctx || !active) return;
    this.musicTimer -= dt;
    if (this.musicTimer > 0) return;
    this.musicTimer = 0.42;
    const scale = [196, 220, 261.6, 293.7, 392, 293.7, 261.6, 220];
    const note = scale[this.stepIndex % scale.length];
    this.stepIndex += 1;
    this.tone(note, 0.36, 'triangle', 0.07);
    if (this.stepIndex % 4 === 0) this.tone(note / 2, 0.7, 'sine', 0.1);
    if (this.stepIndex % 2 === 0) this.noise(0.03, 0.03, 2600);
  }
}
