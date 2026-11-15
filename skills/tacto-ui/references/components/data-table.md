# Data table (`createDataTable`)

`createDataTable(options): DataTableControl` — value `number`, the selected row's index, or `-1` (`NO_ROW`).

Rows on a raised plate with one chosen row, sortable columns, status badges and a menu per row.

```ts
import { createDataTable } from 'tacto-ui';

createDataTable({ label: 'Samples', columns: [{ key: 'name', label: 'Name', sortable: true }, { key: 'state', label: 'State' }], rows: [{ name: 'Kick', state: { status: 'Ready', tone: 'success' } }], rowMenu: (row) => [{ label: 'Remove', danger: true, onPick: () => remove(row) }] });
```

| Option | Type | Default | |
|---|---|---|---|
| `columns` | `ReadonlyArray<{ key, label, align?, sortable? }>` | required | `align: 'end'` for figures |
| `rows` | `ReadonlyArray<Record<string, string \| number \| { status, tone? }>>` | required | a `{ status }` cell draws a badge |
| `rowMenu` | `(row, index) => ReadonlyArray<MenuItem>` | none | adds a menu key to each row |
| `value` | `number` | `-1` |  |

Extra API: `setRows(rows)`. Rows take focus: Up and Down move, Enter or Space selects. Sorted headings carry `aria-sort`. The value is the row's index in `rows`, whatever the sort.
