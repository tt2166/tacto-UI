import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span } from '../../core/dom.js';
import type { ControlOptions, TactoControl } from '../../core/types.js';
import { attachKeyPress, type KeyPressMode } from '../key/press.js';

export type FunctionKeyFinish = 'ink' | 'grey' | 'plate' | 'white' | 'accent';
export type FunctionKeyStrip = 'white' | 'grey' | 'accent';

export interface FunctionKeyOptions extends ControlOptions<boolean> {
  readonly text?: string;
  readonly subText?: string;
  readonly finish?: FunctionKeyFinish;
  readonly strip?: FunctionKeyStrip;
  readonly mode?: KeyPressMode;
  readonly size?: number;
  readonly onPress?: (presses: number) => void;
}

export type FunctionKeyControl = TactoControl<boolean> & {
  readonly button: HTMLButtonElement;
  presses(): number;
  setText(text: string): void;
};

export function createFunctionKey(options: FunctionKeyOptions = {}): FunctionKeyControl {
  const mode = options.mode ?? 'momentary';
  const el = h('span');
  applyBase(el, 'tacto-function-key', { className: options.className });
  el.dataset.mode = mode;
  el.dataset.finish = options.finish ?? 'ink';
  el.dataset.variant = options.subText ? 'split' : 'cap';
  if (options.subText) el.dataset.strip = options.strip ?? 'white';
  if (options.size) el.style.setProperty('--tacto-function-key-size', `${options.size}px`);

  const text = span('tacto-function-key__text', [options.text ?? '']);
  const frame = span('tacto-function-key__frame', [span('tacto-function-key__cap', [text])]);
  if (options.subText) frame.append(span('tacto-function-key__strip', [span('tacto-function-key__sub', [options.subText])]));
  const label = options.label ?? [options.text, options.subText].filter(Boolean).join(', ');
  const button = h('button', 'tacto-function-key__button', { type: 'button', 'aria-label': label || 'Function key' }, [frame]);
  el.append(button);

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
    setText: (next: string) => {
      text.textContent = next;
      if (!options.label) button.setAttribute('aria-label', [next, options.subText].filter(Boolean).join(', '));
    },
  });
  if (options.disabled) control.setDisabled(true);
  return control;
}
