# Pagination (`createPagination`)

`createPagination(options): PaginationControl` — value `number`, the page from 1.

Page keys in a recessed tray: previous, next, the first and last page, the pages round the current one, and an ellipsis where pages are skipped. The current key stays down, in the accent colour.

```ts
import { createPagination } from 'tacto-ui';

createPagination({ pages: 12, value: 4 });
```

| Option | Type | Default | |
|---|---|---|---|
| `pages` | `number` | required |  |
| `value` | `number` | `1` |  |
| `siblings` | `number` | `1` | pages shown each side of the current one |

Extra API: `setPages(pages)`, `pageSteps(page, pages, siblings)`. The current key has `aria-current="page"`.
