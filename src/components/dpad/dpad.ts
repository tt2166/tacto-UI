import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span } from '../../core/dom.js';
import { onDrag } from '../../core/pointer.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';

export type DpadDirection = 'up' | 'down' | 'left' | 'right';
export type DpadValue = DpadDirection | null;
export type DpadFinish = 'plate' | 'ink' | 'accent';

export interface DpadOptions extends ControlOptions<DpadValue> {
  readonly finish?: DpadFinish;
  readonly size?: number;
}

export type DpadControl = TactoControl<DpadValue> & {
  press(direction: DpadDirection): void;
  release(): void;
};

const DEAD_ZONE = 0.08;
const QUIET_FOCUS: FocusOptions = Object.assign({ preventScroll: true }, { focusVisible: false });
const ARROWS: Readonly<Record<string, DpadDirection>> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
const PITCH: Readonly<Record<DpadDirection, number>> = { up: 0.6, right: 0.2, down: -0.6, left: -0.2 };
const DIRECTIONS: ReadonlyArray<DpadDirection> = ['up', 'right', 'down', 'left'];

const arm = (axis: 'x' | 'y'): HTMLElement => { const part = span('tacto-dpad__arm'); part.dataset.axis = axis; return part; };
const known = (value: DpadValue): DpadValue => (value && DIRECTIONS.includes(value) ? value : null);

export function createDpad(options: DpadOptions = {}): DpadControl {
  const el = h('div', undefined, { role: 'group', 'aria-roledescription': 'direction pad' });
  applyBase(el, 'tacto-dpad', { label: options.label ?? 'Direction pad', className: options.className });
  el.tabIndex = 0;
  if (options.finish && options.finish !== 'plate') el.dataset.variant = options.finish;
  if (options.size) el.style.setProperty('--tacto-dpad-size', `${options.size}px`);
  const well = span('tacto-dpad__well', [arm('y'), arm('x')]);
  const cap = span('tacto-dpad__cap', [arm('y'), arm('x'), span('tacto-dpad__hub', [span('tacto-dpad__dimple')])]);
  el.append(well, cap);

  const core = createCore<DpadValue>(el, known(options.value ?? null), options.onChange);
  const sound = controlSound(options.sound, el);
  const render = (): void => { el.dataset.state = core.value ?? 'rest'; };
  const lean = (next: DpadValue, source: ChangeSource): void => {
    if (core.disabled || next === core.value) return;
    const before = core.value;
    core.value = next;
    render();
    if (source !== 'api') {
      if (next) sound.play('key-down', { pitch: PITCH[next] });
      else if (before) sound.play('key-up', { pitch: PITCH[before] });
    }
    core.emit(source, next === null);
  };

  const directionAt = (event: PointerEvent): DpadValue => {
    const box = el.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    if (Math.hypot(x, y) < DEAD_ZONE) return core.value;
    if (Math.abs(x) > Math.abs(y)) return x > 0 ? 'right' : 'left';
    return y > 0 ? 'down' : 'up';
  };
  const stopDrag = onDrag(el, {
    canStart: () => !core.disabled,
    start: (event) => { el.focus(QUIET_FOCUS); lean(directionAt(event) ?? 'up', 'pointer'); },
    move: (event) => lean(directionAt(event), 'pointer'),
    end: () => lean(null, 'pointer'),
  });

  const held: DpadDirection[] = [];
  const onKeyDown = (event: KeyboardEvent): void => {
    const direction = ARROWS[event.key];
    if (!direction || core.disabled) return;
    event.preventDefault();
    if (held.includes(direction)) return;
    held.push(direction);
    lean(direction, 'keyboard');
  };
  const onKeyUp = (event: KeyboardEvent): void => {
    const direction = ARROWS[event.key];
    const at = direction ? held.indexOf(direction) : -1;
    if (at < 0) return;
    held.splice(at, 1);
    lean(held[held.length - 1] ?? null, 'keyboard');
  };
  const onBlur = (): void => {
    if (!held.length) return;
    held.length = 0;
    lean(null, 'keyboard');
  };
  el.addEventListener('keydown', onKeyDown);
  el.addEventListener('keyup', onKeyUp);
  el.addEventListener('blur', onBlur);
  core.addCleanup(() => { stopDrag(); el.removeEventListener('keydown', onKeyDown); el.removeEventListener('keyup', onKeyUp); el.removeEventListener('blur', onBlur); });
  render();

  const control = exposeControl({
    el, core, render, normalise: known,
    applyDisabled: (disabled) => { el.tabIndex = disabled ? -1 : 0; },
  }, {
    press: (direction: DpadDirection) => lean(direction, 'api'),
    release: () => lean(null, 'api'),
  });
  if (options.disabled) control.setDisabled(true);
  return control;
}
