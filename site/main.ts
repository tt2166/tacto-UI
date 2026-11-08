import {
  createDial, createEncoder, createFader, createKey, createKeyStepper, createModeSwitch, createPlayButton, createRocker,
  createRockerStepper, createRuler, createSlideSwitch, createSwitch, createSynthKnob, createThumbwheel, createVolumeKnob,
  formatDegrees, KEY_ICONS, MODE_ICONS, playSound, SOUND_NAMES, type ModeSwitchItem, type SoundName, type TactoControl,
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

function mountHero(): void {
  const place = (id: string, control: TactoControl<unknown>): void => {
    const slot = document.getElementById(id);
    if (!slot) return;
    const holder = document.createElement('span');
    holder.className = 'tacto-scale';
    holder.append(control.el);
    slot.append(holder);
  };
  place('heroSynth', createSynthKnob({ label: 'Tone', value: 7.2 }) as TactoControl<unknown>);
  place('heroDial', createDial({ label: 'Angle', value: 45 }) as TactoControl<unknown>);
  place('heroFader', createFader({ variant: 'level', label: 'Level', value: 64 }) as TactoControl<unknown>);
  place('heroSwitch', createSwitch({ variant: 'lamp', label: 'Power', value: true }) as TactoControl<unknown>);
  place('heroMode', createModeSwitch({ label: 'Mode', items: MODE_ITEMS.slice(0, 4), value: 'saw' }) as TactoControl<unknown>);
}

const VOICE_NOTES: Readonly<Record<SoundName, string>> = {
  'key-down': 'A key bottoming out.',
  'key-up': 'The key springing back.',
  'latch-on': 'A latching key catching down.',
  'latch-off': 'The latch letting go.',
  'tap-down': 'A tiny dry click, like an old iPod button.',
  'tap-up': 'Its lighter release.',
  'switch-leave': 'The light click of a switch leaving its notch.',
  'switch-on': 'The deeper landing as a switch arrives on.',
  'switch-off': 'The same landing, a touch lower, arriving off.',
  'rocker-on': 'A heavier paddle rocking on.',
  'rocker-off': 'The paddle rocking off.',
  'button-down': 'The transport, mode and rocker keys, lower and fuller.',
  'button-up': 'Its release.',
  'mode-down': 'A stepper key pressed.',
  'mode-latch': 'A small latch catching.',
  detent: 'One detent on a stepped knob.',
  ratchet: 'An encoder click.',
  grain: 'The faint feel of a smooth pot.',
  wheel: 'The knob tick, a touch lower, per thumbwheel rib.',
  'ruler-tick': 'A minor mark on the ruler.',
  'ruler-major': 'A major mark.',
  stop: 'The end of travel.',
  'slide-detent': 'The landing at the next stop.',
  'fader-touch': 'A finger landing on a fader cap.',
};

function mountVoices(): void {
  const board = document.getElementById('voices');
  if (!board) return;
  for (const name of SOUND_NAMES) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'voice';
    const title = document.createElement('b');
    title.textContent = name;
    const note = document.createElement('span');
    note.textContent = VOICE_NOTES[name];
    button.append(title, note);
    button.addEventListener('pointerdown', (event) => {
      if (event.button > 0) return;
      button.setAttribute('data-pressed', '');
      playSound(name);
    });
    const lift = (): void => button.removeAttribute('data-pressed');
    button.addEventListener('pointerup', lift);
    button.addEventListener('pointerleave', lift);
    button.addEventListener('keydown', (event) => { if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) { event.preventDefault(); playSound(name); } });
    board.append(button);
  }
}

const USAGE = `import { createFader, createSwitch, setSound, setTheme } from 'tacto-ui';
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
setTheme('auto');
setSound({ volume: 0.7 });`;

mountChrome();
mountHero();
mountVoices();
const grid = document.getElementById('grid');
if (grid) grid.append(...TILES.map(renderTile));
const usage = document.getElementById('usageCode');
if (usage) usage.textContent = USAGE;
