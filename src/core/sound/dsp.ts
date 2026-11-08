export type Random = () => number;

export function seededRandom(seed: number): Random {
  let state = seed >>> 0 || 0x9e3779b9;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = state;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

export function gaussian(random: Random): number {
  const u = Math.max(1e-12, random());
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * random());
}

export const dbToGain = (db: number): number => 10 ** (db / 20);

export type BiquadKind = 'lowpass' | 'highpass' | 'peak' | 'shelf';

interface BiquadCoefficients {
  readonly b0: number;
  readonly b1: number;
  readonly b2: number;
  readonly a1: number;
  readonly a2: number;
}

function coefficients(kind: BiquadKind, frequency: number, q: number, gainDb: number, sampleRate: number): BiquadCoefficients {
  const w0 = (2 * Math.PI * Math.min(frequency, sampleRate * 0.45)) / sampleRate;
  const cos = Math.cos(w0);
  const alpha = Math.sin(w0) / (2 * q);
  if (kind === 'peak') {
    const amplitude = 10 ** (gainDb / 40);
    const a0 = 1 + alpha / amplitude;
    return { b0: (1 + alpha * amplitude) / a0, b1: (-2 * cos) / a0, b2: (1 - alpha * amplitude) / a0, a1: (-2 * cos) / a0, a2: (1 - alpha / amplitude) / a0 };
  }
  if (kind === 'shelf') {
    const amplitude = 10 ** (gainDb / 40);
    const root = 2 * Math.sqrt(amplitude) * alpha;
    const a0 = amplitude + 1 - (amplitude - 1) * cos + root;
    return {
      b0: (amplitude * (amplitude + 1 + (amplitude - 1) * cos + root)) / a0,
      b1: (-2 * amplitude * (amplitude - 1 + (amplitude + 1) * cos)) / a0,
      b2: (amplitude * (amplitude + 1 + (amplitude - 1) * cos - root)) / a0,
      a1: (2 * (amplitude - 1 - (amplitude + 1) * cos)) / a0,
      a2: (amplitude + 1 - (amplitude - 1) * cos - root) / a0,
    };
  }
  const a0 = 1 + alpha;
  if (kind === 'lowpass') return { b0: (1 - cos) / 2 / a0, b1: (1 - cos) / a0, b2: (1 - cos) / 2 / a0, a1: (-2 * cos) / a0, a2: (1 - alpha) / a0 };
  return { b0: (1 + cos) / 2 / a0, b1: -(1 + cos) / a0, b2: (1 + cos) / 2 / a0, a1: (-2 * cos) / a0, a2: (1 - alpha) / a0 };
}

export function biquad(signal: Float32Array, kind: BiquadKind, frequency: number, sampleRate: number, q = Math.SQRT1_2, gainDb = 0): Float32Array {
  const c = coefficients(kind, frequency, q, gainDb, sampleRate);
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let index = 0; index < signal.length; index += 1) {
    const x0 = signal[index]!;
    const y0 = c.b0 * x0 + c.b1 * x1 + c.b2 * x2 - c.a1 * y1 - c.a2 * y2;
    x2 = x1;
    x1 = x0;
    y2 = y1;
    y1 = y0;
    signal[index] = y0;
  }
  return signal;
}

const BUTTERWORTH_FOURTH_ORDER_Q = [0.5412, 1.3066] as const;

export function butterworth(signal: Float32Array, kind: 'lowpass' | 'highpass', frequency: number, sampleRate: number, order: 2 | 4 = 2): Float32Array {
  if (order === 2) return biquad(signal, kind, frequency, sampleRate);
  BUTTERWORTH_FOURTH_ORDER_Q.forEach((q) => biquad(signal, kind, frequency, sampleRate, q));
  return signal;
}

export function bandpass(signal: Float32Array, low: number, high: number, sampleRate: number, order: 2 | 4 = 2): Float32Array {
  butterworth(signal, 'highpass', Math.max(40, low), sampleRate, order);
  return butterworth(signal, 'lowpass', Math.min(sampleRate * 0.45, Math.max(low * 1.05, high)), sampleRate, order);
}

export function peakOf(signal: Float32Array): number {
  let peak = 0;
  for (let index = 0; index < signal.length; index += 1) peak = Math.max(peak, Math.abs(signal[index]!));
  return peak;
}

export function scaleTo(signal: Float32Array, peak: number): Float32Array {
  const current = peakOf(signal);
  if (current < 1e-12) return signal;
  const factor = peak / current;
  for (let index = 0; index < signal.length; index += 1) signal[index]! *= factor;
  return signal;
}

export function samplesOf(seconds: number, sampleRate: number): number {
  return Math.max(1, Math.round(seconds * sampleRate));
}

export function riseIn(signal: Float32Array, samples: number): Float32Array {
  const length = Math.min(signal.length, Math.max(2, samples));
  for (let index = 0; index < length; index += 1) signal[index]! *= Math.sin(((index / (length - 1)) * Math.PI) / 2) ** 2;
  return signal;
}

export function place(target: Float32Array, source: Float32Array, atSeconds: number, sampleRate: number, gain = 1): void {
  const offset = Math.round(atSeconds * sampleRate);
  const end = Math.min(target.length, offset + source.length);
  for (let index = Math.max(0, offset); index < end; index += 1) target[index]! += gain * source[index - offset]!;
}

export function noiseBurst(random: Random, seconds: number, low: number, high: number, attackSeconds: number, sampleRate: number, squared = true, order: 2 | 4 = 2): Float32Array {
  const length = samplesOf(Math.max(seconds * 6, 0.004), sampleRate);
  const tau = Math.max(seconds, 5e-5) * sampleRate;
  const out = new Float32Array(length);
  for (let index = 0; index < length; index += 1) {
    const decay = Math.exp(-index / tau);
    out[index] = gaussian(random) * (squared ? decay * decay : Math.sqrt(decay));
  }
  riseIn(out, samplesOf(attackSeconds, sampleRate));
  bandpass(out, low, high, sampleRate, order);
  return scaleTo(out, 1);
}

export interface PartialSet {
  readonly frequency: number;
  readonly ratios: ReadonlyArray<number>;
  readonly amplitudes: ReadonlyArray<number>;
  readonly tauSeconds: number;
  readonly glide: number;
  readonly attackSeconds: number;
}

export function partials(random: Random, set: PartialSet, seconds: number, sampleRate: number): Float32Array {
  const length = samplesOf(seconds, sampleRate);
  const out = new Float32Array(length);
  set.ratios.forEach((ratio, partialIndex) => {
    const frequency = set.frequency * ratio * (1 + 0.004 * gaussian(random));
    const tau = set.tauSeconds * ratio ** -0.6 * sampleRate;
    const amplitude = set.amplitudes[partialIndex] ?? 0;
    let phase = random() * 2 * Math.PI;
    for (let index = 0; index < length; index += 1) {
      const bend = 1 + set.glide * Math.exp(-index / tau);
      phase += (2 * Math.PI * frequency * bend) / sampleRate;
      out[index]! += amplitude * Math.sin(phase) * Math.exp(-index / tau);
    }
  });
  riseIn(out, samplesOf(set.attackSeconds, sampleRate));
  return scaleTo(out, 1);
}

export interface ThumpShape {
  readonly frequency: number;
  readonly attackSeconds: number;
  readonly releaseSeconds: number;
  readonly drop: number;
  readonly harmonic: number;
}

export function thump(random: Random, shape: ThumpShape, seconds: number, sampleRate: number): Float32Array {
  const length = samplesOf(seconds, sampleRate);
  const out = new Float32Array(length);
  const attack = Math.max(2, samplesOf(shape.attackSeconds, sampleRate));
  const settle = Math.max(2e-3, shape.attackSeconds) * sampleRate;
  const release = Math.max(1e-3, shape.releaseSeconds) * sampleRate;
  let phase = random() * 2 * Math.PI;
  for (let index = 0; index < length; index += 1) {
    phase += (2 * Math.PI * shape.frequency * (1 + shape.drop * Math.exp(-index / settle))) / sampleRate;
    const envelope = index < attack ? 0.5 - 0.5 * Math.cos((Math.PI * index) / attack) : Math.exp(-(index - attack) / release);
    out[index] = envelope * (Math.sin(phase) + shape.harmonic * Math.sin(2 * phase + 0.3));
  }
  return scaleTo(out, 1);
}

export function frictionSwell(random: Random, seconds: number, centre: number, sampleRate: number): Float32Array {
  const length = samplesOf(seconds, sampleRate);
  const out = new Float32Array(length);
  for (let index = 0; index < length; index += 1) out[index] = gaussian(random) * (index / length) ** 2;
  bandpass(out, centre / 1.6, centre * 1.6, sampleRate);
  return scaleTo(out, 1);
}

export function saturate(signal: Float32Array, driveDb: number): Float32Array {
  if (driveDb < 0.05) return signal;
  const peak = peakOf(signal);
  if (peak < 1e-12) return signal;
  const drive = dbToGain(driveDb) / peak;
  const ceiling = Math.tanh(drive * peak);
  for (let index = 0; index < signal.length; index += 1) signal[index] = (Math.tanh(drive * signal[index]!) / ceiling) * peak;
  return signal;
}

const EARLY_TAPS: ReadonlyArray<readonly [number, number]> = [[0.0031, 0.62], [0.0047, -0.48], [0.0068, 0.4], [0.0089, -0.31], [0.0113, 0.24], [0.0142, -0.17]];

export function earlyReflections(signal: Float32Array, wet: number, sampleRate: number): Float32Array {
  if (wet < 0.002) return signal;
  const reflections = new Float32Array(signal.length);
  EARLY_TAPS.forEach(([delay, gain]) => place(reflections, signal, delay, sampleRate, gain));
  butterworth(reflections, 'lowpass', 6500, sampleRate);
  butterworth(reflections, 'highpass', 250, sampleRate);
  for (let index = 0; index < signal.length; index += 1) signal[index]! += wet * reflections[index]!;
  return signal;
}

export function gateEnd(signal: Float32Array, endSeconds: number, releaseSeconds: number, sampleRate: number): Float32Array {
  const end = Math.min(signal.length, samplesOf(endSeconds, sampleRate));
  const release = Math.max(8, Math.min(end - 1, samplesOf(releaseSeconds, sampleRate)));
  const out = signal.slice(0, end);
  for (let index = end - release; index < end; index += 1) out[index]! *= 0.5 + 0.5 * Math.cos((Math.PI * (index - (end - release))) / release);
  return out;
}

export function loudnessOf(signal: Float32Array, sampleRate: number): number {
  const weighted = signal.slice();
  biquad(weighted, 'highpass', 38, sampleRate, 0.5);
  biquad(weighted, 'shelf', 1500, sampleRate, Math.SQRT1_2, 4);
  const window = Math.max(1, Math.round(0.01 * sampleRate));
  const energy: number[] = [];
  for (let start = 0; start + window <= weighted.length; start += Math.round(window / 2)) {
    let sum = 0;
    for (let index = start; index < start + window; index += 1) sum += weighted[index]! ** 2;
    energy.push(sum / window);
  }
  const loudest = Math.max(...energy, 1e-20);
  const active = energy.filter((value) => value > loudest * 0.01);
  const mean = active.reduce((total, value) => total + value, 0) / Math.max(1, active.length);
  return 10 * Math.log10(mean + 1e-20) - 0.691;
}
