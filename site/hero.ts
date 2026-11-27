import { createButton } from '../src/index.js';

const BOOK_ICON = '<path d="M13 7.5c-1.6-1.3-4-2-7.5-2v13c3.5 0 5.9.7 7.5 2 1.6-1.3 4-2 7.5-2v-13c-3.5 0-5.9.7-7.5 2z"/><path d="M13 7.5v13"/>';

export function mountSkillsKey(): void {
  const host = document.getElementById('skillsKey');
  if (!host) return;
  const skills = createButton({
    text: 'Skills',
    icon: BOOK_ICON,
    className: 'ink-key',
    onPress: () => document.getElementById('skill')?.scrollIntoView({ behavior: 'smooth' }),
  });
  host.replaceWith(skills.el);
}
