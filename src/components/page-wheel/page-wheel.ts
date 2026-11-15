import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span, svgFromMarkup } from '../../core/dom.js';
import { focusQuietly } from '../../core/focus.js';
import { holdToRepeat, onDrag } from '../../core/pointer.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';

export interface PageWheelOptions extends ControlOptions<number> {
  readonly pages: number;
}

export type PageWheelControl = TactoControl<number>;

const BACK = '<path d="M9.5 3.5 5 8l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>';
const ON = '<path d="M6.5 3.5 11 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>';
const PIXELS_PER_PAGE = 18;
const WHEEL_PER_PAGE = 60;

export function createPageWheel(options: PageWheelOptions): PageWheelControl {
  const pages = Math.max(1, Math.round(options.pages));
  const digits = String(pages).length;
  const before = span('tacto-page-wheel__figure');
  const here = span('tacto-page-wheel__figure');
  const after = span('tacto-page-wheel__figure');
  const reel = span('tacto-page-wheel__reel', [before, here, after]);
  const wheel = h('div', 'tacto-page-wheel__window', { role: 'spinbutton', tabindex: 0, 'aria-valuemin': 1, 'aria-valuemax': pages }, [reel, span('tacto-page-wheel__ribs')]);
  const back = h('button', 'tacto-page-wheel__key', { type: 'button', 'aria-label': 'Previous page', tabindex: -1 }, [svgFromMarkup('0 0 16 16', BACK, 'tacto-page-wheel__arrow')]);
  const on = h('button', 'tacto-page-wheel__key', { type: 'button', 'aria-label': 'Next page', tabindex: -1 }, [svgFromMarkup('0 0 16 16', ON, 'tacto-page-wheel__arrow')]);
  const el = h('div', undefined, undefined, [back, wheel, span('tacto-page-wheel__of', [`of ${pages}`]), on]);
  applyBase(el, 'tacto-page-wheel', { className: options.className });
  wheel.setAttribute('aria-label', options.label ?? 'Page');
  const clamp = (value: number): number => Math.min(pages, Math.max(1, Math.round(value)));
  const core = createCore<number>(el, clamp(options.value ?? 1), options.onChange);
  const sound = controlSound(options.sound, el);
  const figure = (page: number): string => (page < 1 || page > pages ? '' : String(page).padStart(digits, '0'));
  const render = (): void => {
    before.textContent = figure(core.value - 1);
    here.textContent = figure(core.value);
    after.textContent = figure(core.value + 1);
    wheel.setAttribute('aria-valuenow', String(core.value));
    back.disabled = core.disabled || core.value <= 1;
    on.disabled = core.disabled || core.value >= pages;
  };
  const step = (delta: number, source: ChangeSource, committed = true): void => {
    const next = clamp(core.value + delta);
    if (core.disabled) return;
    if (next === core.value) { sound.play('stop'); return; }
    core.value = next;
    sound.play('wheel');
    render();
    core.emit(source, committed);
  };
  let dragFrom = 0;
  let wheelSum = 0;
  const stopDrag = onDrag(wheel, {
    start: (event) => { dragFrom = event.clientY; focusQuietly(wheel); },
    move: (event) => {
      const moved = Math.trunc((dragFrom - event.clientY) / PIXELS_PER_PAGE);
      if (!moved) return;
      dragFrom -= moved * PIXELS_PER_PAGE;
      step(moved, 'pointer', false);
    },
    end: () => core.emit('pointer', true),
  });
  const onWheel = (event: WheelEvent): void => {
    event.preventDefault();
    wheelSum += event.deltaY;
    const moved = Math.trunc(wheelSum / WHEEL_PER_PAGE);
    if (!moved) return;
    wheelSum -= moved * WHEEL_PER_PAGE;
    step(moved, 'wheel');
  };
  const onKey = (event: KeyboardEvent): void => {
    const delta = event.key === 'ArrowUp' || event.key === 'ArrowRight' ? 1 : event.key === 'ArrowDown' || event.key === 'ArrowLeft' ? -1 : event.key === 'PageUp' ? 10 : event.key === 'PageDown' ? -10 : event.key === 'Home' ? -pages : event.key === 'End' ? pages : 0;
    if (!delta) return;
    event.preventDefault();
    step(delta, 'keyboard');
  };
  const stopBack = holdToRepeat(back, () => { sound.play('tap-down'); step(-1, 'pointer'); });
  const stopOn = holdToRepeat(on, () => { sound.play('tap-down'); step(1, 'pointer'); });
  wheel.addEventListener('wheel', onWheel, { passive: false });
  wheel.addEventListener('keydown', onKey);
  core.addCleanup(() => {
    stopDrag();
    stopBack();
    stopOn();
    wheel.removeEventListener('wheel', onWheel);
    wheel.removeEventListener('keydown', onKey);
  });
  render();
  const control = exposeControl({ el, core, render, normalise: clamp, applyDisabled: (disabled) => { el.removeAttribute('tabindex'); wheel.tabIndex = disabled ? -1 : 0; render(); } });
  if (options.disabled) control.setDisabled(true);
  return control;
}
