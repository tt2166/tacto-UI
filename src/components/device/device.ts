import { applyBase, h } from '../../core/dom.js';
import type { TactoPart } from '../../core/types.js';

export type DeviceSpan = readonly [columns: number, rows: number];
export type DevicePosition = readonly [column: number, row: number];
export type DeviceTheme = 'light' | 'dark';
export type DeviceFinish = 'moulded' | 'flat';

export interface DevicePlacement {
  readonly span?: DeviceSpan;
  readonly at?: DevicePosition;
  readonly fitHeight?: boolean;
}

export interface DeviceSlot extends DevicePlacement {
  readonly part: TactoPart | HTMLElement;
}

export interface DeviceOptions {
  readonly columns: number;
  readonly rows?: number;
  readonly cell?: number;
  readonly unit?: number;
  readonly width?: number;
  readonly fit?: boolean;
  readonly theme?: DeviceTheme;
  readonly finish?: DeviceFinish;
  readonly seams?: boolean;
  readonly label?: string;
  readonly className?: string;
  readonly slots?: ReadonlyArray<DeviceSlot>;
}

export type DeviceControl = TactoPart & {
  readonly grid: HTMLElement;
  readonly columns: number;
  readonly cell: number;
  add(part: TactoPart | HTMLElement, placement?: DevicePlacement): void;
  remove(part: TactoPart | HTMLElement): void;
  setCell(cell: number): void;
};

export const DEVICE_BASE_CELL = 96;
const DEVICE_GAP = 1.5;
const DEVICE_BEZEL = 2;
const DEVICE_RIM = 11;
const MIN_CELL = 40;

const elementOf = (part: TactoPart | HTMLElement): HTMLElement => (part instanceof HTMLElement ? part : part.el);
const whole = (value: number | undefined, fallback: number): number => Math.max(1, Math.round(value ?? fallback));

export function createDevice(options: DeviceOptions): DeviceControl {
  const columns = whole(options.columns, 4);
  const unit = Math.max(1, Math.round(options.unit ?? 1));
  const smallestCell = MIN_CELL / unit;
  const frameShare = (((columns - 1) * DEVICE_GAP + 2 * (DEVICE_RIM + DEVICE_BEZEL)) * unit) / DEVICE_BASE_CELL;
  const largestCell = Math.max(smallestCell, options.width ? options.width / (columns + frameShare) : options.cell ?? DEVICE_BASE_CELL);
  const el = h('div', undefined, { role: 'group' });
  applyBase(el, 'tacto-device', { label: options.label ?? 'Device', className: options.className });
  if (options.theme) el.dataset.tactoTheme = options.theme;
  if (options.fit) el.dataset.fit = '';
  el.dataset.variant = options.finish ?? 'moulded';
  if (options.seams === false) el.dataset.seams = 'none';
  el.style.setProperty('--tacto-device-columns', String(columns));
  if (options.rows) el.style.setProperty('--tacto-device-rows', `repeat(${whole(options.rows, 1)},var(--tacto-device-cell))`);
  const grid = h('div', 'tacto-device__grid');
  el.append(h('div', 'tacto-device__chassis', undefined, [h('div', 'tacto-device__bezel', undefined, [grid])]));

  const parts = new Set<TactoPart | HTMLElement>();
  let cell = largestCell;
  const setCell = (next: number): void => {
    cell = Math.max(smallestCell, Math.min(largestCell, next));
    el.style.setProperty('--tacto-device-cell', `${cell}px`);
    el.style.setProperty('--tacto-device-s', String((cell * unit) / DEVICE_BASE_CELL));
  };
  setCell(largestCell);
  el.style.maxWidth = options.fit ? `${options.width ?? Math.ceil(largestCell * (columns + frameShare))}px` : '';

  const fitToWidth = (): void => {
    const width = el.clientWidth;
    if (width > 0) setCell(Math.floor((width / (columns + frameShare)) * 100) / 100);
  };
  const watcher = options.fit && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fitToWidth) : null;
  watcher?.observe(el);

  const contentRows = new Set<number>();
  const layRows = (): void => {
    if (!contentRows.size) { grid.style.gridTemplateRows = ''; return; }
    const last = Math.max(...contentRows);
    grid.style.gridTemplateRows = Array.from({ length: last }, (_, index) => (contentRows.has(index + 1) ? 'auto' : 'var(--tacto-device-cell)')).join(' ');
  };
  const add = (part: TactoPart | HTMLElement, placement: DevicePlacement = {}): void => {
    const slot = elementOf(part);
    const [across, down] = placement.span ?? [1, 1];
    slot.classList.add('tacto-device__slot');
    slot.style.gridColumn = `${placement.at ? whole(placement.at[0], 1) : 'auto'} / span ${Math.min(columns, whole(across, 1))}`;
    slot.style.gridRow = `${placement.at ? whole(placement.at[1], 1) : 'auto'} / span ${whole(down, 1)}`;
    if (placement.fitHeight && placement.at) {
      contentRows.add(whole(placement.at[1], 1));
      slot.style.gridRow = `${whole(placement.at[1], 1)} / span 1`;
      layRows();
    }
    parts.add(part);
    grid.append(slot);
  };
  const remove = (part: TactoPart | HTMLElement): void => {
    if (!parts.delete(part)) return;
    const slot = elementOf(part);
    slot.classList.remove('tacto-device__slot');
    slot.style.gridColumn = '';
    slot.style.gridRow = '';
    slot.remove();
  };
  options.slots?.forEach((slot) => add(slot.part, slot));

  return {
    el, grid, columns,
    get cell() { return cell; },
    add, remove, setCell,
    destroy() {
      watcher?.disconnect();
      parts.forEach((part) => { if (part instanceof HTMLElement) part.remove(); else part.destroy(); });
      parts.clear();
      el.remove();
    },
  };
}
