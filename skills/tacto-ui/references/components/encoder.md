# Encoder (endless knob)

`createEncoder(options): EncoderControl`. The Volume knob's dome with no scale and a dished finger dimple, as on a hi-fi with an endless encoder. The knob spins forever; the value it sets stops at `min` and `max`.

## Behaviour
- Drag round the centre: every `degreesPerStep` (default 3°) of turn is one step.
- Wheel: `wheelDegrees` (6°) a notch. Arrows: `keyDegrees` (6°, ×5 with Shift), eased out over 200ms.
- `set(value, { animate: true })` turns the knob by the difference.
- `control.angle` is the knob's total turn in degrees.

## Lighting
The dimple uses the Dished key's tokens (`--tacto-dish`, `--tacto-dish-edge`). It is round, so it is counter-rotated by `-var(--a)` inside the turning rotor: its concave shading stays true to the top-left light at any angle.

## Usage
```ts
import { createEncoder } from 'tacto-ui';
const enc = createEncoder({ value: 40, min: 0, max: 100, degreesPerStep: 3 });
```

| Option | Type | Default |
|---|---|---|
| `value` | `number` | `min + 40%` |
| `min`, `max` | `number` | `0`, `100` |
| `degreesPerStep` | `number` | `3` |
| `keyDegrees`, `wheelDegrees` | `number` | `6`, `6` |
| `format` | `(value) => string` | `String` |
| `label`, `disabled`, `className`, `onChange` | | |

Needs `knob/knob.css` and `encoder/encoder.css`.

Sound: the volume knob's feel. `grain` at up to 31 points across `min`…`max`, pitched by value, and `stop` when the count reaches `min` or `max`. Pass `sound: false` to mute it; see `../sound.md`.
