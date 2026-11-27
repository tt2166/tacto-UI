# Text area (`createTextarea`)

`createTextarea(options): TextareaControl` — value `string`.

The input field's display, several lines tall: a real `<textarea>` behind a sunken window of grey LCD glass, with the same focus (the window sinks deeper and the caret takes the accent colour; a ring only when reached with Tab) and a thin scrollbar in the print colour. It does not resize by hand; set `rows`, or a width on the root.

```ts
import { createTextarea } from 'tacto-ui';

const notes = createTextarea({ label: 'Notes', placeholder: 'Notes for the cut list', rows: 4 });
notes.onChange((text, { committed }) => { if (committed) saveNotes(text); });
form.append(notes.el);
```

| Option | Type | Default | |
|---|---|---|---|
| `value` | `string` | `''` | |
| `placeholder` | `string` | none | |
| `rows` | `number` | `3` | visible lines |
| `glass` | `'lcd' \| 'oled'` | `'lcd'` | as the input field |
| `name`, `maxLength` | | | passed to the field |
| `label` | `string` | `'Text'` | accessible name |
| `sound`, `disabled`, `className`, `onChange` | | | as every control |

Extra API: `focus()`, `field` (the native element). `onChange` fires on every keystroke with `committed: false` and once with `committed: true` when the field loses focus after a change.

Sound: as the input field, a muffled mechanical keyboard: each key's thock on the way down and its top-out on the way up, Space and Enter deeper. Pass `sound: false` to mute it; see `../sound.md`.
