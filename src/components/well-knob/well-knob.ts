import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span } from '../../core/dom.js';
import type { ControlOptions, TactoControl } from '../../core/types.js';
import { attachPullTurn, pullTurnQuantiser } from '../knob/pull-turn.js';

export interface WellKnobOptions extends ControlOptions<number> {
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
  readonly pullRange?: number;
  readonly size?: number;
  readonly format?: (value: number) => string;
}

export type WellKnobControl = TactoControl<number>;

export function createWellKnob(options: WellKnobOptions = {}): WellKnobControl {
  const min = options.min ?? 0;
  const max = options.max ?? 100;
  const step = options.step ?? 1;
  const format = options.format ?? ((value: number) => String(Math.round(value)));
  const el = h('div', undefined, { role: 'slider', tabindex: 0, 'aria-valuemin': min, 'aria-valuemax': max });
  applyBase(el, 'tacto-well-knob', { label: options.label ?? 'Knob', className: options.className });
  if (options.size) el.style.setProperty('--tacto-well-knob-size', `${options.size}px`);
  el.append(
    span('tacto-well-knob__well'),
    span('tacto-well-knob__line'),
    span('tacto-well-knob__shadow'),
    span('tacto-well-knob__knurl'),
    span('tacto-well-knob__top'),
  );
  const quantise = pullTurnQuantiser(min, max, step);
  const core = createCore<number>(el, quantise(options.value ?? min + (max - min) / 2), options.onChange);
  const gesture = attachPullTurn(el, core, { min, max, step, pullRange: options.pullRange ?? 200, sound: options.sound, format });
  const control = exposeControl({ el, core, render: gesture.render, normalise: quantise });
  if (options.disabled) control.setDisabled(true);
  return control;
}
