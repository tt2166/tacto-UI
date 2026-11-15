# Separator (`createSeparator`)

`createSeparator(options?): TactoPart` — a part.

A printed rule between groups: a hairline with its highlight, as a seam in a plate. Horizontal by default; with a `label` the word sits in a gap in the line.

```ts
import { createSeparator } from 'tacto-ui';

createSeparator({ label: 'Or' });
```

| Option | Type | Default | |
|---|---|---|---|
| `label` | `string` | none | a word printed in the middle (horizontal only) |
| `vertical` | `boolean` | `false` | a vertical rule that stretches to its row |

Element: `role="separator"` with `aria-orientation`.
