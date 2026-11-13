type TokenSample = 'fill' | 'raise' | 'sink' | 'type';

interface TokenSwatch {
  readonly token: string;
  readonly label: string;
  readonly sample: TokenSample;
  readonly glyph?: string;
}

interface TokenGroup {
  readonly name: string;
  readonly kind: string;
  readonly swatches: ReadonlyArray<TokenSwatch>;
}

const fill = (token: string, label: string): TokenSwatch => ({ token, label, sample: 'fill' });
const GREY_STEPS = ['0', '50', '100', '150', '200', '250', '300', '400', '500', '600', '700', '900'];

const GROUPS: ReadonlyArray<TokenGroup> = [
  { name: 'Accent', kind: 'accent', swatches: [fill('accent', 'Accent'), fill('red-500', 'Red'), fill('orange-500', 'Orange'), fill('purple-500', 'Purple'), fill('green-500', 'Green'), fill('blue-500', 'Blue')] },
  { name: 'Type', kind: 'type', swatches: [{ token: 'f-ui', label: 'UI', sample: 'type', glyph: 'Aa' }, { token: 'f-label', label: 'Label', sample: 'type', glyph: 'AB' }, { token: 'f-mono', label: 'Figures', sample: 'type', glyph: '12' }] },
  { name: 'Glass', kind: 'glass', swatches: [fill('lcd', 'LCD'), fill('oled', 'OLED'), fill('keybed', 'Keybed')] },
  { name: 'Grey', kind: 'grey', swatches: GREY_STEPS.map((step) => fill(`grey-${step}`, step)) },
  { name: 'Surface and text', kind: 'surface', swatches: [fill('bg-page', 'Page'), fill('bg-surface', 'Surface'), fill('track', 'Track'), fill('text', 'Text'), fill('text-mute', 'Mute'), fill('text-faint', 'Faint')] },
  { name: 'Shadow', kind: 'shadow', swatches: [{ token: 'shadow-soft', label: 'Soft', sample: 'raise' }, { token: 'shadow-knob', label: 'Knob', sample: 'raise' }, { token: 'shadow-raised', label: 'Raised', sample: 'raise' }] },
  { name: 'Recess', kind: 'recess', swatches: [{ token: 'recess-soft', label: 'Soft', sample: 'sink' }, { token: 'recess-well', label: 'Well', sample: 'sink' }, { token: 'recess', label: 'Cut', sample: 'sink' }] },
];

const COPIED_MS = 1200;
const LIGHT_INK_BELOW = 0.42;
const SAMPLE_NOTE: Record<Exclude<TokenSample, 'fill'>, string> = { raise: 'Shadow', sink: 'Inset', type: 'Geist' };

const readChannels = (probe: HTMLElement, token: string): [number, number, number] => {
  probe.style.color = `var(--tacto-${token})`;
  const channels = getComputedStyle(probe).color;
  const numbers = channels.replace(/^color\(srgb/, '').match(/[\d.]+/g)?.map(Number) ?? [];
  const scaled = channels.startsWith('color(') ? numbers.map((value) => value * 255) : numbers;
  return [scaled[0] ?? 0, scaled[1] ?? 0, scaled[2] ?? 0];
};

const toHex = (channels: ReadonlyArray<number>): string => `#${channels.map((value) => Math.round(value).toString(16).padStart(2, '0')).join('').toUpperCase()}`;

const luminance = (channels: ReadonlyArray<number>): number => {
  const linear = channels.map((value) => { const c = value / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * (linear[0] ?? 0) + 0.7152 * (linear[1] ?? 0) + 0.0722 * (linear[2] ?? 0);
};

function renderGroup(group: TokenGroup): { section: HTMLElement; tiles: HTMLButtonElement[] } {
  const section = document.createElement('section');
  section.className = 'token-group';
  section.dataset.kind = group.kind;
  section.setAttribute('aria-label', group.name);
  const label = document.createElement('h3');
  label.className = 'token-group__name';
  label.textContent = group.name;
  const tiles = group.swatches.map(renderSwatch);
  section.append(label, ...tiles);
  return { section, tiles };
}

function renderSwatch(swatch: TokenSwatch): HTMLButtonElement {
  const tile = document.createElement('button');
  tile.type = 'button';
  tile.className = 'token';
  tile.dataset.sample = swatch.sample;
  tile.dataset.token = swatch.token;
  tile.setAttribute('aria-label', `Copy var(--tacto-${swatch.token})`);
  tile.title = `--tacto-${swatch.token}`;
  if (swatch.sample === 'fill') tile.style.background = `var(--tacto-${swatch.token})`;
  else {
    const sample = document.createElement('span');
    sample.className = 'token__sample';
    if (swatch.sample === 'type') { sample.style.fontFamily = `var(--tacto-${swatch.token})`; sample.textContent = swatch.glyph ?? ''; }
    else sample.style.boxShadow = `var(--tacto-${swatch.token})`;
    tile.append(sample);
  }
  const name = document.createElement('span');
  name.className = 'token__name';
  name.textContent = swatch.label;
  const value = document.createElement('span');
  value.className = 'token__value';
  const text = document.createElement('span');
  text.className = 'token__text';
  text.append(name, value);
  tile.append(text);
  return tile;
}

export function mountTokens(): void {
  const host = document.getElementById('tokens');
  if (!host) return;
  const groups = GROUPS.map(renderGroup);
  const tiles = groups.flatMap((group) => group.tiles);
  host.append(...groups.map((group) => group.section));
  const probe = document.createElement('span');
  probe.hidden = true;
  host.append(probe);

  const showValues = (): void => {
    tiles.forEach((tile) => {
      const value = tile.querySelector<HTMLElement>('.token__value');
      const sample = tile.dataset.sample as TokenSample;
      if (!value) return;
      if (sample !== 'fill') { if (tile.dataset.state !== 'copied') value.textContent = SAMPLE_NOTE[sample]; return; }
      const channels = readChannels(probe, tile.dataset.token ?? '');
      tile.dataset.ink = luminance(channels) < LIGHT_INK_BELOW ? 'light' : 'dark';
      if (tile.dataset.state !== 'copied') value.textContent = toHex(channels);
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
