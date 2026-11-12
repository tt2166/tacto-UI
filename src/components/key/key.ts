import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span, svgFromMarkup } from '../../core/dom.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, TactoControl, TactoTone } from '../../core/types.js';

export type KeyVariant = 'raised' | 'dished' | 'pill' | 'round' | 'block' | 'split';
export type KeyMode = 'momentary' | 'latching';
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
};

export const KEY_ICONS = {
  speaker: '<path class="tacto-key__ink" d="M4.5 10h3.6l5.4-4.3v14.6l-5.4-4.3H4.5z"/><path class="tacto-key__ink tacto-key__wave tacto-key__wave--1" d="M16.6 10.4a3.6 3.6 0 0 1 0 5.2"/><path class="tacto-key__ink tacto-key__wave tacto-key__wave--2" d="M18.9 8.2a6.8 6.8 0 0 1 0 9.6"/><path class="tacto-key__ink tacto-key__wave tacto-key__wave--3" d="M21.2 6a10 10 0 0 1 0 14"/><path class="tacto-key__ink tacto-key__mute" d="M17 10.5l4.5 5M21.5 10.5l-4.5 5"/>',
  repeat: '<path class="tacto-key__ink" d="M6.5 11.5a6.5 6.5 0 0 1 11.6-3.6"/><path class="tacto-key__ink" d="M19.5 14.5a6.5 6.5 0 0 1-11.6 3.6"/><path class="tacto-key__ink" d="M18.6 4.6v3.6H15"/><path class="tacto-key__ink" d="M7.4 21.4v-3.6H11"/>',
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
    const top = face.variant === 'split'
      ? [span('tacto-key__upper', mark()), span('tacto-key__lower', face.subText ? [span('tacto-key__sub', [face.subText])] : [])]
      : mark();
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
  if (mode === 'latching') button.setAttribute('aria-pressed', 'false');
  button.append(...buildFace({ variant, icon: options.icon, text: options.text, subText: options.subText, caption: options.caption, lamp: options.lamp }));
  if (options.legend === 'corner') el.dataset.legend = 'corner';
  if (options.caption) el.dataset.captioned = '';
  if (options.tone) el.dataset.tone = String(options.tone);
  if (options.finish && options.finish !== 'plate') el.dataset.finish = options.finish;
  if (options.shape === 'pill') el.dataset.shape = 'pill';
  if (options.plate === false) el.dataset.plate = 'none';
  el.append(button);
  if (options.level !== undefined) el.dataset.level = String(options.level);

  const core = createCore<boolean>(el, !!options.value, options.onChange);
  const sound = controlSound(options.sound, el);
  let presses = 0;
  const render = (): void => {
    el.dataset.state = core.value ? 'on' : 'off';
    if (mode === 'latching') button.setAttribute('aria-pressed', String(core.value));
  };
  const setDown = (down: boolean): void => { el.toggleAttribute('data-down', down); };
  const change = (value: boolean, source: ChangeSource, committed: boolean): void => {
    if (core.value === value && !committed) return;
    core.value = value;
    render();
    core.emit(source, committed);
  };
  const press = (source: ChangeSource): void => {
    if (core.disabled || el.hasAttribute('data-down')) return;
    setDown(true);
    sound.play('key-down');
    if (mode === 'momentary') change(true, source, false);
  };
  const release = (source: ChangeSource, completed: boolean): void => {
    if (!el.hasAttribute('data-down')) return;
    setDown(false);
    if (mode === 'latching' && completed) sound.play(core.value ? 'latch-off' : 'latch-on');
    else sound.play('key-up');
    if (mode === 'momentary') change(false, source, true);
    else if (completed) change(!core.value, source, true);
    if (completed) {
      presses += 1;
      options.onPress?.(presses);
    }
  };

  const onPointerDown = (event: PointerEvent): void => { if (event.button === 0) press('pointer'); };
  const onPointerUp = (): void => release('pointer', true);
  const onPointerCancel = (): void => release('pointer', false);
  const onKeyDown = (event: KeyboardEvent): void => {
    if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) {
      event.preventDefault();
      press('keyboard');
    }
  };
  const onKeyUp = (event: KeyboardEvent): void => { if (event.key === ' ' || event.key === 'Enter') release('keyboard', true); };
  const onBlur = (): void => release('keyboard', false);
  button.addEventListener('pointerdown', onPointerDown);
  button.addEventListener('pointerup', onPointerUp);
  button.addEventListener('pointerleave', onPointerCancel);
  button.addEventListener('pointercancel', onPointerCancel);
  button.addEventListener('keydown', onKeyDown);
  button.addEventListener('keyup', onKeyUp);
  button.addEventListener('blur', onBlur);
  core.addCleanup(() => {
    button.removeEventListener('pointerdown', onPointerDown);
    button.removeEventListener('pointerup', onPointerUp);
    button.removeEventListener('pointerleave', onPointerCancel);
    button.removeEventListener('pointercancel', onPointerCancel);
    button.removeEventListener('keydown', onKeyDown);
    button.removeEventListener('keyup', onKeyUp);
    button.removeEventListener('blur', onBlur);
  });
  render();

  const control = exposeControl({
    el,
    core,
    render,
    normalise: (value: boolean) => !!value,
    applyDisabled: (disabled) => {
      button.disabled = disabled;
      el.removeAttribute('tabindex');
    },
  }, {
    button,
    presses: () => presses,
    setLevel: (level: number) => { el.dataset.level = String(level); },
    setCue: (cued: boolean) => { el.toggleAttribute('data-cue', cued); },
    setText: (next: string) => {
      const mark = el.querySelector('.tacto-key__text');
      if (mark) mark.textContent = next;
      if (!options.label) button.setAttribute('aria-label', next);
    },
  });
  if (options.disabled) control.setDisabled(true);
  return control;
}
