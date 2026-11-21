# Input field

`createInput(options): InputControl` — value `string`.

A real `<input>` drawn as a small one-line display, the same window as the number field: grey LCD glass sunk into the panel behind a fine keyline, shaded on its top-left wall, with dark print in Geist's figures. Focus sinks the window a little deeper and the caret takes the accent colour. An accent ring round the bezel appears only when the field was reached with Tab, never after a click, even while typing. Text can be selected and pasted as in any field.

| Option | Type | Default | |
|---|---|---|---|
| `value` | `string` | `''` | the text |
| `placeholder` | `string` | none | |
| `type` | `'text' \| 'email' \| 'search' \| 'url' \| 'tel' \| 'number'` | `'text'` | |
| `glass` | `'lcd' \| 'oled'` | `'lcd'` | the display's glass: grey with dark print, or black with near-white print; set on `data-variant` |
| `name`, `maxLength` | | | passed to the input |
| `label` | `string` | `'Text'` | accessible name |
| `sound`, `disabled`, `className`, `onChange` | | | as every control |

Extra: `focus()`, and `field`, the `HTMLInputElement`, for form wiring.

`onChange` fires on every edit with `committed: false`, and with `committed: true` when the field commits (Enter or blur after a change). The source is `'keyboard'`.

It is 240 px wide and 44 px tall by default; set `width` on `.tacto-input` to change it. The text is 16 px so iOS does not zoom the page on focus; keep it at 16 px or more.

Sound: typing sounds like a muffled mechanical keyboard, 5 dB under a panel key (`typingSound`, `../sound.md`). Each key is a `key-down` thock as it goes down and its `key-up` top-out as it comes back up, pitched a little by where the key sits on the board, so the same letter always sounds the same and a word never machine-guns. Space and Enter are the deeper stabilised `button-down`, Enter a little lower and 1 dB up; Backspace and Delete sit lower, the arrows higher and quieter. A held key's auto-repeat, shortcuts with Ctrl or Cmd, and IME composition make no sound. Pass `sound: false` to mute it; see `../sound.md`.
