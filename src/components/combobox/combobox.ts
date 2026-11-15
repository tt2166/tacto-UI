import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span } from '../../core/dom.js';
import { createFloating } from '../../core/floating.js';
import { trackPressWithin } from '../../core/pointer.js';
import { controlSound } from '../../core/sound/control-sound.js';
import { playTyping } from '../../core/sound/typing.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';

export interface ComboboxItem {
  readonly value: string;
  readonly label: string;
}

export interface ComboboxOptions extends ControlOptions<string> {
  readonly items: ReadonlyArray<ComboboxItem>;
  readonly placeholder?: string;
  readonly empty?: string;
}

export type ComboboxControl = TactoControl<string> & {
  readonly field: HTMLInputElement;
};

let comboboxCount = 0;

export function createCombobox(options: ComboboxOptions): ComboboxControl {
  comboboxCount += 1;
  const listId = `tacto-combobox-${comboboxCount}`;
  const items = options.items;
  const known = (value: string): string => (items.some((item) => item.value === value) ? value : '');
  const labelOf = (value: string): string => items.find((item) => item.value === value)?.label ?? '';
  const field = h('input', 'tacto-combobox__field', { type: 'text', role: 'combobox', autocomplete: 'off', spellcheck: 'false', 'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': listId, 'aria-label': options.label ?? 'Choose', placeholder: options.placeholder ?? 'Search' });
  const list = h('div', 'tacto-combobox__list', { role: 'listbox', id: listId });
  const el = h('span', undefined, undefined, [h('span', 'tacto-combobox__well', undefined, [field])]);
  applyBase(el, 'tacto-combobox', { className: options.className });
  const core = createCore<string>(el, known(options.value ?? ''), options.onChange);
  const sound = controlSound(options.sound, el);
  let matches: ReadonlyArray<ComboboxItem> = items;
  let active = 0;
  const floating = createFloating(list, { anchor: () => el.getBoundingClientRect(), owner: el, gap: 6, onClose: () => { field.setAttribute('aria-expanded', 'false'); field.removeAttribute('aria-activedescendant'); } });
  const draw = (): void => {
    list.style.minWidth = `${el.offsetWidth}px`;
    list.replaceChildren(...(matches.length ? matches.map((item, index) => {
      const option = h('div', 'tacto-combobox__option', { role: 'option', id: `${listId}-${index}`, 'data-value': item.value, 'aria-selected': item.value === core.value }, [span('tacto-combobox__text', [item.label])]);
      option.toggleAttribute('data-active', index === active);
      return option;
    }) : [span('tacto-combobox__empty', [options.empty ?? 'No match'])]));
    if (matches[active]) field.setAttribute('aria-activedescendant', `${listId}-${active}`);
    if (floating.isOpen) floating.place();
  };
  const filter = (): void => {
    const typed = field.value.trim().toLowerCase();
    matches = typed && field.value !== labelOf(core.value) ? items.filter((item) => item.label.toLowerCase().includes(typed)) : items;
    active = Math.max(0, matches.findIndex((item) => item.value === core.value));
  };
  const open = (): void => {
    if (core.disabled) return;
    filter();
    draw();
    floating.open();
    field.setAttribute('aria-expanded', 'true');
    list.querySelector('[data-active]')?.scrollIntoView({ block: 'nearest' });
  };
  const render = (): void => { field.value = labelOf(core.value); };
  const choose = (item: ComboboxItem, source: ChangeSource): void => {
    const changed = item.value !== core.value;
    core.value = item.value;
    sound.play('tap-up');
    render();
    floating.close();
    if (changed) core.emit(source, true);
  };
  const onInput = (): void => { open(); filter(); active = 0; draw(); };
  const onKey = (event: KeyboardEvent): void => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!floating.isOpen) { open(); return; }
      if (!matches.length) return;
      active = (active + (event.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length;
      sound.play('grain');
      draw();
      list.querySelector('[data-active]')?.scrollIntoView({ block: 'nearest' });
      return;
    }
    if (event.key === 'Enter' && floating.isOpen) {
      event.preventDefault();
      const item = matches[active];
      if (item) { sound.play('tap-down'); choose(item, 'keyboard'); }
      return;
    }
    playTyping(sound, event);
  };
  const onBlur = (): void => { if (!floating.isOpen) render(); };
  const onPick = (event: MouseEvent): void => {
    const option = (event.target as Element).closest<HTMLElement>('.tacto-combobox__option');
    const item = matches.find((entry) => entry.value === option?.dataset.value);
    if (item) choose(item, 'pointer');
  };
  const keepFocus = (event: PointerEvent): void => { event.preventDefault(); };
  field.addEventListener('input', onInput);
  field.addEventListener('keydown', onKey);
  field.addEventListener('focus', open);
  field.addEventListener('click', open);
  field.addEventListener('blur', onBlur);
  list.addEventListener('click', onPick);
  list.addEventListener('pointerdown', keepFocus);
  const stopPressing = trackPressWithin(list, '.tacto-combobox__option');
  core.addCleanup(() => {
    stopPressing();
    floating.destroy();
    field.removeEventListener('input', onInput);
    field.removeEventListener('keydown', onKey);
    field.removeEventListener('focus', open);
    field.removeEventListener('click', open);
    field.removeEventListener('blur', onBlur);
    list.removeEventListener('click', onPick);
    list.removeEventListener('pointerdown', keepFocus);
  });
  render();
  const control = exposeControl({ el, core, render, normalise: known, applyDisabled: (disabled) => { el.removeAttribute('tabindex'); field.disabled = disabled; if (disabled) floating.close(); } }, { field });
  if (options.disabled) control.setDisabled(true);
  return control;
}
