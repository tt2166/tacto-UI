import {
  createArcRuler, createButton, createChannelFader, createCheckbox, createDial, createDpad, createDropdown, createEncoder, createFader, createFunctionKey, createInput, createJoystick, createKey, createKeyStepper, createModeSwitch, createPadKey, createPlayButton, createRadioGroup, createRocker,
  createRockerStepper, createRuler, createScreen, createSlideSwitch, createSlotFader, createSwitch, createSynthKnob, createTabs, createTextarea, createThumbwheel, createTrim, createVolumeKnob, createWellKnob,
  createAccordion, createAlert, createAvatar, createBadge, createDialog, createLcd, createOtpInput, createTooltip, notify,
  createAlertDialog, createBarGraph, createBreadcrumb, createCalendar, createCard, createCarousel, createCodeBlock, createCollapsible, createCombobox, createCommandPalette,
  createContextMenu, createDataTable, createDatePicker, createDrawer, createFeed, createFieldset, createHoverCard, createIcon, createMenu, createMenubar, createMeter, createNavbar,
  createPageWheel, createPagination, createPopover, createResizable, createScrollArea, createSeparator, createSideTabs, createSkeleton, createToggleGroup, createToolbar,
  formatDegrees, KEY_ICONS, MODE_ICONS, PAD_KEY_GLYPHS, playSound, type JoystickValue, type ModeSwitchItem, type SoundName, type TactoControl, type TactoPart,
} from '../src/index.js';
import { mountCutStation } from './cut-station.js';
import { mountCalculator } from './calculator.js';
import { mountHandheld } from './handheld.js';
import { mountMusicPlayer } from './music-player.js';
import { mountMixer } from './mixer.js';
import { mountPadMachine } from './pad-machine.js';
import { mountChrome } from './chrome.js';
import { mountSkillDemos } from './skill-demos.js';
import { mountTokens } from './tokens.js';
import { mountSkillsKey } from './hero.js';
import { mountInstallBoxes } from './install-box.js';

type TileSize = 'tile' | 'wide';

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
];

const titleCase = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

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

function stillPart(part: TactoPart): TactoControl<string> {
  return { el: part.el, value: '', set: () => undefined, setDisabled: () => undefined, onChange: () => () => undefined, destroy: () => part.destroy() };
}

function demoAlert(): TactoControl<string> {
  const alert = createAlert({ title: 'Firmware 2.1 is ready', text: 'Restart the device to finish.', tone: 'info' });
  alert.el.style.width = '300px';
  return stillPart(alert);
}

function demoBadges(): TactoControl<string> {
  const row = document.createElement('span');
  row.style.display = 'inline-flex';
  row.style.gap = '8px';
  row.append(createBadge({ text: 'Live', tone: 'success' }).el, createBadge({ text: 'Beta', tone: 'accent' }).el, createBadge({ text: 'Idle' }).el);
  return stillPart({ el: row, destroy: () => row.remove() });
}

function demoAvatars(): TactoControl<string> {
  const row = document.createElement('span');
  row.style.display = 'inline-flex';
  row.style.gap = '10px';
  row.append(createAvatar({ name: 'Low Tide', size: 48 }).el, createAvatar({ name: 'Moss', size: 48 }).el, createAvatar({ name: 'Studio North', size: 48 }).el);
  return stillPart({ el: row, destroy: () => row.remove() });
}

const LCD_STEP_MS = 1000;

function demoLcd(): TactoControl<string> {
  const lcd = createLcd({ tag: 'Timer', value: '12:34', digits: 4, size: 'lg', label: 'Timer' });
  let seconds = 12 * 60 + 34;
  window.setInterval(() => {
    seconds = seconds > 0 ? seconds - 1 : 15 * 60;
    lcd.set(`${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`);
  }, LCD_STEP_MS);
  return lcd;
}

function demoToastKey(): TactoControl<boolean> {
  return createButton({ text: 'Save', variant: 'solid', onPress: (presses) => { notify(`Saved take ${presses}`, { tone: 'success' }); } });
}

function demoDialogKey(): TactoControl<boolean> {
  const dialog = createDialog({ title: 'Erase this pattern?', text: 'All 16 steps will be cleared.', confirm: 'Erase', onConfirm: () => { notify('Pattern erased', { tone: 'accent' }); } });
  return createButton({ text: 'Erase', onPress: () => dialog.open() });
}

function demoTooltipKey(): TactoControl<boolean> {
  const key = createKey({ variant: 'round', label: 'Repeat', icon: KEY_ICONS.repeat });
  createTooltip(key.el, { text: 'Repeat the loop' });
  return key;
}

function rowOf(gap: number, ...parts: ReadonlyArray<HTMLElement>): HTMLElement {
  const row = document.createElement('span');
  row.style.display = 'inline-flex';
  row.style.alignItems = 'center';
  row.style.gap = `${gap}px`;
  row.append(...parts);
  return row;
}

function stackOf(width: number, ...parts: ReadonlyArray<HTMLElement>): HTMLElement {
  const stack = document.createElement('div');
  stack.style.display = 'grid';
  stack.style.gap = '14px';
  stack.style.width = `${width}px`;
  stack.append(...parts);
  return stack;
}

function words(text: string): HTMLElement {
  const block = document.createElement('div');
  block.textContent = text;
  block.style.whiteSpace = 'pre-line';
  return block;
}

const stillEl = (el: HTMLElement): TactoControl<string> => stillPart({ el, destroy: () => el.remove() });

const METER_STEP_MS = 900;

function demoMeter(): TactoControl<number> {
  const meter = createMeter({ label: 'Input', value: 62, unit: 'dB', warnAt: 85 });
  window.setInterval(() => meter.set(40 + Math.round(Math.random() * 58), { silent: true }), METER_STEP_MS);
  return meter;
}

function demoBarGraph(): TactoControl<ReadonlyArray<number>> {
  const graph = createBarGraph({ label: 'Mix', channels: ['Kick', 'Snr', 'Hat', 'Bass', 'Pad'], value: [70, 52, 38, 81, 44] });
  window.setInterval(() => graph.set(graph.value.map((level) => Math.max(8, Math.min(100, level + Math.round((Math.random() - 0.5) * 36)))), { silent: true }), METER_STEP_MS / 3);
  return graph;
}

function demoMenu(): TactoControl<string> {
  return stillPart(createMenu({ label: 'Track menu', items: [
    { label: 'Rename', hint: 'R', onPick: () => notify('Rename') },
    { label: 'Duplicate', hint: 'D', onPick: () => notify('Duplicated', { tone: 'success' }) },
    { label: 'Loop', checked: true, onPick: (on) => notify(on ? 'Loop on' : 'Loop off') },
    { label: 'Delete', danger: true, rule: true, onPick: () => notify('Deleted', { tone: 'accent' }) },
  ] }));
}

function demoMenubar(): TactoControl<string> {
  return stillPart(createMenubar({ menus: [
    { label: 'File', items: [{ label: 'New', hint: 'N', onPick: () => notify('New file') }, { label: 'Open', hint: 'O', onPick: () => notify('Open') }, { label: 'Export', rule: true, onPick: () => notify('Exported', { tone: 'success' }) }] },
    { label: 'Edit', items: [{ label: 'Undo', hint: 'Z', onPick: () => notify('Undone') }, { label: 'Redo', onPick: () => notify('Redone') }] },
    { label: 'View', items: [{ label: 'Grid', checked: true, onPick: (on) => notify(on ? 'Grid on' : 'Grid off') }, { label: 'Rulers', checked: false, onPick: (on) => notify(on ? 'Rulers on' : 'Rulers off') }] },
  ] }));
}

function demoContextMenu(): TactoControl<string> {
  const pad = createCard({ title: 'Take 4', caption: 'Right-click', text: 'Right-click, or press and hold on touch.' });
  pad.el.style.width = '250px';
  createContextMenu(pad.el, { items: [{ label: 'Play', onPick: () => notify('Playing') }, { label: 'Keep', checked: false, onPick: (on) => notify(on ? 'Kept' : 'Not kept') }, { label: 'Discard', danger: true, rule: true, onPick: () => notify('Discarded', { tone: 'accent' }) }] });
  return stillPart(pad);
}

function demoPopover(): TactoControl<boolean> {
  const key = createButton({ text: 'Details' });
  createPopover(key.el, { title: 'Sample rate', text: '48 kHz, 24 bit. Change it in Settings.' });
  return key;
}

function demoHoverCard(): TactoControl<string> {
  const who = createAvatar({ name: 'Low Tide', size: 48 });
  who.el.tabIndex = 0;
  createHoverCard(who.el, { title: 'Low Tide', text: 'Field recordings and slow loops. 1,204 followers.' });
  return stillPart(who);
}

function demoDrawerKey(): TactoControl<boolean> {
  const drawer = createDrawer({ title: 'Settings', text: 'These apply to this device only.', content: stackOf(280, createFieldset({ legend: 'Output', content: [createToggleGroup({ label: 'Output', items: [{ value: 'l', label: 'L' }, { value: 'r', label: 'R' }], multiple: true, value: ['l', 'r'] }).el] }).el) });
  return createButton({ text: 'Settings', onPress: () => drawer.open() });
}

function demoCommandKey(): TactoControl<boolean> {
  const palette = createCommandPalette({ hotkey: true, commands: [
    { group: 'Transport', label: 'Play', hint: 'Space', onRun: () => notify('Playing', { tone: 'success' }) },
    { group: 'Transport', label: 'Record', hint: 'R', onRun: () => notify('Recording', { tone: 'accent' }) },
    { group: 'Pattern', label: 'Clear pattern', onRun: () => notify('Pattern cleared') },
    { group: 'Pattern', label: 'Copy pattern', onRun: () => notify('Pattern copied') },
    { group: 'View', label: 'Toggle theme', onRun: () => notify('Use the switch at the top right') },
  ] });
  return createButton({ text: 'Commands', onPress: () => palette.open() });
}

function demoAlertDialogKey(): TactoControl<boolean> {
  const dialog = createAlertDialog({ title: 'Factory reset?', text: 'Every pattern and setting will be erased. This cannot be undone.', confirm: 'Reset', onConfirm: () => notify('Reset', { tone: 'accent' }) });
  return createButton({ text: 'Reset', onPress: () => dialog.open() });
}

function demoToolbar(): TactoControl<string> {
  const bar = createToolbar({ label: 'Editing', groups: [
    [createKey({ variant: 'round', plate: false, size: 36, label: 'Undo', icon: KEY_ICONS.back }).el, createKey({ variant: 'round', plate: false, size: 36, label: 'Repeat', icon: KEY_ICONS.repeat }).el],
    [createToggleGroup({ label: 'Style', multiple: true, items: [{ value: 'b', label: 'B' }, { value: 'i', label: 'I' }, { value: 'u', label: 'U' }], value: ['b'] }).el],
    [createKey({ variant: 'round', plate: false, size: 36, label: 'Share', icon: KEY_ICONS.share }).el],
  ] });
  bar.el.style.scale = '0.92';
  return stillPart(bar);
}

const TABLE_ROWS = [
  { name: 'Kick 808', length: 0.42, state: { status: 'Ready', tone: 'success' as const } },
  { name: 'Snare tight', length: 0.18, state: { status: 'Ready', tone: 'success' as const } },
  { name: 'Field rain', length: 12.6, state: { status: 'Loading', tone: 'warning' as const } },
  { name: 'Pad glass', length: 4.05, state: { status: 'Idle' } },
];

function demoTable(): TactoControl<number> {
  const table = createDataTable({
    label: 'Samples', value: 0, rows: TABLE_ROWS,
    columns: [{ key: 'name', label: 'Name', sortable: true }, { key: 'length', label: 'Sec', align: 'end', sortable: true }, { key: 'state', label: 'State' }],
    rowMenu: (row) => [{ label: 'Audition', onPick: () => notify(`Playing ${String(row.name)}`) }, { label: 'Remove', danger: true, rule: true, onPick: () => notify(`Removed ${String(row.name)}`, { tone: 'accent' }) }],
  });
  table.el.style.width = '344px';
  return table;
}

const CODE_SAMPLE = `import { createKey } from 'tacto-ui';

const rec = createKey({ label: 'Record', lamp: true });
rec.onChange((on) => console.log(on)); // true while held`;

function tile<V>(spec: TileSpec<V>): TileSpec<unknown> {
  return spec as unknown as TileSpec<unknown>;
}

interface TileGroup {
  readonly title: string;
  readonly tiles: ReadonlyArray<TileSpec<unknown>>;
}

const GROUPS: ReadonlyArray<TileGroup> = [
  {
    title: 'Keys',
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
    tiles: [
    tile({ code: 'ST1', name: 'Rocker stepper', size: 'wide', make: () => createRockerStepper({ label: 'Rocker stepper', value: 4 }), read: String }),
    tile({ code: 'ST2', name: 'Key stepper', size: 'wide', make: () => createKeyStepper({ label: 'Key stepper', value: 5 }), read: String }),
    tile({ code: 'ST3', name: 'Flat key stepper', size: 'wide', make: () => createKeyStepper({ label: 'Flat key stepper', orientation: 'horizontal', showValue: true, value: 2 }), read: String }),
    ],
  },
  {
    title: 'Knobs and wheels',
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
    tiles: [
    tile({ code: 'BN1', name: 'Button', size: 'wide', make: () => createButton({ text: 'Add part' }), read: (down: boolean) => (down ? 'Down' : 'Up') }),
    tile({ code: 'BN2', name: 'Solid button', size: 'wide', make: () => createButton({ text: 'Save project', variant: 'solid' }), read: (down: boolean) => (down ? 'Down' : 'Up') }),
    tile({ code: 'CB1', name: 'Checkbox', size: 'wide', make: () => createCheckbox({ text: 'Remember me', value: true }), read: (checked: boolean) => (checked ? 'Checked' : 'Unchecked') }),
    tile({ code: 'RD1', name: 'Radio group', size: 'wide', make: () => createRadioGroup({ label: 'Plan', items: [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }], value: 'week' }), read: titleCase }),
    tile({ code: 'TB1', name: 'Tabs', size: 'wide', make: () => createTabs({ label: 'View', items: [{ value: 'parts', label: 'Parts' }, { value: 'cuts', label: 'Cuts' }, { value: 'notes', label: 'Notes' }], value: 'parts' }), read: titleCase }),
    tile({ code: 'TB2', name: 'Pill tabs', size: 'wide', make: () => createTabs({ label: 'Size', variant: 'pill', items: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }], value: 'large' }), read: titleCase }),
    tile({ code: 'DD1', name: 'Dropdown', size: 'wide', make: () => createDropdown({ label: 'Range', items: [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }, { value: 'year', label: 'Year' }], value: 'week' }), read: titleCase }),
    tile({ code: 'IN1', name: 'Input field', size: 'wide', make: () => createInput({ label: 'Name', placeholder: 'Your name' }), read: (text: string) => (text ? `${text.length} chars` : 'Empty') }),
    tile({ code: 'TA1', name: 'Text area', size: 'wide', make: () => createTextarea({ label: 'Notes', placeholder: 'Notes for the cut list' }), read: (text: string) => (text ? `${text.length} chars` : 'Empty') }),
    tile({ code: 'OT1', name: 'Code input', size: 'wide', make: () => createOtpInput({ label: 'Code', value: '204' }), read: (code: string) => code || 'Empty' }),
    tile({ code: 'AC1', name: 'Accordion', size: 'wide', make: () => createAccordion({ label: 'Settings', value: 0, items: [{ title: 'Sound', text: 'Every control has a voice made in code.' }, { title: 'Haptics', text: 'A tap for keys, a tick for detents.' }, { title: 'Light', text: 'One light, from the top left.' }] }), read: (open: number) => (open < 0 ? 'Closed' : `Section ${open + 1}`) }),
    tile({ code: 'TS1', name: 'Toast', make: demoToastKey, read: () => 'Press' }),
    tile({ code: 'DG1', name: 'Dialog', make: demoDialogKey, read: () => 'Press' }),
    tile({ code: 'TT1', name: 'Tooltip', make: demoTooltipKey, read: () => 'Hover' }),
    ],
  },
  {
    title: 'Readouts',
    tiles: [
    tile({ code: 'LC1', name: 'LCD', size: 'wide', make: demoLcd, read: (text: string) => text }),
    tile({ code: 'SC1', name: 'Screen', size: 'wide', make: demoScreen, read: (text: string) => text }),
    tile({ code: 'RL1', name: 'Ruler', size: 'wide', fill: true, make: () => createRuler({ label: 'Ruler', value: 100, unit: 'mm' }), read: (value: number) => `${Math.round(value)} mm` }),
    tile({ code: 'RL2', name: 'Arc ruler', size: 'wide', fill: true, make: () => createArcRuler({ label: 'Arc ruler', value: 100, unit: 'mm' }), read: (value: number) => `${Math.round(value)} mm` }),
    tile({ code: 'AL1', name: 'Alert', size: 'wide', make: demoAlert, read: () => 'Info' }),
    tile({ code: 'BD1', name: 'Badge', size: 'wide', make: demoBadges, read: () => 'Status' }),
    tile({ code: 'AV1', name: 'Avatar', make: demoAvatars, read: () => 'Dot matrix' }),
    tile({ code: 'MT1', name: 'Meter', make: demoMeter, read: (value: number) => `${Math.round(value)} dB` }),
    tile({ code: 'BG1', name: 'Bar graph', make: demoBarGraph, read: (levels: ReadonlyArray<number>) => `${levels.length} channels` }),
    tile({ code: 'SK1', name: 'Skeleton', make: () => stillPart(createSkeleton({ lines: 3, avatar: true })), read: () => 'Loading' }),
    tile({ code: 'IC1', name: 'Icon', make: () => stillEl(rowOf(14, ...(['home', 'search', 'bell', 'heart', 'settings'] as const).map((name) => createIcon({ name, size: 24, label: name }).el))), read: () => '36 symbols' }),
    tile({ code: 'CD1', name: 'Card', make: () => { const card = createCard({ title: 'Take 4', caption: '0:42', text: 'Recorded at the workbench, 48 kHz.' }); card.el.style.width = '230px'; return stillPart(card); }, read: () => 'Panel' }),
    tile({ code: 'FD1', name: 'Feed', size: 'wide', make: () => stillPart(createFeed({ items: [{ who: 'Moss', did: 'saved a new take', when: '2m' }, { who: 'Low Tide', did: 'shared Field rain', when: '1h' }, { who: 'Studio North', did: 'joined the session', when: '3h' }] })), read: () => 'Activity' }),
    tile({ code: 'CB1', name: 'Code block', size: 'wide', make: () => { const block = createCodeBlock({ caption: 'TypeScript', code: CODE_SAMPLE }); block.el.style.width = '340px'; return stillPart(block); }, read: () => 'Copy' }),
    tile({ code: 'DT1', name: 'Data table', size: 'wide', make: demoTable, read: (row: number) => (row < 0 ? 'None' : `Row ${row + 1}`) }),
  ],
  },
  {
    title: 'App parts',
    tiles: [
    tile({ code: 'NV1', name: 'Navbar', size: 'wide', fill: true, make: () => createNavbar({ brand: 'T-1', value: 'mix', items: [{ value: 'mix', label: 'Mix' }, { value: 'edit', label: 'Edit' }, { value: 'files', label: 'Files' }] }), read: (page: string) => titleCase(page) }),
    tile({ code: 'BC1', name: 'Breadcrumb', size: 'wide', make: () => stillPart(createBreadcrumb({ items: [{ label: 'Projects' }, { label: 'Offcut' }, { label: 'Takes' }], onPick: (item) => notify(`Go to ${item.label}`) })), read: () => 'Takes' }),
    tile({ code: 'MB1', name: 'Menubar', size: 'wide', make: demoMenubar, read: () => 'Menus' }),
    tile({ code: 'TB1', name: 'Toolbar', size: 'wide', make: demoToolbar, read: () => 'Arrow keys' }),
    tile({ code: 'TG1', name: 'Toggle group', make: () => createToggleGroup({ label: 'Align', value: ['left'], items: [{ value: 'left', label: 'L' }, { value: 'centre', label: 'C' }, { value: 'right', label: 'R' }] }), read: (held: ReadonlyArray<string>) => (held.length ? held.map(titleCase).join(', ') : 'None') }),
    tile({ code: 'PG1', name: 'Pagination', size: 'wide', make: () => createPagination({ pages: 12, value: 4 }), read: (page: number) => `Page ${page}` }),
    tile({ code: 'PW1', name: 'Page wheel', make: () => createPageWheel({ pages: 24, value: 3 }), read: (page: number) => `Page ${page}` }),
    tile({ code: 'ST1', name: 'Side tabs', size: 'wide', make: () => createSideTabs({ label: 'Settings', items: [{ value: 'sound', label: 'Sound', text: 'Every control has a voice made in code.' }, { value: 'light', label: 'Light', text: 'One light, from the top left.' }, { value: 'type', label: 'Type', text: 'One typeface, with tabular figures.' }] }), read: (tab: string) => titleCase(tab) }),
    tile({ code: 'CL1', name: 'Collapsible', size: 'wide', make: () => createCollapsible({ title: 'Advanced', text: 'Buffer size, clock source and latency offset.' }), read: onOff }),
    tile({ code: 'CR1', name: 'Carousel', size: 'wide', make: () => createCarousel({ slides: ['Kick 808', 'Snare tight', 'Field rain', 'Pad glass'] }), read: (slide: number) => `Slide ${slide + 1}` }),
    tile({ code: 'RS1', name: 'Resizable', size: 'wide', make: () => createResizable({ start: words('Tracks'), end: words('Inspector'), value: 60 }), read: percent }),
    tile({ code: 'SA1', name: 'Scroll area', make: () => stillPart(createScrollArea({ height: 130, content: words(Array.from({ length: 14 }, (_, line) => `Take ${String(line + 1).padStart(2, '0')}`).join('\n')) })), read: () => 'Scroll' }),
    tile({ code: 'FS1', name: 'Fieldset', size: 'wide', make: () => stillPart(createFieldset({ legend: 'Output', hint: 'Applies to this device.', content: [createSwitch({ label: 'Limiter', value: true }).el, createSeparator({ vertical: true }).el, createCheckbox({ label: 'Mono', value: false }).el] })), read: () => 'Group' }),
    tile({ code: 'SP1', name: 'Separator', make: () => stillEl(stackOf(200, createSeparator().el, createSeparator({ label: 'Or' }).el)), read: () => 'Rule' }),
    tile({ code: 'CM1', name: 'Combobox', make: () => createCombobox({ label: 'Scale', placeholder: 'Scale', items: ['Major', 'Minor', 'Dorian', 'Phrygian', 'Lydian', 'Mixolydian'].map((label) => ({ value: label.toLowerCase(), label })) }), read: (value: string) => (value ? titleCase(value) : 'None') }),
    tile({ code: 'DP1', name: 'Date picker', make: () => createDatePicker({ label: 'Session date' }), read: (day: string) => day }),
    tile({ code: 'CA1', name: 'Calendar', size: 'wide', make: () => { const calendar = createCalendar({ label: 'Session date' }); calendar.el.style.scale = '0.7'; calendar.el.style.margin = '-52px 0'; return calendar; }, read: (day: string) => day }),
    tile({ code: 'MN1', name: 'Menu', make: demoMenu, read: () => 'Press' }),
    tile({ code: 'CX1', name: 'Context menu', size: 'wide', make: demoContextMenu, read: () => 'Right-click' }),
    tile({ code: 'PO1', name: 'Popover', make: demoPopover, read: () => 'Press' }),
    tile({ code: 'HC1', name: 'Hover card', make: demoHoverCard, read: () => 'Hover' }),
    tile({ code: 'DR1', name: 'Drawer', make: demoDrawerKey, read: () => 'Press' }),
    tile({ code: 'CP1', name: 'Command palette', make: demoCommandKey, read: () => 'Ctrl K' }),
    tile({ code: 'AD1', name: 'Alert dialog', make: demoAlertDialogKey, read: () => 'Press' }),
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
  section.className = 'tile-group grid';
  section.setAttribute('aria-label', group.title);
  section.append(...group.tiles.map(renderTile));
  return section;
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

mountChrome();
mountInstallBoxes();
mountSkillsKey();
mountSkillDemos();
mountTokens();
mountExamples();
mountVoices();
const grid = document.getElementById('grid');
if (grid) grid.append(...GROUPS.map(renderGroup));
