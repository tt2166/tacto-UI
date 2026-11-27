import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';

const here = dirname(new URL(import.meta.url).pathname);
const assets = resolve(here, '../assets');
const args = process.argv.slice(2);
const option = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 && args[index + 1] !== undefined ? args[index + 1] : fallback;
};

const every = (name) => args.flatMap((value, index) => (args[index - 1] === `--${name}` ? [value] : []));
const scriptPaths = every('script');
if (!scriptPaths.length || scriptPaths.some((path) => !existsSync(path))) {
  console.error('usage: node page.mjs --script control.js [--script more.js] [--style control.css] [--style more.css] --title "Eject key" [--kind "createEjectKey"] [--mode control|device] [--out tacto-eject-key.html]');
  process.exit(1);
}
const stylePaths = every('style');
const title = option('title', 'Tacto control');
const kind = option('kind', '');
const mode = option('mode', 'control') === 'device' ? 'device' : 'control';
const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'control';
const out = resolve(option('out', `tacto-${slug}.html`));

const read = (path) => readFileSync(path, 'utf8');
const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const safeScript = (text) => text.replace(/<\/script/gi, '<\\/script');
const safeStyle = (text) => text.replace(/<\/style/gi, '<\\/style');

const fonts = read(join(assets, 'tacto-fonts.css')).replace(/url\(\.\/fonts\/([^)]+)\)/g, (_, file) => {
  const data = readFileSync(join(assets, 'fonts', file)).toString('base64');
  return `url(data:font/woff2;base64,${data})`;
});
const library = read(join(assets, 'tacto.iife.js'));
const tactoCss = read(join(assets, 'tacto.css'));
const version = existsSync(join(assets, 'VERSION')) ? read(join(assets, 'VERSION')).trim() : '';
const userCss = stylePaths.map(read).join('\n');
const userScripts = scriptPaths.map(read);

const pageCss = `
html,body{margin:0}
body{min-height:100vh;display:grid;grid-template-rows:auto 1fr;background:var(--tacto-bg-page);color:var(--tacto-text);font-family:var(--tacto-f-ui);-webkit-font-smoothing:antialiased;transition:background-color .3s var(--tacto-ease),color .3s var(--tacto-ease)}
.tp-bar{display:flex;align-items:center;gap:14px;padding:14px 20px;min-height:36px}
.tp-name{font:600 15px/1 var(--tacto-f-ui);letter-spacing:-.015em;white-space:nowrap}
.tp-kind{font:400 11px/1 var(--tacto-f-ui);font-variant-numeric:tabular-nums;color:var(--tacto-text-faint);padding:4px 7px;border-radius:999px;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--tacto-text) 12%,transparent);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.tp-prefs{margin-left:auto;display:flex;align-items:center;gap:14px;--tp-h:26px}
.tp-prefs>*{display:flex;align-items:center;height:var(--tp-h);line-height:0}
.tp-prefs .tacto-switch{zoom:calc(var(--tp-h) / 40px)}
.tp-prefs .tacto-switch__rim{box-shadow:var(--tacto-shadow-soft)}
.tp-prefs .tacto-switch[data-state="on"] .tacto-switch__track{background-color:var(--tacto-track)}
.tp-prefs .tacto-play-button{zoom:calc(var(--tp-h) / 76px)}
.tp-prefs .tacto-play-button svg{width:48px;height:48px}
.tp-theme svg{position:absolute;inset:0;margin:auto;width:20px;height:20px;fill:none;stroke:var(--tacto-text);stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;opacity:.72;transition:opacity .3s var(--tacto-ease),transform .45s var(--tacto-spring)}
.tp-theme .tacto-switch[data-state="on"] .tp-sun,.tp-theme .tacto-switch[data-state="off"] .tp-moon{opacity:0;transform:rotate(-90deg) scale(.6)}
main{display:grid;place-items:center;padding:24px 16px 56px}
.tp-card{position:relative;box-sizing:border-box;width:min(560px,100%);display:grid;grid-template-rows:1fr auto;border-radius:24px;background:var(--tacto-bg-surface);box-shadow:var(--tacto-tile-ring)}
.tp-stage{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:40px;min-height:300px;padding:48px 32px}
body[data-mode="device"] .tp-card{width:min(720px,100%)}
body[data-mode="device"] .tp-stage{padding:36px 24px}
.tp-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;height:48px;margin:0 24px;border-top:1px solid color-mix(in srgb,var(--tacto-text) 8%,transparent);font:400 12px/1 var(--tacto-f-mono)}
.tp-foot span{color:var(--tacto-text)}
.tp-foot output{color:var(--tacto-text-mute);font-variant-numeric:tabular-nums;white-space:nowrap}
body[data-embed] .tp-bar,body[data-embed] .tp-foot{display:none}
body[data-embed]{grid-template-rows:1fr}
body[data-embed] main{padding:0}
body[data-embed] .tp-card{width:100%;min-height:100vh;border-radius:0;box-shadow:none}
@media (max-width:520px){.tp-kind{display:none}.tp-stage{padding:36px 16px}}
`;

const chrome = `
(function () {
  var T = window.Tacto;
  var params = new URLSearchParams(location.search);
  if (params.has('embed')) document.body.setAttribute('data-embed', '');
  var store = {};
  try { store = JSON.parse(localStorage.getItem('tacto-page') || '{}'); } catch (error) { store = {}; }
  var save = function () { try { localStorage.setItem('tacto-page', JSON.stringify(store)); } catch (error) { return; } };
  var theme = params.get('theme') || store.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  var size = params.get('size') || store.size || 'ios';
  var sound = store.sound !== false;
  T.setTheme(theme);
  T.setSize(size);
  T.setSound({ enabled: sound });
  var prefs = document.getElementById('tpPrefs');
  var themeSwitch = T.createSwitch({ label: 'Dark mode', value: theme === 'dark' });
  themeSwitch.el.querySelector('.tacto-switch__face').insertAdjacentHTML('beforeend', '<svg class="tp-sun" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="3.2"/><path d="M10 2.8v1.8M10 15.4v1.8M2.8 10h1.8M15.4 10h1.8M4.9 4.9l1.3 1.3M13.8 13.8l1.3 1.3M4.9 15.1l1.3-1.3M13.8 6.2l1.3-1.3"/></svg><svg class="tp-moon" viewBox="0 0 20 20" aria-hidden="true"><path d="M15.6 12.4A6 6 0 0 1 7.6 4.4a6 6 0 1 0 8 8z"/></svg>');
  themeSwitch.onChange(function (dark, detail) { if (!detail.committed) return; store.theme = dark ? 'dark' : 'light'; T.setTheme(store.theme); save(); });
  var themeHolder = document.createElement('span');
  themeHolder.className = 'tp-theme';
  themeHolder.append(themeSwitch.el);
  var soundButton = T.createPlayButton({ value: sound, icon: T.PLAY_BUTTON_ICONS.mute, activeIcon: T.PLAY_BUTTON_ICONS.speaker, playLabel: 'Turn sound on', pauseLabel: 'Turn sound off' });
  soundButton.onChange(function (on, detail) { if (!detail.committed) return; store.sound = on; T.setSound({ enabled: on }); save(); });
  var soundHolder = document.createElement('span');
  soundHolder.append(soundButton.el);
  prefs.append(themeHolder, soundHolder);
  var stage = document.getElementById('tpStage');
  var card = document.querySelector('.tp-card');
  var output = document.getElementById('tpOutput');
  window.TactoPage = {
    solo: ${scriptPaths.length === 1},
    stage: stage,
    say: function (text) { output.textContent = text; },
    mount: function (part, options) {
      var read = options && options.read;
      stage.append(part.el);
      if (document.body.dataset.mode === 'device' && part.el.style.maxWidth) { part.el.style.width = '100%'; card.style.width = 'min(100%, calc(' + part.el.style.maxWidth + ' + 64px))'; }
      if (read && typeof part.onChange === 'function') {
        output.textContent = read(part.value);
        part.onChange(function (value) { output.textContent = read(value); });
      }
      return part;
    },
  };
})();
`;

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="generator" content="tacto-ui ${escapeHtml(version)} skill">
<title>${escapeHtml(title)} · Tacto</title>
<style>${safeStyle(fonts)}</style>
<style>${safeStyle(tactoCss)}</style>
<style>${safeStyle(pageCss)}</style>
${userCss ? `<style>${safeStyle(userCss)}</style>` : ''}
</head>
<body data-mode="${mode}">
<header class="tp-bar">
  <span class="tp-name">${escapeHtml(title)}</span>
  ${kind ? `<span class="tp-kind">${escapeHtml(kind)}</span>` : ''}
  <span class="tp-prefs" id="tpPrefs"></span>
</header>
<main>
  <section class="tp-card" aria-label="${escapeHtml(title)}">
    <div class="tp-stage" id="tpStage"></div>
    <footer class="tp-foot"><span>${escapeHtml(title)}</span><output id="tpOutput"></output></footer>
  </section>
</main>
<script>${safeScript(library)}</script>
<script>${safeScript(chrome)}</script>
${userScripts.map((script) => `<script>${safeScript(script)}</script>`).join('\n')}
</body>
</html>
`;

writeFileSync(out, html);
console.log(`wrote ${basename(out)} (${Math.round(html.length / 1024)} KB, opens from disk, nothing fetched)`);
