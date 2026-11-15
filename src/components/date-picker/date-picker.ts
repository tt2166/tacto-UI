import { applyBase, h, span, svgFromMarkup } from '../../core/dom.js';
import { focusQuietly } from '../../core/focus.js';
import { createFloating } from '../../core/floating.js';
import { trackPress } from '../../core/pointer.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { ChangeHandler, TactoControl } from '../../core/types.js';
import { createCalendar, dayFromIso, type CalendarOptions } from '../calendar/calendar.js';
import { KEY_ICONS } from '../key/key.js';

export interface DatePickerOptions extends Omit<CalendarOptions, 'onChange'> {
  readonly onChange?: ChangeHandler<string>;
}

export type DatePickerControl = TactoControl<string> & {
  open(): void;
  close(): void;
};

export function createDatePicker(options: DatePickerOptions = {}): DatePickerControl {
  const name = options.label ?? 'Date';
  const shown = new Intl.DateTimeFormat(options.locale, { day: 'numeric', month: 'short', year: 'numeric' });
  const text = span('tacto-date-picker__text');
  const key = h('button', 'tacto-date-picker__key', { type: 'button', 'aria-haspopup': 'dialog', 'aria-expanded': 'false' }, [text, svgFromMarkup('0 0 26 26', KEY_ICONS.calendar, 'tacto-date-picker__icon')]);
  const el = h('span', undefined, undefined, [h('span', 'tacto-date-picker__well', undefined, [key])]);
  applyBase(el, 'tacto-date-picker', { className: options.className });
  const sound = controlSound(options.sound, el);
  const calendar = createCalendar({ ...options, className: undefined, onChange: undefined });
  const render = (): void => {
    text.textContent = shown.format(dayFromIso(calendar.value));
    key.setAttribute('aria-label', `${name}, ${text.textContent}`);
  };
  const floating = createFloating(calendar.el, { anchor: () => el.getBoundingClientRect(), owner: el, onClose: () => { key.setAttribute('aria-expanded', 'false'); key.dataset.state = 'idle'; } });
  const open = (): void => {
    if (key.disabled) return;
    floating.open();
    key.setAttribute('aria-expanded', 'true');
    key.dataset.state = 'open';
    calendar.focusDay();
  };
  const close = (): void => { floating.close(); };
  const stopChoosing = calendar.onChange(() => {
    render();
    close();
    key.focus({ preventScroll: true });
  });
  const onPointerDown = (event: PointerEvent): void => { event.preventDefault(); focusQuietly(key); };
  const onClick = (): void => {
    sound.play('tap-up');
    if (floating.isOpen) close(); else open();
  };
  const stopTracking = trackPress(key, (pressed) => { if (pressed) sound.play('tap-down'); });
  key.addEventListener('pointerdown', onPointerDown);
  key.addEventListener('click', onClick);
  render();
  const control: DatePickerControl = {
    el,
    get value() { return calendar.value; },
    set(value, setOptions) { calendar.set(value, setOptions); render(); },
    setDisabled(disabled) {
      key.disabled = disabled;
      el.toggleAttribute('data-disabled', disabled);
      calendar.setDisabled(disabled);
      if (disabled) close();
    },
    onChange: (handler) => calendar.onChange(handler),
    open,
    close,
    destroy() {
      close();
      stopChoosing();
      stopTracking();
      key.removeEventListener('pointerdown', onPointerDown);
      key.removeEventListener('click', onClick);
      calendar.destroy();
      el.remove();
    },
  };
  if (options.onChange) control.onChange(options.onChange);
  if (options.disabled) control.setDisabled(true);
  return control;
}
