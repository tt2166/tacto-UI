import type { ControlCore } from '../../core/control.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { ChangeSource } from '../../core/types.js';

export type KeyPressMode = 'momentary' | 'latching';

export interface KeyPressConfig {
  readonly mode: KeyPressMode;
  readonly sound?: boolean;
  readonly onPress?: (presses: number) => void;
}

export interface KeyPressHandle {
  render(): void;
  presses(): number;
}

export function attachKeyPress(el: HTMLElement, button: HTMLButtonElement, core: ControlCore<boolean>, config: KeyPressConfig): KeyPressHandle {
  const { mode } = config;
  const sound = controlSound(config.sound, el);
  let presses = 0;
  if (mode === 'latching') button.setAttribute('aria-pressed', 'false');
  const render = (): void => {
    el.dataset.state = core.value ? 'on' : 'off';
    if (mode === 'latching') button.setAttribute('aria-pressed', String(core.value));
  };
  const setDown = (down: boolean): void => { el.toggleAttribute('data-down', down); };
  const change = (value: boolean, source: ChangeSource, committed: boolean): void => {
    if (core.value === value && !committed) return;
    core.value = value;
    render();
    core.emit(source, committed);
  };
  const press = (source: ChangeSource): void => {
    if (core.disabled || el.hasAttribute('data-down')) return;
    setDown(true);
    sound.play('key-down');
    if (mode === 'momentary') change(true, source, false);
  };
  const release = (source: ChangeSource, completed: boolean): void => {
    if (!el.hasAttribute('data-down')) return;
    setDown(false);
    if (mode === 'latching' && completed) sound.play(core.value ? 'latch-off' : 'latch-on');
    else sound.play('key-up');
    if (mode === 'momentary') change(false, source, true);
    else if (completed) change(!core.value, source, true);
    if (completed) {
      presses += 1;
      config.onPress?.(presses);
    }
  };

  const onPointerDown = (event: PointerEvent): void => { if (event.button === 0) press('pointer'); };
  const onPointerUp = (): void => release('pointer', true);
  const onPointerCancel = (): void => release('pointer', false);
  const onKeyDown = (event: KeyboardEvent): void => {
    if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) {
      event.preventDefault();
      press('keyboard');
    }
  };
  const onKeyUp = (event: KeyboardEvent): void => { if (event.key === ' ' || event.key === 'Enter') release('keyboard', true); };
  const onBlur = (): void => release('keyboard', false);
  button.addEventListener('pointerdown', onPointerDown);
  button.addEventListener('pointerup', onPointerUp);
  button.addEventListener('pointerleave', onPointerCancel);
  button.addEventListener('pointercancel', onPointerCancel);
  button.addEventListener('keydown', onKeyDown);
  button.addEventListener('keyup', onKeyUp);
  button.addEventListener('blur', onBlur);
  core.addCleanup(() => {
    button.removeEventListener('pointerdown', onPointerDown);
    button.removeEventListener('pointerup', onPointerUp);
    button.removeEventListener('pointerleave', onPointerCancel);
    button.removeEventListener('pointercancel', onPointerCancel);
    button.removeEventListener('keydown', onKeyDown);
    button.removeEventListener('keyup', onKeyUp);
    button.removeEventListener('blur', onBlur);
  });
  render();
  return { render, presses: () => presses };
}
