import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span as textSpan, svg, svgFromMarkup } from '../../core/dom.js';
import { ensureFilters } from '../../core/filters.js';
import { controlSound, travelSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, TactoControl } from '../../core/types.js';
import { pressRepeat } from '../rocker-stepper/press-repeat.js';
import { stepperRange, type StepperOptions } from '../rocker-stepper/rocker-stepper.js';

export type KeyStepperOrientation = 'diagonal' | 'horizontal';

export interface KeyStepperOptions extends StepperOptions {
  readonly orientation?: KeyStepperOrientation;
  readonly showValue?: boolean;
  readonly keyText?: readonly [string, string];
  readonly finish?: 'plate' | 'ink';
}

export type KeyStepperControl = TactoControl<number> & {
  increment(): void;
  decrement(): void;
  readonly minus: HTMLButtonElement;
  readonly plus: HTMLButtonElement;
};

const MINUS_GLYPH = '<path d="M3.5 7h7"/>';
const PLUS_GLYPH = '<path d="M3.5 7h7M7 3.5v7"/>';

export function createKeyStepper(options: KeyStepperOptions = {}): KeyStepperControl {
  ensureFilters();
  const range = stepperRange(options);
  const format = options.format ?? ((value: number) => String(value));
  const el = h('div', undefined, { role: 'group' });
  applyBase(el, 'tacto-key-stepper', { label: options.label ?? 'Minus and plus keys', className: options.className });
  const horizontal = options.orientation === 'horizontal';
  const showValue = horizontal && !!options.showValue;
  const reach = showValue ? 150 : 100;
  if (options.finish === 'ink') el.dataset.finish = 'ink';
  el.dataset.variant = horizontal ? (showValue ? 'horizontal-value' : 'horizontal') : 'diagonal';
  const well = svg('svg', { class: 'tacto-key-stepper__well', viewBox: horizontal ? `0 0 ${reach} 56` : '0 0 100 100', 'aria-hidden': 'true', focusable: 'false' });
  const floor = horizontal ? svg('line', { class: 'tacto-key-stepper__floor', x1: 28, y1: 28, x2: reach - 28, y2: 28 }, well) : null;
  if (!floor) svg('line', { class: 'tacto-key-stepper__floor', x1: 28, y1: 72, x2: 72, y2: 28 }, well);
  const readout = showValue ? textSpan('tacto-key-stepper__value') : null;
  readout?.setAttribute('aria-hidden', 'true');
  const [minusText, plusText] = options.keyText ?? ['Minus', 'Plus'];
  const legend = (text: string, glyph: string): Node => (options.keyText ? textSpan('tacto-key-stepper__legend', [text]) : svgFromMarkup('0 0 14 14', glyph));
  const minus = h('button', 'tacto-key-stepper__key', { type: 'button', 'data-key': 'minus' }, [legend(minusText, MINUS_GLYPH)]);
  const plus = h('button', 'tacto-key-stepper__key', { type: 'button', 'data-key': 'plus' }, [legend(plusText, PLUS_GLYPH)]);
  el.append(well, ...(readout ? [readout] : []), minus, plus);

  const core = createCore<number>(el, range.normalise(options.value ?? range.min + Math.round((range.max - range.min) / 2 / range.step) * range.step), options.onChange);
  const sound = controlSound(options.sound, el);
  const span = range.max - range.min || 1;
  const travel = travelSound(sound, (core.value - range.min) / span, { notches: Math.round(span / range.step) + 1, voice: 'tap-down' });
  let pressedAtLimit = false;
  const render = (): void => {
    const text = format(core.value);
    if (readout) readout.textContent = text;
    minus.setAttribute('aria-label', options.keyText ? minusText : `${minusText}, ${text}`);
    plus.setAttribute('aria-label', options.keyText ? plusText : `${plusText}, ${text}`);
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

  const minusRepeat = pressRepeat(minus, { isDisabled: () => core.disabled, step: (repeated) => stepWithSound(-1, 'pointer', repeated), ...keySounds(-1) });
  const plusRepeat = pressRepeat(plus, { isDisabled: () => core.disabled, step: (repeated) => stepWithSound(1, 'pointer', repeated), ...keySounds(1) });
  const onKey = (event: KeyboardEvent): void => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowRight') { event.preventDefault(); stepWithSound(1, 'keyboard', false); plus.focus(); }
    else if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') { event.preventDefault(); stepWithSound(-1, 'keyboard', false); minus.focus(); }
  };
  el.addEventListener('keydown', onKey);
  const stretchFloor = (): void => {
    const width = el.clientWidth;
    if (!floor || width < 56) return;
    const stretched = width !== reach;
    const end = stretched ? 20 : 28;
    el.toggleAttribute('data-stretch', stretched);
    well.setAttribute('viewBox', `0 0 ${width} 56`);
    floor.setAttribute('x1', String(end));
    floor.setAttribute('x2', String(width - end));
  };
  const widthWatcher = floor && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(stretchFloor) : null;
  widthWatcher?.observe(el);
  core.addCleanup(() => { widthWatcher?.disconnect(); minusRepeat.destroy(); plusRepeat.destroy(); el.removeEventListener('keydown', onKey); });
  render();

  const control = exposeControl(
    {
      el,
      core,
      render,
      normalise: range.normalise,
      applyDisabled: (disabled) => { minus.disabled = disabled; plus.disabled = disabled; el.removeAttribute('tabindex'); minusRepeat.stop(); plusRepeat.stop(); },
    },
    { increment: () => nudge(1, 'api'), decrement: () => nudge(-1, 'api'), minus, plus },
  );
  if (options.disabled) control.setDisabled(true);
  return control;
}
