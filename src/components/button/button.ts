import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span, svgFromMarkup } from '../../core/dom.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';

export type ButtonVariant = 'plain' | 'solid';
export type ButtonType = 'button' | 'submit' | 'reset';

export interface ButtonOptions extends ControlOptions<boolean> {
  readonly text: string;
  readonly variant?: ButtonVariant;
  readonly type?: ButtonType;
  readonly icon?: string;
  readonly onPress?: (presses: number) => void;
}

export type ButtonControl = TactoControl<boolean> & {
  readonly button: HTMLButtonElement;
  presses(): number;
  setText(text: string): void;
};

const ICON_VIEWBOX = '0 0 26 26';

export function createButton(options: ButtonOptions): ButtonControl {
  const el = h('span');
  applyBase(el, 'tacto-button', { className: options.className });
  el.dataset.variant = options.variant ?? 'plain';
  const text = span('tacto-button__text', [options.text]);
  const button = h('button', 'tacto-button__key', { type: options.type ?? 'button' }, options.icon ? [svgFromMarkup(ICON_VIEWBOX, options.icon, 'tacto-button__icon'), text] : [text]);
  if (options.label) button.setAttribute('aria-label', options.label);
  el.append(span('tacto-button__well', [button]));

  const core = createCore<boolean>(el, false, options.onChange);
  const sound = controlSound(options.sound, el);
  let presses = 0;
  const render = (): void => { el.dataset.state = core.value ? 'down' : 'up'; };
  const press = (source: ChangeSource): void => {
    if (core.disabled || core.value) return;
    core.value = true;
    render();
    sound.play('tap-down');
    core.emit(source, false);
  };
  const release = (source: ChangeSource, completed: boolean): void => {
    if (!core.value) return;
    core.value = false;
    render();
    sound.play('tap-up');
    core.emit(source, true);
    if (completed) {
      presses += 1;
      options.onPress?.(presses);
    }
  };
  const onPointerDown = (event: PointerEvent): void => { if (event.button === 0) press('pointer'); };
  const onPointerUp = (): void => release('pointer', true);
  const onPointerCancel = (): void => release('pointer', false);
  const onKeyDown = (event: KeyboardEvent): void => { if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) press('keyboard'); };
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

  const control = exposeControl({
    el, core, render, normalise: () => core.value,
    applyDisabled: (disabled) => { el.removeAttribute('tabindex'); button.disabled = disabled; if (disabled) release('api', false); },
  }, { button, presses: () => presses, setText: (next: string) => { text.textContent = next; } });
  if (options.disabled) control.setDisabled(true);
  return control;
}
