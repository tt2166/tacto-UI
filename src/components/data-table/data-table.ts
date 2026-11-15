import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span } from '../../core/dom.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';
import { createBadge, type StatusTone } from '../badge/badge.js';
import { createMenu, type MenuItem } from '../menu/menu.js';

export interface TableStatus {
  readonly status: string;
  readonly tone?: StatusTone;
}

export type TableCell = string | number | TableStatus;
export type TableRow = Readonly<Record<string, TableCell>>;

export interface TableColumn {
  readonly key: string;
  readonly label: string;
  readonly align?: 'start' | 'end';
  readonly sortable?: boolean;
}

export interface DataTableOptions extends ControlOptions<number> {
  readonly columns: ReadonlyArray<TableColumn>;
  readonly rows: ReadonlyArray<TableRow>;
  readonly rowMenu?: (row: TableRow, index: number) => ReadonlyArray<MenuItem>;
}

export type DataTableControl = TactoControl<number> & {
  setRows(rows: ReadonlyArray<TableRow>): void;
};

export const NO_ROW = -1;

const isStatus = (cell: TableCell | undefined): cell is TableStatus => typeof cell === 'object' && cell !== null;
const plain = (cell: TableCell | undefined): string | number => (cell === undefined ? '' : isStatus(cell) ? cell.status : cell);

export function createDataTable(options: DataTableOptions): DataTableControl {
  const head = h('tr');
  const body = h('tbody');
  const table = h('table', 'tacto-data-table__table', undefined, [h('thead', undefined, undefined, [head]), body]);
  const el = h('div', undefined, undefined, [table]);
  applyBase(el, 'tacto-data-table', { className: options.className });
  if (options.label) table.setAttribute('aria-label', options.label);
  let rows = options.rows;
  let sortKey = '';
  let descending = false;
  let menus: Array<{ destroy(): void }> = [];
  const normalise = (value: number): number => (Number.isInteger(value) && value >= 0 && value < rows.length ? value : NO_ROW);
  const core = createCore<number>(el, normalise(options.value ?? NO_ROW), options.onChange);
  const sound = controlSound(options.sound, el);
  const order = (): ReadonlyArray<number> => {
    const indexes = rows.map((_, index) => index);
    if (!sortKey) return indexes;
    return indexes.sort((a, b) => {
      const left = plain(rows[a]?.[sortKey]);
      const right = plain(rows[b]?.[sortKey]);
      const way = typeof left === 'number' && typeof right === 'number' ? left - right : String(left).localeCompare(String(right), undefined, { numeric: true });
      return descending ? -way : way;
    });
  };
  const render = (): void => {
    head.replaceChildren(...options.columns.map((column) => {
      const cell = h('th', 'tacto-data-table__heading', { scope: 'col' });
      if (column.align === 'end') cell.dataset.align = 'end';
      if (!column.sortable) { cell.textContent = column.label; return cell; }
      const sorted = sortKey === column.key;
      cell.setAttribute('aria-sort', sorted ? (descending ? 'descending' : 'ascending') : 'none');
      cell.append(h('button', 'tacto-data-table__sort', { type: 'button', 'data-key': column.key }, [column.label, span('tacto-data-table__arrow', [sorted ? (descending ? '↓' : '↑') : ''])]));
      return cell;
    }), ...(options.rowMenu ? [h('th', 'tacto-data-table__heading', { scope: 'col', 'aria-label': 'Actions' })] : []));
    menus.forEach((menu) => menu.destroy());
    menus = [];
    body.replaceChildren(...order().map((index) => {
      const row = rows[index]!;
      const line = h('tr', 'tacto-data-table__row', { 'data-row': index, tabindex: 0, 'aria-selected': index === core.value });
      if (index === core.value) line.dataset.state = 'on';
      options.columns.forEach((column) => {
        const value = row[column.key];
        const cell = h('td', 'tacto-data-table__cell', undefined, isStatus(value) ? [createBadge({ text: value.status, tone: value.tone }).el] : [String(value ?? '')]);
        if (column.align === 'end') cell.dataset.align = 'end';
        line.append(cell);
      });
      if (options.rowMenu) {
        const menu = createMenu({ items: options.rowMenu(row, index), label: 'Row actions', size: 30, sound: options.sound });
        menus.push(menu);
        line.append(h('td', 'tacto-data-table__cell', { 'data-align': 'end' }, [menu.el]));
      }
      return line;
    }));
  };
  const select = (index: number, source: ChangeSource): void => {
    if (core.disabled) return;
    core.value = core.value === index ? NO_ROW : index;
    sound.play(core.value === NO_ROW ? 'latch-off' : 'latch-on');
    render();
    if (source === 'keyboard') body.querySelector<HTMLElement>(`[data-row="${index}"]`)?.focus();
    core.emit(source, true);
  };
  const onClick = (event: MouseEvent): void => {
    const target = event.target as Element;
    const sorter = target.closest<HTMLButtonElement>('.tacto-data-table__sort');
    if (sorter?.dataset.key) {
      descending = sortKey === sorter.dataset.key ? !descending : false;
      sortKey = sorter.dataset.key;
      sound.play('tap-up');
      render();
      head.querySelector<HTMLButtonElement>(`[data-key="${sortKey}"]`)?.focus({ preventScroll: true });
      return;
    }
    if (target.closest('.tacto-menu')) return;
    const line = target.closest<HTMLElement>('.tacto-data-table__row');
    if (line) select(Number(line.dataset.row), 'pointer');
  };
  const onKey = (event: KeyboardEvent): void => {
    const line = (event.target as Element).closest<HTMLElement>('.tacto-data-table__row');
    if (!line || event.target !== line) return;
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(Number(line.dataset.row), 'keyboard'); return; }
    const next = event.key === 'ArrowDown' ? line.nextElementSibling : event.key === 'ArrowUp' ? line.previousElementSibling : null;
    if (!(next instanceof HTMLElement)) return;
    event.preventDefault();
    next.focus();
  };
  el.addEventListener('click', onClick);
  el.addEventListener('keydown', onKey);
  core.addCleanup(() => {
    menus.forEach((menu) => menu.destroy());
    el.removeEventListener('click', onClick);
    el.removeEventListener('keydown', onKey);
  });
  render();
  const control = exposeControl({ el, core, render, normalise, applyDisabled: () => { el.removeAttribute('tabindex'); } }, {
    setRows(next: ReadonlyArray<TableRow>) { rows = next; core.value = normalise(core.value); render(); },
  });
  if (options.disabled) control.setDisabled(true);
  return control;
}
