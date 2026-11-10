import { getSound } from '../src/index.js';

export type DrumVoice = 'kick' | 'snare' | 'hat' | 'tone';

export interface DrumSynth {
  now(): number;
  trigger(voice: DrumVoice, when: number, step: number): void;
  setVolume(fraction: number): void;
  setTune(semitones: number): void;
  setStick(x: number, y: number): void;
}

const TONE_SCALE: ReadonlyArray<number> = [0, 12, 7, 3, 10, 7, 5, 3];
const TONE_ROOT_HZ = 110;
const BEND_SEMITONES = 7;
const FILTER_OPEN_HZ = 18000;
const FILTER_CLOSED_HZ = 260;
const HIGHPASS_REST_HZ = 20;
const HIGHPASS_FULL_HZ = 2400;
const MASTER_PEAK = 0.9;

interface Rig {
  readonly context: AudioContext;
  readonly bus: GainNode;
  readonly lowpass: BiquadFilterNode;
  readonly highpass: BiquadFilterNode;
  readonly master: GainNode;
  readonly noise: AudioBuffer;
}

function buildRig(volume: number): Rig | null {
  const Context = window.AudioContext;
  if (!Context) return null;
  const context = new Context();
  const bus = context.createGain();
  const lowpass = context.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.value = FILTER_OPEN_HZ;
  const highpass = context.createBiquadFilter();
  highpass.type = 'highpass';
  highpass.frequency.value = HIGHPASS_REST_HZ;
  const master = context.createGain();
  master.gain.value = volume * MASTER_PEAK;
  const limiter = context.createDynamicsCompressor();
  bus.connect(lowpass).connect(highpass).connect(master).connect(limiter).connect(context.destination);
  const noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
  const samples = noise.getChannelData(0);
  for (let index = 0; index < samples.length; index += 1) samples[index] = Math.random() * 2 - 1;
  return { context, bus, lowpass, highpass, master, noise };
}

export function createDrumSynth(): DrumSynth {
  let rig: Rig | null = null;
  let volume = 0.6;
  let tune = 0;
  let bend = 0;
  const ensure = (): Rig | null => {
    if (!rig) rig = buildRig(volume);
    if (rig && rig.context.state === 'suspended') void rig.context.resume();
    return rig;
  };
  const ratio = (): number => 2 ** ((tune + bend) / 12);
  const envelope = (live: Rig, peak: number, when: number, seconds: number): GainNode => {
    const gain = live.context.createGain();
    gain.gain.setValueAtTime(peak, when);
    gain.gain.exponentialRampToValueAtTime(0.0008, when + seconds);
    gain.connect(live.bus);
    return gain;
  };
  const noiseHit = (live: Rig, when: number, seconds: number, peak: number, type: BiquadFilterType, hertz: number): void => {
    const source = live.context.createBufferSource();
    source.buffer = live.noise;
    const filter = live.context.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = hertz;
    source.connect(filter).connect(envelope(live, peak, when, seconds));
    source.start(when, Math.random() * 0.5);
    source.stop(when + seconds + 0.02);
  };
  const toneHit = (live: Rig, when: number, seconds: number, type: OscillatorType, fromHz: number, toHz: number, sweepSeconds: number): OscillatorNode => {
    const oscillator = live.context.createOscillator();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(fromHz, when);
    if (toHz !== fromHz) oscillator.frequency.exponentialRampToValueAtTime(toHz, when + sweepSeconds);
    oscillator.start(when);
    oscillator.stop(when + seconds + 0.02);
    return oscillator;
  };
  return {
    now: () => (rig ? rig.context.currentTime : performance.now() / 1000),
    trigger(voice, when, step) {
      if (!getSound().enabled) return;
      const live = ensure();
      if (!live) return;
      const at = Math.max(when, live.context.currentTime);
      const pitch = ratio();
      if (voice === 'kick') toneHit(live, at, 0.34, 'sine', 168 * pitch, 46 * pitch, 0.13).connect(envelope(live, 1, at, 0.34));
      else if (voice === 'snare') {
        noiseHit(live, at, 0.17, 0.62, 'bandpass', 1900 * pitch);
        toneHit(live, at, 0.1, 'triangle', 196 * pitch, 142 * pitch, 0.08).connect(envelope(live, 0.5, at, 0.1));
      } else if (voice === 'hat') noiseHit(live, at, 0.05, 0.34, 'highpass', 7200);
      else {
        const hertz = TONE_ROOT_HZ * 2 ** ((TONE_SCALE[step % TONE_SCALE.length] ?? 0) / 12) * pitch;
        const filter = live.context.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2600, at);
        filter.frequency.exponentialRampToValueAtTime(380, at + 0.2);
        filter.connect(envelope(live, 0.3, at, 0.24));
        toneHit(live, at, 0.24, 'sawtooth', hertz, hertz, 0).connect(filter);
        toneHit(live, at, 0.24, 'square', hertz / 2, hertz / 2, 0).connect(filter);
      }
    },
    setVolume(fraction) {
      volume = Math.min(1, Math.max(0, fraction));
      if (rig) rig.master.gain.setTargetAtTime(volume * MASTER_PEAK, rig.context.currentTime, 0.02);
    },
    setTune(semitones) { tune = semitones; },
    setStick(x, y) {
      bend = y * BEND_SEMITONES;
      if (!rig) return;
      const closing = Math.max(0, -x);
      const thinning = Math.max(0, x);
      rig.lowpass.frequency.setTargetAtTime(FILTER_OPEN_HZ * (FILTER_CLOSED_HZ / FILTER_OPEN_HZ) ** closing, rig.context.currentTime, 0.02);
      rig.highpass.frequency.setTargetAtTime(HIGHPASS_REST_HZ * (HIGHPASS_FULL_HZ / HIGHPASS_REST_HZ) ** thinning, rig.context.currentTime, 0.02);
    },
  };
}
