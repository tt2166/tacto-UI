import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span, svgFromMarkup } from '../../core/dom.js';
import { focusQuietly } from '../../core/focus.js';
import { trackPressWithin } from '../../core/pointer.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';

export interface PaginationOptions extends ControlOptions<number> {
  readonly pages: number;
  readonly siblings?: number;
}

export type PaginationControl = TactoControl<number> & {
  setPages(pages: number): void;
};

const BACK = '<path d="M9.5 3.5 5 8l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>';
const ON = '<path d="M6.5 3.5 11 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>';
const GAP = 0;

export function pageSteps(page: number, pages: number, siblings: number): ReadonlyArray<number> {
  const shown = new Set<number>([1, pages]);
  for (let step = page - siblings; step <= page + siblings; step += 1) if (step >= 1 && step <= pages) shown.add(step);
  const ordered = [...shown].sort((a, b) => a - b);
  return ordered.flatMap((step, index) => (index > 0 && step - ordered[index - 1]! > 1 ? [GAP, step] : [step]));
}

export function createPagination(options: PaginationOptions): PaginationControl {
  let pages = Math.max(1, Math.round(options.pages));
  const siblings = Math.max(0, Math.round(options.siblings ?? 1));
  const list = span('tacto-pagination__pages');
  const back = h('button', 'tacto-pagination__key', { type: 'button', 'aria-label': 'Previous page', 'data-step': -1 }, [svgFromMarkup('0 0 16 16', BACK, 'tacto-pagination__arrow')]);
  const on = h('button', 'tacto-pagination__key', { type: 'button', 'aria-label': 'Next page', 'data-step': 1 }, [svgFromMarkup('0 0 16 16', ON, 'tacto-pagination__arrow')]);
  const el = h('nav', undefined, undefined, [h('span', 'tacto-pagination__well', undefined, [back, list, on])]);
  applyBase(el, 'tacto-pagination', { label: options.label ?? 'Pages', className: options.className });
  const clamp = (value: number): number => Math.min(pages, Math.max(1, Math.round(value)));
  const core = createCore<number>(el, clamp(options.value ?? 1), options.onChange);
  const sound = controlSound(options.sound, el);
  const render = (): void => {
    list.replaceChildren(...pageSteps(core.value, pages, siblings).map((step) => {
      if (step === GAP) return span('tacto-pagination__gap', ['…']);
      const key = h('button', 'tacto-pagination__key', { type: 'button', 'data-page': step, 'aria-label': `Page ${step}` }, [String(step)]);
      if (step === core.value) { key.dataset.state = 'on'; key.setAttribute('aria-current', 'page'); }
      return key;
    }));
    back.disabled = core.disabled || core.value <= 1;
    on.disabled = core.disabled || core.value >= pages;
  };
  const go = (page: number, source: ChangeSource): void => {
    const next = clamp(page);
    if (core.disabled || next === core.value) return;
    core.value = next;
    sound.play('tap-up');
    render();
    core.emit(source, true);
  };
  const keyOf = (event: Event): HTMLButtonElement | null => (event.target as Element).closest<HTMLButtonElement>('.tacto-pagination__key');
  const onPointerDown = (event: PointerEvent): void => {
    const key = keyOf(event);
    if (!key || key.disabled) return;
    event.preventDefault();
    focusQuietly(key);
    sound.play('tap-down');
  };
  const onClick = (event: MouseEvent): void => {
    const key = keyOf(event);
    if (!key) return;
    const source: ChangeSource = event.detail === 0 ? 'keyboard' : 'pointer';
    const wasPage = key.dataset.page;
    go(key.dataset.step ? core.value + Number(key.dataset.step) : Number(wasPage), source);
    if (source === 'keyboard' && wasPage) list.querySelector<HTMLButtonElement>('[data-state="on"]')?.focus();
  };
  const stopPressing = trackPressWithin(el, '.tacto-pagination__key');
  el.addEventListener('pointerdown', onPointerDown);
  el.addEventListener('click', onClick);
  core.addCleanup(() => {
    stopPressing();
    el.removeEventListener('pointerdown', onPointerDown);
    el.removeEventListener('click', onClick);
  });
  render();
  const control = exposeControl({ el, core, render, normalise: clamp, applyDisabled: () => { el.removeAttribute('tabindex'); render(); } }, {
    setPages(next: number) { pages = Math.max(1, Math.round(next)); core.value = clamp(core.value); render(); },
  });
  if (options.disabled) control.setDisabled(true);
  return control;
}
