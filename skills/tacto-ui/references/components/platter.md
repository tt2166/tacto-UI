# Platter (`createPlatter`)

`createPlatter(options): PlatterControl` — value: the angle it has turned, in degrees, without wrapping (two turns is 720).

A large flat disc printed on the body: a thin cut ring, a fine line across it and up to two small printed marks, all turning together, round a raised grey hub with three pins. The hub's shadow sits on a layer that does not turn, so it always falls down-right. A motor can spin it: it eases up to speed and coasts down when stopped. Grab it and it stops under your finger, follows your hand round the centre and picks up again when you let go, like a turntable.

```ts
import { createPlatter } from 'tacto-ui';

const platter = createPlatter({ label: 'Platter', rpm: 20, marks: ['96 / 24', '3 ⦿ M'] });
platter.spin(true);
platter.onChange((angle, { source }) => { if (source !== 'api') scrubBy(angle); });
device.add(createPanel({ content: platter, inset: 6 }), { span: [4, 3] });
```

| Option | Type | Default | |
|---|---|---|---|
| `value` | `number` | `0` | starting angle |
| `size` | `number` | `220` | diameter in pixels |
| `rpm` | `number` | `33` | motor speed |
| `marks` | `string[]` | none | up to two small labels printed on the disc |
| `format` | `(degrees) => string` | `'123°'` | `aria-valuetext` (a time, say) |
| `label` | `string` | `'Platter'` | accessible name |
| `sound`, `disabled`, `className`, `onChange` | | | as every control |

Extra API: `spin(running)`, `setRpm(rpm)`, `isSpinning()`.

Events: the motor emits `source: 'api'` uncommitted changes every frame it turns; a hand or the keyboard emits `pointer` or `keyboard`, committed on release. Compare successive values to get how far it was turned.

Keyboard: arrow keys turn it 15° at a time. Element: `div` with `role="slider"`.

Styling hooks: `data-state="rest|spinning|held"`, `data-dragging`; the angle is on `--tacto-platter-angle`, the size on `--tacto-platter-size`.

Sound: the `grain` tick every 12° turned by hand; the motor is silent. Pass `sound: false` to mute it; see `../sound.md`.
