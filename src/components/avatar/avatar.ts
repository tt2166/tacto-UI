import { applyBase, h, span } from '../../core/dom.js';
import type { TactoPart } from '../../core/types.js';

export interface AvatarOptions {
  readonly name: string;
  readonly initials?: string;
  readonly size?: number;
  readonly className?: string;
}

export type AvatarControl = TactoPart & {
  setName(name: string, initials?: string): void;
};

const MOST_INITIALS = 2;

export function initialsOf(name: string): string {
  return name.trim().split(/[\s._-]+/).filter(Boolean).slice(0, MOST_INITIALS).map((word) => word.charAt(0).toUpperCase()).join('');
}

export function createAvatar(options: AvatarOptions): AvatarControl {
  const text = span('tacto-avatar__text');
  const el = h('span', undefined, { role: 'img' }, [span('tacto-avatar__matrix'), text]);
  applyBase(el, 'tacto-avatar', { className: options.className });
  if (options.size) el.style.setProperty('--tacto-avatar-size', `${options.size}px`);
  const setName = (name: string, initials?: string): void => {
    text.textContent = initials ?? initialsOf(name);
    el.setAttribute('aria-label', name);
  };
  setName(options.name, options.initials);
  return { el, setName, destroy() { el.remove(); } };
}
