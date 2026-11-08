# Mode switch (`createModeSwitch`)

A row of latching transport keys, like a Walkman's, set in the slide switch's cut and seen from a little above. Each raised key shows its top (the plus/minus key's rim and face, an engraved icon, a Geist Mono uppercase label and a lamp) and its shaded front wall below, and throws a layered shadow; the tops stand up out of the cut. Exactly one key is down: its top drops straight down over its front (the foot never moves), it takes the held look (flatter edges, scale .97, throw drawn in), its label darkens and its lamp strikes bright then settles to an accent glow. A press dips in 60ms; release springs back with a little overshoot.

```ts
import { createModeSwitch, MODE_ICONS } from 'tacto-ui';

const tool = createModeSwitch({
  label: 'Tool',
  value: 'saw',
  items: [
    { value: 'arrange', label: 'Arrange', icon: MODE_ICONS.arrange },
    { value: 'saw', label: 'Saw', icon: MODE_ICONS.saw },
    { value: 'shape', label: 'Shape', icon: MODE_ICONS.shape },
    { value: 'join', label: 'Join', icon: MODE_ICONS.join },
    { value: 'finish', label: 'Finish', icon: MODE_ICONS.finish },
  ],
});
tool.onChange((mode) => setTool(mode));
bar.append(tool.el);
```

| Option | Type | Default | |
|---|---|---|---|
| `items` | `ReadonlyArray<{ value: string; label: string; icon?: string }>` | required | `icon` is inner SVG markup for a 17×17 viewBox, stroked with `currentColor` |
| `value` | `string` | first item | unknown values fall back to the first item |
| `label` | `string` | `'Mode'` | radiogroup name |
| `disabled`, `className`, `onChange` | | | |

Exports `MODE_ICONS` (`arrange`, `saw`, `shape`, `join`, `finish`) and `ModeIconName`. Extra API: `keys` (the radio buttons). Keyboard: `role="radiogroup"` with roving tab stop; arrows move and select (wrapping), Home/End jump.
Events: `tacto-change` when the latched key changes. Styling hooks: keys carry `data-value` and `data-state="on|off"`; root `data-value`.

Sound: `mode-down` when a key goes down, `mode-latch` when a new mode catches (the old key pops up 24 ms later), `key-up` when you press the key that is already on. Arrow keys play the press and the latch. Pass `sound: false` to mute it; see `../sound.md`.
