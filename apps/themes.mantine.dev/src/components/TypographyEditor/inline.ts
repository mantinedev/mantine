export type InlineToken =
  | { type: 'text'; text: string }
  | { type: 'strong'; text: string }
  | { type: 'em'; text: string }
  | { type: 'code'; text: string }
  | { type: 'mark'; text: string }
  | { type: 'kbd'; text: string }
  | { type: 'link'; text: string; href: string };

const INLINE_SOURCE =
  '\\*\\*[^*]+\\*\\*|_[^_]+_|`[^`]+`|==[^=]+==|\\[\\[[^\\]]+\\]\\]|\\[[^\\]]+\\]\\([^)]+\\)';
const INLINE_SPLIT = new RegExp(`(${INLINE_SOURCE})`, 'g');
const INLINE_TOKEN = new RegExp(`^(?:${INLINE_SOURCE})$`);

function parseToken(raw: string): InlineToken {
  if (raw.startsWith('**')) {
    return { type: 'strong', text: raw.slice(2, -2) };
  }
  if (raw.startsWith('`')) {
    return { type: 'code', text: raw.slice(1, -1) };
  }
  if (raw.startsWith('==')) {
    return { type: 'mark', text: raw.slice(2, -2) };
  }
  if (raw.startsWith('[[')) {
    return { type: 'kbd', text: raw.slice(2, -2) };
  }
  if (raw.startsWith('[')) {
    const match = raw.match(/^\[([^\]]+)\]\(([^)]+)\)$/)!;
    return { type: 'link', text: match[1], href: match[2] };
  }
  return { type: 'em', text: raw.slice(1, -1) };
}

export function parseInline(text: string): InlineToken[] {
  return text
    .split(INLINE_SPLIT)
    .filter(Boolean)
    .map((part) => (INLINE_TOKEN.test(part) ? parseToken(part) : { type: 'text', text: part }));
}
