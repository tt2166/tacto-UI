import { applyBase, h } from '../../core/dom.js';
import type { TactoPart } from '../../core/types.js';
import { createButton } from '../button/button.js';

export interface DialogOptions {
  readonly title: string;
  readonly text?: string;
  readonly content?: HTMLElement;
  readonly confirm?: string;
  readonly cancel?: string | null;
  readonly alert?: boolean;
  readonly onConfirm?: () => void;
  readonly onCancel?: () => void;
  readonly sound?: boolean;
  readonly className?: string;
}

export type DialogControl = TactoPart & {
  readonly isOpen: boolean;
  open(): void;
  close(): void;
};

let dialogCount = 0;

export function createDialog(options: DialogOptions): DialogControl {
  dialogCount += 1;
  const titleId = `tacto-dialog-title-${dialogCount}`;
  const el = h('dialog', undefined, { 'aria-labelledby': titleId, ...(options.alert ? { role: 'alertdialog' } : {}) });
  applyBase(el, 'tacto-dialog', { className: options.className });
  const close = (): void => { if (el.open) el.close(); };
  const confirm = createButton({ text: options.confirm ?? 'OK', variant: 'solid', sound: options.sound, onPress: () => { close(); options.onConfirm?.(); } });
  const cancel = options.cancel === null ? null : createButton({ text: options.cancel ?? 'Cancel', sound: options.sound, onPress: () => { close(); options.onCancel?.(); } });
  const body = h('div', 'tacto-dialog__body', undefined, [h('h2', 'tacto-dialog__title', { id: titleId }, [options.title])]);
  if (options.text) body.append(h('p', 'tacto-dialog__text', undefined, [options.text]));
  if (options.content) body.append(options.content);
  el.append(body, h('div', 'tacto-dialog__keys', undefined, cancel ? [cancel.el, confirm.el] : [confirm.el]));
  const onDismiss = (): void => { options.onCancel?.(); };
  const onBackdrop = (event: MouseEvent): void => {
    if (event.target !== el || options.alert) return;
    close();
    options.onCancel?.();
  };
  el.addEventListener('cancel', onDismiss);
  el.addEventListener('click', onBackdrop);
  return {
    el,
    get isOpen() { return el.open; },
    open() {
      if (!el.isConnected) document.body.append(el);
      if (!el.open) el.showModal();
    },
    close,
    destroy() {
      close();
      el.removeEventListener('cancel', onDismiss);
      el.removeEventListener('click', onBackdrop);
      confirm.destroy();
      cancel?.destroy();
      el.remove();
    },
  };
}

export function createAlertDialog(options: DialogOptions): DialogControl {
  return createDialog({ ...options, alert: true });
}
