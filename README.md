<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/hero-dark.png">
  <img alt="Twelve Tacto UI components in a grid: a raised key, a switch, a rocker, a play button, a mode switch, a volume knob, a synth knob, a trim, a grey pad key, a channel fader, a joystick and a gauge dial" src="docs/hero-light.png">
</picture>

# Tacto UI

Tactile hardware controls for the web: keys, switches, knobs, faders and screens that look, move and sound like real ones, all lit by one light from the top-left.

- **Framework-free TypeScript.** Each control is a typed `createX(options)` returning its element and a small API. Works in plain TS, React, Svelte or one HTML file.
- **No dependencies, nothing fetched.** One typeface (Geist, bundled) and every sound made in code.
- **Only tokens.** Colour, depth and motion come from `--tacto-*` properties: light and dark, five accents, three sizes.
- **Claude skills** that build new controls and whole devices to the same rules.

## Install

```sh
npm i github:tt2166/tacto-ui
```

```ts
import { createFader, createSwitch, setTheme } from 'tacto-ui';
import 'tacto-ui/tacto.css';
import 'tacto-ui/tacto-fonts.css';

const power = createSwitch({ variant: 'lamp', label: 'Power', onChange: (on) => console.log(on) });
const level = createFader({ variant: 'level', label: 'Level', value: 40 });
document.querySelector('#panel')!.append(power.el, level.el);
setTheme('auto');
```

No bundler? Load `dist/tacto.iife.js` and use the `Tacto` global.

Every control shares one contract: `el`, `value`, `set(value)`, `setDisabled()`, `onChange(handler)` and `destroy()`. `onChange` reports the source (`pointer`, `keyboard`, `wheel`, `api`) and whether a drag has settled; the element also fires a bubbling `tacto-change` event.

## Components

| Kind | Components |
|---|---|
| Keys | key, pad key, function key |
| Switches | switch, slide switch, rocker, play button, mode switch |
| Steppers | rocker stepper, key stepper |
| Knobs | volume knob, encoder, synth knob, trim, well knob, dial, thumbwheel, platter |
| Faders | fader, channel fader, slot fader, joystick, direction pad |
| Forms | button, input field, text area, number field, tabs, selector, dropdown, checkbox, radio group |
| Readouts | screen, list screen, readout, segment bar, progress bar, ruler, arc ruler |
| Layout | device, panel, grille |

Options and events for each: [`skills/tacto-ui/references/components/`](skills/tacto-ui/references/components/).

## Devices

`createDevice` lays parts out on a grid of key-sized cells to build a whole piece of hardware: a chassis, screens, panels and keys.

```ts
const device = createDevice({ columns: 4, fit: true, label: 'Mixer' });
device.add(createScreen({ caption: 'Mixer', value: 'Ready' }), { span: [4, 2] });
device.add(createPanel({ content: createVolumeKnob({ label: 'Volume' }) }), { span: [2, 2] });
device.add(createKey({ variant: 'round', text: '1', lamp: true, mode: 'latching' }));
```

See [`devices.md`](skills/tacto-ui/references/devices.md), and [`hardware.md`](skills/tacto-ui/references/hardware.md) for the rules that make a device look buildable.

## Sound, theme, size

```ts
import { setSound, setTheme, setAccent, setSize } from 'tacto-ui';
setSound({ enabled: true, volume: 0.7 });
setTheme('dark');     // 'auto' | 'light' | 'dark'
setAccent('green');   // 'red' | 'orange' | 'purple' | 'green' | 'blue'
setSize('large');     // 'compact' | 'ios' | 'large'
```

Keys thock, switches snap, detents tick and climb in pitch, and typing in a field sounds like a muffled keyboard. The kit is rendered offline with [Earshot](https://github.com/Leonxlnx/earshot) and bundled, so nothing plays before the first touch: [`sound.md`](skills/tacto-ui/references/sound.md). Focus rings show for the keyboard only. Every token: [`tokens.md`](skills/tacto-ui/references/tokens.md).

## Claude skills

```sh
npx skills add tt2166/tacto-ui
```

| Skill | Ask | You get |
|---|---|---|
| `tacto-ui` | any request that mentions Tacto or a tactile control | the right control, wired with the typed API and tokens |
| `tacto-create` | `/tacto-create a timer dial with a red wedge for the time left` | a new control, checked against the lighting rules |
| `tacto-device` | `/tacto-device a kids' timer with a countdown dial and an alarm` | a working device on the grid, from an idea, a photo or a web product |

## Develop

```sh
npm ci
npm run dev       # the index page
npm run check     # strict TypeScript
npm run build     # dist/ and dist-site/
node tools/readme-hero.mjs   # the picture above, from the built site
```

No comments in code; explanations live in the skill references. The Offcut vendors the build: [`offcut.md`](skills/tacto-ui/references/offcut.md).

## Licence

MIT, see [`LICENSE`](LICENSE). Geist: SIL Open Font Licence 1.1 (`src/fonts/`). The sound kit is rendered with [Earshot](https://github.com/Leonxlnx/earshot), whose rendered sounds are free for any use.

Inspired by Teenage Engineering and early iOS. Not affiliated with Teenage Engineering or Apple.
