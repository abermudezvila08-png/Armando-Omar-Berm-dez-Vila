/**
 * Procedural 60-second Web Audio API soundscape for KATEDRAL — The Sealed World.
 * Zero external audio assets; all synthesis is real-time and user-gesture gated.
 */

export class KatedralAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneGain: GainNode | null = null;
  private shimmerGain: GainNode | null = null;
  private chordGain: GainNode | null = null;
  private enabled = false;
  private lastActIndex = -1;

  isEnabled(): boolean {
    return this.enabled;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (this.ctx) return this.ctx;

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.value = 0.0;
    master.connect(ctx.destination);

    // Subtle algorithmic dark cathedral low-pass filter
    const mainFilter = ctx.createBiquadFilter();
    mainFilter.type = 'lowpass';
    mainFilter.frequency.value = 920;
    mainFilter.Q.value = 1.2;
    mainFilter.connect(master);

    // 1. Deep Obsidian Sub Drone (C2 + G2 fifth)
    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.24;
    droneGain.connect(mainFilter);

    const droneA = ctx.createOscillator();
    droneA.type = 'sawtooth';
    droneA.frequency.value = 65.41; // C2
    const droneFilterA = ctx.createBiquadFilter();
    droneFilterA.type = 'lowpass';
    droneFilterA.frequency.value = 155;
    droneA.connect(droneFilterA);
    droneFilterA.connect(droneGain);
    droneA.start();

    const droneB = ctx.createOscillator();
    droneB.type = 'triangle';
    droneB.frequency.value = 98.0; // G2
    droneB.connect(droneGain);
    droneB.start();

    const droneSub = ctx.createOscillator();
    droneSub.type = 'sine';
    droneSub.frequency.value = 32.7; // C1
    droneSub.connect(droneGain);
    droneSub.start();

    // 2. Ethereal Glass Shimmer (D4 + A4 subtle detuned)
    const shimmerGain = ctx.createGain();
    shimmerGain.gain.value = 0.02;
    shimmerGain.connect(mainFilter);

    const shimA = ctx.createOscillator();
    shimA.type = 'sine';
    shimA.frequency.value = 293.66; // D4
    shimA.connect(shimmerGain);
    shimA.start();

    const shimB = ctx.createOscillator();
    shimB.type = 'sine';
    shimB.frequency.value = 441.2; // slightly detuned A4
    shimB.connect(shimmerGain);
    shimB.start();

    // 3. Golden Act VI Resolution Chord (C3, G3, D4, E4)
    const chordGain = ctx.createGain();
    chordGain.gain.value = 0.0;
    chordGain.connect(master);

    [130.81, 196.0, 293.66, 329.63].forEach((freq) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const filt = ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.value = 680;
      osc.connect(filt);
      filt.connect(chordGain);
      osc.start();
    });

    this.ctx = ctx;
    this.masterGain = master;
    this.droneGain = droneGain;
    this.shimmerGain = shimmerGain;
    this.chordGain = chordGain;
    return ctx;
  }

  async toggle(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return false;

    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    this.enabled = !this.enabled;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(this.enabled ? 0.34 : 0.0, now, 0.25);
    return this.enabled;
  }

  updateForTime(timeSec: number, actIndex: number, isPlaying: boolean): void {
    if (!this.enabled || !this.ctx || !this.droneGain || !this.shimmerGain || !this.chordGain) {
      return;
    }

    const now = this.ctx.currentTime;
    const playScale = isPlaying ? 1.0 : 0.45;

    // Shape harmonic intensity across the 6 dramatic acts
    const targetDrone =
      (actIndex === 0 ? 0.22 : actIndex === 1 ? 0.32 : actIndex === 4 ? 0.36 : 0.26) * playScale;
    const targetShimmer =
      (actIndex === 2 ? 0.08 : actIndex === 3 ? 0.095 : actIndex === 4 ? 0.14 : actIndex === 5 ? 0.11 : 0.025) *
      playScale;
    const targetChord =
      (actIndex === 5 ? 0.22 * Math.min(1, (timeSec - 53) / 2.2) : actIndex === 4 ? 0.055 : 0.0) *
      playScale;

    this.droneGain.gain.setTargetAtTime(targetDrone, now, 0.35);
    this.shimmerGain.gain.setTargetAtTime(targetShimmer, now, 0.45);
    this.chordGain.gain.setTargetAtTime(targetChord, now, 0.5);

    if (actIndex !== this.lastActIndex) {
      this.lastActIndex = actIndex;
      if (isPlaying) {
        this.triggerActBell(actIndex);
      }
    }
  }

  private triggerActBell(actIndex: number): void {
    if (!this.ctx || !this.masterGain || !this.enabled) return;
    const freqs = [130.81, 196.0, 220.0, 246.94, 293.66, 392.0];
    const freq = freqs[actIndex] ?? 196.0;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.996, now + 3.2);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(actIndex === 5 ? 0.16 : 0.09, now + 0.12);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 3.6);

    osc.connect(env);
    env.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 3.7);
  }

  dispose(): void {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.masterGain = null;
    this.droneGain = null;
    this.shimmerGain = null;
    this.chordGain = null;
    this.enabled = false;
  }
}
