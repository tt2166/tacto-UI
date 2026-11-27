import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span } from '../../core/dom.js';
import { angleFromCentre, onDrag } from '../../core/pointer.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';

export interface PlatterOptions extends ControlOptions<number> {
  readonly size?: number;
  readonly rpm?: number;
  readonly marks?: ReadonlyArray<string>;
  readonly format?: (degrees: number) => string;
}

export type PlatterControl = TactoControl<number> & {
  spin(running: boolean): void;
  setRpm(rpm: number): void;
  isSpinning(): boolean;
};

const GRAIN_DEGREES = 12;
const KEY_DEGREES = 15;
const MOTOR_EASE = 0.06;

const wrap = (degrees: number): number => ((degrees % 360) + 360) % 360;

export function createPlatter(options: PlatterOptions = {}): PlatterControl {
  const format = options.format ?? ((degrees: number) => `${Math.round(wrap(degrees))}°`);
  const el = h('div', undefined, { role: 'slider', 'aria-valuemin': 0, 'aria-valuemax': 360 });
  applyBase(el, 'tacto-platter', { label: options.label ?? 'Platter', className: options.className });
  el.tabIndex = 0;
  if (options.size) el.style.setProperty('--tacto-platter-size', `${options.size}px`);
  const marks = (options.marks ?? []).slice(0, 2).map((text, index) => {
    const mark = span('tacto-platter__mark', [text]);
    mark.dataset.place = index === 0 ? 'upper' : 'lower';
    return mark;
  });
  const face = span('tacto-platter__face', [span('tacto-platter__line'), ...marks]);
  const hubFace = span('tacto-platter__hub-face', [0, 1, 2].map(() => span('tacto-platter__pin')));
  const hub = span('tacto-platter__hub', [span('tacto-platter__hub-shadow'), hubFace]);
  el.append(span('tacto-platter__groove'), face, hub);

  const core = createCore<number>(el, options.value ?? 0, options.onChange);
  const sound = controlSound(options.sound, el);
  let rpm = options.rpm ?? 33;
  let running = false;
  let speed = 0;
  let held = false;
  let frame = 0;
  let lastTime = 0;
  let grainFrom = core.value;

  const render = (): void => {
    el.style.setProperty('--tacto-platter-angle', `${core.value}deg`);
    el.setAttribute('aria-valuenow', String(Math.round(wrap(core.value))));
    el.setAttribute('aria-valuetext', format(core.value));
    el.dataset.state = held ? 'held' : running ? 'spinning' : 'rest';
  };
  const turn = (degrees: number, source: ChangeSource, committed: boolean): void => {
    if (!degrees && !committed) return;
    core.value += degrees;
    render();
    if (source !== 'api' && Math.abs(core.value - grainFrom) >= GRAIN_DEGREES) {
      sound.play('grain', { pitch: degrees > 0 ? 0.3 : -0.3 });
      grainFrom = core.value;
    }
    core.emit(source, committed);
  };

  const tick = (time: number): void => {
    const seconds = lastTime ? Math.min(0.1, (time - lastTime) / 1000) : 0;
    lastTime = time;
    const target = running && !held ? rpm * 6 : 0;
    speed += (target - speed) * Math.min(1, MOTOR_EASE * seconds * 60);
    if (Math.abs(speed) < 0.5 && !target) speed = 0;
    if (speed && !held) turn(speed * seconds, 'api', false);
    frame = speed || target ? requestAnimationFrame(tick) : 0;
    if (!frame) lastTime = 0;
  };
  const wake = (): void => { if (!frame) frame = requestAnimationFrame(tick); };

  let grabAngle = 0;
  const stopDrag = onDrag(el, {
    canStart: () => !core.disabled,
    start: (event) => {
      held = true;
      grabAngle = angleFromCentre(el, event);
      grainFrom = core.value;
      el.setAttribute('data-dragging', '');
      render();
    },
    move: (event) => {
      const now = angleFromCentre(el, event);
      let delta = now - grabAngle;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      grabAngle = now;
      turn(delta, 'pointer', false);
    },
    end: () => {
      held = false;
      el.removeAttribute('data-dragging');
      turn(0, 'pointer', true);
      wake();
    },
  });
  const onKeyDown = (event: KeyboardEvent): void => {
    if (core.disabled) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') { event.preventDefault(); turn(KEY_DEGREES, 'keyboard', true); }
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') { event.preventDefault(); turn(-KEY_DEGREES, 'keyboard', true); }
  };
  el.addEventListener('keydown', onKeyDown);
  core.addCleanup(() => { stopDrag(); cancelAnimationFrame(frame); el.removeEventListener('keydown', onKeyDown); });
  render();

  const control = exposeControl({
    el, core, render, normalise: (value: number) => (Number.isFinite(value) ? value : 0),
    applyDisabled: (disabled) => { el.tabIndex = disabled ? -1 : 0; if (disabled) { running = false; render(); } },
  }, {
    spin: (next: boolean) => { running = next && !core.disabled; render(); wake(); },
    setRpm: (next: number) => { rpm = next; wake(); },
    isSpinning: () => running,
  });
  if (options.disabled) control.setDisabled(true);
  return control;
}
