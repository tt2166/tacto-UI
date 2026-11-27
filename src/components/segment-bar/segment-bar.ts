import { applyBase, h, span } from '../../core/dom.js';
import type { TactoPart } from '../../core/types.js';

export type SegmentBarFrom = 'start' | 'end';

export interface SegmentBarState {
  readonly total: number;
  readonly segments: ReadonlyArray<number>;
  readonly gap?: number;
  readonly from?: SegmentBarFrom;
}

export interface SegmentBarOptions extends SegmentBarState {
  readonly decimals?: number;
  readonly label?: string;
  readonly className?: string;
  readonly format?: (value: number) => string;
}

export type SegmentBarControl = TactoPart & {
  update(next: Partial<SegmentBarState>): void;
  remainder(): number;
  fits(): boolean;
};

const LABEL_ROOM_PX = 34;
const REMAINDER_LABEL_ROOM_PX = 46;

export function createSegmentBar(options: SegmentBarOptions): SegmentBarControl {
  let state: Required<SegmentBarState> = { total: options.total, segments: options.segments, gap: options.gap ?? 0, from: options.from ?? 'start' };
  const decimals = options.decimals ?? 0;
  const format = options.format ?? ((value: number) => value.toFixed(decimals));
  const el = h('div', undefined, { role: 'img' });
  applyBase(el, 'tacto-segment-bar', { className: options.className });
  const track = h('div', 'tacto-segment-bar__track');
  el.append(track);

  const used = (): number => state.segments.reduce((sum, length) => sum + length + state.gap, 0);
  const remainder = (): number => state.total - used();
  const fits = (): boolean => remainder() >= -1e-6;

  const draw = (): void => {
    const extent = Math.max(state.total, used()) || 1;
    const width = track.clientWidth;
    const place = (start: number, length: number): { left: string; width: string } => {
      const from = state.from === 'end' ? extent - start - length : start;
      return { left: `${(from / extent) * 100}%`, width: `${(length / extent) * 100}%` };
    };
    const pieces: HTMLElement[] = [];
    let at = 0;
    state.segments.forEach((length) => {
      const piece = span('tacto-segment-bar__segment', [span('tacto-segment-bar__label', [format(length)])]);
      const box = place(at, length);
      piece.style.left = box.left;
      piece.style.width = box.width;
      if (at + length > state.total + 1e-6) piece.dataset.state = 'over';
      piece.toggleAttribute('data-quiet', (length / extent) * width < LABEL_ROOM_PX);
      pieces.push(piece);
      at += length;
      if (state.gap > 0) {
        const kerf = span('tacto-segment-bar__gap');
        const gapBox = place(at, state.gap);
        kerf.style.left = gapBox.left;
        kerf.style.width = gapBox.width;
        pieces.push(kerf);
      }
      at += state.gap;
    });
    const left = remainder();
    if (left > 1e-6) {
      const rest = span('tacto-segment-bar__remainder', [span('tacto-segment-bar__label', [format(left)])]);
      const box = place(at, left);
      rest.style.left = box.left;
      rest.style.width = box.width;
      rest.toggleAttribute('data-quiet', (left / extent) * width < REMAINDER_LABEL_ROOM_PX);
      pieces.push(rest);
    }
    if (!fits()) {
      const end = span('tacto-segment-bar__end');
      end.style.left = place(0, state.total)[state.from === 'end' ? 'left' : 'width'];
      pieces.push(end);
    }
    track.replaceChildren(...pieces);
    el.dataset.state = fits() ? 'fits' : 'over';
    el.dataset.from = state.from;
    const summary = `${state.segments.length} × ${state.segments.map(format).join(', ')} of ${format(state.total)}`;
    el.setAttribute('aria-label', `${options.label ? `${options.label}: ` : ''}${summary}, ${fits() ? `${format(left)} left over` : `${format(-left)} short`}`);
  };
  const watcher = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(draw) : null;
  watcher?.observe(track);
  draw();

  return {
    el,
    update(next) {
      state = { ...state, ...next, gap: next.gap ?? state.gap, from: next.from ?? state.from };
      draw();
    },
    remainder,
    fits,
    destroy() { watcher?.disconnect(); el.remove(); },
  };
}
