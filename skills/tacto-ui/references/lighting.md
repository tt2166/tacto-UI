# Lighting and physics

Every Tacto control sits in the same room under one key light. If a new control breaks one of these rules it will look pasted on, however good it is on its own.

## The light
- One key light, from the **top-left**, about 45° above the surface. Gradients run lit to shaded along `--tacto-light-angle` (135deg).
- Nothing else lights the room. There is one shadow colour (`--tacto-shadow-rgb`) and one highlight (`--tacto-highlight`), used at different strengths.

## The rules
1. **Raised parts** are lit on their top-left edges and shaded on their bottom-right edges (`--tacto-bevel`, `--tacto-bevel-crisp`, `--tacto-bevel-deep`).
2. **Drop shadows** fall down and to the right. Taller parts throw longer, softer, layered shadows (`--tacto-shadow-soft` < `--tacto-shadow-knob` < `--tacto-shadow-raised` < `--tacto-shadow-handle-long`).
3. **Sunk parts** (slots, recesses, cuts) are the reverse: a crisp dark keyline at the edge, shade on the top-left inner walls, light on the bottom-right inner walls and lip (`--tacto-recess`, `--tacto-keyline`, `--tacto-lip`).
4. Anything sitting **below a lip** receives that lip's shadow on its top-left side only (`--tacto-cast`).
5. **Depth sets darkness.** The deeper the cut, the darker its inside and the longer its lip's shadow (`--tacto-sunk-shallow`, `--tacto-sunk-mid`, `--tacto-sunk-deep`, `--tacto-cast-deep`).
6. **Curved and domed faces** shade along the light, from lit top-left to dark bottom-right (`--tacto-body-face`, `--tacto-body-rim`).
7. **Tracks, fills and printed marks** lie flush with the surface: flat colour, no light, no shadow (`--tacto-track`, `--tacto-track-active`, scale tokens).
8. **Accent glow is emitted, not lit.** It spreads evenly round the part that glows, whatever the light (`--tacto-glow`).
9. **Pressing moves a part straight away from you.** Its face keeps its tone. Its throw shrinks to a contact line, it gets very slightly smaller, and the lip above it now shades its top-left. Every pressable look has a `-down` twin with the same layers (`--tacto-key-bevel` / `--tacto-key-bevel-down`, `--tacto-shadow-cap` / `--tacto-shadow-cap-down`), so pressing is a straight transition.
10. **Every cut is drawn the same way:** a 2px keyline, paler top-left and darker bottom-right, inside a 2.5px flat bevel whose outer edge is soft (`--tacto-keyline-*`, `--tacto-bevel-ring`, `--tacto-recess-ring`). The slide switch's deep cut is the other shared recess (`FILTER.wellSlide` for SVG shapes).
11. **Keys stand in a dark keybed:** a bullnosed cap lit top-left casting down-right onto the bed (`--tacto-keybed`, `--tacto-key-bevel`, `--tacto-key-stand`). A dish is the reverse gradient of the face round it (`--tacto-dish` on `--tacto-key-face-dished`). Corners are concentric: the bed's radius is the key's radius plus the gap.
12. **Dark is the same room with darker material.** The light never moves. Graphite reflects less, so the lit edge dims to a sheen (`--tacto-highlight` is translucent white in dark) and shadows need more depth to read (`--tacto-shadow-k`). Every shadow alpha goes through the curve `X·k / (1 + X·(k − 1))`, so faint shadows gain most and deep ones never go black. Never write a dark-only shadow: write the light one through the curve.
13. **One accent at a time**, chosen from the primaries. Everything that fills or glows takes it (`--tacto-accent`).

## Things that turn
The light never turns with a knob. When a part rotates:
- Put shadows and sheens on a **still layer** under or over the rotating one. Only the marks (pointer, dimple, fin, flutes) rotate.
- A drop shadow on a rotating part is cast in **screen space**: put `filter: drop-shadow(...)` on a non-rotating wrapper round the rotating element.
- Edges of a rotating part that must stay lit top-left are **counter-rotated**. The rotary helper sets `--lx` and `--ly` (the light's direction in the part's own frame) and `--a` (the angle). Write `inset calc(var(--lx) * 1px) calc(var(--ly) * 1px) 0 <highlight>`, and gradients as `linear-gradient(calc(var(--tacto-light-angle) - var(--a)), ...)`.
- Round marks (a dimple, a dot) can be counter-rotated whole with `transform: rotate(calc(-1 * var(--a)))`.
- A glide (a click on the scale, a keyboard step) re-renders `--a`, `--lx` and `--ly` every frame, never just the end state.

## Things seen from a little above
The mode switch shows a key's top and its front face. Pressing drops the top straight down by the front face's height while the front slides away underneath; the key's foot never moves. A latched key keeps a sliver of front face. Raised keys sit taller and throw a long shadow onto the floor of the cut.

## Motion
- Presses are fast (about 60ms), releases spring back with a slight overshoot (`cubic-bezier(.3, 1.5, .5, 1)`, about 350ms).
- Stepped controls click from mark to mark with a short 100ms ease, also while dragging.
- Lamps strike bright, then settle.
- Respect `prefers-reduced-motion`: `tween()` jumps to the end, and each component drops its press and glide animations under that media query.
