# Using Tacto UI in The Offcut

The Offcut (`tt2166/theoffcut`) is plain TypeScript built by Vite into one self-contained page. It adds no npm dependency without asking, fetches nothing from outside, vendors every library and font with a checksum, and allows no comments in its sources. Tacto UI is built to fit those rules: no runtime dependencies, no comments, fonts vendored, and a script-tag build like three.js.

## Vendor it (once per Tacto version)
From a checkout of tacto-ui at the version you want, after `npm ci && npm run build`:

1. **Script.** Copy `dist/tacto.iife.js` to `vendor/tacto/tacto.iife.js`. In `src/index.html`, add `@@vendor-script tacto/tacto.iife.js` after `@@vendor-script three.min.js`. It defines the global `Tacto`.
2. **Types.** Copy `dist/types/` to `vendor/tacto/types/`. In `types/vendor.d.ts` add:
   ```ts
   declare const Tacto: typeof import('../vendor/tacto/types/index.js');
   ```
3. **Styles.** Copy `dist/tacto.css` to `src/styles/tacto.css` and add `@@ styles/tacto.css` in `src/index.html` before `@@ styles/controls.css`. It has no comments and no `!important`, so the comment and CSS checks pass.
4. **Fonts.** The Offcut already vendors Geist. Copy `src/fonts/geist-mono-latin-wght-normal.woff2`, `geist-mono-latin-ext-wght-normal.woff2` and `LICENSE-geist-mono.txt` into `vendor/fonts/`, and add their two `@font-face` rules from `src/styles/fonts.css` to `src/styles/fonts.css`, with `url(vendor-data:fonts/geist-mono-latin-wght-normal.woff2)` in place of the relative URL.
5. **Checksums and sources.** Add a line for every new vendored file to `tools/vendor.sha256` (`cd vendor && sha256sum ./tacto/tacto.iife.js ./tacto/types/*.d.ts ...`), and rows to `vendor/SOURCES.md` naming `tacto-ui@<version>` and `@fontsource-variable/geist-mono@5.3.0`.
6. Run `npm run check` and `npm run test:offline`.

## Use it
```ts
const feed = Tacto.createFader({ variant: 'level', label: 'Feed rate', value: 40, onChange: (value, detail) => setFeed(value, detail.committed) });
panel.append(feed.el);
feed.set(55, { silent: true });
```

- `onChange` gets `(value, { source, committed })`. `committed` is false while a drag is live and true when it settles, which maps onto The Offcut's `on(value, live)` convention as `live = !committed`.
- Follow the game's theme: `Tacto.setTheme(dark ? 'dark' : 'light')`, or set `data-tacto-theme` on the panel that holds the controls.
- Lengths stay in millimetres inside. Format a control's readout with `lenText`/`lenFig` from `src/platform/units.ts`, not inside Tacto.
- Never catch a Tacto error silently; route it through `noteError(e, 'area/file: function')`.
- Each control's `destroy()` removes its listeners; call it when a panel is torn down.
- Sound is on by default. It's per-device, so keep the player's choice in `localStorage` (not `STORE`) and call `Tacto.setSound({ enabled, volume })` before the panels are built. Give it a setting next to the theme. No audio files are involved, so `npm run test:offline` is unaffected.

## Or copy the source
For a single control, copy `src/components/<name>/` and the `src/core/` files it imports into The Offcut's `src/` as ES modules, and list them in `src/index.html` where they must load. They are strict TypeScript with no comments, so `npm run check` accepts them as they are.
