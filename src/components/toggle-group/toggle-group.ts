import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span, svgFromMarkup } from '../../core/dom.js';
import { focusQuietly } from '../../core/focus.js';
import { trackPress } from '../../core/pointer.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';

export interface ToggleGroupItem {
  readonly value: string;
  readonly label: string;
  readonly icon?: string;
}

export interface ToggleGroupOptions extends ControlOptions<ReadonlyArray<string>> {
  readonly items: ReadonlyArray<ToggleGroupItem>;
  readonly multiple?: boolean;
}

export type ToggleGroupControl = TactoControl<ReadonlyArray<string>>;

const ICON_BOX = '0 0 26 26';

export function createToggleGroup(options: ToggleGroupOptions): ToggleGroupControl {
  const items = options.items;
  const multiple = options.multiple === true;
  const keys = items.map((item) => h('button', 'tacto-toggle-group__key', { type: 'button', 'data-value': item.value, 'aria-label': item.label }, [
    item.icon ? svgFromMarkup(ICON_BOX, item.icon, 'tacto-toggle-group__icon') : span('tacto-toggle-group__text', [item.label]),
    span('tacto-toggle-group__lamp'),
  ]));
  const el = h('div', undefined, { role: 'group' }, [h('span', 'tacto-toggle-group__well', undefined, keys)]);
  applyBase(el, 'tacto-toggle-group', { label: options.label, className: options.className });
  const normalise = (values: ReadonlyArray<string>): ReadonlyArray<string> => {
    const kept = items.map((item) => item.value).filter((value) => values.includes(value));
    return multiple ? kept : kept.slice(0, 1);
  };
  const core = createCore<ReadonlyArray<string>>(el, normalise(options.value ?? []), options.onChange);
  const sound = controlSound(options.sound, el);
  const render = (): void => {
    keys.forEach((key) => {
      const on = core.value.includes(key.dataset.value ?? '');
      key.dataset.state = on ? 'on' : 'off';
      key.setAttribute('aria-pressed', String(on));
    });
  };
  const toggle = (value: string, source: ChangeSource): void => {
    if (core.disabled) return;
    const on = core.value.includes(value);
    core.value = normalise(on ? core.value.filter((held) => held !== value) : multiple ? [...core.value, value] : [value]);
    sound.play(on ? 'latch-off' : 'latch-on');
    render();
    core.emit(source, true);
  };
  const keyOf = (event: Event): HTMLButtonElement | null => (event.target as Element).closest<HTMLButtonElement>('.tacto-toggle-group__key');
  const onPointerDown = (event: PointerEvent): void => {
    const key = keyOf(event);
    if (!key) return;
    event.preventDefault();
    focusQuietly(key);
  };
  const onClick = (event: MouseEvent): void => {
    const key = keyOf(event);
    if (key?.dataset.value) toggle(key.dataset.value, event.detail === 0 ? 'keyboard' : 'pointer');
  };
  const onKey = (event: KeyboardEvent): void => {
    const key = keyOf(event);
    const move = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!key || !move) return;
    event.preventDefault();
    keys[(keys.indexOf(key) + move + keys.length) % keys.length]?.focus();
  };
  const trackers = keys.map((key) => trackPress(key));
  el.addEventListener('pointerdown', onPointerDown);
  el.addEventListener('click', onClick);
  el.addEventListener('keydown', onKey);
  core.addCleanup(() => {
    trackers.forEach((stop) => stop());
    el.removeEventListener('pointerdown', onPointerDown);
    el.removeEventListener('click', onClick);
    el.removeEventListener('keydown', onKey);
  });
  render();
  const control = exposeControl({ el, core, render, normalise, applyDisabled: (disabled) => { el.removeAttribute('tabindex'); keys.forEach((key) => { key.disabled = disabled; }); } });
  if (options.disabled) control.setDisabled(true);
  return control;
}
