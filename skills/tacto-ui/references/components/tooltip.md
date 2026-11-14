# Tooltip (`createTooltip`)

`createTooltip(target, options): TooltipControl` — a part.

A small label on black glass that names a control which shows only a symbol. It appears after a short pause on mouse hover, at once on keyboard focus, and for a moment on a touch; Escape, a press or leaving hides it.

```ts
import { createKey, createTooltip, KEY_ICONS } from 'tacto-ui';

const repeat = createKey({ variant: 'round', label: 'Repeat', icon: KEY_ICONS.repeat });
createTooltip(repeat.el, { text: 'Repeat the loop' });
```

| Option | Type | Default | |
|---|---|---|---|
| `text` | `string` | required | a few words; never the only place a fact lives |
| `place` | `'top' \| 'bottom'` | `'top'` | flips below when there is no room above |
| `delay` | `number` | `350` | hover pause in ms |

Extra API: `setText(text)`, `show()`, `hide()`. While shown it is the target's `aria-describedby`. The control still needs its own `label`.
