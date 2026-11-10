import {
  createButton, createCheckbox, createDevice, createDial, createDropdown, createEncoder, createFader, createGrille, createInput, createJoystick, createKey, createKeyStepper, createModeSwitch, createPanel, createPlayButton, createProgress, createRadioGroup, createRocker,
  createRockerStepper, createRuler, createScreen, createSlideSwitch, createSwitch, createSynthKnob, createTabs, createTextarea, createThumbwheel, createVolumeKnob,
  formatDegrees, KEY_ICONS, MODE_ICONS, playSound, type JoystickValue, type KeyControl, type ModeSwitchItem, type PanelTone, type SoundName, type TactoControl,
} from '../src/index.js';
import { mountChrome } from './chrome.js';

type TileSize = 'tile' | 'wide' | 'half' | 'strip';

interface TileSpec<V> {
  readonly code: string;
  readonly name: string;
  readonly size?: TileSize;
  readonly fill?: boolean;
  readonly make: () => TactoControl<V>;
  readonly read: (value: V) => string;
}

const onOff = (on: boolean): string => (on ? 'On' : 'Off');
const percent = (value: number): string => `${Math.round(value)} %`;

const MODE_ITEMS: ReadonlyArray<ModeSwitchItem> = [
  { value: 'arrange', label: 'Arrange', icon: MODE_ICONS.arrange },
  { value: 'saw', label: 'Saw', icon: MODE_ICONS.saw },
  { value: 'shape', label: 'Shape', icon: MODE_ICONS.shape },
  { value: 'join', label: 'Join', icon: MODE_ICONS.join },
  { value: 'finish', label: 'Finish', icon: MODE_ICONS.finish },
];

const titleCase = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

const PROGRESS_STEP_MS = 420;
const PROGRESS_REST_STEPS = 5;

function cyclingProgress(): TactoControl<number> {
  const progress = createProgress({ label: 'Progress', value: 64 });
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return progress;
  let rest = 0;
  window.setInterval(() => {
    if (progress.value >= 100 && rest < PROGRESS_REST_STEPS) { rest += 1; return; }
    rest = 0;
    progress.set(progress.value >= 100 ? 0 : Math.min(100, progress.value + 4 + Math.round(Math.random() * 8)));
  }, PROGRESS_STEP_MS);
  return progress;
}

const FACE_ICONS = {
  bolt: '<path class="tacto-key__ink" d="M14.6 3.6 7 14.4h5.6l-1.2 8L19 11.6h-5.6z"/>',
  wave: '<path class="tacto-key__ink" d="M4 10.2c2.2-2.3 4.3-2.3 6.5 0s4.3 2.3 6.5 0 3.4-2 5-.9"/><path class="tacto-key__ink" d="M4 16.6c2.2-2.3 4.3-2.3 6.5 0s4.3 2.3 6.5 0 3.4-2 5-.9"/>',
} as const;

const SCREEN_WORDS: ReadonlyArray<string> = ['Ready', '120 bpm', 'Bank 2', '64 %'];
const SCREEN_STEP_MS = 2200;

function demoScreen(): TactoControl<string> {
  const screen = createScreen({ label: 'Screen', caption: 'Tacto T-1', value: SCREEN_WORDS[0], note: 'createScreen' });
  screen.el.style.width = '300px';
  screen.el.style.height = '150px';
  let step = 0;
  window.setInterval(() => {
    step = (step + 1) % SCREEN_WORDS.length;
    screen.set(SCREEN_WORDS[step] ?? '');
  }, SCREEN_STEP_MS);
  return screen;
}

const stickFigure = (value: number): string => `${value < 0 ? '−' : '+'}${Math.abs(value).toFixed(1)}`;
const stickText = (value: JoystickValue): string => `${stickFigure(value.x)} ${stickFigure(value.y)}`;

function tile<V>(spec: TileSpec<V>): TileSpec<unknown> {
  return spec as unknown as TileSpec<unknown>;
}

const TILES: ReadonlyArray<TileSpec<unknown>> = [
  tile({ code: 'SW1', name: 'Switch', make: () => createSwitch({ label: 'Switch' }), read: onOff }),
  tile({ code: 'SW2', name: 'Lamp switch', make: () => createSwitch({ variant: 'lamp', label: 'Lamp switch' }), read: onOff }),
  tile({ code: 'SW3', name: 'Ribbed switch', make: () => createSwitch({ variant: 'ribbed', label: 'Ribbed switch' }), read: onOff }),
  tile({ code: 'SL1', name: 'Slide switch', make: () => createSlideSwitch({ label: 'Slide switch' }), read: (position: number) => ['Off', 'I', 'II'][position] ?? '' }),
  tile({ code: 'FD1', name: 'Dish fader', size: 'wide', make: () => createFader({ variant: 'dish', label: 'Dish fader', value: 40 }), read: percent }),
  tile({ code: 'FD2', name: 'Grip fader', size: 'wide', make: () => createFader({ variant: 'grip', label: 'Grip fader', value: 55 }), read: percent }),
  tile({ code: 'FD3', name: 'Level fader', size: 'wide', make: () => createFader({ variant: 'level', label: 'Level fader', value: 70 }), read: percent }),
  tile({ code: 'CB1', name: 'Checkbox', size: 'wide', make: () => createCheckbox({ text: 'Remember me', value: true }), read: (checked: boolean) => (checked ? 'Checked' : 'Unchecked') }),
  tile({ code: 'RD1', name: 'Radio group', size: 'wide', make: () => createRadioGroup({ label: 'Plan', items: [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }], value: 'week' }), read: titleCase }),
  tile({ code: 'PG1', name: 'Progress bar', size: 'wide', make: cyclingProgress, read: percent }),
  tile({ code: 'IN1', name: 'Input field', size: 'half', make: () => createInput({ label: 'Name', placeholder: 'Your name' }), read: (text: string) => (text ? `${text.length} chars` : 'Empty') }),
  tile({ code: 'TA1', name: 'Text area', size: 'half', make: () => createTextarea({ label: 'Notes', placeholder: 'Notes for the cut list' }), read: (text: string) => (text ? `${text.length} chars` : 'Empty') }),
  tile({ code: 'TB1', name: 'Tabs', size: 'half', make: () => createTabs({ label: 'View', items: [{ value: 'parts', label: 'Parts' }, { value: 'cuts', label: 'Cuts' }, { value: 'notes', label: 'Notes' }], value: 'parts' }), read: titleCase }),
  tile({ code: 'DD1', name: 'Dropdown', size: 'half', make: () => createDropdown({ label: 'Range', items: [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }, { value: 'year', label: 'Year' }], value: 'week' }), read: titleCase }),
  tile({ code: 'BN1', name: 'Button', size: 'half', make: () => createButton({ text: 'Add part' }), read: (down: boolean) => (down ? 'Down' : 'Up') }),
  tile({ code: 'BN2', name: 'Solid button', size: 'half', make: () => createButton({ text: 'Save project', variant: 'solid' }), read: (down: boolean) => (down ? 'Down' : 'Up') }),
  tile({ code: 'RK1', name: 'Rocker', make: () => createRocker({ label: 'Rocker' }), read: onOff }),
  tile({ code: 'RK2', name: 'Square rocker', make: () => createRocker({ variant: 'square', label: 'Square rocker' }), read: onOff }),
  tile({ code: 'ST1', name: 'Rocker stepper', make: () => createRockerStepper({ label: 'Rocker stepper', value: 4 }), read: String }),
  tile({ code: 'ST2', name: 'Key stepper', make: () => createKeyStepper({ label: 'Key stepper', value: 5 }), read: String }),
  tile({ code: 'KN1', name: 'Volume knob', make: () => createVolumeKnob({ label: 'Volume', value: 35 }), read: percent }),
  tile({ code: 'KN2', name: 'Endless encoder', make: () => createEncoder({ label: 'Endless encoder', value: 40 }), read: String }),
  tile({ code: 'KN3', name: 'Gauge dial', make: () => createDial({ label: 'Gauge dial', value: 0 }), read: formatDegrees }),
  tile({ code: 'KN4', name: 'Synth knob', make: () => createSynthKnob({ label: 'Synth knob', value: 6 }), read: (value: number) => value.toFixed(1) }),
  tile({ code: 'MS1', name: 'Mode switch', size: 'strip', make: () => createModeSwitch({ label: 'Mode', items: MODE_ITEMS, value: 'saw' }), read: titleCase }),
  tile({ code: 'BT1', name: 'Play button', size: 'half', make: () => createPlayButton({ label: 'Play' }), read: (playing: boolean) => (playing ? 'Playing' : 'Stopped') }),
  tile({ code: 'TW1', name: 'Thumbwheel', size: 'half', make: () => createThumbwheel({ label: 'Thumbwheel', value: 50 }), read: (value: number) => String(Math.round(value)) }),
  tile({ code: 'KY1', name: 'Raised key', make: () => createKey({ variant: 'raised', mode: 'latching', label: 'Raised key' }), read: (down: boolean) => (down ? 'Latched' : 'Up') }),
  tile({ code: 'KY2', name: 'Dished key', make: () => createKey({ variant: 'dished', label: 'Dished key', icon: KEY_ICONS.speaker }), read: (down: boolean) => (down ? 'Down' : 'Up') }),
  tile({ code: 'KY3', name: 'Pill key', make: () => createKey({ variant: 'pill', label: 'Pill key' }), read: (down: boolean) => (down ? 'Down' : 'Up') }),
  tile({ code: 'KY4', name: 'Round key', make: () => createKey({ variant: 'round', label: 'Round key', icon: KEY_ICONS.repeat }), read: (down: boolean) => (down ? 'Down' : 'Up') }),
  tile({ code: 'KY5', name: 'Lamp key', make: () => createKey({ variant: 'round', mode: 'latching', label: 'Lamp key', text: '1', lamp: true, value: true }), read: (down: boolean) => (down ? 'Latched' : 'Up') }),
  tile({ code: 'JS1', name: 'Joystick', make: () => createJoystick({ label: 'Joystick' }), read: stickText }),
  tile({ code: 'SC1', name: 'Screen', size: 'half', make: demoScreen, read: (text: string) => text }),
  tile({ code: 'RL1', name: 'Ruler', size: 'strip', fill: true, make: () => createRuler({ label: 'Ruler', value: 100, unit: 'mm' }), read: (value: number) => `${Math.round(value)} mm` }),
];

function renderTile(spec: TileSpec<unknown>): HTMLElement {
  const article = document.createElement('article');
  article.className = `tile${spec.size && spec.size !== 'tile' ? ` ${spec.size}` : ''}`;
  const stage = document.createElement('div');
  stage.className = 'stage';
  const holder = document.createElement('span');
  holder.className = spec.fill ? 'fill' : 'tacto-scale';
  const control = spec.make();
  holder.append(control.el);
  stage.append(holder);
  const footer = document.createElement('footer');
  const name = document.createElement('span');
  name.className = 'name';
  const code = document.createElement('em');
  code.textContent = spec.code;
  name.append(code, spec.name);
  const output = document.createElement('output');
  output.textContent = spec.read(control.value);
  control.onChange((value) => { output.textContent = spec.read(value); });
  footer.append(name, output);
  article.append(stage, footer);
  return article;
}

const BANK_TONES: ReadonlyArray<PanelTone> = [1, 2, 3, 4];

function mountHero(): void {
  const mount = document.getElementById('heroDevice');
  if (!mount) return;
  const device = createDevice({ columns: 5, cell: 92, fit: true, theme: 'dark', label: 'Tacto T-1, a demo device built from the library' });
  const screen = createScreen({ label: 'Readout', caption: 'Tacto T-1', value: 'Ready', note: 'Touch any control' });
  const report = <V>(control: TactoControl<V>, name: string, read: (value: V) => string): TactoControl<V> => {
    control.onChange((value) => screen.show(name, read(value), ''));
    return control;
  };

  const encoder = report(createEncoder({ label: 'Jog', value: 40 }), 'Jog', String);
  const wheel = report(createThumbwheel({ label: 'Pitch', value: 50 }), 'Pitch', (value: number) => String(Math.round(value)));
  const volume = report(createVolumeKnob({ label: 'Volume', value: 35 }), 'Volume', percent);
  const stick = report(createJoystick({ label: 'Aim' }), 'Aim', stickText);
  const rocker = report(createRocker({ label: 'Drive', value: true }), 'Drive', onOff);
  const level = report(createFader({ variant: 'level', label: 'Level', value: 64 }), 'Level', percent);
  const auto = report(createSwitch({ variant: 'lamp', label: 'Auto', value: true }), 'Auto', onOff);
  const play = report(createPlayButton({ label: 'Play' }), 'Transport', (playing: boolean) => (playing ? 'Playing' : 'Stopped'));
  const bolt = report(createKey({ variant: 'round', label: 'Boost', icon: FACE_ICONS.bolt, lamp: true }), 'Boost', onOff);
  const wave = report(createKey({ variant: 'round', label: 'Wave', icon: FACE_ICONS.wave, lamp: true, mode: 'latching', tone: 4 }), 'Wave', onOff);

  const bank: KeyControl[] = [];
  const chooseBank = (chosen: number): void => {
    bank.forEach((key, index) => key.set(index === chosen, { silent: true }));
    screen.show('Bank', String(chosen + 1), '');
  };
  BANK_TONES.forEach((_, index) => {
    const key = createKey({ variant: 'round', label: `Bank ${index + 1}`, text: String(index + 1), lamp: true, mode: 'latching', tone: BANK_TONES[index], value: index === 0 });
    key.onChange((_on, detail) => { if (detail.committed && detail.source !== 'api') chooseBank(index); });
    bank.push(key);
  });

  device.add(createPanel({ content: encoder, tone: 2, inset: 7 }));
  device.add(createPanel({ text: 'Tacto T-1', textStyle: 'title', tone: 2 }), { span: [3, 1] });
  device.add(createPanel({ content: createGrille(), tone: 2 }));
  device.add(screen, { span: [4, 2] });
  device.add(createPanel({ content: wheel, text: 'Pitch', inset: 12 }), { span: [1, 2] });
  bank.forEach((key) => device.add(key));
  device.add(bolt);
  device.add(createPanel({ content: volume, inset: 12 }), { span: [2, 2] });
  device.add(createPanel({ content: stick, inset: 12 }), { span: [2, 2] });
  device.add(createPanel({ content: rocker, text: 'Drive', inset: 12 }), { span: [1, 2] });
  device.add(createPanel({ content: level, text: 'Level', textPlace: 'left', textTurned: true, tone: 4, inset: 16 }), { span: [4, 1] });
  device.add(wave);
  device.add(createPanel({ content: auto, text: 'Auto', textPlace: 'right', tone: 5, inset: 14 }), { span: [2, 1] });
  device.add(createPanel({ content: play, text: 'Transport', textPlace: 'right', tone: 5, inset: 10 }), { span: [3, 1] });
  mount.append(device.el);
}

interface VoiceCard {
  readonly name: SoundName;
  readonly title: string;
  readonly where: string;
}

const VOICE_CARDS: ReadonlyArray<VoiceCard> = [
  { name: 'key-down', title: 'Key press', where: 'Keys' },
  { name: 'key-up', title: 'Key release', where: 'Keys' },
  { name: 'latch-on', title: 'Latch', where: 'Latching keys' },
  { name: 'latch-off', title: 'Unlatch', where: 'Latching keys' },
  { name: 'button-down', title: 'Button press', where: 'Play, mode switch, rockers' },
  { name: 'button-up', title: 'Button release', where: 'Play, mode switch, rockers' },
  { name: 'tap-down', title: 'Tap', where: 'Steppers' },
  { name: 'tap-up', title: 'Tap release', where: 'Steppers' },
  { name: 'switch-leave', title: 'Switch leaves', where: 'Switches, at the flick' },
  { name: 'switch-on', title: 'Switch lands on', where: 'Switches, as the knob arrives' },
  { name: 'switch-off', title: 'Switch lands off', where: 'Switches, as the knob arrives' },
  { name: 'slide-detent', title: 'Slide stop', where: 'Slide switch' },
  { name: 'grain', title: 'Grain', where: 'Knobs, dials and faders' },
  { name: 'wheel', title: 'Rib', where: 'Thumbwheel' },
  { name: 'ruler-tick', title: 'Minor mark', where: 'Ruler' },
  { name: 'ruler-major', title: 'Major mark', where: 'Ruler' },
  { name: 'stop', title: 'End stop', where: 'End of travel, everywhere' },
];

const SVG_NS = 'http://www.w3.org/2000/svg';

function playGlyph(): HTMLElement {
  const holder = document.createElement('span');
  holder.className = 'play';
  const icon = document.createElementNS(SVG_NS, 'svg');
  icon.setAttribute('viewBox', '0 0 10 10');
  icon.setAttribute('aria-hidden', 'true');
  const shape = document.createElementNS(SVG_NS, 'path');
  shape.setAttribute('d', 'M1.5 1v8l7-4z');
  icon.append(shape);
  holder.append(icon);
  return holder;
}

function mountVoices(): void {
  const board = document.getElementById('voices');
  if (!board) return;
  for (const card of VOICE_CARDS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'voice';
    const what = document.createElement('span');
    what.className = 'what';
    const title = document.createElement('b');
    title.textContent = card.title;
    const where = document.createElement('span');
    where.className = 'where';
    where.textContent = card.where;
    what.append(title, where);
    const code = document.createElement('code');
    code.textContent = card.name;
    button.append(playGlyph(), what, code);
    button.addEventListener('pointerdown', (event) => {
      if (event.button > 0) return;
      button.setAttribute('data-pressed', '');
      playSound(card.name);
    });
    const lift = (): void => button.removeAttribute('data-pressed');
    button.addEventListener('pointerup', lift);
    button.addEventListener('pointerleave', lift);
    button.addEventListener('pointercancel', lift);
    button.addEventListener('keydown', (event) => { if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) { event.preventDefault(); playSound(card.name); } });
    board.append(button);
  }
}

const USAGE = `import { createFader, createSwitch, setSound } from 'tacto-ui';
import 'tacto-ui/tacto.css';
import 'tacto-ui/tacto-fonts.css';

const power = createSwitch({ variant: 'lamp', label: 'Power' });
const level = createFader({
  variant: 'level',
  label: 'Level',
  value: 40,
  onChange: (value, { committed }) => {
    if (committed) save(value);
  },
});

panel.append(power.el, level.el);
setSound({ volume: 0.7 });`;

mountChrome();
mountHero();
mountVoices();
const grid = document.getElementById('grid');
if (grid) grid.append(...TILES.map(renderTile));
const usage = document.getElementById('usageCode');
if (usage) usage.textContent = USAGE;
