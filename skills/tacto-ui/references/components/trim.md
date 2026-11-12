# Trim (`createTrim`)

`createTrim(options): TrimControl` — value: a number from `min` to `max`.

A small cylindrical knob standing proud of the plate, made to sit in rows: one per channel, one row per setting. Its knurled side shows as a darker band below the top and throws a shadow down-right. The top is a flat ring round a shallow dish, shaded on its top-left inner wall and lit at the bottom-right, with a keyhole-shaped inlay: a round dot in the middle of the dish and a stem out to the rim. Only the inlay turns, through 270°; the cylinder, the dish and their shading stay still, so the light always comes from the top-left. Drag up or round to turn it; it uses the same rotary handling as the other knobs.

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
| `finish` | `'ink' \| 'accent' \| 'plate'` | `'ink'` | the inlay's colour: the text colour, the accent, or white |
| `size` | `number` | `40` | diameter in pixels |
| `format` | `(value) => string` | the rounded value | `aria-valuetext` |
| `label` | `string` | `'Trim'` | accessible name |
| `sound`, `disabled`, `className`, `onChange` | | | as every control |

Keyboard and sound as the other knobs: arrows step, and the `grain` tick marks the travel. Styling hooks: `data-variant`, `--tacto-trim-size`, and the angle on `--a`.
