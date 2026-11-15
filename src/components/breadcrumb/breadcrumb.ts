import { applyBase, h, span } from '../../core/dom.js';
import { focusQuietly } from '../../core/focus.js';
import { trackPress } from '../../core/pointer.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { TactoPart } from '../../core/types.js';

export interface BreadcrumbItem {
  readonly label: string;
  readonly value?: string;
}

export interface BreadcrumbOptions {
  readonly items: ReadonlyArray<BreadcrumbItem>;
  readonly onPick?: (item: BreadcrumbItem, index: number) => void;
  readonly label?: string;
  readonly sound?: boolean;
  readonly className?: string;
}

export type BreadcrumbControl = TactoPart & {
  setItems(items: ReadonlyArray<BreadcrumbItem>): void;
};

export function createBreadcrumb(options: BreadcrumbOptions): BreadcrumbControl {
  const list = h('ol', 'tacto-breadcrumb__trail');
  const el = h('nav', undefined, undefined, [list]);
  applyBase(el, 'tacto-breadcrumb', { label: options.label ?? 'Path', className: options.className });
  const sound = controlSound(options.sound, el);
  let items = options.items;
  let stopTracking: Array<() => void> = [];
  const setItems = (next: ReadonlyArray<BreadcrumbItem>): void => {
    items = next;
    stopTracking.forEach((stop) => stop());
    stopTracking = [];
    list.replaceChildren(...items.map((item, index) => {
      if (index === items.length - 1) return h('li', 'tacto-breadcrumb__step', undefined, [h('span', 'tacto-breadcrumb__here', { 'aria-current': 'page' }, [item.label])]);
      const link = h('button', 'tacto-breadcrumb__link', { type: 'button', 'data-index': index }, [item.label]);
      stopTracking.push(trackPress(link, (pressed) => { if (pressed) sound.play('tap-down'); }));
      return h('li', 'tacto-breadcrumb__step', undefined, [link, span('tacto-breadcrumb__mark', ['/'])]);
    }));
  };
  const onPointerDown = (event: PointerEvent): void => {
    const link = (event.target as Element).closest<HTMLButtonElement>('.tacto-breadcrumb__link');
    if (!link) return;
    event.preventDefault();
    focusQuietly(link);
  };
  const onClick = (event: MouseEvent): void => {
    const link = (event.target as Element).closest<HTMLButtonElement>('.tacto-breadcrumb__link');
    if (!link) return;
    const index = Number(link.dataset.index);
    const item = items[index];
    sound.play('tap-up');
    if (item) options.onPick?.(item, index);
  };
  el.addEventListener('pointerdown', onPointerDown);
  el.addEventListener('click', onClick);
  setItems(items);
  return {
    el,
    setItems,
    destroy() {
      stopTracking.forEach((stop) => stop());
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('click', onClick);
      el.remove();
    },
  };
}
