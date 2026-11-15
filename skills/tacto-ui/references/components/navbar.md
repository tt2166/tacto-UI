# Navbar (`createNavbar`)

`createNavbar(options): NavbarControl` — value `string`, the current page.

A navigation bar on frosted acrylic: the product's mark, the pages each with a lamp that lights for the current one, and a slot for keys at the right.

```ts
import { createNavbar } from 'tacto-ui';

createNavbar({ brand: 'T-1', value: 'mix', items: [{ value: 'mix', label: 'Mix' }, { value: 'files', label: 'Files' }], actions: [menu.el] });
```

| Option | Type | Default | |
|---|---|---|---|
| `brand` | `string` | required | the device's own mark, never a real brand |
| `items` | `ReadonlyArray<{ value, label }>` | required |  |
| `value` | `string` | first item |  |
| `actions` | `ReadonlyArray<HTMLElement>` | none | keys at the right |
| `label, disabled, className, onChange, sound` | | | as every control |

The current link has `aria-current="page"` and `data-state="on"`. It stretches to its container.
