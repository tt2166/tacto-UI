# Code input (`createOtpInput`)

`createOtpInput(options): OtpInputControl` — value `string`.

One-time-code slots: a row of recessed cells, one character each, with a blinking bar in the cell being typed. Underneath is a single real text field, so paste, the phone's code suggestion and a screen reader all work as for one field.

```ts
import { createOtpInput } from 'tacto-ui';

const code = createOtpInput({ label: 'Sign-in code', length: 6, onComplete: verify });
form.append(code.el);
```

| Option | Type | Default | |
|---|---|---|---|
| `length` | `number` | `6` | cells |
| `numeric` | `boolean` | `true` | digits only, with the numeric keypad; `false` takes letters and digits, in capitals |
| `value` | `string` | `''` | cleaned and cut to `length` |
| `onComplete` | `(code) => void` | | once, when the last cell fills |
| `label` | `string` | `'Code'` | the field's accessible name |
| `disabled`, `className`, `onChange`, `sound` | | | as every control |

Extra API: `field` (the `input`), `focus()`. `onChange` fires on each character, committed when the code completes. Styling hooks: `data-complete` on the root; each cell has `data-state="empty|active|filled"`.
