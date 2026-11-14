import { applyBase, h, span } from '../../core/dom.js';
import { trackPress } from '../../core/pointer.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { StatusTone } from '../badge/badge.js';

export interface ToastAction {
  readonly text: string;
  readonly onPress: () => void;
}

export interface ToastOptions {
  readonly tone?: StatusTone;
  readonly ms?: number;
  readonly action?: ToastAction;
  readonly sound?: boolean;
}

export const TOAST_MS = 3200;
const LEAVE_MS = 240;
const MOST_TOASTS = 3;

let region: HTMLElement | null = null;

function toaster(): HTMLElement {
  if (region?.isConnected) return region;
  region = h('div', undefined, { role: 'region', 'aria-live': 'polite', 'aria-label': 'Notifications' });
  applyBase(region, 'tacto-toaster', {});
  document.body.append(region);
  return region;
}

export function notify(text: string, options: ToastOptions = {}): () => void {
  if (typeof document === 'undefined') return () => undefined;
  const host = toaster();
  const toast = h('div', 'tacto-toast', { role: 'status' }, [span('tacto-toast__lamp'), span('tacto-toast__text', [text])]);
  toast.dataset.tone = options.tone ?? 'neutral';
  let timer = 0;
  let gone = false;
  const dismiss = (): void => {
    if (gone) return;
    gone = true;
    window.clearTimeout(timer);
    toast.dataset.state = 'leaving';
    window.setTimeout(() => toast.remove(), LEAVE_MS);
  };
  const action = options.action;
  if (action) {
    const sound = controlSound(options.sound, toast);
    const button = h('button', 'tacto-toast__action', { type: 'button' }, [action.text]);
    trackPress(button, (pressed) => { if (pressed) sound.play('tap-down'); });
    button.addEventListener('click', () => { sound.play('tap-up'); action.onPress(); dismiss(); });
    toast.append(button);
  }
  host.append(toast);
  while (host.children.length > MOST_TOASTS) host.firstElementChild?.remove();
  timer = window.setTimeout(dismiss, options.ms ?? TOAST_MS);
  return dismiss;
}
