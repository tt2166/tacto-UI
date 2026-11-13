import { ACCENTS, createSwitch, createTabs, setAccent, setSize, setSound, setTheme, type TactoAccent, type TactoSize, type TactoTheme } from '../src/index.js';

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

const ACCENT_TOKENS: Record<TactoAccent, string> = {
  red: 'var(--tacto-red-500)', orange: 'var(--tacto-orange-500)', purple: 'var(--tacto-purple-500)', green: 'var(--tacto-green-500)', blue: 'var(--tacto-blue-500)',
};

const THEME_ICONS = '<svg class="pref-theme__sun" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="3.2"/><path d="M10 2.8v1.8M10 15.4v1.8M2.8 10h1.8M15.4 10h1.8M4.9 4.9l1.3 1.3M13.8 13.8l1.3 1.3M4.9 15.1l1.3-1.3M13.8 6.2l1.3-1.3"/></svg><svg class="pref-theme__moon" viewBox="0 0 20 20" aria-hidden="true"><path d="M15.6 12.4A6 6 0 0 1 7.6 4.4a6 6 0 1 0 8 8z"/></svg>';
const SIZE_TABS_HEIGHT = 36;
const SIZE_ITEMS: ReadonlyArray<{ value: TactoSize; label: string }> = [
  { value: 'compact', label: 'Small' },
  { value: 'ios', label: 'Medium' },
  { value: 'large', label: 'Large' },
];
const SPEAKER_ICON = '<svg viewBox="0 0 20 20"><path class="body" d="M3.5 7.8h2.8L10.5 4.5v11l-4.2-3.3H3.5z"/><path d="M13.2 7.6a3.4 3.4 0 0 1 0 4.8M15.4 5.4a6.5 6.5 0 0 1 0 9.2"/></svg>';

function mountAccentPicker(picker: HTMLElement, prefs: SitePrefs): void {
  const swatches = ACCENTS.map((accent) => {
    const swatch = document.createElement('button');
    swatch.type = 'button';
    swatch.className = 'accent-picker__swatch';
    swatch.setAttribute('role', 'radio');
    swatch.setAttribute('aria-label', `${accent.charAt(0).toUpperCase()}${accent.slice(1)}`);
    swatch.dataset.v = accent;
    swatch.style.setProperty('--sw', ACCENT_TOKENS[accent]);
    picker.append(swatch);
    return swatch;
  });
  const isOpen = (): boolean => picker.dataset.state === 'open';
  const mark = (): void => swatches.forEach((swatch) => {
    const chosen = swatch.dataset.v === prefs.accent;
    swatch.setAttribute('aria-checked', String(chosen));
    swatch.tabIndex = chosen || isOpen() ? 0 : -1;
  });
  const setOpen = (open: boolean): void => {
    picker.dataset.state = open ? 'open' : 'closed';
    mark();
  };
  swatches.forEach((swatch) => swatch.addEventListener('click', () => {
    if (!isOpen()) { setOpen(true); return; }
    prefs.accent = (swatch.dataset.v ?? prefs.accent) as TactoAccent;
    setAccent(prefs.accent);
    writePrefs(prefs);
    setOpen(false);
  }));
  document.addEventListener('pointerdown', (event) => { if (isOpen() && !picker.contains(event.target as Node)) setOpen(false); });
  picker.addEventListener('keydown', (event) => { if (event.key === 'Escape' && isOpen()) { setOpen(false); swatches.find((swatch) => swatch.dataset.v === prefs.accent)?.focus(); } });
  mark();
}

export function mountChrome(): void {
  const prefs = readPrefs();
  setTheme(prefs.theme);
  setAccent(prefs.accent);
  setSize(prefs.size);
  setSound({ enabled: prefs.sound });

  const soundPref = document.getElementById('soundPref');
  if (soundPref) {
    const sound = createSwitch({ label: 'Sound', value: prefs.sound });
    sound.onChange((on, detail) => {
      if (!detail.committed) return;
      prefs.sound = on;
      setSound({ enabled: on });
      writePrefs(prefs);
    });
    const icon = document.createElement('span');
    icon.className = 'pref-sound__icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = SPEAKER_ICON;
    soundPref.append(icon, sound.el);
  }

  const themePref = document.getElementById('themePref');
  if (themePref) {
    const startsDark = prefs.theme === 'dark' || (prefs.theme === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    const theme = createSwitch({ label: 'Dark mode', value: startsDark });
    theme.onChange((dark, detail) => {
      if (!detail.committed) return;
      prefs.theme = dark ? 'dark' : 'light';
      setTheme(prefs.theme);
      writePrefs(prefs);
    });
    const face = theme.el.querySelector('.tacto-switch__face');
    if (face) face.insertAdjacentHTML('beforeend', THEME_ICONS);
    themePref.append(theme.el);
  }

  const sizePref = document.getElementById('sizePref');
  if (sizePref) {
    const size = createTabs({ label: 'Control size', size: SIZE_TABS_HEIGHT, value: prefs.size, items: SIZE_ITEMS });
    size.onChange((value) => { prefs.size = value as TactoSize; setSize(prefs.size); writePrefs(prefs); });
    sizePref.append(size.el);
  }

  const accentPicker = document.getElementById('accentSeg');
  if (accentPicker) mountAccentPicker(accentPicker, prefs);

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
