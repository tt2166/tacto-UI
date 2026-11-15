# Meter (`createMeter`)

`createMeter(options?): MeterControl` — value `number`.

A labelled level as a row of LED segments on black glass, lit in the glass's own ink, and in the accent colour from `warnAt` up, with the figure printed beside the label. A display: no input, no sound.

```ts
import { createMeter } from 'tacto-ui';

createMeter({ label: 'Input', value: 62, unit: 'dB', warnAt: 85 });
```

| Option | Type | Default | |
|---|---|---|---|
| `value` | `number` | `min` |  |
| `min, max` | `number` | `0, 100` |  |
| `segments` | `number` | `20` |  |
| `warnAt` | `number` | `max` | segments at or above this light in the accent colour |
| `unit` | `string` | none | printed after the figure |
| `format` | `(value) => string` |  | the figure's text |

Element: `role="meter"` with the value attributes. Set it with `set(value, { silent: true })`.
