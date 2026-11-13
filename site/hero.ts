import { createKey } from '../src/index.js';

const INSTALL_COMMAND = 'npm i github:tt2166/tacto-ui';
const INSTALL_TEXT = 'Copy install';
const COPIED_MS = 1400;

export function mountHeroActions(): void {
  const host = document.getElementById('heroActions');
  if (!host) return;
  let resetTimer = 0;
  const install = createKey({
    variant: 'pill',
    finish: 'accent',
    text: INSTALL_TEXT,
    className: 'hero-key',
    label: `Copy the install command: ${INSTALL_COMMAND}`,
    onPress: () => {
      navigator.clipboard.writeText(INSTALL_COMMAND).then(() => {
        install.setText('Copied');
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => install.setText(INSTALL_TEXT), COPIED_MS);
      }, (error: unknown) => console.warn('tacto site: copy failed', error));
    },
  });
  install.button.title = INSTALL_COMMAND;
  const skills = createKey({
    variant: 'pill',
    text: 'Skills',
    className: 'hero-key',
    onPress: () => document.getElementById('skill')?.scrollIntoView({ behavior: 'smooth' }),
  });
  host.append(install.el, skills.el);
}
