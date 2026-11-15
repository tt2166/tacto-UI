# Fieldset (`createFieldset`)

`createFieldset(options): FieldsetControl` — a part.

A labelled group of controls inside a hairline frame, the legend printed in the line. It is the browser's `fieldset`, so disabling it disables everything inside.

```ts
import { createFieldset } from 'tacto-ui';

createFieldset({ legend: 'Output', content: [limiter.el, mono.el], hint: 'Applies to this device.' });
```

| Option | Type | Default | |
|---|---|---|---|
| `legend` | `string` | required | printed in capitals |
| `content` | `ReadonlyArray<HTMLElement>` | none | the controls, laid in a wrapping row |
| `hint` | `string` | none | a line under them |
| `disabled` | `boolean` | `false` |  |

Extra API: `body`, `setDisabled(boolean)`.
