---
name: tacto-create
description: Design and build a new tactile control (a switch, lever, knob, fader, key, dial or readout that Tacto UI doesn't have) from an idea or a photo of real hardware, lit by one top-left light and made of --tacto-* tokens, with its own sounds, keyboard and touch. Hands over one self-contained HTML page, or a new component when run inside a tacto-ui checkout. Use for /tacto-create, "make a Tacto ...", "design a control like this photo", or adding a control to tacto-ui.
---

# /tacto-create

`/tacto-create <idea>` or `/tacto-create <photo>`: one new control, as a real object under one light.

It lands in one of two places, decided by where you are:
- **Anywhere**: a single file, `tacto-<name>.html`, that opens from disk. It holds the control, a theme switch and a sound button, and fetches nothing.
- **Inside a tacto-ui checkout** (there is a `src/components/` and `src/index.ts`): a new component, `src/components/<name>/<name>.ts` and `.css`, exported and given a tile on the index page.

Script and file paths here are relative to this skill's folder (for example `.claude/skills/tacto-create/`); the generated files go in the working directory. Read first, from the sibling skill: `../tacto-ui/references/lighting.md`, `../tacto-ui/references/tokens.md` and `../tacto-ui/references/authoring.md`. Then the closest existing control's reference in `../tacto-ui/references/components/`, and the worked example `examples/toggle-lever/`.

## 1. Settle the object
Offer two or three one-line concepts unless the request already settles it: what the object is, what it is made of, how it moves, and where it is raised and where it is cut in. One line each, then let the person pick. If they say "just make it", take the first.

From a photo: say what you read before building (the parts, the material, how it moves, the legends), then offer the gestures it supports (press, flip, turn, slide, latch). Build the object new from the library's materials; never trace the photo or reuse its branding, and say so if it carries a trademark.

## 2. Build the object, nothing else
- Script: `createX(options)` returning the control from `exposeControl`, with `createCore` for the value and `controlSound` for its voice (`authoring.md`). In a checkout this is TypeScript in `src/components/<name>/<name>.ts`, strict, no `any`, exporting `XOptions` and `XControl`; anywhere else it is `<name>.js` against the `Tacto` global, ending with `TactoPage.mount(createX({...}), { read })`.
- Style: `<name>.css`, BEM under `.tacto-<name>`, only tokens, shadows on the material curve, a size variable `--tacto-<name>-size` that everything else is calculated from.
- Light: one light from the top-left. Raised parts are lit top-left and cast down-right; cuts shade their top-left walls and catch light on their bottom-right lips; nothing's light turns with a turning part.
- Behaviour: the right role (`switch`, `slider`, `button`, `radiogroup`), an `aria-label`, keys (Space/Enter, arrows, Home/End where there is a range), pointer and touch with capture, `onChange(value, { source, committed })`.
- Motion: presses are quick, releases spring back; stepped values click from mark to mark.
- Sound: pick voices from the palette in `../tacto-ui/references/sound.md` (`key-down`, `switch-leave` and `switch-on`, `grain`, `stop` ...). Play them on the physical events only, never on `api`. A new voice belongs to the library (`tools/sound-kit.json`), so outside a checkout use the closest existing one and say which.

## 3. Check it
1. `node scripts/check.mjs <folder or file>`: comments, raw colours, unknown tokens, untokenised shadows, `:active`, `!important`, outside URLs, and (in a checkout) a missing export.
2. Anywhere: `node ../tacto-ui/scripts/page.mjs --script <name>.js --style <name>.css --title "<Name>" --kind createX`, then `node ../tacto-ui/scripts/look.mjs tacto-<name>.html --press "<selector of the part you press>"`. In a checkout: `npm run check`, `npm run build`, and screenshot its tile.
3. Look at the screenshots, light and dark, at rest and held: shadows fall down-right, cuts are shaded top-left, nothing clips or draws over its neighbours, text fits.
4. Work it: click, drag, the keys. Read `aria-checked` or `aria-valuenow` to prove the value moved.
5. Sound can't be judged from a screenshot: say which voices play on which events, and that a person has to listen.

## 4. Hand over
Give the file (or the component's path), then in a few lines: what object it is, which lighting rules it leans on, its voices, its options and methods, and anything not verified (how it feels on touch, how it sounds). In a checkout also write `../tacto-ui/references/components/<name>.md` in the shape of the others.

## 5. Take changes
Change requests edit the same files and rebuild the page; run the check and the look again before handing back.
