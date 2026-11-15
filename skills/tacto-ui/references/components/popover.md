# Popover (`createPopover`)

`createPopover(target, options): PopoverControl` — a part.

A small raised panel opened by pressing `target`, with a title, a line of text or controls of your own. Unlike a dialog it does not block the page.

```ts
import { createPopover } from 'tacto-ui';

createPopover(detailsKey.el, { title: 'Sample rate', text: '48 kHz, 24 bit.' });
```

| Option | Type | Default | |
|---|---|---|---|
| `title, text` | `string` | none |  |
| `content` | `HTMLElement` | none |  |
| `side` | `'bottom' \| 'top' \| 'right'` | `'bottom'` | flips when there is no room |
| `align` | `'start' \| 'centre' \| 'end'` | `'centre'` |  |
| `onOpen, onClose` | `() => void` |  |  |

Extra API: `open()`, `close()`, `toggle()`, `isOpen`. The target's button gets `aria-expanded`.
