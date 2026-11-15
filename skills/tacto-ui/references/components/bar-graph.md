# Bar graph (`createBarGraph`)

`createBarGraph(options): BarGraphControl` — value `ReadonlyArray<number>`, one level per channel.

A multi-channel LED level meter: a column of segments per channel on black glass, each named underneath.

```ts
import { createBarGraph } from 'tacto-ui';

createBarGraph({ channels: ['Kick', 'Snr', 'Hat'], value: [70, 52, 38] });
```

| Option | Type | Default | |
|---|---|---|---|
| `channels` | `ReadonlyArray<string>` | required | short names |
| `max` | `number` | `100` |  |
| `segments` | `number` | `12` | per column |
| `warnAt` | `number` | `80% of `max`` |  |

Element: `role="img"`; its label lists every channel and level.
