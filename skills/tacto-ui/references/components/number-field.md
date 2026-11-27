# Number field (`createNumberField`)

`createNumberField(options): NumberFieldControl` — value `number`.

A number you type, with a unit. `well` is a small LCD window cut into the plate (grey glass and dark figures in the light theme, black glass and light figures in the dark), for settings like an angle or a size. `display` drops the window and sets the figures large, to put inside a `createScreen` as its main readout: the screen's glass is the window.

```ts
import { createNumberField } from 'tacto-ui';

const length = createNumberField({ label: 'Part length', min: 10, max: 2400, step: 0.5, decimals: 1, unit: 'mm', value: 430 });
length.onChange((value) => plan(value));
```

| Option | Type | Default | |
|---|---|---|---|
| `value` | `number` | `min` | |
| `min`, `max` | `number` | `0`, `100` | typed values are clamped to these |
| `step` | `number` | `1` | values snap to it; the arrow keys move by it |
| `decimals` | `number` | `0` | |
| `unit` | `string` | none | small text after the figures |
| `variant` | `'well' \| 'display'` | `'well'` | |
| `format` | `(value) => string` | fixed decimals | what the field shows when not being edited |
| `label` | `string` | `'Number'` | accessible name |
| `sound`, `disabled`, `className`, `onChange` | | | as every control |

Extra API: `focus()`, `field` (the native input), `setRange(min, max)`.

Behaviour: a click or Tab focuses it with the whole number selected, so typing replaces it. Enter or leaving the field commits (clamped and snapped); Escape puts the old value back. Arrow Up/Down step it (Shift for ten steps), and so does the mouse wheel while it has focus. `onChange` fires once per commit, always `committed: true`. A `well` field is as wide as its widest value; a `display` field is as wide as what it shows.

Element: a native `input` with `role="spinbutton"` and `aria-valuenow`, `-min`, `-max` and `-text`. Styling hooks: `data-variant`, `data-editing`; `--tacto-number-field-size` sets the figure size (17px in a well, 56px on display).

Sound: as the input field, a muffled mechanical keyboard as you type, Enter deeper; the Up and Down arrows instead tick a `grain` at a pitch that climbs with the value. Pass `sound: false` to mute it; see `../sound.md`.
