import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h } from '../../core/dom.js';
import { clamp, wrapDegrees } from '../../core/math.js';
import { easeOutCubic, tween, type Tween } from '../../core/motion.js';
import { angleFromCentre, onDrag } from '../../core/pointer.js';
import { controlSound, GRAIN_NOTCHES, travelSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, SetOptions, TactoControl } from '../../core/types.js';
import { buildDome } from '../knob/dome.js';

export interface EncoderOptions extends ControlOptions<number> {
  readonly min?: number;
  readonly max?: number;
  readonly degreesPerStep?: number;
  readonly keyDegrees?: number;
  readonly wheelDegrees?: number;
  readonly format?: (value: number) => string;
  readonly onTurn?: (steps: number, source: ChangeSource) => void;
  readonly onPress?: () => void;
}

export type EncoderControl = TactoControl<number> & { readonly angle: number };

export function createEncoder(options: EncoderOptions = {}): EncoderControl {
  const min = options.min ?? 0;
  const max = options.max ?? 100;
  const degreesPerStep = options.degreesPerStep ?? 3;
  const keyDegrees = options.keyDegrees ?? 6;
  const wheelDegrees = options.wheelDegrees ?? 6;
  const format = options.format ?? ((value: number) => String(value));

  const el = h('div', undefined, { role: 'slider', tabindex: 0, 'aria-valuemin': min, 'aria-valuemax': max });
  applyBase(el, 'tacto-encoder', { label: options.label ?? 'Encoder', className: options.className });
  const rotor = buildDome(el);
  rotor.append(h('i', 'tacto-encoder__dimple'));

  const normalise = (value: number): number => clamp(Math.round(value), min, max);
  const core = createCore<number>(el, normalise(options.value ?? min + (max - min) * 0.4), options.onChange);
  let angle = (core.value - min) * degreesPerStep - 150;
  const fractionOf = (value: number): number => (max === min ? 0 : (value - min) / (max - min));
  const sound = controlSound(options.sound, el);
  const travel = travelSound(sound, fractionOf(core.value), { notches: Math.min(GRAIN_NOTCHES, max - min + 1), voice: 'grain' });
  let remainder = 0;
  let nudge: Tween | null = null;

  const show = (): void => {
    el.style.setProperty('--a', `${angle}deg`);
    el.setAttribute('aria-valuenow', String(core.value));
    el.setAttribute('aria-valuetext', format(core.value));
  };

  const advance = (degrees: number, source: ChangeSource, committed: boolean): void => {
    remainder += degrees;
    const stepsTurned = Math.trunc(remainder / degreesPerStep);
    const before = core.value;
    if (stepsTurned) {
      remainder -= stepsTurned * degreesPerStep;
      core.value = clamp(core.value + stepsTurned, min, max);
      options.onTurn?.(stepsTurned, source);
    }
    if (source === 'keyboard') travel.step(fractionOf(core.value));
    else travel.move(fractionOf(core.value), source !== 'api');
    if (core.value !== before || committed) core.emit(source, committed);
  };

  const turn = (degrees: number, source: ChangeSource, committed: boolean): void => {
    angle += degrees;
    advance(degrees, source, committed);
    show();
  };

  const glideBy = (degrees: number, source: ChangeSource): void => {
    nudge?.cancel();
    const from = angle;
    advance(degrees, source, true);
    nudge = tween(from, from + degrees, 200, (at) => { angle = at; show(); }, easeOutCubic);
  };

  const press = (): void => {
    if (!options.onPress || core.disabled) return;
    sound.play('tap-up');
    options.onPress();
  };
  let lastPointerAngle = 0;
  let moved = false;
  core.addCleanup(onDrag(el, {
    canStart: () => !core.disabled,
    start: (event) => {
      nudge?.cancel();
      moved = false;
      lastPointerAngle = angleFromCentre(el, event);
      el.setAttribute('data-turning', '');
      if (options.onPress) el.setAttribute('data-pressed', '');
    },
    move: (event) => {
      const pointerAngle = angleFromCentre(el, event);
      const delta = wrapDegrees(pointerAngle - lastPointerAngle);
      lastPointerAngle = pointerAngle;
      if (delta !== 0) { moved = true; el.removeAttribute('data-pressed'); }
      turn(delta, 'pointer', false);
    },
    end: () => {
      el.removeAttribute('data-turning');
      el.removeAttribute('data-pressed');
      if (moved) core.emit('pointer', true);
      else press();
    },
  }));

  const wheel = (event: WheelEvent): void => {
    if (core.disabled) return;
    event.preventDefault();
    turn(Math.sign(event.deltaY || event.deltaX) * -wheelDegrees, 'wheel', true);
  };
  const keydown = (event: KeyboardEvent): void => {
    if (core.disabled) return;
    const degrees = event.shiftKey ? keyDegrees * 5 : keyDegrees;
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') { event.preventDefault(); glideBy(degrees, 'keyboard'); }
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') { event.preventDefault(); glideBy(-degrees, 'keyboard'); }
    else if ((event.key === 'Enter' || event.key === ' ') && options.onPress) { event.preventDefault(); sound.play('tap-down'); press(); }
  };
  el.addEventListener('wheel', wheel, { passive: false });
  el.addEventListener('keydown', keydown);
  core.addCleanup(() => {
    nudge?.cancel();
    el.removeEventListener('wheel', wheel);
    el.removeEventListener('keydown', keydown);
  });

  let shownValue = core.value;
  const render = (renderOptions: SetOptions): void => {
    const degrees = (core.value - shownValue) * degreesPerStep;
    shownValue = core.value;
    remainder = 0;
    travel.move(fractionOf(core.value), false);
    if (renderOptions.animate && degrees !== 0) {
      nudge?.cancel();
      const from = angle;
      nudge = tween(from, from + degrees, 320, (at) => { angle = at; show(); }, easeOutCubic);
    } else {
      angle += degrees;
      show();
    }
  };
  core.subscribe((value) => { shownValue = value; });
  show();

  const control = exposeControl({ el, core, render, normalise }, { get angle() { return angle; } });
  if (options.disabled) control.setDisabled(true);
  return control;
}
