import {
  createDevice, createGrille, createKey, createPanel, createScreen, createVolumeKnob,
  type KeyControl, type KeyFinish,
} from '../src/index.js';
import { createDrumSynth, type DrumVoice } from './drum-synth.js';

interface Track {
  readonly voice: DrumVoice;
  readonly name: string;
  readonly letter: string;
  readonly steps: boolean[];
}

const STEP_COUNT = 16;
const STEPS_PER_ROW = 4;
const STEPS_PER_BEAT = 4;
const LOOKAHEAD_MS = 25;
const SCHEDULE_AHEAD = 0.12;
const SWING_SHARE = 0.22;
const ICONS = {
  play: '<path class="tacto-key__ink" d="M9.5 6.6v12.8l10-6.4z"/>',
  swing: '<path class="tacto-key__ink" d="M4.5 16c2.4-7.4 5-7.4 7.4 0s5 7.4 7.4 0"/>',
  dice: '<rect class="tacto-key__ink" x="5.5" y="5.5" width="15" height="15" rx="3.5"/><path class="tacto-key__ink" d="M9.8 9.8h.01M16.2 9.8h.01M13 13h.01M9.8 16.2h.01M16.2 16.2h.01"/>',
  clear: '<path class="tacto-key__ink" d="M8 8l10 10M18 8L8 18"/>',
} as const;

const pattern = (...on: number[]): boolean[] => Array.from({ length: STEP_COUNT }, (_, index) => on.includes(index + 1));

export function mountGroovebox(mount: HTMLElement): void {
  const synth = createDrumSynth();
  const tracks: ReadonlyArray<Track> = [
    { voice: 'kick', name: 'Kick', letter: 'K', steps: pattern(1, 5, 9, 13) },
    { voice: 'snare', name: 'Snare', letter: 'S', steps: pattern(5, 13) },
    { voice: 'hat', name: 'Hat', letter: 'H', steps: pattern(1, 3, 5, 7, 9, 11, 13, 15, 16) },
    { voice: 'tone', name: 'Tone', letter: 'T', steps: pattern(1, 4, 7, 11, 14) },
  ];
  let selected = 0;
  let tempo = 112;
  let swing = false;
  let playing = false;
  let step = 0;
  let nextStepAt = 0;
  let timer = 0;
  let status = 'Ready';

  const device = createDevice({ columns: 6, cell: 78, fit: true, label: 'Tacto T-1, a playable drum machine built from the library' });
  const screen = createScreen({ label: 'Readout' });
  const track = (): Track => tracks[selected] ?? tracks[0]!;
  const refresh = (): void => {
    screen.show(`${track().name} · ${tempo} bpm${swing ? ' · swing' : ''}`, status, track().steps.map((on) => (on ? '■' : '·')).join(''));
  };
  const say = (text: string): void => { status = text; refresh(); };

  const stepKeys: KeyControl[] = [];
  const trackKeys: KeyControl[] = [];
  const showSteps = (): void => stepKeys.forEach((key, index) => key.set(!!track().steps[index], { silent: true }));
  const showPlayhead = (at: number): void => stepKeys.forEach((key, index) => key.setCue(index === at));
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

  const functionKey = (label: string, icon: string, finish: KeyFinish, latching: boolean): KeyControl =>
    createKey({ variant: 'raised', mode: latching ? 'latching' : 'momentary', label, icon, lamp: true, finish });
  const onPress = (key: KeyControl, act: () => void): void => {
    key.onChange((down, detail) => { if (!down && detail.committed && detail.source !== 'api') act(); });
  };

  const tempoKnob = createVolumeKnob({ label: 'Tempo', min: 60, max: 180, value: tempo });
  tempoKnob.onChange((value) => { tempo = Math.round(value); say(`${tempo} bpm`); });
  const tuneKnob = createVolumeKnob({ label: 'Tune', min: -12, max: 12, value: 0 });
  tuneKnob.onChange((value) => { const semitones = Math.round(value); synth.setTune(semitones); say(`Tune ${semitones > 0 ? '+' : ''}${semitones}`); });
  const volumeKnob = createVolumeKnob({ label: 'Volume', value: 60 });
  volumeKnob.onChange((value) => { synth.setVolume(value / 100); say(`Volume ${Math.round(value)}`); });

  const play = functionKey('Play', ICONS.play, 'accent', true);
  play.onChange((on, detail) => { if (!detail.committed) return; if (on) start(); else stop(); });
  const swingKey = functionKey('Swing', ICONS.swing, 'ink', true);
  swingKey.onChange((on, detail) => { if (!detail.committed) return; swing = on; say(on ? 'Swing on' : 'Swing off'); });
  const dice = functionKey('Shuffle this track', ICONS.dice, 'ink', false);
  onPress(dice, () => {
    track().steps.forEach((_, index) => { track().steps[index] = Math.random() < 0.3; });
    showSteps();
    say('Shuffled');
  });
  const clear = functionKey('Clear this track', ICONS.clear, 'ink', false);
  onPress(clear, () => {
    track().steps.fill(false);
    showSteps();
    say('Cleared');
  });
  const functionKeys: ReadonlyArray<KeyControl> = [play, swingKey, dice, clear];

  tracks.forEach((each, index) => {
    const key = createKey({ variant: 'raised', mode: 'latching', label: `${each.name} track`, text: each.letter, lamp: true, finish: 'ink', value: index === selected, sound: false });
    const hit = (): void => synth.trigger(each.voice, 0, 0);
    key.button.addEventListener('pointerdown', (event) => { if (event.button === 0) hit(); });
    key.button.addEventListener('keydown', (event) => { if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) hit(); });
    key.onChange((_on, detail) => { if (detail.committed && detail.source !== 'api') choose(index); });
    trackKeys.push(key);
  });
  for (let index = 0; index < STEP_COUNT; index += 1) {
    const key = createKey({ variant: 'raised', mode: 'latching', label: `Step ${index + 1}`, text: String(index + 1), lamp: true });
    key.onChange((on, detail) => {
      if (!detail.committed || detail.source === 'api') return;
      track().steps[index] = on;
      if (on && !playing) synth.trigger(track().voice, 0, index);
      say(`Step ${index + 1} ${on ? 'on' : 'off'}`);
    });
    stepKeys.push(key);
  }

  device.add(screen, { span: [4, 2] });
  device.add(createPanel({ content: createGrille({ holes: 7 }), text: 'Tacto T-1', inset: 14 }), { span: [2, 2] });
  device.add(createPanel({ content: tempoKnob, text: 'Tempo', inset: 8 }), { span: [2, 2] });
  device.add(createPanel({ content: tuneKnob, text: 'Tune', inset: 8 }), { span: [2, 2] });
  device.add(createPanel({ content: volumeKnob, text: 'Volume', inset: 8 }), { span: [2, 2] });
  for (let row = 0; row < STEP_COUNT / STEPS_PER_ROW; row += 1) {
    stepKeys.slice(row * STEPS_PER_ROW, (row + 1) * STEPS_PER_ROW).forEach((key) => device.add(key));
    const trackKey = trackKeys[row];
    const functionKeyAt = functionKeys[row];
    if (trackKey) device.add(trackKey);
    if (functionKeyAt) device.add(functionKeyAt);
  }

  showSteps();
  refresh();
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) play.set(false); });
  mount.append(device.el);
}
