# Sound

Every Tacto control has a voice. By default the voices are **recorded**: real key switches, toggle switches, scroll-wheel ticks and soft knocks. They come from CC0 and MIT libraries, are trimmed and loudness-matched, and are built into the library as 16-bit, 32 kHz PCM, so nothing is fetched at runtime. A physically modelled **synth** kit, after [Earshot](https://github.com/Leonxlnx/earshot)'s forge, stays as a fallback and as the base for new voices.

The recorded kit adds about 275 KB to the bundle. Licences and credits are in `src/sounds/LICENSES.md`.

## The rules

1. **Every sound has a visible cause, at a loudness that matches the cause.** A key bottoming out is the loudest thing on the panel. A detent ticks. A smooth pot only whispers. A fader sliding makes no sound at all, because continuous motion is carried by the eye. Its notches, its end stops and the finger landing on the cap do make sounds.
2. **One family.** Keys are one switch (NovelKeys Cream) everywhere: the key, the stepper and mode keys, the transport key (its space bar), and the fader cap touch (its release). Toggles, latches and rockers come from one recorded switch set. Ticks come from one scroll wheel. A different source for every control is the fastest way to sound cheap.
3. **Press and release.** Keys sound on the press (`pointerdown`), not on `click`. The release is a separate, quieter recording of the same switch.
4. **The value is in the pitch.** Detents, ticks and grains are resampled up to ±1.5 semitones across the range (`pitchForFraction`), so you can hear where a knob is. Direction keys sit ±0.7 semitones apart.
5. **Variation without randomness.**
   - Voices with several takes (keys, scroll ticks, knocks) never play the same take twice in a row.
   - Single-take voices drift by at most ±0.2 semitones.
   - The level varies by ±0.3 dB.
6. **Restraint at speed.** One voice can sound at most once every 24 ms. Hits closer than 70 ms apart are ducked by up to 4 dB, so a fast spin reads as a purr rather than a machine gun.
7. **Short, dry and close.** Each take starts within 2 ms of its first contact and is cut once it falls 50 dB, with an 8 ms fade, so there is no room and no tail. Everything is mono and centred.

## Voices

Loudness is the target at full volume (K-weighted, active part only). The kit's `gain` puts each recording on it.

| Voice | Loudness | Recorded source | Used by |
|---|---|---|---|
| `button-down` / `button-up` | -16.5 / -23 | Cream space bar press / release (2 takes each) | play button |
| `key-down` / `key-up` | -17 / -23 | Cream switch press (5 takes) / release (3 takes) | key, steppers' release |
| `mode-down` | -18 | Cream Enter press (2 takes) | mode switch, steppers (±0.7 st by direction) |
| `rocker-on` / `rocker-off` | -18 / -18.5 | Kenney UI switch 22 / 23 | rocker |
| `switch-on` / `switch-off` | -19 / -19.5 | Kenney UI switch 20 / 21 (a soft first contact, then the snap) | switch |
| `slide-detent` | -20 | Kenney interface switch_001 (a slide into a seat) | slide switch (pitched by position) |
| `latch-on` / `latch-off` | -21 / -22 | Kenney UI switch 37 | latching key |
| `mode-latch` | -22 | Kenney UI switch 12 | mode switch |
| `stop` | -22 | Kenney impact, soft medium (3 takes) | end of travel on every ranged control |
| `detent` | -25 | Kenney scroll wheel 001, single ticks (4 takes) | stepped knobs, dial, steppers' repeats, fader notches |
| `ratchet` | -26 | Kenney interface tick_001 | encoder |
| `ruler-major` / `ruler-tick` | -26 / -31 | scroll wheel 004 ticks / tick_002 | ruler (glides tick down as they slow) |
| `wheel` | -27 | Kenney interface tick_001 | thumbwheel |
| `fader-touch` | -30 | Cream switch release (2 takes) | grabbing a fader cap |
| `grain` | -34 | scroll wheel 004 ticks (4 takes) | continuous knobs, volume knob |

## Using it

```ts
import { setSound, playSound, createSwitch } from 'tacto-ui';

setSound({ enabled: true, volume: 0.7 });
setSound({ kit: 'synth' });
createSwitch({ label: 'Silent', sound: false });
playSound('detent', { pitch: 1, gain: -3, delay: 0 });
```

- `sound: false` on any control's options mutes that control. `setSound({ enabled, volume, kit })` is global, `getSound()` reads it, and `onSoundChange(handler)` or the `tacto-sound` document event follows it.
- Only user actions sound: changes from `set()` or other API calls are silent.
- Persisting the user's choice is the app's job: store it and call `setSound` on load.
- `playSound(name, { gain, pitch, delay })`: `gain` is in dB, `pitch` in semitones, and `delay` in ms. Use it for your own events, such as a save confirming with `latch-on`. Keep to the palette.
- `setVoiceSamples(name, { takes: [{ sampleRate, data }], gain })` swaps one voice for your own recording. Pass `null` to go back to the kit.
- **Autoplay and iOS.**
  - The audio context is created and resumed on the first `pointerdown`, `pointerup`, `touchend`, `click` or `keydown`. One silent frame is played on that first gesture, which older iOS needs.
  - The session is set to `ambient` where `navigator.audioSession` exists. That means **the iPhone's silent switch mutes it**, as it mutes the keyboard clicks, and it mixes with the user's music.
  - Takes are decoded in idle time after the first gesture.
- **The Offcut.** Sound is on by default. To start muted, call `Tacto.setSound({ enabled: false })` before the panels are built, and offer a setting.

## Changing the kit

1. **Find candidates** with a clear licence: CC0, MIT, or anything else that allows bundling and redistribution. Read the licence in the source itself, not on a listing page.
2. **Audition them by ear.** Agents can't listen. Load every candidate onto the real controls with `setVoiceSamples`, loudness-matched to the voice's target, and let a person pick on a phone and on headphones. The site's Sound section was built this way.
3. **Trim each take.** Start 1.5 ms before the first contact (keep a softer lead contact up to 60 ms earlier), cut where it falls 50 dB, fade over 8 ms, and cap ticks at 45 ms, keys at 140 ms and switches at 180 ms. Peak-normalise to -1 dBFS. Write 16-bit mono WAVs at one sample rate (32 kHz) into `src/sounds/` as `<voice>-<n>.wav`.
4. **Edit `src/sounds/manifest.json`** with the source, the credit, the `gain` (the voice's target loudness minus the take's measured loudness, capped at +1 dB) and the takes.
5. **Run `node tools/build-sounds.mjs`.** It regenerates `src/core/sound/kit.ts`; never edit that file by hand.
6. **Add the credit** to `src/sounds/LICENSES.md`, and update the table above.

## The synth kit

`setSound({ kit: 'synth' })` switches every voice to the physical models in `src/core/sound/voices.ts`. A recipe's **`shape`** is the contact, made of four layers:
- **transient**: a band-passed noise burst. Its band comes from `pitch` and `bright`, its length from `snapMs`.
- **tink**: 1 to 3 damped partials, set by `tone`, `partials`, `inharmonic` and `tinkMs`.
- **body**: a short sine thump, set by `body`, `bodyHz`, `bodyMs` and `bodyDrop`.
- **grit**: a short noise tail, set by `grit` and `gritMs`.

The rest of a recipe:
- **`contacts`** places one or more contacts in time.
- **`friction`** adds a swell between two times.
- **`finish`** applies the filters, a de-harsh dip, saturation, a tiny room and the gate.
- **`loudness`** is the target.

Earshot's limits apply:
- body ≤ 12 ms, tink ≤ 8 ms;
- pitch 1.2 to 4.5 kHz;
- a centroid at or below 6.5 kHz.

Use the synth to sketch a voice that no recording covers yet, then replace it with a recording.

## Verifying

1. **Render the synth.** `npm run build`, then `node skills/tacto-create/scripts/render-sounds.mjs --out sounds` renders the synth voices as WAVs. The recorded takes are already WAVs in `src/sounds/`.
2. **Measure model-free.** Use `earshot measure` if Earshot is installed, or any meter that reports the same:
   - K-weighted loudness: each voice within about 1.5 dB of its target;
   - the time to fall 20 dB: presses within 20 ms, ticks within 10 ms;
   - band shares and the 2 to 6 kHz share.
3. **Look at a spectrogram.** You want clean onsets, no ringing lines past 15 ms, and a hard end.
4. **Finish with a person.** Classifiers and meters saturate, so the last check is a person listening on a phone speaker and on headphones.

## Cheap tells to avoid

- sine beeps standing in for contacts;
- one take machine-gunned on a drag;
- random pitch on keys;
- reverb on tiny sounds;
- a different source per control;
- sounds on continuous motion;
- a sound on API updates;
- ticks louder than the key they belong to.
