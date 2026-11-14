import { applyBase, h, span } from '../../core/dom.js';
import type { TactoPart } from '../../core/types.js';

export type GrilleShape = 'round' | 'square';

export interface GrilleOptions {
  readonly holes?: number;
  readonly rows?: number;
  readonly shape?: GrilleShape;
  readonly fine?: boolean;
  readonly className?: string;
}

export type GrilleControl = TactoPart;

const ROUND_REACH = 0.56;

export function createGrille(options: GrilleOptions = {}): GrilleControl {
  const holes = Math.max(2, Math.round(options.holes ?? 5));
  const rows = options.rows ? Math.max(1, Math.round(options.rows)) : holes;
  const shape = options.rows ? 'square' : options.shape ?? 'round';
  const el = h('div', undefined, { 'aria-hidden': 'true' });
  applyBase(el, 'tacto-grille', { className: options.className });
  el.dataset.variant = shape;
  if (options.fine) el.dataset.size = 'fine';
  el.style.setProperty('--tacto-grille-holes', String(holes));
  const centre = (holes - 1) / 2;
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < holes; column += 1) {
      const inside = shape === 'square' || Math.hypot(row - centre, column - centre) <= holes * ROUND_REACH - 0.5;
      el.append(span(inside ? 'tacto-grille__hole' : 'tacto-grille__gap'));
    }
  }
  return { el, destroy() { el.remove(); } };
}
