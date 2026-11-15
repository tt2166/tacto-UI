# Command palette (`createCommandPalette`)

`createCommandPalette(options): CommandPaletteControl` — a part.

A searchable list of commands in a dialog, typed into a line of black glass. Commands can be grouped.

```ts
import { createCommandPalette } from 'tacto-ui';

createCommandPalette({ hotkey: true, commands: [{ group: 'Transport', label: 'Play', hint: 'Space', onRun: play }] });
```

| Option | Type | Default | |
|---|---|---|---|
| `commands` | `ReadonlyArray<{ label, hint?, group?, onRun }>` | required | keep each group's commands together |
| `hotkey` | `boolean` | `false` | Ctrl or Cmd with K opens and closes it |
| `placeholder` | `string` | `'Type a command'` |  |
| `empty` | `string` | `'No command'` |  |

Extra API: `open()`, `close()`, `isOpen`. Up, Down and Enter; Escape closes.
