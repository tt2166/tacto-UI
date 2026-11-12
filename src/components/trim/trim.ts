import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span, svgFromMarkup } from '../../core/dom.js';
import { ensureFilters } from '../../core/filters.js';
import type { ControlOptions, TactoControl } from '../../core/types.js';
import { attachRotary } from '../knob/rotary.js';

export type TrimFinish = 'plate' | 'ink' | 'accent';

export interface TrimOptions extends ControlOptions<number> {
  readonly min?: number;
  readonly max?: number;
  readonly decimals?: number;
  readonly steps?: number;
  readonly finish?: TrimFinish;
  readonly size?: number;
  readonly format?: (value: number) => string;
}

export type TrimControl = TactoControl<number>;

const KEYHOLE_PATH = '<path d="M14.75 10.37A7 7 0 1 0 19.25 10.37V-.5H14.75Z"/>';

export function createTrim(options: TrimOptions = {}): TrimControl {
  ensureFilters();
  const min = options.min ?? 0;
  const max = options.max ?? 100;
  const el = h('div');
  applyBase(el, 'tacto-trim', { label: options.label ?? 'Trim', className: options.className });
  el.dataset.variant = options.finish ?? 'ink';
  if (options.size) el.style.setProperty('--tacto-trim-size', `${options.size}px`);
  const core = createCore<number>(el, options.value ?? min + (max - min) / 2, options.onChange);
  const rotary = attachRotary(el, core, {
    sound: options.sound,
    min,
    max,
    steps: options.steps,
    decimals: options.decimals ?? 0,
    jumpRadius: 0,
    format: options.format ?? ((value: number) => String(Math.round(value))),
  });
  const keyhole = svgFromMarkup('0 0 34 34', KEYHOLE_PATH, 'tacto-trim__keyhole');
  const cap = span('tacto-trim__cap', [span('tacto-trim__rim'), span('tacto-trim__face'), span('tacto-trim__mark', [keyhole])]);
  el.append(span('tacto-trim__well'), cap, rotary.rotor);
  const control = exposeControl({ el, core, render: rotary.render, normalise: rotary.normalise });
  if (options.disabled) control.setDisabled(true);
  return control;
}
