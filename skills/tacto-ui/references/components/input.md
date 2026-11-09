# Input field

`createInput(options): InputControl` — value `string`.

A real `<input>` set in a shallow well cut into the panel: shaded on its top-left wall, lit on its bottom-right. Focus is quiet: the cut deepens, with a fine keyline and a faint neutral halo, and only the caret takes the accent colour. The field clears any page-level focus outline, so the well is the only focus mark. Text can be selected and pasted as in any field.

| Option | Type | Default | |
|---|---|---|---|
| `value` | `string` | `''` | the text |
| `placeholder` | `string` | none | |
| `type` | `'text' \| 'email' \| 'search' \| 'url' \| 'tel' \| 'number'` | `'text'` | |
| `name`, `maxLength` | | | passed to the input |
| `label` | `string` | `'Text'` | accessible name |
| `sound`, `disabled`, `className`, `onChange` | | | as every control |

Extra: `focus()`, and `field`, the `HTMLInputElement`, for form wiring.

`onChange` fires on every edit with `committed: false`, and with `committed: true` when the field commits (Enter or blur after a change). The source is `'keyboard'`.

It is 240 px wide by default; set `width` on `.tacto-input` to change it. The text is 16 px so iOS does not zoom the page on focus; keep it at 16 px or more.

Sound: a faint `grain` tick on each character typed (a little lower for Backspace and Delete), and a `tap-down` on Enter. Pass `sound: false` to mute it; see `../sound.md`.
