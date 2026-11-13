import { watchInputMode } from './focus.js';
import { CHANGE_EVENT, type ChangeDetail, type ChangeHandler, type ChangeSource, type SetOptions, type TactoControl } from './types.js';

export interface ControlCore<V> {
  value: V;
  disabled: boolean;
  emit(source: ChangeSource, committed: boolean): void;
  subscribe(handler: ChangeHandler<V>): () => void;
  addCleanup(cleanup: () => void): void;
  cleanup(): void;
}

export function createCore<V>(el: HTMLElement, initial: V, onChange?: ChangeHandler<V>): ControlCore<V> {
  watchInputMode();
  const handlers = new Set<ChangeHandler<V>>();
  const cleanups: Array<() => void> = [];
  if (onChange) handlers.add(onChange);
  const core: ControlCore<V> = {
    value: initial,
    disabled: false,
    emit(source, committed) {
      const detail: ChangeDetail<V> = { value: core.value, source, committed };
      handlers.forEach((handler) => handler(core.value, detail));
      el.dispatchEvent(new CustomEvent<ChangeDetail<V>>(CHANGE_EVENT, { detail, bubbles: true }));
    },
    subscribe(handler) {
      handlers.add(handler);
      return () => handlers.delete(handler);
    },
    addCleanup(cleanup) { cleanups.push(cleanup); },
    cleanup() {
      cleanups.splice(0).forEach((cleanup) => cleanup());
      handlers.clear();
    },
  };
  return core;
}

export interface ControlParts<V> {
  readonly el: HTMLElement;
  readonly core: ControlCore<V>;
  readonly render: (options: SetOptions) => void;
  readonly normalise: (value: V) => V;
  readonly applyDisabled?: (disabled: boolean) => void;
}

export function exposeControl<V, Extra extends object = object>(parts: ControlParts<V>, extra?: Extra): TactoControl<V> & Extra {
  const { el, core, render, normalise } = parts;
  const control: TactoControl<V> = {
    el,
    get value() { return core.value; },
    set(value, options = {}) {
      core.value = normalise(value);
      render(options);
      if (!options.silent) core.emit('api', true);
    },
    setDisabled(disabled) {
      core.disabled = disabled;
      el.toggleAttribute('data-disabled', disabled);
      el.setAttribute('aria-disabled', String(disabled));
      if ('disabled' in el) (el as HTMLButtonElement).disabled = disabled;
      else el.tabIndex = disabled ? -1 : 0;
      parts.applyDisabled?.(disabled);
    },
    onChange: (handler) => core.subscribe(handler),
    destroy() {
      core.cleanup();
      el.remove();
    },
  };
  return Object.assign(control, extra ?? ({} as Extra));
}
