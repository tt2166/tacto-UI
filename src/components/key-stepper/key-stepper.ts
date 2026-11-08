import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, svg, svgFromMarkup } from '../../core/dom.js';
import { ensureFilters } from '../../core/filters.js';
import type { ChangeSource, TactoControl } from '../../core/types.js';
import { pressRepeat } from '../rocker-stepper/press-repeat.js';
import { stepperRange, type StepperOptions } from '../rocker-stepper/rocker-stepper.js';

export type KeyStepperOptions = StepperOptions;

export type KeyStepperControl = TactoControl<number> & {
  increment(): void;
  decrement(): void;
  readonly minus: HTMLButtonElement;
  readonly plus: HTMLButtonElement;
};

const MINUS_GLYPH = '<path d="M3.5 7h7"/>';
const PLUS_GLYPH = '<path d="M3.5 7h7M7 3.5v7"/>';

export function createKeyStepper(options: KeyStepperOptions = {}): KeyStepperControl {
  ensureFilters();
  const range = stepperRange(options);
  const format = options.format ?? ((value: number) => String(value));
  const el = h('div', undefined, { role: 'group' });
  applyBase(el, 'tacto-key-stepper', { label: options.label ?? 'Minus and plus keys', className: options.className });
  const well = svg('svg', { class: 'tacto-key-stepper__well', viewBox: '0 0 100 100', 'aria-hidden': 'true', focusable: 'false' });
  svg('line', { class: 'tacto-key-stepper__floor', x1: 28, y1: 72, x2: 72, y2: 28 }, well);
  const minus = h('button', 'tacto-key-stepper__key', { type: 'button', 'data-key': 'minus' }, [svgFromMarkup('0 0 14 14', MINUS_GLYPH)]);
  const plus = h('button', 'tacto-key-stepper__key', { type: 'button', 'data-key': 'plus' }, [svgFromMarkup('0 0 14 14', PLUS_GLYPH)]);
  el.append(well, minus, plus);

  const core = createCore<number>(el, range.normalise(options.value ?? range.min + Math.round((range.max - range.min) / 2 / range.step) * range.step), options.onChange);
  const render = (): void => {
    const text = format(core.value);
    minus.setAttribute('aria-label', `Minus, ${text}`);
    plus.setAttribute('aria-label', `Plus, ${text}`);
    el.dataset.value = String(core.value);
    el.dataset.state = core.value <= range.min ? 'min' : core.value >= range.max ? 'max' : 'mid';
  };
  const nudge = (direction: 1 | -1, source: ChangeSource): void => {
    if (core.disabled) return;
    const next = range.normalise(core.value + direction * range.step);
    if (next === core.value) return;
    core.value = next;
    render();
    core.emit(source, true);
  };

  const minusRepeat = pressRepeat(minus, { isDisabled: () => core.disabled, step: () => nudge(-1, 'pointer') });
  const plusRepeat = pressRepeat(plus, { isDisabled: () => core.disabled, step: () => nudge(1, 'pointer') });
  const onKey = (event: KeyboardEvent): void => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowRight') { event.preventDefault(); nudge(1, 'keyboard'); plus.focus(); }
    else if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') { event.preventDefault(); nudge(-1, 'keyboard'); minus.focus(); }
  };
  el.addEventListener('keydown', onKey);
  core.addCleanup(() => { minusRepeat.destroy(); plusRepeat.destroy(); el.removeEventListener('keydown', onKey); });
  render();

  const control = exposeControl(
    {
      el,
      core,
      render,
      normalise: range.normalise,
      applyDisabled: (disabled) => { minus.disabled = disabled; plus.disabled = disabled; el.removeAttribute('tabindex'); minusRepeat.stop(); plusRepeat.stop(); },
    },
    { increment: () => nudge(1, 'api'), decrement: () => nudge(-1, 'api'), minus, plus },
  );
  if (options.disabled) control.setDisabled(true);
  return control;
}
