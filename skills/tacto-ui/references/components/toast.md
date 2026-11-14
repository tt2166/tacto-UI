# Toast (`notify`)

`notify(text, options?): () => void` — shows a message and returns a function that dismisses it.

A short message on black glass that rises at the bottom of the page and leaves by itself: the answer to something the user just did (Saved, Copied, Erased). There is one toast region per page, made on first use; at most three messages show at once.

```ts
import { notify } from 'tacto-ui';

notify('Saved take 3', { tone: 'success' });
notify('Pattern erased', { action: { text: 'Undo', onPress: restore } });
```

| Option | Type | Default | |
|---|---|---|---|
| `tone` | `'neutral' \| 'accent' \| 'success' \| 'warning' \| 'info'` | `'neutral'` | lamp colour |
| `ms` | `number` | `3200` | how long it stays |
| `action` | `{ text, onPress }` | none | one key on the message; pressing it runs `onPress` and dismisses |
| `sound` | `boolean` | `true` | the action key's press |

The message itself is silent (only user sources sound). The region is `aria-live="polite"`. Do not use a toast for an error the user must act on: that is an alert or a dialog.
