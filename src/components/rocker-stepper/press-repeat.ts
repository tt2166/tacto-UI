export interface PressRepeat {
  stop(): void;
  destroy(): void;
}

export interface PressRepeatOptions {
  readonly isDisabled: () => boolean;
  readonly step: (repeated: boolean) => void;
  readonly onPress?: () => void;
  readonly onRelease?: () => void;
  readonly delayMs?: number;
  readonly everyMs?: number;
}

const ACTIVATION_KEYS = new Set([' ', 'Enter']);

export function pressRepeat(button: HTMLButtonElement, options: PressRepeatOptions): PressRepeat {
  const delayMs = options.delayMs ?? 420;
  const everyMs = options.everyMs ?? 90;
  let delayTimer = 0;
  let repeatTimer = 0;

  const stop = (): void => {
    const wasPressed = button.dataset.state === 'pressed';
    window.clearTimeout(delayTimer);
    window.clearInterval(repeatTimer);
    delayTimer = 0;
    repeatTimer = 0;
    button.dataset.state = 'idle';
    if (wasPressed) options.onRelease?.();
  };
  const start = (): void => {
    if (options.isDisabled()) return;
    stop();
    button.dataset.state = 'pressed';
    options.onPress?.();
    options.step(false);
    delayTimer = window.setTimeout(() => { repeatTimer = window.setInterval(() => options.step(true), everyMs); }, delayMs);
  };
  const onPointerDown = (event: PointerEvent): void => {
    if (event.button !== 0) return;
    event.preventDefault();
    start();
    try { button.setPointerCapture(event.pointerId); } catch (error) { console.warn('tacto-ui: pointer capture failed', error); }
  };
  const onKeyDown = (event: KeyboardEvent): void => {
    if (!ACTIVATION_KEYS.has(event.key) || event.repeat) return;
    event.preventDefault();
    start();
  };
  const onKeyUp = (event: KeyboardEvent): void => { if (ACTIVATION_KEYS.has(event.key)) stop(); };
  const stopEvents = ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'] as const;

  button.dataset.state = 'idle';
  button.addEventListener('pointerdown', onPointerDown);
  button.addEventListener('keydown', onKeyDown);
  button.addEventListener('keyup', onKeyUp);
  stopEvents.forEach((name) => button.addEventListener(name, stop));
  window.addEventListener('blur', stop);

  return {
    stop,
    destroy() {
      stop();
      button.removeEventListener('pointerdown', onPointerDown);
      button.removeEventListener('keydown', onKeyDown);
      button.removeEventListener('keyup', onKeyUp);
      stopEvents.forEach((name) => button.removeEventListener(name, stop));
      window.removeEventListener('blur', stop);
    },
  };
}
