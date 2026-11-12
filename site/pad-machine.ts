import { createDevice, createFunctionKey, createPadKey, createPanel, createScreen, PAD_KEY_GLYPHS } from '../src/index.js';
import type { PadKeyControl, PadKeyFinish, PadKeyLegend, TactoPart } from '../src/index.js';
import { createDrumSynth, type DrumVoice } from './drum-synth.js';

interface Pad {
  readonly voice: DrumVoice;
  readonly pitch: number;
  readonly legend: string;
  readonly finish: PadKeyFinish;
  readonly style: PadKeyLegend;
  readonly glyph?: string;
}

const VOICE_NAMES: Readonly<Record<DrumVoice, string>> = { kick: 'Kick', snare: 'Snare', hat: 'Hat', tone: 'Bass' };
const ROWS: ReadonlyArray<DrumVoice> = ['kick', 'snare', 'hat', 'tone'];
const LEGENDS: ReadonlyArray<ReadonlyArray<string>> = [['A', '7', '8', '9'], ['B', '4', '5', '6'], ['C', '1', '2', '3'], ['D', '.', '0', 'Enter']];
const GLYPHS: ReadonlyArray<string> = [PAD_KEY_GLYPHS.star, PAD_KEY_GLYPHS.undo, PAD_KEY_GLYPHS.up, PAD_KEY_GLYPHS.down];
const PITCHES: ReadonlyArray<number> = [0, -5, 0, 7];
const PADS: ReadonlyArray<Pad> = ROWS.flatMap((voice, row) => LEGENDS[row]!.map((legend, column) => ({
  voice,
  pitch: column === 0 ? 12 : PITCHES[column]!,
  legend,
  finish: column === 0 ? 'grey' : 'plate',
  style: legend === 'Enter' ? 'centre' : 'corner',
  glyph: column === 0 ? GLYPHS[row] : undefined,
})));
const STARTER: ReadonlyArray<ReadonlyArray<number>> = [[2, 10], [], [10], [], [6, 10], [], [10, 14], [], [2, 10], [2], [10], [], [6, 10], [], [11], [15]];
const STEPS = 16;
const SCHEDULE_AHEAD = 0.12;
const TICK_MS = 25;
const FLASH_MS = 120;
const TEMPO_MIN = 70;
const TEMPO_MAX = 180;
const TAP_LONGEST = 1.6;
const PAD_SIZE = 58;
const KEY_SIZE = 66;

const wallClock = (): number => performance.now() / 1000;

export function mountPadMachine(mount: HTMLElement): void {
  const synth = createDrumSynth();
  const pattern: number[][] = STARTER.map((hits) => [...hits]);
  let tempo = 104;
  let playing = false;
  let step = 0;
  let shownStep = 0;
  let nextStepAt = 0;
  let timer = 0;
  let lastTap = 0;
  let lastPad = 'Tap a pad';

  const device = createDevice({ columns: 4, width: 320, fit: true, finish: 'flat', label: 'Drum machine built from the library' });
  const steps = document.createElement('div');
  steps.className = 'pad-machine__steps';
  steps.setAttribute('aria-hidden', 'true');
  const stepCells = Array.from({ length: STEPS }, () => {
    const cell = document.createElement('i');
    steps.append(cell);
    return cell;
  });
  const screen = createScreen({ label: 'Drum machine display', caption: ' ', value: '' });
  screen.el.classList.add('pad-machine__screen');
  screen.glass.append(steps);
  device.add(screen, { span: [4, 1], at: [1, 1], fitHeight: true });

  const keys = document.createElement('div');
  keys.className = 'pad-machine__keys';
  const place = (part: TactoPart): void => { keys.append(part.el); };
  const play = createFunctionKey({ text: 'Play', subText: 'Stop', mode: 'latching', label: 'Play', size: KEY_SIZE });
  const record = createFunctionKey({ text: 'Rec', subText: 'Overdub', strip: 'accent', mode: 'latching', label: 'Record', size: KEY_SIZE });
  const erase = createFunctionKey({ text: 'Erase', subText: 'Pattern', label: 'Erase the pattern', size: KEY_SIZE });
  const tap = createFunctionKey({ text: 'Tempo', subText: 'Tap', strip: 'ink', label: 'Tap tempo', size: KEY_SIZE });
  [play, record, erase, tap].forEach(place);

  const showStatus = (detail?: string): void => {
    if (detail !== undefined) lastPad = detail;
    const at = String((playing ? shownStep : 0) + 1).padStart(2, '0');
    screen.show(`${playing ? '▶' : '■'} ${at}/16${record.value ? '  ● Rec' : ''}   ${lastPad}`, `${tempo} BPM`);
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
  const padKeys: PadKeyControl[] = PADS.map((pad, index) => {
    const key = createPadKey({ legend: pad.style, text: pad.legend, glyph: pad.glyph, caption: '', lamp: true, finish: pad.finish, size: PAD_SIZE, label: `${pad.legend}, ${VOICE_NAMES[pad.voice]}` });
    key.onChange((down, detail) => {
      if (detail.source === 'api') return;
      key.setLit(down);
      if (!down) return;
      sound(pad, synth.now());
      if (playing && record.value) {
        const nearest = step - Math.round((nextStepAt - wallClock()) / stepLength());
        const at = ((nearest % STEPS) + STEPS) % STEPS;
        if (!pattern[at]!.includes(index)) pattern[at]!.push(index);
        paintSteps();
      }
      showStatus(`${pad.legend} ${VOICE_NAMES[pad.voice]}`);
    });
    place(key);
    return key;
  });

  const flash = (index: number, delayMs: number): void => {
    const key = padKeys[index];
    if (!key) return;
    window.setTimeout(() => {
      key.setLit(true);
      window.setTimeout(() => key.setLit(false), FLASH_MS);
    }, delayMs);
  };
  function stepLength(): number {
    return 60 / tempo / 4;
  }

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
      window.setTimeout(() => { shownStep = at; paintSteps(); showStatus(); }, delay * 1000);
      nextStepAt += stepLength();
      step += 1;
    }
  };
  const stop = (): void => {
    playing = false;
    window.clearInterval(timer);
    if (play.value) play.set(false, { silent: true });
    paintSteps();
    showStatus();
  };

  play.onChange((on, detail) => {
    if (!detail.committed || detail.source === 'api') return;
    if (!on) { stop(); return; }
    playing = true;
    step = 0;
    nextStepAt = wallClock() + 0.05;
    window.clearInterval(timer);
    timer = window.setInterval(schedule, TICK_MS);
    paintSteps();
    showStatus();
  });
  record.onChange((_on, detail) => { if (detail.committed && detail.source !== 'api') showStatus(); });
  erase.onChange((down, detail) => {
    if (!down || detail.source === 'api') return;
    pattern.forEach((hits) => { hits.length = 0; });
    paintSteps();
    showStatus('Erased');
  });
  tap.onChange((down, detail) => {
    if (!down || detail.source === 'api') return;
    const now = wallClock();
    const gap = now - lastTap;
    lastTap = now;
    if (gap > TAP_LONGEST) { showStatus('Tap again'); return; }
    tempo = Math.min(TEMPO_MAX, Math.max(TEMPO_MIN, Math.round(60 / gap)));
    showStatus('Tempo');
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) stop(); });

  device.add(createPanel({ content: keys, fit: 'fill', inset: 4, label: 'Keys' }), { span: [4, 5], at: [1, 2] });
  paintSteps();
  showStatus();
  mount.append(device.el);
}
