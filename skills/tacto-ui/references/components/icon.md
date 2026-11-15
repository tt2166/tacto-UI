# Icon (`createIcon`)

`createIcon(options): TactoPart` — a part.

One of the library's own line symbols (`KEY_ICONS`), drawn in the current text colour. `ICON_NAMES` lists them. Inside a key, pass `icon: KEY_ICONS.name` to the key instead.

```ts
import { createIcon } from 'tacto-ui';

createIcon({ name: 'search', size: 24, label: 'Search' });
```

| Option | Type | Default | |
|---|---|---|---|
| `name` | `IconName` | required | a key of `KEY_ICONS` |
| `size` | `number` | `20` | pixels |
| `label` | `string` | none | with it the icon is an image with that name; without, it is hidden from screen readers |

`--tacto-icon-size` sets the size.
