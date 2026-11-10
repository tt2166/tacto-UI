# Segment bar (`createSegmentBar`)

`createSegmentBar(options): SegmentBarControl` — a display part: `{ el, destroy }` plus `update`, `remainder` and `fits`.

A length divided up: a shallow recessed bar standing for a total, with each segment in the accent colour (labelled with its size when there is room), a dark line for each gap between them, and what is left over hatched and labelled. If the segments come to more than the total, the bar widens to show all of them, a line marks where the total ends, and the segments past it are striped. Made for cut plans (parts, saw kerf and offcut), but it fits any budget split into pieces: storage, time, a sheet of material.

```ts
import { createSegmentBar } from 'tacto-ui';

const plan = createSegmentBar({ label: 'Cut plan', total: 1200, segments: [430, 430], gap: 3.2, decimals: 1 });
screenBody.append(plan.el);
plan.update({ segments: [380, 380, 380] });
```

| Option | Type | Default | |
|---|---|---|---|
| `total` | `number` | required | the whole length |
| `segments` | `ReadonlyArray<number>` | required | the pieces, in order |
| `gap` | `number` | `0` | the space after each piece (a saw kerf) |
| `from` | `'start' \| 'end'` | `'start'` | lay the pieces from the left or from the right |
| `decimals`, `format` | | `0`, fixed decimals | label text |
| `label` | `string` | none | starts the accessible summary |
| `className` | `string` | | |

API: `update({ total?, segments?, gap?, from? })`, `remainder()` (negative when short), `fits()`, `destroy()`.

Colour: it takes its ink from `currentColor`, so inside a screen it uses the screen's figures; the pieces use `--tacto-accent` and `--tacto-on-accent`. Element: `role="img"` with an `aria-label` summing it up ("2 × 430, 430 of 1200, 333.6 left over"). Styling hooks: `data-state="fits|over"`, `data-from`. Pieces slide when they change.

Sound: none. It is a display.
