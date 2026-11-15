# Toolbar (`createToolbar`)

`createToolbar(options): TactoPart` — a part.

A row of keys and toggles on one plate, in groups with a rule between. It is one tab stop: Left, Right, Home and End move inside it.

```ts
import { createToolbar } from 'tacto-ui';

createToolbar({ label: 'Editing', groups: [[undo.el, redo.el], [style.el], [share.el]] });
```

| Option | Type | Default | |
|---|---|---|---|
| `groups` | `ReadonlyArray<ReadonlyArray<HTMLElement>>` | required | the elements of controls you made |
| `label` | `string` | `'Tools'` |  |

Element: `role="toolbar"`.
