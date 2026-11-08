import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, basename, resolve } from 'node:path';

const target = resolve(process.argv[2] ?? 'src/components');
const repoRoot = resolve(new URL('../../..', import.meta.url).pathname);
const findings = [];

function filesUnder(path) {
  if (statSync(path).isFile()) return [path];
  return readdirSync(path).flatMap((name) => filesUnder(join(path, name)));
}

const files = filesUnder(target).filter((file) => file.endsWith('.ts') || file.endsWith('.css'));
const note = (file, line, message) => findings.push(`${file.replace(repoRoot + '/', '')}:${line}  ${message}`);

for (const file of files) {
  const text = readFileSync(file, 'utf8');
  const lines = text.split('\n');
  const isCss = file.endsWith('.css');
  lines.forEach((line, index) => {
    const at = index + 1;
    if (isCss && /\/\*/.test(line)) note(file, at, 'comment in CSS');
    if (!isCss && /(^|[^:'"`])\/\/(?![^'"`]*['"`])/.test(line.replace(/https?:\/\/\S+/g, ''))) note(file, at, 'line comment in TypeScript');
    if (!isCss && /\/\*/.test(line)) note(file, at, 'block comment in TypeScript');
    if (isCss && /!important/.test(line)) note(file, at, '!important');
    if (isCss && /#[0-9a-fA-F]{3,8}\b/.test(line)) note(file, at, 'raw hex colour: use a --tacto-* token');
    if (isCss && /rgba?\((?!var\(--tacto-shadow-rgb\)|var\(--tacto-shade-rgb\)|255 255 255 \/)/.test(line)) note(file, at, 'raw rgb colour: use --tacto-shadow-rgb through the curve, or a token');
    if (isCss && /rgb\(var\(--tacto-shadow-rgb\) \/ (?!calc\()/.test(line) && !/--tacto-sunk-deep|--tacto-cast-deep/.test(line)) note(file, at, 'shadow alpha not on the material curve (use calc(X * k / (1 + X * (k - 1))))');
    if (isCss && /var\(--(?!tacto-)[a-z]/.test(line) && !/var\(--(a|lx|ly|ca|sa|p|i|n|s|fit|drop|lift|wall|h|kw|pitch|t|v|sw)\b/.test(line)) note(file, at, 'custom property without the --tacto- prefix');
    if (!isCss && /:\s*any\b|<any>|as any\b/.test(line)) note(file, at, 'any type');
    if (isCss && /:active\b/.test(line)) note(file, at, ':active does not fire for touches in iOS Safari: set data-pressed with trackPress() and style that');
    if (isCss && /transition:[^;}]*\bfilter\b/.test(line)) note(file, at, 'animated filter: mobile WebKit flickers or drops it; animate a box-shadow on its own layer');
    if (/flood-color[^;"]*var\(/.test(line)) note(file, at, 'custom property inside an SVG filter primitive: it can resolve to black in WebKit; use fixed flood-color and flood-opacity with a light and a dark filter');
  });
}

const entry = join(repoRoot, 'src/index.ts');
if (existsSync(entry)) {
  const index = readFileSync(entry, 'utf8');
  for (const file of files.filter((f) => f.endsWith('.ts') && !f.includes('/core/'))) {
    const exported = [...readFileSync(file, 'utf8').matchAll(/export function (create[A-Z]\w*)/g)].map((m) => m[1]);
    for (const name of exported) if (!index.includes(name)) note(file, 1, `${name} is not exported from src/index.ts`);
  }
}

if (findings.length) {
  console.log(findings.join('\n'));
  console.log(`\n${findings.length} finding(s) in ${files.length} file(s)`);
  process.exit(1);
}
console.log(`ok: ${files.length} file(s) in ${basename(target)}`);
