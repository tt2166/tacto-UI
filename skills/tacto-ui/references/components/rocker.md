# Rocker (`createRocker`)

A single-gang rocker switch in a cut drawn by rule 12 (keyline, flat bevel ring, recess ring). The paddle rocks on a pivot across its middle and has a rounded nose at each end: off, the bottom nose tips into the well and reads as a dark band turning away from the light; on, the top nose faces up into the light as a pale band with a bright crest where it rolls into the face, the face tips slightly away from the light and greys a touch, and the printed dot (flush, unlit) turns accent. `variant: 'square'` gives keycap-style concentric corners on the same paddle, lighting and motion.

```ts
import { createRocker } from 'tacto-ui';

const power = createRocker({ label: 'Power', variant: 'square' });
power.onChange((on) => setPower(on));
panel.append(power.el);
```

| Option | Type | Default | |
|---|---|---|---|
| `variant` | `'round' \| 'square'` | `'round'` | pill or keycap corners |
| `value` | `boolean` | `false` | |
| `label` | `string` | `'Rocker switch'` | accessible name of the paddle |
| `disabled`, `className`, `onChange` | | | as every control |

Extra API: `toggle()`, `paddle` (the `role="switch"` button). Keyboard on the paddle: Space/Enter toggle, Arrow Up turns on, Arrow Down turns off.
Events: `tacto-change` on the root. Styling hooks: root `data-state="on|off"`, `data-variant`.

Sound: timed to the paddle, which moves on release. Nothing plays on the press. On release a light `switch-leave` plays as the paddle starts to rock, and `button-down` when it seats, 251 ms into its 0.32 s rock (`landingDelay` with `ROCK_LANDING_FRACTION`). Arrow keys do the same; `toggle()` and `set()` are silent. Pass `sound: false` to mute it; see `../sound.md`.
