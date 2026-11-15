import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span, svgFromMarkup } from '../../core/dom.js';
import { controlSound } from '../../core/sound/control-sound.js';
import { playTyping } from '../../core/sound/typing.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';

export type ListStatIcon = 'reply' | 'repost' | 'like' | 'save' | 'view' | 'share' | 'more';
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
  readonly verified?: boolean;
  readonly note?: string;
  readonly noteAction?: string;
  readonly media?: ListMedia;
  readonly quote?: ListQuote;
}

export interface ListMedia {
  readonly kind?: number;
  readonly badge?: string;
  readonly muted?: boolean;
}

export interface ListQuote {
  readonly title: string;
  readonly meta?: string;
  readonly text: string;
  readonly glyph?: string;
  readonly verified?: boolean;
}

export type ListToolIcon = 'search' | 'plus' | 'more' | 'close' | 'image' | 'gif' | 'spark' | 'poll' | 'smile' | 'schedule' | 'place' | 'flag';

export interface ListComposer {
  readonly placeholder: string;
  readonly submit: string;
  readonly glyph?: string;
  readonly tools?: ReadonlyArray<ListTool>;
}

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
  readonly over?: string;
  readonly stack?: ReadonlyArray<string>;
  readonly more?: boolean;
}

export interface ListAsideButton {
  readonly label: string;
  readonly on?: boolean;
}

export interface ListAside {
  readonly title?: string;
  readonly search?: string;
  readonly text?: string;
  readonly button?: ListAsideButton;
  readonly close?: boolean;
  readonly card?: boolean;
  readonly onSearch?: (text: string) => void;
  readonly onButton?: () => void;
  readonly onClose?: () => void;
  readonly onMore?: (index: number, target: HTMLElement) => void;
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
  readonly onTab?: (tab: number) => void;
  readonly onOpen?: (index: number) => void;
  readonly onSubmit?: (text: string) => void;
  readonly composer?: ListComposer;
  readonly onPost?: (text: string) => void;
  readonly onStat?: (index: number, icon: ListStatIcon, target: HTMLElement) => void;
  readonly onNote?: (index: number) => void;
  readonly onMedia?: (index: number) => void;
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
  showComposer(shown: boolean): void;
  focusComposer(): void;
  composeText(): string;
  setComposeText(text: string): void;
  post(): void;
};

const STAT_GLYPHS: Record<ListStatIcon, string> = {
  reply: '<path d="M3.2 3.5h9.6a1 1 0 0 1 1 1v5.6a1 1 0 0 1-1 1H7.6L5 13.2v-2.1H3.2a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1z"/>',
  repost: '<path d="M4 9.4V6.6a1.6 1.6 0 0 1 1.6-1.6h6"/><path d="M10 3.2l1.8 1.8L10 6.8"/><path d="M12 6.6v2.8a1.6 1.6 0 0 1-1.6 1.6h-6"/><path d="M6 12.8L4.2 11 6 9.2"/>',
  like: '<path d="M8 13s-5-2.9-5-6.2A2.7 2.7 0 0 1 8 5.4a2.7 2.7 0 0 1 5 1.4C13 10.1 8 13 8 13z"/>',
  save: '<path d="M4.6 2.8h6.8v10.6L8 10.8l-3.4 2.6z"/>',
  view: '<path d="M2.5 12.5v-3M6.2 12.5v-6M9.8 12.5v-4M13.5 12.5v-8"/>',
  share: '<path d="M8 10V2.8M5.4 5.2L8 2.6l2.6 2.6M3.5 9.5v2.6a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1V9.5"/>',
  more: '<path d="M3.4 8h.01M8 8h.01M12.6 8h.01"/>',
};
const STAT_NAMES: Record<ListStatIcon, string> = { reply: 'replies', repost: 'reposts', like: 'likes', save: 'saved', view: 'views', share: 'share', more: 'more' };
const VERIFIED_GLYPH = '<path class="tacto-list-screen__solid" d="M8 1.6l1.5 1.2 1.9-.1.6 1.8 1.6 1-.6 1.8.6 1.8-1.6 1-.6 1.8-1.9-.1L8 14.4l-1.5-1.2-1.9.1-.6-1.8-1.6-1 .6-1.8-.6-1.8 1.6-1 .6-1.8 1.9.1z"/><path class="tacto-list-screen__cut" d="M5.6 8.2l1.7 1.7 3.2-3.5"/>';
const MUTED_GLYPH = '<path d="M3 6.4h2.2L8 4v8L5.2 9.6H3z"/><path d="M10.4 6.4l3 3.2M13.4 6.4l-3 3.2"/>';
const SOUNDING_GLYPH = '<path d="M3 6.4h2.2L8 4v8L5.2 9.6H3z"/><path d="M10.4 6a3 3 0 0 1 0 4M12.2 4.4a5.2 5.2 0 0 1 0 7.2"/>';
const THUMB_KINDS = 4;
const THUMB_ANGLES = [24, 78, 132, 206, 258, 312];
const TOOL_GLYPHS: Record<ListToolIcon, string> = {
  search: '<circle cx="7" cy="7" r="4.2"/><path d="M10.2 10.2l3.3 3.3"/>',
  plus: '<rect x="2.5" y="2.5" width="11" height="11" rx="2.4"/><path d="M8 5.4v5.2M5.4 8h5.2"/>',
  more: '<circle class="tacto-list-screen__solid" cx="3.5" cy="8" r="1"/><circle class="tacto-list-screen__solid" cx="8" cy="8" r="1"/><circle class="tacto-list-screen__solid" cx="12.5" cy="8" r="1"/>',
  close: '<path d="M4 4l8 8M12 4l-8 8"/>',
  image: '<rect x="2.5" y="3" width="11" height="10" rx="2"/><circle cx="6" cy="6.6" r="1"/><path d="M3 11.5l3.2-3 2.3 2 2-1.8 2.8 2.6"/>',
  gif: '<rect x="2.5" y="4" width="11" height="8" rx="2"/><path d="M7 7H5.6a.8.8 0 0 0-.8.8v.4a.8.8 0 0 0 .8.8H7V8.6M8.6 6.9v2.2M10.2 9.1V6.9h1.3M10.2 8.1h1"/>',
  spark: '<path d="M8 2.5l1.3 4.2 4.2 1.3-4.2 1.3L8 13.5 6.7 9.3 2.5 8l4.2-1.3z"/>',
  poll: '<path d="M3 4.5h6M3 8h10M3 11.5h4"/>',
  smile: '<circle cx="8" cy="8" r="5.5"/><path d="M5.8 9.4a2.6 2.6 0 0 0 4.4 0M6.2 6.6h.01M9.8 6.6h.01"/>',
  schedule: '<circle cx="8" cy="8.4" r="5"/><path d="M8 5.6v3l1.9 1.2M5.4 2.6h5.2"/>',
  place: '<path d="M8 14s4.2-3.9 4.2-7.3a4.2 4.2 0 0 0-8.4 0C3.8 10.1 8 14 8 14z"/><circle cx="8" cy="6.7" r="1.5"/>',
  flag: '<path d="M4 13.5v-11M4 3.2h8l-1.8 2.9L12 9H4"/>',
};
const toolButton = (tool: ListTool, index: number, slot: string): HTMLButtonElement => h('button', 'tacto-list-screen__tool', { type: 'button', 'aria-label': tool.label, [slot]: index }, [svgFromMarkup('0 0 16 16', TOOL_GLYPHS[tool.icon])]);
const verifiedMark = (): SVGSVGElement => svgFromMarkup('0 0 16 16', VERIFIED_GLYPH, 'tacto-list-screen__verified');
const setThumb = (target: HTMLElement, kind: number): void => {
  target.dataset.thumb = String(Math.abs(kind) % THUMB_KINDS);
  target.style.setProperty('--tacto-list-screen-angle', `${THUMB_ANGLES[Math.abs(kind) % THUMB_ANGLES.length]}deg`);
  target.style.setProperty('--tacto-list-screen-spot', `${18 + (Math.abs(kind) * 37) % 64}%`);
};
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
  const tools = (options.tools ?? []).map((tool, index) => toolButton(tool, index, 'data-tool'));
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
    if (aside.search !== undefined) parts.push(h('label', 'tacto-list-screen__search', undefined, [svgFromMarkup('0 0 16 16', TOOL_GLYPHS.search), h('input', 'tacto-list-screen__search-input', { type: 'text', autocomplete: 'off', spellcheck: 'false', placeholder: aside.search, 'aria-label': aside.search })]));
    if (aside.title) parts.push(h('div', 'tacto-list-screen__heading-row', undefined, [h('h4', 'tacto-list-screen__heading', undefined, [aside.title]), ...(aside.close ? [h('button', 'tacto-list-screen__close', { type: 'button', 'aria-label': `Dismiss ${aside.title}` }, [svgFromMarkup('0 0 16 16', TOOL_GLYPHS.close)])] : [])]));
    if (aside.text) parts.push(h('p', 'tacto-list-screen__blurb', undefined, [aside.text]));
    if (aside.button) {
      const button = h('button', 'tacto-list-screen__action', { type: 'button', 'data-button': '', 'aria-pressed': String(!!aside.button.on) }, [aside.button.label]);
      button.dataset.variant = 'solid';
      if (aside.button.on) button.dataset.state = 'on';
      parts.push(button);
    }
    (aside.items ?? []).forEach((item, itemIndex) => {
      const meta = item.meta || item.stack ? [span('tacto-list-screen__meta', [...(item.stack ? [span('tacto-list-screen__stack', item.stack.map((initial) => span('tacto-list-screen__glyph', [initial])))] : []), item.meta ?? ''])] : [];
      const pick = h('button', 'tacto-list-screen__pick', { type: 'button', 'data-item': itemIndex }, [
        ...(item.glyph === undefined ? [] : [span('tacto-list-screen__glyph', [item.glyph])]),
        span('tacto-list-screen__pick-text', [...(item.over ? [span('tacto-list-screen__over', [item.over])] : []), span('tacto-list-screen__name', [item.title]), ...meta]),
      ]);
      const cells: HTMLElement[] = [pick];
      if (item.more) cells.push(h('button', 'tacto-list-screen__dots', { type: 'button', 'data-item': itemIndex, 'aria-label': `More about ${item.title}` }, [svgFromMarkup('0 0 16 16', TOOL_GLYPHS.more)]));
      if (item.action) {
        const action = h('button', 'tacto-list-screen__action', { type: 'button', 'data-item': itemIndex, 'aria-pressed': String(!!item.on) }, [item.action]);
        if (item.on) action.dataset.state = 'on';
        cells.push(action);
      }
      parts.push(h('div', 'tacto-list-screen__entry', undefined, cells));
    });
    const panel = h('section', 'tacto-list-screen__panel', { 'data-aside': index }, parts);
    if (aside.card) panel.dataset.variant = 'card';
    return panel;
  };
  const side = h('div', 'tacto-list-screen__aside', undefined, asides.map(renderAside));
  const composeInput = h('input', 'tacto-list-screen__compose-input', { type: 'text', autocomplete: 'off', spellcheck: 'false', placeholder: options.composer?.placeholder ?? '', 'aria-label': options.composer?.placeholder ?? 'Write' });
  const send = h('button', 'tacto-list-screen__send', { type: 'button' }, [options.composer?.submit ?? '']);
  send.disabled = true;
  const composeTools = (options.composer?.tools ?? []).map((tool, index) => toolButton(tool, index, 'data-compose-tool'));
  const composer = h('div', 'tacto-list-screen__composer', undefined, [
    ...(options.composer?.glyph === undefined ? [] : [span('tacto-list-screen__glyph', [options.composer.glyph])]),
    h('div', 'tacto-list-screen__compose-main', undefined, [composeInput, h('div', 'tacto-list-screen__compose-row', undefined, [h('div', 'tacto-list-screen__compose-tools', undefined, composeTools), send])]),
  ]);
  const main = h('div', 'tacto-list-screen__main-column', undefined, [...(options.composer ? [composer] : []), editor, body]);
  const glass = h('div', 'tacto-list-screen__glass', undefined, [head, main, ...(asides.length ? [side] : []), span('tacto-list-screen__sheen')]);
  if (asides.length) el.dataset.columns = '2';
  el.append(glass);

  const core = createCore<number>(el, clamp(options.value ?? 0), options.onChange);
  const sound = controlSound(options.sound, el);

  const renderStat = (stat: ListStat): HTMLElement => {
    const content = [svgFromMarkup('0 0 16 16', STAT_GLYPHS[stat.icon]), ...(stat.value === undefined ? [] : [String(stat.value)])];
    const cell = options.onStat ? h('button', 'tacto-list-screen__stat', { type: 'button', tabindex: -1 }, content) : span('tacto-list-screen__stat', content);
    cell.dataset.icon = stat.icon;
    if (stat.on) cell.dataset.state = 'on';
    cell.setAttribute('aria-label', `${stat.value ?? ''} ${STAT_NAMES[stat.icon]}`.trim());
    return cell;
  };
  const renderRow = (item: ListItem, index: number): HTMLElement => {
    const lines: HTMLElement[] = [h('div', 'tacto-list-screen__line', undefined, [span('tacto-list-screen__name', [item.title]), ...(item.verified ? [verifiedMark()] : []), ...(item.meta ? [span('tacto-list-screen__meta', [item.meta])] : [])])];
    if (item.note) lines.push(h('p', 'tacto-list-screen__note', undefined, [item.note, ...(item.noteAction ? [h('button', 'tacto-list-screen__link', { type: 'button', tabindex: -1 }, [item.noteAction])] : [])]));
    if (item.text) lines.push(h('p', 'tacto-list-screen__text', undefined, [item.text]));
    if (item.media) {
      const frame = h('div', 'tacto-list-screen__media', undefined, [
        span('tacto-list-screen__thumb'),
        ...(item.media.badge ? [span('tacto-list-screen__badge', [item.media.badge]), h('button', 'tacto-list-screen__mute', { type: 'button', tabindex: -1, 'aria-label': item.media.muted === false ? 'Mute' : 'Unmute' }, [svgFromMarkup('0 0 16 16', item.media.muted === false ? SOUNDING_GLYPH : MUTED_GLYPH)])] : []),
      ]);
      setThumb(frame, item.media.kind ?? 0);
      lines.push(frame);
    }
    if (item.quote) {
      lines.push(h('div', 'tacto-list-screen__quote', undefined, [
        h('div', 'tacto-list-screen__line', undefined, [...(item.quote.glyph === undefined ? [] : [span('tacto-list-screen__glyph', [item.quote.glyph])]), span('tacto-list-screen__name', [item.quote.title]), ...(item.quote.verified ? [verifiedMark()] : []), ...(item.quote.meta ? [span('tacto-list-screen__meta', [item.quote.meta])] : [])]),
        h('p', 'tacto-list-screen__text', undefined, [item.quote.text]),
      ]));
    }
    if (item.stats?.length) lines.push(h('div', 'tacto-list-screen__stats', undefined, item.stats.map(renderStat)));
    const row = h('div', 'tacto-list-screen__row', { role: 'option', id: `${idBase}-row-${index}`, 'data-index': index }, [
      ...(item.glyph === undefined ? [] : [span('tacto-list-screen__glyph', [item.glyph])]),
      h('div', 'tacto-list-screen__main', undefined, lines),
      ...(item.thumb === undefined ? [] : [span('tacto-list-screen__thumb')]),
    ]);
    if (item.flag) row.dataset.flag = '';
    if (item.thumb !== undefined) setThumb(row, item.thumb);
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
    const target = event.target as Element;
    const row = target.closest<HTMLElement>('.tacto-list-screen__row');
    if (!row) return;
    const index = Number(row.dataset.index);
    const part = target.closest<HTMLElement>('button.tacto-list-screen__stat, .tacto-list-screen__link, .tacto-list-screen__mute');
    if (part && !core.disabled) {
      if (index !== core.value) { core.value = index; showCursor(false); core.emit('pointer', true); }
      sound.play('tap-up');
      if (part.classList.contains('tacto-list-screen__link')) options.onNote?.(index);
      else if (part.classList.contains('tacto-list-screen__mute')) options.onMedia?.(index);
      else options.onStat?.(index, part.dataset.icon as ListStatIcon, part);
      return;
    }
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
    if (event.key === 'Enter') { event.preventDefault(); sound.play('tap-down'); options.onSubmit?.(input.value.trim()); }
    else if (event.key === 'Escape') { event.preventDefault(); closeEditor(); body.focus(); }
    else playTyping(sound, event);
  };
  const onToolClick = (event: MouseEvent): void => {
    const button = (event.target as Element).closest<HTMLButtonElement>('.tacto-list-screen__tool');
    if (!button || core.disabled) return;
    sound.play('tap-up');
    options.tools?.[Number(button.dataset.tool)]?.onPress();
  };
  const onAsideClick = (event: MouseEvent): void => {
    const target = (event.target as Element).closest<HTMLButtonElement>('.tacto-list-screen__pick, .tacto-list-screen__action, .tacto-list-screen__close, .tacto-list-screen__dots');
    const panel = target?.closest<HTMLElement>('.tacto-list-screen__panel');
    if (!target || !panel || core.disabled) return;
    const aside = asides[Number(panel.dataset.aside)];
    const index = Number(target.dataset.item);
    sound.play('tap-up');
    if (target.classList.contains('tacto-list-screen__close')) aside?.onClose?.();
    else if (target.classList.contains('tacto-list-screen__dots')) aside?.onMore?.(index, target);
    else if (target.dataset.button !== undefined) aside?.onButton?.();
    else if (target.classList.contains('tacto-list-screen__action')) aside?.onAction?.(index);
    else aside?.onPick?.(index);
  };
  const onAsideKey = (event: KeyboardEvent): void => {
    const field = (event.target as Element).closest<HTMLInputElement>('.tacto-list-screen__search-input');
    const panel = field?.closest<HTMLElement>('.tacto-list-screen__panel');
    if (!field || !panel) return;
    if (event.key !== 'Enter') { playTyping(sound, event); return; }
    event.preventDefault();
    sound.play('tap-down');
    asides[Number(panel.dataset.aside)]?.onSearch?.(field.value.trim());
  };
  const post = (): void => {
    const text = composeInput.value.trim();
    if (!text || core.disabled) return;
    composeInput.value = '';
    send.disabled = true;
    options.onPost?.(text);
  };
  const onComposeKey = (event: KeyboardEvent): void => {
    if (event.key === 'Enter') { event.preventDefault(); sound.play('tap-down'); post(); }
    else playTyping(sound, event);
  };
  const onComposeInput = (): void => { send.disabled = !composeInput.value.trim(); };
  const onComposeClick = (event: MouseEvent): void => {
    const button = (event.target as Element).closest<HTMLButtonElement>('button');
    if (!button || core.disabled) return;
    sound.play('tap-up');
    if (button === send) post();
    else options.composer?.tools?.[Number(button.dataset.composeTool)]?.onPress();
  };
  composer.addEventListener('click', onComposeClick);
  composeInput.addEventListener('keydown', onComposeKey);
  composeInput.addEventListener('input', onComposeInput);
  side.addEventListener('keydown', onAsideKey);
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
    side.removeEventListener('keydown', onAsideKey);
    composer.removeEventListener('click', onComposeClick);
    composeInput.removeEventListener('keydown', onComposeKey);
    composeInput.removeEventListener('input', onComposeInput);
    input.removeEventListener('keydown', onInputKey);
  });
  renderTabs();
  renderRows();

  const control = exposeControl({
    el, core,
    render: () => showCursor(true),
    normalise: clamp,
    applyDisabled: (disabled) => { el.removeAttribute('tabindex'); body.tabIndex = disabled ? -1 : 0; tabs.forEach((button) => { button.disabled = disabled; }); tools.forEach((button) => { button.disabled = disabled; }); input.disabled = disabled; composeInput.disabled = disabled; },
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
    showComposer: (shown: boolean) => { composer.hidden = !shown; },
    focusComposer: () => { composeInput.focus({ preventScroll: true }); },
    composeText: () => composeInput.value.trim(),
    setComposeText: (next: string) => { composeInput.value = next; onComposeInput(); },
    post,
  });
}
