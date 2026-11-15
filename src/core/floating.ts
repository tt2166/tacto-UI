export type FloatingSide = 'bottom' | 'top' | 'right';
export type FloatingAlign = 'start' | 'centre' | 'end';

export interface FloatingOptions {
  readonly anchor: () => DOMRect;
  readonly owner?: HTMLElement;
  readonly side?: FloatingSide;
  readonly align?: FloatingAlign;
  readonly gap?: number;
  readonly onClose?: () => void;
}

export interface Floating {
  readonly isOpen: boolean;
  open(): void;
  close(): void;
  place(): void;
  destroy(): void;
}

const EDGE = 8;
const DEFAULT_GAP = 8;

export function pointAnchor(x: number, y: number): () => DOMRect {
  return () => new DOMRect(x, y, 0, 0);
}

export function createFloating(layer: HTMLElement, options: FloatingOptions): Floating {
  let opened = false;
  const gap = options.gap ?? DEFAULT_GAP;
  const place = (): void => {
    const box = options.anchor();
    const width = layer.offsetWidth;
    const height = layer.offsetHeight;
    const side = options.side ?? 'bottom';
    const align = options.align ?? 'start';
    let left = align === 'start' ? box.left : align === 'end' ? box.right - width : box.left + box.width / 2 - width / 2;
    let top = box.bottom + gap;
    let placed: FloatingSide = 'bottom';
    if (side === 'right') {
      left = box.right + gap;
      top = box.top;
      placed = 'right';
      if (left + width > window.innerWidth - EDGE) left = box.left - gap - width;
    } else {
      const roomBelow = window.innerHeight - box.bottom - gap - EDGE;
      const roomAbove = box.top - gap - EDGE;
      if ((side === 'top' && roomAbove >= height) || (side === 'bottom' && roomBelow < height && roomAbove > roomBelow)) {
        top = box.top - gap - height;
        placed = 'top';
      }
    }
    layer.style.left = `${Math.max(EDGE, Math.min(left, window.innerWidth - width - EDGE))}px`;
    layer.style.top = `${Math.max(EDGE, Math.min(top, window.innerHeight - height - EDGE))}px`;
    layer.dataset.placement = placed;
  };
  const onOutsidePress = (event: PointerEvent): void => {
    const target = event.target;
    if (!(target instanceof Node)) return;
    if (layer.contains(target) || options.owner?.contains(target)) return;
    close();
  };
  const onKey = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    close();
  };
  const open = (): void => {
    if (opened) return;
    opened = true;
    layer.classList.add('tacto', 'tacto-floating');
    document.body.append(layer);
    place();
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    document.addEventListener('pointerdown', onOutsidePress, true);
    document.addEventListener('keydown', onKey, true);
  };
  function close(): void {
    if (!opened) return;
    opened = false;
    layer.remove();
    window.removeEventListener('scroll', place, true);
    window.removeEventListener('resize', place);
    document.removeEventListener('pointerdown', onOutsidePress, true);
    document.removeEventListener('keydown', onKey, true);
    options.onClose?.();
  }
  return { get isOpen() { return opened; }, open, close, place, destroy: close };
}
