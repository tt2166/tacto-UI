import { createDevice, createKey, createPanel, createScreen, createWellKnob } from '../src/index.js';
import type { KeyControl } from '../src/index.js';
import { createDrumSynth, type DrumVoice } from './drum-synth.js';

interface Pad {
  readonly voice: DrumVoice;
  readonly pitch: number;
  readonly name: string;
}

const VOICES: ReadonlyArray<{ readonly voice: DrumVoice; readonly short: string; readonly name: string }> = [
  { voice: 'kick', short: 'K', name: 'Kick' },
  { voice: 'snare', short: 'S', name: 'Snare' },
  { voice: 'hat', short: 'H', name: 'Hat' },
  { voice: 'tone', short: 'B', name: 'Bass' },
];
const PITCHES: ReadonlyArray<number> = [-5, 0, 7, 12];
const PADS: ReadonlyArray<Pad> = VOICES.flatMap((each) => PITCHES.map((pitch) => ({ voice: each.voice, pitch, name: `${each.short}${PITCHES.indexOf(pitch) + 1}` })));
const STARTER: ReadonlyArray<ReadonlyArray<number>> = [[1, 9], [], [9], [], [5, 9], [], [9, 13], [], [1, 9], [1], [9], [], [5, 9], [], [10], [14]];
const STEPS = 16;
const SCHEDULE_AHEAD = 0.12;
const TICK_MS = 25;
const FLASH_MS = 120;
const PLAY_ICON = '<path class="tacto-key__ink" d="M10 8.2v9.6l7.6-4.8z"/>';
const RECORD_ICON = '<circle class="tacto-key__dot" cx="13" cy="13" r="3.8"/>';
const CLEAR_ICON = '<path class="tacto-key__ink" d="M9 9l8 8M17 9l-8 8"/>';

const wallClock = (): number => performance.now() / 1000;
const pitchText = (pitch: number): string => (pitch > 0 ? `+${pitch}` : pitch < 0 ? `−${-pitch}` : '0');

export function mountPadMachine(mount: HTMLElement): void {
  const synth = createDrumSynth();
  const pattern: number[][] = STARTER.map((hits) => [...hits]);
  let tempo = 104;
  let playing = false;
  let step = 0;
  let shownStep = 0;
  let nextStepAt = 0;
  let timer = 0;

  const device = createDevice({ columns: 4, width: 320, fit: true, finish: 'flat', label: 'Pad drum machine built from the library' });
  const steps = document.createElement('div');
  steps.className = 'pad-machine__steps';
  steps.setAttribute('aria-hidden', 'true');
  const stepCells = Array.from({ length: STEPS }, () => {
    const cell = document.createElement('i');
    steps.append(cell);
    return cell;
  });
  const screen = createScreen({ label: 'Pad machine display', caption: '', body: steps, note: '' });
  screen.el.classList.add('pad-machine__screen');
  device.add(screen, { span: [4, 1], at: [1, 1], fitHeight: true });

  const record = createKey({ variant: 'raised', mode: 'latching', icon: RECORD_ICON, label: 'Record', lamp: true });
  const showStatus = (detail: string): void => {
    screen.setCaption(`${playing ? 'Play' : 'Stop'}${record.value ? ' · Rec' : ''} · ${tempo} BPM`);
    screen.setNote(detail);
  };
  const paintSteps = (): void => {
    stepCells.forEach((cell, index) => {
      cell.dataset.state = index === shownStep && playing ? 'now' : pattern[index]!.length ? 'hit' : 'empty';
    });
  };

  const sound = (pad: Pad, when: number): void => {
    synth.setVoice(pad.voice, { pitch: pad.pitch });
    synth.trigger(pad.voice, when, 0);
  };
  const padKeys: KeyControl[] = PADS.map((pad, index) => {
    const key = createKey({ variant: 'raised', text: pad.name, label: `${VOICES.find((each) => each.voice === pad.voice)!.name} ${pitchText(pad.pitch)}`, lamp: true, className: 'pad-machine__pad' });
    key.onChange((down, detail) => {
      if (!down || detail.source === 'api') return;
      sound(pad, synth.now());
      if (playing && record.value) {
        const nearest = step - Math.round((nextStepAt - wallClock()) / stepLength());
        const at = ((nearest % STEPS) + STEPS) % STEPS;
        const hits = pattern[at]!;
        if (!hits.includes(index)) hits.push(index);
        paintSteps();
      }
      showStatus(`${pad.name} ${pitchText(pad.pitch)}`);
    });
    device.add(key);
    return key;
  });

  const flash = (index: number, delayMs: number): void => {
    const key = padKeys[index];
    if (!key) return;
    window.setTimeout(() => {
      key.el.setAttribute('data-hit', '');
      window.setTimeout(() => key.el.removeAttribute('data-hit'), FLASH_MS);
    }, delayMs);
  };
  const stepLength = (): number => 60 / tempo / 4;

  const schedule = (): void => {
    if (!playing) return;
    const now = wallClock();
    while (nextStepAt < now + SCHEDULE_AHEAD) {
      const at = step % STEPS;
      const delay = Math.max(0, nextStepAt - now);
      pattern[at]!.forEach((index) => {
        const pad = PADS[index];
        if (pad) sound(pad, synth.now() + delay);
        flash(index, delay * 1000);
      });
      window.setTimeout(() => { shownStep = at; paintSteps(); }, delay * 1000);
      nextStepAt += stepLength();
      step += 1;
    }
  };

  const play = createKey({ variant: 'raised', mode: 'latching', icon: PLAY_ICON, label: 'Play', lamp: true });
  const clear = createKey({ variant: 'raised', icon: CLEAR_ICON, label: 'Clear the pattern' });
  const tempoKnob = createWellKnob({ label: 'Tempo', min: 70, max: 160, value: tempo, format: (value) => `${value} BPM` });
  device.add(play);
  device.add(record);
  device.add(clear);
  device.add(createPanel({ content: tempoKnob, inset: 4 }));

  play.onChange((on, detail) => {
    if (!detail.committed || detail.source === 'api') return;
    playing = on;
    window.clearInterval(timer);
    if (on) {
      step = 0;
      nextStepAt = wallClock() + 0.05;
      timer = window.setInterval(schedule, TICK_MS);
    }
    paintSteps();
    showStatus(on ? 'Tap pads' : 'Paused');
  });
  record.onChange((_on, detail) => { if (detail.committed && detail.source !== 'api') showStatus(record.value ? 'Tap to record' : 'Rec off'); });
  clear.onChange((down, detail) => {
    if (!down || detail.source === 'api') return;
    pattern.forEach((hits) => { hits.length = 0; });
    paintSteps();
    showStatus('Cleared');
  });
  tempoKnob.onChange((value, detail) => { tempo = value; if (detail.source !== 'api') showStatus('Tempo'); });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden || !playing) return;
    playing = false;
    window.clearInterval(timer);
    play.set(false);
    paintSteps();
    showStatus('Paused');
  });

  paintSteps();
  showStatus('Tap pads');
  mount.append(device.el);
}
