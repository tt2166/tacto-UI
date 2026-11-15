import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span } from '../../core/dom.js';
import { focusQuietly } from '../../core/focus.js';
import { trackPress } from '../../core/pointer.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';

export interface SideTabItem {
  readonly value: string;
  readonly label: string;
  readonly text?: string;
  readonly panel?: HTMLElement;
}

export interface SideTabsOptions extends ControlOptions<string> {
  readonly items: ReadonlyArray<SideTabItem>;
}

export type SideTabsControl = TactoControl<string>;

let sideTabsCount = 0;

export function createSideTabs(options: SideTabsOptions): SideTabsControl {
  const items = options.items;
  if (!items.length) throw new Error('tacto-ui: createSideTabs needs at least one item');
  sideTabsCount += 1;
  const idBase = `tacto-side-tabs-${sideTabsCount}`;
  const known = (value: string): string => (items.some((item) => item.value === value) ? value : items[0]!.value);
  const tabs = items.map((item, index) => h('button', 'tacto-side-tabs__tab', { type: 'button', role: 'tab', id: `${idBase}-tab-${index}`, 'aria-controls': `${idBase}-panel-${index}`, 'data-value': item.value }, [span('tacto-side-tabs__text', [item.label])]));
  const panels = items.map((item, index) => h('div', 'tacto-side-tabs__panel', { role: 'tabpanel', id: `${idBase}-panel-${index}`, 'aria-labelledby': `${idBase}-tab-${index}`, tabindex: 0 }, item.panel ? [item.panel] : [item.text ?? '']));
  const el = h('div', undefined, undefined, [h('div', 'tacto-side-tabs__rail', undefined, [h('div', 'tacto-side-tabs__list', { role: 'tablist', 'aria-orientation': 'vertical', 'aria-label': options.label ?? 'Sections' }, tabs)]), h('div', 'tacto-side-tabs__page', undefined, panels)]);
  applyBase(el, 'tacto-side-tabs', { className: options.className });
  const core = createCore<string>(el, known(options.value ?? items[0]!.value), options.onChange);
  const sound = controlSound(options.sound, el);
  const render = (): void => {
    tabs.forEach((tab, index) => {
      const on = tab.dataset.value === core.value;
      tab.dataset.state = on ? 'on' : 'off';
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      panels[index]!.hidden = !on;
    });
  };
  const choose = (value: string, source: ChangeSource): void => {
    if (core.disabled || value === core.value) return;
    core.value = value;
    sound.play('tap-up');
    render();
    core.emit(source, true);
  };
  const tabOf = (event: Event): HTMLButtonElement | null => (event.target as Element).closest<HTMLButtonElement>('.tacto-side-tabs__tab');
  const onPointerDown = (event: PointerEvent): void => {
    const tab = tabOf(event);
    if (!tab) return;
    event.preventDefault();
    focusQuietly(tab);
  };
  const onClick = (event: MouseEvent): void => {
    const tab = tabOf(event);
    if (tab?.dataset.value) choose(tab.dataset.value, event.detail === 0 ? 'keyboard' : 'pointer');
  };
  const onKey = (event: KeyboardEvent): void => {
    const tab = tabOf(event);
    if (!tab) return;
    const at = tabs.indexOf(tab);
    const next = event.key === 'ArrowDown' ? at + 1 : event.key === 'ArrowUp' ? at - 1 : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : -1;
    const target = tabs[(next + tabs.length) % tabs.length];
    if (next < 0 && event.key !== 'ArrowUp' || !target) return;
    event.preventDefault();
    sound.play('tap-down');
    choose(target.dataset.value ?? '', 'keyboard');
    target.focus();
  };
  const trackers = tabs.map((tab) => trackPress(tab, (pressed) => { if (pressed && !core.disabled) sound.play('tap-down'); }));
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
  const control = exposeControl({ el, core, render, normalise: known, applyDisabled: (disabled) => { el.removeAttribute('tabindex'); tabs.forEach((tab) => { tab.disabled = disabled; }); } });
  if (options.disabled) control.setDisabled(true);
  return control;
}
