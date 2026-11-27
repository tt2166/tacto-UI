import { applyBase, h, span } from '../../core/dom.js';
import type { TactoPart, TactoTone } from '../../core/types.js';

export type PanelTone = TactoTone;
export type PanelTextPlace = 'center' | 'top' | 'bottom' | 'left' | 'right';
export type PanelTextStyle = 'label' | 'title';

export interface PanelOptions {
  readonly content?: TactoPart | HTMLElement;
  readonly text?: string;
  readonly textPlace?: PanelTextPlace;
  readonly textStyle?: PanelTextStyle;
  readonly textTurned?: boolean;
  readonly aside?: TactoPart | HTMLElement;
  readonly tone?: PanelTone;
  readonly fit?: number | 'auto' | 'fill';
  readonly inset?: number;
  readonly label?: string;
  readonly className?: string;
}

export type PanelControl = TactoPart & {
  readonly stage: HTMLElement;
  setText(text: string): void;
  setTone(tone: PanelTone | undefined): void;
  refit(): void;
};

const DEFAULT_INSET = 9;
const TRACK_HEIGHT = 4;

export function createPanel(options: PanelOptions = {}): PanelControl {
  const el = h('div');
  applyBase(el, 'tacto-panel', { label: options.label, className: options.className });
  if (options.label) el.setAttribute('role', 'group');
  const content = options.content;
  const contentEl = content ? (content instanceof HTMLElement ? content : content.el) : null;
  const holder = span('tacto-panel__content', contentEl ? [contentEl] : []);
  const stage = h('div', 'tacto-panel__stage', undefined, contentEl ? [holder] : []);
  const text = span('tacto-panel__text');
  el.dataset.variant = contentEl ? 'plate' : 'blank';
  el.dataset.textPlace = options.textPlace ?? (contentEl ? 'bottom' : 'center');
  el.dataset.textStyle = options.textStyle ?? 'label';
  if (options.textTurned) el.dataset.textTurned = '';
  if (contentEl) el.append(stage);
  const aside = options.aside;
  const asideEl = aside ? (aside instanceof HTMLElement ? aside : aside.el) : null;
  const head = asideEl ? span('tacto-panel__head', [text, span('tacto-panel__aside', [asideEl])]) : null;
  if (head) el.append(head);

  const setText = (next: string): void => {
    text.textContent = next;
    if (head) return;
    if (next && !text.isConnected) el.append(text);
    else if (!next) text.remove();
  };
  const setTone = (tone: PanelTone | undefined): void => {
    if (tone) el.dataset.tone = String(tone);
    else delete el.dataset.tone;
  };
  setText(options.text ?? '');
  setTone(options.tone);

  const fit = options.fit ?? 'auto';
  const inset = options.inset ?? DEFAULT_INSET;
  const refit = (): void => {
    if (!contentEl) return;
    const deviceScale = parseFloat(getComputedStyle(el).getPropertyValue('--tacto-device-s')) || 1;
    const room = inset * deviceScale;
    if (fit === 'fill') {
      if (!stage.clientWidth) return;
      holder.dataset.fill = '';
      holder.style.width = `${Math.max(0, (stage.clientWidth - 2 * room) / deviceScale)}px`;
      holder.style.setProperty('--tacto-panel-fit', String(deviceScale));
      return;
    }
    const width = holder.offsetWidth;
    const height = holder.offsetHeight;
    if (!width || !height) return;
    const scale = fit === 'auto' ? Math.min(deviceScale, (stage.clientWidth - 2 * room) / width, (stage.clientHeight - 2 * room) / height) : fit * deviceScale;
    const applied = Math.max(0.1, Math.round(scale * 1000) / 1000);
    holder.style.setProperty('--tacto-panel-fit', String(applied));
    holder.style.setProperty('--tacto-track-h', `${TRACK_HEIGHT / applied}px`);
  };
  const watcher = contentEl && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(refit) : null;
  watcher?.observe(stage);
  watcher?.observe(holder);

  return {
    el, stage, setText, setTone, refit,
    destroy() {
      watcher?.disconnect();
      if (content && !(content instanceof HTMLElement)) content.destroy();
      if (aside && !(aside instanceof HTMLElement)) aside.destroy();
      el.remove();
    },
  };
}
