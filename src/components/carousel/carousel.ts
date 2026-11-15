import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span } from '../../core/dom.js';
import { onDrag } from '../../core/pointer.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';
import { createKey, KEY_ICONS } from '../key/key.js';

export interface CarouselOptions extends ControlOptions<number> {
  readonly slides: ReadonlyArray<HTMLElement | string>;
  readonly loop?: boolean;
}

export type CarouselControl = TactoControl<number>;

const SWIPE_SHARE = 0.18;

export function createCarousel(options: CarouselOptions): CarouselControl {
  const count = options.slides.length;
  if (!count) throw new Error('tacto-ui: createCarousel needs at least one slide');
  const loop = options.loop === true;
  const slides = options.slides.map((slide, index) => h('div', 'tacto-carousel__slide', { role: 'group', 'aria-roledescription': 'slide', 'aria-label': `${index + 1} of ${count}` }, [slide]));
  const reel = h('div', 'tacto-carousel__reel', undefined, slides);
  const glass = h('div', 'tacto-carousel__glass', { tabindex: 0 }, [reel]);
  const dots = Array.from({ length: count }, (_, index) => h('button', 'tacto-carousel__dot', { type: 'button', 'aria-label': `Slide ${index + 1}`, 'data-slide': index, tabindex: -1 }));
  const el = h('div', undefined, { role: 'region', 'aria-roledescription': 'carousel' });
  applyBase(el, 'tacto-carousel', { label: options.label ?? 'Slides', className: options.className });
  const clamp = (value: number): number => (loop ? ((Math.round(value) % count) + count) % count : Math.min(count - 1, Math.max(0, Math.round(value))));
  const core = createCore<number>(el, clamp(options.value ?? 0), options.onChange);
  const sound = controlSound(options.sound, el);
  const back = createKey({ variant: 'round', plate: false, size: 36, label: 'Previous slide', icon: KEY_ICONS.back, sound: options.sound, onPress: () => go(core.value - 1, 'pointer') });
  const on = createKey({ variant: 'round', plate: false, size: 36, label: 'Next slide', icon: KEY_ICONS.back, sound: options.sound, onPress: () => go(core.value + 1, 'pointer') });
  on.el.classList.add('tacto-carousel__next');
  el.append(glass, h('div', 'tacto-carousel__keys', undefined, [back.el, span('tacto-carousel__dots', dots), on.el]));
  const render = (): void => {
    reel.style.setProperty('--tacto-carousel-at', String(core.value));
    slides.forEach((slide, index) => slide.toggleAttribute('inert', index !== core.value));
    dots.forEach((dot, index) => { dot.dataset.state = index === core.value ? 'on' : 'off'; });
    if (!loop) { back.setDisabled(core.disabled || core.value === 0); on.setDisabled(core.disabled || core.value === count - 1); }
  };
  function go(to: number, source: ChangeSource): void {
    const next = clamp(to);
    if (core.disabled || next === core.value) return;
    core.value = next;
    render();
    core.emit(source, true);
  }
  let from = 0;
  const stopDrag = onDrag(glass, {
    start: (event) => { from = event.clientX; reel.dataset.state = 'dragging'; },
    move: (event) => { reel.style.setProperty('--tacto-carousel-pull', `${event.clientX - from}px`); },
    end: (event) => {
      const pulled = event ? event.clientX - from : 0;
      reel.dataset.state = 'idle';
      reel.style.setProperty('--tacto-carousel-pull', '0px');
      if (Math.abs(pulled) < glass.clientWidth * SWIPE_SHARE) return;
      sound.play('slide-detent');
      go(core.value + (pulled < 0 ? 1 : -1), 'pointer');
    },
  });
  const onKey = (event: KeyboardEvent): void => {
    const move = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!move) return;
    event.preventDefault();
    sound.play('slide-detent');
    go(core.value + move, 'keyboard');
  };
  const onDot = (event: MouseEvent): void => {
    const dot = (event.target as Element).closest<HTMLButtonElement>('.tacto-carousel__dot');
    if (!dot) return;
    sound.play('tap-up');
    go(Number(dot.dataset.slide), 'pointer');
  };
  glass.addEventListener('keydown', onKey);
  el.addEventListener('click', onDot);
  core.addCleanup(() => {
    stopDrag();
    glass.removeEventListener('keydown', onKey);
    el.removeEventListener('click', onDot);
    back.destroy();
    on.destroy();
  });
  render();
  const control = exposeControl({ el, core, render, normalise: clamp, applyDisabled: (disabled) => { el.removeAttribute('tabindex'); glass.tabIndex = disabled ? -1 : 0; render(); } });
  if (options.disabled) control.setDisabled(true);
  return control;
}
