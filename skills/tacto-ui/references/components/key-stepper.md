# Key stepper (`createKeyStepper`)

Plus and minus keys: two round raised keys (the slide switch's knob build: rim gradient, a face 1px inside, lit top-left rim, shaded lower-right, layered throw) standing in one stadium-shaped cut set at 45°. The cut is drawn on the diagonal rather than rotated, with the shared `tacto-well-slide` SVG filter, so its shading still follows the one top-left light. Pressing scales a key to .97 and draws its throw in; holding repeats after 420ms, every 90ms.

```ts
import { createKeyStepper } from 'tacto-ui';

const zoom = createKeyStepper({ label: 'Zoom', min: 1, max: 8, value: 4 });
zoom.onChange((value) => view.setZoom(value));
panel.append(zoom.el);
```

| Option | Type | Default | |
|---|---|---|---|
| `min`, `max`, `step` | `number` | `0`, `10`, `1` | |
| `value` | `number` | middle of the range | |
| `orientation` | `'diagonal' \| 'horizontal'` | `'diagonal'` | `horizontal` lays the cut flat, minus on the left and plus on the right (100 × 56) |
| `showValue` | `boolean` | `false` | horizontal only: lengthens the cut (150 × 56) and prints the value on its floor between the keys. A horizontal stepper given another width (a panel with `fit: 'fill'`) stretches its cut to that width, with the keys seated in its rounded ends |
| `keyText` | `[string, string]` | none | legends for the minus and plus keys in place of − and +, which also become their accessible names: `['B', 'A']` makes a pair of game buttons |
| `finish` | `'plate' \| 'ink'` | `'plate'` | `ink` makes both keys the text colour with light legends, like the function keys elsewhere |
| `format` | `(value) => string` | `String` | the printed value, and used in "Minus, 5" / "Plus, 5" |
| `label` | `string` | `'Minus and plus keys'` | group name |
| `disabled`, `className`, `onChange` | | | |

Extra API: `increment()`, `decrement()`, `minus`, `plus`. Needs the shared SVG filters (`ensureFilters()` is called for you). Keyboard: Space/Enter on a key; Arrow Up/Right and Down/Left step and move focus.
Events: `tacto-change` per step. Styling hooks: `data-key="minus|plus"`, `data-state="pressed|idle"` on keys.

Sound: a simple click like an old iPod button. `tap-down` on the press (0.7 semitones up for up or plus, down for down or minus) and on each repeat and arrow key, pitched by the value; `stop` once at the end of the range; a lighter `tap-up` on the release. Pass `sound: false` to mute it; see `../sound.md`.
