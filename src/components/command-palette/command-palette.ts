import { applyBase, h, span } from '../../core/dom.js';
import { trackPressWithin } from '../../core/pointer.js';
import { controlSound } from '../../core/sound/control-sound.js';
import { playTyping } from '../../core/sound/typing.js';
import type { TactoPart } from '../../core/types.js';

export interface Command {
  readonly label: string;
  readonly hint?: string;
  readonly group?: string;
  readonly onRun: () => void;
}

export interface CommandPaletteOptions {
  readonly commands: ReadonlyArray<Command>;
  readonly placeholder?: string;
  readonly empty?: string;
  readonly label?: string;
  readonly hotkey?: boolean;
  readonly sound?: boolean;
  readonly className?: string;
}

export type CommandPaletteControl = TactoPart & {
  readonly isOpen: boolean;
  open(): void;
  close(): void;
};

let paletteCount = 0;

export function createCommandPalette(options: CommandPaletteOptions): CommandPaletteControl {
  paletteCount += 1;
  const listId = `tacto-command-palette-${paletteCount}`;
  const name = options.label ?? 'Commands';
  const field = h('input', 'tacto-command-palette__field', { type: 'text', role: 'combobox', autocomplete: 'off', spellcheck: 'false', 'aria-expanded': 'true', 'aria-controls': listId, 'aria-label': name, placeholder: options.placeholder ?? 'Type a command' });
  const list = h('div', 'tacto-command-palette__list', { role: 'listbox', id: listId, 'aria-label': name });
  const el = h('dialog', undefined, { 'aria-label': name }, [h('div', 'tacto-command-palette__well', undefined, [span('tacto-command-palette__prompt', ['>']), field]), list]);
  applyBase(el, 'tacto-command-palette', { className: options.className });
  const sound = controlSound(options.sound, el);
  let matches: ReadonlyArray<Command> = options.commands;
  let active = 0;
  const draw = (): void => {
    let group = '';
    const rows: HTMLElement[] = [];
    matches.forEach((command, index) => {
      if (command.group && command.group !== group) { group = command.group; rows.push(span('tacto-command-palette__group', [group])); }
      const row = h('div', 'tacto-command-palette__command', { role: 'option', id: `${listId}-${index}`, 'data-index': index, 'aria-selected': index === active }, [span('tacto-command-palette__label', [command.label]), span('tacto-command-palette__hint', [command.hint ?? ''])]);
      rows.push(row);
    });
    list.replaceChildren(...(rows.length ? rows : [span('tacto-command-palette__empty', [options.empty ?? 'No command'])]));
    if (matches[active]) field.setAttribute('aria-activedescendant', `${listId}-${active}`); else field.removeAttribute('aria-activedescendant');
    list.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  };
  const filter = (): void => {
    const typed = field.value.trim().toLowerCase();
    matches = typed ? options.commands.filter((command) => `${command.group ?? ''} ${command.label}`.toLowerCase().includes(typed)) : options.commands;
    active = 0;
    draw();
  };
  const close = (): void => { if (el.open) el.close(); };
  const run = (command: Command | undefined): void => {
    if (!command) return;
    sound.play('tap-up');
    close();
    command.onRun();
  };
  const open = (): void => {
    if (!el.isConnected) document.body.append(el);
    field.value = '';
    filter();
    if (!el.open) el.showModal();
    field.focus();
  };
  const onKey = (event: KeyboardEvent): void => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!matches.length) return;
      active = (active + (event.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length;
      sound.play('grain');
      draw();
      return;
    }
    if (event.key === 'Enter') { event.preventDefault(); sound.play('tap-down'); run(matches[active]); return; }
    playTyping(sound, event);
  };
  const onPick = (event: MouseEvent): void => {
    if (event.target === el) { close(); return; }
    const row = (event.target as Element).closest<HTMLElement>('.tacto-command-palette__command');
    if (row) run(matches[Number(row.dataset.index)]);
  };
  const onHotkey = (event: KeyboardEvent): void => {
    if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey)) return;
    event.preventDefault();
    if (el.open) close(); else open();
  };
  field.addEventListener('input', filter);
  field.addEventListener('keydown', onKey);
  el.addEventListener('click', onPick);
  const stopPressing = trackPressWithin(list, '.tacto-command-palette__command');
  if (options.hotkey) document.addEventListener('keydown', onHotkey);
  return {
    el,
    get isOpen() { return el.open; },
    open,
    close,
    destroy() {
      close();
      stopPressing();
      field.removeEventListener('input', filter);
      field.removeEventListener('keydown', onKey);
      el.removeEventListener('click', onPick);
      document.removeEventListener('keydown', onHotkey);
      el.remove();
    },
  };
}
