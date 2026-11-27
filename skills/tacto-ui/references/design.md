# Design: how a Tacto part should feel

Tacto parts belong to the tradition of Dieter Rams's Braun products and of today's small, playful music hardware: honest, quiet, exact objects made of a few materials, with one colour that means something. A new control or device is judged against the library's own parts on the same page. If it would look out of place next to the raised key, the trim and the level fader, it is wrong, however much work went into it.

Never copy a real product, its name, its logo or its exact layout. Take the principles, not the object.

## Principles
1. **As little design as possible.** Every part earns its place. If a groove, a ring, a texture or a label could be removed without losing meaning, remove it.
2. **Built from primitives.** Circles, rounded rectangles, pills and straight lines on a grid. No organic shapes, no bevels for their own sake, no ornament.
3. **The library's materials only.** A plate (`body`, `body-face`, `tone-*`), a keycap (`key-face`, `key-bevel`, `key-stand`), a dark cut or keybed (`keybed`, `keyline-*`, `recess`), a well (`track`, `recess-soft`), glass (`lcd`, `oled`), print (`ink`, `text`, `text-mute`). Reuse an existing part's recipe before writing a new one: a new knob starts from the trim or well knob, a new key from the key or pad key, a new slot from the slot fader.
4. **No imitation metal.** No chrome, no brushed steel, no knurling, no metallic multi-stop gradients, no screws. Tacto materials are matte plastic, painted plate and glass. One soft gradient along the light is the most a face gets.
5. **One accent, used for meaning.** The accent marks the one thing that matters: what is on, what is live, the main action. Everything else is plate, ink and grey. Never two accent things competing in one control.
6. **One typeface, small and exact.** Every word and figure on every control is Geist, the one sans-serif; no mono, no second family. Legends are `--tacto-f-label` capitals at 9 to 11px with open tracking (`.08em` to `.12em`), or a single figure in `--tacto-f-ui` light; figures are tabular. One line, short words: ON, OFF, A, B, 1, 2. A scale is fine hairlines and a few numbers.
7. **Proportion and alignment.** Sizes come from one variable and simple ratios (1/2, 1/3, 2/3). Centres line up; gaps repeat. The part sits on a square or 2:1 footprint so it drops into a device cell.
8. **Generous emptiness.** The face around a control is part of the design. Do not fill space with texture or extra rings.
9. **Behaviour you can read.** The state is visible from across the room: a lamp, a filled track, a key that stays down, a flag in a window. No focus ring after a click, a press or a drag: the ring is for someone moving by keyboard, and only then. A running device says so at once: its main key shows what pressing it will do now (Pause while running). Motion is short and mechanical: a press, a click from detent to detent, a spring back.
10. **Playful in one place only.** A colour, a sound or a motion can be the surprise. The form stays calm.

## Who it is for sets the scale
Decide the audience first and let it set sizes. A child, a cook with wet hands or someone across a room needs fewer controls, bigger targets (a key is at least a whole grid cell), figures they can read at arm's length (12px or more at the medium size, the hero's figures larger), and symbols instead of words. A studio tool can be denser and finer. Say the audience in the concept line.

## Symbols before words
A key says what it does with one symbol where one exists: `KEY_ICONS.play`, `pause`, `stop`, `reset`, `plus`, `minus`, `repeat`, `speaker`. A word is the fallback, one short word, in small capitals. Never a word that crowds its cap.

## The hero
A device has one hero (the display, the big dial, the pads). It takes the most cells, at least half the face, and fills them: its panel's inset is small and the part is sized to its cells, not floating in empty plate. Everything else is smaller, simpler and grouped under or beside it.

## One signature
A product has one detail you remember: the colour of the one accent part, an unexpected proportion, a motion, a sound. Choose it on purpose and name it in the concept. A small engraved model name (two or three letters and a number) on the plate is allowed, never a real brand.

## Before building: the concepts
Each concept is one line: the object, its one material move (raised, sunk, glass), what moves, what shows its state, and where the accent goes. Prefer the concept that needs fewest new parts. A concept that needs metal, a photo-real texture or a new material is the wrong concept.

## The critique pass (not optional)
After the first build, put the new part next to two library parts that are nearest to it (the page builder's stage can hold several: mount a `Tacto.createKey` and a `Tacto.createTrim` beside it) and screenshot light and dark. Then answer, in writing, before handing over:
- Does it look like the same family as its neighbours: the same plate, the same shadow depth, the same print size?
- What can be removed? Remove it.
- Is there exactly one accent thing, and does it mean something?
- Does any part read as metal, texture or ornament? Replace it with a library material.
- Is every legend short, in small capitals, and aligned?
- Would it sit in one or two grid cells of a device?
Fix what fails, rebuild, and look again. Then score the rubric below. Hand over only after a pass with no fixes and a full score, and keep the comparison screenshots out of the final page.

## The rubric
Score every build before handing it over, each 0 (fails), 1 (weak) or 2 (right), and write the table in the hand-over. Anything below 2 gets fixed and the build is scored again; hand over only at 2 across the board.

| # | Criterion | 2 means |
|---|---|---|
| 1 | Hero | one hero, at least half the face (on a product console, the screen: the largest part by far, at least two fifths), filling its cells |
| 2 | Accent | exactly one accent part, and it means something. On a product console: the one main action key, plus only the thin marks of what is current (a lamp, a cursor, a tab's underline); never a second accent face or a coloured knob |
| 3 | Print | one typeface (Geist) throughout; symbols on keys; words are one short word in small capitals that fit with room; figures tabular and readable for the audience |
| 4 | Materials | only library materials; no metal, texture, extra rings or ornament |
| 5 | Fit | nothing cramped, clipped or floating in dead space; edges and centres line up; true to scale: one key is about 19 mm, a knob on a console is the size of a keycap except the one wheel the hand rests on, and the whole has the proportions and the parts of a real object of its kind (`hardware.md`) |
| 6 | Signature | one deliberate memorable detail, named |
| 7 | Works | the behaviour is proven by driving it and reading the result (for a web product, every flow of the parity check in `products.md` passes); no focus ring after a click or drag, a ring when tabbed to |
| 8 | Family | beside library parts it looks like the same designer's work, light and dark |

## Smells that mean start again
- Gradients with more than three stops, or any that try to look shiny.
- Repeating patterns (knurls, ribs, threads) as decoration.
- A part that only makes sense in close-up: Tacto parts are read at arm's length.
- Several sizes of text, a second typeface (a mono, a system font), or text inside the moving part.
- An accent used for decoration, or two accents.
- A word on a key where a symbol exists, or a word that touches its cap's edge.
- A hero part floating in a panel with more empty plate than part.
- A device that could be anything: no audience, no signature.
- Out of scale: a knob as big as a third of a tablet, a key three times its neighbours for no reason, a plate with one small part in it. Ask how many millimetres across it would be.
- A product device with keys that do nothing, a logo or brand name on its face, or the web page simply shrunk onto the glass with its buttons still on it: the acts belong on keys, the glass only shows.
