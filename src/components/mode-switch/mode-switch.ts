import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span, svgFromMarkup } from '../../core/dom.js';
import { trackPress } from '../../core/pointer.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';

export interface ModeSwitchItem {
  readonly value: string;
  readonly label: string;
  readonly icon?: string;
}

export interface ModeSwitchOptions extends ControlOptions<string> {
  readonly items: ReadonlyArray<ModeSwitchItem>;
}

export type ModeSwitchControl = TactoControl<string> & { readonly keys: ReadonlyArray<HTMLButtonElement> };

export const MODE_ICONS = {
  arrange: '<rect x="2" y="2" width="5" height="5" rx="1.2"/><rect x="10" y="2" width="5" height="5" rx="1.2"/><rect x="2" y="10" width="5" height="5" rx="1.2"/><rect x="10" y="10" width="5" height="5" rx="1.2"/>',
  saw: '<path d="M10 5.5L1.5 9.5v3H10"/><path d="M3.5 12.5v-1M5.5 12.5v-1M7.5 12.5v-1"/><path d="M10 4h3.5a1.5 1.5 0 0 1 1.5 1.5v5.5a1.5 1.5 0 0 1-1.5 1.5H10z"/><path d="M12.4 6.5v3.5"/>',
  shape: '<path d="M3 14.5V8a5 5 0 0 1 5-5h6.5v11.5z"/>',
  join: '<path d="M1.5 9.5h14v5h-14z"/><path d="M4 9.5V5.5h3v4M10 9.5V5.5h3v4"/>',
  finish: '<path d="M9.2 2.6l4.2 4.2a1 1 0 0 1 0 1.4L8 13.6H5L2.6 11.2a1 1 0 0 1 0-1.4z"/><path d="M5.6 6.2l4.2 4.2"/><path d="M8 13.6h6"/>',
} as const satisfies Record<string, string>;

export type ModeIconName = keyof typeof MODE_ICONS;

const NEXT_KEYS = new Set(['ArrowRight', 'ArrowDown']);
const PREVIOUS_KEYS = new Set(['ArrowLeft', 'ArrowUp']);

export function createModeSwitch(options: ModeSwitchOptions): ModeSwitchControl {
  const items = options.items;
  if (items.length === 0) throw new Error('tacto-ui: createModeSwitch needs at least one item');
  const el = h('div', undefined, { role: 'radiogroup' });
  applyBase(el, 'tacto-mode-switch', { label: options.label ?? 'Mode', className: options.className });

  const keys = items.map((item) => {
    const cap = span('tacto-mode-switch__cap');
    if (item.icon) cap.append(svgFromMarkup('0 0 17 17', item.icon, 'tacto-mode-switch__icon'));
    const lamp = h('i', 'tacto-mode-switch__lamp', { 'aria-hidden': 'true' });
    cap.append(span('tacto-mode-switch__text', [item.label]), lamp);
    const key = h('button', 'tacto-mode-switch__key', { type: 'button', role: 'radio', 'data-value': item.value }, [span('tacto-mode-switch__shadow'), span('tacto-mode-switch__wall'), cap]);
    return key;
  });
  el.append(...keys);

  const knownValue = (value: string): string => (items.some((item) => item.value === value) ? value : items[0]!.value);
  const core = createCore<string>(el, knownValue(options.value ?? items[0]!.value), options.onChange);
  const sound = controlSound(options.sound);

  const render = (): void => {
    keys.forEach((key, index) => {
      const on = items[index]!.value === core.value;
      key.setAttribute('aria-checked', String(on));
      key.tabIndex = on ? 0 : -1;
      key.dataset.state = on ? 'on' : 'off';
    });
    el.dataset.value = core.value;
  };
  const pick = (index: number, source: ChangeSource, focus: boolean): void => {
    if (core.disabled) return;
    const item = items[index];
    if (!item) return;
    const changed = item.value !== core.value;
    if (source === 'keyboard' && changed) sound.play('mode-down');
    if (changed) sound.play('mode-latch', { delay: source === 'keyboard' ? 45 : 0 });
    else if (source === 'pointer') sound.play('key-up');
    core.value = item.value;
    render();
    if (focus) keys[index]!.focus();
    if (changed) core.emit(source, true);
  };

  const clickHandlers = keys.map((key, index) => {
    const handler = (event: MouseEvent): void => pick(index, event.detail === 0 ? 'keyboard' : 'pointer', false);
    key.addEventListener('click', handler);
    return handler;
  });
  const onKey = (event: KeyboardEvent): void => {
    const current = items.findIndex((item) => item.value === core.value);
    let next: number | null = null;
    if (NEXT_KEYS.has(event.key)) next = (current + 1) % items.length;
    else if (PREVIOUS_KEYS.has(event.key)) next = (current - 1 + items.length) % items.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = items.length - 1;
    if (next === null) return;
    event.preventDefault();
    pick(next, 'keyboard', true);
  };
  el.addEventListener('keydown', onKey);
  const pressTrackers = keys.map((key) => trackPress(key, (pressed) => { if (pressed && !core.disabled) sound.play('mode-down'); }));
  core.addCleanup(() => {
    pressTrackers.forEach((stopTracking) => stopTracking());
    keys.forEach((key, index) => key.removeEventListener('click', clickHandlers[index]!));
    el.removeEventListener('keydown', onKey);
  });
  render();

  const control = exposeControl(
    {
      el,
      core,
      render,
      normalise: knownValue,
      applyDisabled: (disabled) => { keys.forEach((key) => { key.disabled = disabled; }); el.removeAttribute('tabindex'); },
    },
    { keys },
  );
  if (options.disabled) control.setDisabled(true);
  return control;
}
