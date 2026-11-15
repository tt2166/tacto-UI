# Resizable (`createResizable`)

`createResizable(options): ResizableControl` — value `number`, the first pane's share in percent.

Two panes in a recess, split by a grip that drags or steps with the arrow keys (Shift for bigger steps).

```ts
import { createResizable } from 'tacto-ui';

createResizable({ start: tracks, end: inspector, value: 60 });
```

| Option | Type | Default | |
|---|---|---|---|
| `start, end` | `HTMLElement` | required | the two panes' content |
| `value` | `number` | `50` |  |
| `min, max` | `number` | `20, 80` |  |
| `vertical` | `boolean` | `false` | one above the other |

The grip is a focusable `separator` with the value attributes. Sound: `grain` every 5 %, `stop` at a limit.
