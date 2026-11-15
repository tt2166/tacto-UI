# Calendar (`createCalendar`)

`createCalendar(options?): CalendarControl` — value `string`, a day as `YYYY-MM-DD`.

A month of day keys under a small LCD that names the month, with a key each side to step it, like setting a watch's date. The chosen day stays down in the accent colour; today has a dot.

```ts
import { createCalendar } from 'tacto-ui';

createCalendar({ value: '2026-11-15', min: '2026-01-01' });
```

| Option | Type | Default | |
|---|---|---|---|
| `value` | `string` | today |  |
| `min, max` | `string` | none | days outside are disabled |
| `weekStart` | `number` | `1` | 0 is Sunday |
| `locale` | `string` | `the browser's` | for month and day names |

Arrow keys move by day and week, Page Up and Down by month, Enter chooses. Extra API: `focusDay()`, `isoDay(date)`, `dayFromIso(text)`.
