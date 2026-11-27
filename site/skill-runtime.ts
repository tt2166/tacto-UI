import * as Tacto from '../src/index.js';

interface MountablePart {
  readonly el: HTMLElement;
}

interface SkillPageRuntime {
  readonly solo: false;
  readonly mounted: MountablePart[];
  say(text: string): void;
  mount(part: MountablePart): MountablePart;
}

declare global {
  interface Window {
    Tacto: typeof Tacto;
    TactoPage: SkillPageRuntime;
  }
}

window.Tacto = Tacto;
window.TactoPage = {
  solo: false,
  mounted: [],
  say: () => undefined,
  mount(part) { this.mounted.push(part); return part; },
};
