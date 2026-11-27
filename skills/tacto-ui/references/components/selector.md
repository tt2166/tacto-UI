# Selector (`createSelector`)

`createSelector(options): SelectorControl` — value: the chosen item's `value` (a string).

A stepped knob beside its printed choices, each with a small lamp: the way hardware offers two to five named options (a feed, a sort order, a mode). Turning the knob steps from choice to choice; pressing a choice's name jumps to it. The lamp of the current choice lights in the accent; the knob's own mark is neutral, so the lamp is the only colour. The knob is a `createTrim`, so it pulls, turns and clicks like every Tacto knob.

```ts
import { createSelector, createPanel } from 'tacto-ui';

const sort = createSelector({
  title: 'Sort',
  items: [{ value: 'latest', label: 'Latest' }, { value: 'popular', label: 'Popular' }, { value: 'media', label: 'Media' }],
  onChange: (value) => sortFeed(value),
});
device.add(createPanel({ content: sort, inset: 14 }), { span: [3, 2] });
```

| Option | Type | Default | |
|---|---|---|---|
| `items` | `ReadonlyArray<{ value, label }>` | required | two to five choices, in the order the knob turns through them |
| `value` | `string` | the first item | |
| `title` | `string` | none | printed above the choices in small capitals; also the accessible name |
| `body` | `'plate' \| 'ink' \| 'accent'` | `'plate'` | the knob cap's colour; keep a column of selectors on one body, or set one apart in `ink` |
| `legend` | `'names' \| 'lamps'` | `'names'` | `lamps` prints the title and a column of lamps only, one per choice, for a narrow rail where the screen already names the choices (its tabs, its status). Each lamp is still a pointer target and keeps its choice's accessible name |
| `index` | `'keyhole' \| 'line'` | `'keyhole'` | `line` is a plain cap with a short accent line at its edge; the first choice points straight up and each next one is an eighth of a turn on |
| `size` | `number` | `84` | knob diameter in pixels; `112` on a tablet's rail |
| `label`, `disabled`, `className`, `onChange`, `sound` | | | as every control |

Keyboard: the knob is the one focus stop (`role="slider"` with the choice's name as `aria-valuetext`); arrows step, Home and End go to the ends. The printed choices are pointer targets only.

In a device: put it in a panel spanning 3 × 2 (`inset: 10`), or 2 × 2 (`inset: 8`) with `legend: 'lamps'`; the default `size: 84` draws the knob at about four fifths of a cell, the size of a keycap, which is the right scale on a console (`../products.md`). Natural size about 220 × 96.

Styling hooks: `data-value` on the element, `data-state="on|off"` on each `.tacto-selector__choice`.

Sound: the knob's detent tick as it steps; a tap when a choice is pressed.
