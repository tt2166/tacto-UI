import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'docs');
const pagePath = join(root, 'dist', 'readme-hero.html');
const playwright = createRequire(join(root, 'noop.js'))('playwright');

const WIDTH = 1280;
const HEIGHT = 460;

const page = `<!doctype html>
<html data-tacto-size="large">
<head>
<meta charset="utf-8">
<link rel="stylesheet" href="tacto.css">
<link rel="stylesheet" href="tacto-fonts.css">
<style>
html,body{margin:0;width:${WIDTH}px;height:${HEIGHT}px}
body{display:grid;place-items:center;background:var(--tacto-bg-page);overflow:hidden}
.hero{width:1040px}
</style>
</head>
<body>
<div class="hero" id="hero"></div>
<script src="tacto.iife.js"></script>
<script>
const T = window.Tacto;
T.setTheme(new URLSearchParams(location.search).get('theme') || 'light');
T.setSound({ enabled: false });
const device = T.createDevice({ columns: 8, rows: 3, width: 1040, fit: true, label: 'Tacto UI' });
const screen = T.createScreen({ label: 'Display', caption: 'Tempo', value: '112', note: 'BPM' });
device.add(screen, { span: [3, 2], at: [1, 1] });
device.add(T.createPanel({ content: T.createVolumeKnob({ label: 'Volume', value: 62 }) }), { span: [2, 2], at: [4, 1] });
device.add(T.createPanel({ content: T.createChannelFader({ label: 'Level', value: 72, length: 250 }), inset: 6 }), { span: [1, 3], at: [6, 1] });
const power = T.createSwitch({ variant: 'lamp', label: 'Power', value: true });
device.add(T.createPanel({ content: power, text: 'Power', textPlace: 'top' }), { span: [2, 1], at: [7, 1] });
device.add(T.createPanel({ content: T.createJoystick({ label: 'Stick' }) }), { span: [2, 2], at: [7, 2] });
const rec = T.createKey({ variant: 'raised', mode: 'latching', icon: T.KEY_ICONS.play, label: 'Play', lamp: true, finish: 'accent' });
rec.set(true);
device.add(rec, { at: [1, 3] });
device.add(T.createKey({ variant: 'raised', icon: T.KEY_ICONS.stop, label: 'Stop' }), { at: [2, 3] });
device.add(T.createKey({ variant: 'raised', icon: T.KEY_ICONS.repeat, label: 'Loop' }), { at: [3, 3] });
device.add(T.createKey({ variant: 'raised', icon: T.KEY_ICONS.star, label: 'Favourite', finish: 'ink' }), { at: [4, 3] });
device.add(T.createPanel({ content: T.createEncoder({ label: 'Tempo', value: 112 }) }), { at: [5, 3] });
document.getElementById('hero').append(device.el);
</script>
</body>
</html>`;

writeFileSync(pagePath, page);
mkdirSync(outDir, { recursive: true });
const browser = await playwright.chromium.launch();
try {
  for (const theme of ['light', 'dark']) {
    const tab = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 2, colorScheme: theme });
    const errors = [];
    tab.on('pageerror', (error) => errors.push(error.message));
    await tab.goto(`${pathToFileURL(pagePath).href}?theme=${theme}`);
    await tab.evaluate(() => document.fonts.ready);
    await tab.waitForTimeout(600);
    if (errors.length) throw new Error(errors.join('\n'));
    await tab.screenshot({ path: join(outDir, `hero-${theme}.png`) });
    await tab.close();
    console.log(`docs/hero-${theme}.png`);
  }
} finally {
  await browser.close();
  rmSync(pagePath, { force: true });
}
