// audio.js — synthesized sound: every click, lock, and drain answers at once.
// No audio files; WebAudio oscillators and filtered noise only.
export class SoundBank {
  constructor() { this.ctx = null; this.muted = false; this.rainGain = null; }
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return true;
  }
  tone(freq, dur = 0.12, type = 'sine', vol = 0.25, slideTo = null, delay = 0) {
    if (this.muted || !this.ensure()) return;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.02);
  }
  noise(dur = 0.2, vol = 0.18, freq = 900, delay = 0) {
    if (this.muted || !this.ensure()) return;
    const t = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
    const g = this.ctx.createGain(); g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(this.master); src.start(t);
  }
  play(name) {
    switch (name) {
      case 'pickup': this.tone(660, .1, 'triangle', .22); this.tone(990, .14, 'triangle', .2, null, .07); break;
      case 'unlock': this.noise(.08, .25, 2400); this.tone(196, .22, 'square', .12, 98, .05); this.tone(784, .18, 'triangle', .2, null, .16); break;
      case 'locked': this.tone(140, .12, 'square', .14, 110); this.noise(.06, .12, 700); break;
      case 'error': this.tone(220, .18, 'sawtooth', .14, 185); this.tone(220, .18, 'sawtooth', .12, 185, .2); break;
      case 'beep': this.tone(1180, .07, 'sine', .16); break;
      case 'dial': this.noise(.04, .16, 3200); this.tone(520, .05, 'triangle', .1); break;
      case 'creak': this.tone(90, .35, 'sawtooth', .08, 150); this.noise(.3, .06, 500); break;
      case 'drain': this.noise(.9, .2, 600); this.tone(320, .8, 'sine', .07, 90); break;
      case 'power': this.tone(120, .3, 'sawtooth', .07, 240); this.tone(880, .16, 'triangle', .16, null, .22); break;
      case 'hint': this.tone(1046, .14, 'sine', .15); this.tone(1318, .18, 'sine', .13, null, .1); break;
      case 'win': [523, 659, 784, 1046].forEach((f, i) => this.tone(f, .34, 'triangle', .2, null, i * .13)); this.noise(1.1, .05, 1200, .2); break;
      case 'lose': this.tone(330, .5, 'triangle', .16, 165); this.noise(1.2, .16, 400, .1); break;
      default: this.noise(.045, .14, 2600); this.tone(440, .05, 'triangle', .07);
    }
  }
  toggleMute() { this.muted = !this.muted; return this.muted; }
}
