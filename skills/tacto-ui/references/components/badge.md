# Badge (`createBadge`)

`createBadge(options): BadgeControl` — a part, no value.

A small printed status label in a recessed pill, with a lamp in the tone's colour. For a state that is true now (Live, Beta, Idle), not for a count or an action.

```ts
import { createBadge } from 'tacto-ui';

header.append(createBadge({ text: 'Live', tone: 'success' }).el);
```

| Option | Type | Default | |
|---|---|---|---|
| `text` | `string` | required | one or two words, printed in capitals |
| `tone` | `'neutral' \| 'accent' \| 'success' \| 'warning' \| 'info'` | `'neutral'` | the lamp's colour; neutral is unlit |
| `lamp` | `boolean` | `true` | `false` prints the word alone |

Extra API: `setText(text)`, `setTone(tone)`. Never rely on the lamp colour alone: the word carries the meaning.
