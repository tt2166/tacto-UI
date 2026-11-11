import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span } from '../../core/dom.js';
import type { ControlOptions, TactoControl, TactoPart } from '../../core/types.js';

export type ScreenVariant = 'lcd' | 'oled';

export interface ScreenOptions extends Omit<ControlOptions<string>, 'sound'> {
  readonly glass?: ScreenVariant;
  readonly caption?: string;
  readonly note?: string;
  readonly body?: TactoPart | HTMLElement;
}

export type ScreenControl = TactoControl<string> & {
  readonly glass: HTMLElement;
  setCaption(caption: string): void;
  setNote(note: string): void;
  show(caption: string, value: string, note?: string): void;
};

export function createScreen(options: ScreenOptions = {}): ScreenControl {
  const el = h('div', undefined, { role: 'group' });
  applyBase(el, 'tacto-screen', { label: options.label ?? 'Screen', className: options.className });
  const caption = span('tacto-screen__caption', [options.caption ?? '']);
  const value = span('tacto-screen__value');
  const note = span('tacto-screen__note', [options.note ?? '']);
  const body = options.body ? (options.body instanceof HTMLElement ? options.body : options.body.el) : null;
  const middle = body ? span('tacto-screen__body', [body]) : value;
  const glass = h('div', 'tacto-screen__glass', undefined, [caption, middle, note, span('tacto-screen__sheen')]);
  el.dataset.variant = options.glass ?? 'lcd';
  if (body) el.toggleAttribute('data-body', true);
  el.append(glass);

  const core = createCore<string>(el, options.value ?? '', options.onChange);
  const render = (): void => { value.textContent = core.value; };
  render();

  const control = exposeControl({
    el, core, render, normalise: (next: string) => String(next ?? ''),
    applyDisabled: () => { el.removeAttribute('tabindex'); },
  }, {
    glass,
    setCaption: (next: string) => { caption.textContent = next; },
    setNote: (next: string) => { note.textContent = next; },
    show: (nextCaption: string, nextValue: string, nextNote?: string) => {
      caption.textContent = nextCaption;
      if (nextNote !== undefined) note.textContent = nextNote;
      core.value = nextValue;
      render();
    },
  });
  if (options.disabled) control.setDisabled(true);
  return control;
}
