# Dial (gauge knob)

`createDial(options): DialControl`. A disc on a shallow plate with a tall flat blade across it, built like the Slide switch's knob (rim gradient, 1px-inset face, lit rim top-left), and an accent marker cut into the blade's tip. A degree scale round it: figures at chosen angles (default 0, 90, 180, −90) in Geist, short equal marks at every detent between. Value is the angle in degrees.

## Behaviour
Built on the Rotary: snaps to `step` (15°) detents live while dragging; press any mark or figure to glide there; arrows step one detent; Home/End go to the stops. Only the mark the blade sits on lights, in the accent (`lighting: 'selected-only'`); on a full circle ±180 share one mark.

## Lighting
The blade's gradients use `calc(var(--tacto-light-angle) - var(--a))` and its edges `--lx`/`--ly`, so its lit edge stays top-left at any angle. Its cast shadow is a drop-shadow filter on a still wrapper (`.tacto-dial__cast`), so it always falls lower-right across the disc.

## Usage
```ts
import { createDial } from 'tacto-ui';
const dial = createDial({ value: 0 });
const quarter = createDial({ min: -90, max: 90, step: 30, figures: [-90, 0, 90] });
```

| Option | Type | Default |
|---|---|---|
| `value` | `number` (deg) | `0` |
| `min`, `max` | `number` (deg) | `-180`, `180` |
| `step` | `number` (deg) | `15` |
| `figures` | `ReadonlyArray<number>` | `[0, 90, 180, -90]` |
| `figureText` | `(deg) => string` | `−90`, `180` |
| `format` | `(deg) => string` | `formatDegrees`: `+30°`, `−45°`, `180°` |
| `label`, `disabled`, `className`, `onChange` | | |

Also exports `formatDegrees`. Needs `knob/knob.css` and `dial/dial.css`.

Sound: the volume knob's feel. `grain` on every step (15 degrees by default), pitched by angle, and `stop` at the ends of a partial sweep. A click that makes it glide ticks along the glide and lands with a slightly firmer tick. Pass `sound: false` to mute it; see `../sound.md`.
