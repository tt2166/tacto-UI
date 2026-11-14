import { applyBase, h, span } from '../../core/dom.js';
import type { TactoPart } from '../../core/types.js';

export type AlertTone = 'info' | 'success' | 'warning' | 'danger';

export interface AlertOptions {
  readonly title: string;
  readonly text?: string;
  readonly tone?: AlertTone;
  readonly className?: string;
}

export type AlertControl = TactoPart & {
  setText(title: string, text?: string): void;
  setTone(tone: AlertTone): void;
};

export function createAlert(options: AlertOptions): AlertControl {
  const title = span('tacto-alert__title', [options.title]);
  const text = span('tacto-alert__text', [options.text ?? '']);
  const el = h('div', undefined, undefined, [span('tacto-alert__lamp'), span('tacto-alert__words', [title, text])]);
  applyBase(el, 'tacto-alert', { className: options.className });
  const setTone = (tone: AlertTone): void => {
    el.dataset.tone = tone;
    el.setAttribute('role', tone === 'danger' || tone === 'warning' ? 'alert' : 'status');
  };
  setTone(options.tone ?? 'info');
  return {
    el,
    setText(nextTitle, nextText) { title.textContent = nextTitle; text.textContent = nextText ?? ''; },
    setTone,
    destroy() { el.remove(); },
  };
}
