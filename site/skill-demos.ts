import './skill-runtime.js';
import '../skills/tacto-create/examples/time-disc/time-disc.js';
import '../skills/tacto-device/examples/kids-timer/kids-timer.js';
import '../skills/tacto-device/examples/feed-console/feed-console.js';

interface TimeDiscFactory {
  (options: { label: string; value: number }): { readonly el: HTMLElement };
}

export function mountSkillDemos(): void {
  const createTimeDisc = (window as unknown as { createTimeDisc?: TimeDiscFactory }).createTimeDisc;
  const discStage = document.getElementById('skillDemoCreate');
  if (discStage && createTimeDisc) discStage.append(createTimeDisc({ label: 'Minutes', value: 15 }).el);
  const mountDevice = (stageId: string, label: string): void => {
    const stage = document.getElementById(stageId);
    const device = window.TactoPage.mounted.find((part) => part.el.getAttribute('aria-label') === label);
    if (stage && device) stage.append(device.el);
  };
  mountDevice('skillDemoDevice', 'Kid’s timer');
  mountDevice('skillDemoProduct', 'Feed console');
}
