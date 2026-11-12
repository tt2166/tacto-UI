import { createDevice, createFunctionKey, createGrille, createPadKey, createPanel, createScreen, createSlotFader, createTrim, PAD_KEY_GLYPHS } from '../src/index.js';
import type { PadKeyControl, PadKeyFinish, PadKeyLegend, TactoPart } from '../src/index.js';
import { createDrumSynth, type DrumVoice } from './drum-synth.js';

interface Pad {
  readonly voice: DrumVoice;
  readonly pitch: number;
  readonly legend: string;
  readonly caption: string;
  readonly finish: PadKeyFinish;
  readonly style: PadKeyLegend;
  readonly glyph?: string;
}

const VOICE_NAMES: Readonly<Record<DrumVoice, string>> = { kick: 'Kick', snare: 'Snare', hat: 'Hat', tone: 'Bass' };
const ROWS: ReadonlyArray<DrumVoice> = ['kick', 'snare', 'hat', 'tone'];
const LEGENDS: ReadonlyArray<ReadonlyArray<string>> = [['A', '7', '8', '9'], ['B', '4', '5', '6'], ['C', '1', '2', '3'], ['D', '.', '0', 'Enter']];
const GLYPHS: ReadonlyArray<string> = [PAD_KEY_GLYPHS.star, PAD_KEY_GLYPHS.undo, PAD_KEY_GLYPHS.up, PAD_KEY_GLYPHS.down];
const CAPTIONS: ReadonlyArray<ReadonlyArray<string>> = [['', 'Level', 'Pitch', 'Time'], ['', 'LPF', 'HPF', 'FX'], ['', 'Atk', 'Rel', 'Pan'], ['', 'Tune', 'Vel', 'Mod']];
const PITCHES: ReadonlyArray<number> = [0, -5, 0, 7];
const PADS: ReadonlyArray<Pad> = ROWS.flatMap((voice, row) => LEGENDS[row]!.map((legend, column) => ({
  voice,
  pitch: column === 0 ? 12 : PITCHES[column]!,
  legend,
  caption: CAPTIONS[row]![column]!,
  finish: column === 0 ? 'plate' : 'ink',
  style: legend === 'Enter' ? 'centre' : 'corner',
  glyph: column === 0 ? GLYPHS[row] : undefined,
})));
const STARTER: ReadonlyArray<ReadonlyArray<number>> = [[2, 10], [], [10], [], [6, 10], [], [10, 14], [], [2, 10], [2], [10], [], [6, 10], [], [11], [15]];
const STEPS = 16;
const SCHEDULE_AHEAD = 0.12;
const TICK_MS = 25;
const FLASH_MS = 120;

const wallClock = (): number => performance.now() / 1000;

export function mountPadMachine(mount: HTMLElement): void {
  const synth = createDrumSynth();
  const pattern: number[][] = STARTER.map((hits) => [...hits]);
  let tempo = 104;
  let swing = 0;
  let playing = false;
  let step = 0;
  let shownStep = 0;
  let nextStepAt = 0;
  let timer = 0;
  let lastPad = '';

  const device = createDevice({ columns: 7, width: 440, fit: true, finish: 'flat', label: 'Pad sampler built from the library' });

  const badge = document.createElement('div');
  badge.className = 'pad-machine__badge';
  badge.innerHTML = '<span class="pad-machine__model">PS·1</span><span class="pad-machine__kind">pad sampler</span><span class="pad-machine__spec">16 pads · 16 steps</span>';
  device.add(createPanel({ content: badge, fit: 'fill', inset: 14 }), { span: [4, 2] });
  device.add(createPanel({ content: createGrille({ holes: 9, shape: 'square' }), inset: 8 }), { span: [3, 2] });

  const steps = document.createElement('div');
  steps.className = 'pad-machine__steps';
  steps.setAttribute('aria-hidden', 'true');
  const stepCells = Array.from({ length: STEPS }, () => {
    const cell = document.createElement('i');
    steps.append(cell);
    return cell;
  });
  const screen = createScreen({ label: 'Sampler display', glass: 'oled', caption: '', body: steps, note: '' });
  screen.el.classList.add('pad-machine__screen');
  device.add(screen, { span: [7, 1], fitHeight: true });

  const bed = (part: TactoPart | HTMLElement, text?: string): TactoPart => createPanel({ content: part, text, textPlace: 'top', inset: 0, tone: 2, className: 'pad-machine__bed' });
  const record = createPadKey({ legend: 'centre', mode: 'latching', text: 'Record', label: 'Record', finish: 'accent', caption: '' });
  const play = createPadKey({ legend: 'centre', mode: 'latching', text: 'Play', label: 'Play', finish: 'grey', caption: '' });
  const showStatus = (detail?: string): void => {
    if (detail !== undefined) lastPad = detail;
    screen.setCaption(`${playing ? '▶ Play' : '■ Stop'}${record.value ? '  ● Rec' : ''}   ${tempo} BPM${swing ? `   Swing ${swing}` : ''}`);
    screen.setNote(`Step ${String((playing ? shownStep : 0) + 1).padStart(2, '0')}   ${lastPad}`);
  };
  const paintSteps = (): void => {
    stepCells.forEach((cell, index) => {
      cell.dataset.state = index === shownStep && playing ? 'now' : pattern[index]!.length ? 'hit' : 'empty';
    });
  };

  const volume = createTrim({ label: 'Volume', body: 'plate', finish: 'ink', value: 70, size: 40 });
  volume.onChange((value, detail) => { synth.setVolume(value / 100); if (detail.source !== 'api') showStatus(`Volume ${value}`); });
  synth.setVolume(0.7);
  device.add(createPanel({ content: volume, text: 'Volume', textPlace: 'top', inset: 6, tone: 2, className: 'pad-machine__knob' }), { at: [1, 4] });

  const modes = [
    createFunctionKey({ text: 'Sound', subText: 'Edit', label: 'Sound' }),
    createFunctionKey({ text: 'Main', subText: 'Commit', strip: 'accent', label: 'Main' }),
    createFunctionKey({ text: 'Tempo', subText: 'Loop', strip: 'grey', label: 'Tempo' }),
  ];
  modes.forEach((key, index) => device.add(bed(key), { at: [index + 2, 4] }));
  const tempoKnob = createTrim({ label: 'Tempo', body: 'accent', finish: 'plate', min: 70, max: 160, value: tempo, size: 40, format: (value) => `${value} BPM` });
  const swingKnob = createTrim({ label: 'Swing', body: 'ink', finish: 'plate', min: 0, max: 50, value: 0, size: 40, format: (value) => `${value}%` });
  tempoKnob.onChange((value, detail) => { tempo = value; if (detail.source !== 'api') showStatus('Tempo'); });
  swingKnob.onChange((value, detail) => { swing = value; if (detail.source !== 'api') showStatus('Swing'); });
  device.add(createPanel({ content: tempoKnob, text: 'BPM', textPlace: 'top', inset: 6, tone: 2, className: 'pad-machine__knob' }), { at: [6, 4] });
  device.add(createPanel({ content: swingKnob, text: 'Swing', textPlace: 'top', inset: 6, tone: 2, className: 'pad-machine__knob' }), { at: [7, 4] });
  device.add(createPanel({ tone: 2 }), { at: [5, 4] });

  const fader = createSlotFader({ label: 'Filter', value: 100, length: 140 });
  fader.onChange((value, detail) => { if (detail.source !== 'api') showStatus(`Filter ${value}`); });
  device.add(bed(createFunctionKey({ text: 'Keys', label: 'Keys' })), { at: [1, 5] });
  device.add(bed(fader, 'Fader'), { span: [1, 2], at: [1, 6] });
  device.add(bed(createFunctionKey({ text: 'Shift', label: 'Shift', finish: 'plate' })), { at: [1, 8] });

  const sound = (pad: Pad, when: number): void => {
    synth.setVoice(pad.voice, { pitch: pad.pitch });
    synth.trigger(pad.voice, when, 0);
  };
  const padKeys: PadKeyControl[] = PADS.map((pad, index) => {
    const key = createPadKey({ legend: pad.style, text: pad.legend, glyph: pad.glyph, caption: pad.caption, lamp: true, finish: pad.finish, label: `${pad.legend}, ${VOICE_NAMES[pad.voice]}` });
    key.onChange((down, detail) => {
      if (detail.source === 'api') return;
      key.setLit(down);
      if (!down) return;
      sound(pad, synth.now());
      if (playing && record.value) {
        const nearest = step - Math.round((nextStepAt - wallClock()) / stepLength(step));
        const at = ((nearest % STEPS) + STEPS) % STEPS;
        if (!pattern[at]!.includes(index)) pattern[at]!.push(index);
        paintSteps();
      }
      showStatus(`${pad.legend} ${VOICE_NAMES[pad.voice]}`);
    });
    device.add(bed(key), { at: [2 + (index % 4), 5 + Math.floor(index / 4)] });
    return key;
  });

  const side = [
    createFunctionKey({ text: 'Sample', subText: 'Chop', label: 'Sample', finish: 'accent' }),
    createFunctionKey({ text: 'Timing', subText: 'Correct', label: 'Timing' }),
    createFunctionKey({ text: 'FX', subText: 'Output', label: 'FX' }),
    createFunctionKey({ text: 'Erase', subText: 'System', label: 'Erase the pattern', finish: 'white' }),
  ];
  side.forEach((key, index) => device.add(bed(key), { at: [6 + (index % 2), 5 + Math.floor(index / 2)] }));
  const minus = createPadKey({ legend: 'sign', text: '−', label: 'Slower', finish: 'white', caption: '' });
  const plus = createPadKey({ legend: 'sign', text: '+', label: 'Faster', finish: 'white', caption: '' });
  device.add(bed(minus), { at: [6, 7] });
  device.add(bed(plus), { at: [7, 7] });
  device.add(bed(record), { at: [6, 8] });
  device.add(bed(play), { at: [7, 8] });

  const flash = (index: number, delayMs: number): void => {
    const key = padKeys[index];
    if (!key) return;
    window.setTimeout(() => {
      key.setLit(true);
      window.setTimeout(() => key.setLit(false), FLASH_MS);
    }, delayMs);
  };
  function stepLength(at: number): number {
    const sixteenth = 60 / tempo / 4;
    const lean = (swing / 100) * sixteenth;
    return at % 2 === 0 ? sixteenth + lean : sixteenth - lean;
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
      nextStepAt += stepLength(at);
      step += 1;
    }
  };
  const stop = (): void => {
    playing = false;
    window.clearInterval(timer);
    if (play.value) play.set(false);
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
  side[3]!.onChange((down, detail) => {
    if (!down || detail.source === 'api') return;
    pattern.forEach((hits) => { hits.length = 0; });
    paintSteps();
    showStatus('Erased');
  });
  const nudgeTempo = (by: number): void => { tempoKnob.set(Math.min(160, Math.max(70, tempo + by))); tempo = tempoKnob.value; showStatus('Tempo'); };
  minus.onChange((down, detail) => { if (down && detail.source !== 'api') nudgeTempo(-1); });
  plus.onChange((down, detail) => { if (down && detail.source !== 'api') nudgeTempo(1); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) stop(); });

  paintSteps();
  showStatus('Tap a pad');
  mount.append(device.el);
}
