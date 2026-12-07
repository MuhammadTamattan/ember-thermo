/**
 * Procedural Web Audio synthesizer for blacksmith bellows, thermopile arcs,
 * conveyor reversals, auxiliary door locks, and charcoal draft hits.
 */
export class ForgeAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  play(event) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    switch (event) {
      case 'harvest':
        this.#tone(340, 620, 0.14, 'triangle', 0.14);
        this.#tone(520, 880, 0.12, 'sine', 0.08, 0.03);
        break;
      case 'reverse':
        this.#tone(160, 95, 0.22, 'sawtooth', 0.16);
        this.#tone(290, 440, 0.18, 'square', 0.09, 0.06);
        break;
      case 'bellows':
        this.#noise(0.28, 420, 0.15);
        this.#tone(110, 155, 0.2, 'sine', 0.1);
        break;
      case 'doorCharge':
        this.#tone(280, 390, 0.08, 'sine', 0.07);
        break;
      case 'doorOpen':
        this.#tone(330, 495, 0.18, 'triangle', 0.16);
        this.#tone(495, 660, 0.24, 'sine', 0.14, 0.08);
        break;
      case 'draftHit':
        this.#noise(0.22, 950, 0.18);
        this.#tone(150, 75, 0.2, 'sawtooth', 0.14);
        break;
      case 'dash':
        this.#noise(0.11, 700, 0.09);
        break;
      case 'win':
        this.#tone(392, 523, 0.18, 'triangle', 0.16);
        this.#tone(523, 784, 0.28, 'sine', 0.16, 0.12);
        break;
      case 'lose':
        this.#tone(220, 110, 0.32, 'sawtooth', 0.14);
        this.#tone(146, 82, 0.36, 'triangle', 0.12, 0.16);
        break;
      default:
        break;
    }
  }

  #tone(freqStart, freqEnd, duration, type, gainPeak, delay = 0) {
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  #noise(duration, filterFreq, gainPeak) {
    const sampleRate = this.ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(1.2, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }
}
