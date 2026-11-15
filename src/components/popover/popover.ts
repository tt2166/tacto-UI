import { applyBase, h } from '../../core/dom.js';
import { createFloating, type FloatingAlign, type FloatingSide } from '../../core/floating.js';
import type { TactoPart } from '../../core/types.js';

export interface PopoverOptions {
  readonly title?: string;
  readonly text?: string;
  readonly content?: HTMLElement;
  readonly side?: FloatingSide;
  readonly align?: FloatingAlign;
  readonly label?: string;
  readonly onOpen?: () => void;
  readonly onClose?: () => void;
}

export type PopoverControl = TactoPart & {
  readonly isOpen: boolean;
  open(): void;
  close(): void;
  toggle(): void;
};

let popoverCount = 0;

export function createPopover(target: HTMLElement, options: PopoverOptions): PopoverControl {
  popoverCount += 1;
  const el = h('div', undefined, { role: 'dialog', id: `tacto-popover-${popoverCount}`, tabindex: -1 }, [
    ...(options.title ? [h('h3', 'tacto-popover__title', undefined, [options.title])] : []),
    ...(options.text ? [h('p', 'tacto-popover__text', undefined, [options.text])] : []),
    ...(options.content ? [options.content] : []),
  ]);
  applyBase(el, 'tacto-popover', { label: options.label ?? options.title ?? 'Details' });
  const press = target.querySelector<HTMLElement>('button') ?? target;
  press.setAttribute('aria-haspopup', 'dialog');
  press.setAttribute('aria-expanded', 'false');
  const floating = createFloating(el, {
    anchor: () => target.getBoundingClientRect(),
    owner: target,
    side: options.side,
    align: options.align ?? 'centre',
    onClose: () => { press.setAttribute('aria-expanded', 'false'); options.onClose?.(); },
  });
  const open = (): void => {
    if (floating.isOpen) return;
    floating.open();
    press.setAttribute('aria-expanded', 'true');
    options.onOpen?.();
  };
  const toggle = (): void => { if (floating.isOpen) floating.close(); else open(); };
  target.addEventListener('click', toggle);
  return {
    el,
    get isOpen() { return floating.isOpen; },
    open,
    close: floating.close,
    toggle,
    destroy() { floating.destroy(); target.removeEventListener('click', toggle); el.remove(); },
  };
}
