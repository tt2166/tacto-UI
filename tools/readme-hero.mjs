import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const site = join(root, 'dist-site');
const outDir = join(root, 'docs');
const playwright = createRequire(join(root, 'noop.js'))('playwright');

const TILES = ['KY1', 'SW1', 'RK1', 'BT1', 'MS1', 'KN1', 'KN3', 'KN4', 'KY7', 'FD4', 'JS1', 'KN6'];
const COLUMNS = 4;
const WIDTH = 1280;
const GAP = 16;
const MARGIN = 32;

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };

if (!existsSync(join(site, 'index.html'))) {
  console.error('build the site first: npm run build');
  process.exit(1);
}

const server = createServer((request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname)).replace(/^([/\\])+/, '');
  const file = join(site, path || 'index.html');
  if (!file.startsWith(site) || !existsSync(file)) {
    response.writeHead(404);
    response.end();
    return;
  }
  response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
  response.end(readFileSync(file));
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const address = server.address();
const port = typeof address === 'object' && address ? address.port : 0;

mkdirSync(outDir, { recursive: true });
const browser = await playwright.chromium.launch();
try {
  for (const theme of ['light', 'dark']) {
    const tab = await browser.newPage({ viewport: { width: WIDTH, height: 1000 }, deviceScaleFactor: 2, colorScheme: theme });
    const errors = [];
    tab.on('pageerror', (error) => errors.push(error.message));
    await tab.goto(`http://127.0.0.1:${port}/index.html`);
    await tab.waitForSelector('#grid .tile');
    await tab.evaluate(({ theme, codes, columns, gap, margin }) => {
      window.Tacto?.setSound?.({ enabled: false });
      document.documentElement.dataset.tactoTheme = theme;
      const tiles = [...document.querySelectorAll('#grid .tile')];
      const byCode = new Map(tiles.map((tile) => [tile.querySelector('footer em')?.textContent?.trim() ?? '', tile]));
      const picture = document.createElement('div');
      picture.id = 'readme-hero';
      picture.style.cssText = `display:grid;grid-template-columns:repeat(${columns},minmax(0,1fr));gap:${gap}px;padding:${margin}px;background:var(--tacto-bg-page);box-sizing:border-box;width:100%`;
      codes.forEach((code) => {
        const tile = byCode.get(code);
        if (!tile) throw new Error(`no tile ${code}`);
        tile.classList.remove('wide');
        tile.style.gridColumn = 'auto';
        picture.append(tile);
      });
      document.body.replaceChildren(picture);
      document.body.style.margin = '0';
      document.body.style.background = 'var(--tacto-bg-page)';
    }, { theme, codes: TILES, columns: COLUMNS, gap: GAP, margin: MARGIN });
    await tab.evaluate(() => document.fonts.ready);
    await tab.mouse.move(0, 0);
    await tab.waitForTimeout(700);
    if (errors.length) throw new Error(errors.join('\n'));
    await tab.locator('#readme-hero').screenshot({ path: join(outDir, `hero-${theme}.png`) });
    await tab.close();
    console.log(`docs/hero-${theme}.png`);
  }
} finally {
  await browser.close();
  server.close();
}
