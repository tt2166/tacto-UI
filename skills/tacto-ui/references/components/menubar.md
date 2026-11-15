# Menubar (`createMenubar`)

`createMenubar(options): MenubarControl` — a part.

A row of menus on one plate. Once one is open, moving over another title, or Left and Right, switches menus.

```ts
import { createMenubar } from 'tacto-ui';

createMenubar({ menus: [{ label: 'File', items: fileItems }, { label: 'View', items: [{ label: 'Grid', checked: true, onPick: setGrid }] }] });
```

| Option | Type | Default | |
|---|---|---|---|
| `menus` | `ReadonlyArray<{ label, items }>` | required | items as `createMenu` |
| `label` | `string` | `'Menu bar'` |  |

Roles: `menubar`, `menuitem`, `menu`. Down opens the focused title's menu.
