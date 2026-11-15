# Page wheel (`createPageWheel`)

`createPageWheel(options): PageWheelControl` — value `number`, the page from 1.

Pagination as a thumb wheel: the page number on a small glass window between a previous and a next key. Drag the window, scroll it, use the arrow keys, or hold a key to run.

```ts
import { createPageWheel } from 'tacto-ui';

createPageWheel({ pages: 24, value: 3 });
```

| Option | Type | Default | |
|---|---|---|---|
| `pages` | `number` | required |  |
| `value` | `number` | `1` |  |

The window is a `spinbutton`. Sound: `wheel` per page, `stop` at either end.
