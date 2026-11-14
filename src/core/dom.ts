const SVG_NS = 'http://www.w3.org/2000/svg';

type AttrValue = string | number | boolean;
type Attrs = Readonly<Record<string, AttrValue>>;

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, attrs?: Attrs, children?: ReadonlyArray<Node | string>): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (tag === 'button') el.tabIndex = 0;
  if (attrs) for (const key of Object.keys(attrs)) el.setAttribute(key, String(attrs[key]));
  if (children) el.append(...children);
  return el;
}

export function svg<K extends keyof SVGElementTagNameMap>(tag: K, attrs?: Attrs, parent?: Element): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  if (attrs) for (const key of Object.keys(attrs)) el.setAttribute(key, String(attrs[key]));
  if (parent) parent.append(el);
  return el;
}

export function svgFromMarkup(viewBox: string, markup: string, className?: string): SVGSVGElement {
  const root = svg('svg', { viewBox, 'aria-hidden': 'true', focusable: 'false' });
  if (className) root.setAttribute('class', className);
  root.innerHTML = markup;
  return root;
}

export function span(className: string, children?: ReadonlyArray<Node | string>): HTMLSpanElement {
  return h('span', className, undefined, children);
}

export function applyBase(el: HTMLElement, blockClass: string, options: { readonly className?: string; readonly label?: string }): void {
  el.classList.add('tacto', blockClass);
  if (options.className) el.classList.add(...options.className.split(/\s+/).filter(Boolean));
  if (options.label) el.setAttribute('aria-label', options.label);
  el.addEventListener('contextmenu', preventContextMenu);
}

function preventContextMenu(event: Event): void {
  event.preventDefault();
}

export function setState(el: Element, state: string): void {
  el.setAttribute('data-state', state);
}

export function scaleOf(el: Element): number {
  const box = el.getBoundingClientRect();
  const width = (el as HTMLElement).offsetWidth;
  return width > 0 ? box.width / width : 1;
}
