# LCD (`createLcd`)

`createLcd(options): LcdControl` — value `string`.

A seven-segment readout behind grey glass: figures drawn as segments, with every unlit segment faintly visible behind the lit ones, as on a real liquid-crystal display. For times, counts and short codes; words belong on `createScreen`. A display: it takes no input and makes no sound.

```ts
import { createLcd } from 'tacto-ui';

const timer = createLcd({ tag: 'Timer', value: '05:00', digits: 4, size: 'lg' });
panel.append(timer.el);
timer.set('04:59', { silent: true });
```

| Option | Type | Default | |
|---|---|---|---|
| `value` | `string` | `''` | digits, `-`, `_`, space, `:` and `.`, and the letters seven segments can spell (`A b C c d E F H h L n o P r t U u`); anything else is a blank cell |
| `digits` | `number` | `0` | pads the value on the left with blank cells to this many figures, so the width holds still |
| `tag` | `string` | none | a small printed label on the glass |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | figure height 22, 36 or 58 px |
| `glass` | `'lcd' \| 'oled'` | `'lcd'` | grey reflective glass with dark figures, or black glass with light ones |
| `label` | `string` | the tag | accessible name; the value is appended |

Extra API: `setTag(text)`. `LCD_GLYPHS` is the segment map.

Element: a `div` with `role="img"` and the value in its `aria-label`. The figures are SVG, not a font, so the one-typeface rule holds. Styling hooks: `data-variant`, `data-size`; `--tacto-lcd-height` sets the figure height.
