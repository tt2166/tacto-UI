# Pad (`createPad`)

`createPad(options): PadControl` — value `boolean`: held down (momentary) or latched on.

A round key for a device's grid: a domed cap standing in a shallow round well, with a small lamp at the top and a numeral or an icon in the middle. The cap and well are moulded in the colour of the panel they sit in (`--tacto-plate`), so a row of panels in rising tones gives a row of pads in rising tones. Pressed, the cap drops (its shadow shortens) in 70ms. The lamp is a dark hole until it lights in the accent colour: while held for a momentary pad, while on for a latching one.

```ts
import { createPad, createPanel } from 'tacto-ui';

const mute = createPad({ label: 'Mute', text: 'M', mode: 'latching' });
device.add(createPanel({ content: mute, tone: 3 }));
```

| Option | Type | Default | |
|---|---|---|---|
| `mode` | `'momentary' \| 'latching'` | `'momentary'` | |
| `text` | `string` | none | one or two characters on the cap |
| `icon` | `string` | none | SVG markup on a 26×26 grid, drawn as strokes; used instead of `text` |
| `lamp` | `boolean` | `true` | show the lamp |
| `value` | `boolean` | `false` | latched on at the start |
| `onPress` | `(presses) => void` | | once per completed press |
| `label` | `string` | the text, or `'Pad'` | accessible name |
| `sound`, `disabled`, `className`, `onChange` | | | as every control |

Extra API: `button` (the native element), `presses()`.

One of several: for a bank where one pad is on at a time, make them latching and, in each pad's `onChange` (when `committed` and `source !== 'api'`), call `set(index === chosen, { silent: true })` on all of them.

Size: 78 × 78, made for a 1 × 1 cell. Element: a `span` wrapping a native `button` (`aria-pressed` when latching); Space and Enter press it. Styling hooks: `data-mode`, `data-state="on|off"`, `data-down`.

Sound: the key's voices. `key-down` on the press; `key-up` on the release, or `latch-on` / `latch-off` when a latching pad changes. Pass `sound: false` to mute it; see `../sound.md`.
