# Grille (`createGrille`)

`createGrille(options): GrilleControl` — a decorative part: `{ el, destroy }`.

A field of small round holes for a speaker or a vent. Each hole is a dark cut shaded on its top-left wall with a lit line on its bottom-right lip. Put it in a panel, which scales it to fit.

```ts
import { createGrille, createPanel } from 'tacto-ui';

device.add(createPanel({ content: createGrille({ holes: 5 }), tone: 2 }));
```

| Option | Type | Default | |
|---|---|---|---|
| `holes` | `number` | `5` | holes across and down |
| `rows` | `number` | none | a strip: `holes` across by `rows` down, all holes punched (a two-row speaker slot on a rail) |
| `shape` | `'round' \| 'square'` | `'round'` | `round` leaves the corners out |
| `fine` | `boolean` | `false` | small 3.5px perforations, softly shaded, for a quieter speaker; use more `holes` (9 to 13) |
| `className` | `string` | | |

Holes are 8px on a 13px pitch. The element is `aria-hidden`. Styling hook: `data-variant="round|square"`.

Sound: none.
