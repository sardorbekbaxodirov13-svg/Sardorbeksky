/**
 * Pure Web Audio API night-sky ambience generator:
 * - Gentle lowpass-filtered breeze noise with slow LFO breathing
 * - Soft pentatonic night chimes with subtle stereo delay shimmer
 *
 * AudioContext is only created and resumed on explicit user interaction.
 */

const CHIME_FREQUENCIES = [
  587.33, // D5
  659.25, // E5
  739.99, // F#5
  880.0,  // A5
  987.77, // B5
  1174.66, // D6
];

export class NightAmbientAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private chimeBus: GainNode | null = null;
  private chimeTimer: number | null = null;
  private isPlaying = false;
  private lastNoteIndex = -1;

  private ensureGraph(): AudioContext {
    if (this.ctx && this.masterGain && this.chimeBus) {
      return this.ctx;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.connect(ctx.destination);

    // 1. Gentle filtered pink-ish breeze noise
    const bufferSize = ctx.sampleRate * 4;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      output[i] = (b0 + b1 + b2 + white * 0.1848) * 0.055;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.setValueAtTime(420, ctx.currentTime);
    noiseFilter.Q.setValueAtTime(0.7, ctx.currentTime);

    // Subtle breathing LFO on the filter cutoff
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.09, ctx.currentTime);
    lfoGain.gain.setValueAtTime(120, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(noiseFilter.frequency);
    lfo.start();

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.24, ctx.currentTime);

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(masterGain);
    noiseSource.start();

    // 2. Soft chime bus with gentle echo tail
    const chimeBus = ctx.createGain();
    chimeBus.gain.setValueAtTime(0.32, ctx.currentTime);

    const delay = ctx.createDelay(1.2);
    delay.delayTime.setValueAtTime(0.42, ctx.currentTime);

    const feedback = ctx.createGain();
    feedback.gain.setValueAtTime(0.34, ctx.currentTime);

    const echoFilter = ctx.createBiquadFilter();
    echoFilter.type = 'lowpass';
    echoFilter.frequency.setValueAtTime(1800, ctx.currentTime);

    chimeBus.connect(masterGain);
    chimeBus.connect(delay);
    delay.connect(echoFilter);
    echoFilter.connect(feedback);
    feedback.connect(delay);
    echoFilter.connect(masterGain);

    this.ctx = ctx;
    this.masterGain = masterGain;
    this.chimeBus = chimeBus;

    return ctx;
  }

  private playChime(): void {
    if (!this.ctx || !this.chimeBus || !this.isPlaying) return;

    const now = this.ctx.currentTime;
    let nextIdx = Math.floor(Math.random() * CHIME_FREQUENCIES.length);
    if (nextIdx === this.lastNoteIndex) {
      nextIdx = (nextIdx + 1) % CHIME_FREQUENCIES.length;
    }
    this.lastNoteIndex = nextIdx;
    const freq = CHIME_FREQUENCIES[nextIdx];

    // Fundamental sine tone
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    // Delicate overtone shimmer (octave + soft gain)
    const overtone = this.ctx.createOscillator();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.08, now);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.16, now + 0.06);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);

    osc.connect(env);
    overtone.connect(overtoneGain);
    overtoneGain.connect(env);
    env.connect(this.chimeBus);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 3.6);
    overtone.stop(now + 3.6);
  }

  private scheduleNextChime(): void {
    if (!this.isPlaying) return;
    const delayMs = 2600 + Math.random() * 3400;
    this.chimeTimer = window.setTimeout(() => {
      this.playChime();
      this.scheduleNextChime();
    }, delayMs);
  }

  async enable(): Promise<boolean> {
    try {
      const ctx = this.ensureGraph();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      this.isPlaying = true;
      if (this.masterGain) {
        const now = ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(
          Math.max(0.0001, this.masterGain.gain.value),
          now
        );
        this.masterGain.gain.exponentialRampToValueAtTime(0.42, now + 0.65);
      }
      // Play an immediate welcoming chime, then continue softly
      window.setTimeout(() => this.playChime(), 180);
      this.scheduleNextChime();
      return true;
    } catch {
      this.isPlaying = false;
      return false;
    }
  }

  disable(): void {
    this.isPlaying = false;
    if (this.chimeTimer !== null) {
      window.clearTimeout(this.chimeTimer);
      this.chimeTimer = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(
        Math.max(0.0001, this.masterGain.gain.value),
        now
      );
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
    }
  }

  dispose(): void {
    this.disable();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
      this.chimeBus = null;
    }
  }
}
