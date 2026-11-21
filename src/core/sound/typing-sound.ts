import type { ControlSound } from './control-sound.js';
import type { SoundName } from './voices.js';

export const TYPING_GAIN = -5;

const KEY_ROWS: ReadonlyArray<ReadonlyArray<string>> = [
  ['Backquote', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal'],
  ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP', 'BracketLeft', 'BracketRight', 'Backslash'],
  ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote'],
  ['IntlBackslash', 'KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM', 'Comma', 'Period', 'Slash'],
];
const ROW_PITCH = [0.25, 0.1, -0.05, -0.2];
const COLUMN_PITCH_SPAN = 0.4;
const FALLBACK_PITCH_SPAN = 0.3;

interface Stroke {
  readonly press: SoundName;
  readonly release: SoundName;
  readonly pitch: number;
  readonly gain: number;
}

function positionPitch(event: KeyboardEvent): number {
  for (let row = 0; row < KEY_ROWS.length; row += 1) {
    const column = KEY_ROWS[row].indexOf(event.code);
    if (column >= 0) return ROW_PITCH[row] + (column / (KEY_ROWS[row].length - 1) - 0.5) * COLUMN_PITCH_SPAN;
  }
  const charCode = event.key.toLowerCase().charCodeAt(0) || 0;
  return ((charCode * 7) % 11 / 10 - 0.5) * FALLBACK_PITCH_SPAN;
}

function strokeFor(event: KeyboardEvent): Stroke | null {
  if (event.isComposing || event.ctrlKey || event.metaKey) return null;
  if (event.key === ' ') return { press: 'button-down', release: 'button-up', pitch: 0, gain: 0 };
  if (event.key === 'Enter') return { press: 'button-down', release: 'button-up', pitch: -1.2, gain: 1 };
  if (event.key === 'Backspace' || event.key === 'Delete') return { press: 'key-down', release: 'key-up', pitch: -0.7, gain: 0 };
  if (event.key.startsWith('Arrow')) return { press: 'key-down', release: 'key-up', pitch: 0.5, gain: -2 };
  if (event.key === 'Unidentified') return { press: 'key-down', release: 'key-up', pitch: 0, gain: 0 };
  if (event.key.length !== 1) return null;
  return { press: 'key-down', release: 'key-up', pitch: positionPitch(event), gain: 0 };
}

export interface TypingSound {
  press(event: KeyboardEvent): void;
  release(event: KeyboardEvent): void;
  reset(): void;
}

export function typingSound(sound: ControlSound): TypingSound {
  const held = new Map<string, Stroke>();
  const idOf = (event: KeyboardEvent): string => event.code || event.key;
  return {
    press(event) {
      if (event.repeat) return;
      const stroke = strokeFor(event);
      if (!stroke) return;
      held.set(idOf(event), stroke);
      sound.play(stroke.press, { pitch: stroke.pitch, gain: TYPING_GAIN + stroke.gain });
    },
    release(event) {
      const id = idOf(event);
      const stroke = held.get(id);
      if (!stroke) return;
      held.delete(id);
      sound.play(stroke.release, { pitch: stroke.pitch, gain: TYPING_GAIN + stroke.gain });
    },
    reset() {
      held.clear();
    },
  };
}
