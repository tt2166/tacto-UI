import { createDevice, createKey, createDial, createPanel, createPlatter, createScreen } from '../src/index.js';
import type { KeyControl } from '../src/index.js';
import { createDrumSynth, type DrumVoice } from './drum-synth.js';

interface Track {
  readonly title: string;
  readonly bpm: number;
  readonly tune: number;
  readonly bars: number;
  readonly kick: string;
  readonly snare: string;
  readonly hat: string;
  readonly tone: string;
}

const TRACKS: ReadonlyArray<Track> = [
  { title: 'Low Sun', bpm: 92, tune: 0, bars: 16, kick: 'x.....x...x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.xx', tone: 'x..x..x...x.x...' },
  { title: 'Night Bus', bpm: 118, tune: -3, bars: 16, kick: 'x...x...x...x...', snare: '....x.......x..x', hat: '..x...x...x...x.', tone: 'x.xx..x.x.xx..x.' },
  { title: 'Tape Hiss', bpm: 76, tune: 5, bars: 12, kick: 'x.......x..x....', snare: '........x.......', hat: 'x...x...x...x...', tone: 'x...x.x...x...x.' },
];
const VOICES: ReadonlyArray<DrumVoice> = ['kick', 'snare', 'hat', 'tone'];
const STEPS_PER_BAR = 16;
const SCHEDULE_AHEAD = 0.12;
const TICK_MS = 25;
const DEGREES_PER_STEP = 6;
const VOLUME_SWEEP = 135;
const VOLUME_STEP_DEGREES = 27;
const levelOf = (degrees: number): number => Math.round((degrees + VOLUME_SWEEP) / VOLUME_STEP_DEGREES);
const DEGREES_PER_TRACK = 60;

const wallClock = (): number => performance.now() / 1000;
const clock = (seconds: number): string => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

export function mountMusicPlayer(mount: HTMLElement): void {
  const synth = createDrumSynth();
  let index = 0;
  let position = 0;
  let playing = false;
  let nextStepAt = 0;
  let timer = 0;
  let lastAngle = 0;

  const track = (): Track => TRACKS[index]!;
  const stepSeconds = (): number => 60 / track().bpm / 4;
  const length = (): number => track().bars * STEPS_PER_BAR;

  const device = createDevice({ columns: 4, width: 320, fit: true, finish: 'flat', label: 'Music player built from the library' });
  const model = document.createElement('span');
  model.className = 'music-player__model';
  model.textContent = 'TR-1';
  device.add(createPanel({ content: model, fit: 'fill', inset: 14 }), { span: [2, 1] });
  const screen = createScreen({ label: 'Now playing', glass: 'oled', caption: '', value: '', note: '' });
  screen.el.classList.add('music-player__screen');
  device.add(screen, { span: [2, 1] });

  const platter = createPlatter({ label: 'Platter: turn to scrub, or to pick a track when stopped', size: 236, rpm: 20, marks: ['96 / 24', '3 ⦿ M'], format: () => clock(position * stepSeconds()) });
  const disc = document.createElement('div');
  disc.className = 'music-player__disc';
  const ring = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  ring.setAttribute('viewBox', '0 0 252 252');
  ring.setAttribute('aria-hidden', 'true');
  ring.innerHTML = '<circle class="music-player__played" cx="126" cy="126" r="117.5" pathLength="100"/>';
  disc.append(ring, platter.el);
  device.add(createPanel({ content: disc, inset: 6 }), { span: [4, 3] });

  const RECORD_ICON = '<circle class="tacto-key__dot" cx="13" cy="13" r="3.6"/>';
  const PLAY_ICON = '<path class="tacto-key__solid" d="M10.5 8.6v8.8l7-4.4z"/>';
  const STOP_ICON = '<path class="tacto-key__solid" d="M9.6 9.6h6.8v6.8H9.6z"/>';
  const record = createKey({ variant: 'block', mode: 'latching', icon: RECORD_ICON, label: 'Record' });
  const play = createKey({ variant: 'block', icon: PLAY_ICON, label: 'Play or pause' });
  const stop = createKey({ variant: 'block', icon: STOP_ICON, label: 'Stop' });
  [record, play, stop].forEach((key) => device.add(key));
  const volume = createDial({ label: 'Volume', min: -VOLUME_SWEEP, max: VOLUME_SWEEP, step: VOLUME_STEP_DEGREES, value: VOLUME_STEP_DEGREES, figures: [-VOLUME_SWEEP, 0, VOLUME_SWEEP], figureText: (degrees) => String(levelOf(degrees)), format: (degrees) => `Volume ${levelOf(degrees)}` });
  device.add(createPanel({ content: volume, inset: 4 }), { span: [1, 1] });
  let showVolumeUntil = 0;

  const render = (): void => {
    const seconds = position * stepSeconds();
    const recording = record.value && playing;
    const status = performance.now() < showVolumeUntil ? `Vol ${levelOf(volume.value)}` : `${String(index + 1).padStart(2, '0')}/${String(TRACKS.length).padStart(2, '0')} · ${track().bpm}`;
    screen.show(recording ? '● Rec' : track().title, clock(seconds), status);
    screen.el.toggleAttribute('data-recording', recording);
    disc.style.setProperty('--music-player-progress', String(Math.min(1, position / length())));
    device.el.dataset.state = playing ? 'playing' : 'stopped';
  };

  const schedule = (): void => {
    if (!playing) return;
    const now = wallClock();
    while (nextStepAt < now + SCHEDULE_AHEAD) {
      const at = position % STEPS_PER_BAR;
      VOICES.forEach((voice) => { if (track()[voice][at] === 'x') synth.trigger(voice, synth.now() + Math.max(0, nextStepAt - now), Math.floor(position / 2)); });
      nextStepAt += stepSeconds();
      position += 1;
      if (position >= length()) { change(1); return; }
    }
    render();
  };
  const start = (): void => {
    playing = true;
    synth.setTune(track().tune);
    nextStepAt = wallClock() + 0.05;
    window.clearInterval(timer);
    timer = window.setInterval(schedule, TICK_MS);
    platter.spin(true);
    render();
  };
  const pause = (): void => {
    playing = false;
    window.clearInterval(timer);
    platter.spin(false);
    render();
  };
  const change = (direction: 1 | -1): void => {
    index = (index + direction + TRACKS.length) % TRACKS.length;
    position = 0;
    synth.setTune(track().tune);
    nextStepAt = wallClock() + 0.05;
    render();
  };

  const onPress = (key: KeyControl, act: () => void): void => {
    key.onChange((down, detail) => { if (down && detail.source !== 'api') act(); });
  };
  onPress(play, () => { if (playing) pause(); else start(); });
  onPress(stop, () => { pause(); position = 0; if (record.value) record.set(false); render(); });
  record.onChange(() => render());

  let turned = 0;
  platter.onChange((_angle, detail) => {
    if (detail.source === 'api') return;
    const delta = platter.value - lastAngle;
    lastAngle = platter.value;
    if (playing) {
      position = Math.min(length() - 1, Math.max(0, position + Math.round(delta / DEGREES_PER_STEP)));
      nextStepAt = wallClock() + 0.03;
    } else {
      turned += delta;
      if (Math.abs(turned) >= DEGREES_PER_TRACK) { change(turned > 0 ? 1 : -1); position = 0; turned = 0; }
    }
    render();
  });
  platter.onChange((_angle, detail) => { if (detail.source === 'api') lastAngle = platter.value; });
  volume.onChange((degrees) => { synth.setVolume(levelOf(degrees) / 10); showVolumeUntil = performance.now() + 1400; render(); window.setTimeout(render, 1450); });
  synth.setVolume(0.6);

  device.el.addEventListener('keydown', (event) => {
    if (event.target instanceof HTMLButtonElement || event.target === platter.el || volume.el.contains(event.target as Node)) return;
    if (event.key === ' ') { event.preventDefault(); if (playing) pause(); else start(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) pause(); });

  render();
  mount.append(device.el);
}
