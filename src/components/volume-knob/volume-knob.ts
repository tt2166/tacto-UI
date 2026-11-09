import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, svg } from '../../core/dom.js';
import { clamp, wrapDegrees } from '../../core/math.js';
import { controlSound, GRAIN_NOTCHES, travelSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, SetOptions, TactoControl } from '../../core/types.js';
import { buildDome } from '../knob/dome.js';

export interface VolumeKnobOptions extends ControlOptions<number> {
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
  readonly pullRange?: number;
  readonly format?: (value: number) => string;
}

export type VolumeKnobControl = TactoControl<number>;

type GestureMode = 'pull' | 'turn';

interface PathPoint { readonly x: number; readonly y: number; readonly turned: number }

interface Gesture {
  readonly pointerId: number;
  readonly centreX: number;
  readonly centreY: number;
  readonly radius: number;
  readonly startX: number;
  readonly startY: number;
  readonly startFraction: number;
  lastX: number;
  moved: boolean;
  mode: GestureMode;
  lastAngle: number | null;
  totalTurn: number;
  path: PathPoint[];
}

const START_ANGLE = -135;
const SWEEP = 270;
const DEAD_ZONE = 4;
const BEND_WINDOW = 60;
const ARC_PATH = 'M 21.679 118.172 C -4.928 91.534 -4.928 48.344 21.679 21.705 C 48.286 -4.933 91.424 -4.933 118.031 21.705 C 144.637 48.344 144.637 91.534 118.031 118.172';
const GLIDE_MS = 560;
const ARC_LENGTH = 321.3;

export function createVolumeKnob(options: VolumeKnobOptions = {}): VolumeKnobControl {
  const min = options.min ?? 0;
  const max = options.max ?? 100;
  const step = options.step ?? 1;
  const pullRange = options.pullRange ?? 200;
  const format = options.format ?? ((value: number) => `${value} %`);

  const el = h('div', undefined, { role: 'slider', tabindex: 0, 'aria-valuemin': min, 'aria-valuemax': max });
  applyBase(el, 'tacto-volume', { label: options.label ?? 'Volume', className: options.className });
  const scaleBox = h('span', 'tacto-volume__scale');
  const scaleSvg = svg('svg', { viewBox: '0 0 140 120', 'aria-hidden': 'true' });
  svg('path', { d: ARC_PATH, class: 'tacto-volume__arc' }, scaleSvg);
  const arcOn = svg('path', { d: ARC_PATH, class: 'tacto-volume__arc tacto-volume__arc-on' }, scaleSvg);
  scaleBox.append(scaleSvg);
  el.append(scaleBox);
  const rotor = buildDome(el);
  rotor.append(h('i', 'tacto-volume__dot'));

  const quantise = (value: number): number => {
    const snapped = min + Math.round((clamp(value, min, max) - min) / step) * step;
    return Math.round(clamp(snapped, min, max) * 1e6) / 1e6;
  };
  const core = createCore<number>(el, quantise(options.value ?? min), options.onChange);
  let fraction = (core.value - min) / (max - min || 1);
  const sound = controlSound(options.sound, el);
  const travel = travelSound(sound, fraction, { notches: GRAIN_NOTCHES, voice: 'grain' });
  let arcLength = 0;
  let hideTimer = 0;
  let gesture: Gesture | null = null;

  const measureArc = (): number => {
    if (arcLength > 0) return arcLength;
    try { arcLength = arcOn.getTotalLength(); } catch (error) { arcLength = 0; reportArc(error); }
    return arcLength || ARC_LENGTH;
  };

  const paint = (): void => {
    el.style.setProperty('--a', `${START_ANGLE + SWEEP * fraction}deg`);
    const length = measureArc();
    arcOn.style.strokeDasharray = `${(fraction * length).toFixed(3)} ${(length * 10).toFixed(1)}`;
    window.clearTimeout(hideTimer);
    if (fraction > 0) arcOn.style.opacity = '1';
    else hideTimer = window.setTimeout(() => { if (fraction === 0) arcOn.style.opacity = '0'; }, el.hasAttribute('data-gliding') ? GLIDE_MS : 0);
    el.setAttribute('aria-valuenow', String(core.value));
    el.setAttribute('aria-valuetext', format(core.value));
  };

  const update = (nextFraction: number, source: ChangeSource, committed: boolean): void => {
    fraction = clamp(nextFraction, 0, 1);
    const before = core.value;
    core.value = quantise(min + fraction * (max - min));
    paint();
    if (source === 'keyboard') travel.step(fraction);
    else travel.move(fraction, source !== 'api', el.hasAttribute('data-gliding') ? { ms: GLIDE_MS, curve: 'out' } : undefined);
    if (core.value !== before || committed) core.emit(source, committed);
  };

  const angleAt = (g: Gesture, x: number, y: number): number => (Math.atan2(x - g.centreX, -(y - g.centreY)) * 180) / Math.PI;
  const nearCentre = (g: Gesture, x: number, y: number): boolean => Math.hypot(x - g.centreX, y - g.centreY) < g.radius * 0.18;

  const begin = (event: PointerEvent): void => {
    if (gesture || event.button !== 0 || core.disabled) return;
    const box = el.getBoundingClientRect();
    const g: Gesture = {
      pointerId: event.pointerId, centreX: box.left + box.width / 2, centreY: box.top + box.height / 2, radius: box.width / 2,
      startX: event.clientX, startY: event.clientY, startFraction: fraction, lastX: event.clientX,
      moved: false, mode: 'pull', lastAngle: null, totalTurn: 0, path: [{ x: event.clientX, y: event.clientY, turned: 0 }],
    };
    if (!nearCentre(g, event.clientX, event.clientY)) g.lastAngle = angleAt(g, event.clientX, event.clientY);
    gesture = g;
    try { el.setPointerCapture(event.pointerId); } catch (error) { reportArc(error); }
    event.preventDefault();
  };

  const move = (event: PointerEvent): void => {
    const g = gesture;
    if (!g || event.pointerId !== g.pointerId) return;
    if (event.buttons === 0) { finish(event, false); return; }
    const x = event.clientX;
    const y = event.clientY;
    let turned = 0;
    if (!nearCentre(g, x, y)) {
      const angle = angleAt(g, x, y);
      if (g.lastAngle !== null) turned = wrapDegrees(angle - g.lastAngle);
      g.lastAngle = angle;
    } else g.lastAngle = null;
    g.totalTurn += turned;
    if (!g.moved) {
      if (Math.hypot(x - g.startX, y - g.startY) <= DEAD_ZONE) return;
      g.moved = true;
      el.removeAttribute('data-gliding');
      el.setAttribute('data-dragging', '');
    }
    if (g.mode === 'turn') { update(fraction + turned / SWEEP, 'pointer', false); return; }
    const dx = x - g.lastX;
    g.lastX = x;
    g.path.push({ x, y, turned });
    let travelled = 0;
    for (let i = g.path.length - 1; i > 0; i--) {
      const here = g.path[i]!;
      const before = g.path[i - 1]!;
      travelled += Math.hypot(here.x - before.x, here.y - before.y);
      if (travelled > BEND_WINDOW) { g.path = g.path.slice(i - 1); break; }
    }
    let bend = 0;
    let sweep = 0;
    let previousDirection: number | null = null;
    for (let i = 1; i < g.path.length; i++) {
      const here = g.path[i]!;
      const before = g.path[i - 1]!;
      const vx = here.x - before.x;
      const vy = here.y - before.y;
      sweep += here.turned;
      if (Math.hypot(vx, vy) < 1.5) continue;
      const direction = (Math.atan2(vy, vx) * 180) / Math.PI;
      if (previousDirection !== null) bend += wrapDegrees(direction - previousDirection);
      previousDirection = direction;
    }
    if (Math.abs(bend) >= 28 && Math.abs(sweep) >= 18 && Math.sign(bend) === Math.sign(sweep)) {
      g.mode = 'turn';
      el.setAttribute('data-turning', '');
      update(g.startFraction + g.totalTurn / SWEEP, 'pointer', false);
      return;
    }
    update(fraction + dx / pullRange, 'pointer', false);
  };

  const finish = (event: PointerEvent | null, allowClick: boolean): void => {
    const g = gesture;
    if (!g) return;
    gesture = null;
    el.removeAttribute('data-dragging');
    el.removeAttribute('data-turning');
    try { if (el.hasPointerCapture(g.pointerId)) el.releasePointerCapture(g.pointerId); } catch (error) { reportArc(error); }
    if (allowClick && !g.moved && event) {
      const dx = event.clientX - g.centreX;
      const dy = event.clientY - g.centreY;
      const distance = Math.hypot(dx, dy);
      if (distance < g.radius * 0.18 || distance > g.radius * 1.15) return;
      const angle = clamp((Math.atan2(dx, -dy) * 180) / Math.PI, START_ANGLE, START_ANGLE + SWEEP);
      el.setAttribute('data-gliding', '');
      update((angle - START_ANGLE) / SWEEP, 'pointer', true);
      return;
    }
    if (g.moved) core.emit('pointer', true);
  };

  const keydown = (event: KeyboardEvent): void => {
    if (core.disabled) return;
    const keyStep = event.shiftKey ? 0.1 : 0.02;
    let next: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = fraction + keyStep;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = fraction - keyStep;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = 1;
    if (next === null) return;
    event.preventDefault();
    el.setAttribute('data-gliding', '');
    update(next, 'keyboard', true);
  };

  const releaseAnywhere = (event: PointerEvent): void => finish(event, false);
  const releaseOnBlur = (): void => finish(null, false);
  const releaseWhenHidden = (): void => { if (document.hidden) finish(null, false); };
  const upHere = (event: PointerEvent): void => finish(event, true);
  const cancelHere = (event: PointerEvent): void => finish(event, false);

  el.addEventListener('pointerdown', begin);
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', upHere);
  el.addEventListener('pointercancel', cancelHere);
  el.addEventListener('lostpointercapture', cancelHere);
  el.addEventListener('keydown', keydown);
  window.addEventListener('pointerup', releaseAnywhere);
  window.addEventListener('pointercancel', releaseAnywhere);
  window.addEventListener('blur', releaseOnBlur);
  document.addEventListener('visibilitychange', releaseWhenHidden);
  core.addCleanup(() => {
    window.clearTimeout(hideTimer);
    el.removeEventListener('pointerdown', begin);
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', upHere);
    el.removeEventListener('pointercancel', cancelHere);
    el.removeEventListener('lostpointercapture', cancelHere);
    el.removeEventListener('keydown', keydown);
    window.removeEventListener('pointerup', releaseAnywhere);
    window.removeEventListener('pointercancel', releaseAnywhere);
    window.removeEventListener('blur', releaseOnBlur);
    document.removeEventListener('visibilitychange', releaseWhenHidden);
  });

  const render = (renderOptions: SetOptions): void => {
    fraction = (core.value - min) / (max - min || 1);
    travel.move(fraction, false);
    if (renderOptions.animate) el.setAttribute('data-gliding', '');
    else el.removeAttribute('data-gliding');
    paint();
  };
  paint();
  requestAnimationFrame(() => { arcLength = 0; paint(); });

  const control = exposeControl({ el, core, render, normalise: quantise });
  if (options.disabled) control.setDisabled(true);
  return control;
}

function reportArc(error: unknown): void {
  if (typeof console !== 'undefined') console.warn('tacto-ui: volume knob', error);
}
