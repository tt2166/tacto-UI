import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span, svgFromMarkup } from '../../core/dom.js';
import { trackPress } from '../../core/pointer.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { ControlOptions, TactoControl } from '../../core/types.js';

export interface CheckboxOptions extends ControlOptions<boolean> {
  readonly text?: string;
}

export type CheckboxControl = TactoControl<boolean> & { toggle(): void };

const CHECK_MARK = '<path class="tacto-checkbox__mark" pathLength="1" d="M5.2 10.4l3.3 3.3 6.5-7.2"/>';
const KEYBOARD_RELEASE_MS = 45;

export function createCheckbox(options: CheckboxOptions = {}): CheckboxControl {
  const el = h('button', undefined, { type: 'button', role: 'checkbox' });
  applyBase(el, 'tacto-checkbox', { label: options.label ?? options.text ?? 'Checkbox', className: options.className });
  const cap = span('tacto-checkbox__cap', [svgFromMarkup('0 0 20 20', CHECK_MARK)]);
  el.append(span('tacto-checkbox__well', [cap]));
  if (options.text) el.append(span('tacto-checkbox__text', [options.text]));

  const core = createCore<boolean>(el, !!options.value, options.onChange);
  const sound = controlSound(options.sound, el);
  const render = (): void => {
    el.setAttribute('aria-checked', String(core.value));
    el.dataset.state = core.value ? 'on' : 'off';
  };
  const toggle = (event?: MouseEvent): void => {
    if (core.disabled) return;
    const fromKeyboard = !!event && event.detail === 0;
    core.value = !core.value;
    render();
    if (fromKeyboard) sound.play('tap-down');
    sound.play('tap-up', { delay: fromKeyboard ? KEYBOARD_RELEASE_MS : 0 });
    core.emit(fromKeyboard ? 'keyboard' : 'pointer', true);
  };
  const onClick = (event: MouseEvent): void => toggle(event);
  el.addEventListener('click', onClick);
  const stopTracking = trackPress(el, (pressed) => { if (pressed && !core.disabled) sound.play('tap-down'); });
  core.addCleanup(() => { stopTracking(); el.removeEventListener('click', onClick); });
  render();

  const control = exposeControl({ el, core, render, normalise: (value: boolean) => !!value }, { toggle: () => toggle() });
  if (options.disabled) control.setDisabled(true);
  return control;
}
