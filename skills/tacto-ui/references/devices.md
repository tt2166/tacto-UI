# Devices: the grid system

A device is a piece of hardware drawn from the library: a chassis, a dark bezel cut into it, and a grid of square cells inside the bezel. Every plate, screen and control sits in whole cells, so a device always lines up. Read this before building one; each part has its own page in `components/`. What the parts should be, how big, and where they line up comes first, in `hardware.md`.

## The parts

| Part | Maker | What it is |
|---|---|---|
| Device | `createDevice` | the chassis (back panel), the bezel and the grid |
| Panel | `createPanel` | one plate in the grid: blank, engraved with text, or holding a control |
| Screen | `createScreen` | a plate with a glass readout |
| Key | `createKey` | added straight to the grid, a key fills its cells as one keycap, with the bezel as its keybed |
| Grille | `createGrille` | a round or square field of holes, for a speaker or vent |

Keys go straight into the grid: `device.add(createKey({ variant: 'round', text: '1', lamp: true, tone: 3 }))`. Every other control goes in a panel: `createPanel({ content: createVolumeKnob(...) })`.

## The grid

- `columns` sets how many cells across. Rows are added as parts need them (or fix them with `rows`).
- A cell is a square of `cell` pixels (default 96). The 1.5px seam between cells, the 2px bezel round them, the chassis rim, the corner radii and all engraved text are sized from the cell, so a device looks the same at any cell size.
- `device.add(part, { span: [across, down], at: [column, row] })`. Leave `at` out and parts fill the grid in the order they are added, left to right, top to bottom, like text. Give `at` (1-based) to pin a part.
- A cell nothing covers shows the bezel floor. Fill it with a blank `createPanel()`.
- `unit` makes the grid finer without making the parts smaller: `unit: 2` means two cells to one key-width, so a 30 × 18 grid with `unit: 2` is the same object as 15 × 9 but parts can be 1.5 keys wide or sit half a key lower. Use it when a real object's parts are not all one square (keys wider than tall, a knob every 1.5 keys). Everything is still placed in whole cells.
- `seams` chooses the body. The default draws the grid: a dark seam between every cell and a bezel round them, each part on its own plate, the look of a calculator, a mixer or a drum machine whose face is a matrix of equal parts. `seams: false` is one unbroken body: no seams, no bezel, panels lose their faces, and keys, knobs and the glass sit straight in the shell with air between them, the look of a tablet or a handheld whose screen is the hero. Choose by what the face is: a matrix of like controls reads better with its lines; a screen with rails of a few controls beside it reads better without. A device may also be mostly seamed with quiet areas: a panel spanning several cells has no seams inside it, so group parts on one panel where the lines would only be noise.
- `fit: true` makes the device as wide as its container, up to `cell`, and shrinks the cell below that. Use it for anything responsive. The container must have a width of its own (a block or a grid track, not a shrink-to-fit box).

```ts
import { createDevice, createPanel, createScreen, createKey, createGrille, createVolumeKnob, createFader } from 'tacto-ui';

const device = createDevice({ columns: 4, cell: 96, fit: true, label: 'Mixer' });
const screen = createScreen({ caption: 'Mixer', value: 'Ready' });
const volume = createVolumeKnob({ label: 'Volume', value: 35 });
volume.onChange((value) => screen.show('Volume', `${Math.round(value)} %`));

device.add(createPanel({ text: 'Mixer M-1', textStyle: 'title', tone: 2 }), { span: [3, 1] });
device.add(createPanel({ content: createGrille(), tone: 2 }));
device.add(screen, { span: [4, 2] });
device.add(createPanel({ content: volume }), { span: [2, 2] });
device.add(createKey({ variant: 'round', text: '1', lamp: true, mode: 'latching', tone: 3 }));
device.add(createKey({ variant: 'round', text: '2', lamp: true, mode: 'latching', tone: 4 }));
device.add(createPanel({ content: createFader({ variant: 'level', label: 'Level' }), text: 'Level' }), { span: [2, 1] });
host.append(device.el);
```

## Fitting controls to cells

A panel scales its control to fit, never above the control's natural size at a 96px cell. Natural sizes, to plan spans:

| Control | Natural size | Good span |
|---|---|---|
| Key (straight in the grid) | fills its cells | 1 × 1; `pill` suits 1 × 2 |
| Joystick | 132 × 132 | 2 × 2 at full size; 1 × 1 shrinks it |
| Play button | 72 × 72 | 1 × 1, or wider with text beside it |
| Switch, slide switch | 79–97 × 40 | 1 × 1 (shrinks a little) or 2 × 1 with text |
| Rocker, thumbwheel | 54 × 118, 36 × 130 | 1 × 2 |
| Volume knob, encoder, dial, synth knob | about 148 × 148 | 2 × 2 at full size; 1 × 1 shrinks it to a small trim knob |
| Fader | wide × 40 | 3 × 1 or 4 × 1 |

`inset` (default 9) is the clear margin kept round the control, in pixels at a 96px cell. For a 54px-tall control (a button, a dropdown) filling a one-row panel, `inset: 21` makes the margin the same on all four sides. `fit: 0.8` sets a fixed scale instead of fitting.

## Tone and theme

- `tone` 1 to 5 shades a plate from darkest to lightest within the theme. Leave it out for the body colour. Run tones along a row or down the rows for a graded face. Keys take the same `tone` option, so a row of keys and plates grades together.
- A device follows the page theme. `theme: 'dark'` or `'light'` fixes it, whatever the page does (it sets `data-tacto-theme` on the device).

## Examples

The index page builds six, all in its Examples section: the cut station (`site/cut-station.ts`), a mitre saw panel with a typed length on its screen, a segment bar of the cut plan, readouts, a trim thumbwheel, mitre and bevel dials, a key stepper for parts and a red pill key to cut (it has no action); and a calculator (`site/calculator.ts`), a screen over a 4 × 5 matrix of raised keys, digits plain, operators `finish: 'ink'` and equals `finish: 'accent'`, that also takes the keyboard; and a handheld (`site/handheld.ts`), a 4 × 3 screen running Snake on a canvas in the screen's ink, a direction pad (`createDpad`) in a Move panel, a diagonal key stepper with `keyText: ['B', 'A']` as white A and B buttons, small Select and Start keys in the bottom left and a fine speaker grille (`fine: true`) in the bottom right. Its Move and Play panels lift their labels out of the flow so each control sits in the middle of its panel. And a music player (`site/music-player.ts`): its model name and a small `oled` screen on top, a `createPlatter` that spins while it plays (turn it to scrub, or to pick a track when stopped) inside a progress ring, four `block` keys (record, play, stop, next track); its three tracks are synthesised in code and obey the page's sound switch. And a three-channel mixer (`site/mixer.ts`) on four columns: two rows of `createTrim` knobs (pitch with red keyholes, decay with `finish: 'ink'`), a narrow screen and a `createWellKnob` for tempo in the right column, `createChannelFader`s spanning three rows, play, swing and shuffle keys, and a row of raised mute keys with lamps; it plays a drum loop whose every voice the channels shape. And a drum machine (`site/pad-machine.ts`) on four columns and six rows, laid out like the calculator: a grey LCD screen across the top with the play state, step and last pad in its caption, the tempo as its value and a 16-step strip under it; a row of `createFunctionKey`s (Play/Stop, Rec/Overdub, Erase/Pattern, Tempo/Tap, which sets the tempo from two taps); a left column of controls (`createTrim`s as on the mixer, `finish: 'accent'` for tune and `finish: 'ink'` for swing, and a `createSlotFader` for level spanning two rows); and a 3 × 4 block of `createPadKey`s (the digits and Enter, `plate`), each with an LED above that flashes when the pad sounds. All of them share one 4 × 5 panel (`fit: 'fill'`) holding a CSS grid of four columns and five rows, so they sit on one plate in whole cells and scale with the device. Tap a pad to play it; press Play, then Rec, and taps land on the nearest step.

## Laying one out well

- Decide what the device does first, then give every part a job. No part is there to fill space.
- Group by function in whole blocks: readout and speaker on top, continuous controls (knobs, faders) in one row, keys in one matrix.
- Repeat one control type across a row rather than mixing types: three identical knobs, a matrix of identical keys.
- Keep to one body tone. Mark function keys with `finish: 'ink'` and at most one or two keys with `finish: 'accent'`. Save `tone` steps for a real distinction.
- Name every control once, in small text on its panel or on its key. No titles, no decoration.
- Keep one margin line. Panel labels, a screen's glass and a pill key all sit 11px in from their cell (at a 96px cell), so give stretched controls the same: `createPanel({ content, fit: 'fill', inset: 11 })` for a thumbwheel, tabs or a horizontal key stepper. A label's row is the same height with or without an `aside`, so labels line up across a row of panels.
- One typeface for words: inside a device, tab legends and a pill key's text are set like panel labels (Geist capitals, tracked), and figures are Geist with tabular figures. Tacto has one typeface. Keep legends short.
- Match the heights of neighbours: tabs beside a horizontal key stepper want `size: 44`.

## Rules

- Whole cells only: no part is placed by pixels, and nothing overlaps.
- Keys are grid parts: add them with `device.add(key)`, not inside a panel, so the cap is the cell.
- One control per panel. Put the control's name on the panel with `text`, not in a separate label element.
- Keep the light: plates are lit from the top-left like everything else. Don't add shadows or borders to panels; use `tone`.
- Give the device a `label`; it is a `role="group"`. Panels with a `label` are groups too.
- `device.destroy()` destroys every part it holds.
