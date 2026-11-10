# Text area (`createTextarea`)

`createTextarea(options): TextareaControl` — value `string`.

The input field's well, several lines tall: a real `<textarea>` in a shallow cut, with the same quiet focus (the cut deepens with a faint neutral halo; only the caret takes the accent colour). It does not resize by hand; set `rows`, or a width on the root.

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
| `name`, `maxLength` | | | passed to the field |
| `label` | `string` | `'Text'` | accessible name |
| `sound`, `disabled`, `className`, `onChange` | | | as every control |

Extra API: `focus()`, `field` (the native element). `onChange` fires on every keystroke with `committed: false` and once with `committed: true` when the field loses focus after a change.

Sound: as the input field, a soft `grain` tick per key (lower for delete) and `tap-down` on Enter. Pass `sound: false` to mute it; see `../sound.md`.
