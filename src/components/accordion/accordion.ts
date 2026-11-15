import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span, svgFromMarkup } from '../../core/dom.js';
import { focusQuietly } from '../../core/focus.js';
import { trackPress } from '../../core/pointer.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';

export interface AccordionItem {
  readonly title: string;
  readonly text?: string;
  readonly content?: HTMLElement;
}

export interface AccordionOptions extends ControlOptions<number> {
  readonly items: ReadonlyArray<AccordionItem>;
}

export type AccordionControl = TactoControl<number>;

export const ACCORDION_CLOSED = -1;

const CHEVRON = '<path d="M4 6.2 8 10.2 12 6.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>';
let accordionCount = 0;

export function createAccordion(options: AccordionOptions): AccordionControl {
  accordionCount += 1;
  const el = h('div');
  applyBase(el, 'tacto-accordion', { label: options.label, className: options.className });
  const keys: HTMLButtonElement[] = [];
  const panels: HTMLElement[] = [];
  options.items.forEach((item, index) => {
    const panelId = `tacto-accordion-${accordionCount}-${index}`;
    const key = h('button', 'tacto-accordion__key', { type: 'button', 'aria-controls': panelId, 'data-index': index }, [
      span('tacto-accordion__number', [String(index + 1).padStart(2, '0')]),
      span('tacto-accordion__title', [item.title]),
      span('tacto-accordion__lamp'),
      svgFromMarkup('0 0 16 16', CHEVRON, 'tacto-accordion__chevron'),
    ]);
    const inner = h('div', 'tacto-accordion__content', undefined, item.content ? [item.content] : [item.text ?? '']);
    const panel = h('div', 'tacto-accordion__panel', { id: panelId, role: 'region', 'aria-label': item.title }, [inner]);
    keys.push(key);
    panels.push(panel);
    el.append(h('div', 'tacto-accordion__item', undefined, [h('div', 'tacto-accordion__well', undefined, [key]), panel]));
  });
  const normalise = (value: number): number => (Number.isInteger(value) && value >= 0 && value < keys.length ? value : ACCORDION_CLOSED);
  const core = createCore<number>(el, normalise(options.value ?? ACCORDION_CLOSED), options.onChange);
  const sound = controlSound(options.sound, el);
  const render = (): void => {
    keys.forEach((key, index) => {
      const open = index === core.value;
      key.setAttribute('aria-expanded', String(open));
      key.closest('.tacto-accordion__item')?.setAttribute('data-state', open ? 'open' : 'closed');
      panels[index]?.toggleAttribute('inert', !open);
    });
  };
  const toggle = (index: number, source: ChangeSource): void => {
    if (core.disabled) return;
    core.value = core.value === index ? ACCORDION_CLOSED : index;
    sound.play(core.value === ACCORDION_CLOSED ? 'latch-off' : 'latch-on');
    render();
    core.emit(source, true);
  };
  const keyOf = (event: Event): HTMLButtonElement | null => (event.target as Element).closest<HTMLButtonElement>('.tacto-accordion__key');
  const onPointerDown = (event: PointerEvent): void => {
    const key = keyOf(event);
    if (!key) return;
    event.preventDefault();
    focusQuietly(key);
  };
  const onClick = (event: MouseEvent): void => {
    const key = keyOf(event);
    if (key) toggle(Number(key.dataset.index), event.detail === 0 ? 'keyboard' : 'pointer');
  };
  const onKey = (event: KeyboardEvent): void => {
    const key = keyOf(event);
    if (!key) return;
    const index = Number(key.dataset.index);
    const next = event.key === 'ArrowDown' ? index + 1 : event.key === 'ArrowUp' ? index - 1 : event.key === 'Home' ? 0 : event.key === 'End' ? keys.length - 1 : -1;
    const target = keys[next];
    if (!target) return;
    event.preventDefault();
    target.focus();
  };
  const pressTrackers = keys.map((key) => trackPress(key));
  el.addEventListener('pointerdown', onPointerDown);
  el.addEventListener('click', onClick);
  el.addEventListener('keydown', onKey);
  core.addCleanup(() => {
    pressTrackers.forEach((stop) => stop());
    el.removeEventListener('pointerdown', onPointerDown);
    el.removeEventListener('click', onClick);
    el.removeEventListener('keydown', onKey);
  });
  render();
  const control = exposeControl({
    el, core, render, normalise,
    applyDisabled: (disabled) => { el.removeAttribute('tabindex'); keys.forEach((key) => { key.disabled = disabled; }); },
  });
  if (options.disabled) control.setDisabled(true);
  return control;
}
