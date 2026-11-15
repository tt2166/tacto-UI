import { applyBase, h, span } from '../../core/dom.js';
import type { TactoPart } from '../../core/types.js';

export interface SeparatorOptions {
  readonly label?: string;
  readonly vertical?: boolean;
  readonly className?: string;
}

export function createSeparator(options: SeparatorOptions = {}): TactoPart {
  const el = h('div', undefined, { role: 'separator', 'aria-orientation': options.vertical ? 'vertical' : 'horizontal' }, options.label ? [span('tacto-separator__label', [options.label])] : []);
  applyBase(el, 'tacto-separator', { className: options.className });
  el.dataset.variant = options.vertical ? 'vertical' : 'horizontal';
  return { el, destroy() { el.remove(); } };
}
