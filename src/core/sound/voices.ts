import {
  butterworth, biquad, dbToGain, earlyReflections, frictionSwell, gateEnd, gaussian, loudnessOf, noiseBurst, partials,
  peakOf, place, saturate, scaleTo, seededRandom, thump, type Random,
} from './dsp.js';

export interface ContactShape {
  readonly pitch: number;
  readonly bright: number;
  readonly snapMs: number;
  readonly tone: number;
  readonly partials: 1 | 2 | 3;
  readonly inharmonic: number;
  readonly tinkMs: number;
  readonly body: number;
  readonly bodyHz: number;
  readonly bodyMs: number;
  readonly bodyDrop: number;
  readonly grit: number;
  readonly gritMs: number;
  readonly attackMs: number;
}

export interface VoiceContact {
  readonly at: number;
  readonly level: number;
  readonly shape?: Partial<ContactShape>;
}

export interface VoiceFinish {
  readonly highpass: number;
  readonly lowpass: number;
  readonly deharshDb: number;
  readonly deharshHz: number;
  readonly saturateDb: number;
  readonly room: number;
  readonly releaseMs: number;
}

export interface VoiceRecipe {
  readonly loudness: number;
  readonly lengthMs: number;
  readonly shape: ContactShape;
  readonly contacts: ReadonlyArray<VoiceContact>;
  readonly friction?: { readonly from: number; readonly to: number; readonly level: number; readonly centre: number };
  readonly finish: VoiceFinish;
}

const PANEL_CONTACT: ContactShape = {
  pitch: 2600, bright: 0.35, snapMs: 0.45, tone: 0.15, partials: 2, inharmonic: 1.62, tinkMs: 2.2,
  body: 0.25, bodyHz: 420, bodyMs: 4, bodyDrop: 0.15, grit: 0.2, gritMs: 4, attackMs: 0.25,
};

const PANEL_FINISH: VoiceFinish = {
  highpass: 140, lowpass: 12000, deharshDb: 3, deharshHz: 3300, saturateDb: 1.5, room: 0.07, releaseMs: 8,
};

const shape = (overrides: Partial<ContactShape>): ContactShape => ({ ...PANEL_CONTACT, ...overrides });
const finish = (overrides: Partial<VoiceFinish>): VoiceFinish => ({ ...PANEL_FINISH, ...overrides });

const TOGGLE_GAP = 0.042;
const SUB_THUMP: Partial<ContactShape> = { pitch: 120, body: 0.9, bodyHz: 118, bodyMs: 7, tone: 0, bright: 0, grit: 0, snapMs: 0.2 };
const ROCKER_GAP = 0.03;

export const VOICES = {
  'key-down': {
    loudness: -17, lengthMs: 95,
    shape: shape({ pitch: 1900, bright: 0.42, snapMs: 0.9, tone: 0.1, tinkMs: 1.8, body: 0.22, bodyHz: 230, bodyMs: 4.5, bodyDrop: 0.22, grit: 0.34, gritMs: 6 }),
    contacts: [{ at: 0, level: 1 }, { at: 0.0012, level: 0.12, shape: SUB_THUMP }],
    finish: finish({ highpass: 60, lowpass: 9000, deharshDb: 2.5, saturateDb: 2, room: 0.08, releaseMs: 14 }),
  },
  'key-up': {
    loudness: -23, lengthMs: 60,
    shape: shape({ pitch: 2350, bright: 0.4, snapMs: 0.4, tone: 0.16, body: 0.22, bodyHz: 270, bodyMs: 3, grit: 0.2, gritMs: 3 }),
    contacts: [{ at: 0, level: 1 }],
    finish: finish({ highpass: 120, lowpass: 10000, releaseMs: 10 }),
  },
  'latch-on': {
    loudness: -21, lengthMs: 70,
    shape: shape({ pitch: 2700, bright: 0.5, snapMs: 0.4, tone: 0.2, body: 0.22, bodyHz: 480, bodyMs: 3, grit: 0.24, gritMs: 3 }),
    contacts: [{ at: 0, level: 1 }, { at: 0.011, level: 0.36, shape: { pitch: 3150, body: 0.06 } }],
    finish: finish({ highpass: 160, lowpass: 12500, deharshDb: 3.5, releaseMs: 9 }),
  },
  'latch-off': {
    loudness: -22, lengthMs: 70,
    shape: shape({ pitch: 2050, bright: 0.35, snapMs: 0.45, tone: 0.12, body: 0.3, bodyHz: 300, bodyMs: 4, grit: 0.2, gritMs: 4 }),
    contacts: [{ at: 0, level: 0.42, shape: { pitch: 2700, body: 0.05 } }, { at: 0.016, level: 1 }],
    finish: finish({ highpass: 110, lowpass: 10000, releaseMs: 10 }),
  },
  'switch-on': {
    loudness: -19, lengthMs: TOGGLE_GAP * 1000 + 50,
    shape: shape({ pitch: 2600, bright: 0.5, snapMs: 0.45, tone: 0.2, tinkMs: 2.2, body: 0.3, bodyHz: 480, bodyMs: 4, grit: 0.24 }),
    contacts: [{ at: 0, level: 0.34 }, { at: TOGGLE_GAP, level: 1, shape: { pitch: 2600 * 1.12, bodyHz: 480 * Math.sqrt(1.12) } }],
    friction: { from: 0.002, to: TOGGLE_GAP, level: 0.05, centre: 3200 },
    finish: finish({ highpass: 150, lowpass: 12500, deharshDb: 3.5, releaseMs: 10 }),
  },
  'switch-off': {
    loudness: -19.5, lengthMs: TOGGLE_GAP * 1000 + 50,
    shape: shape({ pitch: 2600, bright: 0.45, snapMs: 0.45, tone: 0.18, tinkMs: 2.2, body: 0.32, bodyHz: 480, bodyMs: 4, grit: 0.24 }),
    contacts: [{ at: 0, level: 0.34 }, { at: TOGGLE_GAP, level: 1, shape: { pitch: 2600 * 0.88, bodyHz: 480 * Math.sqrt(0.88) } }],
    friction: { from: 0.002, to: TOGGLE_GAP, level: 0.05, centre: 2800 },
    finish: finish({ highpass: 140, lowpass: 11500, deharshDb: 3.5, releaseMs: 10 }),
  },
  'rocker-on': {
    loudness: -18, lengthMs: ROCKER_GAP * 1000 + 68,
    shape: shape({ pitch: 2000, bright: 0.35, snapMs: 0.6, tone: 0.08, body: 0.36, bodyHz: 260, bodyMs: 4.5, bodyDrop: 0.2, grit: 0.26, gritMs: 5 }),
    contacts: [{ at: 0, level: 0.48 }, { at: ROCKER_GAP, level: 1, shape: { pitch: 2000 * 1.08, bodyHz: 260 * Math.sqrt(1.08) } }],
    finish: finish({ highpass: 80, lowpass: 9500, room: 0.09, releaseMs: 14 }),
  },
  'rocker-off': {
    loudness: -18.5, lengthMs: ROCKER_GAP * 1000 + 68,
    shape: shape({ pitch: 2000, bright: 0.3, snapMs: 0.6, tone: 0.08, body: 0.38, bodyHz: 260, bodyMs: 4.5, bodyDrop: 0.2, grit: 0.26, gritMs: 5 }),
    contacts: [{ at: 0, level: 0.48 }, { at: ROCKER_GAP, level: 1, shape: { pitch: 2000 * 0.92, bodyHz: 260 * Math.sqrt(0.92) } }],
    finish: finish({ highpass: 80, lowpass: 9200, room: 0.09, releaseMs: 14 }),
  },
  'button-down': {
    loudness: -16.5, lengthMs: 105,
    shape: shape({ pitch: 1650, bright: 0.36, snapMs: 0.9, tone: 0.06, body: 0.28, bodyHz: 195, bodyMs: 5.5, bodyDrop: 0.25, grit: 0.32, gritMs: 6 }),
    contacts: [{ at: 0, level: 1 }, { at: 0.0014, level: 0.16, shape: { ...SUB_THUMP, bodyHz: 98, bodyMs: 9 } }],
    finish: finish({ highpass: 55, lowpass: 8500, deharshDb: 2, saturateDb: 2, room: 0.09, releaseMs: 16 }),
  },
  'button-up': {
    loudness: -23, lengthMs: 65,
    shape: shape({ pitch: 2100, bright: 0.35, snapMs: 0.45, tone: 0.12, body: 0.28, bodyHz: 240, bodyMs: 3.5, grit: 0.2, gritMs: 3 }),
    contacts: [{ at: 0, level: 1 }],
    finish: finish({ highpass: 100, lowpass: 9500, releaseMs: 10 }),
  },
  'mode-down': {
    loudness: -18, lengthMs: 85,
    shape: shape({ pitch: 2100, bright: 0.35, snapMs: 0.6, tone: 0.1, body: 0.24, bodyHz: 250, bodyMs: 4, bodyDrop: 0.2, grit: 0.3, gritMs: 4 }),
    contacts: [{ at: 0, level: 1 }],
    finish: finish({ highpass: 75, lowpass: 9500, saturateDb: 2, room: 0.08, releaseMs: 12 }),
  },
  'mode-latch': {
    loudness: -22, lengthMs: 75,
    shape: shape({ pitch: 2500, bright: 0.45, snapMs: 0.4, tone: 0.16, body: 0.2, bodyHz: 440, bodyMs: 3, grit: 0.22, gritMs: 3 }),
    contacts: [{ at: 0, level: 1 }, { at: 0.024, level: 0.5, shape: { pitch: 2150, body: 0.26, bodyHz: 300 } }],
    finish: finish({ highpass: 140, lowpass: 11000, deharshDb: 3.5, releaseMs: 10 }),
  },
  detent: {
    loudness: -25, lengthMs: 36,
    shape: shape({ pitch: 2800, bright: 0.65, snapMs: 0.35, tone: 0.22, tinkMs: 1.9, body: 0.16, bodyHz: 680, bodyMs: 2.5, bodyDrop: 0.1, grit: 0.24, gritMs: 3 }),
    contacts: [{ at: 0, level: 1 }],
    finish: finish({ highpass: 260, lowpass: 14000, deharshDb: 4.5, deharshHz: 3500, releaseMs: 6, room: 0.05 }),
  },
  ratchet: {
    loudness: -26, lengthMs: 32,
    shape: shape({ pitch: 3100, bright: 0.7, snapMs: 0.3, tone: 0.16, tinkMs: 1.6, body: 0.12, bodyHz: 820, bodyMs: 2, grit: 0.26, gritMs: 2.5 }),
    contacts: [{ at: 0, level: 0.55 }, { at: 0.0065, level: 1, shape: { pitch: 3100 * 1.06 } }],
    finish: finish({ highpass: 320, lowpass: 14500, deharshDb: 4.5, deharshHz: 3600, releaseMs: 6, room: 0.04 }),
  },
  grain: {
    loudness: -34, lengthMs: 22,
    shape: shape({ pitch: 2400, bright: 0.45, snapMs: 0.25, tone: 0.03, body: 0.08, bodyHz: 760, bodyMs: 1.6, grit: 0.34, gritMs: 2.2 }),
    contacts: [{ at: 0, level: 1 }],
    finish: finish({ highpass: 420, lowpass: 12000, deharshDb: 4, releaseMs: 5, room: 0 }),
  },
  wheel: {
    loudness: -27, lengthMs: 30,
    shape: shape({ pitch: 2000, bright: 0.35, snapMs: 0.45, tone: 0.04, body: 0.24, bodyHz: 560, bodyMs: 2, grit: 0.38, gritMs: 4 }),
    contacts: [{ at: 0, level: 1 }],
    finish: finish({ highpass: 220, lowpass: 10000, deharshDb: 3, releaseMs: 6, room: 0.03 }),
  },
  'ruler-tick': {
    loudness: -31, lengthMs: 24,
    shape: shape({ pitch: 3400, bright: 0.7, snapMs: 0.25, tone: 0.3, partials: 2, tinkMs: 1.5, body: 0.05, bodyHz: 950, bodyMs: 1.5, grit: 0.2, gritMs: 2 }),
    contacts: [{ at: 0, level: 1 }],
    finish: finish({ highpass: 500, lowpass: 15000, deharshDb: 4.5, deharshHz: 3600, releaseMs: 5, room: 0 }),
  },
  'ruler-major': {
    loudness: -26, lengthMs: 34,
    shape: shape({ pitch: 2900, bright: 0.6, snapMs: 0.3, tone: 0.26, tinkMs: 1.9, body: 0.14, bodyHz: 720, bodyMs: 2.4, grit: 0.22, gritMs: 2.5 }),
    contacts: [{ at: 0, level: 1 }],
    finish: finish({ highpass: 300, lowpass: 14000, deharshDb: 4, deharshHz: 3500, releaseMs: 6, room: 0.04 }),
  },
  stop: {
    loudness: -22, lengthMs: 62,
    shape: shape({ pitch: 1500, bright: 0.22, snapMs: 0.6, tone: 0, body: 0.32, bodyHz: 260, bodyMs: 3.5, bodyDrop: 0.18, grit: 0.22, gritMs: 4 }),
    contacts: [{ at: 0, level: 1 }],
    finish: finish({ highpass: 90, lowpass: 7500, deharshDb: 2, saturateDb: 2, releaseMs: 12 }),
  },
  'tap-down': {
    loudness: -22, lengthMs: 26,
    shape: shape({ pitch: 3000, bright: 0.35, snapMs: 0.3, tone: 0.12, partials: 1, tinkMs: 1.5, body: 0.06, bodyHz: 950, bodyMs: 2, grit: 0.12, gritMs: 2 }),
    contacts: [{ at: 0, level: 1 }],
    finish: finish({ highpass: 450, lowpass: 9000, deharshDb: 3, releaseMs: 4, room: 0 }),
  },
  'tap-up': {
    loudness: -30, lengthMs: 24,
    shape: shape({ pitch: 3450, bright: 0.35, snapMs: 0.25, tone: 0.12, partials: 1, tinkMs: 1.5, body: 0.04, bodyHz: 1000, bodyMs: 2, grit: 0.1, gritMs: 2 }),
    contacts: [{ at: 0, level: 1 }],
    finish: finish({ highpass: 500, lowpass: 9000, deharshDb: 3, releaseMs: 4, room: 0 }),
  },
  'switch-leave': {
    loudness: -27, lengthMs: 30,
    shape: shape({ pitch: 1500, bright: 0.2, snapMs: 0.4, tone: 0.05, body: 0.12, bodyHz: 420, bodyMs: 2.5, grit: 0.2, gritMs: 3 }),
    contacts: [{ at: 0, level: 1 }],
    finish: finish({ highpass: 200, lowpass: 6500, releaseMs: 6, room: 0 }),
  },
  'slide-detent': {
    loudness: -20, lengthMs: 34 + 50,
    shape: shape({ pitch: 2400, bright: 0.4, snapMs: 0.5, tone: 0.14, body: 0.32, bodyHz: 400, bodyMs: 4, grit: 0.26, gritMs: 4 }),
    contacts: [{ at: 0.034, level: 1 }],
    friction: { from: 0, to: 0.034, level: 0.07, centre: 2900 },
    finish: finish({ highpass: 120, lowpass: 11000, deharshDb: 3.5, releaseMs: 10 }),
  },
  'fader-touch': {
    loudness: -30, lengthMs: 40,
    shape: shape({ pitch: 2200, bright: 0.2, snapMs: 0.6, tone: 0, body: 0.26, bodyHz: 380, bodyMs: 3, grit: 0.18, gritMs: 3, attackMs: 0.6 }),
    contacts: [{ at: 0, level: 1 }],
    finish: finish({ highpass: 160, lowpass: 9000, releaseMs: 10, room: 0.04 }),
  },
} as const satisfies Record<string, VoiceRecipe>;

export type SoundName = keyof typeof VOICES;

export const SOUND_NAMES = Object.keys(VOICES) as ReadonlyArray<SoundName>;

const LEAD_IN_SECONDS = 0.002;

function contactLayers(random: Random, contactShape: ContactShape, seconds: number, sampleRate: number): Float32Array {
  const pitch = contactShape.pitch * Math.exp(0.01 * gaussian(random));
  const out = new Float32Array(Math.round(seconds * sampleRate));
  const transientHigh = pitch * 2 ** (0.5 + 1.6 * contactShape.bright);
  const transientLow = pitch / 2 ** 0.6;
  const transient = noiseBurst(random, contactShape.snapMs / 1000, transientLow, transientHigh, contactShape.attackMs / 1000, sampleRate);
  place(out, transient, 0, sampleRate, 1 - 0.5 * contactShape.tone);
  if (contactShape.tone > 0.005) {
    const ratios = [1, contactShape.inharmonic, contactShape.inharmonic ** 1.6].slice(0, contactShape.partials);
    const tink = partials(random, { frequency: pitch, ratios, amplitudes: [1, 0.55, 0.3], tauSeconds: contactShape.tinkMs / 1000, glide: 0.004, attackSeconds: Math.max(0.0001, contactShape.attackMs / 1000) }, seconds, sampleRate);
    place(out, tink, 0, sampleRate, 1.4 * contactShape.tone);
  }
  if (contactShape.body > 0.004) {
    const body = thump(random, { frequency: contactShape.bodyHz, attackSeconds: Math.max(0.0004, contactShape.attackMs / 1000), releaseSeconds: contactShape.bodyMs / 1000, drop: contactShape.bodyDrop, harmonic: 0.15 }, seconds, sampleRate);
    place(out, body, 0, sampleRate, 1.5 * contactShape.body);
  }
  if (contactShape.grit > 0.005) {
    const grit = noiseBurst(random, contactShape.gritMs / 1000, pitch * 0.5, Math.min(16000, pitch * 2.5), 0.0008, sampleRate, false, 2);
    place(out, grit, 0.0004, sampleRate, 0.35 * contactShape.grit);
  }
  return scaleTo(out, 1);
}

export function renderVoice(name: SoundName, sampleRate: number, take: number): Float32Array {
  const recipe: VoiceRecipe = VOICES[name];
  const random = seededRandom(hashName(name) * 31 + take * 7919 + 1);
  const seconds = recipe.lengthMs / 1000 + LEAD_IN_SECONDS + 0.04;
  const out = new Float32Array(Math.round(seconds * sampleRate));
  const timing = Math.exp(0.04 * gaussian(random));
  if (recipe.friction) {
    const friction = recipe.friction;
    const swell = frictionSwell(random, (friction.to - friction.from) * timing, friction.centre, sampleRate);
    place(out, swell, LEAD_IN_SECONDS + friction.from * timing, sampleRate, friction.level);
  }
  recipe.contacts.forEach((contact) => {
    const layers = contactLayers(random, { ...recipe.shape, ...contact.shape }, seconds, sampleRate);
    const level = contact.level * dbToGain(0.3 * gaussian(random));
    place(out, layers, LEAD_IN_SECONDS + contact.at * timing, sampleRate, level);
  });
  const finishing = recipe.finish;
  butterworth(out, 'highpass', finishing.highpass, sampleRate, finishing.highpass > 800 ? 4 : 2);
  if (finishing.deharshDb > 0.05) biquad(out, 'peak', finishing.deharshHz, sampleRate, 1.2, -finishing.deharshDb);
  butterworth(out, 'lowpass', finishing.lowpass, sampleRate);
  saturate(out, finishing.saturateDb);
  earlyReflections(out, finishing.room, sampleRate);
  const lastContact = Math.max(...recipe.contacts.map((contact) => contact.at)) * timing;
  const end = Math.max(recipe.lengthMs / 1000, lastContact + 0.015) + LEAD_IN_SECONDS;
  const gated = gateEnd(out, end, finishing.releaseMs / 1000, sampleRate);
  fadeIn(gated, Math.round(0.0005 * sampleRate));
  return toLoudness(gated, recipe.loudness, sampleRate);
}

const PEAK_CEILING = dbToGain(-1);

function toLoudness(signal: Float32Array, loudness: number, sampleRate: number): Float32Array {
  const gain = dbToGain(loudness - loudnessOf(signal, sampleRate));
  const peak = peakOf(signal) * gain;
  return scaleTo(signal, Math.min(peak, PEAK_CEILING));
}

function fadeIn(signal: Float32Array, samples: number): void {
  for (let index = 0; index < Math.min(samples, signal.length); index += 1) signal[index]! *= index / samples;
}

function hashName(name: string): number {
  let hash = 2166136261;
  for (let index = 0; index < name.length; index += 1) hash = Math.imul(hash ^ name.charCodeAt(index), 16777619) >>> 0;
  return hash % 100003;
}
