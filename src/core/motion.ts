export const easeInOutCubic = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3);

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export interface Tween {
  cancel(): void;
  readonly running: boolean;
}

export function tween(from: number, to: number, durationMs: number, onFrame: (value: number) => void, ease: (t: number) => number = easeInOutCubic, onDone?: () => void): Tween {
  let frame = 0;
  let running = true;
  if (durationMs <= 0 || prefersReducedMotion()) {
    onFrame(to);
    running = false;
    onDone?.();
    return { cancel: () => undefined, get running() { return false; } };
  }
  const startedAt = performance.now();
  const step = (now: number): void => {
    const progress = Math.min(1, (now - startedAt) / durationMs);
    onFrame(from + (to - from) * ease(progress));
    if (progress < 1) frame = requestAnimationFrame(step);
    else { running = false; onDone?.(); }
  };
  frame = requestAnimationFrame(step);
  return {
    cancel: () => { cancelAnimationFrame(frame); running = false; },
    get running() { return running; },
  };
}
