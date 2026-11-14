import { armSound, playSound, type PlayOptions } from './engine.js';
import type { SoundName } from './voices.js';
import { hapticForVoice } from '../haptics.js';

export const VALUE_PITCH_RANGE = 3;

export const GRAIN_NOTCHES = 31;

export const SPRING_LANDING_FRACTION = 0.396;

export const ROCK_LANDING_FRACTION = 0.784;

const PAN_WIDTH = 0.4;
const PAN_CACHE_MS = 400;
const GLIDE_TICKS = 6;
const GLIDE_ARRIVAL_GAIN = 2;
const GLIDE_ARRIVAL = 0.97;

export function landingDelay(part: Element, landingFraction = SPRING_LANDING_FRACTION): number {
  if (typeof window === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 0;
  const durations = getComputedStyle(part).transitionDuration.split(',').map((value) => parseFloat(value) * (value.trim().endsWith('ms') ? 1 : 1000));
  const longest = Math.max(0, ...durations.filter((value) => Number.isFinite(value)));
  return Math.round(longest * landingFraction);
}

export interface ControlSound {
  play(name: SoundName, options?: PlayOptions): void;
  playAt(name: SoundName, fraction: number, options?: PlayOptions): void;
  readonly enabled: boolean;
}

export function pitchForFraction(fraction: number): number {
  return (Math.min(1, Math.max(0, fraction)) - 0.5) * VALUE_PITCH_RANGE;
}

export function controlSound(enabled: boolean | undefined, place?: Element): ControlSound {
  const on = enabled !== false;
  if (on) armSound();
  let pan = 0;
  let panReadAt = -Infinity;
  const panNow = (): number => {
    if (!place || typeof window === 'undefined') return 0;
    const now = performance.now();
    if (now - panReadAt > PAN_CACHE_MS) {
      const box = place.getBoundingClientRect();
      const width = window.innerWidth || 1;
      pan = Math.min(1, Math.max(-1, ((box.left + box.width / 2) / width - 0.5) * 2)) * (PAN_WIDTH / 2);
      panReadAt = now;
    }
    return pan;
  };
  const play = (name: SoundName, options?: PlayOptions): void => {
    if (!on) return;
    playSound(name, { ...options, pan: panNow() });
    hapticForVoice(name, options?.delay);
  };
  return {
    enabled: on,
    play,
    playAt: (name, fraction, options) => play(name, { ...options, pitch: (options?.pitch ?? 0) + pitchForFraction(fraction) }),
  };
}

export interface TravelSoundOptions {
  readonly notches: number;
  readonly voice: SoundName | ((index: number) => SoundName);
  readonly gain?: number;
  readonly edges?: boolean;
}

export type GlideCurve = 'in-out' | 'out';

export interface Glide {
  readonly ms: number;
  readonly curve: GlideCurve;
}

function timeAtProgress(progress: number, curve: GlideCurve): number {
  if (curve === 'out') return 1 - (1 - progress) ** 0.25;
  return progress < 0.5 ? Math.cbrt(progress / 4) : 1 - Math.cbrt(2 * (1 - progress)) / 2;
}

export interface TravelSound {
  move(fraction: number, byUser: boolean, glide?: Glide): void;
  step(fraction: number): void;
  bump(): void;
}

const EDGE = 1e-6;

export function travelSound(sound: ControlSound, initialFraction: number, options: TravelSoundOptions): TravelSound {
  const notches = Math.max(2, Math.round(options.notches));
  const indexOf = (fraction: number): number => Math.floor(Math.min(1, Math.max(0, fraction)) * (notches - 1) + EDGE);
  const voiceAt = (index: number): SoundName => (typeof options.voice === 'function' ? options.voice(index) : options.voice);
  const edges = options.edges !== false;
  let lastFraction = initialFraction;
  let lastIndex = indexOf(initialFraction);
  const isEdge = (fraction: number): boolean => fraction <= EDGE || fraction >= 1 - EDGE;
  return {
    step(fraction) {
      const index = indexOf(fraction);
      if (Math.abs(fraction - lastFraction) < EDGE) { if (isEdge(fraction) && edges) sound.play('stop', { gain: options.gain }); }
      else if (edges && isEdge(fraction) && !isEdge(lastFraction)) sound.play('stop', { gain: options.gain });
      else sound.playAt(voiceAt(index), fraction, { gain: options.gain });
      lastFraction = fraction;
      lastIndex = index;
    },
    move(fraction, byUser, glide) {
      const index = indexOf(fraction);
      const atEdge = isEdge(fraction);
      const wasInside = !isEdge(lastFraction);
      const crossed = Math.abs(index - lastIndex);
      const reducedMotion = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (byUser && sound.enabled && glide && glide.ms > 0 && crossed >= 2 && !reducedMotion) {
        const ticks = Math.min(crossed, GLIDE_TICKS);
        const landsOnStop = edges && atEdge && wasInside;
        for (let tick = 1; tick <= ticks; tick += 1) {
          const progress = tick / ticks;
          const delay = glide.ms * timeAtProgress(progress * GLIDE_ARRIVAL, glide.curve);
          const at = lastFraction + (fraction - lastFraction) * progress;
          const last = tick === ticks;
          if (last && landsOnStop) sound.play('stop', { gain: options.gain, delay });
          else sound.playAt(voiceAt(indexOf(at)), at, { gain: (options.gain ?? 0) + (last ? GLIDE_ARRIVAL_GAIN : -1.5 * (1 - progress)), delay });
        }
      } else if (byUser && sound.enabled) {
        if (edges && atEdge && wasInside) sound.play('stop', { gain: options.gain });
        else if (index !== lastIndex) sound.playAt(voiceAt(index), fraction, { gain: options.gain });
      }
      lastFraction = fraction;
      lastIndex = index;
    },
    bump() {
      if (edges) sound.play('stop', { gain: options.gain });
    },
  };
}
