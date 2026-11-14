import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span } from '../../core/dom.js';
import { controlSound } from '../../core/sound/control-sound.js';
import { playTyping } from '../../core/sound/typing.js';
import type { ControlOptions, TactoControl } from '../../core/types.js';

export interface OtpInputOptions extends ControlOptions<string> {
  readonly length?: number;
  readonly numeric?: boolean;
  readonly onComplete?: (code: string) => void;
}

export type OtpInputControl = TactoControl<string> & {
  readonly field: HTMLInputElement;
  focus(): void;
};

export function createOtpInput(options: OtpInputOptions = {}): OtpInputControl {
  const length = Math.max(1, Math.round(options.length ?? 6));
  const numeric = options.numeric !== false;
  const clean = (text: string): string => (numeric ? text.replace(/\D/g, '') : text.replace(/\s/g, '').toUpperCase()).slice(0, length);
  const slots = Array.from({ length }, () => span('tacto-otp-input__slot'));
  const field = h('input', 'tacto-otp-input__field', {
    type: 'text', inputmode: numeric ? 'numeric' : 'text', autocomplete: 'one-time-code', autocapitalize: 'characters', spellcheck: 'false',
    maxlength: length, 'aria-label': options.label ?? 'Code',
  });
  const el = h('span', undefined, undefined, [span('tacto-otp-input__slots', slots), field]);
  applyBase(el, 'tacto-otp-input', { className: options.className });
  el.style.setProperty('--tacto-otp-input-length', String(length));
  const core = createCore<string>(el, clean(options.value ?? ''), options.onChange);
  const sound = controlSound(options.sound, el);
  const render = (): void => {
    if (field.value !== core.value) field.value = core.value;
    const active = Math.min(core.value.length, length - 1);
    slots.forEach((slot, index) => {
      slot.textContent = core.value.charAt(index);
      slot.dataset.state = index === active ? 'active' : index < core.value.length ? 'filled' : 'empty';
    });
    el.toggleAttribute('data-complete', core.value.length === length);
  };
  const onInput = (): void => {
    const next = clean(field.value);
    const completed = next.length === length && core.value.length < length;
    core.value = next;
    render();
    core.emit('keyboard', completed);
    if (completed) options.onComplete?.(next);
  };
  const onKey = (event: KeyboardEvent): void => { playTyping(sound, event); };
  const keepCaretAtEnd = (): void => { field.setSelectionRange(field.value.length, field.value.length); };
  field.addEventListener('input', onInput);
  field.addEventListener('keydown', onKey);
  field.addEventListener('focus', keepCaretAtEnd);
  field.addEventListener('click', keepCaretAtEnd);
  core.addCleanup(() => {
    field.removeEventListener('input', onInput);
    field.removeEventListener('keydown', onKey);
    field.removeEventListener('focus', keepCaretAtEnd);
    field.removeEventListener('click', keepCaretAtEnd);
  });
  render();
  const control = exposeControl({
    el, core, render, normalise: clean,
    applyDisabled: (disabled) => { field.disabled = disabled; el.removeAttribute('tabindex'); },
  }, { field, focus() { field.focus(); } });
  if (options.disabled) control.setDisabled(true);
  return control;
}
