# Function key (`createFunctionKey`)

`createFunctionKey(options): FunctionKeyControl` — value: `true` while held (momentary) or while latched.

A rectangular key with its second function printed underneath. A raised rounded cap sits over a flat strip, both on one keybed backing: the cap carries the main word and casts its shadow onto the strip, the strip carries the shifted word. Only the cap moves when pressed. Without `subText` it is the cap alone, a short bar key.

```ts
import { createFunctionKey } from 'tacto-ui';

const main = createFunctionKey({ text: 'Main', subText: 'Commit', strip: 'accent' });
const sample = createFunctionKey({ text: 'Sample', subText: 'Chop', finish: 'accent', strip: 'plate' });
const shift = createFunctionKey({ text: 'Shift', finish: 'grey', mode: 'latching' });
```

| Option | Type | Default | |
|---|---|---|---|
| `text` | `string` | | the word on the cap |
| `subText` | `string` | | the word on the strip; leave it out for a cap-only key |
| `finish` | `'plate' \| 'ink' \| 'grey' \| 'accent'` | `'plate'` | cap colour, the same tokens as `createKey` (`--tacto-key-plate`, `--tacto-key-on-plate`) |
| `strip` | `'grey' \| 'plate' \| 'ink' \| 'accent'` | `'grey'` | strip colour |
| `mode` | `'momentary' \| 'latching'` | `'momentary'` | |
| `size` | `number` | `52` | width in pixels; the height follows |
| `label` | `string` | `text, subText` | accessible name |
| `onPress`, `sound`, `disabled`, `className`, `onChange`, `value` | | | as `createKey` |

Methods: `setText(text)`, `presses()`; `button` is the element. Styling hooks: `data-variant` (`split` or `cap`), `data-finish`, `data-strip`, `data-down`, `data-state`; the width on `--tacto-function-key-size`. In a device, put it in a panel so it scales with the device.

Sound: `key-down` and `key-up`, or the latch pair when latching; see `../sound.md`.
