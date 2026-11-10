import { applyBase, h, span } from '../../core/dom.js';
import type { TactoPart } from '../../core/types.js';

export interface ReadoutOptions {
  readonly label: string;
  readonly value?: string;
  readonly unit?: string;
  readonly className?: string;
}

export type ReadoutControl = TactoPart & {
  setValue(value: string, unit?: string): void;
  setLabel(label: string): void;
  setAlert(alert: boolean): void;
};

export function createReadout(options: ReadoutOptions): ReadoutControl {
  const label = span('tacto-readout__label', [options.label]);
  const figure = span('tacto-readout__value', [options.value ?? '']);
  const unit = span('tacto-readout__unit', [options.unit ?? '']);
  const el = h('div', undefined, { role: 'group' }, [label, span('tacto-readout__line', [figure, unit])]);
  applyBase(el, 'tacto-readout', { className: options.className });
  const name = (): void => el.setAttribute('aria-label', `${label.textContent ?? ''} ${figure.textContent ?? ''} ${unit.textContent ?? ''}`.trim());
  name();
  return {
    el,
    setValue(value, nextUnit) {
      figure.textContent = value;
      if (nextUnit !== undefined) unit.textContent = nextUnit;
      name();
    },
    setLabel(next) { label.textContent = next; name(); },
    setAlert(alert) { el.dataset.state = alert ? 'alert' : 'normal'; },
    destroy() { el.remove(); },
  };
}
