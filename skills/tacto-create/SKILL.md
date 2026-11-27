---
name: tacto-create
description: Design and build a new tactile control (a key, switch, knob, fader, counter, dial or readout that Tacto UI doesn't have) from an idea or a photo of real hardware, in the spirit of Dieter Rams and today's small music hardware, made from the library's own matte materials under one top-left light, with sound, keyboard and touch, then critiqued beside library parts until it belongs. Hands over one self-contained HTML page, or a new component inside a tacto-ui checkout. Use for /tacto-create, "make a Tacto ...", "design a control like this photo", or adding a control to tacto-ui.
---

# /tacto-create

`/tacto-create <idea>` or `/tacto-create <photo>`: one new control that looks as if it came from the same designer as every other Tacto part.

It lands in one of two places, decided by where you are:
- **Anywhere**: one file, `tacto-<name>.html`, that opens from disk, with a theme switch and a sound button, fetching nothing.
- **Inside a tacto-ui checkout** (there is `src/components/` and `src/index.ts`): `src/components/<name>/<name>.ts` and `.css`, exported, with a tile on the index page.

Script and file paths here are relative to this skill's folder (for example `.claude/skills/tacto-create/`); generated files go in the working directory.

Read first, in this order, from the sibling skill: `../tacto-ui/references/design.md` (how a Tacto part should feel; the critique pass), `../tacto-ui/references/lighting.md`, `../tacto-ui/references/tokens.md`, `../tacto-ui/references/authoring.md`. Then the reference of the library part nearest to what you are making in `../tacto-ui/references/components/`, and the worked examples in `examples/` (`time-disc`, `lamp-button`).

## 1. Settle the object
Name the audience, then offer two or three concepts, one line each: the object, its one material move (a keycap in a keybed, a cap in a well, figures behind glass), what moves, what shows its state, where the single accent goes, and its signature detail. Say which library part each one starts from. Recommend the one with fewest new parts. If the request settles it, or the person says "just make it", take the recommendation.

From a photo: say what you read (parts, how it moves, its legends), then reduce it: keep the gesture and the logic, drop the brand, the materials and the ornament. Build it from Tacto's materials, never trace it, and say so if it carries a trademark.

Reject any concept that needs metal, a photographic texture, a new material or more than one accent.

## 2. Build the object, nothing else
- Start from the nearest library part's recipe: copy how it draws its cap, cut, well or glass, and change only what the new object needs.
- Script: `createX(options)` from `createCore`, `exposeControl` and `controlSound` (`authoring.md`). In a checkout, strict TypeScript exporting `XOptions` and `XControl`; anywhere else `<name>.js` against the `Tacto` global, ending with `TactoPage.mount(createX({...}), { read })`. Mount library parts beside it when the object needs a companion. Mount the demo only `if (TactoPage.solo)`, so a device can reuse the file.
- Style: `<name>.css`, BEM under `.tacto-<name>`, one size variable `--tacto-<name>-size` with everything else a simple ratio of it, only tokens, shadows on the material curve, and one typeface: Geist through `--tacto-f-ui` / `f-label` / `f-mono`, never a named font or a mono.
- Behaviour: the right role, an `aria-label`, keys (Space/Enter, arrows, Page Up/Down, Home/End where there is a range), drag with capture, wheel where it turns or rolls, `onChange(value, { source, committed })`.
- Focus: a ring only for the keyboard. Draw it with `outline: var(--tacto-focus-width) solid var(--tacto-accent)` on `:focus-visible`, and take focus in a pointer handler with `Tacto.focusQuietly(el)`, never `el.focus()`. Clicking or dragging the part must leave no ring; tabbing to it must show one.
- Motion: short and mechanical. Presses are quick, releases spring, steps click from mark to mark.
- Sound: voices from `../tacto-ui/references/sound.md` on the physical events only, never on `api`; `travelSound` for anything with steps and ends. Outside a checkout use the closest existing voice and say which.

## 3. Check, then critique
1. `node scripts/check.mjs <folder>`: comments, raw colours, unknown tokens, shadows off the curve, `:active`, `!important`, outside URLs, fixed-width focus rings, focus taken loudly in a pointer handler, a font named directly, and (in a checkout) a missing export.
2. Build the page: `node ../tacto-ui/scripts/page.mjs --script <name>.js --style <name>.css --title "<Name>" --kind createX`, and `node ../tacto-ui/scripts/look.mjs tacto-<name>.html --press "<selector>"` (it also presses and drags every control and fails if a focus ring is left behind). In a checkout: `npm run check`, `npm run build`, and screenshot the tile.
3. **Critique pass** (`design.md`): build a second page with the new part beside the two nearest library parts, screenshot it light and dark, and answer the six questions in writing. Remove what can go; replace anything that reads as metal, texture or ornament; fix the print. Rebuild and look again. Repeat until a pass changes nothing, then score the rubric in `design.md`; anything below 2 is fixed and scored again. Do not hand over the first build.
4. Work it: drag, click, keys, wheel. Read `aria-valuenow` or `aria-checked` to prove the value moved, and check the companion parts do their job. After the drag, look: no ring. Then press Tab: a ring.
5. Sound can't be judged from a screenshot: say which voices play on which events, and that a person has to listen.

## 4. Hand over
Give the file (or the component's path), the rubric table, then a few lines: the object, the library part it grew from, where the accent is and why, its voices, its options and methods, what the critique removed, and what is not verified (touch, sound by ear). In a checkout also write `../tacto-ui/references/components/<name>.md` in the shape of the others.

## 5. Take changes
Edit the same files, rebuild, run the check and one critique pass before handing back.
