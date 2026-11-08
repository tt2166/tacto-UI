import { ACCENTS, playSound, setAccent, setSize, setSound, setTheme, type TactoAccent, type TactoSize, type TactoTheme } from '../src/index.js';

const STORE_KEY = 'tacto-site';

interface SitePrefs {
  theme: TactoTheme;
  accent: TactoAccent;
  size: TactoSize;
  sound: boolean;
}

const DEFAULT_PREFS: SitePrefs = { theme: 'auto', accent: 'red', size: 'ios', sound: true };

function readPrefs(): SitePrefs {
  try {
    const saved = localStorage.getItem(STORE_KEY);
    return saved ? { ...DEFAULT_PREFS, ...(JSON.parse(saved) as Partial<SitePrefs>) } : { ...DEFAULT_PREFS };
  } catch (error) {
    console.warn('tacto site: preferences unavailable', error);
    return { ...DEFAULT_PREFS };
  }
}

function writePrefs(prefs: SitePrefs): void {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(prefs)); } catch (error) { console.warn('tacto site: preferences not saved', error); }
}

function bindRadioGroup(group: HTMLElement, current: string, pick: (value: string) => void): void {
  const buttons = [...group.querySelectorAll<HTMLButtonElement>('[role="radio"]')];
  const mark = (value: string): void => buttons.forEach((button) => button.setAttribute('aria-checked', String(button.dataset.v === value)));
  mark(current);
  buttons.forEach((button) => button.addEventListener('click', () => { const value = button.dataset.v ?? ''; mark(value); pick(value); }));
}

const ACCENT_TOKENS: Record<TactoAccent, string> = {
  red: 'var(--tacto-red-500)', orange: 'var(--tacto-orange-500)', purple: 'var(--tacto-purple-500)', green: 'var(--tacto-green-500)', blue: 'var(--tacto-blue-500)',
};

export function mountChrome(): void {
  const prefs = readPrefs();
  setTheme(prefs.theme);
  setAccent(prefs.accent);
  setSize(prefs.size);
  setSound({ enabled: prefs.sound });

  const soundToggle = document.getElementById('soundToggle');
  if (soundToggle) {
    soundToggle.setAttribute('aria-pressed', String(prefs.sound));
    soundToggle.addEventListener('click', () => {
      prefs.sound = !prefs.sound;
      soundToggle.setAttribute('aria-pressed', String(prefs.sound));
      setSound({ enabled: prefs.sound });
      if (prefs.sound) playSound('latch-on');
      writePrefs(prefs);
    });
  }

  const themeSeg = document.getElementById('themeSeg');
  if (themeSeg) bindRadioGroup(themeSeg, prefs.theme, (value) => { prefs.theme = value as TactoTheme; setTheme(prefs.theme); writePrefs(prefs); });

  const sizeSeg = document.getElementById('sizeSeg');
  if (sizeSeg) bindRadioGroup(sizeSeg, prefs.size, (value) => { prefs.size = value as TactoSize; setSize(prefs.size); writePrefs(prefs); });

  const accentSeg = document.getElementById('accentSeg');
  if (accentSeg) {
    for (const accent of ACCENTS) {
      const swatch = document.createElement('button');
      swatch.type = 'button';
      swatch.setAttribute('role', 'radio');
      swatch.setAttribute('aria-label', `${accent} accent`);
      swatch.dataset.v = accent;
      swatch.style.setProperty('--sw', ACCENT_TOKENS[accent]);
      accentSeg.append(swatch);
    }
    bindRadioGroup(accentSeg, prefs.accent, (value) => { prefs.accent = value as TactoAccent; setAccent(prefs.accent); writePrefs(prefs); });
  }

  document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((button) => {
    button.addEventListener('click', () => {
      const source = document.getElementById(button.dataset.copy ?? '');
      if (!source) return;
      navigator.clipboard.writeText(source.textContent ?? '').then(() => {
        button.dataset.state = 'copied';
        button.textContent = 'Copied';
        window.setTimeout(() => { button.dataset.state = ''; button.textContent = 'Copy'; }, 1400);
      }, (error: unknown) => console.warn('tacto site: copy failed', error));
    });
  });
}
