# Working on Tacto UI

Tacto UI is a library of tactile hardware controls for the web, framework-free TypeScript plus CSS, built to drop into The Offcut (`tt2166/theoffcut`) and any other page.

## Rules
- No comments in code (TypeScript or CSS). Clear names instead. Explanations go in `skills/tacto-ui/references/` and the README. The Offcut enforces this on its own sources, and its copies of these files must pass.
- No runtime dependencies, ever. Dev dependencies stay pinned to The Offcut's versions (`typescript`, `vite`).
- Nothing fetched from outside: fonts are vendored in `src/fonts/` and sounds in `src/sounds/`, each with their licences; no CDN, no font links. `src/core/sound/kit.ts` is generated from `src/sounds/` by `node tools/build-sounds.mjs`; never edit it by hand.
- Strict TypeScript, no `any`. Every component exports `createX(options): XControl` and its option and control types.
- Only tokens: components read `--tacto-*` custom properties from `src/styles/tokens.css`, never raw colours, except the theme-independent white/black used inside a token's own definition. A new value that more than one control needs becomes a token.
- Every control sounds through `controlSound(options.sound)`, from the one palette in `src/core/sound/voices.ts`, following `skills/tacto-ui/references/sound.md`. Only user sources sound.
- One light, from the top-left. Follow the lighting rules in `skills/tacto-ui/references/lighting.md`. Shading that must stay true while a part turns sits on a non-rotating layer, or is counter-rotated (`--lx`, `--ly`, `calc(var(--tacto-light-angle) - var(--a))`).
- Class names are BEM under `tacto-<block>`: `.tacto-fader__cap`. State goes on `data-state`, look on `data-variant`, never on extra class names.

## Layout
- `src/core/`: the control contract (`types.ts`, `control.ts`), DOM and SVG helpers, pointer and motion, theme, shared SVG filters, and `sound/` (DSP, voice recipes, the Web Audio engine, `controlSound`/`travelSound`).
- `src/components/<name>/<name>.ts` and `<name>.css`: one folder per component.
- `src/styles/`: `tokens.css`, `base.css`, `fonts.css`; `src/tacto.css` imports the lot.
- `site/`: the index page (hero, install, bento grid of every component), built from the library itself.
- `skills/`: the Claude skills: `tacto-ui` (use the library; `references/` holds tokens, lighting, every component and the Offcut guide) and `tacto-create` (design a new control; `scripts/check.mjs`).

## Build and check
- `npm ci`, then `npm run check` (strict type check) and `npm run build` (library: `dist/tacto.js`, `dist/tacto.iife.js`, `dist/tacto.css`, `dist/types/`; site: `dist-site/`).
- `npm run dev` serves the index page.
- In a Claude cloud session npm needs: `export NO_PROXY=localhost no_proxy=localhost npm_config_noproxy=localhost npm_config_cafile=/root/.ccr/ca-bundle.crt PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1`.
