import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span } from '../../core/dom.js';
import { controlSound, landingDelay } from '../../core/sound/control-sound.js';
import type { ControlOptions, TactoControl } from '../../core/types.js';

export type SwitchVariant = 'track' | 'lamp' | 'ribbed';

export interface SwitchOptions extends ControlOptions<boolean> {
  readonly variant?: SwitchVariant;
}

export type SwitchControl = TactoControl<boolean> & { toggle(): void };

export function createSwitch(options: SwitchOptions = {}): SwitchControl {
  const variant = options.variant ?? 'track';
  const el = h('button', undefined, { type: 'button', role: 'switch' });
  applyBase(el, 'tacto-switch', { label: options.label ?? 'Switch', className: options.className });
  el.dataset.variant = variant;
  const face = span('tacto-switch__face');
  if (variant === 'ribbed') face.append(h('i'), h('i'), h('i'));
  const knob = span('tacto-switch__knob', [span('tacto-switch__rim'), face]);
  el.append(span('tacto-switch__track'), knob);

  const core = createCore<boolean>(el, !!options.value, options.onChange);
  const sound = controlSound(options.sound, el);
  const render = (): void => {
    el.setAttribute('aria-checked', String(core.value));
    el.dataset.state = core.value ? 'on' : 'off';
  };
  const flip = (): void => {
    if (core.disabled) return;
    core.value = !core.value;
    render();
    const landing = landingDelay(knob);
    if (landing > 0) sound.play('switch-leave');
    sound.play(core.value ? 'switch-on' : 'switch-off', { delay: landing });
    core.emit('pointer', true);
  };
  el.addEventListener('click', flip);
  core.addCleanup(() => el.removeEventListener('click', flip));
  render();

  const control = exposeControl({ el, core, render, normalise: (value: boolean) => !!value }, { toggle: flip });
  if (options.disabled) control.setDisabled(true);
  return control;
}
