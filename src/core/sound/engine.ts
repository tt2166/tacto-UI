import { dbToGain } from './dsp.js';
import { EARSHOT_KIT, KIT_SAMPLE_RATE } from './kit.js';
import { renderVoice, SOUND_NAMES, type SoundName } from './voices.js';

export type SoundKit = 'earshot' | 'synth';

export interface SoundSettings {
  readonly enabled: boolean;
  readonly volume: number;
  readonly kit: SoundKit;
}

export interface PlayOptions {
  readonly gain?: number;
  readonly pitch?: number;
  readonly delay?: number;
  readonly pan?: number;
}

export interface SampleTake {
  readonly sampleRate: number;
  readonly data: Float32Array;
}

export interface VoiceSamples {
  readonly takes: ReadonlyArray<SampleTake>;
  readonly gain?: number;
}

export type SoundChangeHandler = (settings: SoundSettings) => void;

export const SOUND_EVENT = 'tacto-sound';

const TAKES = 5;
const MIN_GAP_MS = 24;
const CROWDED_MS = 70;
const LEVEL_JITTER_DB = 0.6;
const SINGLE_TAKE_DRIFT = 0.4;

interface AudioSessionLike {
  type: string;
}

type AudioContextConstructor = new (options?: AudioContextOptions) => AudioContext;

let settings: SoundSettings = { enabled: true, volume: 0.8, kit: 'earshot' };
let context: AudioContext | null = null;
let master: GainNode | null = null;
let armed = false;
let warmed = false;
let primed = false;
let kitInUse: SoundKit = 'earshot';
const takes = new Map<SoundName, AudioBuffer[]>();
const lastTake = new Map<SoundName, number>();
const lastPlayed = new Map<SoundName, number>();
const handlers = new Set<SoundChangeHandler>();
const samples = new Map<SoundName, VoiceSamples>();

function noteSoundError(error: unknown): void {
  if (typeof console !== 'undefined') console.warn('tacto-ui: sound', error);
}

function audioContextConstructor(): AudioContextConstructor | null {
  if (typeof window === 'undefined') return null;
  const scope = window as unknown as { AudioContext?: AudioContextConstructor; webkitAudioContext?: AudioContextConstructor };
  return scope.AudioContext ?? scope.webkitAudioContext ?? null;
}

function preferAmbientSession(): void {
  const session = (navigator as unknown as { audioSession?: AudioSessionLike }).audioSession;
  if (!session) return;
  try { session.type = 'ambient'; } catch (error) { noteSoundError(error); }
}

function ensureContext(): AudioContext | null {
  if (context) return context;
  const Constructor = audioContextConstructor();
  if (!Constructor) return null;
  try {
    preferAmbientSession();
    context = new Constructor({ latencyHint: 'interactive' });
    master = context.createGain();
    master.gain.value = settings.volume;
    master.connect(context.destination);
  } catch (error) {
    noteSoundError(error);
    context = null;
    master = null;
  }
  return context;
}

function resume(audio: AudioContext): void {
  if (audio.state === 'running') return;
  audio.resume().catch(noteSoundError);
}

function renderTake(audio: AudioContext, name: SoundName, take: number): AudioBuffer {
  const samples = renderVoice(name, audio.sampleRate, take);
  const buffer = audio.createBuffer(1, samples.length, audio.sampleRate);
  buffer.getChannelData(0).set(samples);
  return buffer;
}

function bufferOf(audio: AudioContext, take: SampleTake): AudioBuffer {
  const buffer = audio.createBuffer(1, take.data.length, take.sampleRate);
  buffer.getChannelData(0).set(take.data);
  return buffer;
}

function takesOf(audio: AudioContext, name: SoundName): AudioBuffer[] {
  let pool = takes.get(name);
  if (!pool) {
    const recorded = samples.get(name);
    if (recorded && recorded.takes.length) pool = recorded.takes.map((take) => bufferOf(audio, take));
    else if (settings.kit === 'earshot') pool = EARSHOT_KIT[name].takes.map((take) => bufferOf(audio, { sampleRate: KIT_SAMPLE_RATE, data: decodeTake(take) }));
    else pool = [renderTake(audio, name, 0)];
    takes.set(name, pool);
  }
  return pool;
}

function decodeTake(base64: string): Float32Array {
  const binary = atob(base64);
  const out = new Float32Array(binary.length >> 1);
  for (let index = 0; index < out.length; index += 1) {
    const value = binary.charCodeAt(index * 2) | (binary.charCodeAt(index * 2 + 1) << 8);
    out[index] = (value >= 0x8000 ? value - 0x10000 : value) / 32767;
  }
  return out;
}

function gainOf(name: SoundName): number {
  const recorded = samples.get(name);
  if (recorded) return recorded.gain ?? 0;
  return settings.kit === 'earshot' ? EARSHOT_KIT[name].gain : 0;
}

export function setVoiceSamples(name: SoundName, voice: VoiceSamples | null): void {
  if (voice && voice.takes.length) samples.set(name, voice);
  else samples.delete(name);
  takes.delete(name);
  lastTake.delete(name);
}

function fillPools(audio: AudioContext): void {
  const pending = SOUND_NAMES.flatMap((name) => Array.from({ length: TAKES }, (_, take) => [name, take] as const));
  const idle = (work: () => void): void => {
    const scope = window as unknown as { requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number };
    if (scope.requestIdleCallback) scope.requestIdleCallback(work, { timeout: 400 });
    else window.setTimeout(work, 16);
  };
  const next = (): void => {
    const started = performance.now();
    while (pending.length && performance.now() - started < 6) {
      const [name, take] = pending.shift()!;
      if (samples.has(name)) continue;
      if (settings.kit === 'earshot') {
        if (!takes.has(name)) takesOf(audio, name);
        continue;
      }
      const pool = takes.get(name) ?? [];
      if (pool.length <= take) pool.push(renderTake(audio, name, take));
      takes.set(name, pool);
    }
    if (pending.length) idle(next);
  };
  idle(next);
}

function pickTake(name: SoundName, pool: ReadonlyArray<AudioBuffer>): AudioBuffer {
  if (pool.length === 1) return pool[0]!;
  const previous = lastTake.get(name) ?? -1;
  let index = Math.floor(Math.random() * (pool.length - 1));
  if (index >= previous && previous >= 0) index += 1;
  lastTake.set(name, index);
  return pool[index]!;
}

function primeOutput(audio: AudioContext): void {
  if (primed) return;
  try {
    const silence = audio.createBufferSource();
    silence.buffer = audio.createBuffer(1, 1, audio.sampleRate);
    silence.connect(audio.destination);
    silence.start(0);
    primed = true;
  } catch (error) {
    noteSoundError(error);
  }
}

function unlock(): void {
  if (!settings.enabled) return;
  const audio = ensureContext();
  if (!audio) return;
  resume(audio);
  primeOutput(audio);
  if (!warmed) {
    warmed = true;
    fillPools(audio);
  }
}

export function armSound(): void {
  if (armed || typeof document === 'undefined') return;
  armed = true;
  const options: AddEventListenerOptions = { capture: true, passive: true };
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach((type) => document.addEventListener(type, unlock, options));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && context && settings.enabled) resume(context); });
}

export function playSound(name: SoundName, options: PlayOptions = {}): void {
  if (!settings.enabled || settings.volume <= 0) return;
  const audio = ensureContext();
  if (!audio || !master) return;
  resume(audio);
  const now = performance.now();
  const since = now - (lastPlayed.get(name) ?? -Infinity);
  if (since < MIN_GAP_MS && !options.delay) return;
  lastPlayed.set(name, now);
  const crowding = since < CROWDED_MS && !options.delay ? -4 * (1 - since / CROWDED_MS) : 0;
  try {
    const source = audio.createBufferSource();
    const pool = takesOf(audio, name);
    source.buffer = pickTake(name, pool);
    const drift = pool.length < 3 ? SINGLE_TAKE_DRIFT * (Math.random() - 0.5) : 0;
    source.playbackRate.value = 2 ** (((options.pitch ?? 0) + drift) / 12);
    const gain = audio.createGain();
    gain.gain.value = dbToGain((options.gain ?? 0) + gainOf(name) + crowding + LEVEL_JITTER_DB * (Math.random() - 0.5));
    source.connect(gain);
    const panner = options.pan && audio.createStereoPanner ? audio.createStereoPanner() : null;
    if (panner) {
      panner.pan.value = Math.min(1, Math.max(-1, options.pan ?? 0));
      gain.connect(panner);
      panner.connect(master);
    } else gain.connect(master);
    source.addEventListener('ended', () => { source.disconnect(); gain.disconnect(); panner?.disconnect(); });
    source.start(audio.currentTime + Math.max(0, options.delay ?? 0) / 1000);
  } catch (error) {
    noteSoundError(error);
  }
}

export function setSound(next: Partial<SoundSettings>): void {
  settings = {
    enabled: next.enabled ?? settings.enabled,
    volume: Math.min(1, Math.max(0, next.volume ?? settings.volume)),
    kit: next.kit ?? settings.kit,
  };
  if (next.kit && next.kit !== kitInUse) {
    kitInUse = next.kit;
    takes.clear();
    lastTake.clear();
    warmed = false;
  }
  if (master && context) master.gain.setTargetAtTime(settings.volume, context.currentTime, 0.015);
  if (context && !settings.enabled && context.state === 'running') context.suspend().catch(noteSoundError);
  handlers.forEach((handler) => handler(settings));
  if (typeof document !== 'undefined') document.dispatchEvent(new CustomEvent<SoundSettings>(SOUND_EVENT, { detail: settings }));
}

export function getSound(): SoundSettings {
  return settings;
}

export function onSoundChange(handler: SoundChangeHandler): () => void {
  handlers.add(handler);
  return () => handlers.delete(handler);
}
