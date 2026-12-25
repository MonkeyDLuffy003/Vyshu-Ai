/**
 * Procedural Audio Synthesis via Web Audio API
 * Generates ambient synth waves, UI feedback chimes, and lo-fi frequencies
 * 100% in code — zero 404 dependencies.
 */

class ProceduralAudioService {
  private ctx: AudioContext | null = null;
  private ambientOsc1: OscillatorNode | null = null;
  private ambientOsc2: OscillatorNode | null = null;
  private ambientGain: GainNode | null = null;
  private isAmbientPlaying: boolean = false;

  private initContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  /**
   * Toggles soft ambient generative drone (432Hz deep meditative harmony)
   */
  public toggleAmbientSound(): boolean {
    if (this.isAmbientPlaying) {
      this.stopAmbientSound();
      return false;
    } else {
      this.startAmbientSound();
      return true;
    }
  }

  public isAmbientActive(): boolean {
    return this.isAmbientPlaying;
  }

  public startAmbientSound(): void {
    if (this.isAmbientPlaying) return;
    try {
      const ctx = this.initContext();
      const now = ctx.currentTime;

      // Filter for warm lo-fi lowpass
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(380, now);
      filter.Q.setValueAtTime(3.0, now);

      // Master ambient gain
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.06, now + 2); // Soft fade in

      // Oscillator 1 - Root note (A2 = 110Hz or 108Hz)
      const osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(108, now);

      // Oscillator 2 - Fifth harmonic with slow detune (162Hz)
      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(162.5, now);

      // LFO for subtle breathing movement
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(0.12, now); // 8-second cycle
      lfoGain.gain.setValueAtTime(60, now);
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      lfo.start(now);

      this.ambientOsc1 = osc1;
      this.ambientOsc2 = osc2;
      this.ambientGain = gain;
      this.isAmbientPlaying = true;
    } catch {
      // Audio context restricted until user gesture
      this.isAmbientPlaying = false;
    }
  }

  public stopAmbientSound(): void {
    if (!this.isAmbientPlaying || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      if (this.ambientGain) {
        this.ambientGain.gain.setValueAtTime(this.ambientGain.gain.value, now);
        this.ambientGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
      }
      setTimeout(() => {
        try {
          this.ambientOsc1?.stop();
          this.ambientOsc2?.stop();
          this.ambientOsc1?.disconnect();
          this.ambientOsc2?.disconnect();
          this.ambientOsc1 = null;
          this.ambientOsc2 = null;
          this.ambientGain = null;
        } catch {}
        this.isAmbientPlaying = false;
      }, 850);
    } catch {
      this.isAmbientPlaying = false;
    }
  }

  /**
   * Plays a delicate futuristic UI chime for 3D clicks
   */
  public playRoomChime(tone: 'inspect' | 'switch' | 'activate' | 'power'): void {
    try {
      const ctx = this.initContext();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      let freq = 520;
      let duration = 0.22;

      switch (tone) {
        case 'inspect':
          freq = 640;
          osc.type = 'sine';
          break;
        case 'switch':
          freq = 440;
          osc.type = 'triangle';
          break;
        case 'activate':
          freq = 880;
          osc.type = 'sine';
          duration = 0.35;
          break;
        case 'power':
          freq = 320;
          osc.type = 'sawtooth';
          duration = 0.4;
          break;
      }

      osc.frequency.setValueAtTime(freq, now);
      if (tone === 'activate') {
        osc.frequency.exponentialRampToValueAtTime(1174, now + 0.15);
      }

      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration);
    } catch {}
  }
}

export const proceduralAudioService = new ProceduralAudioService();
