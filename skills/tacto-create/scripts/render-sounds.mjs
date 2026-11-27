import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
};
const outDir = resolve(option('out', 'sounds'));
const library = resolve(option('lib', 'dist/tacto.js'));
const sampleRate = Number(option('rate', '48000'));
const takes = Number(option('takes', '4'));
const only = option('voice', '');

if (!existsSync(library)) {
  console.error(`missing ${library}: run npm run build first, or pass --lib <path to tacto.js>`);
  process.exit(1);
}

const { renderVoice, SOUND_NAMES } = await import(pathToFileURL(library).href);
const names = only ? only.split(',') : SOUND_NAMES;
mkdirSync(outDir, { recursive: true });

function wav(samples) {
  const bytes = Buffer.alloc(44 + samples.length * 2);
  bytes.write('RIFF', 0);
  bytes.writeUInt32LE(36 + samples.length * 2, 4);
  bytes.write('WAVEfmt ', 8);
  bytes.writeUInt32LE(16, 16);
  bytes.writeUInt16LE(1, 20);
  bytes.writeUInt16LE(1, 22);
  bytes.writeUInt32LE(sampleRate, 24);
  bytes.writeUInt32LE(sampleRate * 2, 28);
  bytes.writeUInt16LE(2, 32);
  bytes.writeUInt16LE(16, 34);
  bytes.write('data', 36);
  bytes.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((value, index) => bytes.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(value * 32767))), 44 + index * 2));
  return bytes;
}

let written = 0;
for (const name of names) {
  if (!SOUND_NAMES.includes(name)) {
    console.error(`unknown voice ${name}; voices: ${SOUND_NAMES.join(', ')}`);
    process.exit(1);
  }
  for (let take = 0; take < takes; take += 1) {
    writeFileSync(join(outDir, `${name}_${take}.wav`), wav(renderVoice(name, sampleRate, take)));
    written += 1;
  }
}
console.log(`wrote ${written} file(s) to ${outDir} at ${sampleRate} Hz, at playback level`);
