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
| The main call to action | one wide accent key | `createKey({ variant: 'block', finish: 'accent', icon, text })`, spanning 4 × 1 |
| Notification badge | a lamp in the corner of the destination's key, lit only for something unread | `lamp: true, badge: true`, then `key.setCue(true)` |
| A number that matters (price, total, time left) | a readout or the screen's status | `createReadout`, `screen.setStatus()` |
| Typing (search, compose) | a QWERTY block of real keys typing on a line on the glass (the computer's keyboard works too) | block keys with `text`; `screen.edit(placeholder)`, `screen.setText()`, `screen.text()`, `onSubmit` |
| Pictures, avatars | dithered blocks and initials on the glass | `thumb: n`, `glyph: 'a'` on a list item; never a fetched image |
| Progress, a level | a segment bar, a ruler | `createSegmentBar`, `createProgress` |

If the product needs a part that is not here, build it first with `/tacto-create`.

## 3. Draw it to scale
The device must be believable as an object you could hold. Decide its real size first, then let one grid cell be one key.

- **One cell is one key: about 17 mm.** Everything else is measured in keys.
- **Pick the object:** a tablet-sized desk console is 15 × 11 cells (about 255 × 187 mm, the shape of a tablet); a handheld is 7 × 12; a pocket remote is 4 × 9. Say the size in millimetres in the concept line.
- **A knob is the size of a keycap** (a `createSelector` or `createTrim` of `size: 84` in a panel, which draws it at about four fifths of a cell). Never a knob wider than two keys on a console: a big dial belongs to a device whose whole job is that dial.
- **The screen is the largest part by far:** on a tablet console about 11 × 6 cells, three fifths of the top half.
- **Keys are square, one cell each.** Only Space, Enter, Shift, Delete and the one main action are wider.
- **Print is small**, as on real hardware: legends about a seventh of a key, never scaled up to fill a plate.
- **Anything typed needs a real keyboard**: if the product has search, posting, messaging or forms, the device carries a QWERTY block of real keys that type on the glass. Do not rely on the computer's keyboard alone.

The proven face for an app, 15 × 11:

```
15 × 11
 r1-6   [ place | screen × 11 ........................... | selector × 3 ]   three selectors, 3 × 2 each
 r7     [ prev play next | scroll wheel × 4 | act act act act | MAIN × 4 ]
 r8     [ esc  q w e r t y u i o p  @  #  | delete × 2 ]
 r9     [ shift × 2 | a s d f g h j k l  ,  . | enter × 2 ]
 r10    [ !  z x c v b n m  ?  '  - | ◀ ▲ ▼ ▶ ]
 r11    [ name plate × 3 | space × 9 | speaker × 3 ]
```

- Top left, a column of six destination keys, one cell each, symbol only: where you are. The current one stays down with its symbol darker; a lamp in its corner lights only for something unread (`lamp: true, badge: true`, then `setCue`).
- The screen beside them: what you see. Right of it, the selectors: how you see it.
- Row 7 is the action row: transport, a horizontal `createThumbwheel` that scrolls the list, the acts on the selected item, and the main action at the right end under the hand.
- Rows 8 to 11 are the keyboard. Letters open the typing line by themselves (a search line on the Search place, the compose line elsewhere); Enter submits, Esc closes, the arrows move the cursor and change tab. Every key does something.
- Every row is full. A gap is filled by a part with a job (a wheel, a speaker, the name plate), never by a blank or an oversized control.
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
