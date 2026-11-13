import { ACCENTS, createPlayButton, createRadioGroup, createSwitch, PLAY_BUTTON_ICONS, createTabs, setAccent, setSize, setSound, setTheme, type TactoAccent, type TactoSize, type TactoTheme } from '../src/index.js';

const STORE_KEY = 'tacto-site-2';

interface SitePrefs {
  theme: TactoTheme;
  accent: TactoAccent;
  size: TactoSize;
  sound: boolean;
}

const DEFAULT_PREFS: SitePrefs = { theme: 'auto', accent: 'red', size: 'large', sound: true };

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

const ACCENT_NAMES: Record<TactoAccent, string> = { red: 'Red', orange: 'Orange', purple: 'Purple', green: 'Green', blue: 'Blue' };

function mountAccentPicker(picker: HTMLElement, prefs: SitePrefs): void {
  const radio = createRadioGroup({ label: 'Accent colour', value: prefs.accent, items: ACCENTS.map((accent) => ({ value: accent, label: ACCENT_NAMES[accent] })) });
  radio.el.querySelectorAll<HTMLElement>('.tacto-radio__option').forEach((option) => {
    const accent = option.dataset.value as TactoAccent | undefined;
    if (accent) option.style.setProperty('--sw', ACCENT_TOKENS[accent]);
  });
  const isOpen = (): boolean => picker.dataset.state === 'open';
  const setOpen = (open: boolean): void => { picker.dataset.state = open ? 'open' : 'closed'; };
  let justPicked = false;
  radio.onChange((value, detail) => {
    if (!detail.committed) return;
    justPicked = true;
    prefs.accent = value as TactoAccent;
    setAccent(prefs.accent);
    writePrefs(prefs);
    setOpen(false);
  });
  radio.el.addEventListener('click', (event) => {
    const option = (event.target as Element).closest<HTMLElement>('.tacto-radio__option');
    if (!option) return;
    if (justPicked) { justPicked = false; return; }
    if (!isOpen()) setOpen(true);
    else if (option.dataset.value === prefs.accent) setOpen(false);
  });
  document.addEventListener('pointerdown', (event) => { if (isOpen() && !picker.contains(event.target as Node)) setOpen(false); });
  picker.addEventListener('keydown', (event) => { justPicked = false; if (event.key === 'Escape') setOpen(false); });
  picker.addEventListener('focusout', (event) => { if (!picker.contains(event.relatedTarget as Node | null)) setOpen(false); });
  picker.append(radio.el);
}

const GITHUB_RELEASE_MS = 160;
const REPO_URL = 'https://github.com/tt2166/tacto-ui';
const GITHUB_MARK = '<path class="tacto-play-button__ink" transform="translate(.8 .8) scale(1.15)" d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z"/>';

export function mountChrome(): void {
  const prefs = readPrefs();
  setTheme(prefs.theme);
  setAccent(prefs.accent);
  setSize(prefs.size);
  setSound({ enabled: prefs.sound });

  const soundPref = document.getElementById('soundPref');
  if (soundPref) {
    const sound = createPlayButton({ value: prefs.sound, icon: PLAY_BUTTON_ICONS.mute, activeIcon: PLAY_BUTTON_ICONS.speaker, playLabel: 'Turn sound on', pauseLabel: 'Turn sound off' });
    sound.onChange((on, detail) => {
      if (!detail.committed) return;
      prefs.sound = on;
      setSound({ enabled: on });
      writePrefs(prefs);
    });
    soundPref.append(sound.el);
  }

  const githubPref = document.getElementById('githubPref');
  if (githubPref) {
    const github = createPlayButton({ icon: GITHUB_MARK, activeIcon: GITHUB_MARK, playLabel: 'Tacto UI on GitHub', pauseLabel: 'Tacto UI on GitHub' });
    github.onChange((opened, detail) => {
      if (!detail.committed || !opened) return;
      window.open(REPO_URL, '_blank', 'noopener');
      window.setTimeout(() => github.set(false, { silent: true }), GITHUB_RELEASE_MS);
    });
    githubPref.append(github.el);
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
