import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, scaleOf, span } from '../../core/dom.js';
import { onDrag } from '../../core/pointer.js';
import { controlSound, landingDelay, travelSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';

export interface JoystickValue {
  readonly x: number;
  readonly y: number;
}

export interface JoystickOptions extends ControlOptions<JoystickValue> {
  readonly spring?: boolean;
  readonly keyStep?: number;
  readonly format?: (value: JoystickValue) => string;
}

export type JoystickControl = TactoControl<JoystickValue> & {
  centre(): void;
  reach(): number;
};

const TRAVEL = 26;
const QUIET_FOCUS: FocusOptions = Object.assign({ preventScroll: true }, { focusVisible: false });
const REACH_NOTCHES = 7;
const RETURN_GAIN = -6;
const RETURN_LANDING = 0.55;
const CENTRE: JoystickValue = { x: 0, y: 0 };
const ARROWS: Readonly<Record<string, JoystickValue>> = {
  ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 }, ArrowUp: { x: 0, y: 1 }, ArrowDown: { x: 0, y: -1 },
};

const signed = (value: number): string => `${value < 0 ? '−' : '+'}${Math.abs(value).toFixed(2)}`;
const describe = (value: JoystickValue): string => `x ${signed(value.x)}, y ${signed(value.y)}`;

function withinCircle(value: JoystickValue): JoystickValue {
  const x = Number.isFinite(value.x) ? value.x : 0;
  const y = Number.isFinite(value.y) ? value.y : 0;
  const length = Math.hypot(x, y);
  return length > 1 ? { x: x / length, y: y / length } : { x, y };
}

export function createJoystick(options: JoystickOptions = {}): JoystickControl {
  const spring = options.spring !== false;
  const keyStep = options.keyStep ?? 0.25;
  const format = options.format ?? describe;
  const el = h('div', undefined, { role: 'slider', 'aria-valuemin': 0, 'aria-valuemax': 100 });
  applyBase(el, 'tacto-joystick', { label: options.label ?? 'Joystick', className: options.className });
  el.tabIndex = 0;
  el.append(
    span('tacto-joystick__cover', [span('tacto-joystick__base')]),
    span('tacto-joystick__stem'),
    span('tacto-joystick__side'),
    span('tacto-joystick__thumb', [span('tacto-joystick__dip')]),
  );

  const core = createCore<JoystickValue>(el, withinCircle(options.value ?? CENTRE), options.onChange);
  const sound = controlSound(options.sound, el);
  const reachOf = (value: JoystickValue): number => Math.hypot(value.x, value.y);
  const travel = travelSound(sound, reachOf(core.value), { notches: REACH_NOTCHES, voice: 'grain' });
  const held = new Set<string>();
  const render = (): void => {
    el.style.setProperty('--tacto-joystick-x', String(core.value.x));
    el.style.setProperty('--tacto-joystick-y', String(-core.value.y));
    el.style.setProperty('--tacto-joystick-light', String((2 - core.value.x + core.value.y) / 4));
    const reach = reachOf(core.value);
    el.dataset.state = reach > 0.02 ? 'leaning' : 'rest';
    el.setAttribute('aria-valuenow', String(Math.round(reach * 100)));
    el.setAttribute('aria-valuetext', format(core.value));
  };
  const move = (next: JoystickValue, source: ChangeSource, committed: boolean): void => {
    core.value = withinCircle(next);
    render();
    travel.move(Math.min(1, reachOf(core.value)), true);
    core.emit(source, committed);
  };
  const settle = (source: ChangeSource): void => {
    if (!spring) { core.emit(source, true); return; }
    const leaning = reachOf(core.value) > 0.02;
    core.value = CENTRE;
    render();
    travel.move(0, false);
    if (leaning) sound.play('stop', { gain: RETURN_GAIN, delay: landingDelay(el, RETURN_LANDING) });
    core.emit(source, true);
  };

  let grabX = 0;
  let grabY = 0;
  const stopDrag = onDrag(el, {
    canStart: () => !core.disabled,
    start: (event) => {
      el.setAttribute('data-dragging', '');
      el.focus(QUIET_FOCUS);
      const scale = scaleOf(el) || 1;
      grabX = event.clientX - core.value.x * TRAVEL * scale;
      grabY = event.clientY + core.value.y * TRAVEL * scale;
    },
    move: (event) => {
      const scale = scaleOf(el) || 1;
      move({ x: (event.clientX - grabX) / (TRAVEL * scale), y: -(event.clientY - grabY) / (TRAVEL * scale) }, 'pointer', false);
    },
    end: () => {
      el.removeAttribute('data-dragging');
      settle('pointer');
    },
  });
  const heldDirection = (): JoystickValue => {
    let x = 0;
    let y = 0;
    held.forEach((key) => { x += ARROWS[key]?.x ?? 0; y += ARROWS[key]?.y ?? 0; });
    return { x, y };
  };
  const onKeyDown = (event: KeyboardEvent): void => {
    if (core.disabled) return;
    const arrow = ARROWS[event.key];
    if (arrow) {
      event.preventDefault();
      if (spring) {
        if (held.has(event.key)) return;
        held.add(event.key);
        move(heldDirection(), 'keyboard', false);
      } else move({ x: core.value.x + arrow.x * keyStep, y: core.value.y + arrow.y * keyStep }, 'keyboard', true);
    } else if (event.key === 'Home' || event.key === 'Escape') {
      event.preventDefault();
      move(CENTRE, 'keyboard', true);
    }
  };
  const onKeyUp = (event: KeyboardEvent): void => {
    if (!spring || !held.delete(event.key)) return;
    if (held.size) move(heldDirection(), 'keyboard', false);
    else settle('keyboard');
  };
  const onBlur = (): void => {
    if (!held.size) return;
    held.clear();
    settle('keyboard');
  };
  el.addEventListener('keydown', onKeyDown);
  el.addEventListener('keyup', onKeyUp);
  el.addEventListener('blur', onBlur);
  core.addCleanup(() => { stopDrag(); el.removeEventListener('keydown', onKeyDown); el.removeEventListener('keyup', onKeyUp); el.removeEventListener('blur', onBlur); });
  render();

  const control = exposeControl({
    el, core, normalise: withinCircle,
    render: () => { render(); travel.move(Math.min(1, reachOf(core.value)), false); },
  }, {
    centre: () => { core.value = CENTRE; render(); travel.move(0, false); core.emit('api', true); },
    reach: () => reachOf(core.value),
  });
  if (options.disabled) control.setDisabled(true);
  return control;
}
