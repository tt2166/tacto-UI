# Trim (`createTrim`)

`createTrim(options): TrimControl` — value: a number from `min` to `max`.

A small round knob with a coloured inlaid pointer, made to sit in rows: one per channel, one row per setting. The body is a short lit cylinder (lit top-left, shadow down-right, both on layers that do not turn); only the pointer turns, through 270°. Drag up or round to turn it; it uses the same rotary handling as the other knobs.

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
| `finish` | `'ink' \| 'accent' \| 'plate'` | `'ink'` | the pointer's colour: text colour, accent, or the page surface |
| `size` | `number` | `40` | diameter in pixels |
| `format` | `(value) => string` | the rounded value | `aria-valuetext` |
| `label` | `string` | `'Trim'` | accessible name |
| `sound`, `disabled`, `className`, `onChange` | | | as every control |

Keyboard and sound as the other knobs: arrows step, and the `grain` tick marks the travel. Styling hooks: `data-variant`, `--tacto-trim-size`, and the angle on `--a`.
