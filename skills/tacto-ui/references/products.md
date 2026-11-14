# Web product to device

How to answer "what would this web product look like as a piece of hardware?" The result is judged on two things at once: it works like the product (every main flow, on mock data), and it is a calm, exact object in the spirit of small music hardware. A beautiful shell that does nothing fails; so does a working app with keys glued round it.

## 1. Take the product apart
Write this inventory before any layout. If you can open the product, look at it; otherwise work from what the person says and say what you assumed.

| Ask | Example (a social feed) |
|---|---|
| Places: the top-level destinations | Home, Search, Alerts, Messages, Saved, Profile |
| The content: what one item is, and its parts | a post: author, handle, age, text, picture, counts |
| Views of the content: tabs, filters, sorts, density | For you / Following / Lists; Latest / Popular / Media |
| Acts on one item | like, repost, save, hide, open |
| The one main act | write a post |
| Moving through it | scroll, next, previous |
| Signals | unread alerts and messages |

Keep the five to seven things people do most. Drop settings, onboarding, ads and anything that needs a second screen. Say what you dropped.

## 2. Give every job a part
One job, one part. Never two parts for the same job unless they are kept in step (a tab on the glass and the selector knob for the same choice).

| On the web | On the device | Part |
|---|---|---|
| Sidebar or tab-bar destinations | a column of interlocked keys, one held down | `createKey({ variant: 'block', mode: 'latching', align: 'start', icon, text })`, spanning 2 × 1; set the others off when one goes on |
| The content area | one glass screen, the hero | `createListScreen` (rows, tabs, cursor, typing line); `createScreen` for a single big value |
| Tabs above the content | tabs printed on the glass | `createListScreen({ tabs })` |
| A filter, sort or view with 2 to 5 choices | a stepped knob beside its printed choices with a lamp each | `createSelector({ title, items })` in a 3 × 2 panel |
| A continuous setting (volume, zoom, price range) | a knob, fader or thumbwheel | `createTrim`, `createFader`, `createThumbwheel` |
| On/off setting | a switch | `createSwitch`, `createSlideSwitch` |
| Scroll, next, previous | transport keys, and the screen's own cursor | block keys with `KEY_ICONS.previous`, `next`; `screen.step(±1)` |
| Autoplay, slideshow | a latching play key | block key, `KEY_ICONS.play` / `pause` |
| Acts on the selected item | a row of symbol keys under the screen | block keys: `heart`, `repost`, `bookmark`, `share`, `more`, `cart` |
| The main call to action | one wide accent key | `createKey({ variant: 'block', finish: 'accent', icon, text })`, spanning 3 × 1 |
| Notification badge | a lamp on the destination's key | `lamp: true`, then `key.setCue(true)` |
| A number that matters (price, total, time left) | a readout or the screen's status | `createReadout`, `screen.setStatus()` |
| Typing (search, compose) | a line on the glass, typed from the computer's keyboard | `screen.edit(placeholder)`, `screen.text()`, `onSubmit` |
| Pictures, avatars | dithered blocks and initials on the glass | `thumb: n`, `glyph: 'a'` on a list item; never a fetched image |
| Progress, a level | a segment bar, a ruler | `createSegmentBar`, `createProgress` |

If the product needs a part that is not here, build it first with `/tacto-create`.

## 3. Lay it out as a console
The proven face for an app is a landscape console, about 10 × 7 cells:

```
10 × 7  [ nav nav | screen screen screen screen screen | select select select ]
        [ nav nav | screen screen screen screen screen | select select select ]
        [ nav nav | screen screen screen screen screen | select select select ]
        [ nav nav | screen screen screen screen screen | select select select ]
        [ nav nav | screen screen screen screen screen | select select select ]
        [ nav nav | screen screen screen screen screen | select select select ]
        [ act | prev | play | next | act | act | act | MAIN  MAIN  MAIN ]
```

- Left: where you are (destinations). Centre: what you see (the screen, the hero, the largest part by far). Right: how you see it (selectors, 3 × 2 each). Bottom: what you do (transport, item acts, the main act at the right end, under the hand).
- The same order as reading the product: go somewhere, look, tune the view, act.
- A product with one place and a few acts (a timer, a player, a calculator) is a small upright device instead; use the ordinary `/tacto-device` layouts.
- A phone-first product can be an upright handheld: screen on top (4 × 5), a row of four destination keys, a row of acts.

## 4. Make it work
- Hold real state in the script: the items, which are liked or saved, the current place, filter and sort. Every key changes that state and redraws the screen from it. No key is decoration.
- Mock data: 6 to 10 believable items, invented names and text, lower-case and short. Never real people, real posts, real brands or their marks.
- Keep twin controls in step both ways (`knob.set(value, { silent: true })`, `screen.setTab(index)`).
- The screen's status says where you are in few figures (`2 / 7`, `#coffee`, a total). The glass shows state, never instructions.
- Sounds come from the parts. Add `Tacto.playSound` only for an event the product itself has (a sent message, an alarm).

## 5. Branding
The device is yours, not theirs. No logos, wordmarks, brand colours or product names on the face or in the file name. Name it for its job with a model number (Feed F-1, Shop S-2), and say in the hand-over which product it is modelled on. The accent stays the page's accent.

## 6. Parity check
Before the rubric, list the flows from the inventory and drive each one with a script, reading the screen to prove it (see `../../tacto-device/examples/feed-console/`):

| Flow | Proof |
|---|---|
| go to each place | the row count and the title change; one nav key is down |
| change tab, filter, sort | the first row changes; the twin control follows |
| move through items | the cursor's row changes; the status counts |
| each act on an item | the count and its mark change; a saved item appears under Saved |
| the main act | the new item appears where the product would put it |
| signals | the lamp is lit, and clears when the place is opened |

Every flow must pass. A flow you could not build is named in the hand-over, not hidden.
