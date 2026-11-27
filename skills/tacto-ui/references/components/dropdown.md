# Dropdown (`createDropdown`)

`createDropdown(options): DropdownControl` — value `string`, one of the items' values.

One keycap in the rocker stepper's pill cut, showing the chosen label and an engraved chevron. Pressed, the key stays down while the menu is open (darker face, the cut's shadow across it, the chevron turned up). The menu is a raised plate lit from the top-left that casts the library's raised shadow; the option under the pointer or the arrow keys takes a faint neutral wash, and the chosen one carries an engraved tick. No accent colour is used.

```ts
import { createDropdown } from 'tacto-ui';

const range = createDropdown({
  label: 'Range',
  items: [
    { value: 'day', label: 'Day' },
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
  ],
  value: 'week',
});
range.onChange((value) => showRange(value));
toolbar.append(range.el);
```

| Option | Type | Default | |
|---|---|---|---|
| `items` | `ReadonlyArray<{ value, label }>` | required | the options, in order |
| `value` | `string` | the first item | chosen value |
| `label` | `string` | `'Choose'` | accessible name; the key is announced as "label, chosen" |
| `sound`, `disabled`, `className`, `onChange` | | | as every control |

Extra API: `open()`, `close()`, `isOpen()`, `trigger` (the button), `menu` (the list).

The menu floats: it is a `popover="manual"` element in the browser's top layer, so a parent's `overflow: hidden`, transform or stacking never clips it. It opens 8px under the key, as wide as the key or wider, follows the key while the page scrolls, opens upward when there is no room below, and takes the control's size scale. It scrolls inside itself past 320px. In a browser without the Popover API it falls back to an absolutely placed list under the key, which a clipping parent can cut.

Element: a `div` with `role="group"`; the key is a `button` with `role="combobox"`, `aria-expanded` and `aria-activedescendant`; the menu is `role="listbox"` with `role="option"` rows. Focus stays on the key. Keyboard: Space/Enter open and choose, Arrow Up/Down open and move (wrapping), Home/End, a letter jumps to the first option starting with it, Escape or Tab close without choosing. A press outside, or the key losing focus, closes it.

Styling hooks: root `data-state="open|closed"` and `data-value`; key `data-state="open|idle"`; options `data-value`, `data-active`, `aria-selected`; menu `data-placement="bottom|top"`.

Sound: the stepper's simple click. `tap-down` on the press and a lighter `tap-up` on the release, on the key and on the option chosen; moving through the options is silent. Pass `sound: false` to mute it; see `../sound.md`.
