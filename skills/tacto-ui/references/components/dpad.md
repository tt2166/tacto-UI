# Direction pad (`createDpad`)

`createDpad(options): DpadControl` — value `'up' | 'down' | 'left' | 'right' | null`; `null` is at rest.

A one-piece moulded cross seated in a cross-shaped cut. Its top and left edges catch the light and its bottom and right edges shade, with a small dimple at the hub and a short shadow thrown down-right. Pressing an arm rocks the whole cross that way, about seven degrees, and it springs level on release. Sliding a held finger from one arm to the next rocks it over without letting go.

```ts
import { createDpad } from 'tacto-ui';

const pad = createDpad({ label: 'Move' });
pad.onChange((direction, { committed }) => { if (direction) step(direction); if (committed) stop(); });
device.add(createPanel({ content: pad, inset: 18 }), { span: [2, 2] });
```

| Option | Type | Default | |
|---|---|---|---|
| `value` | `DpadValue` | `null` | |
| `finish` | `'plate' \| 'ink' \| 'accent'` | `'plate'` | the cross's colour: the body colour, the text colour, or the accent |
| `size` | `number` | `132` | width and height in pixels |
| `label` | `string` | `'Direction pad'` | accessible name |
| `sound`, `disabled`, `className`, `onChange` | | | as every control |

Extra API: `press(direction)` and `release()` rock it from code without sound (to mirror a game's own key handling, say).

Events: `onChange` fires uncommitted with the direction each time it rocks, and committed with `null` when it is let go.

Keyboard: focus it and hold an arrow key; the last arrow held wins, and releasing the last one lets it go. Element: `div` with `role="group"` and `aria-roledescription="direction pad"`.

Styling hooks: `data-state="rest|up|down|left|right"`, `data-variant="ink|accent"`; sizes follow `--tacto-dpad-size`, and the tilt is on `--tacto-dpad-tx` and `--tacto-dpad-ty`.

Sound: `key-down` as it rocks, pitched a little by direction, and `key-up` on release. Pass `sound: false` to mute it; see `../sound.md`.
