# Rocker stepper (`createRockerStepper`)

The up/down switch: two stacked hard-edged keycaps in the rocker's pill cut, split by a 2px seam where the cut shows through. Each key has a crisp lit top-left line and a crisp shaded bottom-right line with an engraved chevron; pressed, it moves straight down (flatter edges, a hair smaller) in 70ms and comes back in 160ms. Each press steps the value once; holding repeats after 420ms, every 90ms.

```ts
import { createRockerStepper } from 'tacto-ui';

const octave = createRockerStepper({ label: 'Octave', min: -3, max: 3, value: 0 });
octave.onChange((value) => setOctave(value));
panel.append(octave.el);
```

| Option | Type | Default | |
|---|---|---|---|
| `min`, `max`, `step` | `number` | `0`, `10`, `1` | value is clamped and snapped |
| `value` | `number` | middle of the range | |
| `format` | `(value) => string` | `String` | used in the keys' spoken labels ("Up, 5") |
| `label` | `string` | `'Up/down switch'` | group name |
| `disabled`, `className`, `onChange` | | | |

Extra API: `increment()`, `decrement()`, `up`, `down` (the two buttons). Keyboard: `role="group"`; Space/Enter press the focused key (repeat while held), Arrow Up/Down step and move focus to that key.
Events: `tacto-change` per step (`source: 'pointer' | 'keyboard' | 'api'`). Styling hooks: keys carry `data-key="up|down"` and `data-state="pressed|idle"`; root `data-state="min|mid|max"`.

Sound: a simple click like an old iPod button. `tap-down` on the press (0.7 semitones up for up or plus, down for down or minus) and on each repeat and arrow key, pitched by the value; `stop` once at the end of the range; a lighter `tap-up` on the release. Pass `sound: false` to mute it; see `../sound.md`.
