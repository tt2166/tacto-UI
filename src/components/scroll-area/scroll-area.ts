import { applyBase, h } from '../../core/dom.js';
import type { TactoPart } from '../../core/types.js';

export interface ScrollAreaOptions {
  readonly content: HTMLElement;
  readonly height?: number;
  readonly label?: string;
  readonly className?: string;
}

export type ScrollAreaControl = TactoPart & {
  readonly viewport: HTMLElement;
};

export function createScrollArea(options: ScrollAreaOptions): ScrollAreaControl {
  const viewport = h('div', 'tacto-scroll-area__viewport', { tabindex: 0, role: 'region', 'aria-label': options.label ?? 'Scrolling content' }, [options.content]);
  const el = h('div', undefined, undefined, [viewport]);
  applyBase(el, 'tacto-scroll-area', { className: options.className });
  if (options.height) el.style.setProperty('--tacto-scroll-area-height', `${options.height}px`);
  const mark = (): void => {
    el.toggleAttribute('data-more-above', viewport.scrollTop > 1);
    el.toggleAttribute('data-more-below', viewport.scrollTop + viewport.clientHeight < viewport.scrollHeight - 1);
  };
  viewport.addEventListener('scroll', mark, { passive: true });
  const watcher = typeof ResizeObserver === 'function' ? new ResizeObserver(mark) : null;
  watcher?.observe(viewport);
  return {
    el,
    viewport,
    destroy() {
      viewport.removeEventListener('scroll', mark);
      watcher?.disconnect();
      el.remove();
    },
  };
}
