# Joystick (`createJoystick`)

`createJoystick(options): JoystickControl` — value `{ x, y }`, each from −1 to 1 (right and up are positive), kept inside the unit circle.

A controller thumbstick: a round opening in the plate, a little wider than the stick, with the stick's darker side showing as an even band round its cap. Almost all of the cap's top is one deep concave dish, shaded on its top-left inner wall and lit on its lower-right, inside a thin bright rim. Leaning it slides the stick a few pixels within the opening and the dish a little further, with its shadow thrown down-right. Dragging leans it: the cap's top travels further than its base, so the stick reads as tilting. It carries no lamp. By default it springs back to the centre on release.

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

Size: 132 × 132, with 26px of travel. Styling hooks: `data-state="leaning|rest"`, `data-dragging`; the position is on `--tacto-joystick-x` and `--tacto-joystick-y`.

Sound: the knobs' `grain` tick as the lean crosses each of seven steps, `stop` at the rim, and a soft `stop` timed to the cap landing when it springs back. Pass `sound: false` to mute it; see `../sound.md`.
