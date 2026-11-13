# Arc ruler

`createArcRuler(options): ArcRulerControl` — value: a number from `min` to `max`.

A ruler bent into a shallow arc, read like a meter. The scale is flush print (rule 6): a minor tick every `tickEvery`, a longer one every `midEvery`, a heavier numbered one every `majorEvery`, the figures turned to follow the arc. Below the ticks runs a recessed groove (shaded on its top wall, lit on its bottom lip), and an accent pointer stands in it at the value, lit on its left face, with a shadow that always falls down and to the right however far it swings. Press anywhere on the arc and the pointer glides there; drag and it follows the angle from the arc's centre.

```ts
import { createArcRuler } from 'tacto-ui';

const speed = createArcRuler({ label: 'Speed', min: 0, max: 400, value: 200, unit: 'rpm' });
panel.append(speed.el);
```

| Option | Type | Default | |
|---|---|---|---|
| `min`, `max` | `number` | `0`, `400` | |
| `value` | `number` | the middle | |
| `step` | `number` | `1` | the value snaps to it |
| `tickEvery`, `midEvery`, `majorEvery` | `number` | `10`, `50`, `100` | tick rhythm in value units; figures on the majors |
| `sweep` | `number` | `68` | the arc's angle in degrees |
| `unit` | `string` | `''` | appended to `aria-valuetext` |
| `format` | `(value) => string` | value and unit | `aria-valuetext` |
| `label` | `string` | `'Arc ruler'` | accessible name |
| `sound`, `disabled`, `className`, `onChange` | | | as every control |

Keys: arrows by `step`, Shift + arrows by `tickEvery`, Page Up and Down by `majorEvery`, Home and End. The wheel steps it. Element: `div` with `role="slider"` holding one SVG; it is 340px wide at the iOS size, scales with `--tacto-s` and never outgrows its container. Styling hooks: `data-dragging`.

Sound: `ruler-tick` on each tick passed and `ruler-major` on the numbered ones, pitched by value; `stop` at the ends; see `../sound.md`.
