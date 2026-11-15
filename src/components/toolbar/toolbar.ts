import { applyBase, h, span } from '../../core/dom.js';
import type { TactoPart } from '../../core/types.js';

export interface ToolbarOptions {
  readonly groups: ReadonlyArray<ReadonlyArray<HTMLElement>>;
  readonly label?: string;
  readonly className?: string;
}

const STOPS = 'button:not(:disabled),[role="slider"],[role="spinbutton"],input:not(:disabled)';

export function createToolbar(options: ToolbarOptions): TactoPart {
  const el = h('div', undefined, { role: 'toolbar' }, options.groups.flatMap((group, index) => [
    ...(index > 0 ? [span('tacto-toolbar__rule')] : []),
    span('tacto-toolbar__group', group),
  ]));
  applyBase(el, 'tacto-toolbar', { label: options.label ?? 'Tools', className: options.className });
  const stops = (): HTMLElement[] => [...el.querySelectorAll<HTMLElement>(STOPS)];
  const rove = (current: HTMLElement | null): void => {
    const all = stops();
    const keep = current && all.includes(current) ? current : all[0];
    all.forEach((stop) => { stop.tabIndex = stop === keep ? 0 : -1; });
  };
  const onKey = (event: KeyboardEvent): void => {
    const move = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : event.key === 'Home' ? -Infinity : event.key === 'End' ? Infinity : 0;
    if (!move || (event.target instanceof HTMLInputElement && event.target.type === 'text')) return;
    const all = stops();
    const at = all.indexOf(document.activeElement as HTMLElement);
    if (at < 0) return;
    const next = all[move === -Infinity ? 0 : move === Infinity ? all.length - 1 : (at + move + all.length) % all.length];
    if (!next) return;
    event.preventDefault();
    rove(next);
    next.focus();
  };
  const onFocus = (event: FocusEvent): void => { if (event.target instanceof HTMLElement && event.target.matches(STOPS)) rove(event.target); };
  el.addEventListener('keydown', onKey);
  el.addEventListener('focusin', onFocus);
  rove(null);
  return {
    el,
    destroy() {
      el.removeEventListener('keydown', onKey);
      el.removeEventListener('focusin', onFocus);
      el.remove();
    },
  };
}
