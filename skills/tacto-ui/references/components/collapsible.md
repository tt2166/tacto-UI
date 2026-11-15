# Collapsible (`createCollapsible`)

`createCollapsible(options): CollapsibleControl` — value `boolean`, open or not.

One section behind a key that shows and hides it: an accordion of one.

```ts
import { createCollapsible } from 'tacto-ui';

createCollapsible({ title: 'Advanced', text: 'Buffer size and clock source.' });
```

| Option | Type | Default | |
|---|---|---|---|
| `title` | `string` | required |  |
| `text` | `string` | none |  |
| `content` | `HTMLElement` | none |  |
| `value` | `boolean` | `false` |  |

See `accordion.md` for keys, sound and hooks.
