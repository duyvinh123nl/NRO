export class SoundEngine {
  private ctx: AudioContext | null = null;
  public sfxVol = 0.65;

  private ensureCtx(): AudioContext | null {
    if (this.sfxVol <= 0.01) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(freq: number, endFreq: number, duration: number, type: OscillatorType = 'triangle', gain = 0.12) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + duration);
    g.gain.setValueAtTime(gain * this.sfxVol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  click() { this.tone(620, 420, 0.06, 'sine', 0.06); }
  melee() { this.tone(180, 75, 0.12, 'sawtooth', 0.12); }
  kiBlast() { this.tone(920, 260, 0.16, 'sawtooth', 0.11); }
  dash() { this.tone(420, 140, 0.14, 'triangle', 0.09); }
  guard() { this.tone(300, 340, 0.09, 'square', 0.06); }
  chargeTick() { this.tone(160, 240, 0.12, 'sine', 0.05); }
  transform() {
    this.tone(120, 560, 0.45, 'sawtooth', 0.14);
    setTimeout(() => this.tone(240, 880, 0.35, 'triangle', 0.1), 120);
  }
  pickup() {
    this.tone(523, 784, 0.12, 'sine', 0.12);
    setTimeout(() => this.tone(784, 1046, 0.18, 'sine', 0.12), 90);
  }
  questComplete() {
    this.tone(523, 523, 0.12, 'triangle', 0.14);
    setTimeout(() => this.tone(659, 659, 0.12, 'triangle', 0.14), 100);
    setTimeout(() => this.tone(784, 1046, 0.28, 'triangle', 0.15), 200);
  }
}
