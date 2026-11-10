import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span, svgFromMarkup } from '../../core/dom.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';

export type PadMode = 'momentary' | 'latching';

export interface PadOptions extends ControlOptions<boolean> {
  readonly mode?: PadMode;
  readonly text?: string;
  readonly icon?: string;
  readonly lamp?: boolean;
  readonly onPress?: (presses: number) => void;
}

export type PadControl = TactoControl<boolean> & {
  readonly button: HTMLButtonElement;
  presses(): number;
};

const ICON_VIEWBOX = '0 0 26 26';

export function createPad(options: PadOptions = {}): PadControl {
  const mode = options.mode ?? 'momentary';
  const el = h('span');
  applyBase(el, 'tacto-pad', { className: options.className });
  el.dataset.mode = mode;
  const face: Array<Node> = [];
  if (options.lamp !== false) face.push(span('tacto-pad__lamp'));
  if (options.icon) face.push(svgFromMarkup(ICON_VIEWBOX, options.icon, 'tacto-pad__icon'));
  else if (options.text) face.push(span('tacto-pad__text', [options.text]));
  const button = h('button', 'tacto-pad__button', { type: 'button', 'aria-label': options.label ?? options.text ?? 'Pad' }, [span('tacto-pad__well'), span('tacto-pad__cap', face)]);
  if (mode === 'latching') button.setAttribute('aria-pressed', 'false');
  el.append(button);

  const core = createCore<boolean>(el, !!options.value, options.onChange);
  const sound = controlSound(options.sound, el);
  let presses = 0;
  const render = (): void => {
    el.dataset.state = core.value ? 'on' : 'off';
    if (mode === 'latching') button.setAttribute('aria-pressed', String(core.value));
  };
  const change = (value: boolean, source: ChangeSource, committed: boolean): void => {
    core.value = value;
    render();
    core.emit(source, committed);
  };
  const press = (source: ChangeSource): void => {
    if (core.disabled || el.hasAttribute('data-down')) return;
    el.setAttribute('data-down', '');
    sound.play('key-down');
    if (mode === 'momentary') change(true, source, false);
  };
  const release = (source: ChangeSource, completed: boolean): void => {
    if (!el.hasAttribute('data-down')) return;
    el.removeAttribute('data-down');
    if (mode === 'latching' && completed) sound.play(core.value ? 'latch-off' : 'latch-on');
    else sound.play('key-up');
    if (mode === 'momentary') change(false, source, true);
    else if (completed) change(!core.value, source, true);
    if (completed) {
      presses += 1;
      options.onPress?.(presses);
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

  const control = exposeControl({
    el, core, render, normalise: (value: boolean) => !!value,
    applyDisabled: (disabled) => { el.removeAttribute('tabindex'); button.disabled = disabled; if (disabled) release('api', false); },
  }, { button, presses: () => presses });
  if (options.disabled) control.setDisabled(true);
  return control;
}
