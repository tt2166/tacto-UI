import { applyBase, h, span } from '../../core/dom.js';
import type { TactoPart } from '../../core/types.js';

export type StatusTone = 'neutral' | 'accent' | 'success' | 'warning' | 'info';

export interface BadgeOptions {
  readonly text: string;
  readonly tone?: StatusTone;
  readonly lamp?: boolean;
  readonly className?: string;
}

export type BadgeControl = TactoPart & {
  setText(text: string): void;
  setTone(tone: StatusTone): void;
};

export function createBadge(options: BadgeOptions): BadgeControl {
  const text = span('tacto-badge__text', [options.text]);
  const el = h('span', undefined, undefined, options.lamp === false ? [text] : [span('tacto-badge__lamp'), text]);
  applyBase(el, 'tacto-badge', { className: options.className });
  el.dataset.tone = options.tone ?? 'neutral';
  return {
    el,
    setText(next) { text.textContent = next; },
    setTone(tone) { el.dataset.tone = tone; },
    destroy() { el.remove(); },
  };
}
