import { getSound } from '../src/index.js';

export type DrumVoice = 'kick' | 'snare' | 'hat' | 'tone';

export interface DrumSynth {
  now(): number;
  trigger(voice: DrumVoice, when: number, step: number): void;
  setVolume(fraction: number): void;
  setTune(semitones: number): void;
  setVoice(voice: DrumVoice, settings: Partial<VoiceSettings>): void;
}

export interface VoiceSettings {
  readonly level: number;
  readonly pitch: number;
  readonly decay: number;
  readonly pan: number;
}

const NEUTRAL: VoiceSettings = { level: 1, pitch: 0, decay: 1, pan: 0 };

const TONE_SCALE: ReadonlyArray<number> = [0, 12, 7, 3, 10, 7, 5, 3];
const TONE_ROOT_HZ = 110;
const MASTER_PEAK = 0.9;

interface Rig {
  readonly context: AudioContext;
  readonly bus: GainNode;
  readonly master: GainNode;
  readonly noise: AudioBuffer;
}

function buildRig(volume: number): Rig | null {
  const Context = window.AudioContext;
  if (!Context) return null;
  const context = new Context();
  const bus = context.createGain();
  const master = context.createGain();
  master.gain.value = volume * MASTER_PEAK;
  const limiter = context.createDynamicsCompressor();
  bus.connect(master).connect(limiter).connect(context.destination);
  const noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
  const samples = noise.getChannelData(0);
  for (let index = 0; index < samples.length; index += 1) samples[index] = Math.random() * 2 - 1;
  return { context, bus, master, noise };
}

export function createDrumSynth(): DrumSynth {
  let rig: Rig | null = null;
  let volume = 0.6;
  let tune = 0;
  const voices = new Map<DrumVoice, VoiceSettings>();
  const settingsOf = (voice: DrumVoice): VoiceSettings => voices.get(voice) ?? NEUTRAL;
  let target: AudioNode | null = null;
  const ensure = (): Rig | null => {
    if (!rig) rig = buildRig(volume);
    if (rig && rig.context.state === 'suspended') void rig.context.resume();
    return rig;
  };
  const ratio = (): number => 2 ** (tune / 12);
  const envelope = (live: Rig, peak: number, when: number, seconds: number): GainNode => {
    const gain = live.context.createGain();
    gain.gain.setValueAtTime(peak, when);
    gain.gain.exponentialRampToValueAtTime(0.0008, when + seconds);
    gain.connect(target ?? live.bus);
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
      const settings = settingsOf(voice);
      if (settings.level <= 0) return;
      const panner = live.context.createStereoPanner();
      panner.pan.value = settings.pan;
      const level = live.context.createGain();
      level.gain.value = settings.level;
      panner.connect(level).connect(live.bus);
      target = panner;
      const pitch = ratio() * 2 ** (settings.pitch / 12);
      const decay = settings.decay;
      if (voice === 'kick') toneHit(live, at, 0.34 * decay, 'sine', 168 * pitch, 46 * pitch, 0.13).connect(envelope(live, 1, at, 0.34 * decay));
      else if (voice === 'snare') {
        noiseHit(live, at, 0.17 * decay, 0.62, 'bandpass', 1900 * pitch);
        toneHit(live, at, 0.1 * decay, 'triangle', 196 * pitch, 142 * pitch, 0.08).connect(envelope(live, 0.5, at, 0.1 * decay));
      } else if (voice === 'hat') noiseHit(live, at, 0.05 * decay, 0.34, 'highpass', 7200);
      else {
        const hertz = TONE_ROOT_HZ * 2 ** ((TONE_SCALE[step % TONE_SCALE.length] ?? 0) / 12) * pitch;
        const filter = live.context.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2600, at);
        filter.frequency.exponentialRampToValueAtTime(380, at + 0.2);
        filter.connect(envelope(live, 0.3, at, 0.24 * decay));
        toneHit(live, at, 0.24 * decay, 'sawtooth', hertz, hertz, 0).connect(filter);
        toneHit(live, at, 0.24 * decay, 'square', hertz / 2, hertz / 2, 0).connect(filter);
      }
      target = null;
    },
    setVolume(fraction) {
      volume = Math.min(1, Math.max(0, fraction));
      if (rig) rig.master.gain.setTargetAtTime(volume * MASTER_PEAK, rig.context.currentTime, 0.02);
    },
    setTune(semitones) { tune = semitones; },
    setVoice(voice, settings) { voices.set(voice, { ...settingsOf(voice), ...settings }); },
  };
}
