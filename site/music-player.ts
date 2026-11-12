import { createDevice, createEncoder, createKey, createPanel, createScreen, createThumbwheel } from '../src/index.js';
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
const SCRUB_STEPS_PER_NOTCH = 2;
const ICONS = {
  previous: '<path class="tacto-key__ink" d="M8.5 8.5v9M17.5 8.5 11 13l6.5 4.5z"/>',
  next: '<path class="tacto-key__ink" d="M17.5 8.5v9M8.5 8.5 15 13l-6.5 4.5z"/>',
  play: '<path class="tacto-key__ink" d="M10 8.2v9.6l7.6-4.8z"/>',
  stop: '<path class="tacto-key__ink" d="M9.2 9.2h7.6v7.6H9.2z"/>',
} as const;

const wallClock = (): number => performance.now() / 1000;
const clock = (seconds: number): string => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

export function mountMusicPlayer(mount: HTMLElement): void {
  const synth = createDrumSynth();
  let index = 0;
  let position = 0;
  let playing = false;
  let nextStepAt = 0;
  let timer = 0;

  const track = (): Track => TRACKS[index]!;
  const stepSeconds = (): number => 60 / track().bpm / 4;
  const length = (): number => track().bars * STEPS_PER_BAR;

  const device = createDevice({ columns: 4, width: 320, fit: true, finish: 'flat', label: 'Music player built from the library' });
  const screen = createScreen({ label: 'Now playing', glass: 'oled', caption: '', value: '', note: '' });
  screen.el.classList.add('music-player__screen');
  device.add(screen, { span: [4, 1], at: [1, 1], fitHeight: true });

  const platter = createEncoder({ label: 'Scrub', min: 0, max: 1_000_000, value: 500_000, degreesPerStep: 6, format: () => clock(position * stepSeconds()) });
  const disc = document.createElement('div');
  disc.className = 'music-player__disc';
  const ring = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  ring.setAttribute('viewBox', '0 0 176 176');
  ring.setAttribute('aria-hidden', 'true');
  ring.innerHTML = '<circle class="music-player__track" cx="88" cy="88" r="74"/><circle class="music-player__played" cx="88" cy="88" r="74" pathLength="100"/>';
  disc.append(ring, platter.el);
  device.add(createPanel({ content: disc, fit: 1.2, inset: 8 }), { span: [4, 3] });

  const previous = createKey({ variant: 'raised', icon: ICONS.previous, label: 'Previous track' });
  const play = createKey({ variant: 'raised', mode: 'latching', icon: ICONS.play, label: 'Play', finish: 'accent', lamp: true });
  const stop = createKey({ variant: 'raised', icon: ICONS.stop, label: 'Stop' });
  const next = createKey({ variant: 'raised', icon: ICONS.next, label: 'Next track' });
  [previous, play, stop, next].forEach((key) => device.add(key));

  const volume = createThumbwheel({ label: 'Volume', orientation: 'horizontal', min: 0, max: 100, value: 60, format: (value) => `${value}%` });
  device.add(createPanel({ content: volume, text: 'Volume', textPlace: 'top', fit: 'fill', inset: 11 }), { span: [4, 1] });

  const render = (): void => {
    const seconds = position * stepSeconds();
    const total = length() * stepSeconds();
    screen.show(`${String(index + 1).padStart(2, '0')} / ${String(TRACKS.length).padStart(2, '0')}   ${track().bpm} BPM`, track().title, `${clock(seconds)} / ${clock(total)}${playing ? '' : '   ❚❚'}`);
    disc.style.setProperty('--music-player-progress', String(Math.min(1, position / length())));
  };

  const schedule = (): void => {
    if (!playing) return;
    const now = wallClock();
    while (nextStepAt < now + SCHEDULE_AHEAD) {
      const at = position % STEPS_PER_BAR;
      VOICES.forEach((voice) => { if (track()[voice][at] === 'x') synth.trigger(voice, synth.now() + Math.max(0, nextStepAt - now), Math.floor(position / 2)); });
      nextStepAt += stepSeconds();
      position += 1;
      platter.set(platter.value + 1);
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
    if (!play.value) play.set(true);
    render();
  };
  const pause = (): void => {
    playing = false;
    window.clearInterval(timer);
    if (play.value) play.set(false);
    render();
  };
  const change = (direction: 1 | -1): void => {
    if (direction < 0 && position > 8) position = 0;
    else { index = (index + direction + TRACKS.length) % TRACKS.length; position = 0; }
    synth.setTune(track().tune);
    nextStepAt = wallClock() + 0.05;
    render();
  };

  const onPress = (key: KeyControl, act: () => void): void => {
    key.onChange((down, detail) => { if (down && detail.source !== 'api') act(); });
  };
  play.onChange((on, detail) => { if (detail.committed && detail.source !== 'api') { if (on) start(); else pause(); } });
  onPress(stop, () => { pause(); position = 0; render(); });
  onPress(previous, () => change(-1));
  onPress(next, () => change(1));

  let scrubFrom = platter.value;
  platter.onChange((value, detail) => {
    if (detail.source === 'api') { scrubFrom = value; return; }
    position = Math.min(length() - 1, Math.max(0, position + (value - scrubFrom) * SCRUB_STEPS_PER_NOTCH));
    scrubFrom = value;
    nextStepAt = wallClock() + 0.03;
    render();
  });
  volume.onChange((value) => synth.setVolume(value / 100));
  synth.setVolume(0.6);

  device.el.addEventListener('keydown', (event) => {
    if (event.target instanceof HTMLButtonElement || event.target === platter.el) return;
    if (event.key === ' ') { event.preventDefault(); if (playing) pause(); else start(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) pause(); });

  render();
  mount.append(device.el);
}
