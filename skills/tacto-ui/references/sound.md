# Sound

Every Tacto control has a voice, and every voice is made in code. Nothing is recorded and nothing is fetched. The default kit is rendered offline by [Earshot](https://github.com/Leonxlnx/earshot)'s forge: its click recipe, with the parameters searched until each voice matches a measured profile. The profiles are the frequency balance and decay of the Drams components' switch, knob, tick, fader and key sounds (drams.framer.website), which set the house style: short, dry and mid-focused. The render is built into the library as 16-bit, 32 kHz PCM, about 200 KB. The runtime synth in `src/core/sound/voices.ts` stays as a fallback.

## The rules

1. **Every sound has a visible cause, at a loudness that matches the cause.** A key bottoming out is the loudest thing on the panel. A detent ticks. A smooth pot only whispers. A fader sliding makes no sound at all, because continuous motion is carried by the eye. Its notches, its end stops and the finger landing on the cap do make sounds.
2. **One family.** Every voice is the same click recipe. The characters measured from Drams are:
   - **switch**: a dry "tuk" between 250 Hz and 4 kHz that falls 20 dB in about 3 ms.
   - **knob**: a woody tick near 1 to 1.6 kHz, falling in about 10 ms.
   - **grain**: a dark tick near 0.6 to 1 kHz.
   - **thock**, **thock-space** and **thock-enter**: the keys. They come from Earshot's physically modelled mechanical key (`"recipe": "keypress"`): the bottom-out contact, the keycap modes, the case body, the low thock, a little room, and the spring's top-out on release. Its parameters were searched toward what measured real keys share, from the Keychron references documented in Earshot's keypress recipe:
     - **contact:** a short broadband click whose top falls 20 dB within about 2 ms;
     - **keycap:** modes at 1–1.6 kHz, clamped almost at once;
     - **body:** a case body at 110–260 Hz, under a low thock that swells 20–35 ms after the hit;
     - **the dip:** a clear dip at 250–630 Hz.

     The dip is what separates a thock from a boxy, nasal "tok". A key with its weight at 250 Hz–4 kHz and tonal partials ringing at 1–4 kHz sounds pitched and grating when repeated; that was an earlier version, fitted to a single reference, which was rejected.

     | Band | thock press |
     |---|---|
     | 60–250 Hz | -3 |
     | 250 Hz–1 kHz | -13 |
     | 1–4 kHz | -8 |
     | 4–8 kHz | -16 |
     | 8–16 kHz | -22 |

     The 250–630 Hz box sits at -29 dB and 2–5 kHz at -11.5. It falls 20 dB in 13 ms and 40 dB in about 60 ms. The release is the same key's own top-out: the full render minus the press.

     **Muffled.** At the user's request the keys were muffled after that fit:
     - the keycap modes are 0.72× lower;
     - the contact's top rattle and click are roughly halved, and there is no spring ping;
     - a gentle 12 dB/octave low-pass sits at 2.2 kHz (key), 1.8 kHz (space) and 2.4 kHz (Enter), set by `post_lowpass`.

     Brightness falls from about 2.9 kHz to about 1 kHz, and 4–8 kHz from -16 to -37 dB.

   Voices move only the pitch and body of their character. A different source for every control is the fastest way to sound cheap.
3. **Press and release.** Keys sound on the press (`pointerdown`), not on `click`. The release is the same character, 15 % higher and quieter.
4. **The value is in the pitch.** Detents, ticks and grains are resampled up to ±1.5 semitones across the range (`pitchForFraction`), so you can hear where a knob is. Direction keys sit ±0.7 semitones apart.
5. **Variation without randomness.**
   - Each voice has two or three takes (Earshot seeds) and never plays the same take twice in a row.
   - Single-take voices drift by at most ±0.2 semitones.
   - The level varies by ±0.3 dB.
6. **Restraint at speed.** One voice can sound at most once every 24 ms. Hits closer than 70 ms apart are ducked by up to 4 dB, so a fast spin reads as a purr rather than a machine gun.
7. **Short, dry and close.** Each take starts within 2 ms of its first contact and is cut once it falls 50 dB, with an 8 ms fade, so there is no room and no tail. Everything is mono and centred.

## Voices

**Weight.** The deep voices (keys, buttons, switch landings) are balanced, not bass-led: the 60–250 Hz, 0.25–1 kHz and 1–4 kHz bands sit within about 3 dB of each other, the low end is high-passed at 140–170 Hz, and they are gone in about 45 ms. An earlier, bass-led version (low band 8–10 dB above the mids, 150 ms long) felt too heavy.

The kit is one family. Every voice but the steppers' tap sits between about 0.8 and 2.8 kHz in brightness, with almost nothing above 8 kHz, and is gone within about 45 ms. The tap is the one deliberate exception, a brighter 4 kHz click. When you add or retune a voice, measure it against that range before anything else.

Loudness is the target at full volume (K-weighted, active part only). The kit's `gain` puts each voice on it.

| Voice | Loudness | Character | Used by |
|---|---|---|---|
| `button-down` / `button-up` | -18.5 / -26 | thock-space press / release | play button, mode switch, rocker |
| `key-down` / `key-up` | -18.5 / -26 | thock press / release | key, steppers' release |
| `tap-down` / `tap-up` | -22 / -30 | ipod: a tiny dry click, 22 ms long, falling 20 dB in 3 ms, almost nothing under 250 Hz / 1.15× | button, checkbox, radio group, tabs, dropdown, rocker stepper, key stepper: press (±0.7 st by direction), each repeat and arrow key (pitched by value), release |
| `switch-leave` | -27 | switch 0.9×, light | switch and slide switch: the knob leaving its notch, at the flick |
| `switch-on` / `switch-off` | -21 / -21.5 | switch 0.62× / 0.57×, heavy body (deep landing) | switch (every variant): the knob arriving, timed to the animation |
| `slide-detent` | -22 | switch 0.62×, heavy body | slide switch: the knob arriving at a stop, pitched by position |
| `latch-on` / `latch-off` | -21 / -22 | switch 1.05× / 0.88×, small body: a compact catch in the same dark family as the switch landing | latching key |
| `stop` | -24 | knob 0.85×, more body, low-passed at 4.2 kHz: a firmer last detent | end of travel on every ranged control |
| `ruler-major` / `ruler-tick` | -26 / -31 | grain 0.82× with a small body / grain 1.2× | ruler (glides tick down as they slow) |
| `wheel` | -33 | grain 0.9×: the knobs' tick, a touch lower and 1 dB up | thumbwheel, one tick per rib |
| `grain` | -34 | grain | every dial and fader: 31 points across the travel (`GRAIN_NOTCHES`), or each step of a stepped dial |

## Using it

```ts
import { setSound, playSound, createSwitch } from 'tacto-ui';

setSound({ enabled: true, volume: 0.7 });
setSound({ kit: 'synth' });
setSound({ kit: 'earshot' });
createSwitch({ label: 'Silent', sound: false });
playSound('detent', { pitch: 1, gain: -3, delay: 0 });
```

- `sound: false` on any control's options mutes that control. `setSound({ enabled, volume, kit })` is global, `getSound()` reads it, and `onSoundChange(handler)` or the `tacto-sound` document event follows it.
- Only user actions sound: changes from `set()` or other API calls are silent.
- Persisting the user's choice is the app's job: store it and call `setSound` on load.
- `playSound(name, { gain, pitch, delay })`: `gain` is in dB, `pitch` in semitones, and `delay` in ms. Use it for your own events, such as a save confirming with `latch-on`. Keep to the palette.
- `setVoiceSamples(name, { takes: [{ sampleRate, data }], gain })` swaps one voice for your own rendered takes. Pass `null` to go back to the kit.
- **Autoplay and iOS.**
  - The audio context is created and resumed on the first `pointerdown`, `pointerup`, `touchend`, `click` or `keydown`. One silent frame is played on that first gesture, which older iOS needs.
  - The session is set to `ambient` where `navigator.audioSession` exists. That means **the iPhone's silent switch mutes it**, as it mutes the keyboard clicks, and it mixes with the user's music.
  - Takes are decoded in idle time after the first gesture.
- **The Offcut.** Sound is on by default. To start muted, call `Tacto.setSound({ enabled: false })` before the panels are built, and offer a setting.

## Changing the kit

The kit's source is `tools/sound-kit.json`:
- the **characters**: Earshot click-recipe parameters;
- for each **voice**: its character, a pitch scale, any parameter overrides, its seeds (takes), its maximum length and its loudness target.

`python3 tools/forge-sounds.py` renders it with Earshot (`pip install git+https://github.com/Leonxlnx/earshot`; only numpy and scipy are needed for this). It trims each take to its first contact, sets its gain to the loudness target, and writes `src/core/sound/kit.ts`. Never edit that file by hand.

A voice can also name a sound from Earshot's bank instead of a character (`"sound": "swish/soft"`). It takes `dur` and `apex` to aim it, `resample` to raise or lower it, and `"trim": false` to keep a slow rise.

## Timing and placement

A sound belongs to the moment the eye sees its cause. Feedback for the finger (a press) is immediate; feedback for a part that travels plays when the part arrives.

- **Presses** play on `pointerdown`, with no delay.
- **Switches** leave at the flick and land when the knob arrives (below).
- **Rockers** move on release, not on press, so nothing plays on the press. On release a light `switch-leave` plays as the paddle starts to rock, and `button-down` when it seats: `landingDelay(face, ROCK_LANDING_FRACTION)`, 0.784 of its 0.32 s rock, 251 ms. A sound that plays before its part moves reads as out of sync, however good the sound is.
- **Glides tick along the way.** When a click makes a knob or fader glide to a new value, `travel.move(fraction, true, { ms, curve })` spreads up to six ticks along the glide's own easing (`'in-out'` or `'out'`), rising in level, with the last one 2 dB up as the part arrives (or `stop` if it lands on an end). Drags and key steps tick at once, as before.
- **Reduced motion** removes every delay.
- **Placement.** `controlSound(options.sound, el)` pans each sound slightly toward where the control sits on screen, at most ±0.2, so a panel has a faint left and right. Pass the control's element.

**Switches are timed to their animation.** A switch makes two sounds, so the sound lands when the eye sees the knob land:
- **leaving:** a light click (`switch-leave`) at the flick;
- **landing:** a deep landing (`switch-on` / `switch-off`, low pitch with a heavy body) when the knob arrives.

`landingDelay(part)` reads the moving part's `transition-duration` and multiplies it by the fraction of the spring curve at which the part first reaches its end. For `--tacto-spring` (`cubic-bezier(.3,1.35,.45,1)`) that is `SPRING_LANDING_FRACTION` = 0.396, which is 178 ms of the switch's 0.45 s. If the curve changes, recompute the fraction.

With reduced motion there is no animation, so only the landing plays, at once. Dragging the slide switch plays the landing straight away at each stop, because the knob follows the finger.

Rejected for switches: an air swish (cartoony), a slide across wood (not a switch), and a high phone-style micro toggle (too high, and not in time with the knob). `forge-sounds.py` keeps the `toggle` and `slide` recipes.

To retune a character toward a reference, measure the reference first. Take its band shares (60–250 Hz, 0.25–1 kHz, 1–4 kHz, 4–8 kHz, 8–16 kHz), the times to fall 20, 30 and 40 dB, and its brightness. Then search the click recipe's parameters to match. The Drams characters were found by a 500-render random search on those numbers.

Use a reference only as a target to measure. Never ship or fit someone else's recording.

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

Use the runtime synth to sketch a voice quickly, then move it into the Earshot kit.

## Verifying

1. **Render the voices.** `npm run build`, then `node skills/tacto-create/scripts/render-sounds.mjs --out sounds` renders the runtime synth voices as WAVs. For the Earshot kit, render a character with `tools/forge-sounds.py`'s `render_take`.
2. **Measure model-free.** Use `earshot measure` if Earshot is installed, or any meter that reports the same:
   - K-weighted loudness: each voice within about 1.5 dB of its target;
   - the time to fall 20 dB: presses within 20 ms, ticks within 10 ms;
   - band shares and the 2 to 6 kHz share, against the character's target.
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

## Haptics

Every voice a control plays through `controlSound` also fires its haptic (`src/core/haptics.ts`), so a new control gets touch feedback with no code of its own. `VOICE_HAPTICS` maps voice to feel: key and tap downs are `light` (12 ms), buttons and switches `medium` (22), a latch going on `rigid` (14) and coming off `soft` (18), an end stop `rigid`, and every travel tick (`grain`, `wheel`, `ruler-tick`, `slide-detent`) a `selection` (8). Release voices are silent to the hand.

- Where the browser has `navigator.vibrate` it is used; on iOS 18 and later the system tick is fired through a hidden switch checkbox, only inside a user gesture. Elsewhere nothing happens.
- Haptics closer than 30 ms collapse into one, and ticks are held to one per 45 ms, so a fast drag buzzes evenly, not continuously.
- A control built with `sound: false` is silent to the hand too. The page's sound switch does not stop haptics; `setHaptics({ enabled: false })` does.
- Call `playHaptic(name)` directly only for something with no voice. Never vibrate from a component by hand.
- Haptics cannot be checked in a desktop browser; say so when reporting.
