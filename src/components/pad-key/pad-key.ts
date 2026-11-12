import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span, svgFromMarkup } from '../../core/dom.js';
import type { ControlOptions, TactoControl } from '../../core/types.js';
import { attachKeyPress, type KeyPressMode } from '../key/press.js';

export type PadKeyFinish = 'ink' | 'grey' | 'plate' | 'white' | 'accent';
export type PadKeyLegend = 'corner' | 'centre' | 'sign';

export interface PadKeyOptions extends ControlOptions<boolean> {
  readonly text?: string;
  readonly glyph?: string;
  readonly legend?: PadKeyLegend;
  readonly finish?: PadKeyFinish;
  readonly caption?: string;
  readonly lamp?: boolean;
  readonly lit?: boolean;
  readonly mode?: KeyPressMode;
  readonly size?: number;
  readonly onPress?: (presses: number) => void;
}

export type PadKeyControl = TactoControl<boolean> & {
  readonly button: HTMLButtonElement;
  presses(): number;
  setLit(lit: boolean): void;
  setCaption(caption: string): void;
};

const GLYPH_VIEWBOX = '0 0 12 12';

export const PAD_KEY_GLYPHS = {
  star: '<path d="M6 1.5v9M1.5 6h9M2.8 2.8l6.4 6.4M9.2 2.8l-6.4 6.4"/>',
  undo: '<path d="M3.5 4.5h4.25a2.75 2.75 0 0 1 0 5.5H5"/><path d="M5.5 2.5l-2 2 2 2"/>',
  up: '<path d="M6 10V2.5M2.75 5.75 6 2.5l3.25 3.25"/>',
  down: '<path d="M6 2v7.5M2.75 6.25 6 9.5l3.25-3.25"/>',
  dot: '<circle cx="6" cy="6" r="1.6" class="tacto-pad-key__glyph-fill"/>',
} as const;

export function createPadKey(options: PadKeyOptions = {}): PadKeyControl {
  const mode = options.mode ?? 'momentary';
  const legend = options.legend ?? 'corner';
  const el = h('span');
  applyBase(el, 'tacto-pad-key', { className: options.className });
  el.dataset.variant = legend;
  el.dataset.mode = mode;
  el.dataset.finish = options.finish ?? 'ink';
  if (options.size) el.style.setProperty('--tacto-pad-key-size', `${options.size}px`);

  const face = span('tacto-pad-key__face');
  if (options.text) face.append(span('tacto-pad-key__legend', [options.text]));
  if (options.glyph) face.append(svgFromMarkup(GLYPH_VIEWBOX, options.glyph, 'tacto-pad-key__glyph'));
  const button = h('button', 'tacto-pad-key__button', { type: 'button', 'aria-label': options.label ?? options.text ?? 'Pad' }, [span('tacto-pad-key__cap', [face])]);
  const lamp = span('tacto-pad-key__lamp');
  const captionText = span('tacto-pad-key__caption-text', [options.caption ?? '']);
  const captioned = options.caption !== undefined || !!options.lamp;
  if (captioned) {
    el.dataset.captioned = '';
    el.append(span('tacto-pad-key__caption', options.lamp ? [lamp, captionText] : [captionText]));
  }
  el.append(span('tacto-pad-key__well', [button]));

  const setLit = (lit: boolean): void => { lamp.dataset.state = lit ? 'on' : 'off'; };
  setLit(!!options.lit);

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
    setLit,
    setCaption: (caption: string) => { captionText.textContent = caption; },
  });
  if (options.disabled) control.setDisabled(true);
  return control;
}
