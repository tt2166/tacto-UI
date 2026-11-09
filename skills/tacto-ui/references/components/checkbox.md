# Checkbox

`createCheckbox(options): CheckboxControl` — value `boolean`.

A small square cap in a shallow well. Unchecked, the cap stands proud and casts a shadow down and to the right. Checked, it latches down (a smaller shadow) and an accent check mark draws itself across the face.

| Option | Type | Default | |
|---|---|---|---|
| `value` | `boolean` | `false` | checked |
| `text` | `string` | none | a visible label beside the box; the whole row is the hit target |
| `label` | `string` | `text` or `'Checkbox'` | accessible name |
| `sound`, `disabled`, `className`, `onChange` | | | as every control |

Extra: `toggle()`.

Element: a `button` with `role="checkbox"` and `aria-checked`. Space and Enter toggle it.

Sound: a simple click, like the steppers. `tap-down` on the press and a lighter `tap-up` on the release. Pass `sound: false` to mute it; see `../sound.md`.
