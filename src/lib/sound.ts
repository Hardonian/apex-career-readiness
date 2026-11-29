/**
 * Zero-dependency procedural Web Audio micro-synthesizer.
 * Starts muted by default; AudioContext is only constructed when enabled by the user.
 */
export class SoundController {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private lastStepAt = 0;

  isEnabled(): boolean {
    return this.enabled;
  }

  setEnabled(next: boolean): void {
    this.enabled = next;
    if (next) {
      const ctx = this.ensureContext();
      if (ctx?.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
      this.playModeSwitch();
    }
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      try {
        this.ctx = new Ctor();
      } catch {
        return null;
      }
    }
    return this.ctx;
  }

  private tone(freq: number, durationSec: number, gainPeak: number, type: OscillatorType, delaySec = 0): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.01);
  }

  playClick(): void {
    this.tone(520, 0.04, 0.045, 'triangle');
  }

  playModeSwitch(): void {
    this.tone(440, 0.07, 0.04, 'sine', 0);
    this.tone(660, 0.09, 0.035, 'sine', 0.045);
  }

  playArrive(): void {
    this.tone(493.88, 0.14, 0.045, 'sine', 0);
    this.tone(739.99, 0.22, 0.04, 'triangle', 0.08);
  }

  playCardChoice(): void {
    this.tone(587.33, 0.08, 0.04, 'triangle', 0);
    this.tone(880, 0.12, 0.035, 'sine', 0.06);
  }

  playLevelUp(): void {
    this.tone(523.25, 0.1, 0.04, 'sine', 0);
    this.tone(659.25, 0.1, 0.04, 'sine', 0.07);
    this.tone(783.99, 0.18, 0.045, 'triangle', 0.14);
  }

  playStep(): void {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (nowMs - this.lastStepAt < 260) return;
    this.lastStepAt = nowMs;
    this.tone(110, 0.04, 0.03, 'sine');
  }

  dispose(): void {
    if (this.ctx && this.ctx.state !== 'closed') {
      void this.ctx.close().catch(() => {});
    }
    this.ctx = null;
  }
}
