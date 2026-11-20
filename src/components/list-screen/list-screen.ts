import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span, svgFromMarkup } from '../../core/dom.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';

export type ListStatIcon = 'reply' | 'repost' | 'like' | 'save' | 'view' | 'more';
export type ListScreenGlass = 'oled' | 'lcd';
export type ListScreenDensity = 'comfort' | 'compact' | 'focus';

export interface ListStat {
  readonly icon: ListStatIcon;
  readonly value?: string | number;
  readonly on?: boolean;
}

export interface ListItem {
  readonly title: string;
  readonly meta?: string;
  readonly text?: string;
  readonly glyph?: string;
  readonly stats?: ReadonlyArray<ListStat>;
  readonly thumb?: number;
  readonly flag?: boolean;
}

export type ListToolIcon = 'search' | 'plus' | 'more';

export interface ListTool {
  readonly icon: ListToolIcon;
  readonly label: string;
  readonly onPress: () => void;
}

export interface ListAsideItem {
  readonly title: string;
  readonly meta?: string;
  readonly glyph?: string;
  readonly action?: string;
  readonly on?: boolean;
}

export interface ListAside {
  readonly title?: string;
  readonly meter?: ReadonlyArray<number>;
  readonly items?: ReadonlyArray<ListAsideItem>;
  readonly onPick?: (index: number) => void;
  readonly onAction?: (index: number) => void;
}

export interface ListScreenOptions extends ControlOptions<number> {
  readonly tools?: ReadonlyArray<ListTool>;
  readonly asides?: ReadonlyArray<ListAside>;
  readonly items?: ReadonlyArray<ListItem>;
  readonly tabs?: ReadonlyArray<string>;
  readonly tab?: number;
  readonly title?: string;
  readonly status?: string;
  readonly empty?: string;
  readonly glass?: ListScreenGlass;
  readonly density?: ListScreenDensity;
  readonly scale?: number;
  readonly frame?: boolean;
  readonly brand?: string;
  readonly softkeys?: ReadonlyArray<string>;
  readonly gauge?: boolean;
  readonly onTab?: (tab: number) => void;
  readonly onOpen?: (index: number) => void;
  readonly onSubmit?: (text: string) => void;
}

export type ListScreenControl = TactoControl<number> & {
  readonly glass: HTMLElement;
  readonly tab: number;
  readonly editing: boolean;
  setItems(items: ReadonlyArray<ListItem>, cursor?: number): void;
  setAside(index: number, aside: ListAside): void;
  patch(index: number, change: Partial<ListItem>): void;
  setTab(tab: number): void;
  setTitle(title: string): void;
  setStatus(status: string): void;
  setDensity(density: ListScreenDensity): void;
  step(delta: number, source?: ChangeSource): void;
  edit(placeholder?: string): void;
  text(): string;
  setText(text: string): void;
  closeEditor(): void;
  setSoftkeys(labels: ReadonlyArray<string>, lit?: ReadonlyArray<number>): void;
};

const STAT_GLYPHS: Record<ListStatIcon, string> = {
  reply: '<path d="M3.2 3.5h9.6a1 1 0 0 1 1 1v5.6a1 1 0 0 1-1 1H7.6L5 13.2v-2.1H3.2a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1z"/>',
  repost: '<path d="M4 9.4V6.6a1.6 1.6 0 0 1 1.6-1.6h6"/><path d="M10 3.2l1.8 1.8L10 6.8"/><path d="M12 6.6v2.8a1.6 1.6 0 0 1-1.6 1.6h-6"/><path d="M6 12.8L4.2 11 6 9.2"/>',
  like: '<path d="M8 13s-5-2.9-5-6.2A2.7 2.7 0 0 1 8 5.4a2.7 2.7 0 0 1 5 1.4C13 10.1 8 13 8 13z"/>',
  save: '<path d="M4.6 2.8h6.8v10.6L8 10.8l-3.4 2.6z"/>',
  view: '<path d="M2.5 12.5v-3M6.2 12.5v-6M9.8 12.5v-4M13.5 12.5v-8"/>',
  more: '<path d="M3.4 8h.01M8 8h.01M12.6 8h.01"/>',
};
const STAT_NAMES: Record<ListStatIcon, string> = { reply: 'replies', repost: 'reposts', like: 'likes', save: 'saved', view: 'views', more: 'more' };
const TOOL_GLYPHS: Record<ListToolIcon, string> = {
  search: '<circle cx="7" cy="7" r="4.2"/><path d="M10.2 10.2l3.3 3.3"/>',
  plus: '<rect x="2.5" y="2.5" width="11" height="11" rx="2.4"/><path d="M8 5.4v5.2M5.4 8h5.2"/>',
  more: '<circle class="tacto-list-screen__solid" cx="3.5" cy="8" r="1"/><circle class="tacto-list-screen__solid" cx="8" cy="8" r="1"/><circle class="tacto-list-screen__solid" cx="12.5" cy="8" r="1"/>',
};
const THUMB_KINDS = 4;
const THUMB_ANGLES = [24, 78, 132, 206, 258, 312];
let listScreenCount = 0;

export function createListScreen(options: ListScreenOptions = {}): ListScreenControl {
  listScreenCount += 1;
  const idBase = `tacto-list-screen-${listScreenCount}`;
  let items: ListItem[] = [...(options.items ?? [])];
  let tab = options.tab ?? 0;
  const clamp = (index: number): number => (items.length ? Math.min(items.length - 1, Math.max(0, Math.round(index))) : 0);

  const el = h('div', undefined, { role: 'group' });
  applyBase(el, 'tacto-list-screen', { label: options.label ?? options.title ?? 'Screen', className: options.className });
  el.dataset.glass = options.glass ?? 'oled';
  el.dataset.density = options.density ?? 'comfort';
  if (options.frame) el.dataset.frame = '';
  if (options.scale) el.style.setProperty('--tacto-list-screen-zoom', String(options.scale));
  const tabs = (options.tabs ?? []).map((name, index) => h('button', 'tacto-list-screen__tab', { type: 'button', role: 'tab', 'data-tab': index }, [name]));
  const title = span('tacto-list-screen__title', [options.title ?? '']);
  const status = span('tacto-list-screen__status', [options.status ?? '']);
  const tools = (options.tools ?? []).map((tool, index) => h('button', 'tacto-list-screen__tool', { type: 'button', 'aria-label': tool.label, 'data-tool': index }, [svgFromMarkup('0 0 16 16', TOOL_GLYPHS[tool.icon])]));
  const head = h('div', 'tacto-list-screen__head', undefined, [...(options.brand ? [span('tacto-list-screen__brand', [options.brand])] : []), ...(tabs.length ? [h('div', 'tacto-list-screen__tabs', { role: 'tablist' }, tabs)] : []), title, status, ...(tools.length ? [h('div', 'tacto-list-screen__tools', undefined, tools)] : [])]);
  const showHead = (): void => { head.dataset.shows = tabs.length && !title.textContent ? 'tabs' : 'title'; };
  showHead();
  const input = h('input', 'tacto-list-screen__input', { type: 'text', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Write' });
  const editor = h('div', 'tacto-list-screen__editor', { hidden: '' }, [span('tacto-list-screen__caret'), input]);
  const body = h('div', 'tacto-list-screen__body', { role: 'listbox', tabindex: '0', 'aria-label': options.label ?? options.title ?? 'Items' });
  const empty = h('p', 'tacto-list-screen__empty', undefined, [options.empty ?? 'Nothing here']);
  let asides: ListAside[] = [...(options.asides ?? [])];
  const renderAside = (aside: ListAside, index: number): HTMLElement => {
    const parts: HTMLElement[] = [];
    if (aside.meter) parts.push(h('div', 'tacto-list-screen__meter', { 'aria-hidden': 'true' }, aside.meter.map((level) => { const bar = span('tacto-list-screen__bar'); bar.style.setProperty('--tacto-list-screen-level', String(Math.min(1, Math.max(0.04, level)))); return bar; })));
    if (aside.title) parts.push(h('h4', 'tacto-list-screen__heading', undefined, [aside.title]));
    (aside.items ?? []).forEach((item, itemIndex) => {
      const pick = h('button', 'tacto-list-screen__pick', { type: 'button', 'data-item': itemIndex }, [
        ...(item.glyph === undefined ? [] : [span('tacto-list-screen__glyph', [item.glyph])]),
        span('tacto-list-screen__pick-text', [span('tacto-list-screen__name', [item.title]), ...(item.meta ? [span('tacto-list-screen__meta', [item.meta])] : [])]),
      ]);
      const cells: HTMLElement[] = [pick];
      if (item.action) {
        const action = h('button', 'tacto-list-screen__action', { type: 'button', 'data-item': itemIndex, 'aria-pressed': String(!!item.on) }, [item.action]);
        if (item.on) action.dataset.state = 'on';
        cells.push(action);
      }
      parts.push(h('div', 'tacto-list-screen__entry', undefined, cells));
    });
    return h('section', 'tacto-list-screen__panel', { 'data-aside': index }, parts);
  };
  const side = h('div', 'tacto-list-screen__aside', undefined, asides.map(renderAside));
  const gaugeThumb = span('tacto-list-screen__gauge-thumb');
  const gauge = h('span', 'tacto-list-screen__gauge', { 'aria-hidden': 'true' }, [gaugeThumb]);
  const main = h('div', 'tacto-list-screen__main-column', undefined, [editor, body, ...(options.gauge ? [gauge] : [])]);
  const softkeys = h('div', 'tacto-list-screen__softkeys', { 'aria-hidden': 'true' });
  const setSoftkeys = (labels: ReadonlyArray<string>, lit: ReadonlyArray<number> = []): void => {
    softkeys.style.setProperty('--tacto-list-screen-keys', String(Math.max(1, labels.length)));
    softkeys.replaceChildren(...labels.map((label, index) => {
      const cell = span('tacto-list-screen__softkey', [label]);
      cell.dataset.state = !label ? 'empty' : lit.includes(index) ? 'on' : 'off';
      return cell;
    }));
  };
  const glass = h('div', 'tacto-list-screen__glass', undefined, [head, main, ...(asides.length ? [side] : []), ...(options.softkeys ? [softkeys] : []), span('tacto-list-screen__sheen')]);
  if (asides.length) el.dataset.columns = '2';
  if (options.softkeys) { el.dataset.softkeys = ''; setSoftkeys(options.softkeys); }
  el.append(glass);

  const core = createCore<number>(el, clamp(options.value ?? 0), options.onChange);
  const sound = controlSound(options.sound, el);

  const renderStat = (stat: ListStat): HTMLElement => {
    const cell = span('tacto-list-screen__stat', [svgFromMarkup('0 0 16 16', STAT_GLYPHS[stat.icon]), ...(stat.value === undefined ? [] : [String(stat.value)])]);
    cell.dataset.icon = stat.icon;
    if (stat.on) cell.dataset.state = 'on';
    cell.setAttribute('aria-label', `${stat.value ?? ''} ${STAT_NAMES[stat.icon]}`.trim());
    return cell;
  };
  const renderRow = (item: ListItem, index: number): HTMLElement => {
    const lines: HTMLElement[] = [h('div', 'tacto-list-screen__line', undefined, [span('tacto-list-screen__name', [item.title]), ...(item.meta ? [span('tacto-list-screen__meta', [item.meta])] : [])])];
    if (item.text) lines.push(h('p', 'tacto-list-screen__text', undefined, [item.text]));
    if (item.stats?.length) lines.push(h('div', 'tacto-list-screen__stats', undefined, item.stats.map(renderStat)));
    const row = h('div', 'tacto-list-screen__row', { role: 'option', id: `${idBase}-row-${index}`, 'data-index': index }, [
      ...(item.glyph === undefined ? [] : [span('tacto-list-screen__glyph', [item.glyph])]),
      h('div', 'tacto-list-screen__main', undefined, lines),
      ...(item.thumb === undefined ? [] : [span('tacto-list-screen__thumb')]),
    ]);
    if (item.flag) row.dataset.flag = '';
    if (item.thumb !== undefined) {
      row.dataset.thumb = String(Math.abs(item.thumb) % THUMB_KINDS);
      row.style.setProperty('--tacto-list-screen-angle', `${THUMB_ANGLES[Math.abs(item.thumb) % THUMB_ANGLES.length]}deg`);
      row.style.setProperty('--tacto-list-screen-spot', `${18 + (Math.abs(item.thumb) * 37) % 64}%`);
    }
    return row;
  };
  const showCursor = (reveal: boolean): void => {
    const rows = [...body.querySelectorAll<HTMLElement>('.tacto-list-screen__row')];
    rows.forEach((row, index) => {
      const current = index === core.value;
      row.dataset.state = current ? 'current' : 'idle';
      row.setAttribute('aria-selected', String(current));
    });
    const current = rows[core.value];
    gauge.style.setProperty('--tacto-list-screen-share', String(1 / Math.max(1, rows.length)));
    gauge.style.setProperty('--tacto-list-screen-at', String(rows.length > 1 ? core.value / (rows.length - 1) : 0));
    gauge.toggleAttribute('hidden', rows.length < 2);
    if (current) body.setAttribute('aria-activedescendant', current.id);
    else body.removeAttribute('aria-activedescendant');
    if (!current || !reveal) return;
    const top = current.offsetTop - body.offsetTop;
    if (top < body.scrollTop) body.scrollTop = top;
    else if (top + current.offsetHeight > body.scrollTop + body.clientHeight) body.scrollTop = top + current.offsetHeight - body.clientHeight;
  };
  const renderRows = (): void => {
    body.replaceChildren(...(items.length ? items.map(renderRow) : [empty]));
    showCursor(true);
  };
  const renderTabs = (): void => {
    tabs.forEach((button, index) => {
      const selected = index === tab;
      button.dataset.state = selected ? 'selected' : 'idle';
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = -1;
    });
  };
  const move = (index: number, source: ChangeSource): void => {
    const next = clamp(index);
    if (core.disabled || next === core.value) return;
    core.value = next;
    if (source !== 'api') sound.play('ruler-tick');
    showCursor(true);
    core.emit(source, true);
  };
  const closeEditor = (): void => { editor.hidden = true; input.value = ''; el.removeAttribute('data-editing'); };

  const onRowClick = (event: MouseEvent): void => {
    const row = (event.target as Element).closest<HTMLElement>('.tacto-list-screen__row');
    if (!row) return;
    const index = Number(row.dataset.index);
    if (index === core.value && !core.disabled) { sound.play('tap-up'); options.onOpen?.(index); }
    else move(index, 'pointer');
  };
  const onBodyKey = (event: KeyboardEvent): void => {
    const steps: Record<string, number> = { ArrowDown: 1, ArrowUp: -1, PageDown: 3, PageUp: -3 };
    if (event.key in steps) { event.preventDefault(); move(core.value + steps[event.key]!, 'keyboard'); }
    else if (event.key === 'Home') { event.preventDefault(); move(0, 'keyboard'); }
    else if (event.key === 'End') { event.preventDefault(); move(items.length - 1, 'keyboard'); }
    else if (event.key === 'Enter' && items.length && !core.disabled) { event.preventDefault(); sound.play('tap-up'); options.onOpen?.(core.value); }
  };
  const onTabClick = (event: MouseEvent): void => {
    const button = (event.target as Element).closest<HTMLButtonElement>('.tacto-list-screen__tab');
    if (!button || core.disabled) return;
    const next = Number(button.dataset.tab);
    sound.play('tap-up');
    if (next === tab) return;
    tab = next;
    renderTabs();
    options.onTab?.(tab);
  };
  const onInputKey = (event: KeyboardEvent): void => {
    if (event.key === 'Enter') { event.preventDefault(); options.onSubmit?.(input.value.trim()); }
    else if (event.key === 'Escape') { event.preventDefault(); closeEditor(); body.focus(); }
  };
  const onToolClick = (event: MouseEvent): void => {
    const button = (event.target as Element).closest<HTMLButtonElement>('.tacto-list-screen__tool');
    if (!button || core.disabled) return;
    sound.play('tap-up');
    options.tools?.[Number(button.dataset.tool)]?.onPress();
  };
  const onAsideClick = (event: MouseEvent): void => {
    const target = (event.target as Element).closest<HTMLButtonElement>('.tacto-list-screen__pick, .tacto-list-screen__action');
    const panel = target?.closest<HTMLElement>('.tacto-list-screen__panel');
    if (!target || !panel || core.disabled) return;
    const aside = asides[Number(panel.dataset.aside)];
    const index = Number(target.dataset.item);
    sound.play('tap-up');
    if (target.classList.contains('tacto-list-screen__action')) aside?.onAction?.(index);
    else aside?.onPick?.(index);
  };
  head.addEventListener('click', onToolClick);
  side.addEventListener('click', onAsideClick);
  body.addEventListener('click', onRowClick);
  body.addEventListener('keydown', onBodyKey);
  head.addEventListener('click', onTabClick);
  input.addEventListener('keydown', onInputKey);
  core.addCleanup(() => {
    body.removeEventListener('click', onRowClick);
    body.removeEventListener('keydown', onBodyKey);
    head.removeEventListener('click', onTabClick);
    head.removeEventListener('click', onToolClick);
    side.removeEventListener('click', onAsideClick);
    input.removeEventListener('keydown', onInputKey);
  });
  renderTabs();
  renderRows();

  const control = exposeControl({
    el, core,
    render: () => showCursor(true),
    normalise: clamp,
    applyDisabled: (disabled) => { el.removeAttribute('tabindex'); body.tabIndex = disabled ? -1 : 0; tabs.forEach((button) => { button.disabled = disabled; }); tools.forEach((button) => { button.disabled = disabled; }); input.disabled = disabled; },
  });
  if (options.disabled) control.setDisabled(true);
  const live = Object.defineProperties(control, {
    tab: { get: () => tab, enumerable: true },
    editing: { get: () => !editor.hidden, enumerable: true },
  }) as typeof control & { readonly tab: number; readonly editing: boolean };
  return Object.assign(live, {
    glass,
    setItems: (next: ReadonlyArray<ListItem>, cursor?: number) => {
      items = [...next];
      core.value = clamp(cursor ?? core.value);
      renderRows();
    },
    setAside: (index: number, aside: ListAside) => {
      if (!asides[index]) return;
      asides[index] = aside;
      side.children[index]?.replaceWith(renderAside(aside, index));
    },
    patch: (index: number, change: Partial<ListItem>) => {
      const current = items[index];
      if (!current) return;
      items[index] = { ...current, ...change };
      const row = body.querySelector<HTMLElement>(`[data-index="${index}"]`);
      if (row) row.replaceWith(renderRow(items[index]!, index));
      showCursor(false);
    },
    setTab: (next: number) => { tab = Math.min(Math.max(0, tabs.length - 1), Math.max(0, next)); renderTabs(); },
    setTitle: (next: string) => { title.textContent = next; showHead(); },
    setStatus: (next: string) => { status.textContent = next; },
    setDensity: (next: ListScreenDensity) => { el.dataset.density = next; showCursor(true); },
    step: (delta: number, source: ChangeSource = 'api') => move(core.value + delta, source),
    edit: (placeholder = '') => { editor.hidden = false; input.placeholder = placeholder; el.dataset.editing = ''; input.focus({ preventScroll: true }); },
    text: () => input.value.trim(),
    setText: (next: string) => { input.value = next; },
    closeEditor,
    setSoftkeys,
  });
}
