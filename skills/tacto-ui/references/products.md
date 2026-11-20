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
Start from `hardware.md`: write the part list before the layout, and give each job exactly one part. A job is never on a key and on the glass at once.

| On the web | On the device | Part |
|---|---|---|
| Sidebar or tab-bar destinations | a column of interlocked keys beside the display, one held down | `createKey({ variant: 'block', mode: 'latching', icon, bar: true, lamp: true, badge: true })`, one key each; set the others off when one goes on |
| The content area | one display, the hero | `createListScreen({ frame: true, title, gauge: true, softkeys: [] })`; `createScreen` for a single big value |
| Tabs, filters, sorts, a refresh: the views of the current place | soft keys: a row of slim blank keys under the display, each named on the glass directly above it, the active one marked in the accent | block keys of 3 × 1 half-key cells; `screen.setSoftkeys(labels, lit)` whenever the place or the state changes; a key with no job here has no label and is disabled |
| Scroll, next, previous | one wheel under the right hand: a detent moves the selection one item, a push opens it | `createEncoder({ degreesPerStep: 15, sound: false, onTurn: (steps) => screen.step(steps, 'pointer'), onPress: open })` in a panel printed `Scroll · Push` |
| Acts on the selected item | a block of symbol keys under the wheel | block keys: `reply`, `repost`, `heart`, `bookmark`; `back` leaves whatever is open |
| The main call to action | the one accent key, bottom right | `createKey({ variant: 'block', finish: 'accent', icon })` |
| Notification badge | a lamp in the corner of the destination's key, lit only for something unread | `lamp: true, badge: true`, then `key.setCue(true)` |
| A continuous setting (volume, zoom, price range) | a knob, fader or thumbwheel | `createTrim`, `createFader`, `createThumbwheel` |
| One choice among 2 to 5 that is always in view (a mode, a source) | a key-sized stepped knob with a lamp for each choice | `createSelector({ title, items })`; use it when there is no display to name soft keys |
| On/off setting | a switch | `createSwitch`, `createSlideSwitch` |
| Autoplay, slideshow | a latching play key | block key, `KEY_ICONS.play` / `pause` |
| A number that matters (price, total, time left) | the display's status line, or a readout | `screen.setStatus()`, `createReadout` |
| Typing (search, compose) | a line that opens on the glass, typed on from the paired computer's keyboard; a QWERTY block of real keys only when typing is the main act | `screen.edit(placeholder)`, `screen.setText()`, `screen.text()`, `onSubmit`; while it is open the soft keys become `Cancel` and `Send` |
| Pictures, avatars | dithered blocks and initials on the glass | `thumb: n`, `glyph: 'a'` on a list item; never a fetched image |
| Progress, a level | a segment bar, a ruler | `createSegmentBar`, `createProgress` |
| A side column, header buttons, a settings page | left out, or folded into a place | say what you dropped |

If the product needs a part that is not here, build it first with `/tacto-create`.

## 3. Draw it to scale
The device must be believable as an object you could build. Decide its real size and its parts first (`hardware.md`), then draw them on the grid.

- **One key is about 19 mm** (a 17 mm cap and its gap). On a console draw on a half-key grid (`unit: 2`), so a soft key can be half a key deep.
- **Pick the object:** a desk console is about 13 × 6.5 keys (26 × 13 half-key cells, about 256 × 130 mm); a handheld is 7 × 12 keys; a pocket remote is 4 × 9. Say the size in millimetres in the concept line.
- **The display is the largest part by far** and has a real shape: 9 × 6 keys is an 8-inch class 3:2 panel. Its edges are the datums everything else lines up on.
- **One wheel, sized for the hand:** the control used most (moving through items) is a wheel of two to two and a half keys across (`fit: 2` in a 6 × 6 panel, about 45 mm). Any other knob is the size of a keycap.
- **Keys are square, one key each.** Soft keys are one and a half keys wide and half a key deep. Nothing else has its own size.
- **Print is small**, as on real hardware: legends about a seventh of a key, never scaled up to fill a plate.
- **Choose the body** (`devices.md`, `seams`): a product console is a display with keys round it, so it is seamless (`seams: false`, `finish: 'flat'`); a face that is a matrix of equal keys keeps its seams.
- **Count the parts:** about twenty controls or fewer, one accent part.

The proven face for an app, seamless, on a half-key grid (`columns: 26, rows: 13, unit: 2`):

```
26 × 13, unit 2
        c1-2        c3 ................ c20        c21 ...... c26
 r1-2   [ place ]   [ status line            ]   [               ]
 r3-4   [ place ]   [                        ]   [  wheel 6 × 6  ]
 r5-6   [ place ]   [  the list              ]   [  Scroll·Push  ]
 r7-8   [ place ]   [                        ]   [ act  act  act ]
 r9-10  [ place ]   [                        ]   [ act  back MAIN]
 r11-12 [ place ]   [ soft-key labels        ]   [ speaker 6 × 2 ]
 r13                [ sk ][ sk ][ sk ][ sk ][ sk ][ sk ]  [ name ]
```

- Left, one key wide: six place keys, symbol only, running from the display's top edge to its bottom edge. The current one stays down with an accent bar on its left edge (`bar: true`); a lamp in its corner appears only for something unread.
- Centre, 18 × 12 cells: the display, framed (`frame: true`), with three bands that never change: the status line (the place at the left, the position at the right), four or five large items with one selected, and the soft-key bar. A gauge at the right edge shows how far through the list the selection is.
- Under the display: six blank soft keys, each centred under its label. Home names them `For you · Following · Lists · Latest · Media · Refresh`; another place names its own and leaves the rest blank.
- Right, three keys wide: the wheel at the top (the hand rests here), the acts on the selected item and Back under it, the accent key at the bottom right, then the speaker and the model name.
- Each job is there once: no tabs, tools or buttons on the glass, no arrow keys beside the wheel.
- A product with one place and a few acts (a timer, a player, a calculator) is a small upright device instead; use the ordinary `/tacto-device` layouts.

## 4. Make it work
- Hold real state in the script: the items, which are liked or saved, the current place, filter and sort. Every key changes that state and redraws the screen from it. No key is decoration.
- Mock data: 6 to 10 believable items, invented names and text, lower-case and short. Never real people, real posts, real brands or their marks.
- Redraw the soft-key bar from the same state as the list (`screen.setSoftkeys(labels, lit)`), and give each soft key its current job as its `aria-label`, so the glass, the keys and a screen reader never disagree.
- Back always undoes one level: close the typing line, leave the opened item, clear a search, then go Home.
- The screen's status says where you are in few figures (`2 / 7`, `#coffee`, a total). The glass shows state, never instructions.
- Sounds come from the parts. Add `Tacto.playSound` only for an event the product itself has (a sent message, an alarm).

## 5. Branding
The device is yours, not theirs. No logos, wordmarks, brand colours or product names on the face or in the file name. Name it for its job with a model number (Feed F-1, Shop S-2), and say in the hand-over which product it is modelled on. The accent stays the page's accent.

## 6. Parity check
Before the rubric, list the flows from the inventory and drive each one with a script, reading the screen to prove it (see `../../tacto-device/examples/feed-console/`):

| Flow | Proof |
|---|---|
| go to each place | the row count and the title change; one nav key is down |
| each soft key in each place | the first row or the count changes; its label on the glass is marked |
| move through items | a detent of the wheel moves the selection one row, by keyboard and by dragging; the status counts; a push opens the item and Back leaves it |
| each act on an item | the count and its mark change; a saved item appears under Saved |
| the main act | the typing line opens, the soft keys become Cancel and Send, and the new item appears where the product would put it |
| signals | the lamp is lit, and clears when the place is opened |

Every flow must pass. A flow you could not build is named in the hand-over, not hidden.
