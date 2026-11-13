import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname);
const out = join(root, 'dist-site/examples');
mkdirSync(out, { recursive: true });
const page = join(root, 'skills/tacto-ui/scripts/page.mjs');
const examples = [
  { dir: 'skills/tacto-create/examples/counter', name: 'counter', out: 'tape-counter', title: 'Tape counter', kind: 'createCounter', mode: 'control' },
  { dir: 'skills/tacto-device/examples/kitchen-timer', name: 'kitchen-timer', title: 'Kitchen timer', kind: 'createDevice', mode: 'device' },
];
for (const example of examples) {
  const source = join(root, example.dir);
  execFileSync('node', [page, '--script', join(source, `${example.name}.js`), '--style', join(source, `${example.name}.css`), '--title', example.title, '--kind', example.kind, '--mode', example.mode, '--out', join(out, `tacto-${example.out ?? example.name}.html`)], { stdio: 'inherit' });
}
