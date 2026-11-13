---
name: tacto-device
description: Design and build a whole working piece of hardware (a timer, calculator, mixer, sampler, remote, handheld) from Tacto UI controls on the device grid, in the spirit of Dieter Rams and today's small music hardware, with a screen, panels and real behaviour, critiqued until it is calm and exact, handed over as one self-contained HTML page. Use for /tacto-device, "make a Tacto device ...", "build a little machine that ...", or turning a photo of a gadget into a working Tacto one.
---

# /tacto-device

`/tacto-device <idea>` or `/tacto-device <photo>`: one working device on the grid, as `tacto-<name>.html`, which opens from disk and fetches nothing. Inside a tacto-ui checkout it can instead become an example on the index page (`site/<name>.ts`, mounted from `site/main.ts`, in its own card).

Script and file paths here are relative to this skill's folder (for example `.claude/skills/tacto-device/`); the generated files go in the working directory. Read first, from the sibling skill: `../tacto-ui/references/design.md` (how a Tacto part should feel; the critique pass), `../tacto-ui/references/devices.md` (the grid: cells, spans, panels, keys, screens, fit), `../tacto-ui/references/authoring.md` (the page builder and `TactoPage`), `../tacto-ui/references/lighting.md`, and the references of the controls you will use. The worked example is `examples/kids-timer/` (it uses `../tacto-create/examples/time-disc/`).

## 1. Settle the layout
Name the audience first (`design.md`, who it is for sets the scale). Then offer two or three layouts unless the request settles it, each as a small grid sketch with the size in cells and one line naming its hero, its accent and its signature, for example:

```
3 × 4   [ screen  screen  screen ]
        [ knob    knob    Start  ]
        [ knob    knob    Reset  ]
        [ grille  grille  grille ]
```

Say what each part does. Keep to the library's own controls; if the device needs one that doesn't exist, build it first with `/tacto-create` (the kid's timer needed a time disc) and pass both scripts to the page builder.

What makes a good layout (`design.md`): one hero part (the screen, a big knob, the pads) and everything else subordinate; controls grouped by job, in the order they are used; the fewest controls that do the job; one accent, on the main action or what is live; legends one short word in small capitals; empty cells left as plain plate rather than filled with something.

## 2. Build it
- `<name>.js` against the `Tacto` global, wrapped in a function. `Tacto.createDevice({ columns, width, fit: true, finish: 'flat', label })`, then `device.add(part, { span, at })` for every part: keys straight into the grid, every other control inside `createPanel({ content, text, textPlace, inset })`, readouts in `createScreen`, holes in `createGrille`. Every cell is covered; nothing is placed by pixels.
- Make it work. Real state, real behaviour: the timer counts, the calculator calculates, the sampler plays. Use `performance.now()` for time, not frame counts. Keep the screen to a one-word caption (SET, RUN, DONE) and the value; it shows state, never instructions. Mirror the essentials to `TactoPage.say(...)`.
- One typeface: every word and figure is Geist (`--tacto-f-ui`, `f-label`, `f-mono`); figures tabular. Never a mono or a named font in the device's CSS.
- Keys carry a symbol from `Tacto.KEY_ICONS` (`play`, `pause`, `stop`, `reset`, `plus`, `minus`) where one exists. Where a word is needed, give the key a `className` and set `.your-class .tacto-key__text` in small capitals in `<name>.css`, and check it fits with room.
- A key shows what pressing it will do now: while the device runs, Start becomes Pause (`key.setIcon(Tacto.KEY_ICONS.pause, 'Pause')`), and it goes back when it stops. A running state must be readable at a glance, not only from something that moves slowly.
- The hero's panel has a small inset and the hero is sized to fill its cells.
- Keys go straight into the grid (`device.add(key, { at })`), never inside a panel: the bezel is their keybed.
- Sounds: the controls sound by themselves. For the device's own events (an alarm, a beat) use `Tacto.playSound(name, { pitch, delay })`, or synthesise with Web Audio in the script; never load a recording.
- End with `TactoPage.mount(device)`.

## 3. Check it
1. `node ../tacto-create/scripts/check.mjs <folder>` for the script and any CSS.
2. `node ../tacto-ui/scripts/page.mjs [--script <part>.js] --script <name>.js [--style <part>.css] --style <name>.css --title "<Name>" --kind createDevice --mode device`.
3. `node ../tacto-ui/scripts/look.mjs tacto-<name>.html`: screenshots in light and dark, no console errors, nothing fetched, and no focus ring left on any control after it is pressed or dragged (a ring belongs to the keyboard only).
4. **Critique pass** (`design.md`): look at both screenshots beside one of the library's own devices (the calculator or the mixer on the Tacto UI page) and answer: what can be removed, is there one hero and one accent, does every legend fit its key in small capitals, does the screen say only what matters (a caption word, the value; no instructions), is the grid whole. Fix, rebuild, look again until a pass changes nothing, then score the rubric in `design.md`; anything below 2 is fixed and scored again.
5. Drive it with a short script (Playwright, when it is there): press, turn, wait, and read the screen's text to prove the behaviour, as `examples/kids-timer` was checked (Home then up: 1 minute; a click at three o'clock: 15; a drag round to six: 30; Start, and the key turns to Pause and the wedge shrinks; Reset puts it back).

## 4. Hand over
Give the file, the rubric table, the grid (columns × rows), what each control does, where the accent is, what the critique removed, which sounds play when, and anything not verified (sound by ear, touch on a phone).

## 5. Take changes
Edit the same script, rebuild the page, and look again.
