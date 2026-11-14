import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span } from '../../core/dom.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { ControlOptions, TactoControl } from '../../core/types.js';
import { createTrim, type TrimBody } from '../trim/trim.js';

export interface SelectorItem {
  readonly value: string;
  readonly label: string;
}

export interface SelectorOptions extends ControlOptions<string> {
  readonly items: ReadonlyArray<SelectorItem>;
  readonly title?: string;
  readonly body?: TrimBody;
  readonly legend?: 'names' | 'lamps';
  readonly size?: number;
  readonly index?: 'keyhole' | 'line';
}

export type SelectorControl = TactoControl<string>;

const DEFAULT_SIZE = 84;

export function createSelector(options: SelectorOptions): SelectorControl {
  const items = options.items;
  if (!items.length) throw new Error('tacto-ui: createSelector needs at least one item');
  const indexOf = (value: string): number => Math.max(0, items.findIndex((item) => item.value === value));
  const known = (value: string): string => items[indexOf(value)]!.value;
  const el = h('div', undefined, { role: 'group' });
  applyBase(el, 'tacto-selector', { label: options.label ?? options.title ?? 'Selector', className: options.className });

  if (options.legend === 'lamps') el.dataset.legend = 'lamps';
  if (options.index === 'line') el.style.setProperty('--tacto-selector-spread', String(270 / (45 * Math.max(1, items.length - 1))));
  const core = createCore<string>(el, known(options.value ?? items[0]!.value), options.onChange);
  const sound = controlSound(options.sound, el);
  const knob = createTrim({
    label: options.label ?? options.title ?? 'Selector',
    min: 0,
    max: Math.max(1, items.length - 1),
    step: 1,
    value: indexOf(core.value),
    size: options.size ?? DEFAULT_SIZE,
    pullRange: 28 * items.length,
    format: (index) => items[Math.round(index)]?.label ?? '',
    finish: options.body === 'ink' ? 'plate' : 'ink',
    ...(options.body ? { body: options.body } : {}),
    ...(options.index ? { index: options.index } : {}),
    ...(options.sound === undefined ? {} : { sound: options.sound }),
  });
  const choices = items.map((item) => h('button', 'tacto-selector__choice', { type: 'button', tabindex: '-1', 'aria-hidden': 'true', 'data-value': item.value }, [span('tacto-selector__lamp'), span('tacto-selector__text', [item.label])]));
  const legend = h('div', 'tacto-selector__legend', undefined, [...(options.title ? [span('tacto-selector__title', [options.title])] : []), ...choices]);
  el.append(h('div', 'tacto-selector__knob', undefined, [knob.el]), legend);

  const render = (): void => {
    choices.forEach((choice, index) => { choice.dataset.state = items[index]!.value === core.value ? 'on' : 'off'; });
    el.dataset.value = core.value;
  };
  const stopKnob = knob.onChange((index, detail) => {
    const next = items[Math.round(index)]!.value;
    if (next === core.value) return;
    core.value = next;
    render();
    core.emit(detail.source, detail.committed);
  });
  const onChoice = (event: MouseEvent): void => {
    const choice = (event.target as Element).closest<HTMLButtonElement>('.tacto-selector__choice');
    if (!choice || core.disabled) return;
    const next = known(choice.dataset.value ?? '');
    sound.play('tap-up');
    if (next === core.value) return;
    core.value = next;
    knob.set(indexOf(next), { silent: true });
    render();
    core.emit('pointer', true);
  };
  legend.addEventListener('click', onChoice);
  core.addCleanup(() => { stopKnob(); legend.removeEventListener('click', onChoice); knob.destroy(); });
  render();

  const control = exposeControl({
    el, core,
    render: () => { knob.set(indexOf(core.value), { silent: true }); render(); },
    normalise: known,
    applyDisabled: (disabled) => { el.removeAttribute('tabindex'); knob.setDisabled(disabled); choices.forEach((choice) => { choice.disabled = disabled; }); },
  });
  if (options.disabled) control.setDisabled(true);
  return control;
}
