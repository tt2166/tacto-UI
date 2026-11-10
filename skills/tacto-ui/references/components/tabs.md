# Tabs (`createTabs`)

`createTabs(options): TabsControl` — value `string`, one of the items' values.

The rocker stepper laid on its side: hard-edged keycaps in one pill cut, split by 2px seams where the cut shows through. Every key has the stepper's crisp lit top-left line and shaded bottom-right line. The selected key is plainly down: its face is two shades darker than its neighbours, the cut's shadow falls deep across it from the top-left with a lit line along its far edges, and its label drops a pixel, goes semibold and takes the full text colour while the others stay muted. Each key reserves the semibold width, so nothing shifts when the selection moves. No accent colour is used.

```ts
import { createTabs } from 'tacto-ui';

const tabs = createTabs({
  label: 'Project',
  items: [
    { value: 'parts', label: 'Parts', panel: partsPanel },
    { value: 'cuts', label: 'Cuts', panel: cutsPanel },
    { value: 'notes', label: 'Notes', panel: notesPanel },
  ],
  value: 'parts',
});
header.append(tabs.el);
```

| Option | Type | Default | |
|---|---|---|---|
| `items` | `ReadonlyArray<{ value, label, panel? }>` | required | the tabs, in order |
| `value` | `string` | the first item | selected tab |
| `label` | `string` | `'Tabs'` | accessible name of the tab list |
| `sound`, `disabled`, `className`, `onChange` | | | as every control |

Panels: give an item a `panel` element and the control shows it only while its tab is selected (`hidden` on the rest), and sets `role="tabpanel"`, `aria-labelledby` and the tab's `aria-controls`; a panel with no id gets one. You place the panels in the page yourself. Leave `panel` out to switch content from `onChange` instead.

Element: a `div` with `role="tablist"`; each tab is a `button` with `role="tab"` and `aria-selected`. Only the selected tab is in the tab order; Arrow Left/Right move and select, wrapping at the ends, and Home/End go to the first and last. Extra API: `tabs` (the buttons). Keys share the width equally and a long label is cut with an ellipsis; set a width on the root to stretch the row.

Styling hooks: keys carry `data-value` and `data-state="selected|idle"`; the root carries `data-value`.

Sound: the stepper's simple click. `tap-down` on the press and a lighter `tap-up` on the release, also when the arrow keys move the selection. Pass `sound: false` to mute it; see `../sound.md`.
