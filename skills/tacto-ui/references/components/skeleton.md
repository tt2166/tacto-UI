# Skeleton (`createSkeleton`)

`createSkeleton(options?): TactoPart` — a part.

Placeholder bars for content that is still loading: recessed slots with a slow sweep of light. Swap it for the real part when the data arrives.

```ts
import { createSkeleton } from 'tacto-ui';

createSkeleton({ lines: 3, avatar: true });
```

| Option | Type | Default | |
|---|---|---|---|
| `lines` | `number` | `3` | bars, of varied widths |
| `avatar` | `boolean` | `false` | a disc before the bars |
| `label` | `string` | `'Loading'` | accessible name |

Element: `role="status"` with `aria-busy`. The sweep stops under reduced motion.
