# Avatar (`createAvatar`)

`createAvatar(options): AvatarControl` — a part (`el`, `destroy`), no value.

Initials on a dark dot-matrix disc, for a person or account in a list, a feed or a header. Never a photo, and never a real person's likeness.

```ts
import { createAvatar } from 'tacto-ui';

row.prepend(createAvatar({ name: 'Low Tide', size: 40 }).el);
```

| Option | Type | Default | |
|---|---|---|---|
| `name` | `string` | required | the accessible name; initials are taken from its first two words |
| `initials` | `string` | from `name` | override the printed letters |
| `size` | `number` | `40` | diameter in pixels |

Extra API: `setName(name, initials?)`, `initialsOf(name)`.

Element: a `span` with `role="img"`. `--tacto-avatar-size` sets the diameter.
