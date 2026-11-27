# Joystick (`createJoystick`)

`createJoystick(options): JoystickControl` — value `{ x, y }`, each from −1 to 1 (right and up are positive), kept inside the unit circle.

A controller thumbstick drawn in 3D. It stands in a shallow round well in the plate's own colour, ringed by a keyline, shaded under its top-left lip and lit along the lower-right. The stick has a stem, a cylindrical side and a thumb with a concave dip. Pushing it rotates the stem, side and thumb in 3D about points above the plate, so the thumb swings towards the edge of the well with its side showing behind it, while the dip and the well's shading shift a little. Its light follows the tilt: the thumb brightens as it turns towards the top-left light and darkens as it turns away, and its shadow lengthens. It springs back on release, the tilt and the light easing together. Dragging leans it: the cap's top travels further than its base, so the stick reads as tilting. It carries no lamp. By default it springs back to the centre on release.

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

Styling hooks: the tilt is on `--tacto-joystick-x` and `--tacto-joystick-y` (−1 to 1, y down), how much the thumb faces the light on `--tacto-joystick-light` (0 to 1), and the most it tips on `--tacto-joystick-tilt` (default 22deg). All three are registered custom properties, so the spring back is one transition on the root.
