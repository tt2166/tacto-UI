---
name: tacto-device
description: Design and build a whole working piece of hardware (a timer, calculator, mixer, sampler, remote, handheld) from Tacto UI controls on the device grid, with a screen, panels and real behaviour, handed over as one self-contained HTML page. Use for /tacto-device, "make a Tacto device ...", "build a little machine that ...", or turning a photo of a gadget into a working Tacto one.
---

# /tacto-device

`/tacto-device <idea>` or `/tacto-device <photo>`: one working device on the grid, as `tacto-<name>.html`, which opens from disk and fetches nothing. Inside a tacto-ui checkout it can instead become an example on the index page (`site/<name>.ts`, mounted from `site/main.ts`, in its own card).

Script and file paths here are relative to this skill's folder (for example `.claude/skills/tacto-device/`); the generated files go in the working directory. Read first, from the sibling skill: `../tacto-ui/references/devices.md` (the grid: cells, spans, panels, keys, screens, fit), `../tacto-ui/references/authoring.md` (the page builder and `TactoPage`), `../tacto-ui/references/lighting.md`, and the references of the controls you will use. The worked example is `examples/kitchen-timer/`.

## 1. Settle the layout
Offer two or three layouts unless the request settles it, each as a small grid sketch with the size in cells, for example:

```
3 × 4   [ screen  screen  screen ]
        [ knob    knob    Start  ]
        [ knob    knob    Reset  ]
        [ grille  grille  grille ]
```

Say what each part does. Keep to the library's own controls; if the device needs one that doesn't exist, build it first with `/tacto-create`.

## 2. Build it
- `<name>.js` against the `Tacto` global, wrapped in a function. `Tacto.createDevice({ columns, width, fit: true, finish: 'flat', label })`, then `device.add(part, { span, at })` for every part: keys straight into the grid, every other control inside `createPanel({ content, text, textPlace, inset })`, readouts in `createScreen`, holes in `createGrille`. Every cell is covered; nothing is placed by pixels.
- Make it work. Real state, real behaviour: the timer counts, the calculator calculates, the sampler plays. Use `performance.now()` for time, not frame counts. Keep the screen's caption, value and note saying what the device is doing, and mirror the essentials to `TactoPage.say(...)`.
- Words on raised keys need small capitals: give those keys a `className` and set `.your-class .tacto-key__text` in `<name>.css`.
- Sounds: the controls sound by themselves. For the device's own events (an alarm, a beat) use `Tacto.playSound(name, { pitch, delay })`, or synthesise with Web Audio in the script; never load a recording.
- End with `TactoPage.mount(device)`.

## 3. Check it
1. `node ../tacto-create/scripts/check.mjs <folder>` for the script and any CSS.
2. `node ../tacto-ui/scripts/page.mjs --script <name>.js --style <name>.css --title "<Name>" --kind createDevice --mode device`.
3. `node ../tacto-ui/scripts/look.mjs tacto-<name>.html`: screenshots in light and dark, no console errors, nothing fetched.
4. Look: the grid is whole, legends fit their keys, the screen reads, both themes hold.
5. Drive it with a short script (Playwright, when it is there): press, turn, wait, and read the screen's text to prove the behaviour, as `examples/kitchen-timer` was checked (set four minutes, start, two seconds later it reads 03:58, reset reads 04:00).

## 4. Hand over
Give the file, the grid (columns × rows), what each control does, which sounds play when, and anything not verified (sound by ear, touch on a phone).

## 5. Take changes
Edit the same script, rebuild the page, and look again.
