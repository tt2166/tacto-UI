# Code block (`createCodeBlock`)

`createCodeBlock(options): CodeBlockControl` — a part.

Code on black glass with a caption and a copy key. A small tokeniser (`tokenise`) sets keywords in the accent and steps strings, numbers and comments back in tone, so the one-accent rule holds; it is not a full highlighter. The glass sits in a plate that carries the caption and the copy key. Set in Geist, as everything is.

```ts
import { createCodeBlock } from 'tacto-ui';

createCodeBlock({ caption: 'TypeScript', code: source });
```

| Option | Type | Default | |
|---|---|---|---|
| `code` | `string` | required |  |
| `caption` | `string` | none | printed at the top, e.g. the language |
| `onCopy` | `(code) => void` |  | after the key is pressed; the code is also put on the clipboard |
| `label, sound` | | | as every control |

Extra API: `setCode(code)`. The code scrolls sideways; it never wraps.
