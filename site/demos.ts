import { onThemeChange } from '../src/index.js';

const pageIsDark = (): boolean => {
  const chosen = document.documentElement.getAttribute('data-tacto-theme');
  return chosen ? chosen === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
};

const syncDemos = (): void => {
  const theme = pageIsDark() ? 'dark' : 'light';
  document.querySelectorAll<HTMLIFrameElement>('iframe[data-demo]').forEach((frame) => {
    const base = frame.dataset.src ?? '';
    const next = `${base}?embed&theme=${theme}`;
    if (frame.getAttribute('src') === next) return;
    const loaded = frame.getAttribute('src') !== null ? frame.contentWindow : null;
    if (loaded) loaded.location.replace(next);
    frame.setAttribute('src', next);
  });
};

export function mountDemos(): void {
  syncDemos();
  onThemeChange(syncDemos);
}
