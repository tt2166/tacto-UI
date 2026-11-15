# Hover card (`createHoverCard`)

`createHoverCard(target, options): HoverCardControl` — a part.

A card on grey LCD glass that opens on hover, keyboard focus or a tap: more about a person or a thing, never something the user must reach.

```ts
import { createHoverCard } from 'tacto-ui';

createHoverCard(avatar.el, { title: 'Low Tide', text: 'Field recordings and slow loops.' });
```

| Option | Type | Default | |
|---|---|---|---|
| `title` | `string` | required |  |
| `text` | `string` | none |  |
| `content` | `HTMLElement` | none |  |
| `side` | `'top' \| 'bottom' \| 'right'` | `'top'` |  |
| `delay` | `number` | `300` | hover pause in ms |

It stays open while the pointer is on the card. Give a non-button target `tabindex="0"`.
