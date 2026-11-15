# Toggle group (`createToggleGroup`)

`createToggleGroup(options): ToggleGroupControl` — value `ReadonlyArray<string>`, the keys held down.

Keys joined in one tray that latch: one at a time, or several with `multiple`. Each has a lamp bar. For choosing between views use `createTabs`; this is for settings that are on or off.

```ts
import { createToggleGroup } from 'tacto-ui';

createToggleGroup({ label: 'Style', multiple: true, value: ['b'], items: [{ value: 'b', label: 'B' }, { value: 'i', label: 'I' }] });
```

| Option | Type | Default | |
|---|---|---|---|
| `items` | `ReadonlyArray<{ value, label, icon? }>` | required | `icon` is `KEY_ICONS` markup; the label is still the accessible name |
| `multiple` | `boolean` | `false` |  |
| `value` | `ReadonlyArray<string>` | `[]` |  |

Left and Right move between keys. Sound: `latch-on`, `latch-off`.
