import { createCore, exposeControl } from '../../core/control.js';
import { applyBase, h, span } from '../../core/dom.js';
import { focusQuietly } from '../../core/focus.js';
import { trackPress } from '../../core/pointer.js';
import { controlSound } from '../../core/sound/control-sound.js';
import type { ChangeSource, ControlOptions, TactoControl } from '../../core/types.js';

export interface NavbarItem {
  readonly value: string;
  readonly label: string;
}

export interface NavbarOptions extends ControlOptions<string> {
  readonly brand: string;
  readonly items: ReadonlyArray<NavbarItem>;
  readonly actions?: ReadonlyArray<HTMLElement>;
}

export type NavbarControl = TactoControl<string>;

export function createNavbar(options: NavbarOptions): NavbarControl {
  const items = options.items;
  if (!items.length) throw new Error('tacto-ui: createNavbar needs at least one item');
  const known = (value: string): string => (items.some((item) => item.value === value) ? value : items[0]!.value);
  const links = items.map((item) => h('button', 'tacto-navbar__link', { type: 'button', 'data-value': item.value }, [span('tacto-navbar__lamp'), span('tacto-navbar__text', [item.label])]));
  const el = h('nav', undefined, undefined, [span('tacto-navbar__brand', [options.brand]), h('div', 'tacto-navbar__links', undefined, links), h('div', 'tacto-navbar__actions', undefined, options.actions ?? [])]);
  applyBase(el, 'tacto-navbar', { label: options.label ?? options.brand, className: options.className });
  const core = createCore<string>(el, known(options.value ?? items[0]!.value), options.onChange);
  const sound = controlSound(options.sound, el);
  const render = (): void => {
    links.forEach((link) => {
      const current = link.dataset.value === core.value;
      link.dataset.state = current ? 'on' : 'off';
      if (current) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
    });
  };
  const go = (value: string, source: ChangeSource): void => {
    if (core.disabled) return;
    sound.play('tap-up');
    if (value === core.value) return;
    core.value = value;
    render();
    core.emit(source, true);
  };
  const linkOf = (event: Event): HTMLButtonElement | null => (event.target as Element).closest<HTMLButtonElement>('.tacto-navbar__link');
  const onPointerDown = (event: PointerEvent): void => {
    const link = linkOf(event);
    if (!link) return;
    event.preventDefault();
    focusQuietly(link);
  };
  const onClick = (event: MouseEvent): void => {
    const link = linkOf(event);
    if (link?.dataset.value) go(link.dataset.value, event.detail === 0 ? 'keyboard' : 'pointer');
  };
  const trackers = links.map((link) => trackPress(link, (pressed) => { if (pressed && !core.disabled) sound.play('tap-down'); }));
  el.addEventListener('pointerdown', onPointerDown);
  el.addEventListener('click', onClick);
  core.addCleanup(() => {
    trackers.forEach((stop) => stop());
    el.removeEventListener('pointerdown', onPointerDown);
    el.removeEventListener('click', onClick);
  });
  render();
  const control = exposeControl({ el, core, render, normalise: known, applyDisabled: (disabled) => { el.removeAttribute('tabindex'); links.forEach((link) => { link.disabled = disabled; }); } });
  if (options.disabled) control.setDisabled(true);
  return control;
}
