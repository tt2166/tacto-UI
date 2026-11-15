import { applyBase, h } from '../../core/dom.js';
import { focusQuietly } from '../../core/focus.js';
import { createFloating, type Floating } from '../../core/floating.js';
import { trackPress } from '../../core/pointer.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { TactoPart } from '../../core/types.js';
import { createMenuList, type MenuItem, type MenuList } from '../menu/menu-list.js';

export interface MenubarMenu {
  readonly label: string;
  readonly items: ReadonlyArray<MenuItem>;
}

export interface MenubarOptions {
  readonly menus: ReadonlyArray<MenubarMenu>;
  readonly label?: string;
  readonly sound?: boolean;
  readonly className?: string;
}

export type MenubarControl = TactoPart & {
  close(): void;
};

const NONE = -1;

export function createMenubar(options: MenubarOptions): MenubarControl {
  const titles = options.menus.map((menu, index) => h('button', 'tacto-menubar__title', { type: 'button', role: 'menuitem', 'aria-haspopup': 'menu', 'aria-expanded': 'false', 'data-menu': index, tabindex: index === 0 ? 0 : -1 }, [menu.label]));
  const el = h('div', undefined, { role: 'menubar' }, [h('span', 'tacto-menubar__well', { role: 'presentation' }, titles)]);
  applyBase(el, 'tacto-menubar', { label: options.label ?? 'Menu bar', className: options.className });
  const sound = controlSound(options.sound, el);
  let openIndex = NONE;
  let floating: Floating | null = null;
  let list: MenuList | null = null;
  const close = (): void => { floating?.close(); };
  const open = (index: number): void => {
    const menu = options.menus[index];
    const title = titles[index];
    if (!menu || !title) return;
    close();
    openIndex = index;
    const made = createMenuList(menu.items, menu.label, sound, () => { close(); title.focus({ preventScroll: true }); });
    list = made;
    floating = createFloating(made.el, {
      anchor: () => title.getBoundingClientRect(),
      owner: el,
      gap: 6,
      onClose: () => {
        title.setAttribute('aria-expanded', 'false');
        title.dataset.state = 'off';
        made.destroy();
        if (list === made) { list = null; openIndex = NONE; }
      },
    });
    made.el.addEventListener('keydown', onMenuKey);
    floating.open();
    title.setAttribute('aria-expanded', 'true');
    title.dataset.state = 'on';
    made.focusFirst();
  };
  const step = (from: number, move: number): number => (from + move + titles.length) % titles.length;
  function onMenuKey(event: KeyboardEvent): void {
    const move = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!move || openIndex === NONE) return;
    event.preventDefault();
    sound.play('tap-down');
    open(step(openIndex, move));
  }
  const titleOf = (event: Event): HTMLButtonElement | null => (event.target as Element).closest<HTMLButtonElement>('.tacto-menubar__title');
  const onPointerDown = (event: PointerEvent): void => {
    const title = titleOf(event);
    if (!title) return;
    event.preventDefault();
    focusQuietly(title);
  };
  const onClick = (event: MouseEvent): void => {
    const title = titleOf(event);
    if (!title) return;
    const index = Number(title.dataset.menu);
    sound.play('tap-up');
    if (openIndex === index) close(); else open(index);
  };
  const onKey = (event: KeyboardEvent): void => {
    const title = titleOf(event);
    if (!title) return;
    const index = Number(title.dataset.menu);
    if (event.key === 'ArrowDown') { event.preventDefault(); open(index); return; }
    const move = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!move) return;
    event.preventDefault();
    const next = titles[step(index, move)];
    titles.forEach((other) => { other.tabIndex = other === next ? 0 : -1; });
    next?.focus();
  };
  const onHover = (event: PointerEvent): void => {
    const title = titleOf(event);
    if (!title || openIndex === NONE || event.pointerType !== 'mouse') return;
    const index = Number(title.dataset.menu);
    if (index !== openIndex) open(index);
  };
  const trackers = titles.map((title) => trackPress(title, (pressed) => { if (pressed) sound.play('tap-down'); }));
  el.addEventListener('pointerdown', onPointerDown);
  el.addEventListener('click', onClick);
  el.addEventListener('keydown', onKey);
  el.addEventListener('pointerover', onHover);
  return {
    el,
    close,
    destroy() {
      close();
      trackers.forEach((stop) => stop());
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('click', onClick);
      el.removeEventListener('keydown', onKey);
      el.removeEventListener('pointerover', onHover);
      el.remove();
    },
  };
}
