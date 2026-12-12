import { Howler } from 'howler';

export type SoundCue = 'night_fall' | 'dawn_bell' | 'turn_handoff' | 'victory' | 'alert';

class AudioEngineService {
  private ctx: AudioContext | null = null;
  private droneGain: GainNode | null = null;
  private droneOsc: OscillatorNode | null = null;
  private enabled = true;
  private volume = 0.55;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  configure(enabled: boolean, volume: number): void {
    this.enabled = enabled;
    this.volume = Math.max(0, Math.min(1, volume));
    Howler.volume(enabled ? this.volume : 0);
    if (!enabled) {
      this.stopAmbient();
    } else if (this.droneGain && this.ctx) {
      this.droneGain.gain.setTargetAtTime(this.volume * 0.04, this.ctx.currentTime, 0.25);
    }
  }

  // Starts subtle low ambient drone during Night phases so small tap sounds are masked without vibrating
  startNightAmbience(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || this.droneOsc) return;

    try {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.value = 65;

      filter.type = 'lowpass';
      filter.frequency.value = 180;

      gain.gain.value = 0.001;
      gain.gain.setTargetAtTime(this.volume * 0.045, ctx.currentTime, 0.8);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start();

      this.droneOsc = osc;
      this.droneGain = gain;
    } catch {
      // Ignore audio restrictions before user gesture
    }
  }

  stopAmbient(): void {
    if (this.droneGain && this.ctx) {
      try {
        this.droneGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.2);
      } catch {
        // Ignore
      }
    }
    const osc = this.droneOsc;
    this.droneOsc = null;
    this.droneGain = null;
    if (osc) {
      setTimeout(() => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // Ignore
        }
      }, 250);
    }
  }

  // Plays ONLY on public phase transitions (never on secret Blind Turn button presses!)
  playCue(cue: SoundCue): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const notes =
        cue === 'night_fall'
          ? [220, 196, 164.81]
          : cue === 'dawn_bell'
            ? [329.63, 440, 523.25]
            : cue === 'victory'
              ? [261.63, 329.63, 392, 523.25]
              : cue === 'alert'
                ? [246.94, 220]
                : [293.66];

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = cue === 'dawn_bell' || cue === 'victory' ? 'sine' : 'triangle';
        osc.frequency.value = freq;

        const start = now + idx * 0.14;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.01, this.volume * 0.12), start + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.65);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.7);
      });
    } catch {
      // Ignore autoplay errors
    }
  }
}

export const audioEngine = new AudioEngineService();
