import {
  createButton, createChannelFader, createCheckbox, createDial, createDpad, createDropdown, createEncoder, createFader, createFunctionKey, createInput, createJoystick, createKey, createKeyStepper, createModeSwitch, createPadKey, createPlayButton, createProgress, createRadioGroup, createRocker,
  createRockerStepper, createRuler, createScreen, createSlideSwitch, createSlotFader, createSwitch, createSynthKnob, createTabs, createTextarea, createThumbwheel, createTrim, createVolumeKnob, createWellKnob,
  formatDegrees, KEY_ICONS, MODE_ICONS, PAD_KEY_GLYPHS, playSound, type JoystickValue, type ModeSwitchItem, type SoundName, type TactoControl,
} from '../src/index.js';
import { mountCutStation } from './cut-station.js';
import { mountCalculator } from './calculator.js';
import { mountHandheld } from './handheld.js';
import { mountMusicPlayer } from './music-player.js';
import { mountMixer } from './mixer.js';
import { mountPadMachine } from './pad-machine.js';
import { mountGroovebox } from './groovebox.js';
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

interface TileGroup {
  readonly title: string;
  readonly note: string;
  readonly tiles: ReadonlyArray<TileSpec<unknown>>;
}

const GROUPS: ReadonlyArray<TileGroup> = [
  {
    title: 'Keys',
    note: 'Pressed and let go, or latched.',
    tiles: [
    tile({ code: 'KY1', name: 'Raised key', make: () => createKey({ variant: 'raised', mode: 'latching', label: 'Raised key' }), read: (down: boolean) => (down ? 'Latched' : 'Up') }),
    tile({ code: 'KY2', name: 'Dished key', make: () => createKey({ variant: 'dished', label: 'Dished key', icon: KEY_ICONS.speaker }), read: (down: boolean) => (down ? 'Down' : 'Up') }),
    tile({ code: 'KY3', name: 'Pill key', make: () => createKey({ variant: 'pill', label: 'Pill key' }), read: (down: boolean) => (down ? 'Down' : 'Up') }),
    tile({ code: 'KY4', name: 'Round key', make: () => createKey({ variant: 'round', label: 'Round key', icon: KEY_ICONS.repeat }), read: (down: boolean) => (down ? 'Down' : 'Up') }),
    tile({ code: 'KY5', name: 'Lamp key', make: () => createKey({ variant: 'raised', mode: 'latching', label: 'Lamp key', text: '1', lamp: true, value: true }), read: (down: boolean) => (down ? 'Latched' : 'Up') }),
    tile({ code: 'KY6', name: 'Pad key', make: () => createPadKey({ label: 'Pad key', text: '7', caption: 'Level', lamp: true, size: 64 }), read: (down: boolean) => (down ? 'Down' : 'Up') }),
    tile({ code: 'KY7', name: 'Grey pad key', make: () => createPadKey({ label: 'Grey pad key', text: 'B', glyph: PAD_KEY_GLYPHS.undo, finish: 'grey', mode: 'latching', size: 64 }), read: (down: boolean) => (down ? 'Latched' : 'Up') }),
    tile({ code: 'KY8', name: 'Function key', make: () => createFunctionKey({ text: 'Main', subText: 'Commit', strip: 'accent', size: 72 }), read: (down: boolean) => (down ? 'Down' : 'Up') }),
    ],
  },
  {
    title: 'Switches and toggles',
    note: 'Two positions, or a few, that stay where you leave them.',
    tiles: [
    tile({ code: 'SW1', name: 'Switch', make: () => createSwitch({ label: 'Switch' }), read: onOff }),
    tile({ code: 'SW2', name: 'Lamp switch', make: () => createSwitch({ variant: 'lamp', label: 'Lamp switch' }), read: onOff }),
    tile({ code: 'SW3', name: 'Ribbed switch', make: () => createSwitch({ variant: 'ribbed', label: 'Ribbed switch' }), read: onOff }),
    tile({ code: 'SW4', name: 'Slide switch', make: () => createSlideSwitch({ label: 'Slide switch' }), read: (position: number) => ['Off', 'I', 'II'][position] ?? '' }),
    tile({ code: 'RK1', name: 'Rocker', make: () => createRocker({ label: 'Rocker' }), read: onOff }),
    tile({ code: 'RK2', name: 'Square rocker', make: () => createRocker({ variant: 'square', label: 'Square rocker' }), read: onOff }),
    tile({ code: 'BT1', name: 'Play button', make: () => createPlayButton({ label: 'Play' }), read: (playing: boolean) => (playing ? 'Playing' : 'Stopped') }),
    tile({ code: 'MS1', name: 'Mode switch', make: () => createModeSwitch({ label: 'Mode', items: MODE_ITEMS, value: 'saw' }), read: titleCase }),
    ],
  },
  {
    title: 'Steppers',
    note: 'A step up or down with each press.',
    tiles: [
    tile({ code: 'ST1', name: 'Rocker stepper', size: 'wide', make: () => createRockerStepper({ label: 'Rocker stepper', value: 4 }), read: String }),
    tile({ code: 'ST2', name: 'Key stepper', size: 'wide', make: () => createKeyStepper({ label: 'Key stepper', value: 5 }), read: String }),
    tile({ code: 'ST3', name: 'Flat key stepper', size: 'wide', make: () => createKeyStepper({ label: 'Flat key stepper', orientation: 'horizontal', showValue: true, value: 2 }), read: String }),
    ],
  },
  {
    title: 'Knobs and wheels',
    note: 'Turned for a value.',
    tiles: [
    tile({ code: 'KN1', name: 'Volume knob', make: () => createVolumeKnob({ label: 'Volume', value: 35 }), read: percent }),
    tile({ code: 'KN2', name: 'Endless encoder', make: () => createEncoder({ label: 'Endless encoder', value: 40 }), read: String }),
    tile({ code: 'KN3', name: 'Synth knob', make: () => createSynthKnob({ label: 'Synth knob', value: 6 }), read: (value: number) => value.toFixed(1) }),
    tile({ code: 'KN4', name: 'Trim', make: () => createTrim({ label: 'Trim', finish: 'accent', value: 30, size: 56 }), read: (value: number) => String(Math.round(value)) }),
    tile({ code: 'KN5', name: 'Well knob', make: () => createWellKnob({ label: 'Well knob', value: 40 }), read: (value: number) => String(Math.round(value)) }),
    tile({ code: 'KN6', name: 'Gauge dial', make: () => createDial({ label: 'Gauge dial', value: 0 }), read: formatDegrees }),
    tile({ code: 'TW1', name: 'Thumbwheel', make: () => createThumbwheel({ label: 'Thumbwheel', value: 50 }), read: (value: number) => String(Math.round(value)) }),
    tile({ code: 'TW2', name: 'Horizontal thumbwheel', make: () => createThumbwheel({ label: 'Horizontal thumbwheel', orientation: 'horizontal', value: 50 }), read: (value: number) => String(Math.round(value)) }),
    ],
  },
  {
    title: 'Faders and sticks',
    note: 'Slid along a track, or pushed in any direction.',
    tiles: [
    tile({ code: 'FD1', name: 'Dish fader', size: 'wide', make: () => createFader({ variant: 'dish', label: 'Dish fader', value: 40 }), read: percent }),
    tile({ code: 'FD2', name: 'Grip fader', size: 'wide', make: () => createFader({ variant: 'grip', label: 'Grip fader', value: 55 }), read: percent }),
    tile({ code: 'FD3', name: 'Level fader', size: 'wide', make: () => createFader({ variant: 'level', label: 'Level fader', value: 70 }), read: percent }),
    tile({ code: 'FD4', name: 'Channel fader', make: () => createChannelFader({ label: 'Channel fader', value: 70, length: 130 }), read: (value: number) => String(Math.round(value)) }),
    tile({ code: 'FD5', name: 'Slot fader', make: () => createSlotFader({ label: 'Slot fader', value: 60, length: 130 }), read: (value: number) => String(Math.round(value)) }),
    tile({ code: 'JS1', name: 'Joystick', make: () => createJoystick({ label: 'Joystick' }), read: stickText }),
    tile({ code: 'DP1', name: 'Direction pad', make: () => createDpad({ label: 'Direction pad' }), read: (value: string | null) => value ?? 'rest' }),
    ],
  },
  {
    title: 'Form controls',
    note: 'The everyday inputs, in the same materials.',
    tiles: [
    tile({ code: 'BN1', name: 'Button', size: 'wide', make: () => createButton({ text: 'Add part' }), read: (down: boolean) => (down ? 'Down' : 'Up') }),
    tile({ code: 'BN2', name: 'Solid button', size: 'wide', make: () => createButton({ text: 'Save project', variant: 'solid' }), read: (down: boolean) => (down ? 'Down' : 'Up') }),
    tile({ code: 'CB1', name: 'Checkbox', size: 'wide', make: () => createCheckbox({ text: 'Remember me', value: true }), read: (checked: boolean) => (checked ? 'Checked' : 'Unchecked') }),
    tile({ code: 'RD1', name: 'Radio group', size: 'wide', make: () => createRadioGroup({ label: 'Plan', items: [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }], value: 'week' }), read: titleCase }),
    tile({ code: 'TB1', name: 'Tabs', size: 'wide', make: () => createTabs({ label: 'View', items: [{ value: 'parts', label: 'Parts' }, { value: 'cuts', label: 'Cuts' }, { value: 'notes', label: 'Notes' }], value: 'parts' }), read: titleCase }),
    tile({ code: 'DD1', name: 'Dropdown', size: 'wide', make: () => createDropdown({ label: 'Range', items: [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }, { value: 'year', label: 'Year' }], value: 'week' }), read: titleCase }),
    tile({ code: 'IN1', name: 'Input field', size: 'half', make: () => createInput({ label: 'Name', placeholder: 'Your name' }), read: (text: string) => (text ? `${text.length} chars` : 'Empty') }),
    tile({ code: 'TA1', name: 'Text area', size: 'half', make: () => createTextarea({ label: 'Notes', placeholder: 'Notes for the cut list' }), read: (text: string) => (text ? `${text.length} chars` : 'Empty') }),
    ],
  },
  {
    title: 'Readouts',
    note: 'Show a value back.',
    tiles: [
    tile({ code: 'SC1', name: 'Screen', size: 'half', make: demoScreen, read: (text: string) => text }),
    tile({ code: 'PG1', name: 'Progress bar', size: 'half', make: cyclingProgress, read: percent }),
    tile({ code: 'RL1', name: 'Ruler', size: 'strip', fill: true, make: () => createRuler({ label: 'Ruler', value: 100, unit: 'mm' }), read: (value: number) => `${Math.round(value)} mm` }),
    ],
  },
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

function renderGroup(group: TileGroup): HTMLElement {
  const section = document.createElement('section');
  section.className = 'tile-group';
  const head = document.createElement('header');
  head.className = 'tile-group__head';
  const title = document.createElement('h3');
  title.textContent = group.title;
  const note = document.createElement('p');
  note.textContent = group.note;
  const count = document.createElement('span');
  count.className = 'tile-group__count';
  count.textContent = String(group.tiles.length).padStart(2, '0');
  head.append(title, note, count);
  const tiles = document.createElement('div');
  tiles.className = 'grid';
  tiles.append(...group.tiles.map(renderTile));
  section.setAttribute('aria-label', group.title);
  section.append(head, tiles);
  return section;
}

function mountHero(): void {
  const mount = document.getElementById('heroDevice');
  if (mount) mountGroovebox(mount);
}

function mountExamples(): void {
  const mount = document.getElementById('cutStation');
  if (mount) mountCutStation(mount);
  const calculator = document.getElementById('calculator');
  if (calculator) mountCalculator(calculator);
  const handheld = document.getElementById('handheld');
  if (handheld) mountHandheld(handheld);
  const musicPlayer = document.getElementById('musicPlayer');
  if (musicPlayer) mountMusicPlayer(musicPlayer);
  const mixer = document.getElementById('mixer');
  if (mixer) mountMixer(mixer);
  const padMachine = document.getElementById('padMachine');
  if (padMachine) mountPadMachine(padMachine);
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
mountExamples();
mountVoices();
const grid = document.getElementById('grid');
if (grid) grid.append(...GROUPS.map(renderGroup));
const usage = document.getElementById('usageCode');
if (usage) usage.textContent = USAGE;
