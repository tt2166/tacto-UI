import { createFloating, pointAnchor, type Floating } from '../../core/floating.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { TactoPart } from '../../core/types.js';
import { createMenuList, type MenuItem } from '../menu/menu-list.js';

export interface ContextMenuOptions {
  readonly items: ReadonlyArray<MenuItem>;
  readonly label?: string;
  readonly sound?: boolean;
}

export type ContextMenuControl = TactoPart & {
  openAt(x: number, y: number): void;
  close(): void;
};

const LONG_PRESS_MS = 520;
const LONG_PRESS_SLOP = 8;

export function createContextMenu(target: HTMLElement, options: ContextMenuOptions): ContextMenuControl {
  const sound = controlSound(options.sound, target);
  let floating: Floating | null = null;
  const close = (): void => { floating?.close(); };
  const list = createMenuList(options.items, options.label ?? 'Actions', sound, close);
  const openAt = (x: number, y: number): void => {
    close();
    floating = createFloating(list.el, { anchor: pointAnchor(x, y), gap: 2 });
    floating.open();
    sound.play('tap-up');
    list.focusFirst();
  };
  let timer = 0;
  let from = { x: 0, y: 0 };
  const onContext = (event: MouseEvent): void => {
    event.preventDefault();
    openAt(event.clientX, event.clientY);
  };
  const onDown = (event: PointerEvent): void => {
    if (event.pointerType === 'mouse') return;
    from = { x: event.clientX, y: event.clientY };
    window.clearTimeout(timer);
    timer = window.setTimeout(() => openAt(from.x, from.y), LONG_PRESS_MS);
  };
  const onMove = (event: PointerEvent): void => {
    if (Math.hypot(event.clientX - from.x, event.clientY - from.y) > LONG_PRESS_SLOP) window.clearTimeout(timer);
  };
  const cancel = (): void => { window.clearTimeout(timer); };
  target.addEventListener('contextmenu', onContext);
  target.addEventListener('pointerdown', onDown);
  target.addEventListener('pointermove', onMove);
  target.addEventListener('pointerup', cancel);
  target.addEventListener('pointercancel', cancel);
  target.dataset.tactoContextMenu = '';
  return {
    el: list.el,
    openAt,
    close,
    destroy() {
      cancel();
      close();
      list.destroy();
      target.removeEventListener('contextmenu', onContext);
      target.removeEventListener('pointerdown', onDown);
      target.removeEventListener('pointermove', onMove);
      target.removeEventListener('pointerup', cancel);
      target.removeEventListener('pointercancel', cancel);
      delete target.dataset.tactoContextMenu;
    },
  };
}
