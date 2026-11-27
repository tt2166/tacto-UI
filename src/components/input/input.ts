import { createCore, exposeControl } from '../../core/control.js';
import { h, span } from '../../core/dom.js';
import { watchInputMode } from '../../core/focus.js';
import { controlSound } from '../../core/sound/control-sound.js';
import { typingSound } from '../../core/sound/typing-sound.js';
import type { ControlOptions, TactoControl } from '../../core/types.js';

export type InputType = 'text' | 'email' | 'search' | 'url' | 'tel' | 'number';

export interface InputOptions extends ControlOptions<string> {
  readonly placeholder?: string;
  readonly type?: InputType;
  readonly name?: string;
  readonly maxLength?: number;
  readonly glass?: InputGlass;
}

export type InputGlass = 'oled' | 'lcd';

export type InputControl = TactoControl<string> & { focus(): void; readonly field: HTMLInputElement };

export function createInput(options: InputOptions = {}): InputControl {
  const field = h('input', 'tacto-input__field', { type: options.type ?? 'text', 'aria-label': options.label ?? 'Text', autocomplete: 'off', spellcheck: 'false' });
  if (options.placeholder) field.placeholder = options.placeholder;
  if (options.name) field.name = options.name;
  if (options.maxLength) field.maxLength = options.maxLength;
  const el = h('div', undefined, undefined, [span('tacto-input__well', [field])]);
  el.classList.add('tacto', 'tacto-input');
  el.dataset.variant = options.glass ?? 'lcd';
  if (options.className) el.classList.add(...options.className.split(/\s+/).filter(Boolean));

  const core = createCore<string>(el, options.value ?? '', options.onChange);
  const sound = controlSound(options.sound, el);
  const render = (): void => {
    if (field.value !== core.value) field.value = core.value;
    el.toggleAttribute('data-filled', core.value.length > 0);
  };
  const onInput = (): void => {
    core.value = field.value;
    el.toggleAttribute('data-filled', core.value.length > 0);
    core.emit('keyboard', false);
  };
  const onCommit = (): void => core.emit('keyboard', true);
  const typing = typingSound(sound);
  const onKey = (event: KeyboardEvent): void => typing.press(event);
  const onKeyUp = (event: KeyboardEvent): void => typing.release(event);
  const onFocus = (): void => { if (document.documentElement.dataset.tactoInput === 'keyboard') el.dataset.focus = 'keyboard'; };
  const onBlur = (): void => { delete el.dataset.focus; typing.reset(); };
  const onPointerDown = (): void => { delete el.dataset.focus; };
  watchInputMode();
  field.addEventListener('focus', onFocus);
  field.addEventListener('blur', onBlur);
  field.addEventListener('pointerdown', onPointerDown);
  field.addEventListener('input', onInput);
  field.addEventListener('change', onCommit);
  field.addEventListener('keydown', onKey);
  field.addEventListener('keyup', onKeyUp);
  core.addCleanup(() => { field.removeEventListener('focus', onFocus); field.removeEventListener('blur', onBlur); field.removeEventListener('pointerdown', onPointerDown); field.removeEventListener('input', onInput); field.removeEventListener('change', onCommit); field.removeEventListener('keydown', onKey); field.removeEventListener('keyup', onKeyUp); });
  render();

  const control = exposeControl({
    el, core, render, normalise: (value: string) => String(value ?? ''),
    applyDisabled: (disabled) => { el.removeAttribute('tabindex'); field.disabled = disabled; },
  }, { focus: () => field.focus(), field });
  if (options.disabled) control.setDisabled(true);
  return control;
}
