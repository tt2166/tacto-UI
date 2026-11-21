# Input field

`createInput(options): InputControl` — value `string`.

A real `<input>` drawn as a small one-line display: a strip of glass (black OLED by default, or the grey LCD) set in a raised bezel, with near-white print and a faint reflection from the top-left light, like the `screen` component. Focus wakes the glass: the print brightens and the glass lifts a shade, and the caret takes the accent colour. An accent ring round the bezel appears only when the field was reached with Tab, never after a click, even while typing. Text can be selected and pasted as in any field.

| Option | Type | Default | |
|---|---|---|---|
| `value` | `string` | `''` | the text |
| `placeholder` | `string` | none | |
| `type` | `'text' \| 'email' \| 'search' \| 'url' \| 'tel' \| 'number'` | `'text'` | |
| `glass` | `'oled' \| 'lcd'` | `'oled'` | the display's glass: black with near-white print, or grey with dark print; set on `data-variant` |
| `name`, `maxLength` | | | passed to the input |
| `label` | `string` | `'Text'` | accessible name |
| `sound`, `disabled`, `className`, `onChange` | | | as every control |

Extra: `focus()`, and `field`, the `HTMLInputElement`, for form wiring.

`onChange` fires on every edit with `committed: false`, and with `committed: true` when the field commits (Enter or blur after a change). The source is `'keyboard'`.

It is 240 px wide and 54 px tall (a 44 px glass in a 5 px bezel) by default; set `width` on `.tacto-input` to change it. The text is 16 px so iOS does not zoom the page on focus; keep it at 16 px or more.

Sound: a faint `grain` tick on each character typed (a little lower for Backspace and Delete), and a `tap-down` on Enter. Pass `sound: false` to mute it; see `../sound.md`.
