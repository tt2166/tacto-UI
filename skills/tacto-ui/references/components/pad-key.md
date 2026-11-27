# Pad key (`createPadKey`)

`createPadKey(options): PadKeyControl` — value: `true` while held (momentary) or while latched.

A square sampler pad. The keycap sits in a thin keybed rim, lit from the top left with a long soft shadow falling down and to the right, and presses like the raised lamp key: the cap draws in on itself (scale .985) as its long shadow collapses to a tight one, quick going down and easing back up; latched, it rests part way. Its legend is a numeral in the top-left corner with an optional small glyph under it, a short word in the middle, or one large sign. A caption row above the key can hold an LED and a word; the LED is the app's to light.

```ts
import { createPadKey, PAD_KEY_GLYPHS } from 'tacto-ui';

const seven = createPadKey({ text: '7', caption: 'Level', lamp: true });
const bank = createPadKey({ text: 'A', glyph: PAD_KEY_GLYPHS.star, finish: 'grey', lamp: true, caption: '' });
const record = createPadKey({ legend: 'centre', text: 'Record', finish: 'accent', mode: 'latching' });
const plus = createPadKey({ legend: 'sign', text: '+' });
seven.onChange((down) => seven.setLit(down));
```

| Option | Type | Default | |
|---|---|---|---|
| `text` | `string` | | the legend |
| `glyph` | `string` | | SVG markup in a 12 × 12 box, stroked in the legend colour; `PAD_KEY_GLYPHS` has `star`, `undo`, `up`, `down`, `dot` |
| `legend` | `'corner' \| 'centre' \| 'sign'` | `'corner'` | numeral top left, small capitals centred, or one large character |
| `finish` | `'plate' \| 'ink' \| 'grey' \| 'accent'` | `'plate'` | cap colour, as `createKey`: plate is the light keycap with an ink legend |
| `caption` | `string` | | a word above the key; `''` keeps the row empty so keys line up |
| `lamp` | `boolean` | `false` | an LED at the start of the caption row |
| `lit` | `boolean` | `false` | LED lit at start |
| `mode` | `'momentary' \| 'latching'` | `'momentary'` | |
| `size` | `number` | `52` | the side of the key in pixels |
| `label` | `string` | `text` | accessible name |
| `onPress`, `sound`, `disabled`, `className`, `onChange`, `value` | | | as `createKey` |

Methods: `setLit(lit)`, `setCaption(text)`, `presses()`; `button` is the element. Element: a `span` wrapping a `button` (`aria-pressed` when latching). Styling hooks: `data-variant` (the legend style), `data-finish`, `data-down`, `data-state`, `data-captioned`; the size on `--tacto-pad-key-size`. In a device, put it in a panel (`inset: 0`) so it scales with the device; added straight to a slot it takes 60% of the cell.

Sound: `key-down` and `key-up`, or the latch pair when latching, as `createKey`; see `../sound.md`.
