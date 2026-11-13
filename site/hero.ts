import { createButton } from '../src/index.js';

const INSTALL_COMMAND = 'npm i github:tt2166/tacto-ui';
const COPIED_MS = 1400;

const ICON_COPY = '<rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M17 9V7.5A2.5 2.5 0 0 0 14.5 5h-7A2.5 2.5 0 0 0 5 7.5v7A2.5 2.5 0 0 0 7.5 17H9"/>';
const ICON_SKILL = '<path d="M13 7.5c-1.6-1.3-4-2-7.5-2v13c3.5 0 5.9.7 7.5 2 1.6-1.3 4-2 7.5-2v-13c-3.5 0-5.9.7-7.5 2z"/><path d="M13 7.5v13"/>';

export function mountHeroActions(): void {
  const host = document.getElementById('heroActions');
  if (!host) return;
  let resetTimer = 0;
  const install = createButton({
    text: 'Copy install',
    variant: 'solid',
    icon: ICON_COPY,
    label: `Copy the install command: ${INSTALL_COMMAND}`,
    onPress: () => {
      navigator.clipboard.writeText(INSTALL_COMMAND).then(() => {
        install.setText('Copied');
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => install.setText('Copy install'), COPIED_MS);
      }, (error: unknown) => console.warn('tacto site: copy failed', error));
    },
  });
  install.button.title = INSTALL_COMMAND;
  const skills = createButton({ text: 'Skills', icon: ICON_SKILL, onPress: () => document.getElementById('skill')?.scrollIntoView({ behavior: 'smooth' }) });
  host.append(install.el, skills.el);
}
