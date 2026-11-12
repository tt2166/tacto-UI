# Well knob (`createWellKnob`)

`createWellKnob(options): WellKnobControl` — value: a number from `min` to `max`.

A knurled knob standing in a round well, made in the joystick's style. The well is the joystick's: a keyline ring cut into the plate, shaded under its top-left lip and lit on its lower-right edge. A fine engraved line crosses the well behind the knob; it lies level at the middle of the range and turns with the knob, so it shows where the knob is set. The knob has a knurled side and a domed white top, and throws a long shadow down-right. Turning it turns the knurling and the line; the top's light and the shadow stay put. It suits a main value: a tempo, a menu, a master level.

It handles a drag like the volume knob, through the same shared code (`knob/pull-turn.ts`):
- Pull left or right to turn it down or up; `pullRange` pixels covers the whole range.
- Draw a circle round it and it follows your hand.
- Click on its edge and it glides there.

```ts
import { createWellKnob } from 'tacto-ui';

const tempo = createWellKnob({ label: 'Tempo', min: 60, max: 180, value: 112, format: (bpm) => `${bpm} BPM` });
device.add(createPanel({ content: tempo, inset: 4 }));
```

| Option | Type | Default | |
|---|---|---|---|
| `min`, `max` | `number` | `0`, `100` | |
| `value` | `number` | the middle | |
| `step` | `number` | `1` | |
| `pullRange` | `number` | `200` | pixels of sideways pull for the whole range |
| `size` | `number` | `132` | diameter of the well in pixels; the knob is 54% of it |
| `format` | `(value) => string` | the rounded value | `aria-valuetext` |
| `label` | `string` | `'Knob'` | accessible name |
| `sound`, `disabled`, `className`, `onChange` | | | as every control |

Keyboard: arrows step, Shift steps four times as far, Home and End go to the ends. Styling hooks: `data-dragging`, `data-turning`, `--tacto-well-knob-size`; the angle is on `--a`.

Sound: the `grain` tick across the travel, as the volume knob. Pass `sound: false` to mute it; see `../sound.md`.
