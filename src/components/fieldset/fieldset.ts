import { applyBase, h } from '../../core/dom.js';
import type { TactoPart } from '../../core/types.js';

export interface FieldsetOptions {
  readonly legend: string;
  readonly hint?: string;
  readonly content?: ReadonlyArray<HTMLElement>;
  readonly disabled?: boolean;
  readonly className?: string;
}

export type FieldsetControl = TactoPart & {
  readonly body: HTMLElement;
  setDisabled(disabled: boolean): void;
};

export function createFieldset(options: FieldsetOptions): FieldsetControl {
  const body = h('div', 'tacto-fieldset__body', undefined, options.content ?? []);
  const el = h('fieldset', undefined, undefined, [h('legend', 'tacto-fieldset__legend', undefined, [options.legend]), body, ...(options.hint ? [h('p', 'tacto-fieldset__hint', undefined, [options.hint])] : [])]);
  applyBase(el, 'tacto-fieldset', { className: options.className });
  const setDisabled = (disabled: boolean): void => {
    el.disabled = disabled;
    el.toggleAttribute('data-disabled', disabled);
  };
  if (options.disabled) setDisabled(true);
  return { el, body, setDisabled, destroy() { el.remove(); } };
}
