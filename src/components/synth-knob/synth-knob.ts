import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h } from '../../core/dom.js';
import type { ControlOptions, TactoControl } from '../../core/types.js';
import { attachRotary, type RotaryMark } from '../knob/rotary.js';

export interface SynthKnobOptions extends ControlOptions<number> {
  readonly min?: number;
  readonly max?: number;
  readonly marks?: number;
  readonly decimals?: number;
  readonly sweep?: number;
  readonly format?: (value: number) => string;
  readonly figureText?: (value: number) => string;
}

export type SynthKnobControl = TactoControl<number>;

export function createSynthKnob(options: SynthKnobOptions = {}): SynthKnobControl {
  const min = options.min ?? 0;
  const max = options.max ?? 10;
  const markCount = Math.max(2, options.marks ?? 11);
  const decimals = options.decimals ?? 1;
  const half = (options.sweep ?? 300) / 2;
  const figureText = options.figureText ?? ((value: number) => String(Math.round(value * 100) / 100));

  const el = h('div');
  applyBase(el, 'tacto-knob', { label: options.label ?? 'Synth knob', className: options.className });
  el.classList.add('tacto-synth');
  const core = createCore<number>(el, options.value ?? min + (max - min) * 0.6, options.onChange);
  const rotary = attachRotary(el, core, {
    sound: options.sound,
    min,
    max,
    startAngle: -half,
    endAngle: half,
    decimals,
    lighting: 'up-to-value',
    format: options.format ?? ((value: number) => value.toFixed(decimals)),
    scale: (context) => {
      const marks: RotaryMark[] = [];
      for (let i = 0; i < markCount; i++) {
        const value = min + ((max - min) * i) / (markCount - 1);
        const angle = context.angleFor(value);
        const line = context.line(angle, 52.5, 56.5);
        context.figure(angle, 64.5, figureText(value));
        marks.push({ el: line, value });
      }
      return marks;
    },
  });

  rotary.rotor.append(h('i', 'tacto-synth__line'));
  el.append(
    h('span', 'tacto-synth__skirt-shadow'),
    h('span', 'tacto-synth__skirt'),
    rotary.rotor,
    h('span', 'tacto-synth__cap-cast', undefined, [h('span', 'tacto-synth__flutes')]),
    h('span', 'tacto-synth__cap-light'),
    h('span', 'tacto-synth__top'),
  );

  const control = exposeControl({ el, core, render: rotary.render, normalise: rotary.normalise });
  if (options.disabled) control.setDisabled(true);
  return control;
}
