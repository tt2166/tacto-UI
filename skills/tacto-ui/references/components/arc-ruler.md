# Arc ruler

`createArcRuler(options): ArcRulerControl` — value: a number from `min` to `max`, continuous like the ruler's.

The ruler bent into an arc. The accent marker stays fixed at the top and the printed scale spins under it: a minor tick every unit, a longer one every `midEvery`, a numbered major tick every `majorEvery`, each tick pointing at the arc's centre and every figure turned to follow the curve. It is flush print like the ruler (rule 6), fading out along the curve towards both ends (drawn per tick, so the fade follows the arc rather than a straight mask). Drag sideways to spin it, flick it and it glides to a stop; it takes the same options, keys, wheel and sound as `createRuler`.

```ts
import { createArcRuler } from 'tacto-ui';

const angle = createArcRuler({ label: 'Angle', min: 0, max: 360, value: 90, unit: '°' });
panel.append(angle.el);
```

| Option | Type | Default | |
|---|---|---|---|
| `min`, `max` | `number` | `0`, `200` | value range |
| `step` | `number` | `1` | arrow-key step (Shift: ×10) |
| `decimals` | `number` | `1` | how the value is reported |
| `unit` | `string` | `''` | appended to `aria-valuetext` |
| `majorEvery`, `midEvery` | `number` | `10`, `5` | tick rhythm, in units |
| `value` | `number` | a quarter of the range | |
| `label` | `string` | `'Arc ruler'` | accessible name |
| `format` | `(value) => string` | `value.toFixed(decimals) + unit` | `aria-valuetext` |
| `sound`, `disabled`, `className`, `onChange` | | | as every control |

Size: 340px wide at the iOS size, scaling with `--tacto-s` and never wider than its container, at an aspect ratio of 2.6 to 1. Control: `value`, `set`, `setDisabled`, `onChange`, `destroy`, plus `redraw()`. Events: `committed` is `false` during a drag and the glide, `true` when it stops, on a key or wheel step, and on `set`. Styling hooks: `data-dragging`.

Sound: `ruler-tick` on each unit, `ruler-major` on major marks, pitched by value; a flick ticks down as the glide slows; `stop` at the ends; see `../sound.md`.
