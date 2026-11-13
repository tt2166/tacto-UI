import { controlSound, svgFromMarkup, trackPress } from '../src/index.js';

const COPIED_MS = 1400;
const COPY_GLYPH = '<rect x="5" y="5" width="7" height="7" rx="1.6"/><path d="M9.5 5V3.6A1.6 1.6 0 0 0 7.9 2H3.6A1.6 1.6 0 0 0 2 3.6v4.3A1.6 1.6 0 0 0 3.6 9.5H5"/>';
const DONE_GLYPH = '<path d="M2.6 7.4l2.9 2.9 5.9-6.3"/>';

function fillInstallBox(box: HTMLElement, commandText: string): void {
  box.classList.add('tacto', 'install-box');
  const command = document.createElement('code');
  command.className = 'install-box__command';
  command.textContent = commandText;
  const key = document.createElement('button');
  key.type = 'button';
  key.className = 'tacto-key-stepper__key install-box__key';
  key.setAttribute('aria-label', `Copy the command: ${commandText}`);
  const showGlyph = (markup: string): void => { key.replaceChildren(svgFromMarkup('0 0 14 14', markup)); };
  showGlyph(COPY_GLYPH);
  box.replaceChildren(command, key);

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
}

export function mountInstallBoxes(): void {
  document.querySelectorAll<HTMLElement>('[data-install]').forEach((box) => fillInstallBox(box, box.dataset.install ?? ''));
}
