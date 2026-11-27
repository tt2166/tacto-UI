# Channel fader (`createChannelFader`)

`createChannelFader(options): ChannelFaderControl` — value: a number from `min` to `max`, top is `max`.

A vertical fader for a mixer channel, made like the level fader stood upright: a rounded track recessed into the plate with a thin groove down it, an accent level that fills from the bottom up to the cap, and the level fader's round cap with its sunk red dot. It has no tick marks. Grab the cap and it follows your finger from where you held it; press anywhere else on the track and the cap glides there.

```ts
import { createChannelFader } from 'tacto-ui';

const level = createChannelFader({ label: 'Kick level', value: 80, length: 150 });
device.add(createPanel({ content: level, inset: 6 }), { span: [1, 3] });
```

| Option | Type | Default | |
|---|---|---|---|
| `min`, `max` | `number` | `0`, `100` | |
| `value` | `number` | 70% of the way | |
| `step` | `number` | `1` | |
| `keyStep` | `number` | a twentieth of the range | arrow-key step; Page Up and Down move four |
| `length` | `number` | `150` | travel in pixels |
| `format` | `(value) => string` | the rounded value | `aria-valuetext` |
| `label` | `string` | `'Channel fader'` | accessible name |
| `sound`, `disabled`, `className`, `onChange` | | | as every control |

Keyboard: arrows, Page Up and Down, Home and End. Element: `div` with `role="slider"` and `aria-orientation="vertical"`. Styling hooks: `data-dragging`; the size is 40 px wide by `length` + 40 px tall; the position is on `--tacto-channel-fader-p` (0 to 1), the travel on `--tacto-channel-fader-length`.

Sound: the `grain` tick across eleven steps of travel. Pass `sound: false` to mute it; see `../sound.md`.
