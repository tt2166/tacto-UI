# Progress bar (`createProgress`)

`createProgress(options): ProgressControl` — value `number` between `min` and `max`.

A display, not a control: a thin recessed track that fills from the left in the accent colour, like a level lamp. It takes no focus and no input, and it makes no sound (only user sources sound). Set it from your own code.

```ts
import { createProgress } from 'tacto-ui';

const exporting = createProgress({ label: 'Exporting', value: 0 });
panel.append(exporting.el);
onExportProgress((fraction) => exporting.set(fraction * 100, { silent: true }));
```

| Option | Type | Default | |
|---|---|---|---|
| `value` | `number` | `min` | clamped to the range |
| `min`, `max` | `number` | `0`, `100` | |
| `indeterminate` | `boolean` | `false` | a segment runs along the track when the amount isn't known |
| `label` | `string` | `'Progress'` | accessible name |
| `disabled`, `className`, `onChange` | | | as every control (there is no `sound`) |

Extra API: `setIndeterminate(boolean)`. The fill eases to each new value in 350ms.

Element: a `div` with `role="progressbar"`, `aria-valuemin`, `aria-valuemax` and `aria-valuenow` (left off while indeterminate). Styling hooks: `data-state="running|complete|indeterminate"`; the fraction is on `--tacto-progress-p`. Set a width on the root to stretch it.
