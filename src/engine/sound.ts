import type { Rarity } from '../types/game';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private volume: number = 0.7;

  public setConfig(muted: boolean, volume: number): void {
    this.muted = muted;
    this.volume = Math.max(0, Math.min(1, volume));
  }

  private ensureCtx(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freqStart: number,
    freqEnd: number,
    durationSec: number,
    type: OscillatorType = 'sine',
    gainLevel: number = 0.18,
    delaySec: number = 0,
  ): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, freqStart), now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + durationSec);
    }

    const peak = Math.max(0.001, gainLevel * this.volume);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public playPop(pitchOffset: number = 0): void {
    this.tone(360 + pitchOffset, 680 + pitchOffset, 0.09, 'sine', 0.2);
  }

  public playCrank(): void {
    this.tone(180, 320, 0.06, 'triangle', 0.15);
    this.tone(420, 260, 0.05, 'square', 0.06, 0.04);
  }

  public playCoin(): void {
    this.tone(987.77, 987.77, 0.08, 'triangle', 0.16, 0);
    this.tone(1318.51, 1318.51, 0.18, 'triangle', 0.18, 0.06);
  }

  public playUpgrade(): void {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, idx) => {
      this.tone(n, n * 1.02, 0.11, 'triangle', 0.16, idx * 0.055);
    });
  }

  public playMutate(): void {
    this.tone(220, 740, 0.22, 'sawtooth', 0.11, 0);
    this.tone(620, 280, 0.18, 'square', 0.09, 0.12);
    this.tone(440, 1180, 0.24, 'sine', 0.16, 0.22);
  }

  public playDiscovery(rarity: Rarity): void {
    if (rarity === 'BRAINROT GOD') {
      // Dramatic vine-boom bass + rainbow ascension arpeggio
      this.tone(110, 42, 0.45, 'sawtooth', 0.28, 0);
      const godNotes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093];
      godNotes.forEach((n, i) => {
        this.tone(n, n, 0.22, 'triangle', 0.17, 0.08 + i * 0.065);
      });
      return;
    }

    if (rarity === 'Mythical' || rarity === 'Legendary') {
      this.tone(160, 75, 0.24, 'triangle', 0.2, 0);
      [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
        this.tone(n, n, 0.2, 'triangle', 0.16, 0.06 + i * 0.07);
      });
      return;
    }

    if (rarity === 'Epic' || rarity === 'Rare') {
      [440, 587.33, 880].forEach((n, i) => {
        this.tone(n, n, 0.14, 'sine', 0.16, i * 0.06);
      });
      return;
    }

    this.playPop(140);
  }

  public playEventAlert(): void {
    this.tone(520, 780, 0.14, 'sawtooth', 0.12, 0);
    this.tone(780, 520, 0.14, 'sawtooth', 0.12, 0.14);
    this.tone(520, 920, 0.22, 'triangle', 0.16, 0.28);
  }

  public playBonk(): void {
    this.tone(160, 90, 0.14, 'sawtooth', 0.12, 0);
  }
}

export const soundEngine = new SoundEngine();
