type TokenSample = 'fill' | 'face' | 'raise' | 'sink' | 'type' | 'motion' | 'glow';

interface TokenSwatch {
  readonly token: string;
  readonly label: string;
  readonly sample: TokenSample;
  readonly glyph?: string;
  readonly note?: string;
}

interface TokenGroup {
  readonly name: string;
  readonly span: 3 | 6 | 12;
  readonly kind?: string;
  readonly swatches: ReadonlyArray<TokenSwatch>;
}

const swatch = (sample: TokenSample) => (token: string, label: string, note?: string): TokenSwatch => ({ token, label, sample, ...(note ? { note } : {}) });
const fill = swatch('fill');
const face = swatch('face');
const raise = swatch('raise');
const sink = swatch('sink');
const motion = swatch('motion');
const GREY_STEPS = ['0', '50', '100', '150', '200', '250', '300', '400', '500', '600', '700', '900'];

const GROUPS: ReadonlyArray<TokenGroup> = [
  { name: 'Accent', span: 6, swatches: [fill('accent', 'Accent'), fill('red-500', 'Red'), fill('orange-500', 'Orange'), fill('purple-500', 'Purple'), fill('green-500', 'Green'), fill('blue-500', 'Blue')] },
  { name: 'Glass', span: 3, swatches: [fill('lcd', 'LCD'), fill('oled', 'OLED'), fill('keybed', 'Keybed')] },
  { name: 'Type', span: 3, swatches: [{ token: 'f-ui', label: 'UI', sample: 'type', glyph: 'Aa', note: 'Geist' }, { token: 'f-label', label: 'Label', sample: 'type', glyph: 'AB', note: 'caps' }, { token: 'f-mono', label: 'Figures', sample: 'type', glyph: '12', note: 'tabular' }] },
  { name: 'Grey', span: 12, kind: 'grey', swatches: GREY_STEPS.map((step) => fill(`grey-${step}`, step)) },
  { name: 'Surface and text', span: 6, swatches: [fill('bg-page', 'Page'), fill('bg-surface', 'Surface'), fill('track', 'Track'), fill('text', 'Text'), fill('text-mute', 'Mute'), fill('text-faint', 'Faint')] },
  { name: 'Faces', span: 3, swatches: [face('body-face', 'Face', 'gradient'), face('body-rim', 'Rim', 'gradient'), face('turn', 'Turn', 'gradient')] },
  { name: 'Light', span: 3, swatches: [{ token: 'glow', label: 'Glow', sample: 'glow', note: 'accent' }, face('crest', 'Crest', 'highlight'), face('plate-sheen', 'Sheen', 'gradient')] },
  { name: 'Elevation', span: 6, swatches: [raise('shadow-soft', 'Soft'), raise('shadow-knob', 'Knob'), raise('shadow-raised', 'Raised'), raise('shadow-handle', 'Handle'), raise('shadow-cap', 'Cap'), raise('shadow-cap-down', 'Cap down')] },
  { name: 'Bevel', span: 3, swatches: [raise('bevel', 'Bevel'), raise('bevel-crisp', 'Crisp'), raise('bevel-deep', 'Deep')] },
  { name: 'Motion', span: 3, swatches: [motion('ease', 'Ease'), motion('ease-out', 'Out'), motion('spring', 'Spring')] },
  { name: 'Recess', span: 6, swatches: [sink('recess-soft', 'Soft'), sink('recess-well', 'Well'), sink('recess', 'Cut'), sink('recess-deep', 'Deep'), sink('dish-edge', 'Dish'), sink('recess-ring', 'Ring')] },
  { name: 'Key edges', span: 6, swatches: [raise('key-bevel', 'Bevel'), raise('key-stand', 'Stand'), raise('pill-edge', 'Pill edge'), raise('pill-lift', 'Pill lift'), raise('dot-inset', 'Dot'), raise('tile-ring', 'Tile ring')] },
];

const COPIED_MS = 1200;

const readChannels = (probe: HTMLElement, token: string): [number, number, number] => {
  probe.style.color = `var(--tacto-${token})`;
  const channels = getComputedStyle(probe).color;
  const numbers = channels.replace(/^color\(srgb/, '').match(/[\d.]+/g)?.map(Number) ?? [];
  const scaled = channels.startsWith('color(') ? numbers.map((value) => value * 255) : numbers;
  return [scaled[0] ?? 0, scaled[1] ?? 0, scaled[2] ?? 0];
};

const toHex = (channels: ReadonlyArray<number>): string => `#${channels.map((value) => Math.round(value).toString(16).padStart(2, '0')).join('').toUpperCase()}`;

const readRaw = (token: string): string => getComputedStyle(document.documentElement).getPropertyValue(`--tacto-${token}`).trim();

const describe = (probe: HTMLElement, item: TokenSwatch): string => {
  if (item.note) return item.note;
  if (item.sample === 'fill') return toHex(readChannels(probe, item.token));
  if (item.sample === 'motion') return readRaw(item.token).replace(/^cubic-bezier\((.*)\)$/, '$1').replace(/\s+/g, '');
  return readRaw(item.token).startsWith('inset') ? 'inset' : 'shadow';
};

function renderSwatch(item: TokenSwatch): HTMLButtonElement {
  const tile = document.createElement('button');
  tile.type = 'button';
  tile.className = 'token';
  tile.dataset.sample = item.sample;
  tile.dataset.token = item.token;
  tile.title = `--tacto-${item.token}`;
  tile.setAttribute('aria-label', `Copy var(--tacto-${item.token})`);
  const block = document.createElement('span');
  block.className = 'token__block';
  const variable = `var(--tacto-${item.token})`;
  if (item.sample === 'fill' || item.sample === 'face') block.style.background = variable;
  if (item.sample !== 'fill' && item.sample !== 'face') {
    const sample = document.createElement('span');
    sample.className = 'token__sample';
    if (item.sample === 'type') { sample.style.fontFamily = variable; sample.textContent = item.glyph ?? ''; }
    if (item.sample === 'raise' || item.sample === 'sink') sample.style.boxShadow = variable;
    if (item.sample === 'motion') sample.style.animationTimingFunction = variable;
    block.append(sample);
  }
  const name = document.createElement('span');
  name.className = 'token__name';
  name.textContent = item.label;
  const value = document.createElement('span');
  value.className = 'token__value';
  tile.append(block, name, value);
  return tile;
}

function renderGroup(group: TokenGroup): HTMLElement {
  const section = document.createElement('section');
  section.className = 'token-group';
  section.dataset.span = String(group.span);
  if (group.kind) section.dataset.kind = group.kind;
  section.setAttribute('aria-label', group.name);
  const label = document.createElement('h3');
  label.className = 'token-group__name';
  label.textContent = group.name;
  section.append(label, ...group.swatches.map(renderSwatch));
  return section;
}

export function mountTokens(): void {
  const host = document.getElementById('tokens');
  if (!host) return;
  host.append(...GROUPS.map(renderGroup));
  const probe = document.createElement('span');
  probe.hidden = true;
  host.append(probe);
  const items = new Map(GROUPS.flatMap((group) => group.swatches).map((item) => [item.token, item]));

  const showValues = (): void => {
    host.querySelectorAll<HTMLButtonElement>('.token').forEach((tile) => {
      const item = items.get(tile.dataset.token ?? '');
      const value = tile.querySelector<HTMLElement>('.token__value');
      if (!item || !value || tile.dataset.state === 'copied') return;
      value.textContent = describe(probe, item);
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
