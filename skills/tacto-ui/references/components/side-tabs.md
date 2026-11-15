# Side tabs (`createSideTabs`)

`createSideTabs(options): SideTabsControl` — value `string`.

Tabs down the left of a panel, like index tabs on a folder: the current one joins the page, the others sit back in the recess.

```ts
import { createSideTabs } from 'tacto-ui';

createSideTabs({ label: 'Settings', items: [{ value: 'sound', label: 'Sound', text: '…' }, { value: 'light', label: 'Light', panel: lightControls }] });
```

| Option | Type | Default | |
|---|---|---|---|
| `items` | `ReadonlyArray<{ value, label, text?, panel? }>` | required | `panel` is your own element |
| `value` | `string` | first item |  |

Up, Down, Home and End move and choose. Roles: `tablist` (vertical), `tab`, `tabpanel`.
