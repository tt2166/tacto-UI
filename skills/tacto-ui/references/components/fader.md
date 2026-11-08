# Fader

`createFader` is a horizontal slider built as a physical fader: a flat printed track that fills with the accent, and a cap you slide along it. Three caps share one behaviour. `dish` is a round 34px cap with a concave dish in its middle (the dished key's dish), which throws the layered raised shadow. `grip` is a wide pillowed cap with five raised ribs and the long grip-handle shadow. `level` sits in the slide switch's deep cut: a 34px raised knob with a sunk accent dot, a flat grey/accent level line in the floor of the cut, and a printed tick scale beneath. Light comes from the top-left: caps are lit on their top-left edges and cast down-right; the tracks are flush print with no light or shadow. Pressing the cap grabs it where you touched it; pressing the track jumps the cap there and keeps following the pointer. The cap position is continuous while dragging, the value snaps to `step`, and the cap eases onto the snapped value on release.

```ts
import { createFader } from 'tacto-ui';

const volume = createFader({
  variant: 'grip',
  label: 'Volume',
  min: 0,
  max: 100,
  value: 55,
  onChange: (value, { committed }) => { if (committed) save(value); },
});
panel.append(volume.el);
volume.set(70);
```

| Option | Type | Default | |
|---|---|---|---|
| `variant` | `'dish' \| 'grip' \| 'level'` | `'dish'` | the cap and track build |
| `min`, `max` | `number` | `0`, `100` | value range |
| `step` | `number` | `1` | the value snaps to this |
| `keyStep` | `number` | `max(step, range / 50)` | arrow-key step; Shift and PageUp/PageDown move a tenth of the range |
| `value` | `number` | middle of the range | |
| `label` | `string` | `'Fader'` | `aria-label` |
| `format` | `(value) => string` | the number | `aria-valuetext` |
| `disabled`, `className`, `onChange` | | | as every control |

Sizes: `dish` 279 × 40px, `grip` 230 × 40px, `level` 230 × 40px plus the tick scale 10px below (inside 58px). Scale them with `.tacto-scale` or a transform.

Control: `value`, `set(value, { silent })`, `setDisabled`, `onChange`, `destroy`, plus `fraction()` (0 to 1, where the cap is drawn). `FADER_GEOMETRY` holds each variant's travel, centre and grab point in px.

Events: `onChange(value, { source, committed })` and a bubbling `tacto-change` event. While dragging, `committed` is `false`; release, keys and `set` send `committed: true`. Keys: arrows, Shift + arrows, PageUp/PageDown, Home, End. Role `slider`, horizontal.

Sound: `fader-touch` when a finger lands on the cap. `detent` at the centre notch (`dish`, `grip`) or at each of the 11 marks (`level`), pitched by value. `stop` at either end. Each key step plays a `detent`. The slide itself is silent. Pass `sound: false` to mute it; see `../sound.md`.
