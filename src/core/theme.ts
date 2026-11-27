export type TactoTheme = 'auto' | 'light' | 'dark';
export type TactoAccent = 'red' | 'orange' | 'purple' | 'green' | 'blue';
export type TactoSize = 'compact' | 'ios' | 'large';

export const THEME_EVENT = 'tacto-theme';
export const ACCENTS: ReadonlyArray<TactoAccent> = ['red', 'orange', 'purple', 'green', 'blue'];
export const SIZES: ReadonlyArray<TactoSize> = ['compact', 'ios', 'large'];

const rootOf = (target?: HTMLElement): HTMLElement => target ?? document.documentElement;

function announce(target: HTMLElement): void {
  target.dispatchEvent(new CustomEvent(THEME_EVENT, { bubbles: true }));
  if (target !== document.documentElement) document.dispatchEvent(new CustomEvent(THEME_EVENT));
}

export function setTheme(theme: TactoTheme, target?: HTMLElement): void {
  const root = rootOf(target);
  if (theme === 'auto') root.removeAttribute('data-tacto-theme');
  else root.setAttribute('data-tacto-theme', theme);
  announce(root);
}

export function setAccent(accent: TactoAccent, target?: HTMLElement): void {
  const root = rootOf(target);
  if (accent === 'red') root.removeAttribute('data-tacto-accent');
  else root.setAttribute('data-tacto-accent', accent);
  announce(root);
}

export function setSize(size: TactoSize, target?: HTMLElement): void {
  const root = rootOf(target);
  root.setAttribute('data-tacto-size', size);
  announce(root);
}

export function onThemeChange(listener: () => void): () => void {
  const media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  document.addEventListener(THEME_EVENT, listener);
  media?.addEventListener('change', listener);
  return () => {
    document.removeEventListener(THEME_EVENT, listener);
    media?.removeEventListener('change', listener);
  };
}

export function readToken(el: Element, name: string): string {
  return getComputedStyle(el).getPropertyValue(name.startsWith('--') ? name : `--tacto-${name}`).trim();
}

export function resolveColor(el: Element, cssColor: string): string {
  const probe = document.createElement('span');
  probe.style.color = cssColor;
  probe.style.display = 'none';
  el.append(probe);
  const resolved = getComputedStyle(probe).color;
  probe.remove();
  return resolved;
}
