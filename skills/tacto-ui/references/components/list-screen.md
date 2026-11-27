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
| `softkeys` | `ReadonlyArray<string>` | none | a bar at the bottom of the glass with one cell for each physical key under the display, naming what that key does now; pass `[]` to draw it empty and fill it with `setSoftkeys`. The glass only names them: the keys are parts of the device (`../hardware.md`) |
| `gauge` | `boolean` | `false` | a thin track at the right edge of the list whose thumb shows how far through the rows the cursor is; hidden with fewer than two rows |
| `onTab` | `(tab) => void` | | a tab was pressed |
| `onOpen` | `(index) => void` | | the current row was pressed again, or Enter |
| `onSubmit` | `(text) => void` | | Enter on the typing line |
| `label`, `disabled`, `className`, `onChange`, `sound` | | | as every control |

`ListStat` is `{ icon: 'reply' | 'repost' | 'like' | 'save' | 'view', value?, on? }`.

Extra API: `setItems(items, cursor?)`, `setAside(index, aside)` (redraw one aside from state), `patch(index, change)` (redraw one row), `setTab(index)` and `tab`, `setSoftkeys(labels, lit?)` (rename the soft keys; `lit` lists the indexes marked in the accent; an empty label leaves its cell blank), `setTitle(text)` (empty brings the tabs back), `setStatus(text)`, `setDensity(density)`, `step(delta)` (move the cursor; pass `'pointer'` as the second argument when a key did it, so it ticks), `edit(placeholder)` (open the typing line and focus it), `text()`, `setText(text)` (what a device's own letter keys call), `editing`, `closeEditor()`, `glass`.

Keyboard: the list is one focus stop (`role="listbox"`); Up and Down move the cursor, Page Up and Down move three, Home and End go to the ends, Enter opens. Pressing a row moves the cursor to it; pressing the current row opens it. The wheel and touch scroll it. On the typing line, Enter submits and Escape closes.

In a device: it fills its span; 5 × 6 suits a small console, 18 × 12 half-key cells with `frame`, `gauge`, `softkeys` and `scale: 1.25` a desk console with soft keys under it, 12 × 9 with `asides` and `scale: 1.3` a touch tablet. On a seamless device (`seams: false`) the glass loses its frame and sits straight in the body with rounded corners. On its own, set a width and height on `el` (least 240 × 160). Text is sized from the device's cell.

Styling hooks: `data-glass`, `data-density`, `data-editing`, `data-softkeys`, `data-state="on|off|empty"` on soft-key cells, `data-state="current|idle"` on rows, `data-state="on"` and `data-icon` on stats, `data-flag` on rows.

Sound: a ruler tick as the cursor moves by a user's hand, a tap for tabs and opening. Setting the value from code is silent.
