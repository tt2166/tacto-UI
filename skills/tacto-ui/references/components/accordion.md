# Accordion (`createAccordion`)

`createAccordion(options): AccordionControl` — value `number`, the open section's index, or `-1` (`ACCORDION_CLOSED`).

Stacked sections behind keys, one open at a time. Each key is numbered, stays down while its section is open, and carries a lamp and a turning chevron. With one item it is a collapsible.

```ts
import { createAccordion } from 'tacto-ui';

settings.append(createAccordion({
  label: 'Settings',
  value: 0,
  items: [{ title: 'Sound', text: 'Every control has a voice.' }, { title: 'Light', content: lightControls }],
}).el);
```

| Option | Type | Default | |
|---|---|---|---|
| `items` | `ReadonlyArray<{ title, text?, content? }>` | required | `content` is an element of your own; `text` a paragraph |
| `value` | `number` | `-1` | the open section |
| `label`, `disabled`, `className`, `onChange`, `sound` | | | as every control |

Keys: Enter or Space toggles; Up, Down, Home and End move between keys. A closed panel is `inert`. Sound: `latch-on` opening, `latch-off` closing. Each item has `data-state="open|closed"`.
