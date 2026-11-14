import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname);
const out = join(root, 'dist-site/examples');
mkdirSync(out, { recursive: true });
const page = join(root, 'skills/tacto-ui/scripts/page.mjs');
const create = 'skills/tacto-create/examples';
const device = 'skills/tacto-device/examples';
const examples = [
  { out: 'time-disc', title: 'Time disc', kind: 'createTimeDisc', mode: 'control', scripts: [`${create}/time-disc/time-disc.js`], styles: [`${create}/time-disc/time-disc.css`] },
  { out: 'lamp-button', title: 'Lamp button', kind: 'createLampButton', mode: 'control', scripts: [`${create}/lamp-button/lamp-button.js`], styles: [`${create}/lamp-button/lamp-button.css`] },
  { out: 'feed-console', title: 'Feed console', kind: 'createDevice', mode: 'device', scripts: [`${device}/feed-console/feed-console.js`], styles: [] },
  { out: 'kids-timer', title: 'Kid\u2019s timer', kind: 'createDevice', mode: 'device', scripts: [`${create}/time-disc/time-disc.js`, `${device}/kids-timer/kids-timer.js`], styles: [`${create}/time-disc/time-disc.css`] },
];
for (const example of examples) {
  const files = [...example.scripts.flatMap((path) => ['--script', join(root, path)]), ...example.styles.flatMap((path) => ['--style', join(root, path)])];
  execFileSync('node', [page, ...files, '--title', example.title, '--kind', example.kind, '--mode', example.mode, '--out', join(out, `tacto-${example.out}.html`)], { stdio: 'inherit' });
}
