import { createCore, exposeControl, type ControlCore } from '../../core/control.js';
import { applyBase, h, svg } from '../../core/dom.js';
import { clamp, wrapDegrees } from '../../core/math.js';
import { easeInOutCubic, tween, type Tween } from '../../core/motion.js';
import { angleFromCentre, distanceFromCentre, onDrag } from '../../core/pointer.js';
import { controlSound, GRAIN_NOTCHES, travelSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, SetOptions, TactoControl } from '../../core/types.js';

export const KNOB_BOX = 140;

export type RotaryMarkLighting = 'up-to-value' | 'selected-only';

export interface RotaryMark {
  readonly el: SVGElement;
  readonly value: number;
}

export interface RotaryScaleContext {
  readonly svg: SVGSVGElement;
  readonly min: number;
  readonly max: number;
  readonly startAngle: number;
  readonly endAngle: number;
  angleFor(value: number): number;
  point(angle: number, radius: number): { readonly x: number; readonly y: number };
  line(angle: number, innerRadius: number, outerRadius: number): SVGLineElement;
  figure(angle: number, radius: number, text: string): SVGTextElement;
}

export interface RotaryConfig {
  readonly min?: number;
  readonly max?: number;
  readonly startAngle?: number;
  readonly endAngle?: number;
  readonly steps?: number;
  readonly keyStep?: number;
  readonly jumpRadius?: number;
  readonly lighting?: RotaryMarkLighting;
  readonly decimals?: number;
  readonly scale?: (context: RotaryScaleContext) => ReadonlyArray<RotaryMark>;
  readonly format?: (value: number) => string;
  readonly sound?: boolean;
}

export interface RotaryHandle {
  readonly svg: SVGSVGElement;
  readonly marks: ReadonlyArray<RotaryMark>;
  readonly rotor: HTMLSpanElement;
  render(options: SetOptions): void;
  normalise(value: number): number;
}

const glideMs = (degrees: number): number => 220 + 520 * Math.min(1, Math.abs(degrees) / 180);

const radians = (degrees: number): number => (degrees * Math.PI) / 180;

export function attachRotary(el: HTMLElement, core: ControlCore<number>, config: RotaryConfig): RotaryHandle {
  const min = config.min ?? 0;
  const max = config.max ?? 1;
  const startAngle = config.startAngle ?? -135;
  const endAngle = config.endAngle ?? 135;
  const span = endAngle - startAngle;
  const fullCircle = span >= 360;
  const steps = config.steps ?? 0;
  const jumpRadius = config.jumpRadius ?? 55;
  const lighting = config.lighting ?? 'up-to-value';
  const format = config.format ?? ((value: number) => String(value));

  const snapFraction = (fraction: number): number => (steps > 1 ? Math.round(fraction * (steps - 1)) / (steps - 1) : fraction);
  const fractionOf = (value: number): number => clamp(max === min ? 0 : (value - min) / (max - min), 0, 1);
  const valueOf = (fraction: number): number => {
    const raw = min + snapFraction(fraction) * (max - min);
    return config.decimals === undefined ? raw : Math.round(raw * 10 ** config.decimals) / 10 ** config.decimals;
  };
  const angleOfFraction = (fraction: number): number => startAngle + span * fraction;

  const scaleSvg = svg('svg', { class: 'tacto-knob__scale', viewBox: `0 0 ${KNOB_BOX} ${KNOB_BOX}`, 'aria-hidden': 'true' });
  const centre = KNOB_BOX / 2;
  const context: RotaryScaleContext = {
    svg: scaleSvg,
    min,
    max,
    startAngle,
    endAngle,
    angleFor: (value) => angleOfFraction(fractionOf(value)),
    point: (angle, radius) => ({ x: centre + radius * Math.sin(radians(angle)), y: centre - radius * Math.cos(radians(angle)) }),
    line: (angle, innerRadius, outerRadius) => {
      const a = context.point(angle, innerRadius);
      const b = context.point(angle, outerRadius);
      return svg('line', { x1: a.x.toFixed(2), y1: a.y.toFixed(2), x2: b.x.toFixed(2), y2: b.y.toFixed(2) }, scaleSvg);
    },
    figure: (angle, radius, text) => {
      const at = context.point(angle, radius);
      const label = svg('text', { x: at.x.toFixed(2), y: at.y.toFixed(2), 'text-anchor': 'middle', 'dominant-baseline': 'central' }, scaleSvg);
      label.textContent = text;
      return label;
    },
  };
  const marks = config.scale ? config.scale(context) : [];
  const rotor = h('span', 'tacto-knob__rotor');
  el.prepend(scaleSvg);

  el.tabIndex = 0;
  el.setAttribute('role', 'slider');
  el.setAttribute('aria-valuemin', String(min));
  el.setAttribute('aria-valuemax', String(max));
  if (steps > 1) el.setAttribute('data-stepped', '');

  let fraction = fractionOf(core.value);
  const sound = controlSound(config.sound, el);
  const travel = travelSound(sound, fraction, { notches: steps > 1 ? steps : GRAIN_NOTCHES, voice: 'grain' });
  let shownAngle: number | null = null;
  let glide: Tween | null = null;
  let glideTarget: number | null = null;

  const paint = (angle: number): void => {
    shownAngle = angle;
    const r = radians(angle);
    el.style.setProperty('--a', `${angle}deg`);
    el.style.setProperty('--lx', (Math.cos(r) + Math.sin(r)).toFixed(3));
    el.style.setProperty('--ly', (Math.cos(r) - Math.sin(r)).toFixed(3));
    el.style.setProperty('--ca', Math.cos(r).toFixed(4));
    el.style.setProperty('--sa', Math.sin(r).toFixed(4));
  };

  const sameAngle = (a: number, b: number): boolean => {
    const apart = Math.abs(a - b);
    return apart < 0.01 || (fullCircle && Math.abs(apart - 360) < 0.01);
  };

  const lightMarks = (): void => {
    const snapped = snapFraction(fraction);
    const value = valueOf(fraction);
    const valueAngle = angleOfFraction(snapped);
    marks.forEach((mark) => {
      const markAngle = context.angleFor(mark.value);
      const selected = sameAngle(markAngle, valueAngle);
      let state = 'off';
      if (lighting === 'selected-only') state = selected ? 'selected' : 'off';
      else if (steps > 1 && selected) state = 'selected';
      else if (mark.value <= value + 1e-9 * Math.max(1, Math.abs(max - min))) state = 'on';
      mark.el.setAttribute('data-state', state);
    });
  };

  const glideTo = (angle: number): void => {
    if (glideTarget === angle && glide?.running) return;
    glide?.cancel();
    glideTarget = angle;
    const from = shownAngle ?? angle;
    const distance = angle - from;
    if (Math.abs(distance) < 0.01) { paint(angle); el.removeAttribute('data-gliding'); return; }
    el.setAttribute('data-gliding', '');
    glide = tween(from, angle, glideMs(distance), paint, easeInOutCubic, () => el.removeAttribute('data-gliding'));
  };

  const show = (live: boolean, animate: boolean): void => {
    const angle = angleOfFraction(live && steps <= 1 ? fraction : snapFraction(fraction));
    if (animate && shownAngle !== null) glideTo(angle);
    else { glide?.cancel(); el.removeAttribute('data-gliding'); paint(angle); }
    core.value = valueOf(fraction);
    el.setAttribute('aria-valuenow', String(core.value));
    el.setAttribute('aria-valuetext', format(core.value));
    lightMarks();
  };

  const change = (next: number, source: ChangeSource, committed: boolean, animate: boolean): void => {
    const before = core.value;
    const turned = Math.abs(clamp(next, 0, 1) - fraction) * span;
    fraction = clamp(next, 0, 1);
    show(true, animate);
    const heard = steps > 1 ? snapFraction(fraction) : fraction;
    if (source === 'keyboard') travel.step(heard);
    else travel.move(heard, source !== 'api', animate ? { ms: glideMs(turned), curve: 'in-out' } : undefined);
    if (core.value !== before || committed) core.emit(source, committed);
  };

  let turning = false;
  let lastPointerAngle = 0;
  let accumulated = 0;

  core.addCleanup(onDrag(el, {
    canStart: () => !core.disabled,
    start: (event) => {
      turning = true;
      el.setAttribute('data-turning', '');
      lastPointerAngle = angleFromCentre(el, event);
      accumulated = angleOfFraction(fraction);
      const boxScale = el.getBoundingClientRect().width / KNOB_BOX || 1;
      if (distanceFromCentre(el, event) / boxScale > jumpRadius) {
        let target = lastPointerAngle + 90;
        while (target < startAngle) target += 360;
        while (target >= startAngle + 360) target -= 360;
        if (target > endAngle) target = target - endAngle < startAngle + 360 - target ? endAngle : startAngle;
        accumulated = target;
        change(snapFraction((target - startAngle) / span), 'pointer', false, true);
      }
    },
    move: (event) => {
      if (!turning) return;
      const pointerAngle = angleFromCentre(el, event);
      const delta = wrapDegrees(pointerAngle - lastPointerAngle);
      if (Math.abs(delta) < 0.5) return;
      lastPointerAngle = pointerAngle;
      accumulated = clamp(accumulated + delta, startAngle, endAngle);
      change((accumulated - startAngle) / span, 'pointer', false, false);
    },
    end: () => {
      if (!turning) return;
      turning = false;
      el.removeAttribute('data-turning');
      const gliding = el.hasAttribute('data-gliding');
      fraction = snapFraction(fraction);
      show(false, gliding);
      core.emit('pointer', true);
    },
  }));

  const keydown = (event: KeyboardEvent): void => {
    if (core.disabled) return;
    const keyFraction = steps > 1 ? 1 / (steps - 1) : config.keyStep !== undefined ? (config.keyStep * (event.shiftKey ? 3 : 1)) / (max - min) : event.shiftKey ? 0.1 : 0.02;
    const base = snapFraction(fraction);
    let next: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = base + keyFraction;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = base - keyFraction;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = 1;
    if (next === null) return;
    event.preventDefault();
    change(snapFraction(clamp(next, 0, 1)), 'keyboard', true, true);
  };
  el.addEventListener('keydown', keydown);
  core.addCleanup(() => { el.removeEventListener('keydown', keydown); glide?.cancel(); });

  show(false, false);

  return {
    svg: scaleSvg,
    marks,
    rotor,
    render: (options) => {
      fraction = fractionOf(core.value);
      travel.move(fraction, false);
      show(false, !!options.animate);
    },
    normalise: (value) => valueOf(fractionOf(value)),
  };
}

export interface RotaryOptions extends ControlOptions<number>, RotaryConfig {
  readonly build?: (rotor: HTMLSpanElement, root: HTMLElement) => void;
}

export function createRotary(options: RotaryOptions = {}): TactoControl<number> {
  const el = h('div');
  applyBase(el, 'tacto-knob', { label: options.label ?? 'Knob', className: options.className });
  const core = createCore<number>(el, options.value ?? options.min ?? 0, options.onChange);
  const rotary = attachRotary(el, core, options);
  el.append(rotary.rotor);
  options.build?.(rotary.rotor, el);
  const control = exposeControl({ el, core, render: rotary.render, normalise: rotary.normalise });
  if (options.disabled) control.setDisabled(true);
  return control;
}
