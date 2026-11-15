# Combobox (`createCombobox`)

`createCombobox(options): ComboboxControl` — value `string`, the chosen item, or `''`.

A text field that filters a list of options as you type. For a short fixed list use `createDropdown`.

```ts
import { createCombobox } from 'tacto-ui';

createCombobox({ label: 'Scale', placeholder: 'Scale', items: [{ value: 'dorian', label: 'Dorian' }] });
```

| Option | Type | Default | |
|---|---|---|---|
| `items` | `ReadonlyArray<{ value, label }>` | required |  |
| `value` | `string` | `''` |  |
| `placeholder` | `string` | `'Search'` |  |
| `empty` | `string` | `'No match'` | shown when nothing matches |

Up and Down move, Enter chooses, Escape closes; leaving the field restores the chosen label. Extra API: `field`.
