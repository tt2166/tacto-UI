import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span } from '../../core/dom.js';
import type { ControlOptions, TactoControl } from '../../core/types.js';

export interface BarGraphOptions extends Omit<ControlOptions<ReadonlyArray<number>>, 'sound'> {
  readonly channels: ReadonlyArray<string>;
  readonly max?: number;
  readonly segments?: number;
  readonly warnAt?: number;
}

export type BarGraphControl = TactoControl<ReadonlyArray<number>>;

export function createBarGraph(options: BarGraphOptions): BarGraphControl {
  const max = options.max ?? 100;
  const count = Math.max(4, Math.round(options.segments ?? 12));
  const warnFrom = Math.round(((options.warnAt ?? max * 0.8) / max) * count);
  const columns = options.channels.map((name) => {
    const cells = Array.from({ length: count }, () => span('tacto-bar-graph__cell'));
    return { cells, el: span('tacto-bar-graph__channel', [span('tacto-bar-graph__column', cells), span('tacto-bar-graph__name', [name])]) };
  });
  const el = h('div', undefined, { role: 'img' }, [span('tacto-bar-graph__glass', columns.map((column) => column.el))]);
  applyBase(el, 'tacto-bar-graph', { className: options.className });
  const name = options.label ?? 'Levels';
  const normalise = (values: ReadonlyArray<number>): ReadonlyArray<number> => options.channels.map((_, index) => Math.min(max, Math.max(0, values[index] ?? 0)));
  const core = createCore<ReadonlyArray<number>>(el, normalise(options.value ?? []), options.onChange);
  const render = (): void => {
    columns.forEach((column, channel) => {
      const lit = Math.round(((core.value[channel] ?? 0) / max) * count);
      column.cells.forEach((cell, index) => {
        const level = count - 1 - index;
        cell.dataset.state = level >= lit ? 'off' : level >= warnFrom ? 'warn' : 'on';
      });
    });
    el.setAttribute('aria-label', `${name}: ${options.channels.map((channel, index) => `${channel} ${Math.round(core.value[index] ?? 0)}`).join(', ')}`);
  };
  render();
  return exposeControl({ el, core, render, normalise, applyDisabled: () => { el.removeAttribute('tabindex'); } });
}
