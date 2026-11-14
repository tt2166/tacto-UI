# Alert (`createAlert`)

`createAlert(options): AlertControl` — a part, no value.

A printed notice on a raised plate with a status lamp: a title, and an optional line under it. It stays on the page; for a message that leaves by itself use `notify`.

```ts
import { createAlert } from 'tacto-ui';

form.prepend(createAlert({ title: 'Firmware 2.1 is ready', text: 'Restart the device to finish.', tone: 'info' }).el);
```

| Option | Type | Default | |
|---|---|---|---|
| `title` | `string` | required | |
| `text` | `string` | none | one or two sentences |
| `tone` | `'info' \| 'success' \| 'warning' \| 'danger'` | `'info'` | lamp colour; `warning` and `danger` are announced at once (`role="alert"`), the others politely (`role="status"`) |

Extra API: `setText(title, text?)`, `setTone(tone)`. Its text can be selected.
