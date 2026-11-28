// All sound is synthesized with WebAudio — no audio files, no network.
// The context is created on the first player gesture (browsers require it).
export class SoundFX {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  unlock() {
    if (!this.context) {
      try {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        this.context = new Ctor();
      } catch {
        this.context = null;
      }
    }
    if (this.context && this.context.state === 'suspended') {
      this.context.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freqFrom, freqTo, seconds, type, volume) {
    if (this.muted || !this.context) return;
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), now + seconds);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    osc.connect(gain).connect(this.context.destination);
    osc.start(now);
    osc.stop(now + seconds + 0.02);
  }

  jump() {
    this.tone(280, 620, 0.16, 'square', 0.08);
  }

  pickup() {
    this.tone(880, 1320, 0.12, 'sine', 0.12);
  }

  feather() {
    this.tone(660, 660, 0.1, 'sine', 0.1);
    setTimeout(() => this.tone(990, 990, 0.14, 'sine', 0.1), 90);
  }

  hit() {
    this.tone(220, 60, 0.3, 'sawtooth', 0.16);
  }

  knifeThrow() {
    this.tone(1200, 500, 0.12, 'triangle', 0.05);
  }

  caught() {
    this.tone(392, 392, 0.18, 'sawtooth', 0.12);
    setTimeout(() => this.tone(311, 311, 0.18, 'sawtooth', 0.12), 180);
    setTimeout(() => this.tone(233, 110, 0.5, 'sawtooth', 0.14), 360);
  }

  escaped() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((note, i) => {
      setTimeout(() => this.tone(note, note, 0.22, 'triangle', 0.12), i * 140);
    });
  }

  click() {
    this.tone(700, 700, 0.06, 'sine', 0.08);
  }
}
