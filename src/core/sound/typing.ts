import type { ControlSound } from './control-sound.js';

export const TYPING_GAIN = 3;

const REPEAT_GAIN = -5;
const WIDE_KEY_PITCH = -4;
const EDIT_KEY_PITCH = -2;
const EDIT_KEYS = new Set(['Backspace', 'Delete', 'Tab']);
const SOFT_KEYBOARD_KEYS = new Set(['Unidentified', 'Process']);

export type TypedKey = 'enter' | 'space' | 'edit' | 'character' | 'none';

export function typedKey(event: KeyboardEvent): TypedKey {
  if (event.metaKey || event.ctrlKey || event.altKey) return 'none';
  if (event.key === 'Enter') return 'enter';
  if (event.key === ' ') return 'space';
  if (EDIT_KEYS.has(event.key)) return 'edit';
  if (event.key.length === 1 || SOFT_KEYBOARD_KEYS.has(event.key)) return 'character';
  return 'none';
}

export function playTyping(sound: ControlSound, event: KeyboardEvent): TypedKey {
  const kind = typedKey(event);
  if (kind === 'none') return kind;
  const gain = TYPING_GAIN + (event.repeat ? REPEAT_GAIN : 0);
  if (kind === 'enter') sound.play('tap-down');
  else sound.play('grain', { gain, pitch: kind === 'space' ? WIDE_KEY_PITCH : kind === 'edit' ? EDIT_KEY_PITCH : 0 });
  return kind;
}
