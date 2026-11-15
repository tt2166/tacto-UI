# Card (`createCard`)

`createCard(options): CardControl` — a part.

A raised panel with a heading that groups content. Use it for one subject; never nest cards.

```ts
import { createCard } from 'tacto-ui';

createCard({ title: 'Take 4', caption: '0:42', text: 'Recorded at the workbench.' });
```

| Option | Type | Default | |
|---|---|---|---|
| `title` | `string` | required | the heading (`h3`) |
| `caption` | `string` | none | a small printed note at the heading's right |
| `text` | `string` | none | a paragraph |
| `content` | `HTMLElement` | none | your own element in place of `text` |
| `footer` | `HTMLElement` | none | keys, right-aligned |

Extra API: `body` (the content holder). Element: a `section` named by its title.
