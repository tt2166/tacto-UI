# Thumbwheel

`createThumbwheel` is a detented thumbwheel: a satin plastic cylinder turning in a crisp cut slot, seen straight on. It is drawn on a canvas one device-pixel row at a time as real geometry: the face shows the arc ±55° of a cylinder, ribs are raised bars every 8px at the centre, so they bunch up towards the slot ends on their own and the body darkens as it curves away. A rib's top face is lit along its top edge and shaded along its bottom (the grip fader's bevel); the side of a rib that faces away from the centre line comes into view above the centre lit, below it in shadow. The slot follows rule 12 (keyline inside a bevel ring) and the cut's top-left lip casts onto the wheel. One value step is one rib: drag up or down and it follows your finger along the cylinder's surface, then settles onto the nearest detent with a short ease-out.

```ts
import { createThumbwheel } from 'tacto-ui';

const zoom = createThumbwheel({ label: 'Zoom', min: 0, max: 100, value: 50, onChange: (v) => setZoom(v) });
sidebar.append(zoom.el);
```

| Option | Type | Default | |
|---|---|---|---|
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | `horizontal` lays the wheel on its side: the axle runs up and down, ribs stand upright, and dragging right turns the value up |
| `min`, `max` | `number` | `0`, `100` | whole numbers; one per rib |
| `value` | `number` | middle | |
| `label` | `string` | `'Thumbwheel'` | `aria-label` |
| `format` | `(value) => string` | the number | `aria-valuetext` |
| `disabled`, `className`, `onChange` | | | as every control |

Size: 36 × 130px, or 130 × 36px horizontal. Lying on its side the lighting holds: the ribs left of centre show their lit side walls, those right of centre their shaded ones, each rib's top face is lit on its left edge, and the slot's long cast falls from its left lip (`--tacto-cast-deep-side`) where the vertical wheel's falls from its top lip (`--tacto-cast-deep`). In both, the half of the cylinder turned toward the light (top, or left) stays brighter and the far half darkens more. Colours come from the tokens (`--tacto-grey-150`, `--tacto-grey-300`, `--tacto-highlight`, `--tacto-shadow-rgb`, `--tacto-shadow-k`); the canvas redraws on `setTheme`/`setAccent`/`setSize`, on a change to `data-tacto-theme`, `data-tacto-accent` or `data-tacto-size` on `<html>`, and on resize. Call `redraw()` after changing tokens any other way.

Events: `onChange` and `tacto-change`; `committed` is `true` once the wheel has settled on a detent. Pointer drag along the wheel, mouse wheel (and horizontal scroll when horizontal), arrows (Shift for 10), PageUp/PageDown, Home, End. Role `slider`, with `aria-orientation` and `data-variant` set to the orientation.

Sound: the knobs' tick, a touch lower (`wheel`, built on the same grain character), once each time a rib passes the centre, including while it settles, pitched by value; `stop` at the ends. Pass `sound: false` to mute it; see `../sound.md`.
