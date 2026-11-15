# Context menu (`createContextMenu`)

`createContextMenu(target, options): ContextMenuControl` — a part.

The same menu, opened where the pointer is by a right-click on `target`, or by a long press on touch.

```ts
import { createContextMenu } from 'tacto-ui';

createContextMenu(card.el, { items: [{ label: 'Play', onPick: play }] });
```

| Option | Type | Default | |
|---|---|---|---|
| `items` | `ReadonlyArray<MenuItem>` | required | as `createMenu` |
| `label` | `string` | `'Actions'` |  |

Extra API: `openAt(x, y)`, `close()`. Everything in it must also be reachable another way: a context menu is a shortcut.
