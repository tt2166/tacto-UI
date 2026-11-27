import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span } from '../../core/dom.js';
import { clamp } from '../../core/math.js';
import { controlSound } from '../../core/sound/control-sound.js';
import { typingSound } from '../../core/sound/typing-sound.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';

export type NumberFieldVariant = 'well' | 'display';

export interface NumberFieldOptions extends ControlOptions<number> {
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
  readonly decimals?: number;
  readonly unit?: string;
  readonly variant?: NumberFieldVariant;
  readonly format?: (value: number) => string;
}

export type NumberFieldControl = TactoControl<number> & {
  focus(): void;
  readonly field: HTMLInputElement;
  setRange(min: number, max: number): void;
};
const LARGE_STEP = 10;

export function createNumberField(options: NumberFieldOptions = {}): NumberFieldControl {
  let min = options.min ?? 0;
  let max = options.max ?? 100;
  const step = options.step ?? 1;
  const decimals = options.decimals ?? 0;
  const variant = options.variant ?? 'well';
  const text = options.format ?? ((value: number) => value.toFixed(decimals));
  const normalise = (value: number): number => {
    const finite = Number.isFinite(value) ? value : min;
    return Number(clamp(Math.round(finite / step) * step, min, max).toFixed(decimals));
  };
  const widest = (): number => Math.max(text(min).length, text(max).length, 1);

  const field = h('input', 'tacto-number-field__input', { type: 'text', inputmode: decimals > 0 ? 'decimal' : 'numeric', role: 'spinbutton', autocomplete: 'off', spellcheck: 'false', 'aria-label': options.label ?? 'Number' });
  const el = h('div', undefined, undefined, [span('tacto-number-field__well', [field, ...(options.unit ? [span('tacto-number-field__unit', [options.unit])] : [])])]);
  applyBase(el, 'tacto-number-field', { className: options.className });
  el.dataset.variant = variant;

  const core = createCore<number>(el, normalise(options.value ?? min), options.onChange);
  const sound = controlSound(options.sound, el);
  const fraction = (value: number): number => (max === min ? 0 : (value - min) / (max - min));
  const render = (): void => {
    if (document.activeElement !== field) field.value = text(core.value);
    field.style.setProperty('--tacto-number-field-chars', String(variant === 'display' ? Math.max(1, field.value.length) : widest()));
    field.setAttribute('aria-valuenow', String(core.value));
    field.setAttribute('aria-valuemin', String(min));
    field.setAttribute('aria-valuemax', String(max));
    field.setAttribute('aria-valuetext', `${text(core.value)}${options.unit ? ` ${options.unit}` : ''}`);
  };
  const commit = (next: number, source: ChangeSource): void => {
    const value = normalise(next);
    const changed = value !== core.value;
    core.value = value;
    field.value = text(value);
    render();
    if (changed) core.emit(source, true);
  };
  const typed = (): number => Number(field.value.replace(',', '.').replace(/[^\d.+-]/g, ''));
  const nudge = (direction: number, large: boolean): void => {
    const base = field.value.trim() === '' ? core.value : normalise(typed());
    commit(base + direction * step * (large ? LARGE_STEP : 1), 'keyboard');
    field.select();
    sound.playAt('grain', fraction(core.value));
  };
  const typing = typingSound(sound);
  const onKey = (event: KeyboardEvent): void => {
    if (core.disabled) return;
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      nudge(event.key === 'ArrowUp' ? 1 : -1, event.shiftKey);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      commit(field.value.trim() === '' ? core.value : typed(), 'keyboard');
      field.select();
      typing.press(event);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      field.value = text(core.value);
      field.blur();
    } else typing.press(event);
  };
  const onKeyUp = (event: KeyboardEvent): void => typing.release(event);
  const onFocus = (): void => { el.toggleAttribute('data-editing', true); field.select(); };
  const onPointerDown = (event: PointerEvent): void => {
    if (core.disabled || document.activeElement === field) return;
    event.preventDefault();
    field.focus();
  };
  const onInput = (): void => { if (variant === 'display') field.style.setProperty('--tacto-number-field-chars', String(Math.max(1, field.value.length))); };
  const onBlur = (): void => {
    typing.reset();
    el.removeAttribute('data-editing');
    if (field.value.trim() !== '' && field.value !== text(core.value)) commit(typed(), 'keyboard');
    else field.value = text(core.value);
  };
  const onWheel = (event: WheelEvent): void => {
    if (core.disabled || document.activeElement !== field || event.deltaY === 0) return;
    event.preventDefault();
    nudge(event.deltaY < 0 ? 1 : -1, event.shiftKey);
  };
  field.addEventListener('keydown', onKey);
  field.addEventListener('keyup', onKeyUp);
  field.addEventListener('input', onInput);
  field.addEventListener('focus', onFocus);
  field.addEventListener('pointerdown', onPointerDown);
  field.addEventListener('blur', onBlur);
  field.addEventListener('wheel', onWheel, { passive: false });
  core.addCleanup(() => {
    field.removeEventListener('keydown', onKey);
    field.removeEventListener('keyup', onKeyUp);
    field.removeEventListener('input', onInput);
    field.removeEventListener('focus', onFocus);
    field.removeEventListener('pointerdown', onPointerDown);
    field.removeEventListener('blur', onBlur);
    field.removeEventListener('wheel', onWheel);
  });
  render();

  const control = exposeControl({
    el, core, normalise,
    render: () => { field.value = text(core.value); render(); },
    applyDisabled: (disabled) => { el.removeAttribute('tabindex'); field.disabled = disabled; },
  }, {
    focus: () => field.focus(),
    field,
    setRange: (nextMin: number, nextMax: number) => {
      min = Math.min(nextMin, nextMax);
      max = Math.max(nextMin, nextMax);
      core.value = normalise(core.value);
      field.value = text(core.value);
      render();
    },
  });
  if (options.disabled) control.setDisabled(true);
  return control;
}
