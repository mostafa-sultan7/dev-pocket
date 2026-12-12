/**
 * A tiny, dependency-free syntax highlighter. It's not a full parser, but it
 * reliably colours comments, strings, numbers, keywords and function calls
 * for the languages in this app.
 */

export type TokenType = 'comment' | 'string' | 'number' | 'keyword' | 'function' | 'type' | 'operator' | 'plain';

export interface Token {
  type: TokenType;
  text: string;
}

const KEYWORDS: Record<string, string[]> = {
  js: ['const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'of', 'in', 'new', 'class', 'extends', 'implements', 'interface', 'type', 'import', 'export', 'from', 'default', 'async', 'await', 'try', 'catch', 'throw', 'switch', 'case', 'break', 'typeof', 'instanceof', 'true', 'false', 'null', 'undefined', 'this', 'private', 'public', 'readonly', 'keyof', 'as', 'never', 'unknown', 'any', 'void'],
  bash: ['if', 'then', 'else', 'fi', 'for', 'do', 'done', 'case', 'esac', 'echo', 'export', 'sudo', 'cd', 'git', 'docker', 'npm', 'node', 'find', 'grep', 'chmod', 'chown', 'kill', 'ls', 'cat', 'sort', 'uniq', 'head', 'awk', 'ps', 'lsof', 'ss', 'top'],
  sql: ['select', 'from', 'where', 'join', 'left', 'right', 'inner', 'outer', 'on', 'group', 'by', 'order', 'having', 'limit', 'offset', 'insert', 'into', 'values', 'update', 'set', 'delete', 'create', 'index', 'table', 'as', 'and', 'or', 'not', 'null', 'is', 'desc', 'asc', 'over', 'partition', 'explain', 'query', 'plan', 'count', 'sum', 'avg', 'row_number', 'rank', 'like', 'distinct', 'case', 'when', 'then', 'end'],
  http: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD', 'HTTP/1.1', 'HTTP/2'],
  dockerfile: ['FROM', 'AS', 'WORKDIR', 'COPY', 'RUN', 'ENV', 'EXPOSE', 'CMD', 'ENTRYPOINT', 'USER', 'ARG', 'LABEL', 'VOLUME'],
  css: ['display', 'grid', 'flex', 'gap', 'color', 'padding', 'margin', 'font-size', 'min-width', 'min-height', 'align-items', 'justify-content', 'grid-template-columns', 'important'],
  yaml: ['true', 'false', 'null'],
};

function family(lang: string): keyof typeof KEYWORDS | 'text' | 'regex' {
  switch (lang) {
    case 'javascript':
    case 'typescript':
    case 'tsx':
    case 'jsx':
      return 'js';
    case 'bash':
    case 'shell':
      return 'bash';
    case 'sql':
      return 'sql';
    case 'http':
      return 'http';
    case 'dockerfile':
      return 'dockerfile';
    case 'css':
      return 'css';
    case 'yaml':
      return 'yaml';
    case 'regex':
      return 'regex';
    default:
      return 'text';
  }
}

function lineComment(f: string): RegExp | null {
  if (f === 'js' || f === 'css') return /^\/\/[^\n]*|^\/\*[\s\S]*?\*\//;
  if (f === 'bash' || f === 'yaml' || f === 'dockerfile') return /^#[^\n]*/;
  if (f === 'sql') return /^--[^\n]*/;
  return null;
}

/** Splits code into coloured tokens. Concatenating token texts always gives back the original code. */
export function tokenize(code: string, lang: string): Token[] {
  const f = family(lang);
  if (f === 'text' || f === 'regex') return [{ type: 'plain', text: code }];
  const keywords = new Set(f === 'sql' ? KEYWORDS.sql!.map((k) => k.toLowerCase()) : KEYWORDS[f] ?? []);
  const comment = lineComment(f);
  const tokens: Token[] = [];
  let i = 0;
  const push = (type: TokenType, text: string) => {
    const last = tokens[tokens.length - 1];
    if (last && last.type === type && type === 'plain') last.text += text;
    else tokens.push({ type, text });
  };
  while (i < code.length) {
    const rest = code.slice(i);
    let m: RegExpExecArray | null = null;
    // Bash comments must start at a word boundary (not inside URLs like a#b).
    if (comment && (m = comment.exec(rest)) && (f !== 'bash' || i === 0 || /\s/.test(code[i - 1]!))) {
      push('comment', m[0]);
      i += m[0].length;
      continue;
    }
    if ((m = /^(?:"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)/.exec(rest))) {
      push('string', m[0]);
      i += m[0].length;
      continue;
    }
    if ((m = /^\d+(?:\.\d+)?(?:px|ms|s|rem|em|vw|vh|dvh|fr|%)?\b/.exec(rest)) && (i === 0 || !/[\w$]/.test(code[i - 1]!))) {
      push('number', m[0]);
      i += m[0].length;
      continue;
    }
    if ((m = /^[A-Za-z_$][\w$-]*(?:\/\d\.\d)?/.exec(rest))) {
      const word = f === 'css' || f === 'bash' ? m[0] : m[0].replace(/-.*$/, '');
      const lookup = f === 'sql' ? word.toLowerCase() : word;
      const next = code[i + word.length];
      if (keywords.has(lookup)) push('keyword', word);
      else if (f === 'js' && next === '(') push('function', word);
      else if (f === 'js' && /^[A-Z]/.test(word)) push('type', word);
      else push('plain', word);
      i += word.length;
      continue;
    }
    if ((m = /^(?:=>|===|!==|==|!=|<=|>=|&&|\|\||\?\?|[=+\-*/%<>!?:|&])/.exec(rest)) && f === 'js') {
      push('operator', m[0]);
      i += m[0].length;
      continue;
    }
    push('plain', code[i]!);
    i += 1;
  }
  return tokens;
}

/** Splits tokens into lines (for line numbers) without losing any text. */
export function toLines(tokens: readonly Token[]): Token[][] {
  const lines: Token[][] = [[]];
  for (const t of tokens) {
    const parts = t.text.split('\n');
    parts.forEach((p, idx) => {
      if (idx > 0) lines.push([]);
      if (p) lines[lines.length - 1]!.push({ type: t.type, text: p });
    });
  }
  return lines;
}
