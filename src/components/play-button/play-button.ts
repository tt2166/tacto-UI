import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span, svgFromMarkup } from '../../core/dom.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';

export interface PlayButtonOptions extends ControlOptions<boolean> {
  readonly playLabel?: string;
  readonly pauseLabel?: string;
  readonly icon?: string;
  readonly activeIcon?: string;
}

export type PlayButtonControl = TactoControl<boolean> & { toggle(): void };

const PLAY_GLYPH = '<path class="tacto-play-button__ink" d="M7 4.6v10.8c0 .7.8 1.1 1.4.7l8.4-5.4c.5-.3.5-1.1 0-1.4L8.4 3.9C7.8 3.5 7 3.9 7 4.6z"/>';
const PAUSE_GLYPH = '<rect class="tacto-play-button__ink" x="5.5" y="4.5" width="3.2" height="11" rx="1"/><rect class="tacto-play-button__ink" x="11.3" y="4.5" width="3.2" height="11" rx="1"/>';
export const PLAY_BUTTON_ICONS = {
  speaker: '<path class="tacto-play-button__ink" d="M3.5 7.6h2.9l4.4-3.5v11.8l-4.4-3.5H3.5z"/><path class="tacto-play-button__line" d="M13.4 7.4a3.6 3.6 0 0 1 0 5.2M15.6 5.2a6.8 6.8 0 0 1 0 9.6"/>',
  mute: '<path class="tacto-play-button__ink" d="M3.5 7.6h2.9l4.4-3.5v11.8l-4.4-3.5H3.5z"/><path class="tacto-play-button__line" d="M13.4 8l4 4M17.4 8l-4 4"/>',
} as const;

const ACTIVATION_KEYS = new Set([' ', 'Enter']);

function glyph(markup: string, className: string): SVGSVGElement {
  const icon = svgFromMarkup('0 0 20 20', markup, className);
  icon.setAttribute('width', '27');
  icon.setAttribute('height', '27');
  return icon;
}

export function createPlayButton(options: PlayButtonOptions = {}): PlayButtonControl {
  const playLabel = options.playLabel ?? options.label ?? 'Play';
  const pauseLabel = options.pauseLabel ?? 'Pause';
  const el = h('button', undefined, { type: 'button' });
  applyBase(el, 'tacto-play-button', { className: options.className });
  el.append(span('tacto-play-button__cut'), span('tacto-play-button__cap'), glyph(options.icon ?? PLAY_GLYPH, 'tacto-play-button__play'), glyph(options.activeIcon ?? PAUSE_GLYPH, 'tacto-play-button__pause'));

  const core = createCore<boolean>(el, !!options.value, options.onChange);
  const sound = controlSound(options.sound, el);
  const render = (): void => {
    el.setAttribute('aria-pressed', String(core.value));
    el.setAttribute('aria-label', core.value ? pauseLabel : playLabel);
    el.dataset.state = core.value ? 'playing' : 'paused';
  };
  const commit = (value: boolean, source: ChangeSource): void => {
    if (core.disabled) return;
    core.value = value;
    render();
    core.emit(source, true);
  };

  let keyboardPress = false;
  const hold = (): void => {
    if (core.disabled || el.hasAttribute('data-held')) return;
    el.setAttribute('data-held', '');
    sound.play('button-down');
  };
  const release = (): void => el.removeAttribute('data-held');
  const onPointerDown = (event: PointerEvent): void => { if (event.button === 0) hold(); };
  const onKeyDown = (event: KeyboardEvent): void => { if (ACTIVATION_KEYS.has(event.key) && !event.repeat) { keyboardPress = true; hold(); } };
  const onKeyUp = (): void => release();
  const onClick = (event: MouseEvent): void => {
    const source: ChangeSource = keyboardPress || event.detail === 0 ? 'keyboard' : 'pointer';
    keyboardPress = false;
    if (core.disabled) return;
    sound.play('button-up', { pitch: core.value ? -0.8 : 0.8 });
    commit(!core.value, source);
  };
  const releaseEvents = ['pointerup', 'pointerleave', 'pointercancel', 'blur'] as const;
  el.addEventListener('pointerdown', onPointerDown);
  el.addEventListener('keydown', onKeyDown);
  el.addEventListener('keyup', onKeyUp);
  el.addEventListener('click', onClick);
  releaseEvents.forEach((name) => el.addEventListener(name, release));
  core.addCleanup(() => {
    el.removeEventListener('pointerdown', onPointerDown);
    el.removeEventListener('keydown', onKeyDown);
    el.removeEventListener('keyup', onKeyUp);
    el.removeEventListener('click', onClick);
    releaseEvents.forEach((name) => el.removeEventListener(name, release));
  });
  render();

  const control = exposeControl({ el, core, render, normalise: (value: boolean) => !!value, applyDisabled: (disabled) => { if (disabled) release(); } }, { toggle: () => commit(!core.value, 'api') });
  if (options.disabled) control.setDisabled(true);
  return control;
}
