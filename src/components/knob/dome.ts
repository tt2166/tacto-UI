import { h } from '../../core/dom.js';

const disc = (part: string): HTMLElement => h('i', `tacto-dome__disc tacto-dome__${part}`);

export function buildDome(root: HTMLElement): HTMLSpanElement {
  const base = h('span', 'tacto-dome__layer', undefined, [disc('base-edge'), disc('base-bevel'), disc('base-face')]);
  const cap = h('span', 'tacto-dome__layer', undefined, [disc('cap-edge'), disc('cap-bevel'), disc('cap-face')]);
  const rotor = h('span', 'tacto-dome__rotor');
  root.append(base, cap, rotor);
  return rotor;
}
