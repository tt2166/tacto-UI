# Menu (`createMenu`)

`createMenu(options): MenuControl` — a part.

A round key that opens a menu of actions. Items can be checkable, disabled, dangerous, or start a new group.

```ts
import { createMenu } from 'tacto-ui';

createMenu({ label: 'Track menu', items: [{ label: 'Rename', hint: 'R', onPick: rename }, { label: 'Loop', checked: true, onPick: setLoop }, { label: 'Delete', danger: true, rule: true, onPick: remove }] });
```

| Option | Type | Default | |
|---|---|---|---|
| `items` | `ReadonlyArray<MenuItem>` | required | `{ label, hint?, checked?, disabled?, danger?, rule?, onPick? }`; `checked` makes it a checkbox item and `onPick` receives the new state; `rule` draws a line above it |
| `label` | `string` | `'Menu'` | the key's name |
| `icon` | `string` | `three dots` | `KEY_ICONS` markup |
| `size` | `number` | `40` | the key's diameter |

Extra API: `open()`, `close()`, `isOpen`. Up, Down, Home and End move; Escape or a press outside closes. `createMenuList` is the list alone, for your own trigger.
