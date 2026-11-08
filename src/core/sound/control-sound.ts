import { armSound, playSound, type PlayOptions } from './engine.js';
import type { SoundName } from './voices.js';

export const VALUE_PITCH_RANGE = 3;

export const GRAIN_NOTCHES = 31;

export const SPRING_LANDING_FRACTION = 0.396;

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

export function controlSound(enabled: boolean | undefined): ControlSound {
  const on = enabled !== false;
  if (on) armSound();
  const play = (name: SoundName, options?: PlayOptions): void => { if (on) playSound(name, options); };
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

export interface TravelSound {
  move(fraction: number, byUser: boolean): void;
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
    move(fraction, byUser) {
      const index = indexOf(fraction);
      const atEdge = isEdge(fraction);
      const wasInside = !isEdge(lastFraction);
      if (byUser && sound.enabled) {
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
