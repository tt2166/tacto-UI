import {
  createButton, createDevice, createDial, createDropdown, createKey, createNumberField, createPanel, createReadout, createScreen, createSegmentBar, createTabs, createThumbwheel,
  type KeyControl,
} from '../src/index.js';

interface Stock {
  readonly id: string;
  readonly name: string;
  readonly length: number;
  readonly width: number;
  readonly depth: number;
}

interface Settings {
  readonly stock: number;
  readonly note: string;
}

const STOCKS: ReadonlyArray<Stock> = [
  { id: 'leg', name: 'Leg blank', length: 1200, width: 42, depth: 42 },
  { id: 'rail', name: 'Rail', length: 2400, width: 90, depth: 19 },
  { id: 'batten', name: 'Batten', length: 1800, width: 42, depth: 19 },
  { id: 'slat', name: 'Slat', length: 900, width: 70, depth: 12 },
];
const BLADE_KERF = 3.2;
const LONGEST = 2400;
const SHORTEST = 10;
const MOST_PARTS = 24;
const ICONS = {
  undo: '<path class="tacto-key__ink" d="M9 8.5 5.5 12 9 15.5"/><path class="tacto-key__ink" d="M5.8 12h9.7a4.5 4.5 0 0 1 0 9H12"/>',
  fill: '<path class="tacto-key__ink" d="M5 7v12M21 7v12"/><path class="tacto-key__ink" d="M8.5 13h9M14.5 10l3 3-3 3M11.5 10l-3 3 3 3"/>',
} as const;

const mm = (value: number): string => (Math.abs(value - Math.round(value)) < 0.05 ? String(Math.round(value)) : value.toFixed(1));
const angle = (degrees: number, sides: boolean): string => {
  const size = Math.abs(degrees);
  const figure = Number.isInteger(size) ? String(size) : size.toFixed(1);
  if (!sides || size === 0) return `${figure}°`;
  return `${figure}° ${degrees < 0 ? 'L' : 'R'}`;
};
const radians = (degrees: number): number => (degrees * Math.PI) / 180;

export function mountCutStation(mount: HTMLElement): void {
  let stock: Stock = STOCKS[0]!;
  let left = stock.length;
  let length = 430;
  let parts = 2;
  let mitre = 0;
  let bevel = 0;
  let from: 'start' | 'end' = 'start';
  let note = 'Type a length, set the angles, then cut';
  const history: Settings[] = [];

  const device = createDevice({ columns: 4, width: 240, fit: true, label: 'Cut station, a working mitre saw panel built from the library' });
  const lengthField = createNumberField({ label: 'Part length', min: SHORTEST, max: LONGEST, step: 0.5, decimals: 1, value: length, unit: 'mm', variant: 'display', format: mm });
  const bar = createSegmentBar({ label: 'Cut plan', total: left, segments: [length, length], gap: BLADE_KERF, decimals: 1, format: mm });
  const keep = createReadout({ label: 'Parts' });
  const kerf = createReadout({ label: 'Kerf' });
  const offcut = createReadout({ label: 'Offcut' });
  const stats = document.createElement('div');
  stats.className = 'cut-station__stats';
  stats.append(keep.el, kerf.el, offcut.el);
  const body = document.createElement('div');
  body.className = 'cut-station__body';
  body.append(lengthField.el, bar.el, stats);
  const screen = createScreen({ label: 'Cut plan', body });

  const stockPick = createDropdown({ label: 'Stock', items: STOCKS.map((each) => ({ value: each.id, label: `${each.name} · ${each.length} × ${each.width} × ${each.depth}` })), value: stock.id });
  const wheel = createThumbwheel({ label: 'Trim length, one millimetre a rib', orientation: 'horizontal', min: SHORTEST, max: LONGEST, value: length, format: (value) => `${value} mm` });
  const mitreDial = createDial({ label: 'Mitre', min: -45, max: 45, step: 7.5, figures: [-45, 0, 45], figureText: (degrees) => String(Math.abs(degrees)), format: (degrees) => angle(degrees, true), value: mitre });
  const bevelDial = createDial({ label: 'Bevel', min: 0, max: 45, step: 7.5, figures: [0, 45], figureText: String, format: (degrees) => angle(degrees, false), value: bevel });
  const fewer = createKey({ variant: 'raised', label: 'One part fewer', text: '−' });
  const more = createKey({ variant: 'raised', label: 'One part more', text: '+' });
  const fromTabs = createTabs({ label: 'Measure from', items: [{ value: 'start', label: 'Left' }, { value: 'end', label: 'Right' }], value: from });
  const undo = createKey({ variant: 'raised', label: 'Undo last cut', icon: ICONS.undo, finish: 'ink' });
  const fill = createKey({ variant: 'raised', label: 'Fit as many parts as the stock allows', icon: ICONS.fill, finish: 'ink' });
  const cut = createButton({ text: 'Cut 2', variant: 'solid' });

  const mitrePanel = createPanel({ content: mitreDial, text: 'Mitre', inset: 6 });
  const bevelPanel = createPanel({ content: bevelDial, text: 'Bevel', inset: 6 });

  const kerfAlong = (): number => BLADE_KERF / (Math.cos(radians(mitre)) * Math.cos(radians(bevel)));
  const fitting = (): number => Math.max(0, Math.floor((left + 1e-6) / (length + kerfAlong())));
  const used = (): number => parts * (length + kerfAlong());

  const render = (): void => {
    const blade = kerfAlong();
    const rest = left - used();
    const fits = fitting();
    const ok = rest >= -1e-6;
    screen.setCaption(`${stock.name} · ${mm(left)} of ${stock.length} × ${stock.width} × ${stock.depth}`);
    bar.update({ total: left, segments: Array.from({ length: parts }, () => length), gap: blade, from });
    keep.setValue(`${parts} × ${mm(length)}`);
    kerf.setValue(mm(parts * blade), 'mm');
    offcut.setLabel(ok ? 'Offcut' : 'Short by');
    offcut.setValue(mm(Math.abs(rest)), 'mm');
    offcut.setAlert(!ok);
    screen.setNote(ok ? note : fits === 0 ? `${mm(left)} left · too short for ${mm(length)}, pick new stock` : `Only ${fits} fit · press fit, or fewer`);
    mitrePanel.setText(`Mitre · ${angle(mitre, true)}`);
    bevelPanel.setText(`Bevel · ${angle(bevel, false)}`);
    cut.setText(ok ? `Cut ${parts}` : fits === 0 ? 'Too short' : `Only ${fits} fit`);
    cut.setDisabled(!ok || parts < 1);
    undo.setDisabled(history.length === 0);
    fewer.setDisabled(parts <= 1);
    more.setDisabled(parts >= MOST_PARTS);
  };
  const setLength = (next: number, source: 'field' | 'wheel'): void => {
    length = next;
    if (source !== 'field') lengthField.set(next, { silent: true });
    if (source !== 'wheel') wheel.set(Math.round(next), { silent: true });
    note = 'Type a length, set the angles, then cut';
    render();
  };
  const onPress = (key: KeyControl, act: () => void): void => {
    key.onChange((down, detail) => { if (!down && detail.committed && detail.source !== 'api') act(); });
  };

  lengthField.onChange((value) => setLength(value, 'field'));
  wheel.onChange((value) => setLength(value, 'wheel'));
  mitreDial.onChange((value) => { mitre = value; render(); });
  bevelDial.onChange((value) => { bevel = value; render(); });
  fromTabs.onChange((value) => { from = value === 'end' ? 'end' : 'start'; render(); });
  stockPick.onChange((value) => {
    stock = STOCKS.find((each) => each.id === value) ?? stock;
    left = stock.length;
    history.length = 0;
    note = `New ${stock.name.toLowerCase()} on the bench`;
    render();
  });
  onPress(fewer, () => { parts = Math.max(1, parts - 1); render(); });
  onPress(more, () => { parts = Math.min(MOST_PARTS, parts + 1); render(); });
  onPress(fill, () => { parts = Math.max(1, Math.min(MOST_PARTS, fitting())); note = `${parts} parts fill the ${stock.name.toLowerCase()}`; render(); });
  onPress(undo, () => {
    const last = history.pop();
    if (!last) return;
    left = last.stock;
    note = `Undid: ${last.note}`;
    render();
  });
  cut.onChange((down, detail) => {
    if (down || !detail.committed || detail.source === 'api') return;
    const rest = left - used();
    if (rest < -1e-6) return;
    const done = `cut ${parts} × ${mm(length)}${mitre ? ` at ${angle(mitre, true)}` : ''}${bevel ? `, bevel ${angle(bevel, false)}` : ''}`;
    history.push({ stock: left, note: done });
    left = Math.max(0, Math.round(rest * 10) / 10);
    note = left > 0 ? `${done.charAt(0).toUpperCase()}${done.slice(1)} · ${mm(left)} left` : `${done.charAt(0).toUpperCase()}${done.slice(1)} · nothing left`;
    if (fitting() < parts && fitting() > 0) parts = fitting();
    render();
  });

  device.add(screen, { span: [4, 3] });
  device.add(createPanel({ content: stockPick, text: 'Stock', textPlace: 'left', fit: 'fill', inset: 21 }), { span: [4, 1] });
  device.add(createPanel({ content: wheel, text: 'Trim · 1 mm a rib', fit: 'fill', inset: 16 }), { span: [4, 1] });
  device.add(mitrePanel, { span: [2, 2] });
  device.add(bevelPanel, { span: [2, 2] });
  device.add(fewer);
  device.add(more);
  device.add(createPanel({ content: fromTabs, text: 'Measure from', fit: 'fill', inset: 6 }), { span: [2, 1] });
  device.add(undo);
  device.add(fill);
  device.add(createPanel({ content: cut, fit: 'fill', inset: 21 }), { span: [2, 1] });
  render();
  mount.append(device.el);
}
