import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, scaleOf } from '../../core/dom.js';
import { clamp, snapTo } from '../../core/math.js';
import { easeOutCubic, tween, type Tween } from '../../core/motion.js';
import { onDrag } from '../../core/pointer.js';
import { onThemeChange, readToken, resolveColor } from '../../core/theme.js';
import { controlSound, travelSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';

export type ThumbwheelOrientation = 'vertical' | 'horizontal';

export interface ThumbwheelOptions extends ControlOptions<number> {
  readonly orientation?: ThumbwheelOrientation;
  readonly min?: number;
  readonly max?: number;
  readonly format?: (value: number) => string;
}

export type ThumbwheelControl = TactoControl<number> & { redraw(): void };

const VISIBLE_HALF_ARC = 55;
const RIB_PITCH = 8;
const RIB_SHARE = 0.5;
const RIB_DEPTH = 1.6;
const SETTLE_MS = 160;
const WHEEL_SETTLE_DELAY_MS = 140;

type Rgb = readonly [number, number, number];

interface WheelColours {
  readonly face: Rgb;
  readonly end: Rgb;
  readonly highlight: string;
  readonly highlightRgb: string;
  readonly shadowRgb: string;
  readonly shadowK: number;
}

const parseRgb = (css: string): Rgb => {
  const parts = css.match(/[\d.]+/g) ?? ['0', '0', '0'];
  return [Number(parts[0]), Number(parts[1]), Number(parts[2])];
};

const mix = (from: Rgb, to: Rgb, t: number): string => `rgb(${from.map((channel, index) => Math.round(channel + ((to[index] ?? channel) - channel) * t)).join(',')})`;

const radians = (degrees: number): number => (degrees * Math.PI) / 180;

const LIGHT_SIDE_SHADE = 0.6;
const FAR_SIDE_SHADE = 1.45;
const towardLight = (along: number): number => (along < 0 ? LIGHT_SIDE_SHADE : FAR_SIDE_SHADE);

function readColours(el: Element): WheelColours {
  return {
    face: parseRgb(resolveColor(el, 'var(--tacto-grey-150)')),
    end: parseRgb(resolveColor(el, 'var(--tacto-grey-300)')),
    highlight: resolveColor(el, 'var(--tacto-highlight)'),
    highlightRgb: parseRgb(resolveColor(el, 'var(--tacto-grey-0)')).join(','),
    shadowRgb: readToken(el, 'shadow-rgb').split(/\s+/).join(','),
    shadowK: parseFloat(readToken(el, 'shadow-k')) || 1,
  };
}

export function createThumbwheel(options: ThumbwheelOptions = {}): ThumbwheelControl {
  const min = options.min ?? 0;
  const max = options.max ?? 100;
  const format = options.format ?? ((value: number) => String(value));
  const orientation = options.orientation ?? 'vertical';
  const horizontal = orientation === 'horizontal';

  const el = h('div', undefined, { role: 'slider', tabindex: 0, 'aria-valuemin': min, 'aria-valuemax': max, 'aria-orientation': orientation });
  applyBase(el, 'tacto-thumbwheel', { label: options.label ?? 'Thumbwheel', className: options.className });
  const canvas = h('canvas', 'tacto-thumbwheel__surface', { 'aria-hidden': 'true' });
  el.dataset.variant = orientation;
  const wheel = h('div', 'tacto-thumbwheel__wheel', undefined, [canvas, h('i', 'tacto-thumbwheel__lip')]);
  el.append(wheel);
  const context = canvas.getContext('2d');

  const normalise = (value: number): number => clamp(Math.round(value), min, max);
  const core = createCore<number>(el, normalise(options.value ?? (min + max) / 2), options.onChange);
  let position = core.value;
  const fractionOf = (value: number): number => (max === min ? 0 : (value - min) / (max - min));
  const sound = controlSound(options.sound, el);
  const travel = travelSound(sound, fractionOf(position), { notches: max - min + 1, voice: 'wheel' });
  let colours: WheelColours | null = null;
  let radius = 0;
  let degreesPerUnit = 0;

  const lengthOf = (): number => (horizontal ? wheel.offsetWidth : wheel.offsetHeight);
  const breadthOf = (): number => (horizontal ? wheel.offsetHeight : wheel.offsetWidth);
  const measure = (): void => {
    const faceHeight = lengthOf();
    radius = faceHeight / 2 / Math.sin(radians(VISIBLE_HALF_ARC));
    degreesPerUnit = radius > 0 ? (RIB_PITCH / radius) * (180 / Math.PI) : 0;
  };

  const draw = (rotation: number): void => {
    if (!context) return;
    if (!radius) measure();
    if (!radius) return;
    colours ??= readColours(el);
    const palette = colours;
    const k = scaleOf(el) * (window.devicePixelRatio || 1);
    const faceHeight = lengthOf();
    const faceWidth = breadthOf();
    const rows = Math.max(1, Math.round(faceHeight * k));
    const cols = Math.max(1, Math.round(faceWidth * k));
    const canvasWidth = horizontal ? rows : cols;
    const canvasHeight = horizontal ? cols : rows;
    if (canvas.height !== canvasHeight || canvas.width !== canvasWidth) { canvas.height = canvasHeight; canvas.width = canvasWidth; }
    if (horizontal) context.setTransform(0, 1, 1, 0, 0, 0);
    else context.setTransform(1, 0, 0, 1, 0, 0);
    const toY = (y: number): number => (faceHeight / 2 + y) * k;
    const line = Math.max(1, Math.round(k * 0.75));
    const inset = Math.round(3.5 * k);
    const x0 = inset;
    const ribWidth = cols - 2 * inset;
    const curve = (alpha: number): string => ((alpha * palette.shadowK) / (1 + alpha * (palette.shadowK - 1))).toFixed(3);
    const lit = context.createLinearGradient(x0, 0, x0 + ribWidth, 0);
    lit.addColorStop(0, palette.highlight);
    lit.addColorStop(1, `rgba(${palette.highlightRgb},.55)`);
    const shadeAcross = (alpha: number): CanvasGradient => {
      const gradient = context.createLinearGradient(x0, 0, x0 + ribWidth, 0);
      gradient.addColorStop(0, `rgba(${palette.shadowRgb},${curve(alpha * 0.6)})`);
      gradient.addColorStop(1, `rgba(${palette.shadowRgb},${curve(alpha * 1.4)})`);
      return gradient;
    };
    const body = context.createLinearGradient(0, 0, 0, rows);
    for (let index = 0; index <= 10; index += 1) {
      const y = -faceHeight / 2 + (faceHeight * index) / 10;
      const turn = 1 - Math.cos(Math.asin(clamp(y / radius, -1, 1)));
      body.addColorStop(index / 10, mix(palette.face, palette.end, Math.min(1, turn * 1.5 * towardLight(y))));
    }
    context.fillStyle = body;
    context.fillRect(0, 0, cols, rows);
    const stepDegrees = degreesPerUnit;
    const first = Math.floor((-VISIBLE_HALF_ARC - 10 + rotation) / stepDegrees);
    const last = Math.ceil((VISIBLE_HALF_ARC + 10 + rotation) / stepDegrees);
    for (let rib = first; rib <= last; rib += 1) {
      const phi = rib * stepDegrees - rotation;
      if (Math.abs(phi) > VISIBLE_HALF_ARC + 4) continue;
      const half = (stepDegrees * RIB_SHARE) / 2;
      const cosine = Math.cos(radians(phi));
      const sine = Math.sin(radians(phi));
      const top = Math.round(toY(radius * Math.sin(radians(phi - half))));
      let bottom = Math.round(toY(radius * Math.sin(radians(phi + half))));
      if (bottom - top < 1) bottom = top + 1;
      const ribHeight = bottom - top;
      const side = Math.round(RIB_DEPTH * k * Math.abs(sine));
      const corner = Math.min(ribHeight / 2 + side / 2, ribWidth / 2);
      const ribBody = mix(palette.face, palette.end, Math.min(1, (1 - cosine) * 1.5 * towardLight(phi)));
      if (side > 0) {
        context.beginPath();
        context.roundRect(x0, phi < 0 ? top - side : top, ribWidth, ribHeight + side, corner);
        context.fillStyle = phi < 0 ? lit : shadeAcross(0.08 + 0.16 * Math.abs(sine));
        context.fill();
      }
      context.save();
      context.beginPath();
      context.roundRect(x0, top, ribWidth, ribHeight, Math.min(ribHeight / 2, ribWidth / 2));
      context.clip();
      context.fillStyle = ribBody;
      context.fillRect(x0, top, ribWidth, ribHeight);
      context.fillStyle = lit;
      context.globalAlpha = 0.55 + 0.45 * cosine;
      context.fillRect(x0, top, ribWidth, line);
      context.globalAlpha = 1;
      context.fillStyle = shadeAcross(0.15);
      context.fillRect(x0, bottom - line, ribWidth, line);
      context.restore();
    }
  };

  const paint = (): void => {
    draw((horizontal ? -position : position) * degreesPerUnit);
    el.setAttribute('aria-valuenow', String(core.value));
    el.setAttribute('aria-valuetext', format(core.value));
  };

  const moveTo = (next: number, source: ChangeSource, committed: boolean): void => {
    position = clamp(next, min, max);
    travel.move(fractionOf(position), source !== 'api');
    const value = normalise(position);
    const changed = value !== core.value;
    core.value = value;
    paint();
    if (changed || committed) core.emit(source, committed);
  };

  let settling: Tween | null = null;
  const settle = (source: ChangeSource): void => {
    settling?.cancel();
    const target = snapTo(position, 1);
    settling = tween(position, target, SETTLE_MS, (value) => { position = value; travel.move(fractionOf(position), true); paint(); }, easeOutCubic, () => {
      position = target;
      core.value = normalise(target);
      paint();
      core.emit(source, true);
    });
  };

  let lastAlong = 0;
  const alongOf = (event: PointerEvent): number => (horizontal ? -event.clientX : event.clientY);
  core.addCleanup(onDrag(el, {
    canStart: () => !core.disabled,
    start: (event) => {
      settling?.cancel();
      lastAlong = alongOf(event);
      el.dataset.dragging = '';
      event.preventDefault();
    },
    move: (event) => {
      const deltaY = alongOf(event) - lastAlong;
      lastAlong = alongOf(event);
      if (!radius) measure();
      const units = ((-deltaY / (radius * scaleOf(el))) * (180 / Math.PI)) / degreesPerUnit;
      moveTo(position + units, 'pointer', false);
    },
    end: () => {
      delete el.dataset.dragging;
      settle('pointer');
    },
  }));

  let wheelTimer = 0;
  const onWheel = (event: WheelEvent): void => {
    if (core.disabled) return;
    event.preventDefault();
    settling?.cancel();
    moveTo(position + (horizontal ? event.deltaX - event.deltaY : -event.deltaY) / 25, 'wheel', false);
    window.clearTimeout(wheelTimer);
    wheelTimer = window.setTimeout(() => settle('wheel'), WHEEL_SETTLE_DELAY_MS);
  };
  const onKey = (event: KeyboardEvent): void => {
    if (core.disabled) return;
    const amount = event.shiftKey ? 10 : 1;
    const handlers: Readonly<Record<string, () => void>> = {
      ArrowUp: () => moveTo(Math.round(position) + amount, 'keyboard', true),
      ArrowRight: () => moveTo(Math.round(position) + amount, 'keyboard', true),
      ArrowDown: () => moveTo(Math.round(position) - amount, 'keyboard', true),
      ArrowLeft: () => moveTo(Math.round(position) - amount, 'keyboard', true),
      PageUp: () => moveTo(Math.round(position) + 10, 'keyboard', true),
      PageDown: () => moveTo(Math.round(position) - 10, 'keyboard', true),
      Home: () => moveTo(min, 'keyboard', true),
      End: () => moveTo(max, 'keyboard', true),
    };
    const handler = handlers[event.key];
    if (!handler) return;
    event.preventDefault();
    settling?.cancel();
    handler();
  };
  el.addEventListener('wheel', onWheel, { passive: false });
  el.addEventListener('keydown', onKey);

  const redraw = (): void => { radius = 0; colours = null; paint(); };
  const resizeObserver = new ResizeObserver(() => redraw());
  resizeObserver.observe(wheel);
  const stopTheme = onThemeChange(() => requestAnimationFrame(redraw));
  let settleTimer = 0;
  const rootWatcher = new MutationObserver(() => {
    window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(redraw, 340);
  });
  rootWatcher.observe(document.documentElement, { attributes: true, attributeFilter: ['data-tacto-theme', 'data-tacto-accent', 'data-tacto-size'] });
  core.addCleanup(() => {
    settling?.cancel();
    window.clearTimeout(wheelTimer);
    resizeObserver.disconnect();
    stopTheme();
    rootWatcher.disconnect();
    window.clearTimeout(settleTimer);
    el.removeEventListener('wheel', onWheel);
    el.removeEventListener('keydown', onKey);
  });
  paint();

  const render = (): void => { settling?.cancel(); position = core.value; travel.move(fractionOf(position), false); paint(); };
  const control = exposeControl({ el, core, render, normalise }, { redraw });
  if (options.disabled) control.setDisabled(true);
  return control;
}
