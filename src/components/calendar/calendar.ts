import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span } from '../../core/dom.js';
import { focusQuietly } from '../../core/focus.js';
import { trackPressWithin } from '../../core/pointer.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';
import { createKey, KEY_ICONS } from '../key/key.js';

export interface CalendarOptions extends ControlOptions<string> {
  readonly min?: string;
  readonly max?: string;
  readonly weekStart?: number;
  readonly locale?: string;
}

export type CalendarControl = TactoControl<string> & {
  focusDay(): void;
};

const DAYS_IN_WEEK = 7;
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

export function isoDay(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function dayFromIso(text: string): Date {
  const [year, month, day] = text.split('-').map(Number);
  return new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1);
}

function shiftDay(text: string, days: number): string {
  const date = dayFromIso(text);
  date.setDate(date.getDate() + days);
  return isoDay(date);
}

function shiftMonth(text: string, months: number): string {
  const date = dayFromIso(text);
  const day = date.getDate();
  date.setDate(1);
  date.setMonth(date.getMonth() + months);
  date.setDate(Math.min(day, new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()));
  return isoDay(date);
}

export function createCalendar(options: CalendarOptions = {}): CalendarControl {
  const weekStart = ((options.weekStart ?? 1) % DAYS_IN_WEEK + DAYS_IN_WEEK) % DAYS_IN_WEEK;
  const today = isoDay(new Date());
  const allowed = (day: string): boolean => (!options.min || day >= options.min) && (!options.max || day <= options.max);
  const normalise = (value: string): string => {
    const day = ISO_DAY.test(value) ? isoDay(dayFromIso(value)) : today;
    return options.min && day < options.min ? options.min : options.max && day > options.max ? options.max : day;
  };
  const monthName = new Intl.DateTimeFormat(options.locale, { month: 'long', year: 'numeric' });
  const dayName = new Intl.DateTimeFormat(options.locale, { weekday: 'short' });
  const fullName = new Intl.DateTimeFormat(options.locale, { dateStyle: 'full' });
  const title = span('tacto-calendar__month');
  const back = createKey({ variant: 'round', plate: false, size: 38, label: 'Previous month', icon: KEY_ICONS.back, sound: options.sound, onPress: () => turn(-1) });
  const on = createKey({ variant: 'round', plate: false, size: 38, label: 'Next month', icon: KEY_ICONS.back, sound: options.sound, onPress: () => turn(1) });
  on.el.classList.add('tacto-calendar__next');
  const names = Array.from({ length: DAYS_IN_WEEK }, (_, index) => span('tacto-calendar__weekday', [dayName.format(new Date(2024, 0, 7 + weekStart + index)).slice(0, 2)]));
  const grid = h('div', 'tacto-calendar__grid', { role: 'grid' });
  const el = h('div', undefined, { role: 'group' }, [h('div', 'tacto-calendar__head', undefined, [back.el, h('div', 'tacto-calendar__glass', { 'aria-live': 'polite' }, [title]), on.el]), h('div', 'tacto-calendar__weekdays', { 'aria-hidden': 'true' }, names), grid]);
  applyBase(el, 'tacto-calendar', { label: options.label ?? 'Date', className: options.className });
  const core = createCore<string>(el, normalise(options.value ?? today), options.onChange);
  const sound = controlSound(options.sound, el);
  let cursor = core.value;
  const render = (): void => {
    const shown = dayFromIso(cursor);
    const first = new Date(shown.getFullYear(), shown.getMonth(), 1);
    const lead = (first.getDay() - weekStart + DAYS_IN_WEEK) % DAYS_IN_WEEK;
    const length = new Date(shown.getFullYear(), shown.getMonth() + 1, 0).getDate();
    title.textContent = monthName.format(first);
    const cells: HTMLElement[] = Array.from({ length: lead }, () => span('tacto-calendar__blank'));
    for (let date = 1; date <= length; date += 1) {
      const day = isoDay(new Date(shown.getFullYear(), shown.getMonth(), date));
      const key = h('button', 'tacto-calendar__day', { type: 'button', role: 'gridcell', 'data-day': day, tabindex: day === cursor ? 0 : -1, 'aria-label': fullName.format(dayFromIso(day)), 'aria-selected': day === core.value }, [String(date)]);
      if (day === core.value) key.dataset.state = 'on';
      if (day === today) key.dataset.today = '';
      key.disabled = core.disabled || !allowed(day);
      cells.push(key);
    }
    while (cells.length % DAYS_IN_WEEK) cells.push(span('tacto-calendar__blank'));
    grid.replaceChildren(...cells);
  };
  function turn(months: number): void { look(shiftMonth(cursor, months), false); }
  const focusDay = (): void => { grid.querySelector<HTMLButtonElement>(`[data-day="${cursor}"]`)?.focus(); };
  const look = (day: string, refocus: boolean): void => {
    if (!allowed(day)) { sound.play('stop'); return; }
    if (day.slice(0, 7) !== cursor.slice(0, 7)) sound.play('slide-detent');
    cursor = day;
    render();
    if (refocus) focusDay();
  };
  const choose = (day: string, source: ChangeSource): void => {
    if (core.disabled || !allowed(day)) return;
    cursor = day;
    sound.play('tap-up');
    const changed = day !== core.value;
    core.value = day;
    render();
    if (source === 'keyboard') focusDay();
    if (changed) core.emit(source, true);
  };
  const onPointerDown = (event: PointerEvent): void => {
    const key = (event.target as Element).closest<HTMLButtonElement>('.tacto-calendar__day');
    if (!key || key.disabled) return;
    event.preventDefault();
    focusQuietly(key);
    sound.play('tap-down');
  };
  const onClick = (event: MouseEvent): void => {
    const day = (event.target as Element).closest<HTMLButtonElement>('.tacto-calendar__day');
    if (day?.dataset.day) choose(day.dataset.day, event.detail === 0 ? 'keyboard' : 'pointer');
  };
  const onKey = (event: KeyboardEvent): void => {
    if (!(event.target as Element).closest('.tacto-calendar__day')) return;
    const to = event.key === 'ArrowRight' ? shiftDay(cursor, 1) : event.key === 'ArrowLeft' ? shiftDay(cursor, -1) : event.key === 'ArrowDown' ? shiftDay(cursor, DAYS_IN_WEEK) : event.key === 'ArrowUp' ? shiftDay(cursor, -DAYS_IN_WEEK)
      : event.key === 'PageDown' ? shiftMonth(cursor, 1) : event.key === 'PageUp' ? shiftMonth(cursor, -1) : null;
    if (!to) return;
    event.preventDefault();
    look(to, true);
  };
  el.addEventListener('pointerdown', onPointerDown);
  el.addEventListener('click', onClick);
  el.addEventListener('keydown', onKey);
  const stopPressing = trackPressWithin(grid, '.tacto-calendar__day');
  core.addCleanup(() => {
    stopPressing();
    back.destroy();
    on.destroy();
    el.removeEventListener('pointerdown', onPointerDown);
    el.removeEventListener('click', onClick);
    el.removeEventListener('keydown', onKey);
  });
  render();
  const control = exposeControl({
    el, core, normalise,
    render: () => { cursor = core.value; render(); },
    applyDisabled: (disabled) => { el.removeAttribute('tabindex'); back.setDisabled(disabled); on.setDisabled(disabled); render(); },
  }, { focusDay });
  if (options.disabled) control.setDisabled(true);
  return control;
}
