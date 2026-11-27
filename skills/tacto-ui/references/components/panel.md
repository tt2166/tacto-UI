# Panel (`createPanel`)

`createPanel(options): PanelControl` — a layout part: `{ el, destroy }` plus a few methods. Made for a device's grid (`../devices.md`), where its size comes from its span.

One plate of a device's face, lit from the top-left with a fine lit line on its top-left edges and a shaded one on its bottom-right. It comes three ways: blank (no options), engraved with text, or holding one control, which it centres and scales to fit.

```ts
import { createPanel, createRocker } from 'tacto-ui';

createPanel();
createPanel({ text: 'Model T-1', textStyle: 'title', tone: 2 });
createPanel({ content: createRocker({ label: 'Drive' }), text: 'Drive' });
createPanel({ content: fader, text: 'Level', textPlace: 'left', textTurned: true });
```

| Option | Type | Default | |
|---|---|---|---|
| `content` | a control, a part or an element | none | the one thing the plate holds |
| `text` | `string` | none | engraved text |
| `textPlace` | `'center' \| 'top' \| 'bottom' \| 'left' \| 'right'` | `'bottom'` with content, `'center'` without | where the text sits; `top` sets it in the top-left corner, like a label printed above a control |
| `textStyle` | `'label' \| 'title'` | `'label'` | small spaced capitals in the label face, or a larger semibold name |
| `textTurned` | `boolean` | `false` | run the text up the plate, bottom to top |
| `aside` | a part or an element | none | sits at the right end of the label's row, opposite the text: a small number field showing the control's exact value, say, so it can be typed. It keeps the label's 11px margin from the right edge, and a number field there is sized to the row (15px figures) |
| `tone` | `1 \| 2 \| 3 \| 4 \| 5` | body colour | plate shade, darkest to lightest in the theme |
| `fit` | `number \| 'auto' \| 'fill'` | `'auto'` | `'auto'` scales the content to fit, never above natural size; a number is a fixed scale; `'fill'` stretches the content across the plate (less `inset`) at its natural height, for controls that read best wide: a dropdown, a horizontal thumbwheel, a ruler, tabs, a button |
| `inset` | `number` | `9` | margin kept round the content, in pixels at a 96px cell |
| `label` | `string` | none | accessible name; makes the panel a `role="group"` |
| `className` | `string` | | |

API: `stage` (the element the content is centred in), `setText(text)`, `setTone(tone)`, `refit()` (the panel refits itself when it or its content changes size; call this only after changing the content by hand), `destroy()` (also destroys its content).

The plate's colour is on `--tacto-plate`, from the shared tone tokens `--tacto-tone-1` to `--tacto-tone-5` (keys use the same ones). The content's scale is on `--tacto-panel-fit`.

The label and `aside` share a row (`tacto-panel__head`) at the top or bottom of the plate.

Styling hooks: `data-variant="plate|blank"`, `data-tone`, `data-text-place`, `data-text-style`, `data-text-turned`.

Sound: none.
