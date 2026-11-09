import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, svgFromMarkup } from '../../core/dom.js';
import { clamp, decimalsOf, roundTo, snapTo } from '../../core/math.js';
import { controlSound, travelSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';
import { pressRepeat } from './press-repeat.js';

export interface StepperOptions extends ControlOptions<number> {
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
  readonly format?: (value: number) => string;
}

export type RockerStepperOptions = StepperOptions;

export type RockerStepperControl = TactoControl<number> & {
  increment(): void;
  decrement(): void;
  readonly up: HTMLButtonElement;
  readonly down: HTMLButtonElement;
};

export interface StepperRange {
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly normalise: (value: number) => number;
}

export function stepperRange(options: StepperOptions): StepperRange {
  const min = options.min ?? 0;
  const max = options.max ?? 10;
  const step = options.step ?? 1;
  const decimals = decimalsOf(step);
  return { min, max, step, normalise: (value: number) => roundTo(clamp(snapTo(value, step, min), min, max), decimals) };
}

const CHEVRON_UP = '<path d="M3.5 6.5L7 3l3.5 3.5"/>';
const CHEVRON_DOWN = '<path d="M3.5 3.5L7 7l3.5-3.5"/>';

export function createRockerStepper(options: RockerStepperOptions = {}): RockerStepperControl {
  const range = stepperRange(options);
  const format = options.format ?? ((value: number) => String(value));
  const el = h('div', undefined, { role: 'group' });
  applyBase(el, 'tacto-rocker-stepper', { label: options.label ?? 'Up/down switch', className: options.className });
  const up = h('button', 'tacto-rocker-stepper__key', { type: 'button', 'data-key': 'up' }, [svgFromMarkup('0 0 14 10', CHEVRON_UP)]);
  const down = h('button', 'tacto-rocker-stepper__key', { type: 'button', 'data-key': 'down' }, [svgFromMarkup('0 0 14 10', CHEVRON_DOWN)]);
  el.append(h('div', 'tacto-rocker-stepper__well', undefined, [up, down]));

  const core = createCore<number>(el, range.normalise(options.value ?? range.min + Math.round((range.max - range.min) / 2 / range.step) * range.step), options.onChange);
  const sound = controlSound(options.sound, el);
  const span = range.max - range.min || 1;
  const travel = travelSound(sound, (core.value - range.min) / span, { notches: Math.round(span / range.step) + 1, voice: 'tap-down' });
  let pressedAtLimit = false;
  const render = (): void => {
    const text = format(core.value);
    up.setAttribute('aria-label', `Up, ${text}`);
    down.setAttribute('aria-label', `Down, ${text}`);
    el.dataset.value = String(core.value);
    el.dataset.state = core.value <= range.min ? 'min' : core.value >= range.max ? 'max' : 'mid';
  };
  const nudge = (direction: 1 | -1, source: ChangeSource): boolean => {
    if (core.disabled) return false;
    const next = range.normalise(core.value + direction * range.step);
    if (next === core.value) return false;
    core.value = next;
    render();
    travel.move((core.value - range.min) / span, false);
    core.emit(source, true);
    return true;
  };
  const stepWithSound = (direction: 1 | -1, source: ChangeSource, repeated: boolean): void => {
    const changed = nudge(direction, source);
    if (!changed) {
      if (!pressedAtLimit || source === 'keyboard') travel.bump();
      pressedAtLimit = true;
      return;
    }
    pressedAtLimit = false;
    if (repeated || source === 'keyboard') sound.playAt('tap-down', (core.value - range.min) / span);
  };
  const keySounds = (direction: 1 | -1) => ({
    onPress: () => { pressedAtLimit = false; sound.play('tap-down', { pitch: direction * 0.7 }); },
    onRelease: () => sound.play('tap-up', { pitch: direction * 0.7 }),
  });

  const upRepeat = pressRepeat(up, { isDisabled: () => core.disabled, step: (repeated) => stepWithSound(1, 'pointer', repeated), ...keySounds(1) });
  const downRepeat = pressRepeat(down, { isDisabled: () => core.disabled, step: (repeated) => stepWithSound(-1, 'pointer', repeated), ...keySounds(-1) });
  const onKey = (event: KeyboardEvent): void => {
    if (event.key === 'ArrowUp') { event.preventDefault(); stepWithSound(1, 'keyboard', false); up.focus(); }
    else if (event.key === 'ArrowDown') { event.preventDefault(); stepWithSound(-1, 'keyboard', false); down.focus(); }
  };
  el.addEventListener('keydown', onKey);
  core.addCleanup(() => { upRepeat.destroy(); downRepeat.destroy(); el.removeEventListener('keydown', onKey); });
  render();

  const control = exposeControl(
    {
      el,
      core,
      render,
      normalise: range.normalise,
      applyDisabled: (disabled) => { up.disabled = disabled; down.disabled = disabled; el.removeAttribute('tabindex'); upRepeat.stop(); downRepeat.stop(); },
    },
    { increment: () => nudge(1, 'api'), decrement: () => nudge(-1, 'api'), up, down },
  );
  if (options.disabled) control.setDisabled(true);
  return control;
}
