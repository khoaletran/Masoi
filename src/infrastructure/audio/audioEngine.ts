import { Howler } from 'howler';

export type SoundCue = 'night_fall' | 'dawn_bell' | 'turn_handoff' | 'victory' | 'alert';
export type AmbientMood = 'night' | 'day';

const NIGHT_MELODY_HZ = [
  293.66, // D4
  349.23, // F4
  440.0, // A4
  466.16, // Bb4
  440.0, // A4
  349.23, // F4
  329.63, // E4
  277.18, // C#4
  293.66, // D4
  392.0, // G4
  349.23, // F4
  329.63, // E4
];

const DAY_PULSE_HZ = [
  220.0, // A3
  261.63, // C4
  293.66, // D4
  261.63, // C4
  246.94, // B3
  220.0, // A3
];

class AudioEngineService {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: Array<{ stop: () => void; disconnect: () => void }> = [];
  private melodyTimer: number | null = null;
  private currentMood: AmbientMood | null = null;
  private melodyStep = 0;
  private enabled = true;
  private volume = 0.55;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getMoodGainLevel(mood: AmbientMood): number {
    return mood === 'night' ? this.volume * 0.24 : this.volume * 0.14;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  getCurrentMood(): AmbientMood | null {
    return this.currentMood;
  }

  configure(enabled: boolean, volume: number): void {
    this.enabled = enabled;
    this.volume = Math.max(0, Math.min(1, volume));
    Howler.volume(enabled ? this.volume : 0);
    if (!enabled) {
      this.stopAmbient();
    } else if (this.masterGain && this.ctx && this.currentMood) {
      try {
        this.masterGain.gain.setTargetAtTime(
          this.getMoodGainLevel(this.currentMood),
          this.ctx.currentTime,
          0.25,
        );
      } catch {
        // Ignore AudioContext state errors
      }
    }
  }

  startNightAmbience(): void {
    this.startAmbience('night');
  }

  startAmbience(mood: AmbientMood): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (this.currentMood === mood && this.masterGain) {
      return;
    }

    if (this.currentMood !== null) {
      this.stopAmbient();
    }

    try {
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.setTargetAtTime(this.getMoodGainLevel(mood), ctx.currentTime, 0.7);
      master.connect(ctx.destination);

      this.masterGain = master;
      this.currentMood = mood;
      this.melodyStep = 0;

      if (mood === 'night') {
        this.buildNightScore(ctx, master);
      } else {
        this.buildDayScore(ctx, master);
      }
    } catch {
      this.stopAmbient();
    }
  }

  private buildNightScore(ctx: AudioContext, master: GainNode): void {
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 520;
    padFilter.connect(master);

    const padFreqs: Array<{ freq: number; type: OscillatorType; level: number }> = [
      { freq: 146.83, type: 'triangle', level: 0.16 }, // D3
      { freq: 174.61, type: 'sine', level: 0.11 }, // F3
      { freq: 220.0, type: 'sine', level: 0.12 }, // A3
    ];

    for (const voice of padFreqs) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = voice.type;
      osc.frequency.value = voice.freq;
      gain.gain.value = voice.level;
      osc.connect(gain);
      gain.connect(padFilter);
      osc.start();
      this.activeNodes.push(osc);
    }

    // Subtle wind/rain texture buffer
    const sampleRate = ctx.sampleRate;
    const bufferSize = Math.max(1, Math.floor(sampleRate * 2));
    const noiseBuffer = ctx.createBuffer(1, bufferSize, sampleRate);
    const channelData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      channelData[i] = (Math.random() * 2 - 1) * 0.35;
    }
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 420;
    windFilter.Q.value = 1.2;

    const windGain = ctx.createGain();
    windGain.gain.value = 0.09;

    noiseSource.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(master);
    noiseSource.start();
    this.activeNodes.push(noiseSource);

    // Dark music-box arpeggio
    const triggerNightNote = () => {
      if (!this.enabled || this.currentMood !== 'night' || !this.ctx || !this.masterGain) return;
      const noteFreq = NIGHT_MELODY_HZ[this.melodyStep % NIGHT_MELODY_HZ.length] ?? 293.66;
      this.melodyStep += 1;
      this.playMelodicPluck(this.ctx, this.masterGain, noteFreq, 0.24, 1.35, 'sine');
      this.playMelodicPluck(
        this.ctx,
        this.masterGain,
        noteFreq * 0.5,
        0.09,
        1.1,
        'triangle',
        0.36,
      );
    };

    triggerNightNote();
    if (typeof window !== 'undefined') {
      this.melodyTimer = window.setInterval(triggerNightNote, 1600);
    }
  }

  private buildDayScore(ctx: AudioContext, master: GainNode): void {
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 440;
    padFilter.connect(master);

    const padFreqs: Array<{ freq: number; type: OscillatorType; level: number }> = [
      { freq: 146.83, type: 'sine', level: 0.12 }, // D3
      { freq: 220.0, type: 'sine', level: 0.09 }, // A3
    ];

    for (const voice of padFreqs) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = voice.type;
      osc.frequency.value = voice.freq;
      gain.gain.value = voice.level;
      osc.connect(gain);
      gain.connect(padFilter);
      osc.start();
      this.activeNodes.push(osc);
    }

    // Subtle detective clockwork/pizzicato pulse
    const triggerDayPulse = () => {
      if (!this.enabled || this.currentMood !== 'day' || !this.ctx || !this.masterGain) return;
      const noteFreq = DAY_PULSE_HZ[this.melodyStep % DAY_PULSE_HZ.length] ?? 220;
      this.melodyStep += 1;
      this.playMelodicPluck(this.ctx, this.masterGain, noteFreq, 0.16, 0.55, 'triangle');
    };

    triggerDayPulse();
    if (typeof window !== 'undefined') {
      this.melodyTimer = window.setInterval(triggerDayPulse, 1200);
    }
  }

  private playMelodicPluck(
    ctx: AudioContext,
    destination: GainNode,
    freq: number,
    peakGain: number,
    durationSeconds: number,
    type: OscillatorType,
    delaySeconds: number = 0,
  ): void {
    try {
      const start = ctx.currentTime + delaySeconds;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.002, peakGain), start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSeconds);

      osc.connect(gain);
      gain.connect(destination);
      osc.start(start);
      osc.stop(start + durationSeconds + 0.05);
    } catch {
      // Ignore AudioContext scheduling errors
    }
  }

  stopAmbient(): void {
    if (this.melodyTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.melodyTimer);
      this.melodyTimer = null;
    }

    const master = this.masterGain;
    const nodes = this.activeNodes;
    this.masterGain = null;
    this.activeNodes = [];
    this.currentMood = null;

    if (master && this.ctx) {
      try {
        master.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.15);
      } catch {
        // Ignore
      }
    }

    if (nodes.length > 0) {
      setTimeout(() => {
        for (const node of nodes) {
          try {
            node.stop();
            node.disconnect();
          } catch {
            // Ignore
          }
        }
        try {
          master?.disconnect();
        } catch {
          // Ignore
        }
      }, 220);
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
          ? [293.66, 261.63, 220.0, 146.83]
          : cue === 'dawn_bell'
            ? [329.63, 440.0, 523.25, 659.25]
            : cue === 'victory'
              ? [261.63, 329.63, 392.0, 523.25, 659.25]
              : cue === 'alert'
                ? [246.94, 220.0, 196.0]
                : [329.63];

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = cue === 'dawn_bell' || cue === 'victory' ? 'sine' : 'triangle';
        osc.frequency.value = freq;

        const start = now + idx * 0.14;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.02, this.volume * 0.18), start + 0.035);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.85);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.9);
      });
    } catch {
      // Ignore autoplay errors
    }
  }
}

export const audioEngine = new AudioEngineService();
