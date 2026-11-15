import { applyBase, h, span } from '../../core/dom.js';
import type { TactoPart } from '../../core/types.js';
import { createKey, KEY_ICONS } from '../key/key.js';

export interface CodeBlockOptions {
  readonly code: string;
  readonly caption?: string;
  readonly label?: string;
  readonly sound?: boolean;
  readonly onCopy?: (code: string) => void;
  readonly className?: string;
}

export type CodeBlockControl = TactoPart & {
  setCode(code: string): void;
};

type CodeToken = 'comment' | 'string' | 'number' | 'keyword' | 'plain';

const KEYWORDS = new Set(['import', 'from', 'export', 'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'new', 'class', 'type', 'interface', 'await', 'async', 'true', 'false', 'null', 'undefined']);
const TOKEN_PATTERN = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#[^\n]*)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_$][\w$]*\b)/g;
const COPIED_MS = 1400;

export function tokenise(code: string): ReadonlyArray<readonly [CodeToken, string]> {
  const tokens: Array<readonly [CodeToken, string]> = [];
  let at = 0;
  for (const match of code.matchAll(TOKEN_PATTERN)) {
    const start = match.index ?? 0;
    if (start > at) tokens.push(['plain', code.slice(at, start)]);
    const kind: CodeToken = match[1] ? 'comment' : match[2] ? 'string' : match[3] ? 'number' : KEYWORDS.has(match[0]) ? 'keyword' : 'plain';
    tokens.push([kind, match[0]]);
    at = start + match[0].length;
  }
  if (at < code.length) tokens.push(['plain', code.slice(at)]);
  return tokens;
}

export function createCodeBlock(options: CodeBlockOptions): CodeBlockControl {
  const lines = h('code', 'tacto-code-block__code');
  const el = h('div');
  applyBase(el, 'tacto-code-block', { className: options.className });
  let code = options.code;
  let timer = 0;
  const copy = createKey({
    variant: 'round', plate: false, size: 34, label: 'Copy code', icon: KEY_ICONS.copy, sound: options.sound,
    onPress: () => {
      options.onCopy?.(code);
      navigator.clipboard?.writeText(code).catch((error: unknown) => { console.warn('tacto-ui: copy failed', error); });
      copy.setIcon(KEY_ICONS.check, 'Copied');
      window.clearTimeout(timer);
      timer = window.setTimeout(() => copy.setIcon(KEY_ICONS.copy, 'Copy code'), COPIED_MS);
    },
  });
  const setCode = (next: string): void => {
    code = next;
    lines.replaceChildren(...tokenise(next).map(([kind, text]) => {
      const part = span('tacto-code-block__token', [text]);
      part.dataset.token = kind;
      return part;
    }));
  };
  setCode(code);
  el.append(
    h('div', 'tacto-code-block__head', undefined, [span('tacto-code-block__caption', [options.caption ?? '']), copy.el]),
    h('pre', 'tacto-code-block__pre', { tabindex: 0, 'aria-label': options.label ?? options.caption ?? 'Code' }, [lines]),
  );
  return { el, setCode, destroy() { window.clearTimeout(timer); copy.destroy(); el.remove(); } };
}
