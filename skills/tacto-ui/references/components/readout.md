# Readout (`createReadout`)

`createReadout(options): ReadoutControl` — a display part: `{ el, destroy }` plus setters.

One labelled figure: a small spaced-capitals label over a tabular figure with an optional unit. It takes its colour from where it sits, so a row of them inside a `createScreen` reads as part of the display. `setAlert(true)` turns the figure to the accent colour, for a value that is out of bounds.

```ts
import { createReadout } from 'tacto-ui';

const offcut = createReadout({ label: 'Offcut', value: '333.6', unit: 'mm' });
offcut.setValue('49.6');
```

| Option | Type | Default |
|---|---|---|
| `label` | `string` | required |
| `value` | `string` | `''` |
| `unit` | `string` | none |
| `className` | `string` | |

API: `setValue(value, unit?)`, `setLabel(label)`, `setAlert(on)`, `destroy()`. Element: `role="group"` named by its label, figure and unit. Inside a device its type is sized from the cell. Styling hook: `data-state="alert|normal"`.

Sound: none.
