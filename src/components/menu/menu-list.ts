import { h, span, svgFromMarkup } from '../../core/dom.js';
import { trackPressWithin } from '../../core/pointer.js';
import type { ControlSound } from '../../core/sound/control-sound.js';

export interface MenuItem {
  readonly label: string;
  readonly hint?: string;
  readonly checked?: boolean;
  readonly disabled?: boolean;
  readonly danger?: boolean;
  readonly rule?: boolean;
  readonly onPick?: (checked: boolean) => void;
}

export interface MenuList {
  readonly el: HTMLElement;
  focusFirst(): void;
  destroy(): void;
}

const CHECK = '<path d="M2.5 6.2l2.6 2.6 5.4-6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>';

export function createMenuList(items: ReadonlyArray<MenuItem>, label: string, sound: ControlSound, onDone: () => void): MenuList {
  const checks = items.map((item) => item.checked === true);
  const rows = items.map((item, index) => {
    const checkable = item.checked !== undefined;
    const row = h('button', 'tacto-menu__item', { type: 'button', role: checkable ? 'menuitemcheckbox' : 'menuitem', 'data-index': index, tabindex: -1 }, [
      span('tacto-menu__check', checkable ? [svgFromMarkup('0 0 13 11', CHECK, 'tacto-menu__tick')] : []),
      span('tacto-menu__label', [item.label]),
      span('tacto-menu__hint', [item.hint ?? '']),
    ]);
    if (checkable) row.setAttribute('aria-checked', String(checks[index]));
    if (item.danger) row.dataset.variant = 'danger';
    row.disabled = item.disabled === true;
    return row;
  });
  const el = h('div', 'tacto-menu__list', { role: 'menu', 'aria-label': label }, rows.flatMap((row, index) => (items[index]?.rule ? [h('span', 'tacto-menu__rule', { role: 'separator' }), row] : [row])));
  const live = (): HTMLButtonElement[] => rows.filter((row) => !row.disabled);
  const onClick = (event: MouseEvent): void => {
    const row = (event.target as Element).closest<HTMLButtonElement>('.tacto-menu__item');
    if (!row) return;
    const index = Number(row.dataset.index);
    const item = items[index];
    if (!item) return;
    sound.play('tap-up');
    if (item.checked !== undefined) {
      checks[index] = !checks[index];
      row.setAttribute('aria-checked', String(checks[index]));
    }
    item.onPick?.(checks[index] === true);
    onDone();
  };
  const onPointerDown = (event: PointerEvent): void => {
    if ((event.target as Element).closest('.tacto-menu__item:not(:disabled)')) sound.play('tap-down');
  };
  const onKey = (event: KeyboardEvent): void => {
    const all = live();
    const at = all.indexOf(document.activeElement as HTMLButtonElement);
    const next = event.key === 'ArrowDown' ? at + 1 : event.key === 'ArrowUp' ? at - 1 : event.key === 'Home' ? 0 : event.key === 'End' ? all.length - 1 : null;
    if (next === null) return;
    event.preventDefault();
    all[(next + all.length) % all.length]?.focus();
  };
  const onHover = (event: PointerEvent): void => {
    const row = (event.target as Element).closest<HTMLButtonElement>('.tacto-menu__item:not(:disabled)');
    if (row && event.pointerType === 'mouse') row.focus({ preventScroll: true });
  };
  const stopPressing = trackPressWithin(el, '.tacto-menu__item');
  el.addEventListener('click', onClick);
  el.addEventListener('pointerdown', onPointerDown);
  el.addEventListener('keydown', onKey);
  el.addEventListener('pointermove', onHover);
  return {
    el,
    focusFirst() { live()[0]?.focus({ preventScroll: true }); },
    destroy() {
      stopPressing();
      el.removeEventListener('click', onClick);
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('keydown', onKey);
      el.removeEventListener('pointermove', onHover);
      el.remove();
    },
  };
}
