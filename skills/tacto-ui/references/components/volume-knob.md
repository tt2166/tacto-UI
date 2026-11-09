# Volume knob

`createVolumeKnob(options): VolumeKnobControl`. A two-tier domed knob (a base and a cap, each with a crisp outer edge and an inner bevel) with a printed 270° arc that fills with the accent and an accent dot on the cap.

## Behaviour
One gesture at a time:
- Click: the dot glides to the angle you clicked (the bottom gap snaps to the nearer end).
- Straight pull left or right: changes linearly, `pullRange` screen px (default 200) for the full range. Up and down are ignored.
- Curve round the knob: once the path keeps bending the same way it sweeps round the centre, the knob turns with the pointer, replayed from the gesture's start so nothing jumps.
- Release is caught wherever it happens (window, blur, hidden tab), so the knob never keeps following the mouse.
- Keys: arrows 2% (10% with Shift), Home/End.

## Lighting
Only the dot turns, so the dome's shading is drawn once on still layers (`.tacto-dome__*`, shared with the Encoder in `knob/knob.css`).

## Usage
```ts
import { createVolumeKnob } from 'tacto-ui';
const volume = createVolumeKnob({ value: 40, onChange: (v) => player.volume = v / 100 });
panel.append(volume.el);
```

| Option | Type | Default |
|---|---|---|
| `value` | `number` | `min` |
| `min`, `max`, `step` | `number` | `0`, `100`, `1` |
| `pullRange` | `number` (px) | `200` |
| `format` | `(value) => string` | `` `${v} %` `` (`aria-valuetext`) |
| `label`, `disabled`, `className`, `onChange` | | |

States: `[data-dragging]`, `[data-turning]`, `[data-gliding]`. Needs `knob/knob.css` and `volume-knob/volume-knob.css`.

Sound: `grain` at 31 points along the arc, pitched by value; `stop` at 0 and 100; keys tick on every press. A click that makes it glide ticks along the glide and lands with a slightly firmer tick. Pass `sound: false` to mute it; see `../sound.md`.
