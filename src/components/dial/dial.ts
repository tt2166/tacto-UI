import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h } from '../../core/dom.js';
import type { ControlOptions, TactoControl } from '../../core/types.js';
import { attachRotary, type RotaryMark } from '../knob/rotary.js';

export interface DialOptions extends ControlOptions<number> {
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
  readonly figures?: ReadonlyArray<number>;
  readonly format?: (degrees: number) => string;
  readonly figureText?: (degrees: number) => string;
}

export type DialControl = TactoControl<number>;

export const formatDegrees = (degrees: number): string => {
  const rounded = Math.round(degrees);
  const sign = Math.abs(rounded) === 180 || rounded === 0 ? '' : rounded > 0 ? '+' : '−';
  return `${sign}${Math.abs(rounded)}°`;
};

const defaultFigureText = (degrees: number): string => (Math.abs(degrees) === 180 ? '180' : `${degrees < 0 ? '−' : ''}${Math.abs(degrees)}`);

export function createDial(options: DialOptions = {}): DialControl {
  const min = options.min ?? -180;
  const max = options.max ?? 180;
  const step = options.step ?? 15;
  const figures = options.figures ?? [0, 90, 180, -90];
  const figureText = options.figureText ?? defaultFigureText;
  const fullCircle = max - min >= 360;
  const isFigure = (degrees: number): boolean => figures.some((figure) => Math.abs(figure - degrees) < 1e-6 || (fullCircle && Math.abs(Math.abs(figure - degrees) - 360) < 1e-6));

  const el = h('div');
  applyBase(el, 'tacto-knob', { label: options.label ?? 'Dial', className: options.className });
  el.classList.add('tacto-dial');
  const core = createCore<number>(el, options.value ?? Math.max(min, Math.min(max, 0)), options.onChange);
  const rotary = attachRotary(el, core, {
    sound: options.sound,
    min,
    max,
    startAngle: min,
    endAngle: max,
    steps: Math.round((max - min) / step) + 1,
    lighting: 'selected-only',
    format: options.format ?? formatDegrees,
    scale: (context) => {
      const marks: RotaryMark[] = [];
      const last = fullCircle ? max - step / 2 : max + 1e-6;
      for (let degrees = min; degrees < last; degrees += step) {
        const mark = isFigure(degrees) ? context.figure(degrees, 66, figureText(degrees)) : context.line(degrees, 63.5, 67.5);
        marks.push({ el: mark, value: degrees });
      }
      return marks;
    },
  });

  const blade = h('i', 'tacto-dial__blade', undefined, [h('b', 'tacto-dial__marker')]);
  rotary.rotor.append(blade);
  el.append(h('span', 'tacto-dial__plate'), h('span', 'tacto-dial__disc'), h('span', 'tacto-dial__cast', undefined, [rotary.rotor]));

  const control = exposeControl({ el, core, render: rotary.render, normalise: rotary.normalise });
  if (options.disabled) control.setDisabled(true);
  return control;
}
