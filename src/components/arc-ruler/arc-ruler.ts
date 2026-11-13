import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, svg } from '../../core/dom.js';
import { clamp } from '../../core/math.js';
import { onDrag } from '../../core/pointer.js';
import { controlSound, travelSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';

export interface ArcRulerOptions extends ControlOptions<number> {
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
  readonly tickEvery?: number;
  readonly midEvery?: number;
  readonly majorEvery?: number;
  readonly sweep?: number;
  readonly unit?: string;
  readonly format?: (value: number) => string;
}

export type ArcRulerControl = TactoControl<number>;

const VIEW_WIDTH = 360;
const VIEW_HEIGHT = 140;
const CENTRE_X = VIEW_WIDTH / 2;
const CENTRE_Y = 300;
const GROOVE_RADIUS = 230;
const TICK_RADIUS = 242;
const MINOR_LENGTH = 8;
const MID_LENGTH = 13;
const MAJOR_LENGTH = 21;
const LABEL_RADIUS = 279;
const POINTER_BASE = GROOVE_RADIUS - 3;
const POINTER_TIP = GROOVE_RADIUS + 19;
const POINTER_BASE_HALF = 6.8;
const POINTER_TIP_HALF = 2;
const SHADOW_OFFSET_X = 1.4;
const SHADOW_OFFSET_Y = 1.8;
const GLIDE_RATE = 0.28;
const DEGREES = Math.PI / 180;

interface Polar {
  readonly x: number;
  readonly y: number;
}

const polar = (radius: number, angle: number, along = 0): Polar => ({
  x: CENTRE_X + radius * Math.sin(angle) + along * Math.cos(angle),
  y: CENTRE_Y - radius * Math.cos(angle) + along * Math.sin(angle),
});
const point = (spot: Polar, dx = 0, dy = 0): string => `${(spot.x + dx).toFixed(2)} ${(spot.y + dy).toFixed(2)}`;
const arcPath = (radius: number, from: number, to: number): string => `M ${point(polar(radius, from))} A ${radius} ${radius} 0 0 1 ${point(polar(radius, to))}`;

export function createArcRuler(options: ArcRulerOptions = {}): ArcRulerControl {
  const min = options.min ?? 0;
  const max = options.max ?? 400;
  const step = options.step ?? 1;
  const tickEvery = options.tickEvery ?? 10;
  const midEvery = options.midEvery ?? 50;
  const majorEvery = options.majorEvery ?? 100;
  const halfSweep = ((options.sweep ?? 68) / 2) * DEGREES;
  const unit = options.unit ?? '';
  const format = options.format ?? ((value: number) => `${value}${unit ? ` ${unit}` : ''}`);

  const el = h('div', undefined, { role: 'slider', tabindex: 0, 'aria-valuemin': min, 'aria-valuemax': max, 'aria-orientation': 'horizontal' });
  applyBase(el, 'tacto-arc-ruler', { label: options.label ?? 'Arc ruler', className: options.className });
  const face = svg('svg', { class: 'tacto-arc-ruler__face', viewBox: `0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`, 'aria-hidden': 'true' }, el);

  const fractionOf = (value: number): number => (max === min ? 0 : (value - min) / (max - min));
  const angleOf = (value: number): number => -halfSweep + fractionOf(value) * halfSweep * 2;

  svg('path', { class: 'tacto-arc-ruler__wall', d: arcPath(GROOVE_RADIUS + 5.4, -halfSweep, halfSweep) }, face);
  svg('path', { class: 'tacto-arc-ruler__groove', d: arcPath(GROOVE_RADIUS, -halfSweep, halfSweep) }, face);
  svg('path', { class: 'tacto-arc-ruler__lip', d: arcPath(GROOVE_RADIUS - 5.8, -halfSweep, halfSweep) }, face);

  const ticks = svg('g', { class: 'tacto-arc-ruler__ticks' }, face);
  const count = Math.round((max - min) / tickEvery);
  for (let index = 0; index <= count; index += 1) {
    const value = min + index * tickEvery;
    const offset = Math.round((value - min) * 1e6) / 1e6;
    const major = offset % majorEvery === 0;
    const mid = !major && offset % midEvery === 0;
    const angle = angleOf(value);
    const length = major ? MAJOR_LENGTH : mid ? MID_LENGTH : MINOR_LENGTH;
    svg('path', { class: `tacto-arc-ruler__tick${major ? ' tacto-arc-ruler__tick--major' : ''}`, d: `M ${point(polar(TICK_RADIUS, angle))} L ${point(polar(TICK_RADIUS + length, angle))}` }, ticks);
    if (major) {
      const spot = polar(LABEL_RADIUS, angle);
      const label = svg('text', { class: 'tacto-arc-ruler__figure', x: spot.x.toFixed(2), y: spot.y.toFixed(2), transform: `rotate(${(angle / DEGREES).toFixed(2)} ${spot.x.toFixed(2)} ${spot.y.toFixed(2)})` }, ticks);
      label.textContent = String(value);
    }
  }

  const pointerShadow = svg('path', { class: 'tacto-arc-ruler__pointer-shadow' }, face);
  const pointerBody = svg('path', { class: 'tacto-arc-ruler__pointer' }, face);
  const pointerLit = svg('path', { class: 'tacto-arc-ruler__pointer-lit' }, face);

  const pointerPath = (angle: number, dx = 0, dy = 0): string => {
    const baseLeft = polar(POINTER_BASE, angle, -POINTER_BASE_HALF);
    const baseRight = polar(POINTER_BASE, angle, POINTER_BASE_HALF);
    const tipLeft = polar(POINTER_TIP, angle, -POINTER_TIP_HALF);
    const tipRight = polar(POINTER_TIP, angle, POINTER_TIP_HALF);
    const crown = polar(POINTER_TIP + 1.6, angle);
    return `M ${point(baseLeft, dx, dy)} L ${point(tipLeft, dx, dy)} Q ${point(crown, dx, dy)} ${point(tipRight, dx, dy)} L ${point(baseRight, dx, dy)} Q ${point(polar(POINTER_BASE - 1.2, angle), dx, dy)} ${point(baseLeft, dx, dy)} Z`;
  };
  const litPath = (angle: number): string => {
    const baseLeft = polar(POINTER_BASE, angle, -POINTER_BASE_HALF);
    const tipLeft = polar(POINTER_TIP, angle, -POINTER_TIP_HALF);
    const crown = polar(POINTER_TIP + 1.6, angle);
    const baseMiddle = polar(POINTER_BASE - 0.6, angle);
    return `M ${point(baseLeft)} L ${point(tipLeft)} Q ${point(crown)} ${point(crown)} L ${point(baseMiddle)} Z`;
  };

  const snap = (value: number): number => clamp(min + Math.round((value - min) / step) * step, min, max);
  const core = createCore<number>(el, snap(options.value ?? min + (max - min) / 2), options.onChange);
  const sound = controlSound(options.sound, el);
  const notches = Math.round((max - min) / tickEvery) + 1;
  const travel = travelSound(sound, fractionOf(core.value), { notches, voice: (index) => ((index * tickEvery) % majorEvery === 0 ? 'ruler-major' : 'ruler-tick') });

  let shown = core.value;
  let frame = 0;
  const paint = (): void => {
    const angle = angleOf(shown);
    pointerShadow.setAttribute('d', pointerPath(angle, SHADOW_OFFSET_X, SHADOW_OFFSET_Y));
    pointerBody.setAttribute('d', pointerPath(angle));
    pointerLit.setAttribute('d', litPath(angle));
  };
  const settle = (): void => {
    cancelAnimationFrame(frame);
    const tick = (): void => {
      shown += (core.value - shown) * GLIDE_RATE;
      if (Math.abs(core.value - shown) < (max - min) * 0.0005) shown = core.value;
      paint();
      if (shown !== core.value) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  };
  const describe = (): void => {
    el.setAttribute('aria-valuenow', String(core.value));
    el.setAttribute('aria-valuetext', format(core.value));
  };

  const moveTo = (value: number, source: ChangeSource, committed: boolean, immediate: boolean): void => {
    const next = snap(value);
    const changed = next !== core.value;
    core.value = next;
    describe();
    if (source === 'keyboard') travel.step(fractionOf(next));
    else travel.move(fractionOf(next), source !== 'api');
    if (immediate) { cancelAnimationFrame(frame); shown = next; paint(); } else settle();
    if (changed || committed) core.emit(source, committed);
  };

  const valueAtPointer = (event: PointerEvent): number => {
    const matrix = face.getScreenCTM();
    if (!matrix) return core.value;
    const local = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const angle = Math.atan2(local.x - CENTRE_X, CENTRE_Y - local.y);
    return min + clamp((angle + halfSweep) / (halfSweep * 2), 0, 1) * (max - min);
  };
  const stopDrag = onDrag(el, {
    canStart: () => !core.disabled,
    start: (event) => { el.focus({ preventScroll: true }); el.dataset.dragging = ''; moveTo(valueAtPointer(event), 'pointer', false, false); },
    move: (event) => moveTo(valueAtPointer(event), 'pointer', false, true),
    end: () => { delete el.dataset.dragging; core.emit('pointer', true); },
  });
  const onKey = (event: KeyboardEvent): void => {
    if (core.disabled) return;
    const amount = event.shiftKey ? tickEvery : step;
    const moves: Readonly<Record<string, number>> = {
      ArrowRight: core.value + amount, ArrowUp: core.value + amount, ArrowLeft: core.value - amount, ArrowDown: core.value - amount,
      PageUp: core.value + majorEvery, PageDown: core.value - majorEvery, Home: min, End: max,
    };
    const target = moves[event.key];
    if (target === undefined) return;
    event.preventDefault();
    moveTo(target, 'keyboard', true, false);
  };
  const onWheel = (event: WheelEvent): void => {
    if (core.disabled) return;
    event.preventDefault();
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : -event.deltaY;
    moveTo(core.value + Math.sign(delta) * step, 'wheel', true, false);
  };
  el.addEventListener('keydown', onKey);
  el.addEventListener('wheel', onWheel, { passive: false });
  core.addCleanup(() => {
    cancelAnimationFrame(frame);
    stopDrag();
    el.removeEventListener('keydown', onKey);
    el.removeEventListener('wheel', onWheel);
  });
  describe();
  paint();

  const control = exposeControl({
    el, core, normalise: snap,
    render: () => { describe(); travel.move(fractionOf(core.value), false); settle(); },
    applyDisabled: (disabled) => { el.tabIndex = disabled ? -1 : 0; },
  }, {});
  if (options.disabled) control.setDisabled(true);
  return control;
}
