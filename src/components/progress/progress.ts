import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span } from '../../core/dom.js';
import { clamp } from '../../core/math.js';
import type { ControlOptions, TactoControl } from '../../core/types.js';

export interface ProgressOptions extends Omit<ControlOptions<number>, 'sound'> {
  readonly min?: number;
  readonly max?: number;
  readonly indeterminate?: boolean;
}

export type ProgressControl = TactoControl<number> & {
  setIndeterminate(indeterminate: boolean): void;
};

export function createProgress(options: ProgressOptions = {}): ProgressControl {
  const min = options.min ?? 0;
  const max = options.max ?? 100;
  const range = max - min || 1;
  const normalise = (value: number): number => clamp(value, min, max);
  const el = h('div', undefined, { role: 'progressbar', 'aria-valuemin': min, 'aria-valuemax': max });
  applyBase(el, 'tacto-progress', { label: options.label ?? 'Progress', className: options.className });
  el.append(span('tacto-progress__track', [span('tacto-progress__fill')]));

  const core = createCore<number>(el, normalise(options.value ?? min), options.onChange);
  let indeterminate = !!options.indeterminate;
  const render = (): void => {
    el.style.setProperty('--tacto-progress-p', String((core.value - min) / range));
    el.dataset.state = indeterminate ? 'indeterminate' : core.value >= max ? 'complete' : 'running';
    if (indeterminate) el.removeAttribute('aria-valuenow');
    else el.setAttribute('aria-valuenow', String(core.value));
  };
  render();

  const control = exposeControl({
    el, core, render, normalise,
    applyDisabled: () => { el.removeAttribute('tabindex'); },
  }, { setIndeterminate: (next: boolean) => { indeterminate = next; render(); } });
  if (options.disabled) control.setDisabled(true);
  return control;
}
