# Button (`createButton`)

`createButton(options): ButtonControl` — value `boolean`, true while the button is held down.

A text button: one keycap in the rocker stepper's pill cut, as wide as its label. Pressed, it moves straight down in 70ms (the cut's shadow shows on its face, the label drops a pixel) and comes back in 160ms. `plain` is the body-coloured key. `solid` is the one main action in a group: a key in the accent colour, lit from the top-left like the others, with its label in `--tacto-on-accent` (white, or a dark green on the green accent, where white would be too faint).

```ts
import { createButton } from 'tacto-ui';

const save = createButton({ text: 'Save project', variant: 'solid', onPress: () => saveProject() });
toolbar.append(save.el);
```

| Option | Type | Default | |
|---|---|---|---|
| `text` | `string` | required | the label on the key |
| `variant` | `'plain' \| 'solid'` | `'plain'` | |
| `type` | `'button' \| 'submit' \| 'reset'` | `'button'` | the native button type, for forms |
| `icon` | `string` | none | SVG markup on a 26×26 grid, drawn in the label's colour before the text |
| `onPress` | `(presses) => void` | | called once per completed press |
| `label` | `string` | the text | accessible name, when it should differ from the text |
| `sound`, `disabled`, `className`, `onChange` | | | as every control |

Extra API: `button` (the native element), `presses()`, `setText(text)`. `onChange` reports the key going down (`committed: false`) and coming up (`committed: true`); use `onPress` for the action. A press that leaves the key or loses focus releases without counting.

Element: a `span` wrapping a native `button`; Space and Enter press it. Styling hooks: root `data-variant` and `data-state="down|up"`.

Sound: the stepper's simple click, `tap-down` on the press and a lighter `tap-up` on the release. Pass `sound: false` to mute it; see `../sound.md`.
