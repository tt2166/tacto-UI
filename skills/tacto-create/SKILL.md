---
name: tacto-create
description: Design and build a new Tacto UI control (a switch, knob, fader, key or display that doesn't exist yet) that matches the library's tokens, one-light lighting rules and createX() contract, then check it. Use for "make a new Tacto ...", "add a control to tacto-ui", or turning a reference photo of hardware into a Tacto component.
---

# Creating a Tacto control

Work inside a checkout of tacto-ui (or a project that vendors its source). Read `../tacto-ui/references/lighting.md` and `../tacto-ui/references/tokens.md` first, then the closest existing component in `src/components/` and its reference in `../tacto-ui/references/components/`.

## 1. Settle the object
Offer two or three one-line concepts of the physical object (what it is, how it moves, what it's made of), unless the request or a reference image already settles it. A Tacto control is a real object under one light: say where it is raised, where it is cut in, and what moves when it's used.

## 2. Build it
- `src/components/<name>/<name>.ts`: `export function createX(options: XOptions = {}): XControl`. Use `createCore` and `exposeControl` from `src/core/control.ts`, `applyBase` and `h`/`svg` from `src/core/dom.ts`, `onDrag` and `holdToRepeat` from `src/core/pointer.ts`, `tween` from `src/core/motion.ts`, and the rotary helper (`createRotary`) for anything that turns. Strict types, no `any`, export the option and control types.
- `src/components/<name>/<name>.css`: BEM classes under `.tacto-<name>`, state on `data-state`, look on `data-variant`. Only `--tacto-*` tokens. Write every new shadow through the material curve (see tokens.md). A value two controls need becomes a token in `src/styles/tokens.css`, in light and both dark blocks.
- Interaction: the right role (`switch`, `slider`, `radiogroup`, `button`), an `aria-label`, keyboard (Space/Enter, arrows, Home/End), pointer drag with capture, `onChange(value, { source, committed })`.
- Motion: press fast, release springy; stepped values click mark to mark; glides re-render lighting every frame.
- Sound: give it a voice from the palette (`SoundName`), following `../tacto-ui/references/sound.md`. Create it with `controlSound(options.sound)` and call `sound.play(...)` on the physical events: the press on `pointerdown`, the release, a latch. Use `travelSound(...)` for anything with notches and end stops, so values tick and pitch with position. Only user sources sound, never `api`. If no voice fits, add one: sketch it as a synth recipe in `src/core/sound/voices.ts`, then find a licensed recording, audition it by ear with a person, and add it to `src/sounds/` and `manifest.json` (see sound.md, Changing the kit). Its loudness must rank it below the key it belongs to.
- No comments in TypeScript or CSS (The Offcut rejects them). Names carry the meaning.
- Export it from `src/index.ts` and add a tile to `site/main.ts`.

## 3. Check it
1. `node skills/tacto-create/scripts/check.mjs src/components/<name>`: fails on comments, raw colours, untokenised shadows, `!important`, and a missing export.
2. `npm run check` (strict TypeScript) and `npm run build`.
3. Check the sound by measuring: a new recording in `src/sounds/`, or the synth sketch through `node skills/tacto-create/scripts/render-sounds.mjs --voice <name>`. Check loudness and decay against sound.md (`earshot measure` if Earshot is installed). Say in the hand-over that a person still has to listen on a phone and on headphones.
4. Look at it: `npm run dev`, then screenshot the tile in light and dark (and turned or pressed). Check each rule in lighting.md, especially that nothing's light turns with a rotating part, shadows fall down-right, and cuts shade their top-left walls.

## 4. Hand over
Give the component's name, what object it is, which lighting rules it leans on, its voices, its API, and anything you could not verify (for example, how it feels on touch).

Then write `skills/tacto-ui/references/components/<name>.md` in the same shape as the others.
