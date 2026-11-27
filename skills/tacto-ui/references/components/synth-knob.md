# Synth knob

`createSynthKnob(options): SynthKnobControl`. A skirted, fluted pot in Davies-style proportions (skirt about 1.45× the cap): a shallow conical skirt with an accent line printed from cap to edge, a cap whose 36 rounded flutes show from above only as a scalloped rim (a CSS mask), and a broad flat top with a fine chamfer. A 0–10 scale round it, a tick and a figure at each step; ticks up to the value darken.

## Behaviour
Built on the Rotary, continuous over 300°: drag round, press the scale to glide there, arrows 2% (10% with Shift), Home/End. The value is rounded to `decimals` (1).

## Lighting
Only the flutes and the skirt line turn. The cap's shadow is a drop-shadow filter on a still wrapper round the flutes, so it follows the scalloped outline and always falls lower-right. The flute band's light (`.tacto-synth__cap-light`) and the top are still layers above it.

## Usage
```ts
import { createSynthKnob } from 'tacto-ui';
const cutoff = createSynthKnob({ value: 6, onChange: (v) => synth.cutoff(v) });
const pan = createSynthKnob({ min: -5, max: 5, marks: 11, decimals: 0 });
```

| Option | Type | Default |
|---|---|---|
| `value` | `number` | `min + 60%` |
| `min`, `max` | `number` | `0`, `10` |
| `marks` | `number` | `11` (ticks and figures, ends included) |
| `decimals` | `number` | `1` |
| `sweep` | `number` (deg) | `300` |
| `figureText` | `(value) => string` | the number |
| `format` | `(value) => string` | `value.toFixed(decimals)` |
| `label`, `disabled`, `className`, `onChange` | | |

Needs `knob/knob.css` and `synth-knob/synth-knob.css`.

Sound: the volume knob's feel. `grain` at 31 points across the sweep, pitched by value, and `stop` at the ends. A click that makes it glide ticks along the glide and lands with a slightly firmer tick. Pass `sound: false` to mute it; see `../sound.md`.
