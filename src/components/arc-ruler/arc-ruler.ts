import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h } from '../../core/dom.js';
import { clamp, roundTo } from '../../core/math.js';
import { onThemeChange, readToken } from '../../core/theme.js';
import { controlSound, travelSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';

export interface ArcRulerOptions extends ControlOptions<number> {
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
  readonly decimals?: number;
  readonly unit?: string;
  readonly majorEvery?: number;
  readonly midEvery?: number;
  readonly format?: (value: number) => string;
}

export type ArcRulerControl = TactoControl<number> & { redraw(): void };

const UNIT_PX_AT_IOS = 10;
const IOS_SCALE = 0.775;
const FRICTION_PER_FRAME = 0.94;
const IDLE_BEFORE_RELEASE_MS = 80;
const RADIUS_PER_WIDTH = 0.75;
const TOP_INSET = 8;
const EDGE_ANGLE = 0.72;
const MAJOR_TICK = 23.5;
const MID_TICK = 15.7;
const MINOR_TICK = 9.5;
const FIGURE_GAP = 5;
const FADE_FROM = 0.3;
const FIGURE_SIZE = 10;
const figureHeight = (k: number): number => FIGURE_SIZE * k;

export function createArcRuler(options: ArcRulerOptions = {}): ArcRulerControl {
  const min = options.min ?? 0;
  const max = options.max ?? 200;
  const step = options.step ?? 1;
  const decimals = options.decimals ?? 1;
  const majorEvery = options.majorEvery ?? 10;
  const midEvery = options.midEvery ?? 5;
  const unit = options.unit ?? '';
  const format = options.format ?? ((value: number) => value.toFixed(decimals) + (unit ? ` ${unit}` : ''));

  const el = h('div', undefined, { role: 'slider', tabindex: 0, 'aria-valuemin': min, 'aria-valuemax': max, 'aria-orientation': 'horizontal' });
  applyBase(el, 'tacto-arc-ruler', { label: options.label ?? 'Arc ruler', className: options.className });
  const canvas = h('canvas', 'tacto-arc-ruler__scale', { 'aria-hidden': 'true' });
  el.append(canvas, h('i', 'tacto-arc-ruler__marker', { 'aria-hidden': 'true' }));
  const context = canvas.getContext('2d');

  const normalise = (value: number): number => clamp(value, min, max);
  const core = createCore<number>(el, normalise(options.value ?? min + (max - min) / 4), options.onChange);
  const fractionOf = (value: number): number => (max === min ? 0 : (value - min) / (max - min));
  const sound = controlSound(options.sound, el);
  const travel = travelSound(sound, fractionOf(core.value), { notches: Math.round((max - min) / step) + 1, voice: (index) => (index % majorEvery === 0 ? 'ruler-major' : 'ruler-tick') });
  let width = 0;
  let height = 0;
  let unitPx = UNIT_PX_AT_IOS;
  let pixelRatio = 1;

  const draw = (): void => {
    const reported = roundTo(core.value, decimals);
    el.setAttribute('aria-valuenow', String(reported));
    el.setAttribute('aria-valuetext', format(reported));
    if (!context || !width) return;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    const ink = readToken(el, 'ink');
    const faint = readToken(el, 'ink-faint');
    const figure = readToken(el, 'text-faint');
    const k = unitPx / UNIT_PX_AT_IOS;
    const value = core.value;
    const radius = width * RADIUS_PER_WIDTH;
    const centreX = width / 2;
    const contentHeight = radius * (1 - Math.cos(EDGE_ANGLE * 0.8)) + (MAJOR_TICK + FIGURE_GAP) * k + figureHeight(k);
    const topInset = Math.max(TOP_INSET * k, (height - contentHeight) / 2);
    el.style.setProperty('--tacto-arc-ruler-top', `${topInset.toFixed(1)}px`);
    const centreY = topInset + radius;
    const radiansPerUnit = unitPx / radius;
    const reach = Math.ceil(EDGE_ANGLE / radiansPerUnit) + 1;
    const first = Math.max(Math.ceil(min), Math.floor(value) - reach);
    const last = Math.min(Math.floor(max), Math.ceil(value) + reach);
    const figureSize = Math.round(FIGURE_SIZE * k);
    context.font = `500 ${figureSize}px ${readToken(el, 'f-mono')}`;
    context.textAlign = 'center';
    context.textBaseline = 'top';
    context.lineCap = 'butt';
    for (let index = first; index <= last; index += 1) {
      const angle = (index - value) * radiansPerUnit;
      if (Math.abs(angle) > EDGE_ANGLE) continue;
      const major = index % majorEvery === 0;
      const mid = index % midEvery === 0;
      const length = (major ? MAJOR_TICK : mid ? MID_TICK : MINOR_TICK) * k;
      const along = Math.abs(angle) / EDGE_ANGLE;
      const fade = clamp((along - FADE_FROM) / (1 - FADE_FROM), 0, 1);
      context.globalAlpha = 1 - fade * fade * (3 - 2 * fade);
      const sin = Math.sin(angle);
      const cos = Math.cos(angle);
      context.strokeStyle = major ? ink : faint;
      context.lineWidth = (major ? 1.25 : 1) * k;
      context.beginPath();
      context.moveTo(centreX + radius * sin, centreY - radius * cos);
      context.lineTo(centreX + (radius - length) * sin, centreY - (radius - length) * cos);
      context.stroke();
      if (major) {
        const figureRadius = radius - length - FIGURE_GAP * k;
        context.save();
        context.translate(centreX + figureRadius * sin, centreY - figureRadius * cos);
        context.rotate(angle);
        context.fillStyle = figure;
        context.fillText(String(index), 0, 0);
        context.restore();
      }
    }
    context.globalAlpha = 1;
  };

  const resize = (): void => {
    const box = el.getBoundingClientRect();
    width = el.offsetWidth || box.width;
    height = el.offsetHeight || box.height;
    pixelRatio = (window.devicePixelRatio || 1) * (el.offsetWidth ? box.width / el.offsetWidth : 1);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    unitPx = (UNIT_PX_AT_IOS * (parseFloat(readToken(el, 's')) || IOS_SCALE)) / IOS_SCALE;
    draw();
  };

  const moveTo = (value: number, source: ChangeSource, committed: boolean): void => {
    const next = normalise(value);
    const changed = next !== core.value;
    core.value = next;
    if (source === 'keyboard') travel.step(fractionOf(next));
    else travel.move(fractionOf(next), source !== 'api');
    draw();
    if (changed || committed) core.emit(source, committed);
  };

  let glideFrame = 0;
  let velocity = 0;
  let dragId: number | null = null;
  let lastX = 0;
  let lastTime = 0;
  const stopGlide = (): void => {
    cancelAnimationFrame(glideFrame);
    glideFrame = 0;
  };
  const glide = (): void => {
    let previous = performance.now();
    const frame = (now: number): void => {
      const elapsed = now - previous;
      previous = now;
      velocity *= Math.pow(FRICTION_PER_FRAME, elapsed / 16.7);
      moveTo(core.value + velocity * elapsed, 'pointer', false);
      if (Math.abs(velocity) > 0.0005 && core.value > min && core.value < max) glideFrame = requestAnimationFrame(frame);
      else { glideFrame = 0; core.emit('pointer', true); }
    };
    glideFrame = requestAnimationFrame(frame);
  };

  const onDown = (event: PointerEvent): void => {
    if (event.button !== 0 || core.disabled || dragId !== null) return;
    stopGlide();
    dragId = event.pointerId;
    lastX = event.clientX;
    lastTime = performance.now();
    velocity = 0;
    try { el.setPointerCapture(event.pointerId); } catch (error) { console.warn('tacto-ui: arc ruler pointer capture failed', error); }
    el.dataset.dragging = '';
    event.preventDefault();
  };
  const onMove = (event: PointerEvent): void => {
    if (event.pointerId !== dragId) return;
    if (event.buttons === 0 && event.pointerType === 'mouse') { onEnd(); return; }
    const now = performance.now();
    const deltaUnits = -(event.clientX - lastX) / (unitPx * (el.offsetWidth ? el.getBoundingClientRect().width / el.offsetWidth : 1));
    const elapsed = Math.max(1, now - lastTime);
    velocity = 0.8 * (deltaUnits / elapsed) + 0.2 * velocity;
    lastX = event.clientX;
    lastTime = now;
    moveTo(core.value + deltaUnits, 'pointer', false);
  };
  const onEnd = (): void => {
    if (dragId === null) return;
    const id = dragId;
    dragId = null;
    delete el.dataset.dragging;
    try { if (el.hasPointerCapture(id)) el.releasePointerCapture(id); } catch (error) { console.warn('tacto-ui: arc ruler pointer release failed', error); }
    if (performance.now() - lastTime > IDLE_BEFORE_RELEASE_MS) velocity = 0;
    if (Math.abs(velocity) > 0.001) glide();
    else core.emit('pointer', true);
  };
  const onWheel = (event: WheelEvent): void => {
    if (core.disabled) return;
    event.preventDefault();
    stopGlide();
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    moveTo(core.value + delta / unitPx, 'wheel', true);
  };
  const onKey = (event: KeyboardEvent): void => {
    if (core.disabled) return;
    const amount = event.shiftKey ? step * 10 : step;
    const base = Math.round(core.value / step) * step;
    const handlers: Readonly<Record<string, () => void>> = {
      ArrowRight: () => moveTo(base + amount, 'keyboard', true),
      ArrowUp: () => moveTo(base + amount, 'keyboard', true),
      ArrowLeft: () => moveTo(base - amount, 'keyboard', true),
      ArrowDown: () => moveTo(base - amount, 'keyboard', true),
      PageUp: () => moveTo(base + step * majorEvery, 'keyboard', true),
      PageDown: () => moveTo(base - step * majorEvery, 'keyboard', true),
      Home: () => moveTo(min, 'keyboard', true),
      End: () => moveTo(max, 'keyboard', true),
    };
    const handler = handlers[event.key];
    if (!handler) return;
    event.preventDefault();
    stopGlide();
    handler();
  };

  el.addEventListener('pointerdown', onDown);
  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerup', onEnd);
  el.addEventListener('pointercancel', onEnd);
  el.addEventListener('lostpointercapture', onEnd);
  el.addEventListener('wheel', onWheel, { passive: false });
  el.addEventListener('keydown', onKey);
  const resizeObserver = new ResizeObserver(() => resize());
  resizeObserver.observe(el);
  const stopTheme = onThemeChange(() => requestAnimationFrame(resize));
  let settleTimer = 0;
  const rootWatcher = new MutationObserver(() => {
    window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(resize, 340);
  });
  rootWatcher.observe(document.documentElement, { attributes: true, attributeFilter: ['data-tacto-theme', 'data-tacto-accent', 'data-tacto-size'] });
  core.addCleanup(() => {
    stopGlide();
    resizeObserver.disconnect();
    stopTheme();
    rootWatcher.disconnect();
    window.clearTimeout(settleTimer);
    el.removeEventListener('pointerdown', onDown);
    el.removeEventListener('pointermove', onMove);
    el.removeEventListener('pointerup', onEnd);
    el.removeEventListener('pointercancel', onEnd);
    el.removeEventListener('lostpointercapture', onEnd);
    el.removeEventListener('wheel', onWheel);
    el.removeEventListener('keydown', onKey);
  });
  draw();

  const render = (): void => { stopGlide(); travel.move(fractionOf(core.value), false); draw(); };
  const control = exposeControl({ el, core, render, normalise }, { redraw: resize });
  if (options.disabled) control.setDisabled(true);
  return control;
}
