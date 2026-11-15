# The engine and the browser quirks it handles

The code has no comments, so the reasons live here. Read this before changing `src/core/`.

## Shape

- One job per file: `control.ts` (the value contract), `pointer.ts` (press and drag), `focus.ts` (keyboard or pointer), `haptics.ts`, `theme.ts`, and `sound/` (`dsp.ts` and `voices.ts` make the kit, `engine.ts` plays it, `control-sound.ts` is what a control calls, `typing.ts` is the sound of text entry).
- Data in tables, behaviour in small functions: `VOICES` (a recipe per voice), `VOICE_HAPTICS` (voice to feel), `HAPTIC_MS`, `LCD_GLYPHS`, `KEY_ICONS`. A new voice, feel or glyph is one row, never a new branch.
- A control never touches Web Audio or the vibration API. It calls `controlSound(options.sound, el)` once and then `sound.play(voice)`; sound, stereo place and haptic all follow from the voice. Text fields call `playTyping(sound, event)`.
- Anything that floats over the page (menus, popovers, the combobox list, the date picker) goes through `createFloating(layer, { anchor, owner })` in `floating.ts`: it appends the layer to `document.body`, places it beside the anchor, flips and clamps it to the viewport, follows scroll and resize, and closes on Escape or a press outside the layer and its owner. A component never positions a layer by hand.
- Everything page-wide installs itself once behind a guard (`armSound`, `watchInputMode`) and checks for `document` first, so the library can be imported on a server.
- Errors are never swallowed: sound and haptic failures go to `console.warn` with a `tacto-ui:` prefix.
- Every control's `destroy()` removes what it added. Page-wide listeners stay for the page's life.

## Quirks, and what handles them

| Quirk | Handled by |
|---|---|
| Audio may only start inside a user gesture, and on iOS only on some (touch end, click) | `armSound` unlocks on pointerdown, pointerup, touchend, click and keydown |
| Safari parks an audio context when the tab is hidden, the screen locks or other audio plays, and does not bring it back | `engine.ts` resumes on every play and when the page becomes visible again |
| Safari has no vibration API; iOS 18 plays its system tick only when a `switch` checkbox is toggled through its label, inside a user gesture, and only if the switch is rendered | `haptics.ts` keeps one hidden, rendered switch and clicks its label |
| A label click moves focus to its input, which would blur a field or close a popup | that label is `inert` |
| A click that also moves a value would buzz twice | haptics within 30 ms collapse into one; travel ticks are held to one per 45 ms |
| `:active` does not fire for touches in iOS Safari | `trackPress(el)` sets `data-pressed`; style that (`check.mjs` flags `:active`) |
| A text field matches `:focus-visible` even when clicked, and typing is not navigating | `focus.ts` tracks pointer or keyboard itself; keys typed in a field do not switch to keyboard mode (Tab does) |
| Focus taken in a pointer handler can draw a ring | `focusQuietly(el)`; rings use `var(--tacto-focus-width)`, which is `0` in pointer mode |
| Safari's Tab key skips buttons unless they carry an explicit `tabindex` | `h('button')` sets `tabindex="0"` |
| Soft keyboards report `Unidentified` or `Process` instead of the key | `typedKey` counts them as characters |
| A held key auto-repeats | `playTyping` plays repeats 5 dB down |
| Relative colour (`oklch(from …)`) is not everywhere | the automatic `--tacto-on-accent` sits in `@supports`; older browsers keep the fixed value |
| iPhone Safari loses `touch-action` under CSS `zoom` | parts scale with `transform` or with a size variable, never `zoom` |
