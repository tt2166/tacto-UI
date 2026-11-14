import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span, svgFromMarkup } from '../../core/dom.js';
import { ensureFilters } from '../../core/filters.js';
import type { ControlOptions, TactoControl } from '../../core/types.js';
import { attachPullTurn, pullTurnQuantiser } from '../knob/pull-turn.js';

export type TrimFinish = 'accent' | 'ink' | 'plate';
export type TrimBody = 'plate' | 'ink' | 'accent';

export interface TrimOptions extends ControlOptions<number> {
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
  readonly pullRange?: number;
  readonly finish?: TrimFinish;
  readonly body?: TrimBody;
  readonly mark?: boolean;
  readonly index?: 'keyhole' | 'line';
  readonly size?: number;
  readonly format?: (value: number) => string;
}

export type TrimControl = TactoControl<number>;

const KEYHOLE_PATH = '<path d="M14.75 10.37A7 7 0 1 0 19.25 10.37V-.5H14.75Z"/>';

export function createTrim(options: TrimOptions = {}): TrimControl {
  ensureFilters();
  const min = options.min ?? 0;
  const max = options.max ?? 100;
  const step = options.step ?? 1;
  const format = options.format ?? ((value: number) => String(Math.round(value)));
  const el = h('div', undefined, { role: 'slider', tabindex: 0, 'aria-valuemin': min, 'aria-valuemax': max });
  applyBase(el, 'tacto-trim', { label: options.label ?? 'Trim', className: options.className });
  el.dataset.variant = options.finish ?? 'accent';
  if (options.body && options.body !== 'plate') el.dataset.body = options.body;
  if (options.mark === false) el.dataset.mark = 'none';
  if (options.index === 'line') el.dataset.index = 'line';
  if (options.size) el.style.setProperty('--tacto-trim-size', `${options.size}px`);
  const keyhole = svgFromMarkup('0 0 34 34', KEYHOLE_PATH, 'tacto-trim__keyhole');
  el.append(span('tacto-trim__disc tacto-trim__rim'), span('tacto-trim__disc tacto-trim__ring'), span('tacto-trim__disc tacto-trim__face', [span('tacto-trim__mark', [keyhole])]));

  const quantise = pullTurnQuantiser(min, max, step);
  const core = createCore<number>(el, quantise(options.value ?? min + (max - min) / 2), options.onChange);
  const gesture = attachPullTurn(el, core, { min, max, step, pullRange: options.pullRange ?? 160, sound: options.sound, format });
  const control = exposeControl({ el, core, render: gesture.render, normalise: quantise });
  if (options.disabled) control.setDisabled(true);
  return control;
}
