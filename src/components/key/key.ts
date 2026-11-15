import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span, svgFromMarkup } from '../../core/dom.js';
import type { ControlOptions, TactoControl, TactoTone } from '../../core/types.js';
import { attachKeyPress, type KeyPressMode } from './press.js';

export type KeyVariant = 'raised' | 'dished' | 'pill' | 'round' | 'block' | 'split';
export type KeyMode = KeyPressMode;
export type KeyFinish = 'plate' | 'ink' | 'accent' | 'grey';
export type KeyLegend = 'centre' | 'corner';
export type KeyShape = 'circle' | 'pill';

export interface KeyOptions extends ControlOptions<boolean> {
  readonly variant?: KeyVariant;
  readonly mode?: KeyMode;
  readonly icon?: string;
  readonly text?: string;
  readonly subText?: string;
  readonly caption?: string;
  readonly legend?: KeyLegend;
  readonly lamp?: boolean;
  readonly align?: 'centre' | 'start';
  readonly badge?: boolean;
  readonly bar?: boolean;
  readonly tone?: TactoTone;
  readonly finish?: KeyFinish;
  readonly shape?: KeyShape;
  readonly plate?: boolean;
  readonly level?: number;
  readonly size?: number;
  readonly onPress?: (presses: number) => void;
}

export type KeyControl = TactoControl<boolean> & {
  readonly button: HTMLButtonElement;
  presses(): number;
  setLevel(level: number): void;
  setCue(cued: boolean): void;
  setText(text: string): void;
  setIcon(markup: string, label?: string): void;
};

export const KEY_ICONS = {
  speaker: '<path class="tacto-key__ink" d="M4.5 10h3.6l5.4-4.3v14.6l-5.4-4.3H4.5z"/><path class="tacto-key__ink tacto-key__wave tacto-key__wave--1" d="M16.6 10.4a3.6 3.6 0 0 1 0 5.2"/><path class="tacto-key__ink tacto-key__wave tacto-key__wave--2" d="M18.9 8.2a6.8 6.8 0 0 1 0 9.6"/><path class="tacto-key__ink tacto-key__wave tacto-key__wave--3" d="M21.2 6a10 10 0 0 1 0 14"/><path class="tacto-key__ink tacto-key__mute" d="M17 10.5l4.5 5M21.5 10.5l-4.5 5"/>',
  repeat: '<path class="tacto-key__ink" d="M6.5 11.5a6.5 6.5 0 0 1 11.6-3.6"/><path class="tacto-key__ink" d="M19.5 14.5a6.5 6.5 0 0 1-11.6 3.6"/><path class="tacto-key__ink" d="M18.6 4.6v3.6H15"/><path class="tacto-key__ink" d="M7.4 21.4v-3.6H11"/>',
  play: '<path class="tacto-key__ink tacto-key__solid" d="M9.5 7.2v11.6l9.2-5.8z"/>',
  pause: '<path class="tacto-key__ink" d="M10 7.5v11M16 7.5v11"/>',
  stop: '<rect class="tacto-key__ink tacto-key__solid" x="8" y="8" width="10" height="10" rx="1.2"/>',
  reset: '<path class="tacto-key__ink" d="M7.2 10.5a6.6 6.6 0 1 1-.4 5.2"/><path class="tacto-key__ink" d="M6.4 6.2v4.6H11"/>',
  plus: '<path class="tacto-key__ink" d="M13 7v12M7 13h12"/>',
  minus: '<path class="tacto-key__ink" d="M7 13h12"/>',
  home: '<path class="tacto-key__ink" d="M4.5 12.5L13 5l8.5 7.5"/><path class="tacto-key__ink" d="M7 10.5V20.5h12V10.5"/><path class="tacto-key__ink" d="M11 20.5v-5h4v5"/>',
  search: '<circle class="tacto-key__ink" cx="11.5" cy="11.5" r="6"/><path class="tacto-key__ink" d="M16 16l5 5"/>',
  bell: '<path class="tacto-key__ink" d="M8 17.5V12a5 5 0 0 1 10 0v5.5l1.5 2h-13z"/><path class="tacto-key__ink" d="M11.5 22h3"/>',
  mail: '<rect class="tacto-key__ink" x="4.5" y="7" width="17" height="12" rx="2"/><path class="tacto-key__ink" d="M5 8.5l8 6 8-6"/>',
  user: '<circle class="tacto-key__ink" cx="13" cy="9.5" r="3.5"/><path class="tacto-key__ink" d="M6 21c0-3.6 3.1-6 7-6s7 2.4 7 6"/>',
  bookmark: '<path class="tacto-key__ink" d="M8 5h10v16l-5-4-5 4z"/>',
  heart: '<path class="tacto-key__ink" d="M13 20.5s-7.5-4.4-7.5-9.4A4.1 4.1 0 0 1 13 9a4.1 4.1 0 0 1 7.5 2.1c0 5-7.5 9.4-7.5 9.4z"/>',
  repost: '<path class="tacto-key__ink" d="M7 15v-4.5A2.5 2.5 0 0 1 9.5 8H18"/><path class="tacto-key__ink" d="M15.5 5.5L18 8l-2.5 2.5"/><path class="tacto-key__ink" d="M19 11v4.5a2.5 2.5 0 0 1-2.5 2.5H8"/><path class="tacto-key__ink" d="M10.5 20.5L8 18l2.5-2.5"/>',
  reply: '<path class="tacto-key__ink" d="M6 7.5h14A1.5 1.5 0 0 1 21.5 9v8a1.5 1.5 0 0 1-1.5 1.5h-8l-4 3v-3H6A1.5 1.5 0 0 1 4.5 17V9A1.5 1.5 0 0 1 6 7.5z"/>',
  more: '<circle class="tacto-key__ink tacto-key__solid" cx="7" cy="13" r="1.3"/><circle class="tacto-key__ink tacto-key__solid" cx="13" cy="13" r="1.3"/><circle class="tacto-key__ink tacto-key__solid" cx="19" cy="13" r="1.3"/>',
  previous: '<path class="tacto-key__ink tacto-key__solid" d="M12.5 7.5v11L5 13z"/><path class="tacto-key__ink tacto-key__solid" d="M21 7.5v11L13.5 13z"/>',
  next: '<path class="tacto-key__ink tacto-key__solid" d="M13.5 7.5v11L21 13z"/><path class="tacto-key__ink tacto-key__solid" d="M5 7.5v11l7.5-5.5z"/>',
  compose: '<path class="tacto-key__ink" d="M6 20l1-4L17.5 5.5l3 3L10 19z"/><path class="tacto-key__ink" d="M15.5 7.5l3 3"/>',
  send: '<path class="tacto-key__ink" d="M5 13l16-7-6 16-3-6.5z"/>',
  close: '<path class="tacto-key__ink" d="M7 7l12 12M19 7L7 19"/>',
  check: '<path class="tacto-key__ink" d="M6 13.5l4.5 4.5L20 8"/>',
  back: '<path class="tacto-key__ink" d="M11 6l-7 7 7 7"/><path class="tacto-key__ink" d="M4.5 13H21"/>',
  cart: '<path class="tacto-key__ink" d="M4.5 6H7l2 10h10l1.8-7H8"/><circle class="tacto-key__ink tacto-key__solid" cx="10.5" cy="20" r="1.3"/><circle class="tacto-key__ink tacto-key__solid" cx="17.5" cy="20" r="1.3"/>',
  star: '<path class="tacto-key__ink" d="M13 5l2.5 5.2 5.7.8-4.1 4 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4.1-4 5.7-.8z"/>',
  list: '<path class="tacto-key__ink" d="M10 8h11M10 13h11M10 18h11"/><circle class="tacto-key__ink tacto-key__solid" cx="6" cy="8" r="1"/><circle class="tacto-key__ink tacto-key__solid" cx="6" cy="13" r="1"/><circle class="tacto-key__ink tacto-key__solid" cx="6" cy="18" r="1"/>',
  image: '<rect class="tacto-key__ink" x="4.5" y="6" width="17" height="14" rx="2"/><path class="tacto-key__ink" d="M5 17.5l5-5 4 4 2.5-2.5 4.5 4"/><circle class="tacto-key__ink" cx="16.5" cy="10.5" r="1.3"/>',
  clock: '<circle class="tacto-key__ink" cx="13" cy="13" r="8"/><path class="tacto-key__ink" d="M13 8.5V13l3 2"/>',
  calendar: '<rect class="tacto-key__ink" x="5" y="7" width="16" height="14" rx="2"/><path class="tacto-key__ink" d="M5 11.5h16M9.5 4.5v4M16.5 4.5v4"/>',
  share: '<path class="tacto-key__ink" d="M13 15V5M9 8.5L13 5l4 3.5"/><path class="tacto-key__ink" d="M6 13v7h14v-7"/>',
  copy: '<rect class="tacto-key__ink" x="9.5" y="9.5" width="11" height="12" rx="2.5"/><path class="tacto-key__ink" d="M6 16.5V7a2.5 2.5 0 0 1 2.5-2.5H16"/>',
  phone: '<path class="tacto-key__ink" d="M8.4 4.6l2.5 3.6-1.7 2.1a11.5 11.5 0 0 0 6.5 6.5l2.1-1.7 3.6 2.5-.8 2.6a2 2 0 0 1-2.2 1.4C11.3 20.7 5.3 14.7 4.4 7.6a2 2 0 0 1 1.4-2.2z"/>',
  spark: '<path class="tacto-key__ink" d="M13 4l2.2 6.8L22 13l-6.8 2.2L13 22l-2.2-6.8L4 13l6.8-2.2z"/>',
  rocket: '<path class="tacto-key__ink" d="M14.5 17.5l-6-6C10 7 13.5 4.5 20.5 5.5c1 7-1.5 10.5-6 12z"/><path class="tacto-key__ink" d="M9.5 12.5L6 13l2.2-3.6M13.5 16.5L13 20l3.6-2.2M7.5 18.5l2-2"/><circle class="tacto-key__ink" cx="16" cy="10" r="1.6"/>',
  verified: '<path class="tacto-key__ink" d="M13 3.5l2.3 1.8 2.9-.2 1 2.8 2.4 1.6-.9 2.8.9 2.8-2.4 1.6-1 2.8-2.9-.2L13 22.5l-2.3-1.8-2.9.2-1-2.8-2.4-1.6.9-2.8-.9-2.8 2.4-1.6 1-2.8 2.9.2z"/><path class="tacto-key__ink" d="M9.5 13.2l2.4 2.4 4.6-5"/>',
  settings: '<path class="tacto-key__ink" d="M5 9h8M19 9h2M5 17h2M13 17h8"/><circle class="tacto-key__ink" cx="16" cy="9" r="2.2"/><circle class="tacto-key__ink" cx="10" cy="17" r="2.2"/>',
} as const;

const ICON_VIEWBOX = '0 0 26 26';

function icon(markup: string): SVGSVGElement {
  return svgFromMarkup(ICON_VIEWBOX, markup, 'tacto-key__icon');
}

interface KeyFace {
  readonly variant: KeyVariant;
  readonly icon?: string;
  readonly text?: string;
  readonly subText?: string;
  readonly caption?: string;
  readonly lamp?: boolean;
}

function buildFace(face: KeyFace): HTMLElement[] {
  const pip = face.lamp ? [span('tacto-key__pip')] : [];
  const mark = (fallback?: string): Array<Node> => {
    if (face.icon) return [icon(face.icon)];
    if (face.text) return [span('tacto-key__text', [face.text])];
    return fallback ? [icon(fallback)] : [];
  };
  if (face.variant === 'raised') {
    const marked = mark();
    const capFace = span('tacto-key__disc tacto-key__cap-face', marked.length ? [...pip, ...marked] : [span('tacto-key__lamp')]);
    return [span('tacto-key__cap', [span('tacto-key__disc tacto-key__cap-rim'), span('tacto-key__disc tacto-key__cap-ring'), capFace])];
  }
  if (face.variant === 'block' || face.variant === 'split') {
    const row = face.variant === 'block' && face.icon && face.text ? [span('tacto-key__row', [icon(face.icon), span('tacto-key__text', [face.text])])] : mark();
    const top = face.variant === 'split'
      ? [span('tacto-key__upper', mark()), span('tacto-key__lower', face.subText ? [span('tacto-key__sub', [face.subText])] : [])]
      : row;
    const block = span('tacto-key__block', face.caption ? top : [...pip, ...top]);
    if (!face.caption) return [block];
    return [block, span('tacto-key__caption', [...pip, span('tacto-key__caption-text', [face.caption])])];
  }
  if (face.variant === 'dished') return [span('tacto-key__dish', [...pip, ...mark(KEY_ICONS.speaker)])];
  if (face.variant === 'round') return [span('tacto-key__pill', [...pip, ...mark(KEY_ICONS.repeat)])];
  return [span('tacto-key__pill', [...pip, ...mark()])];
}

export function createKey(options: KeyOptions = {}): KeyControl {
  const variant = options.variant ?? 'raised';
  const mode = options.mode ?? 'momentary';
  const el = h('span');
  applyBase(el, 'tacto-key', { className: options.className });
  el.dataset.variant = variant;
  el.dataset.mode = mode;
  if (options.size) el.style.setProperty('--tacto-key-size', `${options.size}px`);
  const button = h('button', 'tacto-key__button', { type: 'button', 'aria-label': options.label ?? options.text ?? 'Key' });
  button.append(...buildFace({ variant, icon: options.icon, text: options.text, subText: options.subText, caption: options.caption, lamp: options.lamp }));
  if (options.legend === 'corner') el.dataset.legend = 'corner';
  if (options.align === 'start') el.dataset.align = 'start';
  if (options.badge) el.dataset.badge = '';
  if (options.bar || options.align === 'start') el.dataset.bar = '';
  if (options.caption) el.dataset.captioned = '';
  if (options.tone) el.dataset.tone = String(options.tone);
  if (options.finish && options.finish !== 'plate') el.dataset.finish = options.finish;
  if (options.shape === 'pill') el.dataset.shape = 'pill';
  if (options.plate === false) el.dataset.plate = 'none';
  el.append(button);
  if (options.level !== undefined) el.dataset.level = String(options.level);

  const core = createCore<boolean>(el, !!options.value, options.onChange);
  const pressing = attachKeyPress(el, button, core, { mode, sound: options.sound, onPress: options.onPress });

  const control = exposeControl({
    el,
    core,
    render: pressing.render,
    normalise: (value: boolean) => !!value,
    applyDisabled: (disabled) => {
      button.disabled = disabled;
      el.removeAttribute('tabindex');
    },
  }, {
    button,
    presses: pressing.presses,
    setLevel: (level: number) => { el.dataset.level = String(level); },
    setCue: (cued: boolean) => { el.toggleAttribute('data-cue', cued); },
    setText: (next: string) => {
      const mark = el.querySelector('.tacto-key__text');
      if (mark) mark.textContent = next;
      if (!options.label) button.setAttribute('aria-label', next);
    },
    setIcon: (markup: string, label?: string) => {
      const current = el.querySelector('.tacto-key__icon');
      if (current) current.replaceWith(icon(markup));
      if (label) button.setAttribute('aria-label', label);
    },
  });
  if (options.disabled) control.setDisabled(true);
  return control;
}
