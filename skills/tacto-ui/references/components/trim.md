# Trim (`createTrim`)

`createTrim(options): TrimControl` — value: a number from `min` to `max`.

A small knob made like a raised key's cap, to sit in rows: one per channel, one row per setting. It has the same outer rim, inner ring and face, lit top-left with the same shadow down-right, and the slide switch's red keyhole sunk into its face. The keyhole turns through 270° to show the setting. The cap and its lighting stay still, so the light always comes from the top-left.

It handles a drag the way the volume knob does, through the same shared code (`knob/pull-turn.ts`):
- Pull left or right to turn it down or up; `pullRange` pixels covers the whole range.
- Draw a circle round it and it switches to turning, following your hand.
- Click on its edge and it glides to that point.
- While it is being dragged the cap sits a little lower.

```ts
import { createTrim } from 'tacto-ui';

const decay = createTrim({ label: 'Snare decay', min: 20, max: 200, value: 100, size: 44 });
device.add(createPanel({ content: decay, inset: 5 }));
```

| Option | Type | Default | |
|---|---|---|---|
| `min`, `max` | `number` | `0`, `100` | |
| `value` | `number` | the middle | |
| `step` | `number` | `1` | |
| `pullRange` | `number` | `160` | pixels of sideways pull for the whole range |
| `finish` | `'accent' \| 'ink' \| 'plate'` | `'accent'` | the keyhole's colour: red, dark grey, or faint ink |
| `body` | `'plate' \| 'ink' \| 'accent'` | `'plate'` | the cap's colour: white, the text colour, or the accent |
| `index` | `'keyhole' \| 'line'` | `'keyhole'` | `line`: a short accent line at the cap's edge in place of the keyhole |
| `mark` | `boolean` | `true` | `false` hides the keyhole |
| `size` | `number` | `40` | diameter in pixels |
| `format` | `(value) => string` | the rounded value | `aria-valuetext` |
| `label` | `string` | `'Trim'` | accessible name |
| `sound`, `disabled`, `className`, `onChange` | | | as every control |

Keyboard: arrows step by one `step` (or a fiftieth of the range, whichever is larger), Shift steps four times as far, Home and End go to the ends. Styling hooks: `data-variant`, `data-dragging`, `data-turning`, `data-gliding`, `--tacto-trim-size`; the angle is on `--a`.

Sound: the `grain` tick across the travel, as the volume knob. Pass `sound: false` to mute it; see `../sound.md`.
