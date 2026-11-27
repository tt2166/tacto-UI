import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname);
const dist = join(root, 'dist');
const assets = join(root, 'skills/tacto-ui/assets');
const fonts = join(assets, 'fonts');
mkdirSync(fonts, { recursive: true });

copyFileSync(join(dist, 'tacto.iife.js'), join(assets, 'tacto.iife.js'));
copyFileSync(join(dist, 'tacto.css'), join(assets, 'tacto.css'));
copyFileSync(join(dist, 'tacto-fonts.css'), join(assets, 'tacto-fonts.css'));
for (const name of readdirSync(join(dist, 'fonts'))) copyFileSync(join(dist, 'fonts', name), join(fonts, name));
const version = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version;
writeFileSync(join(assets, 'VERSION'), `${version}\n`);
console.log(`skill assets: tacto ${version} copied to skills/tacto-ui/assets`);
