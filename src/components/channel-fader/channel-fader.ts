import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span, svg } from '../../core/dom.js';
import { ensureFilters } from '../../core/filters.js';
import { onDrag } from '../../core/pointer.js';
import { controlSound, travelSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';

export interface ChannelFaderOptions extends ControlOptions<number> {
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
  readonly keyStep?: number;
  readonly length?: number;
  readonly format?: (value: number) => string;
}

export type ChannelFaderControl = TactoControl<number>;

const NOTCHES = 11;
const QUIET_FOCUS: FocusOptions = Object.assign({ preventScroll: true }, { focusVisible: false });
const clamp = (value: number, low: number, high: number): number => Math.min(high, Math.max(low, value));

export function createChannelFader(options: ChannelFaderOptions = {}): ChannelFaderControl {
  const min = options.min ?? 0;
  const max = options.max ?? 100;
  const step = options.step ?? 1;
  const keyStep = options.keyStep ?? (max - min) / 20;
  const format = options.format ?? ((value: number) => String(Math.round(value)));
  const el = h('div', undefined, { role: 'slider', 'aria-orientation': 'vertical', 'aria-valuemin': min, 'aria-valuemax': max });
  applyBase(el, 'tacto-channel-fader', { label: options.label ?? 'Channel fader', className: options.className });
  el.tabIndex = 0;
  if (options.length) el.style.setProperty('--tacto-channel-fader-length', `${options.length}px`);
  ensureFilters();
  const slot = span('tacto-channel-fader__groove');
  const pointer = svg('svg', { class: 'tacto-channel-fader__pointer', viewBox: '0 0 34 34', 'aria-hidden': 'true', focusable: 'false' });
  svg('circle', { cx: 17, cy: 17, r: 5 }, pointer);
  const cap = span('tacto-channel-fader__cap', [span('tacto-channel-fader__rim'), span('tacto-channel-fader__face'), pointer]);
  el.append(span('tacto-channel-fader__cut'), slot, span('tacto-channel-fader__level'), cap);

  const normalise = (value: number): number => clamp(Math.round((Number.isFinite(value) ? value : min) / step) * step, min, max);
  const fractionOf = (value: number): number => (max === min ? 0 : (value - min) / (max - min));
  const core = createCore<number>(el, normalise(options.value ?? min + (max - min) * 0.7), options.onChange);
  const sound = controlSound(options.sound, el);
  const travel = travelSound(sound, fractionOf(core.value), { notches: NOTCHES, voice: 'grain' });
  const render = (): void => {
    el.style.setProperty('--tacto-channel-fader-p', fractionOf(core.value).toFixed(4));
    el.setAttribute('aria-valuenow', String(core.value));
    el.setAttribute('aria-valuetext', format(core.value));
  };
  const move = (value: number, source: ChangeSource, committed: boolean): void => {
    const next = normalise(value);
    const changed = next !== core.value;
    core.value = next;
    render();
    if (source === 'keyboard') travel.step(fractionOf(next));
    else travel.move(fractionOf(next), source !== 'api');
    if (changed || committed) core.emit(source, committed);
  };

  const valueAt = (clientY: number): number => {
    const box = slot.getBoundingClientRect();
    return min + clamp(1 - (clientY - box.top) / box.height, 0, 1) * (max - min);
  };
  let grabOffset = 0;
  const stopDrag = onDrag(el, {
    canStart: () => !core.disabled,
    start: (event) => {
      el.focus(QUIET_FOCUS);
      el.setAttribute('data-dragging', '');
      const capBox = cap.getBoundingClientRect();
      const onCap = event.clientY >= capBox.top && event.clientY <= capBox.bottom;
      grabOffset = onCap ? event.clientY - (capBox.top + capBox.height / 2) : 0;
      if (!onCap) move(valueAt(event.clientY), 'pointer', false);
    },
    move: (event) => move(valueAt(event.clientY - grabOffset), 'pointer', false),
    end: () => { el.removeAttribute('data-dragging'); core.emit('pointer', true); },
  });
  const onKeyDown = (event: KeyboardEvent): void => {
    if (core.disabled) return;
    const keys: Record<string, number> = { ArrowUp: keyStep, ArrowRight: keyStep, ArrowDown: -keyStep, ArrowLeft: -keyStep, PageUp: keyStep * 4, PageDown: -keyStep * 4 };
    if (event.key === 'Home') { event.preventDefault(); move(min, 'keyboard', true); return; }
    if (event.key === 'End') { event.preventDefault(); move(max, 'keyboard', true); return; }
    const delta = keys[event.key];
    if (delta === undefined) return;
    event.preventDefault();
    move(core.value + delta, 'keyboard', true);
  };
  el.addEventListener('keydown', onKeyDown);
  core.addCleanup(() => { stopDrag(); el.removeEventListener('keydown', onKeyDown); });
  render();

  const control = exposeControl({
    el, core, normalise,
    render: () => { render(); travel.move(fractionOf(core.value), false); },
    applyDisabled: (disabled) => { el.tabIndex = disabled ? -1 : 0; },
  }, {});
  if (options.disabled) control.setDisabled(true);
  return control;
}
