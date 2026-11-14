import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span, svg } from '../../core/dom.js';
import type { ControlOptions, TactoControl } from '../../core/types.js';

export type LcdSize = 'sm' | 'md' | 'lg';
export type LcdGlass = 'lcd' | 'oled';

export interface LcdOptions extends Omit<ControlOptions<string>, 'sound'> {
  readonly tag?: string;
  readonly size?: LcdSize;
  readonly glass?: LcdGlass;
  readonly digits?: number;
}

export type LcdControl = TactoControl<string> & {
  setTag(tag: string): void;
};

type Segment = 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g';

const SEGMENT_SHAPES: Record<Segment, string> = {
  a: '1.6,0.6 8.4,0.6 7.2,2.2 2.8,2.2',
  b: '9.4,1.4 9.4,7.9 8.7,8.5 7.8,7.6 7.8,3',
  c: '9.4,10.1 9.4,16.6 7.8,15 7.8,10.4 8.7,9.5',
  d: '2.8,15.8 7.2,15.8 8.4,17.4 1.6,17.4',
  e: '0.6,10.1 1.3,9.5 2.2,10.4 2.2,15 0.6,16.6',
  f: '0.6,1.4 2.2,3 2.2,7.6 1.3,8.5 0.6,7.9',
  g: '1.9,9 2.9,8.2 7.1,8.2 8.1,9 7.1,9.8 2.9,9.8',
};
const SEGMENTS = Object.keys(SEGMENT_SHAPES) as ReadonlyArray<Segment>;

export const LCD_GLYPHS: Readonly<Record<string, string>> = {
  '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg',
  '-': 'g', '_': 'd', ' ': '',
  A: 'abcefg', b: 'cdefg', C: 'adef', c: 'deg', d: 'bcdeg', E: 'adefg', F: 'aefg', H: 'bcefg', h: 'cefg', L: 'def', n: 'ceg', o: 'cdeg', P: 'abefg', r: 'eg', t: 'defg', U: 'bcdef', u: 'cde',
};

const MARK_DOTS: Readonly<Record<string, ReadonlyArray<number>>> = { ':': [6, 12], '.': [16.5] };
const DIGIT_BOX = '0 0 10 18';
const MARK_BOX = '0 0 4 18';

function litSegments(character: string): string {
  return LCD_GLYPHS[character] ?? LCD_GLYPHS[character.toUpperCase()] ?? LCD_GLYPHS[character.toLowerCase()] ?? '';
}

function drawCharacter(character: string): SVGSVGElement {
  const dots = MARK_DOTS[character];
  if (dots) {
    const mark = svg('svg', { viewBox: MARK_BOX, class: 'tacto-lcd__mark', 'aria-hidden': 'true', focusable: 'false' });
    dots.forEach((cy) => svg('circle', { cx: 2, cy, r: 0.95 }, mark));
    return mark;
  }
  const digit = svg('svg', { viewBox: DIGIT_BOX, class: 'tacto-lcd__digit', 'aria-hidden': 'true', focusable: 'false' });
  const lit = litSegments(character);
  SEGMENTS.forEach((segment) => {
    const shape = svg('polygon', { points: SEGMENT_SHAPES[segment], class: 'tacto-lcd__segment' }, digit);
    if (lit.includes(segment)) shape.setAttribute('data-lit', '');
  });
  return digit;
}

export function createLcd(options: LcdOptions = {}): LcdControl {
  const tag = span('tacto-lcd__tag', [options.tag ?? '']);
  const row = span('tacto-lcd__digits');
  const el = h('div', undefined, { role: 'img' }, [tag, row]);
  applyBase(el, 'tacto-lcd', { className: options.className });
  el.dataset.variant = options.glass ?? 'lcd';
  el.dataset.size = options.size ?? 'md';
  const name = options.label ?? options.tag ?? 'Readout';
  const places = options.digits ?? 0;
  const core = createCore<string>(el, options.value ?? '', options.onChange);
  const render = (): void => {
    const marks = [...core.value].filter((character) => MARK_DOTS[character]).length;
    const shown = core.value.padStart(places + marks, ' ');
    row.replaceChildren(...[...shown].map(drawCharacter));
    el.setAttribute('aria-label', `${name} ${core.value}`.trim());
  };
  render();
  return exposeControl({ el, core, render, normalise: (value: string) => value, applyDisabled: () => { el.removeAttribute('tabindex'); } }, {
    setTag(next: string) { tag.textContent = next; },
  });
}
