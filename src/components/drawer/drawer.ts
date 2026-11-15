import { applyBase, h } from '../../core/dom.js';
import type { TactoPart } from '../../core/types.js';
import { createKey, KEY_ICONS } from '../key/key.js';

export type DrawerSide = 'right' | 'left' | 'bottom';

export interface DrawerOptions {
  readonly title: string;
  readonly text?: string;
  readonly content?: HTMLElement;
  readonly side?: DrawerSide;
  readonly onClose?: () => void;
  readonly sound?: boolean;
  readonly className?: string;
}

export type DrawerControl = TactoPart & {
  readonly isOpen: boolean;
  readonly body: HTMLElement;
  open(): void;
  close(): void;
};

const LEAVE_MS = 220;
let drawerCount = 0;

export function createDrawer(options: DrawerOptions): DrawerControl {
  drawerCount += 1;
  const titleId = `tacto-drawer-title-${drawerCount}`;
  const el = h('dialog', undefined, { 'aria-labelledby': titleId });
  applyBase(el, 'tacto-drawer', { className: options.className });
  el.dataset.variant = options.side ?? 'right';
  let timer = 0;
  const close = (): void => {
    if (!el.open || el.dataset.state === 'leaving') return;
    el.dataset.state = 'leaving';
    timer = window.setTimeout(() => { el.dataset.state = 'closed'; el.close(); options.onClose?.(); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : LEAVE_MS);
  };
  const shut = createKey({ variant: 'round', plate: false, size: 34, label: 'Close', icon: KEY_ICONS.close, sound: options.sound, onPress: close });
  const body = h('div', 'tacto-drawer__body', undefined, [...(options.text ? [h('p', 'tacto-drawer__text', undefined, [options.text])] : []), ...(options.content ? [options.content] : [])]);
  el.append(h('header', 'tacto-drawer__head', undefined, [h('h2', 'tacto-drawer__title', { id: titleId }, [options.title]), shut.el]), body);
  const onCancel = (event: Event): void => { event.preventDefault(); close(); };
  const onBackdrop = (event: MouseEvent): void => { if (event.target === el) close(); };
  el.addEventListener('cancel', onCancel);
  el.addEventListener('click', onBackdrop);
  return {
    el,
    body,
    get isOpen() { return el.open; },
    open() {
      window.clearTimeout(timer);
      if (!el.isConnected) document.body.append(el);
      el.dataset.state = 'open';
      if (!el.open) el.showModal();
    },
    close,
    destroy() {
      window.clearTimeout(timer);
      if (el.open) el.close();
      el.removeEventListener('cancel', onCancel);
      el.removeEventListener('click', onBackdrop);
      shut.destroy();
      el.remove();
    },
  };
}
