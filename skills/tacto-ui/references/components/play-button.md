# Play button (`createPlayButton`)

A near-flush round cap in a round cut (rule 12 keyline, bevel and recess ring), studied from a real panel button. Resting, the cap sits almost level, a shade darker than the panel, with a hairline lit edge toward the light, and carries an engraved play glyph. Pressing moves it straight away from you (light rule 10): its face keeps its tone and the only change is the lip's crisp shadow across its top-left, as wide as it has sunk, swallowing the lit edge. Held it is fully down (`--tacto-play-depth: 1`); while playing it latches half-way down and shows the pause glyph. It goes down in 70ms and comes back a little slower, in 160ms.

```ts
import { createPlayButton } from 'tacto-ui';

const transport = createPlayButton({ onChange: (playing) => (playing ? player.play() : player.pause()) });
panel.append(transport.el);
```

| Option | Type | Default | |
|---|---|---|---|
| `value` | `boolean` | `false` | playing |
| `playLabel`, `pauseLabel` | `string` | `'Play'`, `'Pause'` | accessible name in each state (`label` also sets the play label) |
| `icon`, `activeIcon` | `string` | play, pause | SVG markup in a 20 × 20 box for the off and on states; class `tacto-play-button__ink` fills, `tacto-play-button__line` strokes. `PLAY_BUTTON_ICONS` has `speaker` and `mute`, so `createPlayButton({ icon: PLAY_BUTTON_ICONS.mute, activeIcon: PLAY_BUTTON_ICONS.speaker })` is a sound toggle |
| `disabled`, `className`, `onChange` | | | |

Extra API: `toggle()`. It is a native `<button>` with `aria-pressed`; Space/Enter press it.
Events: `tacto-change` on each toggle. Styling hooks: `data-state="playing|paused"`, `data-held` while pressed.

Sound: `button-down` on the press (the heaviest voice on the panel), `button-up` on the release, a little higher when it starts playing and lower when it pauses. Pass `sound: false` to mute it; see `../sound.md`.
