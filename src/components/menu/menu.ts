import { applyBase, h } from '../../core/dom.js';
import { createFloating } from '../../core/floating.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { TactoPart } from '../../core/types.js';
import { createKey, KEY_ICONS } from '../key/key.js';
import { createMenuList, type MenuItem } from './menu-list.js';

export type { MenuItem } from './menu-list.js';

export interface MenuOptions {
  readonly items: ReadonlyArray<MenuItem>;
  readonly label?: string;
  readonly icon?: string;
  readonly size?: number;
  readonly sound?: boolean;
  readonly className?: string;
}

export type MenuControl = TactoPart & {
  readonly isOpen: boolean;
  open(): void;
  close(): void;
};

export function createMenu(options: MenuOptions): MenuControl {
  const label = options.label ?? 'Menu';
  const el = h('span');
  applyBase(el, 'tacto-menu', { className: options.className });
  const sound = controlSound(options.sound, el);
  const key = createKey({ variant: 'round', plate: false, size: options.size ?? 40, label, icon: options.icon ?? KEY_ICONS.more, sound: options.sound, onPress: () => { if (floating.isOpen) floating.close(); else open(); } });
  key.button.setAttribute('aria-haspopup', 'menu');
  key.button.setAttribute('aria-expanded', 'false');
  el.append(key.el);
  const list = createMenuList(options.items, label, sound, () => { floating.close(); key.button.focus({ preventScroll: true }); });
  const floating = createFloating(list.el, {
    anchor: () => key.el.getBoundingClientRect(),
    owner: el,
    align: 'end',
    onClose: () => key.button.setAttribute('aria-expanded', 'false'),
  });
  function open(): void {
    floating.open();
    key.button.setAttribute('aria-expanded', 'true');
    list.focusFirst();
  }
  return {
    el,
    get isOpen() { return floating.isOpen; },
    open,
    close: floating.close,
    destroy() { floating.destroy(); list.destroy(); key.destroy(); el.remove(); },
  };
}
