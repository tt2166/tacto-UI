import { applyBase, h, span } from '../../core/dom.js';
import type { TactoPart } from '../../core/types.js';
import { createAvatar } from '../avatar/avatar.js';

export interface FeedItem {
  readonly who: string;
  readonly did: string;
  readonly when: string;
}

export interface FeedOptions {
  readonly items: ReadonlyArray<FeedItem>;
  readonly label?: string;
  readonly className?: string;
}

export type FeedControl = TactoPart & {
  setItems(items: ReadonlyArray<FeedItem>): void;
};

export function createFeed(options: FeedOptions): FeedControl {
  const el = h('ol');
  applyBase(el, 'tacto-feed', { label: options.label ?? 'Activity', className: options.className });
  const setItems = (items: ReadonlyArray<FeedItem>): void => {
    el.replaceChildren(...items.map((item) => h('li', 'tacto-feed__item', undefined, [
      createAvatar({ name: item.who, size: 28 }).el,
      span('tacto-feed__words', [h('b', 'tacto-feed__who', undefined, [item.who]), ` ${item.did}`]),
      h('time', 'tacto-feed__when', undefined, [item.when]),
    ])));
  };
  setItems(options.items);
  return { el, setItems, destroy() { el.remove(); } };
}
