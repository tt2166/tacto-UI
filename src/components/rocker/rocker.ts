import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span } from '../../core/dom.js';
import { trackPress } from '../../core/pointer.js';
import { controlSound, landingDelay, ROCK_LANDING_FRACTION } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';

export type RockerVariant = 'round' | 'square';

export interface RockerOptions extends ControlOptions<boolean> {
  readonly variant?: RockerVariant;
}

export type RockerControl = TactoControl<boolean> & { toggle(): void; readonly paddle: HTMLButtonElement };

export function createRocker(options: RockerOptions = {}): RockerControl {
  const variant = options.variant ?? 'round';
  const el = h('div');
  applyBase(el, 'tacto-rocker', { className: options.className });
  el.dataset.variant = variant;
  const face = span('tacto-rocker__face', [span('tacto-rocker__dot')]);
  const paddle = h('button', 'tacto-rocker__paddle', { type: 'button', role: 'switch', 'aria-label': options.label ?? 'Rocker switch' }, [face]);
  el.append(h('div', 'tacto-rocker__well', undefined, [paddle]));

  const core = createCore<boolean>(el, !!options.value, options.onChange);
  const sound = controlSound(options.sound, el);
  const render = (): void => {
    paddle.setAttribute('aria-checked', String(core.value));
    el.dataset.state = core.value ? 'on' : 'off';
  };
  const commit = (value: boolean, source: ChangeSource): void => {
    if (core.disabled || value === core.value) return;
    core.value = value;
    render();
    if (source === 'keyboard') sound.play('button-down');
    if (source !== 'api') sound.play('button-up', { delay: landingDelay(face, ROCK_LANDING_FRACTION) });
    core.emit(source, true);
  };
  const onClick = (event: MouseEvent): void => commit(!core.value, event.detail === 0 ? 'keyboard' : 'pointer');
  const onKey = (event: KeyboardEvent): void => {
    if (event.key === 'ArrowUp') { event.preventDefault(); commit(true, 'keyboard'); }
    else if (event.key === 'ArrowDown') { event.preventDefault(); commit(false, 'keyboard'); }
  };
  paddle.addEventListener('click', onClick);
  paddle.addEventListener('keydown', onKey);
  const stopTracking = trackPress(paddle, (pressed) => { if (pressed && !core.disabled) sound.play('button-down'); });
  core.addCleanup(() => { stopTracking(); paddle.removeEventListener('click', onClick); paddle.removeEventListener('keydown', onKey); });
  render();

  const control = exposeControl(
    {
      el,
      core,
      render,
      normalise: (value: boolean) => !!value,
      applyDisabled: (disabled) => { paddle.disabled = disabled; el.removeAttribute('tabindex'); },
    },
    { toggle: () => commit(!core.value, 'api'), paddle },
  );
  if (options.disabled) control.setDisabled(true);
  return control;
}
