# Joystick (`createJoystick`)

`createJoystick(options): JoystickControl` — value `{ x, y }`, each from −1 to 1 (right and up are positive), kept inside the unit circle.

A ball-top stick seen from above. A thin keyline ring marks its well in the plate; inside sits a dark ribbed rubber boot, and on it a ball lit from the top-left (a soft highlight on its upper left, shaded lower right) that throws a long shadow down-right because it stands high. Dragging leans it: the ball travels furthest, the neck under it half as far and the boot barely, so the three slide apart and the stick reads as tilting. There is no lamp. By default it springs back to the centre on release.

```ts
import { createJoystick } from 'tacto-ui';

const aim = createJoystick({ label: 'Aim' });
aim.onChange(({ x, y }, { committed }) => { pan(x, y); if (committed) settle(); });
device.add(createPanel({ content: aim }), { span: [2, 2] });
```

| Option | Type | Default | |
|---|---|---|---|
| `value` | `{ x, y }` | `{ x: 0, y: 0 }` | |
| `spring` | `boolean` | `true` | return to centre on release; `false` leaves the stick where it is put |
| `keyStep` | `number` | `0.25` | arrow-key step when `spring` is off |
| `format` | `(value) => string` | `x +0.00, y +0.00` | `aria-valuetext` |
| `label` | `string` | `'Joystick'` | accessible name |
| `sound`, `disabled`, `className`, `onChange` | | | as every control |

Extra API: `centre()`, `reach()` (how far it leans, 0 to 1).

Events: `onChange` fires uncommitted while it moves. With `spring`, release emits `{ x: 0, y: 0 }` committed; without, release commits where it stands.

Keyboard: with `spring`, holding arrow keys leans it fully that way (two for a diagonal) and letting go releases it; without, arrows nudge by `keyStep`. Home or Escape centre it. Element: `div` with `role="slider"`; `aria-valuenow` is the reach as a percentage and `aria-valuetext` gives both axes.

Size: 132 × 132, with 30px of travel. Styling hooks: `data-state="leaning|rest"`, `data-dragging`; the position is on `--tacto-joystick-x` and `--tacto-joystick-y`.

Sound: the knobs' `grain` tick as the lean crosses each of seven steps, `stop` at the rim, and a soft `stop` timed to the cap landing when it springs back. Pass `sound: false` to mute it; see `../sound.md`.
