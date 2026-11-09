import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, scaleOf, span, svg } from '../../core/dom.js';
import { ensureFilters } from '../../core/filters.js';
import { clamp, decimalsOf, fromFraction, roundTo, snapTo, toFraction } from '../../core/math.js';
import { onDrag } from '../../core/pointer.js';
import { controlSound, GRAIN_NOTCHES, travelSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';

export type FaderVariant = 'dish' | 'grip' | 'level';

export interface FaderOptions extends ControlOptions<number> {
  readonly variant?: FaderVariant;
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
  readonly keyStep?: number;
  readonly format?: (value: number) => string;
}

export type FaderControl = TactoControl<number> & { fraction(): number };

interface FaderGeometry {
  readonly travel: number;
  readonly centre: number;
  readonly grab: number;
}

export const FADER_GEOMETRY: Readonly<Record<FaderVariant, FaderGeometry>> = {
  dish: { travel: 245, centre: 17, grab: 41 },
  grip: { travel: 156, centre: 37, grab: 36 },
  level: { travel: 190, centre: 20, grab: 17 },
};

const LEVEL_TICKS = 11;

function buildDish(el: HTMLElement): HTMLElement {
  const knob = span('tacto-fader__knob', [span('tacto-fader__shadow'), span('tacto-fader__grip', [span('tacto-fader__base'), span('tacto-fader__dish')])]);
  el.append(span('tacto-fader__track'), span('tacto-fader__mask', [h('i')]), knob);
  return knob;
}

function buildGrip(el: HTMLElement): HTMLElement {
  const ribs = span('tacto-fader__ribs');
  for (let index = 0; index < 5; index += 1) ribs.append(h('i', 'tacto-fader__rib'));
  const knob = span('tacto-fader__knob', [span('tacto-fader__shadow'), span('tacto-fader__grip', [span('tacto-fader__base'), ribs])]);
  el.append(span('tacto-fader__track'), span('tacto-fader__fill'), knob);
  return knob;
}

function buildLevel(el: HTMLElement): HTMLElement {
  ensureFilters();
  const pointer = svg('svg', { class: 'tacto-fader__pointer', viewBox: '0 0 34 34', 'aria-hidden': 'true', focusable: 'false' });
  svg('circle', { cx: 17, cy: 17, r: 5 }, pointer);
  const knob = span('tacto-fader__knob', [span('tacto-fader__rim'), span('tacto-fader__face')]);
  knob.append(pointer);
  const ticks = span('tacto-fader__ticks');
  ticks.setAttribute('aria-hidden', 'true');
  for (let index = 0; index < LEVEL_TICKS; index += 1) {
    const tick = h('i', index % 5 === 0 ? 'tacto-fader__tick tacto-fader__tick--major' : 'tacto-fader__tick');
    tick.style.setProperty('--tacto-fader-tick', String(index));
    ticks.append(tick);
  }
  el.append(span('tacto-fader__cut'), span('tacto-fader__groove'), span('tacto-fader__level'), knob, ticks);
  return knob;
}

const JUMP_MS = 450;

export function createFader(options: FaderOptions = {}): FaderControl {
  const variant = options.variant ?? 'dish';
  const min = options.min ?? 0;
  const max = options.max ?? 100;
  const step = options.step ?? 1;
  const keyStep = options.keyStep ?? Math.max(step, (max - min) / 50);
  const decimals = decimalsOf(step);
  const geometry = FADER_GEOMETRY[variant];
  const format = options.format ?? ((value: number) => String(roundTo(value, decimals)));

  const el = h('div', undefined, { role: 'slider', tabindex: 0, 'aria-valuemin': min, 'aria-valuemax': max, 'aria-orientation': 'horizontal' });
  applyBase(el, 'tacto-fader', { label: options.label ?? 'Fader', className: options.className });
  el.dataset.variant = variant;
  const knob = variant === 'dish' ? buildDish(el) : variant === 'grip' ? buildGrip(el) : buildLevel(el);

  const normalise = (value: number): number => roundTo(clamp(snapTo(value, step, min), min, max), decimals);
  const core = createCore<number>(el, normalise(options.value ?? fromFraction(0.5, min, max)), options.onChange);
  let fraction = toFraction(core.value, min, max);
  const sound = controlSound(options.sound, el);
  const travel = travelSound(sound, fraction, { notches: GRAIN_NOTCHES, voice: 'grain' });

  const paint = (): void => {
    el.style.setProperty('--tacto-fader-p', fraction.toFixed(4));
    el.setAttribute('aria-valuenow', String(core.value));
    el.setAttribute('aria-valuetext', format(core.value));
  };
  const render = (): void => {
    fraction = toFraction(core.value, min, max);
    paint();
  };
  const renderQuietly = (): void => {
    render();
    travel.move(fraction, false);
  };
  const moveTo = (nextFraction: number, source: ChangeSource, committed: boolean): void => {
    fraction = clamp(nextFraction, 0, 1);
    const next = normalise(fromFraction(fraction, min, max));
    const changed = next !== core.value;
    core.value = next;
    paint();
    travel.move(fraction, source !== 'api', source === 'pointer' && el.dataset.dragging === undefined ? { ms: JUMP_MS, curve: 'in-out' } : undefined);
    if (changed || committed) core.emit(source, committed);
  };
  const stepBy = (delta: number): void => {
    core.value = normalise(core.value + delta);
    render();
    travel.step(fraction);
    core.emit('keyboard', true);
  };

  let grabOffset = 0;
  let pressX = 0;
  let moved = false;
  const fractionAt = (clientX: number): number => {
    const box = el.getBoundingClientRect();
    return ((clientX - box.left - grabOffset) / scaleOf(el) - geometry.centre) / geometry.travel;
  };
  core.addCleanup(onDrag(el, {
    canStart: () => !core.disabled,
    start: (event) => {
      moved = false;
      pressX = event.clientX;
      const knobBox = knob.getBoundingClientRect();
      const grabCentre = knobBox.left + geometry.grab * scaleOf(el);
      if (knob.contains(event.target as Node)) {
        grabOffset = event.clientX - grabCentre;
        el.dataset.dragging = '';
      } else {
        grabOffset = 0;
        moveTo(fractionAt(event.clientX), 'pointer', false);
      }
    },
    move: (event) => {
      if (!moved && Math.abs(event.clientX - pressX) > 2) {
        moved = true;
        el.dataset.dragging = '';
      }
      if (el.dataset.dragging !== undefined) moveTo(fractionAt(event.clientX), 'pointer', false);
    },
    end: () => {
      delete el.dataset.dragging;
      render();
      core.emit('pointer', true);
    },
  }));

  const onKey = (event: KeyboardEvent): void => {
    if (core.disabled) return;
    const big = (max - min) / 10;
    const handlers: Readonly<Record<string, () => void>> = {
      ArrowRight: () => stepBy(event.shiftKey ? big : keyStep),
      ArrowUp: () => stepBy(event.shiftKey ? big : keyStep),
      ArrowLeft: () => stepBy(-(event.shiftKey ? big : keyStep)),
      ArrowDown: () => stepBy(-(event.shiftKey ? big : keyStep)),
      PageUp: () => stepBy(big),
      PageDown: () => stepBy(-big),
      Home: () => stepBy(min - core.value),
      End: () => stepBy(max - core.value),
    };
    const handler = handlers[event.key];
    if (!handler) return;
    event.preventDefault();
    handler();
  };
  el.addEventListener('keydown', onKey);
  core.addCleanup(() => el.removeEventListener('keydown', onKey));
  render();

  const control = exposeControl({ el, core, render: renderQuietly, normalise }, { fraction: () => fraction });
  if (options.disabled) control.setDisabled(true);
  return control;
}
