import { applyBase, h } from '../../core/dom.js';
import { createFloating, type FloatingSide } from '../../core/floating.js';
import type { TactoPart } from '../../core/types.js';

export interface HoverCardOptions {
  readonly title: string;
  readonly text?: string;
  readonly content?: HTMLElement;
  readonly side?: FloatingSide;
  readonly delay?: number;
}

export type HoverCardControl = TactoPart & {
  open(): void;
  close(): void;
};

export const HOVER_CARD_DELAY_MS = 300;
const LEAVE_MS = 160;

export function createHoverCard(target: HTMLElement, options: HoverCardOptions): HoverCardControl {
  const el = h('div', undefined, { role: 'note' }, [
    h('span', 'tacto-hover-card__title', undefined, [options.title]),
    ...(options.text ? [h('p', 'tacto-hover-card__text', undefined, [options.text])] : []),
    ...(options.content ? [options.content] : []),
  ]);
  applyBase(el, 'tacto-hover-card', { label: options.title });
  const floating = createFloating(el, { anchor: () => target.getBoundingClientRect(), owner: target, side: options.side ?? 'top', align: 'centre' });
  let timer = 0;
  const later = (ms: number, run: () => void): void => {
    window.clearTimeout(timer);
    timer = window.setTimeout(run, ms);
  };
  const onEnter = (event: PointerEvent): void => { if (event.pointerType === 'mouse') later(options.delay ?? HOVER_CARD_DELAY_MS, floating.open); };
  const onLeave = (event: PointerEvent): void => { if (event.pointerType === 'mouse') later(LEAVE_MS, floating.close); };
  const onTap = (event: PointerEvent): void => {
    if (event.pointerType === 'mouse') return;
    if (floating.isOpen) floating.close(); else floating.open();
  };
  const onFocus = (): void => { if (target.matches(':focus-visible') || target.querySelector(':focus-visible')) floating.open(); };
  const onBlur = (): void => { later(LEAVE_MS, floating.close); };
  target.addEventListener('pointerenter', onEnter);
  target.addEventListener('pointerleave', onLeave);
  target.addEventListener('pointerup', onTap);
  target.addEventListener('focusin', onFocus);
  target.addEventListener('focusout', onBlur);
  el.addEventListener('pointerenter', onEnter);
  el.addEventListener('pointerleave', onLeave);
  return {
    el,
    open: floating.open,
    close: floating.close,
    destroy() {
      window.clearTimeout(timer);
      floating.destroy();
      target.removeEventListener('pointerenter', onEnter);
      target.removeEventListener('pointerleave', onLeave);
      target.removeEventListener('pointerup', onTap);
      target.removeEventListener('focusin', onFocus);
      target.removeEventListener('focusout', onBlur);
      el.remove();
    },
  };
}
