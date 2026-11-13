import { createButton, controlSound, svgFromMarkup, trackPress } from '../src/index.js';

const INSTALL_COMMAND = 'npm i github:tt2166/tacto-ui';
const SKILLS_COMMAND = 'npx skills add tt2166/tacto-ui';
const COPIED_MS = 1400;
const COPY_GLYPH = '<rect x="5" y="5" width="7" height="7" rx="1.6"/><path d="M9.5 5V3.6A1.6 1.6 0 0 0 7.9 2H3.6A1.6 1.6 0 0 0 2 3.6v4.3A1.6 1.6 0 0 0 3.6 9.5H5"/>';
const SKILL_ICON = '<path d="M13 7.5c-1.6-1.3-4-2-7.5-2v13c3.5 0 5.9.7 7.5 2 1.6-1.3 4-2 7.5-2v-13c-3.5 0-5.9.7-7.5 2z"/><path d="M13 7.5v13"/>';
const DONE_GLYPH = '<path d="M2.6 7.4l2.9 2.9 5.9-6.3"/>';

function createInstallBox(commandText: string): HTMLElement {
  const box = document.createElement('div');
  box.className = 'tacto install-box';
  const command = document.createElement('code');
  command.className = 'install-box__command';
  command.textContent = commandText;
  const key = document.createElement('button');
  key.type = 'button';
  key.className = 'tacto-key-stepper__key install-box__key';
  key.setAttribute('aria-label', `Copy the command: ${commandText}`);
  const showGlyph = (markup: string): void => { key.replaceChildren(svgFromMarkup('0 0 14 14', markup)); };
  showGlyph(COPY_GLYPH);
  box.append(command, key);

  const sound = controlSound(undefined, box);
  trackPress(key, (pressed) => {
    key.dataset.state = pressed ? 'pressed' : 'idle';
    sound.play(pressed ? 'tap-down' : 'tap-up');
  });
  let resetTimer = 0;
  key.addEventListener('click', () => {
    navigator.clipboard.writeText(commandText).then(() => {
      showGlyph(DONE_GLYPH);
      box.dataset.state = 'copied';
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => { showGlyph(COPY_GLYPH); box.dataset.state = ''; }, COPIED_MS);
    }, (error: unknown) => console.warn('tacto site: copy failed', error));
  });
  return box;
}

export function mountHeroActions(): void {
  const host = document.getElementById('heroActions');
  if (!host) return;
  const skills = createButton({
    text: 'Skills',
    icon: SKILL_ICON,
    className: 'hero-button hero-button--ink',
    onPress: () => document.getElementById('skill')?.scrollIntoView({ behavior: 'smooth' }),
  });
  host.append(createInstallBox(INSTALL_COMMAND), skills.el);
  document.getElementById('skillInstall')?.append(createInstallBox(SKILLS_COMMAND));
}
