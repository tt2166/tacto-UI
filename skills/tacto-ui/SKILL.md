---
name: tacto-ui
description: Add Tacto UI controls (switches, rockers, faders, knobs, keys, rulers, mode switches, checkboxes, buttons, radio groups, tabs, dropdowns, input fields, text areas, progress bars, joysticks, screens) to an app, or build a whole hardware device from them on the grid system (device, panels, screen, grille), and wire them up, using the library's typed createX() API, its --tacto-* tokens, its one-light lighting rules and its synthesised control sounds. Use when a request mentions Tacto, or asks for a tactile, hardware-style or Dieter Rams-style control in a project that has tacto-ui installed or vendored.
---

# Tacto UI

Tacto UI is a framework-free TypeScript library of tactile controls lit by one light from the top-left. Every control is `createX(options)` and returns `{ el, value, set, setDisabled, onChange, destroy }` plus a few control-specific methods. Styles come from `tacto.css`; everything visual reads `--tacto-*` tokens.

## 1. Find how the project has it
- **npm**: `tacto-ui` in `package.json`. Import from `'tacto-ui'` and add `import 'tacto-ui/tacto.css'` (and `'tacto-ui/tacto-fonts.css'` unless the page already loads Geist, the one typeface every control uses).
- **Vendored script**: a `Tacto` global from `tacto.iife.js` (The Offcut does this). Use `Tacto.createX(...)`. For The Offcut read `references/offcut.md` first: it has rules about comments, dependencies, checksums and units that override defaults here.
- **One HTML file**: `<script>` the bundled `assets/tacto.iife.js` and `<link>` `assets/tacto.css`, or let `scripts/page.mjs` inline both.
- **Not installed**: install with `npm i github:tt2166/tacto-ui`, or follow `references/offcut.md` for a vendored setup. Ask before adding a dependency if the project's instructions say to.

## 2. Pick the control
Read the matching file in `references/components/` before writing code: it lists every option and event.

| Need | Control | Value |
|---|---|---|
| On/off | `createSwitch` (`track`, `lamp`, `ribbed`), `createRocker` (`round`, `square`) | `boolean` |
| A few named stops | `createSlideSwitch` (3 stops), `createModeSwitch` (radio keys with icons and lamps) | `0 \| 1 \| 2`, `string` |
| Choose one of a few named options with a knob | `createSelector` (a stepped knob beside its printed choices, a lamp on the current one) |
| Show an app's content on a device | `createListScreen` (glass with tabs, a cursor, rows of text, counts and dithered thumbs, and a typing line; see `references/products.md` for turning a web product into a device) |
| Switch between views | `createTabs` (the rocker stepper's keys in a row, or `variant: 'pill'`: a sunken track with the selected option on a raised pill; shows each tab's `panel`) | `string` |
| Pick one from a longer list | `createDropdown` (a keycap in the pill cut that opens a raised menu) | `string` |
| An action with a text label | `createButton` (`plain`, `solid`) | `boolean` while held; `onPress` |
| Typed text | `createInput` (one line), `createTextarea` (several) | `string` |
| How far a task has got | `createProgress` (display only, or `indeterminate`) | `number` |
| Step a number up and down | `createRockerStepper`, `createKeyStepper` | `number` |
| A level along a line | `createFader` (`dish`, `grip`, `level`), `createRuler`, `createThumbwheel` | `number` |
| A ruler on a curve, spun under a fixed marker | `createArcRuler` | a number |
| A level round a dial | `createVolumeKnob`, `createSynthKnob`, `createDial` (degrees, detents), `createEncoder` (endless) | `number` |
| A momentary or latching key | `createKey` (`raised`, `dished`, `pill`, `round`; `text`, `lamp`, `tone`; fills a device's cell when added to its grid), `createPlayButton` | `boolean` |
| One of four directions, held | `createDpad` (a rocking cross) | `'up' \| 'down' \| 'left' \| 'right' \| null` |
| A turntable or scrub disc, motor or hand | `createPlatter` | degrees turned |
| A small per-channel setting, many in a row | `createTrim` (a small knob, dragged like the volume knob) | a number |
| A channel level, vertical | `createChannelFader` | a number |
| A sampler-style fader in a dark slot | `createSlotFader` | a number |
| A square sampler pad with a corner numeral, LED and caption | `createPadKey` | `boolean` |
| A key with a second function printed on a strip under it | `createFunctionKey` | `boolean` |
| A main value with a big knob in a well (tempo, menu) | `createWellKnob` | a number |
| A direction, two axes at once | `createJoystick` (springs back, or holds) | `{ x, y }`, each −1 to 1 |
| A number typed in, with a unit | `createNumberField` (`well`, or `display` inside a screen) | `number` |
| A length split into pieces | `createSegmentBar` (parts, gaps, the rest) | display |
| A labelled figure | `createReadout` | display |
| A readout | `createScreen` (caption, value, note on glass) | `string` |
| Figures on a seven-segment display | `createLcd` (tag, value, ghost segments) | `string` |
| A one-time code | `createOtpInput` | `string` |
| Sections that open one at a time | `createAccordion` | `number` |
| A status label, a notice | `createBadge`, `createAlert` | part |
| A person or account | `createAvatar` (initials on a dot-matrix disc) | part |
| A passing message, a question, a name on hover | `notify`, `createDialog`, `createTooltip` | function, part |
| A question that must be answered | `createAlertDialog` | part |
| A panel from the page's edge, a panel from a key | `createDrawer`, `createPopover`, `createHoverCard` | part |
| Actions behind a key, a right-click, a bar of menus | `createMenu`, `createContextMenu`, `createMenubar` | part |
| Find and run a command | `createCommandPalette` | part |
| Pick from a long list by typing | `createCombobox` | `string` |
| A date | `createCalendar`, `createDatePicker` | `string` (`YYYY-MM-DD`) |
| Pages | `createPagination`, `createPageWheel` | `number` |
| Settings that latch, one or several | `createToggleGroup` | `ReadonlyArray<string>` |
| Sections down the side, one section that folds | `createSideTabs`, `createCollapsible` | `string`, `boolean` |
| Slides, two panes with a grip | `createCarousel`, `createResizable` | `number` |
| Rows with sorting, selection and a menu | `createDataTable` | `number` |
| A level, levels per channel | `createMeter`, `createBarGraph` | `number`, array |
| Page furniture | `createNavbar`, `createBreadcrumb`, `createToolbar`, `createCard`, `createFieldset`, `createSeparator`, `createScrollArea`, `createSkeleton`, `createFeed`, `createCodeBlock`, `createIcon` | parts |
| A whole piece of hardware | `createDevice` with `createPanel`, `createScreen`, `createGrille` and keys: read `references/devices.md` first | layout parts |

## A page of its own
No project to add it to? `scripts/page.mjs` builds one self-contained HTML file around any script that uses the `Tacto` global (the library, fonts and styles are inlined from `assets/`), and `scripts/look.mjs` screenshots it in light and dark. See `references/authoring.md`; `/tacto-create` and `/tacto-device` use the same two scripts. Anything new you design for a page follows `references/design.md`.

## 3. Wire it
```ts
import { createFader, setTheme } from 'tacto-ui';
import 'tacto-ui/tacto.css';

const fader = createFader({ variant: 'level', label: 'Volume', min: 0, max: 100, value: 40,
  onChange: (value, { committed }) => committed ? save(value) : preview(value) });
host.append(fader.el);
setTheme('auto');
```
- `onChange(value, { source, committed })`: `committed` is false during a live drag. The element also dispatches a bubbling `tacto-change` event with the same detail.
- `set(value, { silent })` updates without emitting.
- Controls are sized for a 1:1 stage. To follow the global size (`data-tacto-size`), wrap the element in `<span class="tacto-scale">`.
- Theme, accent and size are attributes on `<html>`: use `setTheme`, `setAccent`, `setSize` (see `references/tokens.md`).
- Call `destroy()` when the host is torn down.
- Every control sounds by itself (press, release, detents, end stops), synthesised in the browser with no audio files. Use `setSound({ enabled, volume })` for the global switch, persist the user's choice in the app, and pass `sound: false` to silence one control. For your own events use `playSound(name)` from the same palette. Read `references/sound.md` before adding or changing any sound.

## 4. Check
- The control reads from the top-left light in both light and dark (`references/lighting.md`). Open the page in a browser, toggle `data-tacto-theme`, and look.
- Keyboard works: Tab reaches it, arrows/Home/End or Space/Enter operate it, and it has an `aria-label`.
- Sound: operate it with the pointer and the keyboard and confirm the right voice plays once per cause, nothing plays on `set()`, and the app offers a way to turn sound off.
- Nothing hard-codes a colour or shadow: if a new look is needed, use the `tacto-create` skill instead of styling over a control.
