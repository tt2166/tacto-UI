# Slot fader (`createSlotFader`)

`createSlotFader(options): SlotFaderControl` — value: a number from `min` to `max`, top is `max`.

A sampler's fader: a narrow dark slot cut into the plate inside a bevelled chamfer (shaded on its top-left wall, lit on its bottom-right), a short printed tick either side at its middle, and a round cap standing on it, made like the channel fader's (the body rim round a body face) with a long shadow down and to the right. At either end the cap rides over the end of the bevel, covering it. Grab the cap and it follows your finger from where you held it; press anywhere else and the cap glides there.

```ts
import { createSlotFader } from 'tacto-ui';

const filter = createSlotFader({ label: 'Filter', value: 100, length: 140 });
device.add(createPanel({ content: filter, text: 'Fader', textPlace: 'top', inset: 0 }), { span: [1, 2] });
```

| Option | Type | Default | |
|---|---|---|---|
| `min`, `max` | `number` | `0`, `100` | |
| `value` | `number` | the middle | |
| `step` | `number` | `1` | |
| `keyStep` | `number` | a twentieth of the range | arrow-key step; Page Up and Down move four |
| `length` | `number` | `110` | height in pixels |
| `width` | `number` | `46` | the slot is 14% of it, the cap half of it |
| `format` | `(value) => string` | the rounded value | `aria-valuetext` |
| `label` | `string` | `'Fader'` | accessible name |
| `sound`, `disabled`, `className`, `onChange` | | | as every control |

Keyboard: arrows, Page Up and Down, Home and End. Element: `div` with `role="slider"` and `aria-orientation="vertical"`. Styling hooks: `data-dragging`; the position on `--tacto-slot-fader-p` (0 to 1), the size on `--tacto-slot-fader-length` and `--tacto-slot-fader-width`, how far the bevel (and the cap's travel) runs past each end on `--tacto-slot-fader-overrun`.

Sound: the `grain` tick across eleven steps of travel; see `../sound.md`.
