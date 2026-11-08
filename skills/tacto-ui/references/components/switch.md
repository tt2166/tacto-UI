# Switch

An iOS-sized toggle (79 × 40) built as a real part: a flat track that sits flush with the surface and a raised round knob with a lit rim and a layered throw down-right (`--tacto-shadow-knob`). The knob slides 39px on a slight overshoot spring. Three looks share the footprint and travel:

- `track`: the track fills with the accent when on.
- `lamp`: the track stays neutral and a lamp in the knob's face glows with the accent (glow is emitted, so it spreads evenly).
- `ribbed`: a keycap-cornered knob with three raised grip ribs; the track's corner is the knob's corner plus the 3px gap.

```ts
import { createSwitch } from 'tacto-ui';

const power = createSwitch({ variant: 'lamp', label: 'Power', value: false, onChange: (on) => setPower(on) });
host.append(power.el);
power.toggle();
```

| Option | Type | Default | |
|---|---|---|---|
| `variant` | `'track' \| 'lamp' \| 'ribbed'` | `'track'` | look |
| `value` | `boolean` | `false` | |
| `label` | `string` | `'Switch'` | `aria-label` |
| `disabled` | `boolean` | `false` | |
| `className` | `string` | | added to the root |
| `onChange` | `(on, detail) => void` | | `detail.source` is `'pointer'` for clicks and keys (it's a native button) |

Control: the shared `TactoControl<boolean>` plus `toggle()`. The root is a `<button role="switch">` with `aria-checked` and `data-state="on" | "off"`, so Space and Enter work natively.

Sound: two parts timed to the knob's animation: a light `switch-leave` click at the flick, then a deep landing (`switch-on`, or `switch-off` a touch lower) when the knob arrives, 178 ms into the 0.45 s spring (`landingDelay`). With reduced motion only the landing plays, at once. Pass `sound: false` to mute it; see `../sound.md`.
