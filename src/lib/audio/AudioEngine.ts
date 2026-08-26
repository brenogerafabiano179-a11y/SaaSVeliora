/**
 * DIMENSION 04 — procedural ambient audio engine.
 *
 * No audio files ship with the project (front-end only, zero external
 * assets required to run). Instead this synthesizes a minimal, spatial,
 * low, technological drone entirely with the Web Audio API — two detuned
 * sub oscillators through a slow-moving lowpass filter, plus a procedural
 * "hall" impulse (generated noise, not a recorded file) for a sense of
 * space instead of silence-vs-beep.
 *
 * To later drop in real recorded audio: call `loadBed(url)` with a path
 * under /public — it decodes and crossfades a looping AudioBufferSource in
 * under the procedural drone without any other code changes. See the
 * README's "Como adicionar áudio" section.
 *
 * The engine must be created/started from a user gesture (browser autoplay
 * policy) — call `.start()` from the "Move." intro interaction.
 */
export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private oscA: OscillatorNode | null = null;
  private oscB: OscillatorNode | null = null;
  private lfo: OscillatorNode | null = null;
  private lfoGain: GainNode | null = null;
  private convolver: ConvolverNode | null = null;
  private convolverWet: GainNode | null = null;
  private bedSource: AudioBufferSourceNode | null = null;
  private bedGain: GainNode | null = null;
  private started = false;

  get isStarted() {
    return this.started;
  }

  start() {
    if (this.started || typeof window === "undefined") return;
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    master.gain.linearRampToValueAtTime(0.16, ctx.currentTime + 3);
    this.master = master;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 220;
    filter.Q.value = 0.6;
    filter.connect(master);
    this.filter = filter;

    // Procedural convolution "hall" — a short buffer of filtered noise,
    // not a recorded impulse response, standing in for spatial depth.
    const convolver = ctx.createConvolver();
    convolver.buffer = this.generateImpulse(ctx, 2.6, 2.2);
    const wet = ctx.createGain();
    wet.gain.value = 0.35;
    convolver.connect(wet);
    wet.connect(master);
    this.convolver = convolver;
    this.convolverWet = wet;

    const oscA = ctx.createOscillator();
    oscA.type = "sine";
    oscA.frequency.value = 41.2; // low E, deliberately sub-audible-feeling
    const oscB = ctx.createOscillator();
    oscB.type = "sine";
    oscB.frequency.value = 41.2 * 1.5; // a fifth above, kept close for beating

    const oscGainA = ctx.createGain();
    oscGainA.gain.value = 0.5;
    const oscGainB = ctx.createGain();
    oscGainB.gain.value = 0.28;

    oscA.connect(oscGainA);
    oscB.connect(oscGainB);
    oscGainA.connect(filter);
    oscGainB.connect(filter);
    oscGainA.connect(convolver);
    oscGainB.connect(convolver);

    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 0.05;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 60;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    oscA.start();
    oscB.start();
    lfo.start();

    this.oscA = oscA;
    this.oscB = oscB;
    this.lfo = lfo;
    this.lfoGain = lfoGain;

    this.started = true;
  }

  /** Procedural reverb tail: exponentially decaying filtered white noise. */
  private generateImpulse(ctx: AudioContext, seconds: number, decay: number): AudioBuffer {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * seconds);
    const impulse = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    return impulse;
  }

  /** 0 (far, calm) .. 1 (at the event horizon) — darkens and deepens the drone. */
  setIntensity(t: number) {
    if (!this.ctx || !this.filter || !this.oscA || !this.oscB || !this.master) return;
    const now = this.ctx.currentTime;
    const clamped = Math.min(1, Math.max(0, t));
    this.filter.frequency.linearRampToValueAtTime(220 - clamped * 160, now + 0.6);
    this.oscA.detune.linearRampToValueAtTime(-clamped * 24, now + 0.6);
    this.master.gain.linearRampToValueAtTime(0.14 + clamped * 0.1, now + 0.6);
  }

  /** Called once on crossing the event horizon: a single deliberate timbral shift. */
  crossHorizon() {
    if (!this.ctx || !this.oscB || !this.convolverWet) return;
    const now = this.ctx.currentTime;
    this.oscB.frequency.exponentialRampToValueAtTime(41.2 * 0.75, now + 4);
    this.convolverWet.gain.linearRampToValueAtTime(0.6, now + 4);
  }

  setMuted(muted: boolean) {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    this.master.gain.linearRampToValueAtTime(muted ? 0 : 0.16, now + 0.4);
  }

  /**
   * Extension point: crossfade in a real recorded ambient bed from
   * /public, e.g. loadBed("/audio/deep-field.mp3"). Unused by default —
   * no audio assets ship with the project.
   */
  async loadBed(url: string, fadeSeconds = 4) {
    if (!this.ctx || !this.master) return;
    const ctx = this.ctx;
    const res = await fetch(url);
    const arrayBuffer = await res.arrayBuffer();
    const buffer = await ctx.decodeAudioData(arrayBuffer);

    this.bedSource?.stop();
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    source.connect(gain);
    gain.connect(this.master);
    source.start();
    gain.gain.linearRampToValueAtTime(0.5, ctx.currentTime + fadeSeconds);

    this.bedSource = source;
    this.bedGain = gain;
  }

  destroy() {
    this.oscA?.stop();
    this.oscB?.stop();
    this.lfo?.stop();
    this.bedSource?.stop();
    this.ctx?.close();
    this.started = false;
  }
}
