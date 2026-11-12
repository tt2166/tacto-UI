import { createDevice, createDpad, createGrille, createKey, createKeyStepper, createPanel, createScreen } from '../src/index.js';
import type { KeyControl } from '../src/index.js';

type Direction = 'up' | 'down' | 'left' | 'right';
type GameState = 'title' | 'playing' | 'paused' | 'over';
interface Cell { readonly x: number; readonly y: number }

const COLUMNS = 20;
const ROWS = 15;
const STEP_MS: ReadonlyArray<number> = [150, 105];
const HEADINGS: Record<Direction, Cell> = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
const OPPOSITE: Record<Direction, Direction> = { up: 'down', down: 'up', left: 'right', right: 'left' };
const KEYBOARD_DIRECTIONS: Record<string, Direction> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };

const same = (a: Cell, b: Cell): boolean => a.x === b.x && a.y === b.y;

export function mountHandheld(mount: HTMLElement): void {
  let state: GameState = 'title';
  let snake: Cell[] = [];
  let heading: Direction = 'right';
  let queued: Direction[] = [];
  let food: Cell = { x: 0, y: 0 };
  let score = 0;
  let best = 0;
  let fast = false;
  let timer = 0;
  let blink = true;

  const device = createDevice({ columns: 4, width: 320, fit: true, finish: 'flat', label: 'Handheld game console built from the library, playing Snake' });
  const canvas = document.createElement('canvas');
  canvas.className = 'handheld__canvas';
  canvas.setAttribute('aria-hidden', 'true');
  const screen = createScreen({ label: 'Game screen', caption: 'Snake', body: canvas, note: '' });
  screen.el.classList.add('handheld__screen');
  device.add(screen, { span: [4, 3], at: [1, 1] });

  const context = canvas.getContext('2d');
  const paint = (): void => {
    if (!context) return;
    const box = canvas.getBoundingClientRect();
    if (!box.width) return;
    const ratio = window.devicePixelRatio || 1;
    const pixels = Math.min(box.width / COLUMNS, box.height / ROWS);
    const width = Math.round(box.width * ratio);
    const height = Math.round(box.height * ratio);
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, box.width, box.height);
    const ink = getComputedStyle(canvas).color;
    const left = (box.width - pixels * COLUMNS) / 2;
    const top = (box.height - pixels * ROWS) / 2;
    const dot = (cell: Cell, inset: number): void => {
      context.fillRect(left + cell.x * pixels + inset, top + cell.y * pixels + inset, pixels - inset * 2, pixels - inset * 2);
    };
    context.fillStyle = ink;
    context.globalAlpha = 0.07;
    for (let y = 0; y < ROWS; y += 1) for (let x = 0; x < COLUMNS; x += 1) dot({ x, y }, pixels * 0.42);
    context.globalAlpha = 1;
    snake.forEach((cell, index) => { context.globalAlpha = index === 0 ? 1 : 0.82; dot(cell, pixels * 0.08); });
    context.globalAlpha = 1;
    if (state === 'playing' || state === 'paused') {
      dot(food, pixels * 0.16);
      context.clearRect(left + food.x * pixels + pixels * 0.36, top + food.y * pixels + pixels * 0.36, pixels * 0.28, pixels * 0.28);
    }
    const family = getComputedStyle(document.documentElement).getPropertyValue('--tacto-f-label').trim() || 'monospace';
    const banner = (title: string, line: string): void => {
      context.fillStyle = getComputedStyle(screen.glass).backgroundColor;
      context.globalAlpha = 0.86;
      context.fillRect(0, box.height / 2 - pixels * 2.6, box.width, pixels * 5.2);
      context.globalAlpha = 1;
      context.fillStyle = ink;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.font = `600 ${Math.round(pixels * 1.5)}px ${family}`;
      context.fillText(title, box.width / 2, box.height / 2 - pixels * 0.8);
      if (blink) {
        context.font = `500 ${Math.round(pixels * 0.82)}px ${family}`;
        context.fillText(line, box.width / 2, box.height / 2 + pixels * 1.2);
      }
    };
    if (state === 'title') banner('SNAKE', 'PRESS START');
    if (state === 'paused') banner('PAUSED', 'PRESS START');
    if (state === 'over') banner('GAME OVER', `SCORE ${score} · PRESS A`);
  };

  const status = (): void => {
    screen.setCaption(`Snake · ${fast ? 'Fast' : 'Slow'}`);
    screen.setNote(`Score ${String(score).padStart(3, '0')}   Best ${String(best).padStart(3, '0')}`);
  };

  const placeFood = (): void => {
    const free: Cell[] = [];
    for (let y = 0; y < ROWS; y += 1) for (let x = 0; x < COLUMNS; x += 1) if (!snake.some((cell) => cell.x === x && cell.y === y)) free.push({ x, y });
    food = free[Math.floor(Math.random() * free.length)] ?? { x: 0, y: 0 };
  };

  const reset = (): void => {
    const middle = Math.floor(ROWS / 2);
    snake = [{ x: 6, y: middle }, { x: 5, y: middle }, { x: 4, y: middle }];
    heading = 'right';
    queued = [];
    score = 0;
    placeFood();
  };

  const stopClock = (): void => { window.clearInterval(timer); timer = 0; };
  const startClock = (): void => {
    stopClock();
    timer = window.setInterval(() => { if (state === 'playing') advance(); else { blink = !blink; paint(); } }, state === 'playing' ? STEP_MS[fast ? 1 : 0] : 520);
  };

  const advance = (): void => {
    const next = queued.shift();
    if (next) heading = next;
    const step = HEADINGS[heading];
    const head = snake[0]!;
    const moved = { x: head.x + step.x, y: head.y + step.y };
    const grows = same(moved, food);
    const body = grows ? snake : snake.slice(0, -1);
    if (moved.x < 0 || moved.y < 0 || moved.x >= COLUMNS || moved.y >= ROWS || body.some((cell) => same(cell, moved))) {
      state = 'over';
      best = Math.max(best, score);
      blink = true;
      device.el.dataset.state = 'over';
      status();
      startClock();
      paint();
      return;
    }
    snake = [moved, ...body];
    if (grows) { score += 1; placeFood(); status(); }
    paint();
  };

  const play = (): void => {
    if (state === 'title' || state === 'over') reset();
    state = 'playing';
    device.el.dataset.state = 'playing';
    status();
    startClock();
    paint();
  };
  const pause = (): void => {
    state = 'paused';
    blink = true;
    device.el.dataset.state = 'paused';
    startClock();
    paint();
  };

  const steer = (direction: Direction): void => {
    if (state !== 'playing') return;
    const last = queued[queued.length - 1] ?? heading;
    if (direction === last || direction === OPPOSITE[last] || queued.length > 1) return;
    queued.push(direction);
  };
  const startButton = (): void => { if (state === 'playing') pause(); else play(); };
  const aButton = (): void => { if (state !== 'playing') play(); };
  const selectButton = (): void => {
    fast = !fast;
    status();
    if (state === 'playing') startClock();
  };

  const pressed = (key: KeyControl, act: () => void): void => {
    key.onChange((down, detail) => { if (down && detail.source !== 'api') act(); });
  };

  const pad = createDpad({ label: 'Direction pad', size: 110 });
  pad.onChange((direction, detail) => { if (direction && detail.source !== 'api') steer(direction); });
  let lastPress = 0;
  const buttons = createKeyStepper({ label: 'A and B', keyText: ['B', 'A'], finish: 'ink', min: -1e9, max: 1e9, value: 0 });
  buttons.onChange((value, detail) => {
    if (detail.source === 'api') return;
    if (value > lastPress) aButton();
    else if (value < lastPress && state === 'playing') pause();
    lastPress = value;
  });
  const bKey = buttons.minus;
  const aKey = buttons.plus;

  device.add(createPanel({ content: pad, text: 'Move', textPlace: 'top', inset: 10, className: 'handheld__control' }), { span: [2, 2] });
  device.add(createPanel({ content: buttons, text: 'Play', textPlace: 'top', fit: 1.32, inset: 10, className: 'handheld__control' }), { span: [2, 2] });
  const selectKey = createKey({ variant: 'raised', shape: 'pill', label: 'Select, speed', plate: false, size: 24 });
  const startKey = createKey({ variant: 'raised', shape: 'pill', label: 'Start, pause', plate: false, size: 24 });
  pressed(selectKey, selectButton);
  pressed(startKey, startButton);
  const named = (key: KeyControl, name: string): HTMLElement => {
    const holder = document.createElement('span');
    const caption = document.createElement('span');
    caption.textContent = name;
    caption.setAttribute('aria-hidden', 'true');
    holder.append(key.el, caption);
    return holder;
  };
  const menu = document.createElement('div');
  menu.className = 'handheld__menu';
  menu.append(named(selectKey, 'Select'), named(startKey, 'Start'));
  device.add(createPanel({ content: menu, inset: 10 }), { span: [2, 1] });
  device.add(createPanel({ content: createGrille({ holes: 11, fine: true }), inset: 12 }), { span: [2, 1] });

  const flash = (target: KeyControl | HTMLElement): void => {
    const el = target instanceof HTMLElement ? target : target.el;
    const attribute = target instanceof HTMLElement ? 'data-state' : 'data-down';
    if (attribute === 'data-state') el.setAttribute(attribute, 'pressed'); else el.toggleAttribute(attribute, true);
    window.setTimeout(() => { if (attribute === 'data-state') el.removeAttribute(attribute); else el.toggleAttribute(attribute, false); }, 90);
  };
  device.el.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const direction = KEYBOARD_DIRECTIONS[event.key];
    if (direction) {
      if (event.target === pad.el) return;
      event.preventDefault();
      if (event.repeat) return;
      pad.press(direction);
      steer(direction);
      window.setTimeout(() => pad.release(), 110);
      return;
    }
    if (event.target instanceof HTMLButtonElement && (event.key === 'Enter' || event.key === ' ')) return;
    if (event.key === 'Enter') { event.preventDefault(); flash(startKey); startButton(); }
    else if (event.key === 'z' || event.key === 'k') { flash(aKey); aButton(); }
    else if (event.key === 'x' || event.key === 'j') { flash(bKey); if (state === 'playing') pause(); }
    else if (event.key === 'Shift') { flash(selectKey); selectButton(); }
  });

  document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'playing') pause(); });
  const watcher = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(paint) : null;
  watcher?.observe(canvas);
  if (typeof MutationObserver !== 'undefined') new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'style', 'class'] });

  reset();
  snake = [];
  status();
  mount.append(device.el);
  startClock();
  paint();
  if (document.fonts) void document.fonts.ready.then(paint);
}
