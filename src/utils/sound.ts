class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0,
    slideToFreq?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(slideToFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playSelect() {
    this.playTone(520, 0.08, 'triangle', 0.05, 0, 660);
  }

  playSlash() {
    this.playTone(300, 0.14, 'sawtooth', 0.06, 0, 120);
    this.playTone(640, 0.09, 'triangle', 0.05, 0.03, 440);
  }

  playSpell() {
    this.playTone(440, 0.18, 'sine', 0.06, 0, 660);
    this.playTone(554.37, 0.2, 'sine', 0.05, 0.06, 880);
  }

  playCrit() {
    this.playTone(587.33, 0.12, 'triangle', 0.08, 0, 880);
    this.playTone(880, 0.2, 'sine', 0.08, 0.07, 1174.66);
  }

  playSwap() {
    this.playTone(392, 0.07, 'sine', 0.05, 0);
    this.playTone(523.25, 0.09, 'sine', 0.06, 0.06);
  }

  playMonsterHit() {
    this.playTone(170, 0.18, 'square', 0.05, 0, 95);
  }

  playDodge() {
    this.playTone(620, 0.12, 'sine', 0.05, 0, 920);
  }

  playHeal() {
    this.playTone(330, 0.16, 'sine', 0.05, 0, 440);
    this.playTone(440, 0.18, 'sine', 0.05, 0.08, 523.25);
  }

  playOverflow() {
    this.playTone(220, 0.22, 'sawtooth', 0.07, 0, 110);
    this.playTone(185, 0.25, 'sawtooth', 0.07, 0.12, 90);
  }

  playBreak() {
    this.playTone(523.25, 0.12, 'triangle', 0.08, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.08, 0.08);
    this.playTone(783.99, 0.22, 'triangle', 0.09, 0.16);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.24, 'triangle', 0.08, idx * 0.1);
    });
  }

  playDefeat() {
    const notes = [392, 349.23, 311.13, 261.63];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.26, 'sine', 0.07, idx * 0.14);
    });
  }
}

export const soundEngine = new SoundEngine();
