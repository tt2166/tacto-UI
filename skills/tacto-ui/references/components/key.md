# Key

`createKey` is a hardware keycap standing in a dark keybed (rule 13). The bed is a softened recess shaded under its top-left lip, its corner concentric with the key's (bed corner = key corner + gap). The cap is bullnosed: its rounded edge is lit top-left and shaded bottom-right, and it casts down-right onto the bed. Pressing moves the cap straight down: the lit edge fades, the shaded edge tightens and the cap shrinks a hair, fast on the way down (70ms) and a little slower on the way up (160ms). Four builds share the 84px square footprint and corner:

- `raised`: a raised round cap on the key, built like the volume knob's cap (crisp rim, an inner bevel ring, a domed face, the dial-cap shadow) carrying a printed accent lamp. Latched on, its throw shortens and the lamp glows and pulses.
- `dished`: a concave dish in the key, its gradient the reverse of the face round it, with an engraved icon (a speaker by default, with `level` 0 to 3 showing its waves or a mute cross).
- `pill`: a tall key (2.05 × the width) carrying a raised flat pill, lit round its top-left and casting down-right; pressing draws both in. Its `text` is printed like a panel label, in tracked Geist capitals. Added straight to a device it becomes a long bar about a fifth of a cell in from its cells on every side, on a cell drawn like a panel; only the bar presses, and it springs back on release; with `finish: 'accent'` only the bar is accent, standing on the body-coloured cell with a crisp lit rim and a short down-right throw (`device.add(createKey({ variant: 'pill', finish: 'accent', text: 'Cut' }), { span: [4, 1] })`).
- `round`: the pill made round and set in the square key, with an engraved icon (repeat by default).
- `block`: a flat rectangular block with its icon or text printed on it and its front edge showing below, like a tape deck's transport keys. Pressed (or latched on) it drops most of the way down its edge. Added to a device it fills its cell, less a hairline gap each side. Print a red dot with `<circle class="tacto-key__dot" …/>` and a filled glyph with `class="tacto-key__solid"`.
- `split`: a block key with two printed halves, like a sampler's function keys: the upper half carries `text` on the key's finish (ink by default), the lower half carries `subText` on the plate, the key's second function. With `finish: 'accent'` the lower half is accent; with `'plate'` both halves are plate. It presses like a block key.

```ts
import { createKey, KEY_ICONS } from 'tacto-ui';

const record = createKey({ variant: 'raised', mode: 'latching', label: 'Record', onChange: (on) => setRecording(on) });
const volume = createKey({ variant: 'dished', label: 'Volume', level: 2, onPress: (n) => volume.setLevel(n % 4) });
const loop = createKey({ variant: 'round', label: 'Repeat', icon: KEY_ICONS.repeat });
keypad.append(record.el, volume.el, loop.el);
```

| Option | Type | Default | |
|---|---|---|---|
| `variant` | `'raised' \| 'dished' \| 'pill' \| 'round'` | `'raised'` | |
| `mode` | `'momentary' \| 'latching'` | `'momentary'` | momentary: `true` while held; latching: each press toggles (`aria-pressed`) |
| `icon` | `string` | per variant | SVG markup for a `0 0 26 26` viewBox; give strokes `class="tacto-key__ink"` to engrave them ; `KEY_ICONS` has `copy`, `phone`, `spark`, `rocket`, `verified`, `speaker`, `repeat`, `play`, `pause`, `stop`, `reset`, `plus`, `minus`, and an app set: `home`, `search`, `bell`, `mail`, `user`, `bookmark`, `heart`, `repost`, `reply`, `more`, `previous`, `next`, `compose`, `send`, `close`, `check`, `back`, `cart`, `star`, `list`, `image`, `clock`, `calendar`, `share`, `settings`. A `block` key given both `icon` and `text` prints them in a row, the icon first |
| `text` | `string` | none | one or two characters on the face instead of an icon, in light figures sized from the key |
| `align` | `'centre' \| 'start'` | `'centre'` | `block` keys: `start` sets the icon and text from the left edge, for a column of destination keys (a product's navigation). A latching one shows an accent bar on its left edge while it is on, and with `badge` its lamp lights only while cued |
| `bar` | `boolean` | `false` | `block` keys: an accent bar down the left edge while the key is on (the current place) |
| `badge` | `boolean` | `false` | `block` keys with `lamp`: the lamp moves to the top-right corner and lights only while cued (`setCue(true)`), never because the key is on, and is not drawn at all while unlit: a notification badge on a destination key. A latching block key that is on always shows its symbol in the full text colour |
| `lamp` | `boolean` | `false` | a small lamp at the top of the face: a dark hole that lights in the accent colour while the key is on (held, or latched). On a `raised` key with `text` or an `icon` this keeps the raised cap and adds the light above the mark |
| `tone` | `1 \| 2 \| 3 \| 4 \| 5` | body colour | mould the whole key in a plate tone, darkest to lightest, to match a device's panels |
| `finish` | `'plate' \| 'ink' \| 'accent' \| 'grey'` | `'plate'` | `ink` moulds the key in the text colour with its mark in the surface colour (a black key in the light theme, a white one in the dark); `accent` moulds it in the accent colour with its mark in `--tacto-on-accent`. On a `raised` key only the cap takes the finish, and on a `pill` key only the pill; the plate keeps the body or `tone` colour. Use `ink` for function keys and `accent` for the one main key |
| `shape` | `'circle' \| 'pill'` | `'circle'` | `raised` only: `pill` stretches the cap into a long rounded bar for a wide main action (`device.add(key, { span: [4, 1] })`). Its rim and ring are lit by the way each edge faces, as on a round cap: the left end and top edge catch the light, the bottom edge and right end fall into shade. Pressed, the bar also travels down a touch and its face dims, so a long key reads as moving |
| `plate` | `boolean` | `true` | `false` drops the square plate and keybed, leaving just the round cap at the full `size`: a button set straight into a panel. With `shape: 'pill'` it becomes a small capsule 1.9 × `size` wide, like a Select or Start button |
| `subText` | `string` | none | `split` keys: the lower half's legend |
| `legend` | `'centre' \| 'corner'` | `'centre'` | `corner` sets `text` large and light in the top-left of a `block` key, like a numeral pad |
| `caption` | `string` | none | `block` and `split` keys: a small label printed under the key in its cell, with the key's lamp (if `lamp`) as an LED beside it; the key shortens to make room |
| `level` | `number` | none | dished speaker icon: 0 mute, 1 to 3 waves |
| `size` | `number` | `84` | key width in px (the bed, corner and icons follow) |
| `label` | `string` | `'Key'` | `aria-label` of the button |
| `onPress` | `(presses) => void` | | after each completed press, with the running count |
| `value`, `disabled`, `className`, `onChange` | | | as every control |

Control: `value`, `set`, `setDisabled`, `onChange`, `destroy`, plus `button` (the focusable element), `presses()`, `setLevel(level)`, `setCue(on)` (rings the key's lamp to mark it as the current one in a sequence, the step being played; it needs `lamp: true`), `setText(text)` (changes the face text, and the spoken name when no `label` was given) and `setIcon(markup, label?)` (swaps the symbol, and the spoken name when a label is given: a Start key that becomes Pause while it runs).

In a device: add a key straight to the grid (`device.add(key, { span })`) and it becomes a grid part. It drops its own keybed and outline, fills its cells edge to edge with the bezel floor as its bed, takes the grid's corner radius, and sizes its cap, icon, text and lamp from the cell. `size` is ignored there. See `../devices.md`.

State attributes on `el`: `data-tone`, `data-finish`, `data-cue`, `data-variant`, `data-mode`, `data-state="on|off"`, `data-down` while held, `data-level`. Events: `onChange` and `tacto-change` (momentary: `true` uncommitted on press, `false` committed on release; latching: the new state, committed). Space and Enter press it like a pointer. A press dragged off the key is cancelled.

Sound: `key-down` on the press, `key-up` on the release. A latching key releases with `latch-on` when it catches and `latch-off` when it lets go. Pass `sound: false` to mute it; see `../sound.md`.
