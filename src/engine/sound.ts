export class SoundEngine {
  private ctx: AudioContext | null = null;
  public sfxVol = 0.65;
  public musicVol = 0.2;
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private bgmMaster: GainNode | null = null;

  private getAudioCtx(allowZeroSfx = false): AudioContext | null {
    if (!allowZeroSfx && this.sfxVol <= 0.01) return null;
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

  private ensureCtx(): AudioContext | null {
    return this.getAudioCtx(false);
  }

  /** Cập nhật âm lượng nhạc nền (0..1) và tự bật/tắt vòng ambient pentatonic êm dịu */
  public setMusicVol(vol: number): void {
    this.musicVol = Math.max(0, Math.min(1, vol));
    if (this.bgmMaster && this.ctx) {
      this.bgmMaster.gain.setTargetAtTime(this.musicVol * 0.09, this.ctx.currentTime, 0.08);
    }
    if (this.musicVol <= 0.01) {
      this.stopMusic();
    } else if (this.bgmTimer === null && this.ctx && this.ctx.state === 'running') {
      this.startMusic();
    }
  }

  /** Khởi động nhạc nền sau khi người dùng có thao tác đầu tiên (tuân thủ autoplay policy) */
  public unlockAndStartMusic(): void {
    if (this.musicVol <= 0.01) return;
    const ctx = this.getAudioCtx(true);
    if (!ctx) return;
    if (this.bgmTimer === null) this.startMusic();
  }

  private startMusic(): void {
    if (this.bgmTimer !== null || this.musicVol <= 0.01) return;
    const ctx = this.getAudioCtx(true);
    if (!ctx) return;
    if (!this.bgmMaster) {
      this.bgmMaster = ctx.createGain();
      this.bgmMaster.gain.setValueAtTime(this.musicVol * 0.09, ctx.currentTime);
      this.bgmMaster.connect(ctx.destination);
    }
    // Giai điệu ngũ cung phiêu lưu nhẹ nhàng (C5-D5-E5-G5-A5)
    const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 440.0, 523.25, 392.0, 523.25, 659.25, 587.33, 523.25, 440.0, 392.0, 0];
    const bass = [130.81, 0, 196.0, 0, 146.83, 0, 174.61, 0, 130.81, 0, 196.0, 0, 164.81, 0, 196.0, 0];

    const playStep = () => {
      if (!this.ctx || !this.bgmMaster || this.musicVol <= 0.01) return;
      if (this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const idx = this.bgmStep % melody.length;
      this.bgmStep++;
      const note = melody[idx];
      if (note > 0) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(note, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.45, now + 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        osc.connect(g);
        g.connect(this.bgmMaster);
        osc.start(now);
        osc.stop(now + 0.44);
      }
      const bNote = bass[idx];
      if (bNote > 0) {
        const bOsc = this.ctx.createOscillator();
        const bg = this.ctx.createGain();
        bOsc.type = 'sine';
        bOsc.frequency.setValueAtTime(bNote, now);
        bg.gain.setValueAtTime(0.001, now);
        bg.gain.linearRampToValueAtTime(0.55, now + 0.05);
        bg.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
        bOsc.connect(bg);
        bg.connect(this.bgmMaster);
        bOsc.start(now);
        bOsc.stop(now + 0.68);
      }
    };
    playStep();
    this.bgmTimer = window.setInterval(playStep, 480);
  }

  public stopMusic(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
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

  private noiseBurst(duration: number, gain = 0.08, highpassHz = 900) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const frames = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buf = ctx.createBuffer(1, frames, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < frames; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(highpassHz, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain * this.sfxVol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);
    src.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    src.start(now);
    src.stop(now + duration);
  }

  click() { this.tone(620, 420, 0.06, 'sine', 0.06); }
  melee() {
    // Punchy transient + sub-bass thump + crisp body hit
    this.noiseBurst(0.045, 0.09, 1100);
    this.tone(118, 46, 0.11, 'sine', 0.16);
    this.tone(220, 82, 0.095, 'sawtooth', 0.09);
  }
  critHit() {
    // Heavy sub-bass punch + sharp metallic/lightning crit zing
    this.noiseBurst(0.06, 0.12, 1600);
    this.tone(135, 42, 0.14, 'sine', 0.19);
    this.tone(1480, 2650, 0.075, 'triangle', 0.11);
    setTimeout(() => this.tone(2200, 960, 0.11, 'sawtooth', 0.07), 32);
  }
  kiBlast() {
    this.noiseBurst(0.05, 0.06, 1800);
    this.tone(920, 240, 0.16, 'sawtooth', 0.11);
    this.tone(160, 68, 0.12, 'sine', 0.09);
  }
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
  coinPickup() {
    // Keng xu kim loại sáng giòn
    this.tone(1568, 2093, 0.065, 'sine', 0.11);
    setTimeout(() => this.tone(2093, 2637, 0.11, 'triangle', 0.09), 48);
  }
  rareDrop() {
    // Chuông tinh thể sáng khi rơi đồ hiếm / Boss
    this.tone(1046.5, 1046.5, 0.14, 'sine', 0.12);
    setTimeout(() => this.tone(1318.5, 1318.5, 0.14, 'sine', 0.12), 65);
    setTimeout(() => this.tone(1568, 1568, 0.16, 'triangle', 0.11), 130);
    setTimeout(() => this.tone(2093, 2093, 0.26, 'sine', 0.13), 195);
  }
  questComplete() {
    this.tone(523, 523, 0.12, 'triangle', 0.14);
    setTimeout(() => this.tone(659, 659, 0.12, 'triangle', 0.14), 100);
    setTimeout(() => this.tone(784, 1046, 0.28, 'triangle', 0.15), 200);
  }
}
