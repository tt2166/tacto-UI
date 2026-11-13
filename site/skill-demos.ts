import './skill-runtime.js';
import '../skills/tacto-create/examples/time-disc/time-disc.js';
import '../skills/tacto-device/examples/kids-timer/kids-timer.js';

interface TimeDiscFactory {
  (options: { label: string; value: number }): { readonly el: HTMLElement };
}

export function mountSkillDemos(): void {
  const createTimeDisc = (window as unknown as { createTimeDisc?: TimeDiscFactory }).createTimeDisc;
  const discStage = document.getElementById('skillDemoCreate');
  if (discStage && createTimeDisc) discStage.append(createTimeDisc({ label: 'Minutes', value: 15 }).el);
  const deviceStage = document.getElementById('skillDemoDevice');
  const timer = window.TactoPage.mounted[0];
  if (deviceStage && timer) deviceStage.append(timer.el);
}
