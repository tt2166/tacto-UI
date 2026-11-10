import {
  createDevice, createEncoder, createGrille, createJoystick, createKey, createPanel, createPlayButton, createRocker, createScreen, createThumbwheel, createVolumeKnob,
  type KeyControl, type TactoTone,
} from '../src/index.js';
import { createDrumSynth, type DrumVoice } from './drum-synth.js';

interface Track {
  readonly voice: DrumVoice;
  readonly name: string;
  readonly letter: string;
  readonly steps: boolean[];
}

const STEP_COUNT = 8;
const STEPS_PER_BEAT = 4;
const LOOKAHEAD_MS = 25;
const SCHEDULE_AHEAD = 0.12;
const SWING_SHARE = 0.22;
const STEP_TONES: ReadonlyArray<TactoTone> = [3, 3, 3, 3, 4, 4, 4, 4];
const ICONS = {
  dice: '<rect class="tacto-key__ink" x="5" y="5" width="16" height="16" rx="3.5"/><path class="tacto-key__ink" d="M9.5 9.5h.01M16.5 9.5h.01M13 13h.01M9.5 16.5h.01M16.5 16.5h.01"/>',
  clear: '<path class="tacto-key__ink" d="M7.5 7.5l11 11M18.5 7.5l-11 11"/>',
} as const;

const pattern = (...on: number[]): boolean[] => Array.from({ length: STEP_COUNT }, (_, index) => on.includes(index + 1));

export function mountGroovebox(mount: HTMLElement): void {
  const synth = createDrumSynth();
  const tracks: ReadonlyArray<Track> = [
    { voice: 'kick', name: 'Kick', letter: 'K', steps: pattern(1, 5) },
    { voice: 'snare', name: 'Snare', letter: 'S', steps: pattern(3, 7) },
    { voice: 'hat', name: 'Hat', letter: 'H', steps: pattern(1, 2, 3, 4, 5, 6, 7, 8) },
    { voice: 'tone', name: 'Tone', letter: 'T', steps: pattern(1, 4, 6, 7) },
  ];
  let selected = 0;
  let tempo = 112;
  let swing = false;
  let playing = false;
  let step = 0;
  let nextStepAt = 0;
  let timer = 0;
  let status = 'Ready';

  const device = createDevice({ columns: 5, cell: 92, fit: true, label: 'Tacto T-1, a playable drum machine built from the library' });
  const screen = createScreen({ label: 'Readout' });
  const track = (): Track => tracks[selected] ?? tracks[0]!;
  const refresh = (): void => {
    screen.show(`${track().name} · ${tempo} bpm`, status, track().steps.map((on) => (on ? '■' : '·')).join(' '));
  };
  const say = (text: string): void => { status = text; refresh(); };

  const stepKeys: KeyControl[] = [];
  const trackKeys: KeyControl[] = [];
  const showSteps = (): void => stepKeys.forEach((key, index) => key.set(!!track().steps[index], { silent: true }));
  const showPlayhead = (at: number): void => stepKeys.forEach((key, index) => key.el.toggleAttribute('data-playhead', index === at));
  const choose = (index: number): void => {
    selected = index;
    trackKeys.forEach((key, at) => key.set(at === index, { silent: true }));
    showSteps();
    say(playing ? 'Playing' : track().name);
  };

  const schedule = (): void => {
    const stepSeconds = 60 / tempo / STEPS_PER_BEAT;
    while (nextStepAt < synth.now() + SCHEDULE_AHEAD) {
      const at = step;
      const when = nextStepAt + (swing && at % 2 === 1 ? stepSeconds * SWING_SHARE : 0);
      tracks.forEach((each) => { if (each.steps[at]) synth.trigger(each.voice, when, at); });
      window.setTimeout(() => { if (playing) showPlayhead(at); }, Math.max(0, (when - synth.now()) * 1000));
      nextStepAt += stepSeconds;
      step = (step + 1) % STEP_COUNT;
    }
  };
  const start = (): void => {
    if (playing) return;
    playing = true;
    step = 0;
    synth.trigger('hat', 0, 0);
    nextStepAt = synth.now() + 0.06;
    timer = window.setInterval(schedule, LOOKAHEAD_MS);
    say('Playing');
  };
  const stop = (): void => {
    if (!playing) return;
    playing = false;
    window.clearInterval(timer);
    showPlayhead(-1);
    say('Stopped');
  };

  const tempoKnob = createEncoder({ label: 'Tempo', min: 60, max: 180, value: tempo });
  tempoKnob.onChange((value) => { tempo = Math.round(value); say(`${tempo} bpm`); });
  const tune = createThumbwheel({ label: 'Tune', min: -12, max: 12, value: 0 });
  tune.onChange((value) => { const semitones = Math.round(value); synth.setTune(semitones); say(`Tune ${semitones > 0 ? '+' : ''}${semitones}`); });
  const play = createPlayButton({ label: 'Play' });
  play.onChange((on) => { if (on) start(); else stop(); });
  const swingRocker = createRocker({ label: 'Swing', value: swing });
  swingRocker.onChange((on) => { swing = on; say(on ? 'Swing on' : 'Swing off'); });
  const volume = createVolumeKnob({ label: 'Volume', value: 60 });
  volume.onChange((value) => { synth.setVolume(value / 100); say(`Volume ${Math.round(value)}`); });
  const stick = createJoystick({ label: 'Filter and bend' });
  stick.onChange((value, detail) => {
    synth.setStick(value.x, value.y);
    if (detail.committed) say(playing ? 'Playing' : track().name);
    else say(`Cut ${Math.round(value.x * 100)} · Bend ${Math.round(value.y * 100)}`);
  });
  const dice = createKey({ variant: 'round', label: 'Shuffle this track', icon: ICONS.dice, tone: 2 });
  dice.onChange((down, detail) => {
    if (down || !detail.committed) return;
    track().steps.forEach((_, index) => { track().steps[index] = Math.random() < 0.4; });
    showSteps();
    say('Shuffled');
  });
  const clear = createKey({ variant: 'round', label: 'Clear this track', icon: ICONS.clear, tone: 2 });
  clear.onChange((down, detail) => {
    if (down || !detail.committed) return;
    track().steps.fill(false);
    showSteps();
    say('Cleared');
  });

  tracks.forEach((each, index) => {
    const key = createKey({ variant: 'raised', mode: 'latching', label: `${each.name} track`, text: each.letter, lamp: true, tone: 2, value: index === selected, sound: false });
    const hit = (): void => synth.trigger(each.voice, 0, 0);
    key.button.addEventListener('pointerdown', (event) => { if (event.button === 0) hit(); });
    key.button.addEventListener('keydown', (event) => { if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) hit(); });
    key.onChange((_on, detail) => { if (detail.committed && detail.source !== 'api') choose(index); });
    trackKeys.push(key);
  });
  STEP_TONES.forEach((tone, index) => {
    const key = createKey({ variant: 'raised', mode: 'latching', label: `Step ${index + 1}`, text: String(index + 1), lamp: true, tone });
    key.onChange((on, detail) => {
      if (!detail.committed || detail.source === 'api') return;
      track().steps[index] = on;
      if (on && !playing) synth.trigger(track().voice, 0, index);
      say(`Step ${index + 1} ${on ? 'on' : 'off'}`);
    });
    stepKeys.push(key);
  });

  device.add(createPanel({ content: tempoKnob, text: 'Tempo', tone: 2, inset: 5 }));
  device.add(createPanel({ text: 'Tacto T-1', textStyle: 'title', tone: 2 }), { span: [3, 1] });
  device.add(createPanel({ content: createGrille(), tone: 2 }));
  device.add(screen, { span: [4, 2] });
  device.add(createPanel({ content: tune, text: 'Tune', inset: 12 }), { span: [1, 2] });
  trackKeys.forEach((key) => device.add(key));
  device.add(createPanel({ content: play, tone: 2, inset: 8 }));
  stepKeys.slice(0, 4).forEach((key) => device.add(key));
  device.add(createPanel({ content: swingRocker, text: 'Swing', inset: 12 }), { span: [1, 2] });
  stepKeys.slice(4).forEach((key) => device.add(key));
  device.add(createPanel({ content: volume, text: 'Volume', tone: 5, inset: 10 }), { span: [2, 2] });
  device.add(createPanel({ content: stick, text: 'Filter · Bend', tone: 5, inset: 10 }), { span: [2, 2] });
  device.add(dice);
  device.add(clear);

  showSteps();
  refresh();
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) play.set(false); });
  mount.append(device.el);
}
