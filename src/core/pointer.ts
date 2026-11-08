export interface DragHandlers {
  readonly canStart?: (event: PointerEvent) => boolean;
  readonly start?: (event: PointerEvent) => void;
  readonly move?: (event: PointerEvent) => void;
  readonly end?: (event: PointerEvent | null) => void;
}

export function onDrag(el: HTMLElement | SVGElement, handlers: DragHandlers): () => void {
  let activeId: number | null = null;
  const down = (event: PointerEvent): void => {
    if (event.button > 0 || activeId !== null) return;
    if (handlers.canStart && !handlers.canStart(event)) return;
    activeId = event.pointerId;
    try { el.setPointerCapture(event.pointerId); } catch (error) { reportPointerError(error); }
    handlers.start?.(event);
  };
  const move = (event: PointerEvent): void => {
    if (event.pointerId !== activeId) return;
    if (event.buttons === 0 && event.pointerType === 'mouse') { finish(event); return; }
    handlers.move?.(event);
  };
  const finish = (event: PointerEvent | null): void => {
    if (activeId === null) return;
    activeId = null;
    handlers.end?.(event);
  };
  const up = (event: PointerEvent): void => { if (event.pointerId === activeId) finish(event); };
  const lost = (event: PointerEvent): void => { if (event.pointerId === activeId) finish(event); };
  el.addEventListener('pointerdown', down as EventListener);
  el.addEventListener('pointermove', move as EventListener);
  el.addEventListener('pointerup', up as EventListener);
  el.addEventListener('pointercancel', up as EventListener);
  el.addEventListener('lostpointercapture', lost as EventListener);
  return () => {
    el.removeEventListener('pointerdown', down as EventListener);
    el.removeEventListener('pointermove', move as EventListener);
    el.removeEventListener('pointerup', up as EventListener);
    el.removeEventListener('pointercancel', up as EventListener);
    el.removeEventListener('lostpointercapture', lost as EventListener);
  };
}

export function angleFromCentre(el: Element, event: PointerEvent): number {
  const box = el.getBoundingClientRect();
  return (Math.atan2(event.clientY - (box.top + box.height / 2), event.clientX - (box.left + box.width / 2)) * 180) / Math.PI;
}

export function distanceFromCentre(el: Element, event: PointerEvent): number {
  const box = el.getBoundingClientRect();
  return Math.hypot(event.clientX - (box.left + box.width / 2), event.clientY - (box.top + box.height / 2));
}

export function holdToRepeat(button: HTMLElement, step: (fast: boolean) => void, delayMs = 380, everyMs = 70): () => void {
  let delayTimer = 0;
  let repeatTimer = 0;
  const stop = (): void => { window.clearTimeout(delayTimer); window.clearInterval(repeatTimer); button.dataset.state = button.dataset.state === 'pressed' ? 'idle' : button.dataset.state ?? 'idle'; };
  const start = (event: PointerEvent): void => {
    if (event.button > 0) return;
    event.preventDefault();
    button.dataset.state = 'pressed';
    step(event.shiftKey);
    delayTimer = window.setTimeout(() => { repeatTimer = window.setInterval(() => step(event.shiftKey), everyMs); }, delayMs);
  };
  button.addEventListener('pointerdown', start);
  button.addEventListener('pointerup', stop);
  button.addEventListener('pointerleave', stop);
  button.addEventListener('pointercancel', stop);
  return () => {
    stop();
    button.removeEventListener('pointerdown', start);
    button.removeEventListener('pointerup', stop);
    button.removeEventListener('pointerleave', stop);
    button.removeEventListener('pointercancel', stop);
  };
}

function reportPointerError(error: unknown): void {
  if (typeof console !== 'undefined') console.warn('tacto-ui: pointer capture failed', error);
}
