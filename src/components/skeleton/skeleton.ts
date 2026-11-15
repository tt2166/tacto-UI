import { applyBase, h, span } from '../../core/dom.js';
import type { TactoPart } from '../../core/types.js';

export interface SkeletonOptions {
  readonly lines?: number;
  readonly avatar?: boolean;
  readonly label?: string;
  readonly className?: string;
}

const LINE_WIDTHS: ReadonlyArray<number> = [92, 100, 64, 84, 48];

export function createSkeleton(options: SkeletonOptions = {}): TactoPart {
  const count = Math.max(1, Math.round(options.lines ?? 3));
  const lines = Array.from({ length: count }, (_, index) => {
    const line = span('tacto-skeleton__line');
    line.style.width = `${LINE_WIDTHS[index % LINE_WIDTHS.length]}%`;
    return line;
  });
  const el = h('div', undefined, { role: 'status', 'aria-busy': 'true' }, [...(options.avatar ? [span('tacto-skeleton__disc')] : []), span('tacto-skeleton__lines', lines)]);
  applyBase(el, 'tacto-skeleton', { label: options.label ?? 'Loading', className: options.className });
  return { el, destroy() { el.remove(); } };
}
