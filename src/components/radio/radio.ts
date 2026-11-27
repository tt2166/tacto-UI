import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span } from '../../core/dom.js';
import { trackPress } from '../../core/pointer.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';

export interface RadioItem {
  readonly value: string;
  readonly label: string;
}

export type RadioOrientation = 'row' | 'column';

export interface RadioGroupOptions extends ControlOptions<string> {
  readonly items: ReadonlyArray<RadioItem>;
  readonly orientation?: RadioOrientation;
}

export type RadioGroupControl = TactoControl<string>;

const KEYBOARD_RELEASE_MS = 45;

export function createRadioGroup(options: RadioGroupOptions): RadioGroupControl {
  const items = options.items;
  if (!items.length) throw new Error('tacto-ui: createRadioGroup needs at least one item');
  const known = (value: string): string => (items.some((item) => item.value === value) ? value : items[0]!.value);
  const el = h('div', undefined, { role: 'radiogroup' });
  applyBase(el, 'tacto-radio', { label: options.label ?? 'Options', className: options.className });
  el.dataset.orientation = options.orientation ?? 'row';
  const buttons = items.map((item) => h('button', 'tacto-radio__option', { type: 'button', role: 'radio', 'data-value': item.value }, [
    span('tacto-radio__well', [span('tacto-radio__cap', [span('tacto-radio__dot')])]),
    span('tacto-radio__text', [item.label]),
  ]));
  el.append(...buttons);

  const core = createCore<string>(el, known(options.value ?? items[0]!.value), options.onChange);
  const sound = controlSound(options.sound, el);
  const render = (): void => {
    buttons.forEach((button, index) => {
      const selected = items[index]!.value === core.value;
      button.setAttribute('aria-checked', String(selected));
      button.tabIndex = selected && !core.disabled ? 0 : -1;
    });
  };
  const pick = (index: number, source: ChangeSource, focus: boolean): void => {
    if (core.disabled) return;
    const item = items[(index + items.length) % items.length]!;
    const button = buttons[(index + items.length) % items.length]!;
    if (focus) button.focus();
    if (source === 'keyboard') sound.play('tap-down');
    sound.play('tap-up', { delay: source === 'keyboard' ? KEYBOARD_RELEASE_MS : 0 });
    if (item.value === core.value) return;
    core.value = item.value;
    render();
    core.emit(source, true);
  };
  const onClick = (event: MouseEvent): void => {
    const index = buttons.indexOf((event.target as Element).closest('.tacto-radio__option') as HTMLButtonElement);
    if (index >= 0) pick(index, event.detail === 0 ? 'keyboard' : 'pointer', false);
  };
  const onKey = (event: KeyboardEvent): void => {
    const current = items.findIndex((item) => item.value === core.value);
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') { event.preventDefault(); pick(current + 1, 'keyboard', true); }
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') { event.preventDefault(); pick(current - 1, 'keyboard', true); }
  };
  el.addEventListener('click', onClick);
  el.addEventListener('keydown', onKey);
  const trackers = buttons.map((button) => trackPress(button, (pressed) => { if (pressed && !core.disabled) sound.play('tap-down'); }));
  core.addCleanup(() => { trackers.forEach((stop) => stop()); el.removeEventListener('click', onClick); el.removeEventListener('keydown', onKey); });
  render();

  const control = exposeControl({
    el, core, render, normalise: known,
    applyDisabled: (disabled) => { el.removeAttribute('tabindex'); buttons.forEach((button) => { button.disabled = disabled; }); render(); },
  });
  if (options.disabled) control.setDisabled(true);
  return control;
}
