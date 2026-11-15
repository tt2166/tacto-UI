# Authoring: new controls and whole pages

Everything the library's own controls are built from is public, so a new control or a device can be written anywhere: in TypeScript inside a tacto-ui checkout, or in plain JavaScript against the `Tacto` global in one page. This file is what `tacto-create` and `tacto-device` build with.

## The page builder

`scripts/page.mjs` (in this skill) turns a script, and optionally a stylesheet, into one self-contained HTML file: the fonts, `tacto.css` and `tacto.iife.js` are inlined from `assets/`, so the page opens from disk and fetches nothing.

```sh
node <skills>/tacto-ui/scripts/page.mjs --script time-disc.js --style time-disc.css --title "Time disc" --kind createTimeDisc
node <skills>/tacto-ui/scripts/page.mjs --script time-disc.js --script kids-timer.js --style time-disc.css --title "Kid's timer" --kind createDevice --mode device
```

It writes `tacto-<title>.html` in the working directory (`--out` to choose). The page has a bar with the name, a sun and moon theme switch and a sound button (both made from the library), and one card: the stage and a footer line. `?theme=light|dark` and `?size=compact|ios|large` in the URL set the look, which is how screenshots and links show a theme; `?embed` drops the bar, the footer and the card's frame for showing the page inside another (an iframe).

`--script` and `--style` can be given more than once: a device made with `/tacto-device` passes the script of a part made with `/tacto-create` first, then its own. Scripts run in that order.

Your script runs after the library, with two globals:

| Global | What it is |
|---|---|
| `Tacto` | the whole library: every `createX`, the tokens helpers, and the authoring kit below |
| `TactoPage` | `mount(part, { read })` puts `part.el` in the stage and, given `read(value) => string`, keeps the footer readout in step; `say(text)` sets the readout; `stage` is the element; `solo` is true when this is the only script, so a control's file mounts its own demo only `if (TactoPage.solo)` and a device can reuse the file |

Wrap the script in a function (`(function () { ... })();`) so its names stay local.

`scripts/look.mjs page.html [--press "<selector>"]` opens it in Chromium (when Playwright is installed), saves `-light.png` and `-dark.png` (and a held-down pair with `--press`), and fails on any console error or anything loaded from outside. Without Playwright it says so, and the page must be opened by hand.

## The authoring kit

| Helper | Use |
|---|---|
| `createCore(el, initial, onChange)` | the value, `disabled`, `emit(source, committed)`, `addCleanup(fn)` |
| `exposeControl({ el, core, render, normalise, applyDisabled }, extra)` | turns the core into the public control: `value`, `set(value, { silent })`, `setDisabled`, `onChange`, `destroy`, plus `extra` |
| `applyBase(el, 'tacto-<block>', { label, className })` | the block class, `aria-label`, `tabindex` |
| `h(tag, className, attrs, children)`, `span(className, children)`, `svg(tag, attrs, parent)`, `svgFromMarkup(viewBox, markup, className)` | elements |
| `onDrag(el, { canStart, start, move, end })` | pointer drag with capture; returns a stop function |
| `focusQuietly(el)` | takes focus during a press or drag (so the keys work next) without the keyboard focus ring; never `el.focus()` in a pointer handler |
| `trackPress(el, onPress)` | sets `data-pressed` while held (use instead of `:active`, which iOS Safari ignores) |
| `holdToRepeat(button, step)` | press and hold to repeat, speeding up |
| `angleFromCentre(el, event)`, `distanceFromCentre(el, event)` | for anything turned |
| `attachKeyPress(el, button, core, { mode, sound, onPress })` | the whole key behaviour: momentary or latching, pointer and Space/Enter, sounds, `data-down` and `data-state` |
| `attachPullTurn(el, core, { min, max, step, pullRange, sound, format })` | the volume knob's pull-to-turn drag, keys and ticks for any knob |
| `createRotary(options)` | a complete turning control to restyle |
| `controlSound(options.sound, el)` | `play(name, { delay, pitch, gain })`; `delay` is in milliseconds |
| `travelSound(sound, fraction, { notches, voice })` | `move(fraction, audible)` and `step(fraction)`: ticks between notches and `stop` at the ends |
| `tween(from, to, ms, onFrame, ease)` | one animation; returns `{ cancel }` |
| `landingDelay(part)` | when a spring transition lands, for the landing sound |

`source` is `'pointer' | 'keyboard' | 'wheel' | 'api'`. Only user sources sound and only they should change anything outside the control; `set()` never emits unless asked.

## The shape of a control

```js
(function () {
  var T = window.Tacto;
  function createThing(options) {
    options = options || {};
    var el = T.h('button', undefined, { type: 'button', role: 'switch' });
    T.applyBase(el, 'tacto-thing', { label: options.label || 'Thing', className: options.className });
    var core = T.createCore(el, !!options.value, options.onChange);
    var sound = T.controlSound(options.sound, el);
    var render = function () {
      el.setAttribute('aria-checked', String(core.value));
      el.dataset.state = core.value ? 'on' : 'off';
    };
    var flip = function (source) {
      if (core.disabled) return;
      core.value = !core.value;
      sound.play(core.value ? 'switch-on' : 'switch-off');
      render();
      core.emit(source, true);
    };
    var onClick = function (event) { flip(event.detail === 0 ? 'keyboard' : 'pointer'); };
    el.addEventListener('click', onClick);
    core.addCleanup(function () { el.removeEventListener('click', onClick); });
    render();
    return T.exposeControl({ el: el, core: core, render: render, normalise: Boolean, applyDisabled: function (off) { el.disabled = off; } }, {});
  }
  window.createThing = createThing;
  TactoPage.mount(createThing({ label: 'Power' }), { read: function (on) { return on ? 'On' : 'Off'; } });
})();
```

The worked examples are `../tacto-create/examples/time-disc/` (a kid's time disc: a round well with the minutes left printed as one accent wedge, a minute scale round it, a still hub; drag round it, keys, wheel), `../tacto-create/examples/lamp-button/` (a big latching button whose ring fills with the accent and glows when on) and `../tacto-device/examples/kids-timer/` (the time disc as the hero of a 3 × 4 device with two symbol keys and a speaker). Each scored 2 on every line of the rubric in `design.md`. Read `design.md` before building anything.

## Styling rules that the check enforces
- Classes are BEM under `tacto-<block>`; state on `data-state`, look on `data-variant`.
- Colours only from `--tacto-*` tokens (`tokens.md`). The grey ladder is `0, 50, 100, 150, 200, 250, 300, 400, 500, 600, 700, 900`; there is no 800, and an unknown token makes the whole declaration fall back silently, which is why the check names it.
- A private custom property is `--tacto-<block>-<name>`, never a bare `--tilt`.
- Every shadow alpha goes through the material curve; highlights are `--tacto-highlight` mixed with `transparent`.
- A focus ring is drawn only for the keyboard: `outline: var(--tacto-focus-width) solid var(--tacto-accent)` on `:focus-visible`, never a fixed `2px`, and focus taken in a pointer handler goes through `focusQuietly(el)`. A plain `el.focus()` there makes the browser treat it as keyboard focus, and the ring stays on the part after a drag. `look.mjs` presses and drags every control on the page and fails if a ring is left.
- One typeface: fonts come only from `var(--tacto-f-ui)`, `--tacto-f-label` or `--tacto-f-mono`, all Geist, never a named family; figures carry `font-variant-numeric: tabular-nums`. A canvas reads the family with `readToken(el, 'f-ui')`.
- No `:active`, no animated `filter`, no `!important`, no comments, no outside URLs.

## Lessons from building with it
- Shading that must stay true while a part moves sits on a layer that does not move: the time disc's wedge is flat print inside a still well, and the hub over it never turns.
- A first try at this kit, a chrome bat-handle toggle with a knurled nut, was rejected as out of family: imitation metal and decorative texture. Build from the library's matte materials and critique against its parts (`design.md`).
- Keys carry symbols (`KEY_ICONS`). A word on a raised key is too big at the key's own legend size: give the key a `className` and set `.your-class .tacto-key__text` in small mono capitals.
- Keys go straight into a device's grid, where the bezel is their keybed. Put inside a panel, a raised key draws its own square bed and the row turns heavy (tried and rejected in the kid's timer).
- A hero sized to its cells: the time disc first floated in its panel with its figures cramped at the edge; it reads as a product once its panel inset is 2 and its scale sits inside the disc's own box.
- A knob's arrow key moves at least one step, and the pull-turn knobs move a little more: test with `aria-valuenow`, not by counting presses.
- Leave room for travel: anything that swings or slides needs its whole path inside the element, or it draws over its neighbours.

Before changing anything in `src/core/`, read `engine.md`: it holds the reasons the code cannot carry in comments, and the browser quirks each part handles.

## Recipes: build from these, never from scratch

A part that is drawn by hand with its own shadows will look pasted on beside the others. Every surface in the library is one of six recipes; copy the recipe, and compose real parts (`createKey`, `createButton`) where a part already exists.

| You need | Recipe | Seen in |
|---|---|---|
| A key, or keys joined in a row or column | A **cut**: an outer box with `padding: var(--tacto-bevel-ring-w)`, and inside it a well with `border: var(--tacto-keyline-border)`, `border-color: var(--tacto-keyline-tl) var(--tacto-keyline-br) var(--tacto-keyline-br) var(--tacto-keyline-tl)`, `background: var(--tacto-keyline-br)`, `box-shadow: var(--tacto-recess-ring)`, `overflow: hidden` and a 2px gap between keys. Each **keycap** is `background: var(--tacto-key-face)` with `box-shadow: var(--tacto-cap-edge)`; held down it is `var(--tacto-face-tilt)` with `var(--tacto-cap-edge-down)`; under the finger it also shrinks to `scale(.985)` in 70 ms. Inner corners are 3px; the end keys take the well's radius less 2px | button, tabs, dropdown, toggle group, pagination, menubar, side tabs, accordion, calendar, date picker |
| A round key | `createKey({ variant: 'round', plate: false, size })`. Never a hand-drawn circle | carousel, calendar, page wheel, menu, drawer |
| Somewhere to type, or a recessed tray | A **well**: `background: var(--tacto-track)`, `box-shadow: var(--tacto-recess-soft)`, radius 12; with focus inside, `var(--tacto-recess), var(--tacto-field-ring)`. Text is 400 16px | input, combobox, code input, command palette, scroll area, resizable |
| A layer that floats | A **raised surface**: `background: var(--tacto-body-face)`, `box-shadow: var(--tacto-bevel), var(--tacto-shadow-raised)`, radius 18 (24 for a dialog or drawer), 6px padding round rows. A **row** is 38px high, radius 12, 500 14px in `--tacto-text-mute`; the active row is `var(--tacto-hover)` and full `--tacto-text`, pressed `var(--tacto-hover-down)`. Place it with `createFloating` | dropdown, menu, combobox, popover, dialog, drawer, command palette |
| A panel that stays on the page | A **plate**: the same face and bevel with `var(--tacto-shadow-soft)` | card, alert, toolbar, navbar, data table, calendar |
| A display | **Glass**: `background: var(--tacto-lcd)` (grey) or `var(--tacto-oled)` (black), `box-shadow: var(--tacto-glass-edge)`, small radius (4 to 8), and a sheen in `::after` (`var(--tacto-glass-sheen)` on grey glass, `var(--tacto-oled-sheen)` on black). A larger display sits in a bezel plate, as the screen does | screen, LCD, meter, bar graph, breadcrumb, carousel, code block |

- Print on a keycap is 500 14px with `text-shadow: .5px .5px 0 var(--tacto-highlight)`, in `--tacto-text-mute` until the key is on. Small capitals are 600 10px with `.09em` tracking.
- A lamp is 6px, `var(--tacto-dot-off)` with `var(--tacto-dot-inset)`, and when lit `var(--tacto-indicator)` with `var(--tacto-glow)`.
- A focus ring is `var(--tacto-focus-ring)`, never the accent: inside a cut it is an outline with `outline-offset: -5px`; round a whole part it is `box-shadow: 0 0 0 var(--tacto-focus-width) var(--tacto-focus-ring)`.
- Keys that are drawn again on every render (page numbers, calendar days, menu rows) get their pressed look from `trackPressWithin(root, selector)`; fixed keys from `trackPress(el)`.
- Do not use the keybed tokens (`--tacto-key-bevel`, `--tacto-shadow-cap`, `--tacto-key-stand`) outside a dark keybed: on a light tray they read as a different material.
