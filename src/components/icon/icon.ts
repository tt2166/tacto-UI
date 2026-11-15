import { applyBase, h, svgFromMarkup } from '../../core/dom.js';
import type { TactoPart } from '../../core/types.js';
import { KEY_ICONS } from '../key/key.js';

export type IconName = keyof typeof KEY_ICONS;

export interface IconOptions {
  readonly name: IconName;
  readonly size?: number;
  readonly label?: string;
  readonly className?: string;
}

export const ICON_NAMES = Object.keys(KEY_ICONS) as ReadonlyArray<IconName>;
const ICON_BOX = '0 0 26 26';

export function createIcon(options: IconOptions): TactoPart {
  const el = h('span', undefined, options.label ? { role: 'img' } : { 'aria-hidden': 'true' }, [svgFromMarkup(ICON_BOX, KEY_ICONS[options.name], 'tacto-icon__glyph')]);
  applyBase(el, 'tacto-icon', { label: options.label, className: options.className });
  if (options.size) el.style.setProperty('--tacto-icon-size', `${options.size}px`);
  return { el, destroy() { el.remove(); } };
}
