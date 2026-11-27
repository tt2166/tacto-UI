import { readFileSync, writeFileSync, readdirSync, mkdirSync, copyFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const src = join(root, 'src');

function componentSheets() {
  const dir = join(src, 'components');
  const sheets = [];
  const shared = ['knob'];
  const folders = readdirSync(dir).sort((a, b) => (shared.includes(b) ? 1 : 0) - (shared.includes(a) ? 1 : 0) || a.localeCompare(b));
  for (const folder of folders) {
    const path = join(dir, folder);
    if (!statSync(path).isDirectory()) continue;
    for (const file of readdirSync(path).sort()) if (file.endsWith('.css')) sheets.push(join(path, file));
  }
  return sheets;
}

const order = [join(src, 'styles/tokens.css'), join(src, 'styles/base.css'), ...componentSheets()];
const entry = ['@import "./styles/fonts.css";', ...order.map((file) => `@import "./${relative(src, file)}";`)].join('\n') + '\n';
writeFileSync(join(src, 'tacto.css'), entry);

if (process.argv.includes('--entry-only')) process.exit(0);

const dist = join(root, 'dist');
mkdirSync(join(dist, 'fonts'), { recursive: true });
writeFileSync(join(dist, 'tacto.css'), order.map((file) => readFileSync(file, 'utf8').trim()).join('\n') + '\n');
writeFileSync(join(dist, 'tacto-fonts.css'), readFileSync(join(src, 'styles/fonts.css'), 'utf8').replaceAll('../fonts/', './fonts/'));
for (const file of readdirSync(join(src, 'fonts'))) copyFileSync(join(src, 'fonts', file), join(dist, 'fonts', file));
console.log(`tacto.css: ${order.length} sheets`);
