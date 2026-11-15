import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span } from '../../core/dom.js';
import type { ControlOptions, TactoControl } from '../../core/types.js';

export interface MeterOptions extends Omit<ControlOptions<number>, 'sound'> {
  readonly min?: number;
  readonly max?: number;
  readonly segments?: number;
  readonly unit?: string;
  readonly warnAt?: number;
  readonly format?: (value: number) => string;
}

export type MeterControl = TactoControl<number>;

export function createMeter(options: MeterOptions = {}): MeterControl {
  const min = options.min ?? 0;
  const max = options.max ?? 100;
  const count = Math.max(4, Math.round(options.segments ?? 20));
  const warnAt = options.warnAt ?? max;
  const name = options.label ?? 'Level';
  const cells = Array.from({ length: count }, () => span('tacto-meter__cell'));
  const figure = span('tacto-meter__figure');
  const el = h('div', undefined, { role: 'meter', 'aria-valuemin': min, 'aria-valuemax': max }, [
    span('tacto-meter__head', [span('tacto-meter__label', [name]), figure]),
    span('tacto-meter__track', cells),
  ]);
  applyBase(el, 'tacto-meter', { label: name, className: options.className });
  const clamp = (value: number): number => Math.min(max, Math.max(min, value));
  const core = createCore<number>(el, clamp(options.value ?? min), options.onChange);
  const text = (value: number): string => options.format?.(value) ?? `${Math.round(value)}${options.unit ? ` ${options.unit}` : ''}`;
  const render = (): void => {
    const lit = Math.round(((core.value - min) / (max - min || 1)) * count);
    const warnFrom = Math.round(((warnAt - min) / (max - min || 1)) * count);
    cells.forEach((cell, index) => { cell.dataset.state = index >= lit ? 'off' : index >= warnFrom ? 'warn' : 'on'; });
    figure.textContent = text(core.value);
    el.setAttribute('aria-valuenow', String(core.value));
    el.setAttribute('aria-valuetext', text(core.value));
  };
  render();
  return exposeControl({ el, core, render, normalise: clamp, applyDisabled: () => { el.removeAttribute('tabindex'); } });
}
