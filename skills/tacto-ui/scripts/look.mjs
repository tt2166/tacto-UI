import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const page = resolve(process.argv[2] ?? '');
if (!process.argv[2] || !existsSync(page)) {
  console.error('usage: node look.mjs tacto-<name>.html [--press "<css selector>"]');
  process.exit(1);
}
const pressIndex = process.argv.indexOf('--press');
const pressSelector = pressIndex > 0 ? process.argv[pressIndex + 1] : '';

let playwright;
for (const from of [process.cwd(), dirname(page)]) {
  try { playwright = createRequire(join(from, 'noop.js'))('playwright'); break; } catch (error) { playwright = undefined; }
}
if (!playwright) {
  try { playwright = await import('playwright'); } catch (error) { playwright = undefined; }
}
if (!playwright) {
  console.log(`playwright is not installed here, so there is no screenshot: open ${basename(page)} in a browser and look at it in light and dark (the switch top right), pressed and turned.`);
  process.exit(0);
}

const browser = await playwright.chromium.launch();
const stem = page.replace(/\.html$/, '');
const problems = [];
for (const theme of ['light', 'dark']) {
  const tab = await browser.newPage({ viewport: { width: 900, height: 700 }, deviceScaleFactor: 2 });
  tab.on('pageerror', (error) => problems.push(`${theme}: ${error.message}`));
  tab.on('console', (message) => { if (message.type() === 'error') problems.push(`${theme}: ${message.text()}`); });
  await tab.goto(`${pathToFileURL(page).href}?theme=${theme}`);
  await tab.waitForTimeout(600);
  const card = tab.locator('.tp-card');
  await card.screenshot({ path: `${stem}-${theme}.png` });
  if (pressSelector) {
    const target = tab.locator(pressSelector).first();
    const box = await target.boundingBox();
    if (box) {
      await tab.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await tab.mouse.down();
      await tab.waitForTimeout(160);
      await card.screenshot({ path: `${stem}-${theme}-pressed.png` });
      await tab.mouse.up();
    } else problems.push(`${theme}: nothing matched ${pressSelector}`);
  }
  const outside = await tab.evaluate(() => [...document.querySelectorAll('link[href^="http"],script[src^="http"],img[src^="http"]')].length);
  if (outside) problems.push(`${theme}: ${outside} element(s) load from outside the file`);
  await tab.close();
}
await browser.close();
console.log(`screenshots: ${basename(stem)}-light.png, ${basename(stem)}-dark.png${pressSelector ? ' and the pressed pair' : ''}`);
if (problems.length) {
  console.log(problems.join('\n'));
  process.exit(1);
}
console.log('no errors in the console, nothing loaded from outside');
