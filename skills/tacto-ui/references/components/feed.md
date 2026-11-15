# Feed (`createFeed`)

`createFeed(options): FeedControl` — a part.

An activity list: who did what, and when, each line with a dot-matrix avatar and a hairline joining them. Mock or real, never a real person's likeness.

```ts
import { createFeed } from 'tacto-ui';

createFeed({ items: [{ who: 'Moss', did: 'saved a new take', when: '2m' }] });
```

| Option | Type | Default | |
|---|---|---|---|
| `items` | `ReadonlyArray<{ who, did, when }>` | required |  |
| `label` | `string` | `'Activity'` | accessible name |

Extra API: `setItems(items)`. Element: an `ol`.
