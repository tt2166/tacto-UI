import base64
import json
import sys
from pathlib import Path

import numpy as np
from scipy import signal

try:
    from earshot.forge import bank, dsp
    from earshot.forge.recipes import click, keypress, toggle
except ImportError:
    sys.exit('tools/forge-sounds.py needs earshot: pip install git+https://github.com/Leonxlnx/earshot')

ROOT = Path(__file__).resolve().parent.parent
RENDER_RATE = 48000
PEAK_CEILING = 10 ** (-1 / 20)


def mono(take):
    return take.mean(axis=1) if take.ndim > 1 else take


def envelope_db(x, window_ms):
    width = max(1, int(window_ms / 1000 * RENDER_RATE))
    energy = np.sqrt(np.convolve(x * x, np.ones(width) / width, 'same') + 1e-20)
    return 20 * np.log10(energy / energy.max())


def trim(x, max_ms):
    db = envelope_db(x, 2)
    main = int(np.argmax(db))
    peaks, _ = signal.find_peaks(db, height=-24, distance=int(0.012 * RENDER_RATE), prominence=6)
    lead = [p for p in peaks if main - int(0.06 * RENDER_RATE) <= p < main]
    first = lead[0] if lead else main
    rise = first
    while rise > 0 and db[rise] > -30 and first - rise < int(0.006 * RENDER_RATE):
        rise -= 1
    x = x[max(0, rise - int(0.0015 * RENDER_RATE)):]
    above = np.where(envelope_db(x, 5) > -50)[0]
    end = min(len(x), above[-1] + int(0.008 * RENDER_RATE), int(max_ms / 1000 * RENDER_RATE))
    x = x[:end].copy()
    fade = min(len(x) // 3, int(0.008 * RENDER_RATE))
    x[-fade:] *= np.cos(np.linspace(0, np.pi / 2, fade)) ** 2
    x[:24] *= np.sin(np.linspace(0, np.pi / 2, 24)) ** 2
    return x


def shape_whole(x, max_ms):
    above = np.where(envelope_db(x, 5) > -50)[0]
    start = max(0, above[0] - int(0.002 * RENDER_RATE)) if len(above) else 0
    x = x[start:start + int(max_ms / 1000 * RENDER_RATE)].copy()
    fade = min(len(x) // 4, int(0.02 * RENDER_RATE))
    x[-fade:] *= np.cos(np.linspace(0, np.pi / 2, fade)) ** 2
    x[:48] *= np.sin(np.linspace(0, np.pi / 2, 48)) ** 2
    return x


def loudness(x):
    high = signal.iirfilter(2, 1500 / (RENDER_RATE / 2), btype='high', ftype='butter')
    low_cut = signal.iirfilter(2, 38 / (RENDER_RATE / 2), btype='high', ftype='butter')
    y = signal.lfilter(*low_cut, x)
    weighted = y + 0.585 * signal.lfilter(*high, y)
    width = int(0.01 * RENDER_RATE)
    energy = np.convolve(weighted * weighted, np.ones(width) / width, 'same')
    active = energy > energy.max() * 0.01
    return 10 * np.log10(np.mean(weighted[active] ** 2) + 1e-20) - 0.691


def encode(x, rate):
    resampled = signal.resample_poly(x, rate, RENDER_RATE)
    pcm = np.clip(np.round(resampled * 32767), -32767, 32767).astype('<i2')
    return base64.b64encode(pcm.tobytes()).decode()


def render_key(spec, entry, seed):
    params = dict(bank.get(entry['base'])['params'])
    params.update(spec['characters'].get(entry.get('character', ''), {}))
    params.update(entry.get('params', {}))
    highpass = params.pop('post_highpass', 0)
    lowpass = params.pop('post_lowpass', 0)
    full = mono(np.asarray(keypress.render(params, dsp.rng(seed)), np.float64))
    press = mono(np.asarray(keypress.render({**params, 'up_lvl': 0.0}, dsp.rng(seed)), np.float64))
    length = min(len(full), len(press))
    take = press if entry['part'] == 'press' else full[:length] - press[:length]
    if highpass:
        take = signal.sosfilt(signal.butter(4, highpass, 'high', fs=RENDER_RATE, output='sos'), take)
    if lowpass:
        take = signal.sosfilt(signal.butter(2, lowpass, 'low', fs=RENDER_RATE, output='sos'), take)
    return take


def render_slide(params, seed):
    r = dsp.rng(seed)
    seconds = params['seconds']
    n = int(seconds * RENDER_RATE)
    t = np.arange(n) / RENDER_RATE
    peak = params['peak'] * float(np.exp(0.05 * r.standard_normal()))
    velocity = (t / peak) ** params['rise'] * np.exp(params['rise'] * (1 - t / peak))
    rate = params['grain_rate'] * velocity + 1.0
    catches = r.random(n) < rate / RENDER_RATE
    grain_shape = np.exp(-np.arange(int(0.0012 * RENDER_RATE)) / (0.00035 * RENDER_RATE))
    grains = signal.fftconvolve(catches * r.uniform(0.3, 1.0, n), grain_shape)[:n]
    rub = dsp.noise(seconds, r, 'pink')
    friction = rub * (1 - params['grain']) + grains / (np.sqrt(np.mean(grains ** 2)) + 1e-12) * params['grain']
    friction = friction * velocity
    tone = params['tone']
    body = dsp.modal_cloud(params['body_lo'] * tone, params['body_hi'] * tone, params['modes'], params['decay_lo'], params['decay_hi'], 0.06, r, tilt=params['tilt'])
    wood = signal.fftconvolve(friction, body)[:n]
    wood = wood / (np.sqrt(np.mean(wood ** 2)) + 1e-12)
    dry = dsp.butter(friction, 'band', (params['rub_lo'] * tone, params['rub_hi'] * tone), order=2)
    dry = dry / (np.sqrt(np.mean(dry ** 2)) + 1e-12)
    x = params['wood'] * wood + (1 - params['wood']) * dry
    x = dsp.butter(x, 'high', params['highpass'], order=2)
    x = dsp.butter(x, 'low', params['lowpass'] * tone, order=2)
    x = x * velocity
    if params.get('land', 0) > 0:
        knock_body = dsp.modal_cloud(180 * tone, 900 * tone, 8, 0.012, 0.004, 0.05, r, tilt=-4)
        hit = np.zeros(int(0.003 * RENDER_RATE)); hit[0] = 1.0
        knock = signal.fftconvolve(hit, knock_body)
        knock = knock / (np.abs(knock).max() + 1e-12) * np.abs(x).max() * params['land']
        at = int(params['land_at'] * RENDER_RATE)
        end = min(n, at + len(knock))
        x[at:end] += knock[: end - at]
    return x


def render_toggle(entry, seed):
    params = dict(bank.get(entry['base'])['params'])
    params.update(entry.get('params', {}))
    return np.asarray(toggle.render(params, dsp.rng(seed)), np.float64)


def render_take(spec, entry, seed):
    if entry.get('recipe') == 'toggle':
        return render_toggle(entry, seed)
    if entry.get('recipe') == 'slide':
        params = dict(spec['slides'][entry['slide']])
        params.update(entry.get('params', {}))
        return render_slide(params, seed)
    if 'sound' in entry:
        take, _ = bank.render(entry['sound'], seed=seed, dur=entry.get('dur'), apex=entry.get('apex'), checks=False)
        take = mono(np.asarray(take, np.float64))
        rate = entry.get('resample')
        if rate:
            take = signal.resample_poly(take, 1000, int(round(1000 * rate)))
        return take
    if entry.get('recipe') == 'keypress':
        return render_key(spec, entry, seed)
    params = dict(click.DEFAULTS)
    params.update(spec['characters'][entry['character']])
    params.update(entry.get('params', {}))
    params['pitch'] = params['pitch'] * entry.get('pitch', 1.0)
    params['body_f'] = params['body_f'] * entry.get('pitch', 1.0) ** 0.5
    return np.asarray(click.render(params, dsp.rng(seed)), np.float64)


def main():
    spec = json.loads((ROOT / 'tools/sound-kit.json').read_text())
    rate = spec['sampleRate']
    lines = []
    for voice, entry in spec['voices'].items():
        takes = []
        for seed in entry['seeds']:
            raw = mono(render_take(spec, entry, seed))
            x = trim(raw, entry['maxMs']) if entry.get('trim', True) else shape_whole(raw, entry['maxMs'])
            if entry.get('soften'):
                drive = float(entry['soften'])
                x = np.tanh(drive * x / np.abs(x).max()) / np.tanh(drive)
            takes.append(x * (PEAK_CEILING / np.abs(x).max()))
        gain = min(1.0, entry['loudness'] - float(np.mean([loudness(x) for x in takes])))
        encoded = '\n'.join(f"    '{encode(x, rate)}'," for x in takes)
        source_name = entry.get('sound') or f"{entry['recipe']}:{entry.get('character') or entry.get('key') or entry.get('slide') or entry.get('base')}"
        lines.append(f"  '{voice}': {{ sound: '{source_name}', gain: {gain:.1f}, takes: [\n{encoded}\n  ] }},")
        print(f'{voice:13s} {source_name:24s} {len(takes)} takes, gain {gain:+.1f} dB')
    source = f"""import type {{ SoundName }} from './voices.js';

export interface KitVoice {{
  readonly sound: string;
  readonly gain: number;
  readonly takes: ReadonlyArray<string>;
}}

export const KIT_SAMPLE_RATE = {rate};

export const EARSHOT_KIT: Readonly<Record<SoundName, KitVoice>> = {{
{chr(10).join(lines)}
}};
"""
    (ROOT / 'src/core/sound/kit.ts').write_text(source)
    print(f'wrote src/core/sound/kit.ts ({len(source) // 1024} KB)')


if __name__ == '__main__':
    main()
