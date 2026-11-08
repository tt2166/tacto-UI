# Slide switch (`createSlideSwitch`)

A wide three-position switch: the toggle's raised round knob riding in a deep, soft-edged cut, with an accent keyhole sunk into the knob that points at three printed marks below (a ring for 0, one line for 1, two lines for 2). The cut is lit like every recess (shade on the top-left wall, a bright lip along the bottom); the knob throws the layered `shadow-raised` throw onto the floor and springs to each stop. Click a stop to jump there, drag the knob (it follows the pointer and snaps to the nearest stop on release), or use the keyboard.

```ts
import { createSlideSwitch } from 'tacto-ui';

const fan = createSlideSwitch({ label: 'Fan', value: 0, labels: ['Off', 'Low', 'High'] });
fan.onChange((position) => console.log(position));
panel.append(fan.el);
```

| Option | Type | Default | |
|---|---|---|---|
| `value` | `0 \| 1 \| 2` (`SlidePosition`) | `0` | starting stop |
| `labels` | `readonly [string, string, string]` | `['Off', 'I', 'II']` | spoken names (`aria-valuetext`) |
| `label` | `string` | `'Slide switch'` | accessible name |
| `disabled` | `boolean` | `false` | |
| `className` | `string` | | extra classes on the root |
| `onChange` | `(value, detail) => void` | | |

Keyboard: `role="slider"`, 0–2. Arrow Right/Up and Left/Down step, Home/End jump to the ends, Space/Enter cycle.
Events: `tacto-change` (bubbles, `detail: { value, source, committed }`) fires once per settled stop. Styling hooks: `data-state="off|on"`, `data-position="0|1|2"`, `data-dragging` while held, marks carry `data-state="on"` at the current stop.

Sound: on a tap or a key, a light `switch-leave` click, then the deep landing (`slide-detent`, pitched by position) when the knob arrives. While dragging, the landing plays at once at each stop. Pass `sound: false` to mute it; see `../sound.md`.
