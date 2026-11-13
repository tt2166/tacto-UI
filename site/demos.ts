import { onThemeChange } from '../src/index.js';

const LOAD_AHEAD = '800px 0px';

const pageIsDark = (): boolean => {
  const chosen = document.documentElement.getAttribute('data-tacto-theme');
  return chosen ? chosen === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
};

const demoUrl = (frame: HTMLIFrameElement): string => `${frame.dataset.src ?? ''}?embed&theme=${pageIsDark() ? 'dark' : 'light'}`;

const show = (frame: HTMLIFrameElement): void => {
  const next = demoUrl(frame);
  if (frame.getAttribute('src') === next) return;
  frame.setAttribute('src', next);
};

export function mountDemos(): void {
  const frames = [...document.querySelectorAll<HTMLIFrameElement>('iframe[data-demo]')];
  frames.forEach((frame) => frame.removeAttribute('loading'));
  const wanted = new Set<HTMLIFrameElement>();
  if ('IntersectionObserver' in window) {
    const watcher = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const frame = entry.target as HTMLIFrameElement;
        wanted.add(frame);
        watcher.unobserve(frame);
        show(frame);
      });
    }, { rootMargin: LOAD_AHEAD });
    frames.forEach((frame) => watcher.observe(frame));
  } else {
    frames.forEach((frame) => { wanted.add(frame); show(frame); });
  }
  onThemeChange(() => wanted.forEach(show));
}
