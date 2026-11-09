import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, scaleOf, span, svgFromMarkup } from '../../core/dom.js';
import { ensureFilters } from '../../core/filters.js';
import { clamp } from '../../core/math.js';
import { onDrag } from '../../core/pointer.js';
import { controlSound, landingDelay } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';

export type SlidePosition = 0 | 1 | 2;

export interface SlideSwitchOptions extends ControlOptions<SlidePosition> {
  readonly labels?: readonly [string, string, string];
}

export type SlideSwitchControl = TactoControl<SlidePosition>;

const KNOB_INSET = 3;
const KNOB_HALF = 17;
const DEFAULT_PITCH = 28.5;
const KEYHOLE_PATH = '<path d="M14.75 23.63A7 7 0 1 1 19.25 23.63V34.5H14.75Z"/>';
const MARK_GLYPHS: readonly [string, string, string] = [
  '<circle cx="6" cy="5" r="3.6"/>',
  '<line x1="6" y1="1" x2="6" y2="9"/>',
  '<line x1="4.4" y1="1" x2="4.4" y2="9"/><line x1="7.6" y1="1" x2="7.6" y2="9"/>',
];

const toPosition = (value: number): SlidePosition => clamp(Math.round(value), 0, 2) as SlidePosition;

export function createSlideSwitch(options: SlideSwitchOptions = {}): SlideSwitchControl {
  ensureFilters();
  const labels = options.labels ?? ['Off', 'I', 'II'];
  const el = h('div', undefined, { role: 'slider', tabindex: 0, 'aria-valuemin': 0, 'aria-valuemax': 2 });
  applyBase(el, 'tacto-slide-switch', { label: options.label ?? 'Slide switch', className: options.className });

  const knob = span('tacto-slide-switch__knob', [span('tacto-slide-switch__rim'), span('tacto-slide-switch__face'), svgFromMarkup('0 0 34 34', KEYHOLE_PATH, 'tacto-slide-switch__keyhole')]);
  knob.setAttribute('aria-hidden', 'true');
  const marks = MARK_GLYPHS.map((glyph, index) => {
    const mark = h('b', 'tacto-slide-switch__mark', { style: `--tacto-slide-n:${index}` }, [svgFromMarkup('0 0 12 10', glyph)]);
    return mark;
  });
  const markRow = span('tacto-slide-switch__marks', marks);
  markRow.setAttribute('aria-hidden', 'true');
  el.append(span('tacto-slide-switch__track'), knob, markRow);

  const core = createCore<SlidePosition>(el, toPosition(options.value ?? 0), options.onChange);
  const sound = controlSound(options.sound, el);
  let heardPosition: number = core.value;
  const seat = (position: number, animated: boolean): void => {
    if (position === heardPosition) return;
    const landing = animated ? landingDelay(knob) : 0;
    if (landing > 0) sound.play('switch-leave');
    sound.playAt('slide-detent', position / 2, { delay: landing });
    heardPosition = position;
  };
  const pitch = (): number => parseFloat(getComputedStyle(el).getPropertyValue('--tacto-slide-pitch')) || DEFAULT_PITCH;

  const render = (): void => {
    const position = core.value;
    el.style.setProperty('--tacto-slide-i', String(position));
    el.setAttribute('aria-valuenow', String(position));
    el.setAttribute('aria-valuetext', labels[position]);
    el.dataset.state = position === 0 ? 'off' : 'on';
    el.dataset.position = String(position);
    marks.forEach((mark, index) => { mark.dataset.state = index === position ? 'on' : 'off'; });
  };

  const commit = (value: number, source: ChangeSource): void => {
    const next = toPosition(value);
    const changed = next !== core.value;
    if (source !== 'api') seat(next, true);
    heardPosition = next;
    core.value = next;
    render();
    if (changed) core.emit(source, true);
  };

  const stopAt = (clientX: number): number => {
    const box = el.getBoundingClientRect();
    return Math.round(((clientX - box.left) / scaleOf(el) - KNOB_INSET - KNOB_HALF) / pitch());
  };

  let dragStartX = 0;
  let dragStartPosition = 0;
  let dragPosition: number | null = null;
  let dragging = false;

  core.addCleanup(onDrag(el, {
    canStart: () => !core.disabled,
    start: (event) => {
      event.preventDefault();
      if (knob.contains(event.target as Node)) {
        dragging = true;
        dragStartX = event.clientX;
        dragStartPosition = core.value;
        dragPosition = null;
        el.setAttribute('data-dragging', '');
      } else {
        dragging = false;
        commit(stopAt(event.clientX), 'pointer');
      }
    },
    move: (event) => {
      if (!dragging) return;
      const travelled = (event.clientX - dragStartX) / scaleOf(el);
      dragPosition = clamp(dragStartPosition + travelled / pitch(), 0, 2);
      seat(Math.round(dragPosition), false);
      el.style.setProperty('--tacto-slide-i', dragPosition.toFixed(3));
    },
    end: () => {
      if (!dragging) return;
      dragging = false;
      el.removeAttribute('data-dragging');
      commit(dragPosition ?? dragStartPosition, 'pointer');
    },
  }));

  const onKey = (event: KeyboardEvent): void => {
    if (core.disabled) return;
    const keys: Record<string, () => number> = {
      ArrowRight: () => core.value + 1,
      ArrowUp: () => core.value + 1,
      ArrowLeft: () => core.value - 1,
      ArrowDown: () => core.value - 1,
      Home: () => 0,
      End: () => 2,
      ' ': () => (core.value + 1) % 3,
      Enter: () => (core.value + 1) % 3,
    };
    const next = keys[event.key];
    if (!next) return;
    event.preventDefault();
    commit(next(), 'keyboard');
  };
  el.addEventListener('keydown', onKey);
  core.addCleanup(() => el.removeEventListener('keydown', onKey));

  render();
  const renderQuietly = (): void => { heardPosition = core.value; render(); };
  const control = exposeControl({ el, core, render: renderQuietly, normalise: (value: SlidePosition) => toPosition(value) });
  if (options.disabled) control.setDisabled(true);
  return control;
}
