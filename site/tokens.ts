type TokenSample = 'fill' | 'raise' | 'sink' | 'type';

interface TokenSwatch {
  readonly token: string;
  readonly sample: TokenSample;
  readonly glyph?: string;
}

const fills = (names: ReadonlyArray<string>): TokenSwatch[] => names.map((token) => ({ token, sample: 'fill' }));

const SWATCHES: ReadonlyArray<TokenSwatch> = [
  ...fills(['accent', 'red-500', 'orange-500', 'purple-500', 'green-500', 'blue-500']),
  ...fills(['grey-0', 'grey-50', 'grey-100', 'grey-150', 'grey-200', 'grey-250', 'grey-300', 'grey-400', 'grey-500', 'grey-600', 'grey-700', 'grey-900']),
  ...fills(['bg-page', 'bg-surface', 'text', 'text-mute', 'text-faint', 'track', 'keybed', 'lcd', 'oled']),
  { token: 'shadow-soft', sample: 'raise' },
  { token: 'shadow-knob', sample: 'raise' },
  { token: 'shadow-raised', sample: 'raise' },
  { token: 'recess-soft', sample: 'sink' },
  { token: 'recess-well', sample: 'sink' },
  { token: 'recess', sample: 'sink' },
  { token: 'f-ui', sample: 'type', glyph: 'Aa' },
  { token: 'f-label', sample: 'type', glyph: 'AB' },
  { token: 'f-mono', sample: 'type', glyph: '12' },
];

const COPIED_MS = 1200;
const SAMPLE_NOTE: Record<Exclude<TokenSample, 'fill'>, string> = { raise: 'Shadow', sink: 'Recess', type: 'Geist' };

const toHex = (probe: HTMLElement, token: string): string => {
  probe.style.color = `var(--tacto-${token})`;
  const channels = getComputedStyle(probe).color;
  const isColourFunction = channels.startsWith('color(');
  const numbers = channels.replace(/^color\(srgb/, '').match(/[\d.]+/g)?.map(Number) ?? [];
  const [red = 0, green = 0, blue = 0] = isColourFunction ? numbers.map((value) => value * 255) : numbers;
  return `#${[red, green, blue].map((value) => Math.round(value).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
};

function renderSwatch(swatch: TokenSwatch): HTMLButtonElement {
  const tile = document.createElement('button');
  tile.type = 'button';
  tile.className = 'token';
  tile.dataset.sample = swatch.sample;
  tile.dataset.token = swatch.token;
  tile.setAttribute('aria-label', `Copy var(--tacto-${swatch.token})`);
  const chip = document.createElement('span');
  chip.className = 'token__chip';
  chip.style.setProperty(swatch.sample === 'fill' ? 'background' : swatch.sample === 'type' ? 'font-family' : 'box-shadow', `var(--tacto-${swatch.token})`);
  if (swatch.glyph) chip.textContent = swatch.glyph;
  const name = document.createElement('span');
  name.className = 'token__name';
  name.textContent = swatch.token;
  const value = document.createElement('span');
  value.className = 'token__value';
  tile.append(chip, name, value);
  return tile;
}

export function mountTokens(): void {
  const host = document.getElementById('tokens');
  if (!host) return;
  const tiles = SWATCHES.map(renderSwatch);
  host.append(...tiles);
  const probe = document.createElement('span');
  probe.hidden = true;
  host.append(probe);

  const showValues = (): void => {
    tiles.forEach((tile) => {
      const value = tile.querySelector<HTMLElement>('.token__value');
      const sample = tile.dataset.sample as TokenSample;
      if (!value || tile.dataset.state === 'copied') return;
      value.textContent = sample === 'fill' ? toHex(probe, tile.dataset.token ?? '') : SAMPLE_NOTE[sample];
    });
  };
  showValues();
  new MutationObserver(showValues).observe(document.documentElement, { attributes: true, attributeFilter: ['data-tacto-theme', 'data-tacto-accent'] });
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', showValues);

  host.addEventListener('click', (event) => {
    const tile = (event.target as HTMLElement).closest<HTMLButtonElement>('.token');
    if (!tile) return;
    navigator.clipboard.writeText(`var(--tacto-${tile.dataset.token ?? ''})`).then(() => {
      const value = tile.querySelector<HTMLElement>('.token__value');
      if (value) value.textContent = 'Copied';
      tile.dataset.state = 'copied';
      window.setTimeout(() => { tile.dataset.state = ''; showValues(); }, COPIED_MS);
    }, (error: unknown) => console.warn('tacto site: copy failed', error));
  });
}
