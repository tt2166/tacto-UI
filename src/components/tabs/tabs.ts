import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h } from '../../core/dom.js';
import { trackPress } from '../../core/pointer.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';

export interface TabItem {
  readonly value: string;
  readonly label: string;
  readonly panel?: HTMLElement;
}

export type TabsVariant = 'keys' | 'pill';

export interface TabsOptions extends ControlOptions<string> {
  readonly items: ReadonlyArray<TabItem>;
  readonly size?: number;
  readonly variant?: TabsVariant;
}

export type TabsControl = TactoControl<string> & {
  readonly tabs: ReadonlyArray<HTMLButtonElement>;
};

const KEYBOARD_RELEASE_MS = 45;
let tabsCount = 0;

export function createTabs(options: TabsOptions): TabsControl {
  const items = options.items;
  if (!items.length) throw new Error('tacto-ui: createTabs needs at least one item');
  const known = (value: string): string => (items.some((item) => item.value === value) ? value : items[0]!.value);
  tabsCount += 1;
  const idBase = `tacto-tabs-${tabsCount}`;
  const el = h('div', undefined, { role: 'tablist' });
  applyBase(el, 'tacto-tabs', { label: options.label ?? 'Tabs', className: options.className });
  if (options.variant === 'pill') el.dataset.variant = 'pill';
  if (options.size) el.style.setProperty('--tacto-tabs-h', `${options.size}px`);
  const tabs = items.map((item, index) => h('button', 'tacto-tabs__key', { type: 'button', role: 'tab', id: `${idBase}-tab-${index}`, 'data-value': item.value }, [h('span', 'tacto-tabs__text', { 'data-label': item.label }, [item.label])]));
  el.append(h('div', 'tacto-tabs__well', undefined, tabs));
  items.forEach((item, index) => {
    if (!item.panel) return;
    if (!item.panel.id) item.panel.id = `${idBase}-panel-${index}`;
    item.panel.setAttribute('role', 'tabpanel');
    item.panel.setAttribute('aria-labelledby', tabs[index]!.id);
    tabs[index]!.setAttribute('aria-controls', item.panel.id);
  });

  const core = createCore<string>(el, known(options.value ?? items[0]!.value), options.onChange);
  const sound = controlSound(options.sound, el);
  const render = (): void => {
    tabs.forEach((tab, index) => {
      const item = items[index]!;
      const selected = item.value === core.value;
      tab.setAttribute('aria-selected', String(selected));
      tab.dataset.state = selected ? 'selected' : 'idle';
      tab.tabIndex = selected && !core.disabled ? 0 : -1;
      if (item.panel) item.panel.hidden = !selected;
    });
    el.dataset.value = core.value;
  };
  const pick = (index: number, source: ChangeSource, focus: boolean): void => {
    if (core.disabled) return;
    const wrapped = (index + items.length) % items.length;
    const item = items[wrapped]!;
    if (focus) tabs[wrapped]!.focus();
    if (source === 'keyboard') sound.play('tap-down');
    sound.play('tap-up', { delay: source === 'keyboard' ? KEYBOARD_RELEASE_MS : 0 });
    if (item.value === core.value) return;
    core.value = item.value;
    render();
    core.emit(source, true);
  };
  const onClick = (event: MouseEvent): void => {
    const index = tabs.indexOf((event.target as Element).closest('.tacto-tabs__key') as HTMLButtonElement);
    if (index >= 0) pick(index, event.detail === 0 ? 'keyboard' : 'pointer', false);
  };
  const onKey = (event: KeyboardEvent): void => {
    const current = items.findIndex((item) => item.value === core.value);
    if (event.key === 'ArrowRight') { event.preventDefault(); pick(current + 1, 'keyboard', true); }
    else if (event.key === 'ArrowLeft') { event.preventDefault(); pick(current - 1, 'keyboard', true); }
    else if (event.key === 'Home') { event.preventDefault(); pick(0, 'keyboard', true); }
    else if (event.key === 'End') { event.preventDefault(); pick(items.length - 1, 'keyboard', true); }
  };
  el.addEventListener('click', onClick);
  el.addEventListener('keydown', onKey);
  const trackers = tabs.map((tab) => trackPress(tab, (pressed) => { if (pressed && !core.disabled) sound.play('tap-down'); }));
  core.addCleanup(() => { trackers.forEach((stop) => stop()); el.removeEventListener('click', onClick); el.removeEventListener('keydown', onKey); });
  render();

  const control = exposeControl({
    el, core, render, normalise: known,
    applyDisabled: (disabled) => { el.removeAttribute('tabindex'); tabs.forEach((tab) => { tab.disabled = disabled; }); render(); },
  });
  if (options.disabled) control.setDisabled(true);
  return Object.assign(control, { tabs });
}
