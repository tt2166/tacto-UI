import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, svg } from '../../core/dom.js';
import type { ControlOptions, TactoControl } from '../../core/types.js';
import { buildDome } from '../knob/dome.js';
import { attachPullTurn, PULL_TURN_GLIDE_MS, pullTurnQuantiser } from '../knob/pull-turn.js';

export interface VolumeKnobOptions extends ControlOptions<number> {
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
  readonly pullRange?: number;
  readonly format?: (value: number) => string;
}

export type VolumeKnobControl = TactoControl<number>;

const ARC_PATH = 'M 21.679 118.172 C -4.928 91.534 -4.928 48.344 21.679 21.705 C 48.286 -4.933 91.424 -4.933 118.031 21.705 C 144.637 48.344 144.637 91.534 118.031 118.172';
const ARC_LENGTH = 321.3;

export function createVolumeKnob(options: VolumeKnobOptions = {}): VolumeKnobControl {
  const min = options.min ?? 0;
  const max = options.max ?? 100;
  const step = options.step ?? 1;
  const pullRange = options.pullRange ?? 200;
  const format = options.format ?? ((value: number) => `${value} %`);

  const el = h('div', undefined, { role: 'slider', tabindex: 0, 'aria-valuemin': min, 'aria-valuemax': max });
  applyBase(el, 'tacto-volume', { label: options.label ?? 'Volume', className: options.className });
  const scaleBox = h('span', 'tacto-volume__scale');
  const scaleSvg = svg('svg', { viewBox: '0 0 140 120', 'aria-hidden': 'true' });
  svg('path', { d: ARC_PATH, class: 'tacto-volume__arc' }, scaleSvg);
  const arcOn = svg('path', { d: ARC_PATH, class: 'tacto-volume__arc tacto-volume__arc-on' }, scaleSvg);
  scaleBox.append(scaleSvg);
  el.append(scaleBox);
  const rotor = buildDome(el);
  rotor.append(h('i', 'tacto-volume__dot'));

  const quantise = pullTurnQuantiser(min, max, step);
  const core = createCore<number>(el, quantise(options.value ?? min), options.onChange);
  let arcLength = 0;
  let hideTimer = 0;
  let shownFraction = 0;
  const measureArc = (): number => {
    if (arcLength > 0) return arcLength;
    try { arcLength = arcOn.getTotalLength(); } catch (error) { arcLength = 0; reportArc(error); }
    return arcLength || ARC_LENGTH;
  };
  const paintArc = (fraction: number): void => {
    shownFraction = fraction;
    const length = measureArc();
    arcOn.style.strokeDasharray = `${(fraction * length).toFixed(3)} ${(length * 10).toFixed(1)}`;
    window.clearTimeout(hideTimer);
    if (fraction > 0) arcOn.style.opacity = '1';
    else hideTimer = window.setTimeout(() => { if (shownFraction === 0) arcOn.style.opacity = '0'; }, el.hasAttribute('data-gliding') ? PULL_TURN_GLIDE_MS : 0);
  };
  const gesture = attachPullTurn(el, core, { min, max, step, pullRange, sound: options.sound, format, paint: paintArc });
  core.addCleanup(() => window.clearTimeout(hideTimer));
  requestAnimationFrame(() => { arcLength = 0; paintArc(gesture.fraction()); });

  const control = exposeControl({ el, core, render: gesture.render, normalise: quantise });
  if (options.disabled) control.setDisabled(true);
  return control;
}

function reportArc(error: unknown): void {
  if (typeof console !== 'undefined') console.warn('tacto-ui: volume knob', error);
}
