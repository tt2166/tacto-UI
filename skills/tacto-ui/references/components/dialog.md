# Dialog (`createDialog`)

`createDialog(options): DialogControl` — a part with `open()`, `close()` and `isOpen`.

A modal plate with a title, a line of text and one or two keys: a question that has to be answered, above all before something destructive. It is the browser's own `dialog`, so focus is trapped, Escape cancels and the page behind is inert.

```ts
import { createDialog } from 'tacto-ui';

const erase = createDialog({ title: 'Erase this pattern?', text: 'All 16 steps will be cleared.', confirm: 'Erase', onConfirm: clearPattern });
eraseKey.onChange(() => erase.open());
```

| Option | Type | Default | |
|---|---|---|---|
| `title` | `string` | required | the question, in a few words |
| `text` | `string` | none | the consequence |
| `content` | `HTMLElement` | none | controls of your own under the text |
| `confirm` | `string` | `'OK'` | the solid key; name the act (Erase, Send), not Yes |
| `cancel` | `string \| null` | `'Cancel'` | the plain key; `null` leaves it out |
| `onConfirm`, `onCancel` | `() => void` | | Escape and a press outside the plate count as cancel |
| `sound` | `boolean` | `true` | |

It appends itself to `document.body` on first `open()`. `destroy()` closes it and removes its keys.

`createAlertDialog(options)` is the same with `alert: true`: it is announced as an alert dialog and a press outside the plate does not dismiss it, so the question must be answered. Use it before anything that cannot be undone.
