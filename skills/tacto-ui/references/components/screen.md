# Screen (`createScreen`)

`createScreen(options): ScreenControl` — value `string`, the main readout.

A plate with a glass window cut into it: the glass sits below the plate (shaded on its top-left walls, a lit line on the bottom-right lip) and carries a faint sheen from the light. It reads like an LCD: grey glass and dark figures in the light theme, black glass and light figures in the dark theme. Three lines: a small caption in spaced capitals, the value in large tabular figures, and a small note.

```ts
import { createScreen } from 'tacto-ui';

const screen = createScreen({ caption: 'Tacto T-1', value: 'Ready', note: 'Touch any control' });
device.add(screen, { span: [4, 2] });
volume.onChange((value) => screen.show('Volume', `${Math.round(value)} %`, ''));
```

| Option | Type | Default | |
|---|---|---|---|
| `value` | `string` | `''` | main readout |
| `caption` | `string` | `''` | top line |
| `note` | `string` | `''` | bottom line |
| `glass` | `'lcd' \| 'oled'` | `'lcd'` | `oled` is black glass with near-white figures in both themes, like a small OLED panel; segment bars and readouts inside take its colours |
| `body` | a part or an element | none | replaces the value line with your own content, between the caption and the note: a `display` number field, a segment bar, a row of readouts |
| `label` | `string` | `'Screen'` | accessible name |
| `disabled`, `className`, `onChange` | | | as every control (there is no `sound`); disabled dims the readout as if switched off |

Extra API: `show(caption, value, note?)` sets the lines together without emitting, `setCaption(text)`, `setNote(text)`, `glass` (the window element, to add your own content: a meter, a waveform). `set(value)` emits like any control; pass `{ silent: true }` or use `show` for display updates.

Size: in a device it fills its span; a wide span such as 4 × 2 suits it. On its own, set a width and height on `el` (least 120 × 72). Text is sized from the device's cell.

Element: `div.tacto-screen` with `role="group"`; the lines are plain text, so a screen reader can read them. It takes no focus and no input.

Sound: none. A screen is a display, not a user source.
