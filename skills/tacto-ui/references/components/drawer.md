# Drawer (`createDrawer`)

`createDrawer(options): DrawerControl` — a part.

A panel that slides in from an edge of the page over a dimmed backdrop, with a title and a close key. It is the browser's modal `dialog`.

```ts
import { createDrawer } from 'tacto-ui';

createDrawer({ title: 'Settings', side: 'right', content: form });
```

| Option | Type | Default | |
|---|---|---|---|
| `title` | `string` | required |  |
| `text` | `string` | none |  |
| `content` | `HTMLElement` | none |  |
| `side` | `'right' \| 'left' \| 'bottom'` | `'right'` |  |
| `onClose` | `() => void` |  |  |

Extra API: `open()`, `close()`, `isOpen`, `body`. Escape, the close key or a press on the backdrop closes it.
