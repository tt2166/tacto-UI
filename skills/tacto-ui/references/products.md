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
| Sidebar or tab-bar destinations | a column of interlocked keys, one held down | `createKey({ variant: 'block', mode: 'latching', icon, lamp: true, badge: true })`, one cell each; set the others off when one goes on. With room for words, `align: 'start'` and `text` on a 2 × 1 key |
| The content area | one glass screen, the hero | `createListScreen` (rows, tabs, cursor, typing line); `createScreen` for a single big value |
| Tabs above the content | tabs printed on the glass | `createListScreen({ tabs })` |
| A filter, sort or view with 2 to 5 choices | a key-sized stepped knob beside its printed choices with a lamp each | `createSelector({ title, items })` in a 3 × 2 panel |
| A continuous setting (volume, zoom, price range) | a knob, fader or thumbwheel | `createTrim`, `createFader`, `createThumbwheel` |
| On/off setting | a switch | `createSwitch`, `createSlideSwitch` |
| Scroll, next, previous | transport keys, a scroll wheel, arrow keys, and the screen's own cursor | block keys with `KEY_ICONS.previous`, `next`; a horizontal `createThumbwheel` set to the cursor; `screen.step(±1)` |
| Autoplay, slideshow | a latching play key | block key, `KEY_ICONS.play` / `pause` |
| Acts on the selected item | a row of symbol keys under the screen | block keys: `heart`, `repost`, `bookmark`, `share`, `more`, `cart` |
| The main call to action | one wide accent key | `createKey({ variant: 'block', finish: 'accent', icon, text })`, spanning 2 × 1 |
| A side column (trends, suggestions, a chart) | panels on the glass beside the list | the screen's `asides`, redrawn with `screen.setAside` |
| Header buttons (search, new, more) | small symbols on the glass | the screen's `tools` |
| Notification badge | a lamp in the corner of the destination's key, lit only for something unread | `lamp: true, badge: true`, then `key.setCue(true)` |
| A number that matters (price, total, time left) | a readout or the screen's status | `createReadout`, `screen.setStatus()` |
| Typing (search, compose) | a line on the glass the computer's keyboard types on; a QWERTY block of real keys when typing is the main act | block keys with `text`; `screen.edit(placeholder)`, `screen.setText()`, `screen.text()`, `onSubmit` |
| Pictures, avatars | dithered blocks and initials on the glass | `thumb: n`, `glyph: 'a'` on a list item; never a fetched image |
| Progress, a level | a segment bar, a ruler | `createSegmentBar`, `createProgress` |

If the product needs a part that is not here, build it first with `/tacto-create`.

## 3. Draw it to scale
The device must be believable as an object you could hold. Decide its real size first, then let one grid cell be one key.

- **One cell is one key: about 17 mm.** Everything else is measured in keys.
- **Pick the object:** a tablet-sized desk console is 15 × 9 cells (about 255 × 153 mm); with a keyboard under it, 15 × 11; a handheld is 7 × 12; a pocket remote is 4 × 9. Say the size in millimetres in the concept line.
- **A knob is the size of a keycap** (a `createSelector` or `createTrim` of `size: 84` in a panel, which draws it at about four fifths of a cell). Never a knob wider than two keys on a console: a big dial belongs to a device whose whole job is that dial.
- **The screen is the largest part by far:** on a tablet console 12 × 9 cells, four fifths of the face, edge to edge in height.
- **Keys are square, one cell each.** Only Space, Enter, Shift, Delete and the one main action are wider.
- **Print is small**, as on real hardware: legends about a seventh of a key, never scaled up to fill a plate.
- **Choose the body** (`devices.md`, `seams`): a product console is a screen with two rails, so it is seamless (`seams: false`, `finish: 'flat'`); a face that is a matrix of equal keys keeps its seams.
- **Typing:** the glass has a typing line (`screen.edit`) that the computer's keyboard types on. Add a QWERTY block of real keys under the screen (rows 10 and on) only when typing is the product's main act (a messenger, a notes app); a feed that is mostly read does without.

The proven face for an app, seamless, 15 × 9 keys drawn on a half-key grid (`columns: 30, rows: 18, unit: 2`):

```
30 × 18, unit 2
        c1-4            c5 ........ c26               c27-30
 r1                   [ screen 22 × 18            ]
 r2-3   [ name      ] [  mark · tabs · tool       ] [ selector 4 × 3 ]  r2-4
 r5-16  [ place ×12 ] [  composer                 ] [ selector 4 × 3 ]  r5-7
        [ 2 × 2 each] [  posts      |  search     ] [ selector 4 × 3 ]  r8-10
        [ two columns] [             |  notice     ] [ act act  2 × 2 ]  r11-14
        [           ] [             |  news, trends] [ MAIN     4 × 2 ]  r15-16
 r17-18 [ speaker   ] [                           ] [ speaker  4 × 2 ]
```

- **Count the product's navigation first, and give every destination a key.** A page with eleven places and an account switcher gets twelve keys, two columns of six, each one key square, symbol only. The current one stays down with an accent bar (`bar: true`); a lamp in its corner appears only for something unread (`lamp: true, badge: true`, then `setCue`). Every key must open a working view, even a small one (a list that opens, toggles or answers). A two-row speaker (`createGrille({ holes: 5, rows: 2, fine: true })`) ends each rail.
- **The screen carries the page's content, part for part.** List what the page shows and map each to the glass: tabs for its feeds, the composer with its tools (`composer`), posts with their tick, note, media and quoted post, every count tappable (`onStat`), and the side column as `asides` (search field, notice with a button, dismissible news, trends with a menu each). Frame it (`frame: true`) with the device's own mark (`brand`).
- **Two ways to do each act:** on the glass where the page has it (tap the heart), and on a key for the selected row (the Like key). The main action is on the glass (the composer's button) and under the hand (the accent key, which sends what is written or puts the caret in the composer).
- Right rail, two keys wide: the selectors (how you see it), large plain caps with an accent index line (`index: 'line'`, `size: 112`) and lamps only; a 2 × 2 of acts on the selected row; the main action, accent, at the bottom.
- Keep it even: the selectors are the same part, every key is one key square, the rails share the screen's top and bottom edges, and nothing is placed off the grid.
- Every cell of a rail is used. A gap is filled by a part with a job (a speaker, the name), never by a blank or an oversized control.
- A product with one place and a few acts (a timer, a player, a calculator) is a small upright device instead; use the ordinary `/tacto-device` layouts.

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
