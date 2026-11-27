import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, scaleOf, span, svgFromMarkup } from '../../core/dom.js';
import { trackPress } from '../../core/pointer.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';

export interface DropdownItem {
  readonly value: string;
  readonly label: string;
}

export interface DropdownOptions extends ControlOptions<string> {
  readonly items: ReadonlyArray<DropdownItem>;
}

export type DropdownControl = TactoControl<string> & {
  open(): void;
  close(): void;
  isOpen(): boolean;
  readonly trigger: HTMLButtonElement;
  readonly menu: HTMLElement;
};

const CHEVRON = '<path d="M3.5 3.5L7 7l3.5-3.5"/>';
const CHECK = '<path d="M2.5 6.2l2.6 2.6 5.4-6"/>';
const KEYBOARD_RELEASE_MS = 45;
const MENU_GAP = 8;
const VIEWPORT_MARGIN = 8;
let dropdownCount = 0;

export function createDropdown(options: DropdownOptions): DropdownControl {
  const items = options.items;
  if (!items.length) throw new Error('tacto-ui: createDropdown needs at least one item');
  const known = (value: string): string => (items.some((item) => item.value === value) ? value : items[0]!.value);
  dropdownCount += 1;
  const idBase = `tacto-dropdown-${dropdownCount}`;
  const label = options.label ?? 'Choose';
  const el = h('div', undefined, { role: 'group' });
  applyBase(el, 'tacto-dropdown', { label, className: options.className });
  const text = span('tacto-dropdown__text');
  const trigger = h('button', 'tacto-dropdown__key', { type: 'button', role: 'combobox', 'aria-haspopup': 'listbox', 'aria-expanded': 'false', 'aria-controls': `${idBase}-menu`, 'data-state': 'idle' }, [
    text, svgFromMarkup('0 0 14 10', CHEVRON, 'tacto-dropdown__chevron'),
  ]);
  const optionEls = items.map((item, index) => h('div', 'tacto-dropdown__option', { role: 'option', id: `${idBase}-option-${index}`, 'data-value': item.value }, [
    span('tacto-dropdown__option-text', [item.label]), svgFromMarkup('0 0 13 11', CHECK, 'tacto-dropdown__check'),
  ]));
  const menu = h('div', 'tacto-dropdown__menu', { role: 'listbox', id: `${idBase}-menu`, 'aria-label': label }, optionEls);
  const floats = typeof menu.showPopover === 'function';
  if (floats) menu.setAttribute('popover', 'manual');
  else menu.hidden = true;
  el.append(h('div', 'tacto-dropdown__well', undefined, [trigger]), menu);

  const core = createCore<string>(el, known(options.value ?? items[0]!.value), options.onChange);
  const sound = controlSound(options.sound, el);
  let opened = false;
  let active = 0;
  const selectedIndex = (): number => Math.max(0, items.findIndex((item) => item.value === core.value));
  const render = (): void => {
    const chosen = selectedIndex();
    text.textContent = items[chosen]!.label;
    trigger.setAttribute('aria-label', `${label}, ${items[chosen]!.label}`);
    optionEls.forEach((option, index) => {
      option.setAttribute('aria-selected', String(index === chosen));
      option.toggleAttribute('data-active', opened && index === active);
    });
    if (opened) trigger.setAttribute('aria-activedescendant', optionEls[active]!.id);
    else trigger.removeAttribute('aria-activedescendant');
    el.dataset.value = core.value;
  };
  const place = (): void => {
    if (!floats) return;
    const scale = scaleOf(el);
    const box = trigger.getBoundingClientRect();
    menu.style.scale = String(scale);
    menu.style.minWidth = `${box.width / scale}px`;
    const height = menu.offsetHeight * scale;
    const width = menu.offsetWidth * scale;
    const below = window.innerHeight - box.bottom;
    const flips = below < height + MENU_GAP + VIEWPORT_MARGIN && box.top > below;
    menu.dataset.placement = flips ? 'top' : 'bottom';
    menu.style.top = `${flips ? box.top - MENU_GAP - height : box.bottom + MENU_GAP}px`;
    menu.style.left = `${Math.max(VIEWPORT_MARGIN, Math.min(box.left, window.innerWidth - width - VIEWPORT_MARGIN))}px`;
  };
  const onOutsidePress = (event: PointerEvent): void => {
    if (!(event.target instanceof Node) || !el.contains(event.target)) close();
  };
  const open = (): void => {
    if (opened || core.disabled) return;
    opened = true;
    active = selectedIndex();
    trigger.dataset.state = 'open';
    trigger.setAttribute('aria-expanded', 'true');
    el.dataset.state = 'open';
    if (floats) menu.showPopover(); else menu.hidden = false;
    place();
    render();
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    document.addEventListener('pointerdown', onOutsidePress, true);
  };
  function close(): void {
    if (!opened) return;
    opened = false;
    trigger.dataset.state = 'idle';
    trigger.setAttribute('aria-expanded', 'false');
    el.dataset.state = 'closed';
    if (floats) menu.hidePopover(); else menu.hidden = true;
    render();
    window.removeEventListener('scroll', place, true);
    window.removeEventListener('resize', place);
    document.removeEventListener('pointerdown', onOutsidePress, true);
  }
  const choose = (index: number, source: ChangeSource): void => {
    const item = items[index]!;
    if (source === 'keyboard') sound.play('tap-down');
    sound.play('tap-up', { delay: source === 'keyboard' ? KEYBOARD_RELEASE_MS : 0 });
    close();
    if (item.value === core.value) return;
    core.value = item.value;
    render();
    core.emit(source, true);
  };
  const moveActive = (index: number): void => {
    active = (index + items.length) % items.length;
    render();
    optionEls[active]!.scrollIntoView({ block: 'nearest' });
  };
  const onTriggerClick = (event: MouseEvent): void => {
    if (core.disabled) return;
    if (event.detail === 0) sound.play('tap-down');
    sound.play('tap-up', { delay: event.detail === 0 ? KEYBOARD_RELEASE_MS : 0 });
    if (opened) close(); else open();
  };
  const onKey = (event: KeyboardEvent): void => {
    if (core.disabled) return;
    const key = event.key;
    if (!opened) {
      if (key === 'ArrowDown' || key === 'ArrowUp') { event.preventDefault(); open(); }
      return;
    }
    if (key === 'ArrowDown') { event.preventDefault(); moveActive(active + 1); }
    else if (key === 'ArrowUp') { event.preventDefault(); moveActive(active - 1); }
    else if (key === 'Home') { event.preventDefault(); moveActive(0); }
    else if (key === 'End') { event.preventDefault(); moveActive(items.length - 1); }
    else if (key === 'Enter' || key === ' ') { event.preventDefault(); choose(active, 'keyboard'); }
    else if (key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); }
    else if (key === 'Tab') close();
    else if (key.length === 1) {
      const match = items.findIndex((item) => item.label.toLowerCase().startsWith(key.toLowerCase()));
      if (match >= 0) moveActive(match);
    }
  };
  const optionAt = (event: Event): number => optionEls.indexOf((event.target as Element).closest('.tacto-dropdown__option') as HTMLDivElement);
  const onMenuPress = (event: PointerEvent): void => { event.preventDefault(); };
  const onMenuHover = (event: PointerEvent): void => {
    const index = optionAt(event);
    if (index >= 0 && index !== active) { active = index; render(); }
  };
  const onMenuClick = (event: MouseEvent): void => {
    const index = optionAt(event);
    if (index >= 0) choose(index, 'pointer');
  };
  trigger.addEventListener('click', onTriggerClick);
  trigger.addEventListener('keydown', onKey);
  trigger.addEventListener('blur', close);
  menu.addEventListener('pointerdown', onMenuPress);
  menu.addEventListener('pointermove', onMenuHover);
  menu.addEventListener('click', onMenuClick);
  const trackers = [trigger, ...optionEls].map((part) => trackPress(part, (pressed) => { if (pressed && !core.disabled) sound.play('tap-down'); }));
  core.addCleanup(() => {
    close();
    trackers.forEach((stop) => stop());
    trigger.removeEventListener('click', onTriggerClick);
    trigger.removeEventListener('keydown', onKey);
    trigger.removeEventListener('blur', close);
    menu.removeEventListener('pointerdown', onMenuPress);
    menu.removeEventListener('pointermove', onMenuHover);
    menu.removeEventListener('click', onMenuClick);
  });
  el.dataset.state = 'closed';
  render();

  const control = exposeControl({
    el, core, render, normalise: known,
    applyDisabled: (disabled) => { el.removeAttribute('tabindex'); if (disabled) close(); trigger.disabled = disabled; },
  });
  if (options.disabled) control.setDisabled(true);
  return Object.assign(control, { open, close, isOpen: () => opened, trigger, menu });
}
