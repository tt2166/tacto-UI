import { applyBase, h } from '../../core/dom.js';
import type { TactoPart } from '../../core/types.js';

export type TooltipPlace = 'top' | 'bottom';

export interface TooltipOptions {
  readonly text: string;
  readonly place?: TooltipPlace;
  readonly delay?: number;
}

export type TooltipControl = TactoPart & {
  setText(text: string): void;
  show(): void;
  hide(): void;
};

export const TOOLTIP_DELAY_MS = 350;
const TOUCH_SHOW_MS = 1600;
const GAP = 8;
const EDGE = 8;

let tooltipCount = 0;

export function createTooltip(target: HTMLElement, options: TooltipOptions): TooltipControl {
  tooltipCount += 1;
  const el = h('span', undefined, { role: 'tooltip', id: `tacto-tooltip-${tooltipCount}` }, [options.text]);
  applyBase(el, 'tacto-tooltip', {});
  const place = options.place ?? 'top';
  let timer = 0;
  const position = (): void => {
    const box = target.getBoundingClientRect();
    const tip = el.getBoundingClientRect();
    const above = place === 'top' && box.top - tip.height - GAP >= EDGE;
    const left = Math.min(window.innerWidth - tip.width - EDGE, Math.max(EDGE, box.left + box.width / 2 - tip.width / 2));
    el.style.left = `${left}px`;
    el.style.top = `${above ? box.top - tip.height - GAP : box.bottom + GAP}px`;
    el.dataset.variant = above ? 'top' : 'bottom';
  };
  const show = (): void => {
    window.clearTimeout(timer);
    if (!el.isConnected) document.body.append(el);
    position();
    el.dataset.state = 'shown';
    target.setAttribute('aria-describedby', el.id);
  };
  const hide = (): void => {
    window.clearTimeout(timer);
    el.dataset.state = 'hidden';
    target.removeAttribute('aria-describedby');
    el.remove();
  };
  const later = (ms: number, run: () => void): void => {
    window.clearTimeout(timer);
    timer = window.setTimeout(run, ms);
  };
  const onEnter = (event: PointerEvent): void => { if (event.pointerType === 'mouse') later(options.delay ?? TOOLTIP_DELAY_MS, show); };
  const onDown = (event: PointerEvent): void => {
    if (event.pointerType === 'mouse') { hide(); return; }
    show();
    later(TOUCH_SHOW_MS, hide);
  };
  const onFocus = (): void => { if (target.matches(':focus-visible')) show(); };
  const onKey = (event: KeyboardEvent): void => { if (event.key === 'Escape') hide(); };
  target.addEventListener('pointerenter', onEnter);
  target.addEventListener('pointerleave', hide);
  target.addEventListener('pointerdown', onDown);
  target.addEventListener('focus', onFocus);
  target.addEventListener('blur', hide);
  target.addEventListener('keydown', onKey);
  return {
    el,
    setText(text) { el.textContent = text; },
    show,
    hide,
    destroy() {
      hide();
      target.removeEventListener('pointerenter', onEnter);
      target.removeEventListener('pointerleave', hide);
      target.removeEventListener('pointerdown', onDown);
      target.removeEventListener('focus', onFocus);
      target.removeEventListener('blur', hide);
      target.removeEventListener('keydown', onKey);
    },
  };
}
