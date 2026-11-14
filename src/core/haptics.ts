import type { SoundName } from './sound/voices.js';

export type HapticName = 'selection' | 'light' | 'rigid' | 'soft' | 'medium' | 'heavy';

export interface HapticSettings {
  readonly enabled: boolean;
}

export const HAPTIC_MS: Record<HapticName, number> = { selection: 8, light: 12, rigid: 14, soft: 18, medium: 22, heavy: 36 };

export const VOICE_HAPTICS: Partial<Record<SoundName, HapticName>> = {
  'key-down': 'light',
  'tap-down': 'light',
  'button-down': 'medium',
  'latch-on': 'rigid',
  'latch-off': 'soft',
  'switch-on': 'medium',
  'switch-off': 'medium',
  'slide-detent': 'selection',
  grain: 'selection',
  wheel: 'selection',
  'ruler-tick': 'selection',
  'ruler-major': 'light',
  stop: 'rigid',
};

const COALESCE_MS = 30;
const TICK_GAP_MS = 45;

let settings: HapticSettings = { enabled: true };
let lastAt = -Infinity;
let tickLabel: HTMLLabelElement | null = null;

type Activating = Navigator & { userActivation?: { readonly isActive: boolean } };

function systemTick(): void {
  if (typeof document === 'undefined' || !('switch' in HTMLInputElement.prototype)) return;
  if (!(navigator as Activating).userActivation?.isActive) return;
  if (!tickLabel) {
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.setAttribute('switch', '');
    input.tabIndex = -1;
    tickLabel = document.createElement('label');
    tickLabel.setAttribute('aria-hidden', 'true');
    tickLabel.inert = true;
    Object.assign(tickLabel.style, { position: 'fixed', left: '0', top: '0', width: '1px', height: '1px', overflow: 'hidden', opacity: '0.01', pointerEvents: 'none' });
    tickLabel.append(input);
    document.body.append(tickLabel);
  }
  tickLabel.click();
}

export function playHaptic(name: HapticName): void {
  if (!settings.enabled || typeof navigator === 'undefined' || typeof performance === 'undefined') return;
  const now = performance.now();
  if (now - lastAt < (name === 'selection' ? TICK_GAP_MS : COALESCE_MS)) return;
  lastAt = now;
  try {
    if (typeof navigator.vibrate === 'function') navigator.vibrate(HAPTIC_MS[name]);
    else systemTick();
  } catch (error) {
    if (typeof console !== 'undefined') console.warn('tacto-ui: haptics', error);
  }
}

export function hapticForVoice(voice: SoundName, delayMs = 0): void {
  const name = VOICE_HAPTICS[voice];
  if (!name || !settings.enabled) return;
  if (delayMs > 0 && typeof window !== 'undefined') window.setTimeout(() => playHaptic(name), delayMs);
  else playHaptic(name);
}

export function setHaptics(next: Partial<HapticSettings>): void {
  settings = { enabled: next.enabled ?? settings.enabled };
}

export function getHaptics(): HapticSettings {
  return settings;
}
