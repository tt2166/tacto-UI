import { createCore, exposeControl } from '../../core/control.js';
import { h, span } from '../../core/dom.js';
import { watchInputMode } from '../../core/focus.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { ControlOptions, TactoControl } from '../../core/types.js';

export interface TextareaOptions extends ControlOptions<string> {
  readonly placeholder?: string;
  readonly rows?: number;
  readonly name?: string;
  readonly maxLength?: number;
  readonly glass?: TextareaGlass;
}

export type TextareaGlass = 'oled' | 'lcd';

export type TextareaControl = TactoControl<string> & { focus(): void; readonly field: HTMLTextAreaElement };

const TYPING_GAIN = 3;

export function createTextarea(options: TextareaOptions = {}): TextareaControl {
  const field = h('textarea', 'tacto-textarea__field', { rows: options.rows ?? 3, 'aria-label': options.label ?? 'Text', autocomplete: 'off', spellcheck: 'false' });
  if (options.placeholder) field.placeholder = options.placeholder;
  if (options.name) field.name = options.name;
  if (options.maxLength) field.maxLength = options.maxLength;
  const el = h('div', undefined, undefined, [span('tacto-textarea__well', [field])]);
  el.classList.add('tacto', 'tacto-textarea');
  el.dataset.variant = options.glass ?? 'oled';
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
  const onKey = (event: KeyboardEvent): void => {
    if (event.key === 'Enter') sound.play('tap-down');
    else if (event.key.length === 1 || event.key === 'Backspace' || event.key === 'Delete') sound.play('grain', { gain: TYPING_GAIN, pitch: event.key === 'Backspace' || event.key === 'Delete' ? -2 : 0 });
  };
  const onFocus = (): void => { if (document.documentElement.dataset.tactoInput === 'keyboard') el.dataset.focus = 'keyboard'; };
  const onBlur = (): void => { delete el.dataset.focus; };
  const onPointerDown = (): void => { delete el.dataset.focus; };
  watchInputMode();
  field.addEventListener('focus', onFocus);
  field.addEventListener('blur', onBlur);
  field.addEventListener('pointerdown', onPointerDown);
  field.addEventListener('input', onInput);
  field.addEventListener('change', onCommit);
  field.addEventListener('keydown', onKey);
  core.addCleanup(() => { field.removeEventListener('focus', onFocus); field.removeEventListener('blur', onBlur); field.removeEventListener('pointerdown', onPointerDown); field.removeEventListener('input', onInput); field.removeEventListener('change', onCommit); field.removeEventListener('keydown', onKey); });
  render();

  const control = exposeControl({
    el, core, render, normalise: (value: string) => String(value ?? ''),
    applyDisabled: (disabled) => { el.removeAttribute('tabindex'); field.disabled = disabled; },
  }, { focus: () => field.focus(), field });
  if (options.disabled) control.setDisabled(true);
  return control;
}
