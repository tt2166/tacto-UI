import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname);
const soundsDir = join(root, 'src/sounds');
const manifest = JSON.parse(readFileSync(join(soundsDir, 'manifest.json'), 'utf8'));

function pcmOf(file) {
  const bytes = readFileSync(join(soundsDir, file));
  let offset = 12;
  let rate = 0;
  while (offset < bytes.length) {
    const id = bytes.toString('ascii', offset, offset + 4);
    const size = bytes.readUInt32LE(offset + 4);
    if (id === 'fmt ') {
      if (bytes.readUInt16LE(offset + 8) !== 1 || bytes.readUInt16LE(offset + 10) !== 1 || bytes.readUInt16LE(offset + 22) !== 16) throw new Error(`${file}: expected 16-bit mono PCM`);
      rate = bytes.readUInt32LE(offset + 12);
    }
    if (id === 'data') return { rate, pcm: bytes.subarray(offset + 8, offset + 8 + size) };
    offset += 8 + size + (size % 2);
  }
  throw new Error(`${file}: no data chunk`);
}

let sampleRate = 0;
const entries = Object.entries(manifest).map(([voice, entry]) => {
  const takes = entry.takes.map((file) => {
    const { rate, pcm } = pcmOf(file);
    if (sampleRate && rate !== sampleRate) throw new Error(`${file}: every take must share one sample rate`);
    sampleRate = rate;
    return pcm.toString('base64');
  });
  return `  '${voice}': { gain: ${entry.gain}, takes: [\n${takes.map((take) => `    '${take}',`).join('\n')}\n  ] },`;
});

const source = `import type { SoundName } from './voices.js';

export interface KitVoice {
  readonly gain: number;
  readonly takes: ReadonlyArray<string>;
}

export const KIT_SAMPLE_RATE = ${sampleRate};

export const RECORDED_KIT: Readonly<Record<SoundName, KitVoice>> = {
${entries.join('\n')}
};
`;
writeFileSync(join(root, 'src/core/sound/kit.ts'), source);
console.log(`wrote src/core/sound/kit.ts: ${entries.length} voices, ${Math.round(source.length / 1024)} KB`);
