# Ruler

`createRuler` is a printed scale you slide under a fixed accent marker. Everything on it is flush print (rule 6): a minor tick every unit, a longer tick every `midEvery`, a numbered major tick every `majorEvery`. The marker never moves; the scale runs under it. Drag it left or right and it keeps gliding with the speed you let go at, slowing with friction until it stops or reaches an end. The ends fade into the surface. It is drawn on a canvas snapped to device pixels, and fills the width of its container (a `ResizeObserver` keeps it sharp); its height follows the size token (`--tacto-s`).

```ts
import { createRuler } from 'tacto-ui';

const length = createRuler({ label: 'Length', min: 0, max: 200, value: 50, unit: 'mm', onChange: (v, d) => d.committed && apply(v) });
toolbar.append(length.el);
```

| Option | Type | Default | |
|---|---|---|---|
| `min`, `max` | `number` | `0`, `200` | value range |
| `step` | `number` | `1` | arrow-key step (Shift: ×10) |
| `decimals` | `number` | `1` | how the value is reported |
| `unit` | `string` | `''` | appended to `aria-valuetext` |
| `majorEvery`, `midEvery` | `number` | `10`, `5` | tick rhythm, in units |
| `value` | `number` | a quarter of the range | |
| `label` | `string` | `'Ruler'` | `aria-label` |
| `format` | `(value) => string` | `value.toFixed(decimals) + unit` | `aria-valuetext` |
| `disabled`, `className`, `onChange` | | | as every control |

The value is continuous (not snapped); round it in `onChange` if you need whole units. Control: `value`, `set`, `setDisabled`, `onChange`, `destroy`, plus `redraw()`.

Events: `onChange` and `tacto-change`. During a drag and the glide `committed` is `false`; `true` when the glide stops, on a key or wheel step, and on `set`. Keys: arrows, Shift + arrows, PageUp/PageDown (one major), Home, End. Mouse wheel and trackpad scroll it. Role `slider`, horizontal.

Sound: `ruler-tick` on each step, `ruler-major` on major marks, pitched by value; a flick ticks down as the glide slows; `stop` at the ends. Pass `sound: false` to mute it; see `../sound.md`.
