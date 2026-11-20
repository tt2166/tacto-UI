export const QUIET_FOCUS: FocusOptions = Object.assign({ preventScroll: true }, { focusVisible: false });

const MODIFIER_KEYS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Fn']);
let watchingInput = false;

function markInput(mode: 'pointer' | 'keyboard'): void {
  const root = document.documentElement;
  if (root.dataset.tactoInput !== mode) root.dataset.tactoInput = mode;
}

export function watchInputMode(): void {
  if (watchingInput || typeof document === 'undefined') return;
  watchingInput = true;
  document.addEventListener('pointerdown', () => markInput('pointer'), { capture: true, passive: true });
  document.addEventListener('keydown', (event) => { if (!MODIFIER_KEYS.has(event.key)) markInput('keyboard'); }, { capture: true, passive: true });
}

export function focusQuietly(el: HTMLElement): void {
  watchInputMode();
  markInput('pointer');
  el.focus(QUIET_FOCUS);
}
