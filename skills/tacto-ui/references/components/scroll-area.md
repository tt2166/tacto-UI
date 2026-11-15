# Scroll area (`createScrollArea`)

`createScrollArea(options): ScrollAreaControl` — a part.

A recessed window that scrolls its content, with a thin scrollbar in the body's colours and a fade at whichever edge has more.

```ts
import { createScrollArea } from 'tacto-ui';

createScrollArea({ content: list, height: 180 });
```

| Option | Type | Default | |
|---|---|---|---|
| `content` | `HTMLElement` | required |  |
| `height` | `number` | `180` | the most it grows to, in pixels |
| `label` | `string` | `'Scrolling content'` | the region's name |

Extra API: `viewport`. The viewport takes keyboard focus so arrow keys scroll it. Hooks: `data-more-above`, `data-more-below`.
