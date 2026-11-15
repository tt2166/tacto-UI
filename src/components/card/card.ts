import { applyBase, h } from '../../core/dom.js';
import type { TactoPart } from '../../core/types.js';

export interface CardOptions {
  readonly title: string;
  readonly caption?: string;
  readonly text?: string;
  readonly content?: HTMLElement;
  readonly footer?: HTMLElement;
  readonly className?: string;
}

export type CardControl = TactoPart & {
  readonly body: HTMLElement;
};

export function createCard(options: CardOptions): CardControl {
  const body = h('div', 'tacto-card__body', undefined, options.content ? [options.content] : options.text ? [h('p', 'tacto-card__text', undefined, [options.text])] : []);
  const head = h('header', 'tacto-card__head', undefined, [h('h3', 'tacto-card__title', undefined, [options.title]), ...(options.caption ? [h('span', 'tacto-card__caption', undefined, [options.caption])] : [])]);
  const el = h('section', undefined, undefined, [head, body, ...(options.footer ? [h('footer', 'tacto-card__foot', undefined, [options.footer])] : [])]);
  applyBase(el, 'tacto-card', { label: options.title, className: options.className });
  return { el, body, destroy() { el.remove(); } };
}
