import {
  createButton, createDevice, createDial, createNumberField, createPanel, createKeyStepper, createReadout, createScreen, createSegmentBar, createTabs, createThumbwheel,
} from '../src/index.js';

const STOCK_LENGTH = 1200;
const BLADE_KERF = 3.2;
const LONGEST = 2400;
const SHORTEST = 10;
const MOST_PARTS = 24;
const mm = (value: number): string => (Math.abs(value - Math.round(value)) < 0.05 ? String(Math.round(value)) : value.toFixed(1));
const angle = (degrees: number, sides: boolean): string => {
  const size = Math.abs(degrees);
  const figure = Number.isInteger(size) ? String(size) : size.toFixed(1);
  if (!sides || size === 0) return `${figure}°`;
  return `${figure}° ${degrees < 0 ? 'L' : 'R'}`;
};
const radians = (degrees: number): number => (degrees * Math.PI) / 180;

export function mountCutStation(mount: HTMLElement): void {
  let left = STOCK_LENGTH;
  let length = 430;
  let parts = 2;
  let mitre = 0;
  let bevel = 0;
  let from: 'start' | 'end' = 'start';

  const device = createDevice({ columns: 4, width: 320, fit: true, label: 'Cut station, a working mitre saw panel built from the library' });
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

  const wheel = createThumbwheel({ label: 'Trim length, one millimetre a rib', orientation: 'horizontal', min: SHORTEST, max: LONGEST, value: length, format: (value) => `${value} mm` });
  const mitreDial = createDial({ label: 'Mitre', min: -45, max: 45, step: 7.5, figures: [-45, 0, 45], figureText: (degrees) => String(Math.abs(degrees)), format: (degrees) => angle(degrees, true), value: mitre });
  const bevelDial = createDial({ label: 'Bevel', min: 0, max: 45, step: 7.5, figures: [0, 45], figureText: String, format: (degrees) => angle(degrees, false), value: bevel });
  const partsField = createNumberField({ label: 'Parts', min: 1, max: MOST_PARTS, step: 1, value: parts });
  const partsStepper = createKeyStepper({ label: 'Parts', orientation: 'horizontal', min: 1, max: MOST_PARTS, value: parts });
  const partsGroup = document.createElement('div');
  partsGroup.className = 'cut-station__parts';
  partsGroup.append(partsField.el, partsStepper.el);
  const fromTabs = createTabs({ label: 'Measure from', items: [{ value: 'start', label: 'Left' }, { value: 'end', label: 'Right' }], value: from });
  const cut = createButton({ text: 'Cut 2', variant: 'solid' });

  const mitrePanel = createPanel({ content: mitreDial, text: 'Mitre', textPlace: 'top', inset: 6 });
  const bevelPanel = createPanel({ content: bevelDial, text: 'Bevel', textPlace: 'top', inset: 6 });

  const kerfAlong = (): number => BLADE_KERF / (Math.cos(radians(mitre)) * Math.cos(radians(bevel)));
  const fitting = (): number => Math.max(0, Math.floor((left + 1e-6) / (length + kerfAlong())));
  const used = (): number => parts * (length + kerfAlong());

  const render = (): void => {
    const blade = kerfAlong();
    const rest = left - used();
    const fits = fitting();
    const ok = rest >= -1e-6;
    bar.update({ total: left, segments: Array.from({ length: parts }, () => length), gap: blade, from });
    keep.setValue(`${parts} × ${mm(length)}`);
    kerf.setValue(mm(parts * blade), 'mm');
    offcut.setLabel(ok ? 'Offcut' : 'Short by');
    offcut.setValue(mm(Math.abs(rest)), 'mm');
    offcut.setAlert(!ok);
    mitrePanel.setText(`Mitre · ${angle(mitre, true)}`);
    bevelPanel.setText(`Bevel · ${angle(bevel, false)}`);
    cut.setText(ok ? `Cut ${parts}` : fits === 0 ? 'Too short' : `Only ${fits} fit`);
    cut.setDisabled(!ok || parts < 1);
    partsStepper.set(parts, { silent: true });
    partsField.set(parts, { silent: true });
  };
  const setLength = (next: number, source: 'field' | 'wheel'): void => {
    length = next;
    if (source !== 'field') lengthField.set(next, { silent: true });
    if (source !== 'wheel') wheel.set(Math.round(next), { silent: true });
    render();
  };

  lengthField.onChange((value) => setLength(value, 'field'));
  wheel.onChange((value) => setLength(value, 'wheel'));
  mitreDial.onChange((value) => { mitre = value; render(); });
  bevelDial.onChange((value) => { bevel = value; render(); });
  fromTabs.onChange((value) => { from = value === 'end' ? 'end' : 'start'; render(); });
  partsStepper.onChange((value, detail) => { if (detail.source !== 'api') { parts = value; render(); } });
  partsField.onChange((value, detail) => { if (detail.source !== 'api') { parts = value; render(); } });
  cut.onChange((down, detail) => {
    if (down || !detail.committed || detail.source === 'api') return;
    const rest = left - used();
    if (rest < -1e-6) return;
    left = Math.max(0, Math.round(rest * 10) / 10);
    if (fitting() < parts && fitting() > 0) parts = fitting();
    render();
  });

  device.add(screen, { span: [4, 3] });
  device.add(createPanel({ content: partsGroup, text: 'Parts', textPlace: 'top', inset: 8 }), { span: [2, 1] });
  device.add(createPanel({ content: fromTabs, text: 'Measure from', textPlace: 'top', fit: 'fill', inset: 6 }), { span: [2, 1] });
  device.add(createPanel({ content: wheel, text: 'Trim · 1 mm a rib', textPlace: 'top', fit: 'fill', inset: 16 }), { span: [4, 1] });
  device.add(mitrePanel, { span: [2, 2] });
  device.add(bevelPanel, { span: [2, 2] });
  device.add(createPanel({ content: cut, fit: 'fill', inset: 21 }), { span: [4, 1] });
  render();
  mount.append(device.el);
}
