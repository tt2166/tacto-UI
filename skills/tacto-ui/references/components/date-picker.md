# Date picker (`createDatePicker`)

`createDatePicker(options?): DatePickerControl` — value `string`, a day as `YYYY-MM-DD`.

A date field that opens a calendar beside it. Choosing a day closes it.

```ts
import { createDatePicker } from 'tacto-ui';

createDatePicker({ label: 'Session date', value: '2026-11-15' });
```

| Option | Type | Default | |
|---|---|---|---|
| `value, min, max, weekStart, locale` | | | as `createCalendar` |
| `label` | `string` | `'Date'` |  |

Extra API: `open()`, `close()`. Escape or a press outside closes it.
