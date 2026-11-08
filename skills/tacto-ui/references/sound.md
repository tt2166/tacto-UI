# Sound

Every Tacto control has a voice. The sounds are synthesised in the browser from small physical models, the way [Earshot](https://github.com/Leonxlnx/earshot)'s `forge` builds UI sounds: no audio files, nothing fetched, about 5 KB of code gzipped. This file is the rulebook for using them, tuning them and adding new ones.

## The rules

1. **Every sound has a visible cause, at a loudness that matches the cause.** A key bottoming out is the loudest thing on the panel. A detent ticks. A smooth pot only whispers. A fader sliding makes no sound at all, because continuous motion is carried by the eye. Its notches, its end stops and the finger landing on the cap do make sounds.
2. **One material.** The whole panel is hard ABS caps with steel detent springs on an aluminium plate. Every voice is the same contact model with a few parameters moved, so a set sounds like one product. A different material for each control is the fastest way to sound cheap.
3. **Two contacts where the object has two.**
   - A toggle leaves one detent and lands in the other, 30 to 45 ms apart, and the second contact is the louder one.
   - On rises: the second contact sits about 2 semitones up. Off falls by the same amount.
   - A latching key catches 11 ms after it lands. A mode key latches, and the old key pops up 24 ms later.
4. **Press and release.** Keys sound on the press frame (`pointerdown`), not on `click`. The release is 6 to 8 dB quieter and brighter.
5. **The value is in the pitch.** Detents, ticks and grains are resampled up to ±1.5 semitones across the range (`pitchForFraction`), so you can hear where a knob is. This stays within the ±2 semitones Earshot allows for resampling. Direction keys sit ±0.7 semitones apart.
6. **Variation without randomness.**
   - Each voice draws from a pool of 5 takes and never plays the same take twice in a row.
   - The level varies by ±0.3 dB, and pitch by about 1 %.
   - There is no random pitch per press: real keys vary their take, not their pitch.
7. **Restraint at speed.** One voice can sound at most once every 24 ms. Hits closer than 70 ms apart are ducked by up to 4 dB, so a fast spin reads as a purr rather than a machine gun.
8. **Short, dry and band-limited.**
   - Attack under 1 ms, falling 20 dB within 4 to 20 ms.
   - Each sound has a hard end: a gate with a raised-cosine release, and no tail.
   - There is only a tiny dark early reflection, never reverb.
   - A 2.5 to 4.5 dB dip near 3.3 kHz keeps clicks out of the band that hurts first on phone speakers.
   - Everything is mono and centred.

## Voices

Levels are loudness targets at full volume: K-weighted, active part only. They are set in the recipe's `loudness`, and the renderer normalises every take to its target, so changing a recipe never changes its place in the mix.

| Voice | Loudness | Shape | Used by |
|---|---|---|---|
| `button-down` | -16.5 | deepest press: contact, a 195 Hz body, a 98 Hz thump | play button |
| `key-down` | -17 | the thock: contact at 1.9 kHz, a 230 Hz body, a 118 Hz thump | key |
| `rocker-on` / `rocker-off` | -18 / -18.5 | two contacts 30 ms apart; the second is ±8 % in pitch | rocker |
| `mode-down` | -18 | a medium key | mode switch, steppers (±0.7 st by direction) |
| `switch-on` / `switch-off` | -19 / -19.5 | two contacts 42 ms apart; friction between them; the second is ±12 % | switch |
| `slide-detent` | -20 | a 34 ms friction swell into a seat | slide switch (pitched by position) |
| `latch-on` / `latch-off` | -21 / -22 | a catch 11 ms after landing / a release with a lead click | latching key |
| `mode-latch` | -22 | the catch, then the old key popping up 24 ms later | mode switch |
| `stop` | -22 | a dull knock, no tink | end of travel on every ranged control |
| `key-up`, `button-up` | -23 | a brighter, lighter release | key, play button, steppers |
| `detent` | -25 | a small bright tick | stepped knobs, dial, steppers' repeats, fader notches |
| `ratchet` | -26 | a double tick 6.5 ms apart (ball over the notch) | encoder |
| `ruler-major` / `ruler-tick` | -26 / -31 | a tick on major and minor marks | ruler (glides tick down as they slow) |
| `wheel` | -27 | a dark, gritty rib | thumbwheel |
| `fader-touch` | -30 | a soft lift contact | grabbing a fader cap |
| `grain` | -34 | the fine feel of a smooth pot, every 9 degrees | continuous knobs, volume knob |

## Using it

```ts
import { setSound, playSound, createSwitch } from 'tacto-ui';

setSound({ enabled: true, volume: 0.7 });
createSwitch({ label: 'Power' });
createSwitch({ label: 'Silent', sound: false });
playSound('detent', { pitch: 1, gain: -3, delay: 0 });
```

- `sound: false` on any control's options mutes that control. `setSound({ enabled, volume })` is global, `getSound()` reads it, and `onSoundChange(handler)` or the `tacto-sound` document event follows it.
- Only user actions sound: changes from `set()` or other API calls are silent.
- Persisting the user's choice is the app's job: store it and call `setSound` on load. The site keeps it in its own preferences.
- `playSound(name, { gain, pitch, delay })`: `gain` is in dB, `pitch` in semitones, and `delay` in ms. Use it for your own events, such as a save confirming with `latch-on`. Keep to the palette.
- **Autoplay and iOS.** The audio context is created and resumed inside the first `pointerdown`, `keydown` or `touchend`, so nothing sounds before the user touches the page. Where `navigator.audioSession` exists, the session is set to `ambient`, so the iPhone's silent switch mutes it and it mixes with the user's music. Takes render in idle time after that first gesture.
- **The Offcut.** Sound is on by default. To start muted, call `Tacto.setSound({ enabled: false })` before the panels are built, and offer a setting.

## Tuning or adding a voice

A voice is a `VoiceRecipe` in `src/core/sound/voices.ts`.

- **`shape`** is the contact. It has four layers, all peaking together:
  - **transient**: a band-passed noise burst with a squared decay. Its band is set by `pitch` and `bright`, and its length by `snapMs`.
  - **tink**: 1 to 3 damped partials at `pitch` × (1, `inharmonic`, …), set against the transient by `tone`, ringing for `tinkMs`.
  - **body**: a short sine at `bodyHz` with a small pitch drop (`bodyDrop`), level `body`, length `bodyMs`.
  - **grit**: a short noise tail, the plastic texture (`grit`, `gritMs`).
- **`contacts`** places one or more contacts in time. Each can override the shape, for example the second contact of a toggle at a higher pitch.
- **`friction`** adds a noise swell between two times.
- **`finish`** is the chain after the contacts:
  - a high-pass and a low-pass;
  - the de-harsh dip (`deharshDb` at `deharshHz`);
  - light tanh saturation;
  - the tiny early-reflection `room`;
  - the gate's `releaseMs`.
- **`loudness`** is the target, and **`lengthMs`** is where the gate closes.

Limits that held up in Earshot's rounds:
- body ≤ 12 ms and tink ≤ 8 ms, or they ring as narrow lines;
- body 150 to 1200 Hz;
- pitch 1.2 to 4.5 kHz for real clicks;
- a centroid at or below 6.5 kHz;
- nothing louder in 2 to 6 kHz than it needs.

Add the name to the table above, to `VOICE_NOTES` in `site/main.ts`, and to the component's reference.

## Verifying (agents can't listen: measure)

1. `npm run build`, then `node skills/tacto-create/scripts/render-sounds.mjs --out sounds` (add `--voice key-down,stop` for some voices, or `--takes 8`). This writes 48 kHz WAVs at playback level.
2. Measure the WAVs model-free. With Earshot installed, use `earshot measure sounds/key-down_0.wav` for loudness, attack, decay, brightness and band shares. Otherwise use any meter that reports the same: a K-weighted loudness, the time to fall 20 dB and 30 dB, the band shares, and the 2 to 6 kHz share.

   | Voice group | Brightness | Falls 20 dB within | Band shares |
   |---|---|---|---|
   | Presses | about 2 to 3 kHz | 8 to 20 ms | the 60 to 250 Hz body leading, 1 to 4 kHz within about 12 dB of it |
   | Ticks | 4.5 to 6.5 kHz | 4 to 7 ms | |
   | Toggles | 3.5 to 5 kHz | | the second contact clearly the peak |

3. `earshot describe` / `match` against a description ("a small switch flipped on with two quick clicks"), and `earshot ab old.wav new.wav --refs <real recordings>` for a change. Read z-scores the Earshot way: strong at 3 or more, plausible from 2.5 to 3, weak from 2 to 2.5.
4. Look at a spectrogram. You want clean onsets, no narrow tonal line ringing past 15 ms, and a hard end.
5. **Model checks saturate.** A sound can score well and still sound synthetic. Trust measured tonal balance and tails over a classifier, and finish with a person: play a blind A/B on the site's Sound board, on a phone speaker and on headphones.

## Cheap tells to avoid

- sine beeps or pings standing in for contacts;
- one take machine-gunned on a drag;
- random pitch on keys;
- reverb on tiny sounds;
- a different material per control;
- sounds on continuous motion;
- a sound on API updates;
- clicks louder than the key they belong to;
- anything above 9 kHz that pings.
