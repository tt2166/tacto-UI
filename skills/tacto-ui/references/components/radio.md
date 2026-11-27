# Radio group

`createRadioGroup(options): RadioGroupControl` — value `string`, one of the items' values.

A row (or column) of round caps in shallow wells. The selected cap latches down and its lamp lights in the accent colour; the others stand proud with a small unlit dot.

| Option | Type | Default | |
|---|---|---|---|
| `items` | `ReadonlyArray<{ value, label }>` | required | the options, in order |
| `value` | `string` | the first item | selected value |
| `orientation` | `'row' \| 'column'` | `'row'` | layout |
| `label` | `string` | `'Options'` | accessible name of the group |
| `sound`, `disabled`, `className`, `onChange` | | | as every control |

Element: a `div` with `role="radiogroup"`; each option is a `button` with `role="radio"`. Only the selected option is in the tab order, and the arrow keys move and select, wrapping at the ends.

Sound: a simple click. `tap-down` on the press and a lighter `tap-up` on the release, also when the arrow keys move the selection. Pass `sound: false` to mute it; see `../sound.md`.
