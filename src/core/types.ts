export type ChangeSource = 'pointer' | 'keyboard' | 'wheel' | 'api';

export interface ChangeDetail<V> {
  readonly value: V;
  readonly source: ChangeSource;
  readonly committed: boolean;
}

export type ChangeHandler<V> = (value: V, detail: ChangeDetail<V>) => void;

export interface SetOptions {
  readonly silent?: boolean;
  readonly animate?: boolean;
}

export interface ControlOptions<V> {
  readonly value?: V;
  readonly label?: string;
  readonly disabled?: boolean;
  readonly className?: string;
  readonly onChange?: ChangeHandler<V>;
  readonly sound?: boolean;
}

export interface TactoControl<V> {
  readonly el: HTMLElement;
  readonly value: V;
  set(value: V, options?: SetOptions): void;
  setDisabled(disabled: boolean): void;
  onChange(handler: ChangeHandler<V>): () => void;
  destroy(): void;
}

export type TactoTone = 1 | 2 | 3 | 4 | 5;

export interface TactoPart {
  readonly el: HTMLElement;
  destroy(): void;
}

export type TactoChangeEvent<V = unknown> = CustomEvent<ChangeDetail<V>>;

export const CHANGE_EVENT = 'tacto-change';
