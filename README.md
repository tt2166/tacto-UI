# Tacto UI

Tactile hardware controls for the web: switches, rockers, faders, knobs, keys, a ruler, a mode switch, and the web's standard button, checkbox, radio group, tabs, dropdown, input field, text area, code input, accordion and progress bar, an LCD, badges, alerts, avatars, toasts, dialogs and tooltips, and the parts an app needs round them (menus, a menubar, a command palette, a drawer, popovers, a combobox, a calendar and date picker, a data table, pagination, a toolbar, a navbar and more), all lit by one light from the top-left. Shadows fall the right way, cuts read as cuts, pressed keys sink, and nothing's lighting turns when a knob does.

- **Framework-free TypeScript.** Every control is a typed `createX(options)` that returns its element and a small API. Use it from plain TypeScript, React, Svelte, or a single HTML file.
- **No dependencies, nothing fetched.** One typeface, Geist, bundled under the SIL Open Font Licence.
- **Only tokens.** Colour, depth and motion come from `--tacto-*` custom properties: light and graphite-dark materials, five accents, three sizes.
- **Two Claude skills.** `tacto-ui` wires controls into an app; `tacto-create` designs new ones that obey the same light.

## Install

```sh
npm i github:tt2166/tacto-ui
```

```ts
import { createFader, createSwitch, setTheme } from 'tacto-ui';
import 'tacto-ui/tacto.css';
import 'tacto-ui/tacto-fonts.css';

const power = createSwitch({ variant: 'lamp', label: 'Power', onChange: (on) => console.log(on) });
const level = createFader({ variant: 'level', label: 'Level', value: 40 });
document.querySelector('#panel')!.append(power.el, level.el);
setTheme('auto');
```

Without a bundler, load `dist/tacto.iife.js` with a script tag and use the `Tacto` global (`Tacto.createSwitch(...)`).

Every control has the same contract:

```ts
interface TactoControl<V> {
  readonly el: HTMLElement;
  readonly value: V;
  set(value: V, options?: { silent?: boolean }): void;
  setDisabled(disabled: boolean): void;
  onChange(handler: (value: V, detail: { source: 'pointer' | 'keyboard' | 'wheel' | 'api'; committed: boolean }) => void): () => void;
  destroy(): void;
}
```

`committed` is false while a drag is live and true when it settles. Each element also dispatches a bubbling `tacto-change` event with the same detail.

## Components

Grouped by how you use them, in the same order as the page.

### Keys

| Component | Function | Value | Variants |
|---|---|---|---|
| Key | `createKey` | `boolean` | `raised`, `dished`, `pill`, `round` |
| Pad key | `createPadKey` | `boolean` | a square sampler pad in a thin keybed rim, corner numeral and glyph, LED and caption above |
| Function key | `createFunctionKey` | `boolean` | a raised key over a flat printed strip for its second function |

### Switches and toggles

| Component | Function | Value | Variants |
|---|---|---|---|
| Switch | `createSwitch` | `boolean` | `track`, `lamp`, `ribbed` |
| Slide switch | `createSlideSwitch` | `0 \| 1 \| 2` | |
| Rocker | `createRocker` | `boolean` | `round`, `square` |
| Play button | `createPlayButton` | `boolean` | |
| Mode switch | `createModeSwitch` | `string` | |

### Steppers

| Component | Function | Value | Variants |
|---|---|---|---|
| Rocker stepper | `createRockerStepper` | `number` | |
| Key stepper | `createKeyStepper` | `number` | |

### Knobs and wheels

| Component | Function | Value | Variants |
|---|---|---|---|
| Volume knob | `createVolumeKnob` | `number` | |
| Encoder | `createEncoder` | `number` | |
| Synth knob | `createSynthKnob` | `number` | |
| Trim | `createTrim` | a number | a small raised-key cap with the slide switch's red keyhole, dragged like the volume knob |
| Well knob | `createWellKnob` | a number | a knurled knob in the joystick's round well, dragged like the volume knob |
| Dial | `createDial` | `number` (degrees) | |
| Thumbwheel | `createThumbwheel` | `number` | |
| Platter | `createPlatter` | degrees turned | a big flat disc a motor can spin, scrubbed by hand like a turntable |

### Faders and sticks

| Component | Function | Value | Variants |
|---|---|---|---|
| Fader | `createFader` | `number` | `dish`, `grip`, `level` |
| Channel fader | `createChannelFader` | a number | the level fader stood upright, for mixer channels |
| Slot fader | `createSlotFader` | a number | a narrow dark slot with a centre tick and a round body-coloured cap |
| Joystick | `createJoystick` | `{ x, y }` | springs back to centre, or holds |
| Direction pad | `createDpad` | `'up' \| 'down' \| 'left' \| 'right' \| null` | a one-piece cross that rocks toward the pressed arm |

### Form controls

| Component | Function | Value | Variants |
|---|---|---|---|
| Button | `createButton` | `boolean` (held down) | `plain`, `solid`; `onPress` |
| Input field | `createInput` | `string` | a real `<input>` in a well |
| Text area | `createTextarea` | `string` | a real `<textarea>` in a well |
| Number field | `createNumberField` | `number` | `well`, `display`; typed, with a unit |
| Tabs | `createTabs` | `string` | `items`, optional `panel` per tab; `variant: 'pill'` for a sunken track with a raised selected pill |
| Selector | `createSelector` | `string` | `items`, `title`, `body`; a stepped knob beside its printed choices, a lamp on the current one |
| List screen | `createListScreen` | `number` (the cursor's row) | `items`, `tabs`, `density`, `glass`; an app's content on glass: rows with text, counts and dithered thumbs, a cursor, a typing line |
| Dropdown | `createDropdown` | `string` | `items`; the menu floats above the page |
| Checkbox | `createCheckbox` | `boolean` | optional `text` label |
| Radio group | `createRadioGroup` | `string` | `items`, `row` or `column` |

### Readouts

| Component | Function | Value | Variants |
|---|---|---|---|
| Screen | `createScreen` | `string` | caption, value and note on glass |
| Readout | `createReadout` | display | a labelled figure |
| Segment bar | `createSegmentBar` | display | a total split into pieces, gaps and what's left |
| Progress bar | `createProgress` | `number` | `indeterminate` |
| Ruler | `createRuler` | `number` | |
| Arc ruler | `createArcRuler` | `number` | the ruler bent into an arc: the scale spins under a fixed marker |

### Layout

| Component | Function | Value | Variants |
|---|---|---|---|
| Device | `createDevice` | layout | the chassis, bezel and grid; `fit`, `theme` |
| Panel | `createPanel` | layout | blank, text or one control; `tone` 1–5 |
| Grille | `createGrille` | decorative | `round`, `square` |

Each one's options and events are in `skills/tacto-ui/references/components/`.

## Devices

`createDevice` is a grid system for building a whole piece of hardware: a chassis, a bezel and square cells that panels, screens and controls slot into. The drum machine at the top of the index page is built with it (`site/groovebox.ts`).

```ts
const device = createDevice({ columns: 4, fit: true, label: 'Mixer' });
const screen = createScreen({ caption: 'Mixer', value: 'Ready' });
device.add(createPanel({ text: 'Mixer M-1', textStyle: 'title', tone: 2 }), { span: [4, 1] });
device.add(screen, { span: [4, 2] });
device.add(createPanel({ content: createVolumeKnob({ label: 'Volume' }) }), { span: [2, 2] });
device.add(createKey({ variant: 'round', text: '1', lamp: true, mode: 'latching', tone: 3 }));
host.append(device.el);
```

Parts fill the grid in order, or take a place with `at: [column, row]`. A key added straight to the grid fills its cells as a keycap; a panel scales any other control to fit its cells, and everything is sized from the cell, so `fit: true` makes a device responsive. See `skills/tacto-ui/references/devices.md`.

## Sound

Every control has a voice. Keys press and release, toggles snap, detents tick and climb in pitch with the value, and travel ends in a soft knock. Every sound is made in code with [Earshot](https://github.com/Leonxlnx/earshot)'s forge, tuned to the measured profiles of the Drams components' switch and knob sounds: short, dry and mid-focused. The kit is rendered offline (`tools/sound-kit.json`, then `python3 tools/forge-sounds.py`) and built into the bundle (about 200 KB), so nothing is fetched and nothing plays before the user's first touch. A runtime synth stays as a fallback: `setSound({ kit: 'synth' })`.

```ts
import { createKey, setSound, playSound } from 'tacto-ui';

setSound({ enabled: true, volume: 0.7 });
createKey({ label: 'Rec', sound: false });
playSound('latch-on');
```

On a phone every voice also has a haptic: a light tap for keys, a firmer one for buttons, switches and latches, a tick for each detent. `setHaptics({ enabled: false })` turns it off.

`skills/tacto-ui/references/sound.md` has the rules, every voice with its character and loudness, and how to retune the kit.

## Theme, accent, size

```ts
import { setTheme, setAccent, setSize } from 'tacto-ui';
setTheme('dark');       // 'auto' | 'light' | 'dark'
setAccent('green');     // 'red' | 'orange' | 'purple' | 'green' | 'blue'
setSize('large');       // 'compact' | 'ios' | 'large'
```

These set `data-tacto-theme`, `data-tacto-accent` and `data-tacto-size` on `<html>` (or on the element you pass). Wrap a control in `<span class="tacto-scale">` for it to follow the size. Focus rings show only for the keyboard: the library marks `<html data-tacto-input="pointer">` on any press, which sets `--tacto-focus-width` to 0, so a click or drag never leaves a ring. The lighting rules every control follows are in `skills/tacto-ui/references/lighting.md`, and every token is listed in `skills/tacto-ui/references/tokens.md`.

## Claude skills

```sh
npx skills add tt2166/tacto-ui
```

One command adds all three (or copy the three folders in `skills/` into your project's `.claude/skills/`). They run in Claude Code and any agent that reads skills, and need Node only for their scripts. The skills page on the site shows what they made.

| Skill | Ask | You get |
|---|---|---|
| `tacto-create` | `/tacto-create a timer dial with a red wedge showing the time remaining`, or a photo of hardware | a new control as one HTML file that opens from disk; inside a tacto-ui checkout, a new component in `src/components/` |
| `tacto-device` | `/tacto-device a social feed app as a desk console` | an existing web product rebuilt as the working device it would be as hardware: its places on keys, its content on glass, its filters on knobs, on mock data, with every main flow working |
| `tacto-device` | `/tacto-device a kids’ timer with a countdown dial, start and reset buttons, and an alarm` | a working device on the grid as one HTML file |
| `tacto-ui` | picked up when a request mentions Tacto or a tactile control | the right control, wired with the typed API and tokens, checked against the lighting rules |

Each skill offers two or three concepts first, builds only the object, then checks it: `skills/tacto-create/scripts/check.mjs` (no comments, no raw colours or unknown tokens, shadows on the material curve, nothing fetched) and `skills/tacto-ui/scripts/look.mjs` (screenshots in light and dark, no console errors). `skills/tacto-ui/scripts/page.mjs` builds the page, inlining the library, styles and fonts from `skills/tacto-ui/assets/`, which `npm run build` refreshes. Worked examples live in each skill's `examples/`; `references/authoring.md` is the kit they build with.

## Use in The Offcut

The Offcut vendors Tacto's script build, types and CSS like it vendors three.js; it already has Geist, the one font Tacto uses. Step by step: `skills/tacto-ui/references/offcut.md`.

## Develop

```sh
npm ci
npm run dev      # the index page at http://localhost:5174
npm run check    # strict TypeScript
npm run build    # dist/ (tacto.js, tacto.iife.js, tacto.css, tacto-fonts.css, types/) and dist-site/
node skills/tacto-create/scripts/check.mjs
```

Code has no comments, by the same rule as The Offcut. Explanations live in the skill references.

## Licence

MIT. Geist: SIL Open Font Licence 1.1 (`src/fonts/`).
