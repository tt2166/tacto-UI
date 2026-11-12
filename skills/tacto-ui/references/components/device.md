# Device (`createDevice`)

`createDevice(options): DeviceControl` — a layout part, not a value control: `{ el, destroy }` plus the grid API. Read `../devices.md` for how to lay a device out.

The back panel of a piece of hardware: a raised chassis lit from the top-left that casts a long shadow, a dark bezel cut into it, and a grid of square cells in the bezel. Parts sit in whole cells with the bezel floor showing in the gaps.

```ts
import { createDevice, createPanel } from 'tacto-ui';

const device = createDevice({ columns: 5, fit: true, label: 'Sampler' });
device.add(createPanel({ text: 'Sampler', textStyle: 'title' }), { span: [5, 1] });
host.append(device.el);
```

| Option | Type | Default | |
|---|---|---|---|
| `columns` | `number` | required | cells across |
| `rows` | `number` | as needed | fix the number of rows; unused cells show the bezel floor |
| `cell` | `number` | `96` | cell size in pixels (the largest size when `fit` is on); least 40 |
| `width` | `number` | none | the device's whole width in pixels, chassis included, instead of `cell`: the cell is worked out from it (the largest width when `fit` is on) |
| `fit` | `boolean` | `false` | fill the container's width up to `cell`, shrinking the cell below it |
| `finish` | `'moulded' \| 'flat'` | `'moulded'` | `flat` is a flatter, product-graphic look: softer shadows on every part, no sheen on the plates, a plain chassis and borderless panels, and flat screens: no glare or inner shadow on the glass, and a segment bar drawn in the screen's own ink with no accent: solid ink parts with their sizes in the glass colour, a part that won't fit as a pale ink tint, the offcut still hatched, and an alert readout in plain ink. Number fields are flat too: a keyline with no inner shadow, which turns to solid ink while the field is being typed in |
| `seams` | `boolean` | `true` | `false` removes the dark seams and bezel and the panels' own faces, so the parts sit on one unbroken body (a handheld, a remote). Parts still take whole cells |
| `theme` | `'light' \| 'dark'` | the page's | fix the device's theme |
| `slots` | `ReadonlyArray<{ part, span?, at? }>` | none | parts to add at creation, in order |
| `label` | `string` | `'Device'` | accessible name of the group |
| `className` | `string` | | |

API: `add(part, { span?: [across, down], at?: [column, row], fitHeight?: true })`, `remove(part)`, `setCell(px)`, `grid` (the grid element), `columns`, `cell`, `destroy()`. A part is anything with `el` and `destroy` (a panel, a screen, any control) or a plain element. Without `at`, parts flow left to right, top to bottom. `fitHeight` (with `at`) makes that part's row as tall as its content instead of a whole cell, for a screen that should hug what it shows; it is the one exception to whole cells.

Sizing: the seam between cells (1.5px), the bezel round them (2px), rim (11px), radii that nest (chassis 20px, bezel 9px, grid 7px, so each corner is the one outside it less the gap between; panels are 5px), radii and engraved text all scale with the cell (`--tacto-device-s` is `cell / 96`; `--tacto-device-cell` is the cell). The device's width is `cell × (columns + ((columns − 1) × 1.5 + 26) / 96)`.

Element: `div.tacto-device` with `role="group"` > `__chassis` > `__bezel` > `__grid`; each added part gets the class `tacto-device__slot`. Styling hooks: `data-fit`, `data-tacto-theme`.

Sound: none. A device is not a user source.
