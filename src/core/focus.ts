export const QUIET_FOCUS: FocusOptions = Object.assign({ preventScroll: true }, { focusVisible: false });

const MODIFIER_KEYS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Fn']);
const TEXT_ENTRY = 'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="button"]),textarea,[contenteditable]:not([contenteditable="false"])';
let watchingInput = false;

function markInput(mode: 'pointer' | 'keyboard'): void {
  const root = document.documentElement;
  if (root.dataset.tactoInput !== mode) root.dataset.tactoInput = mode;
}

function isTyping(event: KeyboardEvent): boolean {
  return event.key !== 'Tab' && event.target instanceof Element && event.target.matches(TEXT_ENTRY);
}

export function watchInputMode(): void {
  if (watchingInput || typeof document === 'undefined') return;
  watchingInput = true;
  document.addEventListener('pointerdown', () => markInput('pointer'), { capture: true, passive: true });
  document.addEventListener('keydown', (event) => { if (!MODIFIER_KEYS.has(event.key) && !isTyping(event)) markInput('keyboard'); }, { capture: true, passive: true });
}

export function focusQuietly(el: HTMLElement): void {
  watchInputMode();
  markInput('pointer');
  el.focus(QUIET_FOCUS);
}
