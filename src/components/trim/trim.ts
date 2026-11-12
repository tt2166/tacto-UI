import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span, svgFromMarkup } from '../../core/dom.js';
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

const MARK_PATH = '<path d="M45 6.5h10v28.8A17 17 0 1 1 45 35.3z"/>';

export function createTrim(options: TrimOptions = {}): TrimControl {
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
  const mark = svgFromMarkup('0 0 100 100', MARK_PATH, 'tacto-trim__mark');
  const top = span('tacto-trim__top', [span('tacto-trim__dish'), mark, span('tacto-trim__shade')]);
  el.append(span('tacto-trim__shadow'), span('tacto-trim__side'), top, rotary.rotor);
  const control = exposeControl({ el, core, render: rotary.render, normalise: rotary.normalise });
  if (options.disabled) control.setDisabled(true);
  return control;
}
