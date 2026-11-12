import { createChannelFader, createDevice, createEncoder, createKey, createPanel, createScreen, createTrim } from '../src/index.js';
import type { TrimControl } from '../src/index.js';
import { createDrumSynth, type DrumVoice } from './drum-synth.js';

interface Channel {
  readonly voice: DrumVoice;
  readonly name: string;
  readonly steps: string;
}

const CHANNELS: ReadonlyArray<Channel> = [
  { voice: 'kick', name: 'Kick', steps: 'x...x...x...x..x' },
  { voice: 'snare', name: 'Snare', steps: '....x.......x...' },
  { voice: 'hat', name: 'Hat', steps: 'x.xxx.x.x.xxx.x.' },
  { voice: 'tone', name: 'Bass', steps: 'x..x..x...x.x..x' },
];
const STEPS = 16;
const SCHEDULE_AHEAD = 0.12;
const TICK_MS = 25;
const SHOW_MS = 1600;
const PLAY_ICON = '<path class="tacto-key__ink" d="M10 8.2v9.6l7.6-4.8z"/>';

const wallClock = (): number => performance.now() / 1000;
const signed = (value: number): string => (value > 0 ? `+${value}` : value < 0 ? `−${-value}` : '0');
const panText = (value: number): string => (value === 0 ? 'C' : value < 0 ? `L${-value}` : `R${value}`);

export function mountMixer(mount: HTMLElement): void {
  const synth = createDrumSynth();
  let tempo = 112;
  let swing = false;
  let playing = false;
  let step = 0;
  let nextStepAt = 0;
  let timer = 0;
  let shownUntil = 0;
  const muted = new Set<DrumVoice>();
  const levels = new Map<DrumVoice, number>();

  const device = createDevice({ columns: 5, width: 320, fit: true, finish: 'flat', label: 'Four-channel mixer built from the library' });
  const screen = createScreen({ label: 'Mixer display', caption: '', value: '', note: '' });
  screen.el.classList.add('mixer__screen');

  const say = (caption: string, value: string, note = ''): void => {
    screen.show(caption, value, note);
    shownUntil = performance.now() + SHOW_MS;
    window.setTimeout(() => { if (performance.now() >= shownUntil) idle(); }, SHOW_MS + 30);
  };
  const idle = (): void => { screen.show(playing ? 'Play' : 'Stop', String(tempo), 'BPM'); };

  const rowOf = (finish: 'ink' | 'accent' | 'plate', label: string, min: number, max: number, value: number, text: (value: number) => string, apply: (channel: Channel, value: number) => void): TrimControl[] =>
    CHANNELS.map((channel) => {
      const trim = createTrim({ label: `${channel.name} ${label.toLowerCase()}`, finish, min, max, value, size: 44, format: text });
      trim.onChange((next, detail) => { apply(channel, next); if (detail.source !== 'api') say(label, text(next), channel.name); });
      apply(channel, value);
      return trim;
    });
  const pitchRow = rowOf('accent', 'Pitch', -12, 12, 0, signed, (channel, value) => synth.setVoice(channel.voice, { pitch: value }));
  const decayRow = rowOf('accent', 'Decay', 20, 200, 100, (value) => `${value}%`, (channel, value) => synth.setVoice(channel.voice, { decay: value / 100 }));
  const panRow = rowOf('accent', 'Pan', -10, 10, 0, panText, (channel, value) => synth.setVoice(channel.voice, { pan: value / 10 }));
  const knobCell = (trim: TrimControl): void => device.add(createPanel({ content: trim, inset: 5 }));
  pitchRow.forEach(knobCell);
  device.add(screen, { span: [1, 2] });
  decayRow.forEach(knobCell);
  panRow.forEach(knobCell);
  const tempoKnob = createEncoder({ label: 'Tempo', min: 60, max: 180, value: tempo, format: (value) => `${value} BPM` });
  tempoKnob.onChange((value, detail) => { tempo = value; if (detail.source !== 'api') say('Tempo', String(value)); });
  device.add(createPanel({ content: tempoKnob, inset: 6 }));

  const applyLevel = (channel: Channel): void => synth.setVoice(channel.voice, { level: muted.has(channel.voice) ? 0 : (levels.get(channel.voice) ?? 0.8) });
  CHANNELS.forEach((channel, index) => {
    const fader = createChannelFader({ label: `${channel.name} level`, value: 80, length: 150 });
    levels.set(channel.voice, 0.8);
    fader.onChange((value, detail) => { levels.set(channel.voice, value / 100); applyLevel(channel); if (detail.source !== 'api') say('Level', String(value), channel.name); });
    device.add(createPanel({ content: fader, inset: 6 }), { span: [1, 3], at: [index + 1, 4] });
  });

  const play = createKey({ variant: 'raised', mode: 'latching', icon: PLAY_ICON, label: 'Play', finish: 'accent' });
  const swingKey = createKey({ variant: 'raised', mode: 'latching', text: 'Swing', label: 'Swing', finish: 'ink', className: 'mixer__key' });
  device.add(play, { at: [5, 4] });
  device.add(swingKey, { at: [5, 5] });
  const shuffle = createKey({ variant: 'raised', text: 'Rnd', label: 'Shuffle the settings', className: 'mixer__key' });
  device.add(shuffle, { at: [5, 6] });

  CHANNELS.forEach((channel, index) => {
    const key = createKey({ variant: 'block', mode: 'latching', text: channel.name.slice(0, 1), label: `Mute ${channel.name}` });
    key.onChange((on, detail) => {
      if (!detail.committed) return;
      if (on) muted.add(channel.voice); else muted.delete(channel.voice);
      applyLevel(channel);
      if (detail.source !== 'api') say('Mute', on ? 'On' : 'Off', channel.name);
    });
    device.add(key, { at: [index + 1, 7] });
  });
  const model = document.createElement('span');
  model.className = 'mixer__model';
  model.textContent = 'MX-4';
  device.add(createPanel({ content: model, inset: 6 }), { at: [5, 7] });

  const schedule = (): void => {
    if (!playing) return;
    const now = wallClock();
    while (nextStepAt < now + SCHEDULE_AHEAD) {
      const at = step % STEPS;
      CHANNELS.forEach((channel) => { if (channel.steps[at] === 'x') synth.trigger(channel.voice, synth.now() + Math.max(0, nextStepAt - now), at); });
      const sixteenth = 60 / tempo / 4;
      nextStepAt += swing ? sixteenth * (at % 2 === 0 ? 1.33 : 0.67) : sixteenth;
      step += 1;
    }
  };
  const start = (): void => {
    playing = true;
    step = 0;
    nextStepAt = wallClock() + 0.05;
    window.clearInterval(timer);
    timer = window.setInterval(schedule, TICK_MS);
    idle();
  };
  const stop = (): void => {
    playing = false;
    window.clearInterval(timer);
    idle();
  };
  play.onChange((on, detail) => { if (detail.committed && detail.source !== 'api') { if (on) start(); else stop(); } });
  swingKey.onChange((on, detail) => { if (!detail.committed) return; swing = on; if (detail.source !== 'api') say('Swing', on ? 'On' : 'Off'); });
  shuffle.onChange((down, detail) => {
    if (!down || detail.source === 'api') return;
    const pick = (low: number, high: number): number => Math.round(low + Math.random() * (high - low));
    pitchRow.forEach((trim) => trim.set(pick(-5, 5)));
    decayRow.forEach((trim) => trim.set(pick(50, 160)));
    panRow.forEach((trim) => trim.set(pick(-6, 6)));
    say('Rnd', 'New');
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) { play.set(false); stop(); } });

  idle();
  mount.append(device.el);
}
