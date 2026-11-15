# Breadcrumb (`createBreadcrumb`)

`createBreadcrumb(options): BreadcrumbControl` — a part.

A page path as a menu trail on black glass. Every step but the last is a button; the last is where you are.

```ts
import { createBreadcrumb } from 'tacto-ui';

createBreadcrumb({ items: [{ label: 'Projects' }, { label: 'Offcut' }, { label: 'Takes' }], onPick: (item, index) => go(index) });
```

| Option | Type | Default | |
|---|---|---|---|
| `items` | `ReadonlyArray<{ label, value? }>` | required | in order; the last is the current page |
| `onPick` | `(item, index) => void` |  | a step was pressed |
| `label` | `string` | `'Path'` | the `nav`'s name |
| `sound` | `boolean` | `true` |  |

Extra API: `setItems(items)`. The current step has `aria-current="page"`.
