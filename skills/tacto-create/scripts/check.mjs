import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, basename, resolve } from 'node:path';

const target = resolve(process.argv[2] ?? 'src/components');
const repoRoot = resolve(new URL('../../..', import.meta.url).pathname);
const findings = [];

function filesUnder(path) {
  if (statSync(path).isFile()) return [path];
  return readdirSync(path).flatMap((name) => filesUnder(join(path, name)));
}

const tokenSources = [join(repoRoot, 'src/styles/tokens.css'), resolve(new URL('../../tacto-ui/assets/tacto.css', import.meta.url).pathname)].filter((path) => existsSync(path));
const knownTokens = new Set(tokenSources.flatMap((path) => [...readFileSync(path, 'utf8').matchAll(/(--tacto-[a-z0-9-]+)\s*:/g)].map((m) => m[1])));

const files = filesUnder(target).filter((file) => /\.(ts|js|mjs|css)$/.test(file));
const ownTokens = new Set(files.flatMap((file) => [...readFileSync(file, 'utf8').matchAll(/(--tacto-[a-z0-9-]+)\s*[:,'"`]/g)].map((m) => m[1])));
const note = (file, line, message) => findings.push(`${file.replace(repoRoot + '/', '')}:${line}  ${message}`);

for (const file of files) {
  const text = readFileSync(file, 'utf8');
  const lines = text.split('\n');
  const isCss = file.endsWith('.css');
  const isScript = !isCss;
  lines.forEach((line, index) => {
    const at = index + 1;
    if (isCss && /\/\*/.test(line)) note(file, at, 'comment in CSS');
    if (isScript && /(^|[^:'"`])\/\/(?![^'"`]*['"`])/.test(line.replace(/https?:\/\/\S+/g, ''))) note(file, at, 'line comment in script');
    if (isScript && /\/\*/.test(line)) note(file, at, 'block comment in script');
    if (knownTokens.size) for (const m of line.matchAll(/var\((--tacto-[a-z0-9-]+)/g)) if (!knownTokens.has(m[1]) && !ownTokens.has(m[1])) note(file, at, `unknown token ${m[1]}: see tokens.md`);
    if (isCss && /!important/.test(line)) note(file, at, '!important');
    if (isCss && /#[0-9a-fA-F]{3,8}\b/.test(line)) note(file, at, 'raw hex colour: use a --tacto-* token');
    if (isCss && /rgba?\((?!var\(--tacto-shadow-rgb\)|var\(--tacto-shade-rgb\)|255 255 255 \/)/.test(line)) note(file, at, 'raw rgb colour: use --tacto-shadow-rgb through the curve, or a token');
    if (isCss && /rgb\(var\(--tacto-shadow-rgb\) \/ (?!calc\()/.test(line) && !/--tacto-sunk-deep|--tacto-cast-deep/.test(line)) note(file, at, 'shadow alpha not on the material curve (use calc(X * k / (1 + X * (k - 1))))');
    if (isCss && /var\(--(?!tacto-)[a-z]/.test(line) && !/var\(--(a|lx|ly|ca|sa|p|i|n|s|fit|drop|lift|wall|h|kw|pitch|t|v|sw)\b/.test(line)) note(file, at, 'custom property without the --tacto- prefix');
    if (file.endsWith('.ts') && /:\s*any\b|<any>|as any\b/.test(line)) note(file, at, 'any type');
    if (isScript && /https?:\/\/(?!www\.w3\.org)/.test(line)) note(file, at, 'outside URL: a Tacto page fetches nothing');
    if (isCss && /url\(\s*['"]?https?:/.test(line)) note(file, at, 'outside URL in CSS: a Tacto page fetches nothing');
    if (isCss && /:active\b/.test(line)) note(file, at, ':active does not fire for touches in iOS Safari: set data-pressed with trackPress() and style that');
    if (isCss && /font(-family)?\s*:[^;}]*(["']|\b(monospace|ui-monospace|serif|sans-serif|system-ui|Menlo|Consolas|Courier|Helvetica|Arial)\b)/.test(line)) note(file, at, 'font named directly: Tacto has one typeface, Geist; use var(--tacto-f-ui) (or f-label for small capitals, f-mono for figures, both Geist) with font-variant-numeric: tabular-nums for numbers');
    if (isScript && /\.font\s*=.*\b(monospace|ui-monospace|serif|sans-serif|Menlo|Consolas|Courier|Helvetica|Arial)\b/.test(line)) note(file, at, 'canvas font named directly: read the family with Tacto.readToken(el, \'f-ui\')');
    if (isCss && /:focus-visible/.test(line) && /(outline|box-shadow):[^;}]*\b[1-9]\d*(\.\d+)?px/.test(line) && !/--tacto-focus-width/.test(line)) note(file, at, 'focus ring with a fixed width: use var(--tacto-focus-width), which is 0 while the pointer is in use, so a click or drag never leaves a ring');
    if (isScript && /\.focus\(/.test(line) && !/focusQuietly|QUIET_FOCUS/.test(line) && /start|pointerdown|onDrag|press/i.test(line)) note(file, at, 'focus taken during a pointer gesture: use focusQuietly(el), or the browser may draw the keyboard focus ring after a click or drag');
    if (isCss && /transition:[^;}]*\bfilter\b/.test(line)) note(file, at, 'animated filter: mobile WebKit flickers or drops it; animate a box-shadow on its own layer');
    if (/flood-color[^;"]*var\(/.test(line)) note(file, at, 'custom property inside an SVG filter primitive: it can resolve to black in WebKit; use fixed flood-color and flood-opacity with a light and a dark filter');
  });
}

const entry = join(repoRoot, 'src/index.ts');
if (existsSync(entry)) {
  const index = readFileSync(entry, 'utf8');
  for (const file of files.filter((f) => f.endsWith('.ts') && f.startsWith(join(repoRoot, 'src/components')))) {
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
