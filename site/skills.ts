import { onThemeChange } from '../src/index.js';
import { mountChrome } from './chrome.js';

const pageIsDark = (): boolean => {
  const chosen = document.documentElement.getAttribute('data-tacto-theme');
  return chosen ? chosen === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
};

const syncDemos = (): void => {
  const theme = pageIsDark() ? 'dark' : 'light';
  document.querySelectorAll<HTMLIFrameElement>('iframe[data-demo]').forEach((frame) => {
    const [base = ''] = (frame.getAttribute('src') ?? '').split('?');
    const next = `${base}?embed&theme=${theme}`;
    if (frame.getAttribute('src') !== next) frame.setAttribute('src', next);
  });
};

mountChrome();
syncDemos();
onThemeChange(syncDemos);
