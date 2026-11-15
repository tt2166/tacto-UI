import type { ChangeHandler, TactoControl } from '../../core/types.js';
import { ACCORDION_CLOSED, createAccordion } from '../accordion/accordion.js';

export interface CollapsibleOptions {
  readonly title: string;
  readonly text?: string;
  readonly content?: HTMLElement;
  readonly value?: boolean;
  readonly label?: string;
  readonly disabled?: boolean;
  readonly sound?: boolean;
  readonly className?: string;
  readonly onChange?: ChangeHandler<boolean>;
}

export type CollapsibleControl = TactoControl<boolean>;

const OPEN = 0;

export function createCollapsible(options: CollapsibleOptions): CollapsibleControl {
  const inner = createAccordion({
    items: [{ title: options.title, text: options.text, content: options.content }],
    value: options.value ? OPEN : ACCORDION_CLOSED,
    label: options.label ?? options.title,
    disabled: options.disabled,
    sound: options.sound,
    className: options.className,
  });
  inner.el.dataset.variant = 'single';
  const control: CollapsibleControl = {
    el: inner.el,
    get value() { return inner.value === OPEN; },
    set(value, setOptions) { inner.set(value ? OPEN : ACCORDION_CLOSED, setOptions); },
    setDisabled(disabled) { inner.setDisabled(disabled); },
    onChange(handler) { return inner.onChange((value, detail) => handler(value === OPEN, { ...detail, value: value === OPEN })); },
    destroy() { inner.destroy(); },
  };
  if (options.onChange) control.onChange(options.onChange);
  return control;
}
