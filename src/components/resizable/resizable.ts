import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span } from '../../core/dom.js';
import { focusQuietly } from '../../core/focus.js';
import { onDrag } from '../../core/pointer.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';

export interface ResizableOptions extends ControlOptions<number> {
  readonly start: HTMLElement;
  readonly end: HTMLElement;
  readonly min?: number;
  readonly max?: number;
  readonly vertical?: boolean;
}

export type ResizableControl = TactoControl<number>;

const KEY_STEP = 2;
const COARSE_STEP = 10;
const TICK_EVERY = 5;

export function createResizable(options: ResizableOptions): ResizableControl {
  const min = options.min ?? 20;
  const max = options.max ?? 80;
  const vertical = options.vertical === true;
  const handle = h('div', 'tacto-resizable__handle', { role: 'separator', tabindex: 0, 'aria-orientation': vertical ? 'horizontal' : 'vertical', 'aria-valuemin': min, 'aria-valuemax': max, 'aria-label': options.label ?? 'Resize panels' }, [span('tacto-resizable__grip')]);
  const el = h('div', undefined, undefined, [h('div', 'tacto-resizable__pane', undefined, [options.start]), handle, h('div', 'tacto-resizable__pane', undefined, [options.end])]);
  applyBase(el, 'tacto-resizable', { className: options.className });
  el.dataset.variant = vertical ? 'vertical' : 'horizontal';
  const clamp = (value: number): number => Math.min(max, Math.max(min, value));
  const core = createCore<number>(el, clamp(options.value ?? 50), options.onChange);
  const sound = controlSound(options.sound, el);
  const render = (): void => {
    el.style.setProperty('--tacto-resizable-split', `${core.value}%`);
    handle.setAttribute('aria-valuenow', String(Math.round(core.value)));
  };
  const move = (to: number, source: ChangeSource, committed: boolean): void => {
    const next = clamp(to);
    if (core.disabled) return;
    if (next === core.value) { if (to !== next && committed) sound.play('stop'); return; }
    if (Math.floor(next / TICK_EVERY) !== Math.floor(core.value / TICK_EVERY)) sound.play('grain');
    core.value = next;
    render();
    core.emit(source, committed);
  };
  const stopDrag = onDrag(handle, {
    start: () => { focusQuietly(handle); handle.dataset.state = 'dragging'; },
    move: (event) => {
      const box = el.getBoundingClientRect();
      move(vertical ? ((event.clientY - box.top) / box.height) * 100 : ((event.clientX - box.left) / box.width) * 100, 'pointer', false);
    },
    end: () => { handle.dataset.state = 'idle'; core.emit('pointer', true); },
  });
  const onKey = (event: KeyboardEvent): void => {
    const step = event.shiftKey ? COARSE_STEP : KEY_STEP;
    const forward = vertical ? 'ArrowDown' : 'ArrowRight';
    const backward = vertical ? 'ArrowUp' : 'ArrowLeft';
    const to = event.key === forward ? core.value + step : event.key === backward ? core.value - step : event.key === 'Home' ? min : event.key === 'End' ? max : null;
    if (to === null) return;
    event.preventDefault();
    move(to, 'keyboard', true);
  };
  handle.addEventListener('keydown', onKey);
  core.addCleanup(() => { stopDrag(); handle.removeEventListener('keydown', onKey); });
  render();
  const control = exposeControl({ el, core, render, normalise: clamp, applyDisabled: (disabled) => { el.removeAttribute('tabindex'); handle.tabIndex = disabled ? -1 : 0; } });
  if (options.disabled) control.setDisabled(true);
  return control;
}
