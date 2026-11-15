# List screen (`createListScreen`)

`createListScreen(options): ListScreenControl` — value: the index of the current row.

A glass display for an app's content: a header (tabs, or a title, and a short status at the right), a scrolling list of rows, and a line you can type on. It is the screen of a device that stands in for a web product (`../products.md`). One row is the cursor, marked with an accent bar. OLED glass by default: black with near-white print in both themes.

A row can carry a round `glyph` (an initial, in place of an avatar), a `title` and `meta` on one line, a `text`, a row of `stats` (a small symbol and a figure, drawn in the accent when `on`), and a `thumb`: a dithered block drawn in code that stands for a picture. Nothing is fetched.

```ts
import { createListScreen } from 'tacto-ui';

const screen = createListScreen({
  tabs: ['For you', 'Following'],
  items: posts.map((post) => ({ title: post.name, meta: '@' + post.handle, text: post.text, glyph: post.name[0], thumb: post.picture,
    stats: [{ icon: 'reply', value: post.replies }, { icon: 'like', value: post.likes, on: post.liked }] })),
  onTab: (tab) => showFeed(tab),
  onOpen: (index) => openPost(index),
  onChange: (index) => screen.setStatus(`${index + 1} / ${posts.length}`),
});
device.add(screen, { span: [5, 6] });
nextKey.onChange(() => screen.step(1));
```

| Option | Type | Default | |
|---|---|---|---|
| `items` | `ReadonlyArray<ListItem>` | `[]` | `{ title, meta?, text?, glyph?, stats?, thumb?, flag? }`; `flag` prints an accent dot after the title (unread) |
| `value` | `number` | `0` | the cursor's row |
| `tabs` | `ReadonlyArray<string>` | none | printed in the header; the current one is underlined in the accent |
| `tab` | `number` | `0` | |
| `title` | `string` | none | shown in the header in place of the tabs while it is not empty |
| `status` | `string` | none | a few figures at the header's right |
| `empty` | `string` | `'Nothing here'` | shown when there are no rows |
| `glass` | `'oled' \| 'lcd'` | `'oled'` | `lcd` is the grey glass with dark print |
| `density` | `'comfort' \| 'compact' \| 'focus'` | `'comfort'` | `compact`: one line of text, no stats or thumbs; `focus`: the current row large with its picture, the others dimmed |
| `scale` | `number` | `1` | multiplies every size on the glass; raise it (1.2 to 1.4) when the screen spans most of a tablet-sized device |
| `frame` | `boolean` | `false` | insets the content from the glass's edge, so the header rule and row lines stop short of it, like a display behind a black bezel |
| `brand` | `string` | none | a short mark printed bold at the header's left (the device's own model name, never a real brand) |
| `tools` | `ReadonlyArray<ListTool>` | none | `{ icon: 'search' \| 'plus' \| 'more', label, onPress }`: small symbol buttons at the header's right, after the status |
| `asides` | `ReadonlyArray<ListAside>` | none | a second column on the glass, right of the list: each aside is `{ title?, meter?: number[], items?: [{ title, meta?, glyph?, action?, on? }], onPick?, onAction? }`. `meter` draws a row of dot bars (levels 0 to 1); an item with `action` gets a pill button (`on` fills it), `onPick(index)` fires when an entry is pressed and `onAction(index)` when its button is |
| `onTab` | `(tab) => void` | | a tab was pressed |
| `onOpen` | `(index) => void` | | the current row was pressed again, or Enter |
| `onSubmit` | `(text) => void` | | Enter on the typing line |
| `label`, `disabled`, `className`, `onChange`, `sound` | | | as every control |

`ListStat` is `{ icon: 'reply' | 'repost' | 'like' | 'save' | 'view', value?, on? }`.

Extra API: `setItems(items, cursor?)`, `setAside(index, aside)` (redraw one aside from state), `patch(index, change)` (redraw one row), `setTab(index)` and `tab`, `setTitle(text)` (empty brings the tabs back), `setStatus(text)`, `setDensity(density)`, `step(delta)` (move the cursor; pass `'pointer'` as the second argument when a key did it, so it ticks), `edit(placeholder)` (open the typing line and focus it), `text()`, `setText(text)` (what a device's own letter keys call), `editing`, `closeEditor()`, `glass`.

Keyboard: the list is one focus stop (`role="listbox"`); Up and Down move the cursor, Page Up and Down move three, Home and End go to the ends, Enter opens. Pressing a row moves the cursor to it; pressing the current row opens it. The wheel and touch scroll it. On the typing line, Enter submits and Escape closes.

In a device: it fills its span; 5 × 6 suits a small console, 12 × 9 with `asides` and `scale: 1.3` a tablet. On a seamless device (`seams: false`) the glass loses its frame and sits straight in the body with rounded corners. On its own, set a width and height on `el` (least 240 × 160). Text is sized from the device's cell.

Styling hooks: `data-glass`, `data-density`, `data-editing`, `data-state="current|idle"` on rows, `data-state="on"` and `data-icon` on stats, `data-flag` on rows.

Sound: a ruler tick as the cursor moves by a user's hand, a tap for tabs and opening. Setting the value from code is silent.

## A whole feed page on the glass

For a product whose page is a composer, rich posts and a side column, the screen takes more:

| Option | Type | |
|---|---|---|
| `composer` | `{ placeholder, submit, glyph?, tools? }` | a writing row above the list: the account's glyph, a line to type on, a row of small tools (`ListTool`s) and a send button that stays disabled until there is text. Enter or the button calls `onPost(text)` and clears the line |
| `onStat` | `(index, icon, target) => void` | makes every count in a row a button; `target` is the element, for anchoring a menu |
| `onNote`, `onMedia` | `(index) => void` | the note's link and the media's sound button were pressed |

A row (`ListItem`) can also carry:

| Field | |
|---|---|
| `verified` | a tick after the name |
| `note`, `noteAction` | a quiet line above the text (“Translated from Japanese”) and a link in it (“Show original”) |
| `media` | `{ kind?, badge?, muted? }`: a wide dithered picture under the text; with a `badge` (a duration, `LIVE`, `GIF`) it also gets a sound button |
| `quote` | `{ title, text, meta?, glyph?, verified? }`: another post, boxed inside this one |

Stat icons are `reply`, `repost`, `like`, `view`, `save`, `share` and `more`. Tool icons are `search`, `plus`, `more`, `close`, `image`, `gif`, `spark`, `poll`, `smile`, `schedule`, `place` and `flag`.

An aside can be a search field (`search: 'Search'`, `onSearch(text)`), a notice (`text`, and `button: { label, on }` with `onButton`), dismissible (`close`, `onClose`), and boxed (`card: true`). Its items take `over` (a small line above the title), `stack` (a few initials as overlapping discs before the meta) and `more` (a three-dot button, `onMore(index, target)`). `setAside(index, {})` removes a panel.

Extra API: `showComposer(shown)`, `focusComposer()`, `composeText()`, `setComposeText(text)`, `post()`.

Menus opened from the glass are the library's own: `createMenuList` in a `createFloating`, anchored to the `target` the handler was given.
