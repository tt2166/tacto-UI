# Tokens

All tokens live in `src/styles/tokens.css` (shipped in `dist/tacto.css`) and are prefixed `--tacto-`. Components read only these. Set theme, accent and size with attributes on `<html>` (or one container that holds all three):

| Attribute | Values | Helper |
|---|---|---|
| `data-tacto-theme` | `light`, `dark` (absent: follow the system) | `setTheme('auto' \| 'light' \| 'dark', el?)` |
| `data-tacto-accent` | `orange`, `purple`, `green`, `blue` (absent: red) | `setAccent(...)` |
| `data-tacto-size` | `compact` (.65), `ios` (.775, default), `large` (1) | `setSize(...)` |

The helpers fire a `tacto-theme` event; canvas-drawn controls redraw on it (`onThemeChange`).

## Primitives
| Token | Light | Dark (graphite) |
|---|---|---|
| `--tacto-grey-0` … `--tacto-grey-900` | white → near-black ladder | graphite ladder, same order: `grey-0` is still the lit edge |
| `--tacto-ink-100` … `--tacto-ink-500` | light inks for print on dark material | same |
| `--tacto-red-500`, `orange-500`, `purple-500`, `green-500`, `blue-500` | the five accent primaries | same |
| `--tacto-shadow-rgb` | `0 0 0`, the one shadow colour | same |
| `--tacto-shadow-k` | `1` | `2`: shadow strength, applied on a curve |
| `--tacto-highlight` | white | `rgb(255 255 255 / .15)`, a sheen |
| `--tacto-s` | size scale, `.775` | same |

## Semantic
| Group | Tokens |
|---|---|
| Surfaces and text | `bg-page`, `bg-surface`, `text`, `text-mute`, `text-faint`, `ink`, `ink-faint`. In light, `text-mute`, `ink` and `scale-mark` are `grey-500` (about 3.7:1 on the page), and the faint pair sits between `grey-400` and `grey-600` (about 2.2:1); keep words that must be read in `text` or `text-mute` |
| Plates | `tone-1` to `tone-5` (plate and key shades, darkest to lightest), `plate-sheen` (the top-left light across a plate), `lamp-off` (an unlit lamp or a hole) |
| Screens | `lcd`, `lcd-ink` (grey LCD glass), `oled`, `oled-ink` (black OLED glass, the same in both themes) |
| Accent | `accent`, `on-accent` (label and ink on an accent face: white, dark green on the green accent), `track-active`, `indicator`, `glow-color`, `glow` |

`--tacto-on-accent` follows the accent by itself: where the browser supports relative colour it is computed from the accent's lightness (near-black print on a light accent such as orange or green, white on red, purple and blue), so a custom `--tacto-accent` needs no matching print colour.
| Tracks and marks | `track`, `track-h`, `indicator-off`, `dot-off`, `dot-inset`, `scale-mark`, `scale-mark-major`, `scale-figure` |
| Bodies | `body` (flat), `body-face` (domed face), `body-rim` (rim), `edge-outer`, `edge-inner`, `face-tilt` |
| Light and bevel | `light-angle`, `bevel`, `bevel-crisp`, `bevel-deep`, `crest` |
| Cuts | `keyline`, `keyline-w`, `keyline-tl`, `keyline-br`, `keyline-border`, `bevel-ring`, `bevel-ring-w`, `recess`, `recess-soft` (a shallow cut with no keyline, for tracks and wells), `recess-well` (the flat key stepper's sunken track as a box-shadow, for a pill of any width: the pill tabs' track), `recess-deep`, `recess-ring`, `lip`, `cast`, `cast-deep`, `cast-deep-side`, `sunk-shallow`, `sunk-mid`, `sunk-deep` |
| Turning faces | `turn-lit`, `turn-mid`, `turn-dark`, `turn` |
| Elevation | `shadow-soft`, `shadow-knob`, `shadow-raised`, `shadow-handle`, `shadow-handle-long`, `shadow-cap`, `shadow-cap-low`, `shadow-cap-down`, `tile-ring` |
| Keys | `keybed`, `keybed-gap`, `keybed-inset`, `key-round`, `key-circle`, `key-face`, `key-bevel(-down)`, `key-stand(-down)`, `key-face-dished`, `dish`, `dish-edge`, `pill-face`, `pill-edge`, `pill-lift(-down)`, `pill-face-dark`, `pill-lift-dark(-down)`, `black-key`, `black-key-bevel(-down)`, `key-grey` (the grey key finish, shared by `createKey`, `createPadKey` and `createFunctionKey`) |
| Display | `lcd`, `lcd-ink` |
| Type | One typeface, Geist, for every control. `f-ui` is the family; `f-label` (small tracked capitals) and `f-mono` (figures on readouts and screens) are the same Geist, kept as names for their role. Figures always set `font-variant-numeric: tabular-nums` so digits keep their width. Never name a font directly; the check flags it |
| Focus | `focus-width`: the width of every focus ring, `2px`, and `0px` while `<html data-tacto-input="pointer">`, which the library sets on any pointer press and clears to `keyboard` on any key. Rings are for the keyboard only; a click or drag never leaves one |
| Motion | `ease` (symmetric, for presses and colour), `ease-out` (settling glides), `spring` (a knob overshooting into place; `landingDelay` assumes this curve) |

## Writing a shadow
Every shadow alpha goes through the material curve so dark mode stays balanced:

```css
rgb(var(--tacto-shadow-rgb) / calc(.22 * var(--tacto-shadow-k) / (1 + .22 * (var(--tacto-shadow-k) - 1))))
```

Highlights are `var(--tacto-highlight)` or `color-mix(in srgb, var(--tacto-highlight) 60%, transparent)`.

## Shared recipes

| Token | What it is |
|---|---|
| `--tacto-cap-edge`, `--tacto-cap-edge-down`, `--tacto-cap-edge-pressed` | the edge of a keycap in a cut: standing, held down, and under the finger |
| `--tacto-glass-edge` | the keyline, inner shade and lit lip of a display's glass |
| `--tacto-glass-sheen`, `--tacto-oled-sheen` | the reflection across grey glass and across black glass |
| `--tacto-focus-ring` | the colour of every keyboard focus ring |
| `--tacto-field-ring` | the soft ring round a well that holds the caret |
| `--tacto-hover`, `--tacto-hover-down` | the active and pressed row on a raised surface |
| `--tacto-print-rule` | a printed hairline between rows |
