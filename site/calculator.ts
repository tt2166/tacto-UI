import { createDevice, createKey, createScreen } from '../src/index.js';
import type { KeyFinish } from '../src/index.js';

type Operator = '+' | '−' | '×' | '÷';
type CalculatorAction =
  | { readonly kind: 'digit'; readonly digit: string }
  | { readonly kind: 'point' }
  | { readonly kind: 'operator'; readonly operator: Operator }
  | { readonly kind: 'equals' }
  | { readonly kind: 'clear' }
  | { readonly kind: 'sign' }
  | { readonly kind: 'percent' }
  | { readonly kind: 'erase' };

interface CalculatorKey {
  readonly text: string;
  readonly label: string;
  readonly action: CalculatorAction;
  readonly finish?: KeyFinish;
  readonly keys: ReadonlyArray<string>;
}

const MOST_DIGITS = 10;
const digit = (value: string): CalculatorKey => ({ text: value, label: value, action: { kind: 'digit', digit: value }, keys: [value] });
const operator = (value: Operator, label: string, keys: ReadonlyArray<string>): CalculatorKey => ({ text: value, label, action: { kind: 'operator', operator: value }, finish: 'ink', keys });

const LAYOUT: ReadonlyArray<CalculatorKey> = [
  { text: 'AC', label: 'All clear', action: { kind: 'clear' }, keys: ['Escape', 'c', 'C'] },
  { text: '±', label: 'Change sign', action: { kind: 'sign' }, keys: [] },
  { text: '%', label: 'Percent', action: { kind: 'percent' }, keys: ['%'] },
  operator('÷', 'Divide', ['/']),
  digit('7'), digit('8'), digit('9'), operator('×', 'Multiply', ['*', 'x']),
  digit('4'), digit('5'), digit('6'), operator('−', 'Subtract', ['-']),
  digit('1'), digit('2'), digit('3'), operator('+', 'Add', ['+']),
  digit('0'),
  { text: '.', label: 'Decimal point', action: { kind: 'point' }, keys: ['.', ','] },
  { text: '⌫', label: 'Delete last digit', action: { kind: 'erase' }, keys: ['Backspace'] },
  { text: '=', label: 'Equals', action: { kind: 'equals' }, finish: 'accent', keys: ['=', 'Enter'] },
];

const apply = (left: number, op: Operator, right: number): number => {
  if (op === '+') return left + right;
  if (op === '−') return left - right;
  if (op === '×') return left * right;
  return left / right;
};

const show = (value: number): string => {
  if (!Number.isFinite(value)) return 'Error';
  if (value === 0) return '0';
  const size = Math.abs(value);
  if (size >= 10 ** MOST_DIGITS || size < 1e-9) return value.toExponential(4).replace('e+', 'e').replace('-', '−');
  const whole = Math.floor(size).toString().length;
  const fixed = value.toFixed(Math.max(0, MOST_DIGITS - whole));
  const trimmed = fixed.includes('.') ? fixed.replace(/\.?0+$/, '') : fixed;
  return trimmed.replace('-', '−');
};

const group = (entry: string): string => {
  const negative = entry.startsWith('−');
  const bare = negative ? entry.slice(1) : entry;
  if (bare.includes('e') || bare === 'Error') return entry;
  const [whole = '', fraction] = bare.split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${negative ? '−' : ''}${grouped}${fraction !== undefined ? `.${fraction}` : ''}`;
};

const toNumber = (entry: string): number => Number(entry.replace('−', '-'));

export function mountCalculator(mount: HTMLElement): void {
  let entry = '0';
  let stored: number | null = null;
  let pending: Operator | null = null;
  let fresh = true;
  let history = '';

  const device = createDevice({ columns: 4, width: 320, fit: true, finish: 'flat', label: 'Calculator built from the library' });
  const screen = createScreen({ label: 'Calculator display', caption: '\u00a0', value: '0' });
  screen.el.classList.add('calculator__screen');
  device.add(screen, { span: [4, 1], at: [1, 1], fitHeight: true });

  const render = (): void => {
    screen.show(history || '\u00a0', group(entry));
    screen.el.toggleAttribute('data-long', entry.length > 9);
  };

  const finish = (): number => {
    const current = toNumber(entry);
    if (stored === null || pending === null) return current;
    return apply(stored, pending, current);
  };

  const act = (action: CalculatorAction): void => {
    if (entry === 'Error' && action.kind !== 'clear') { entry = '0'; stored = null; pending = null; history = ''; fresh = true; }
    if (action.kind === 'digit') {
      if (fresh) { entry = action.digit; fresh = false; }
      else if (entry.replace(/[−.]/g, '').length < MOST_DIGITS) entry = entry === '0' ? action.digit : entry === '−0' ? `−${action.digit}` : entry + action.digit;
    } else if (action.kind === 'point') {
      if (fresh) { entry = '0.'; fresh = false; }
      else if (!entry.includes('.')) entry += '.';
    } else if (action.kind === 'operator') {
      if (pending !== null && !fresh) {
        const result = finish();
        entry = show(result);
        stored = Number.isFinite(result) ? result : null;
      } else {
        stored = toNumber(entry);
      }
      pending = entry === 'Error' ? null : action.operator;
      history = pending ? `${group(show(stored ?? 0))} ${pending}` : '';
      fresh = true;
    } else if (action.kind === 'equals') {
      if (pending === null || stored === null) return;
      const right = toNumber(entry);
      history = `${group(show(stored))} ${pending} ${group(show(right))} =`;
      entry = show(apply(stored, pending, right));
      stored = null;
      pending = null;
      fresh = true;
    } else if (action.kind === 'clear') {
      entry = '0'; stored = null; pending = null; history = ''; fresh = true;
    } else if (action.kind === 'sign') {
      entry = entry.startsWith('−') ? entry.slice(1) : `−${entry}`;
      if (entry === '−0' && fresh) entry = '0';
    } else if (action.kind === 'percent') {
      const value = toNumber(entry);
      entry = show(stored !== null && (pending === '+' || pending === '−') ? (stored * value) / 100 : value / 100);
      fresh = true;
    } else if (action.kind === 'erase') {
      if (fresh) return;
      entry = entry.length > 1 && entry !== '−0' ? entry.slice(0, -1) : '0';
      if (entry === '−') entry = '0';
    }
    render();
  };

  const keyByName = new Map<string, () => void>();
  for (const each of LAYOUT) {
    const key = createKey({ variant: 'raised', text: each.text, label: each.label, finish: each.finish });
    key.onChange((down, detail) => { if (down && detail.source !== 'api') act(each.action); });
    device.add(key);
    for (const name of each.keys) keyByName.set(name, () => {
      key.el.toggleAttribute('data-down', true);
      act(each.action);
      window.setTimeout(() => key.el.toggleAttribute('data-down', false), 90);
    });
  }

  device.el.addEventListener('keydown', (event) => {
    const press = keyByName.get(event.key);
    if (!press || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === 'Enter' && event.target instanceof HTMLButtonElement) return;
    event.preventDefault();
    press();
  });

  render();
  mount.append(device.el);
}
