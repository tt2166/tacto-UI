# Trim (`createTrim`)

`createTrim(options): TrimControl` — value: a number from `min` to `max`.

A small round knob made in the slide switch's style, to sit in rows: one per channel, one row per setting. A round well is recessed into the plate like the slide switch's track, and the slide switch's round cap stands in it with the same keyhole mark sunk into its face, here pointing the way the knob is set. The cap and its lighting stay still; only the sunk keyhole turns, through 270°, so its shading always comes from the top-left. Drag up or round to turn it; it uses the same rotary handling as the other knobs.

```ts
import { createTrim } from 'tacto-ui';

const pitch = createTrim({ label: 'Kick pitch', finish: 'ink', min: -12, max: 12, value: 0, size: 36 });
device.add(createPanel({ content: pitch, inset: 8 }));
```

| Option | Type | Default | |
|---|---|---|---|
| `min`, `max` | `number` | `0`, `100` | |
| `value` | `number` | the middle | |
| `steps` | `number` | none | snap to this many positions |
| `decimals` | `number` | `0` | |
| `finish` | `'ink' \| 'accent' \| 'plate'` | `'ink'` | the keyhole's colour: ink, accent, or faint ink |
| `size` | `number` | `40` | diameter in pixels |
| `format` | `(value) => string` | the rounded value | `aria-valuetext` |
| `label` | `string` | `'Trim'` | accessible name |
| `sound`, `disabled`, `className`, `onChange` | | | as every control |

Keyboard and sound as the other knobs: arrows step, and the `grain` tick marks the travel. Styling hooks: `data-variant`, `--tacto-trim-size`, and the angle on `--a`.
