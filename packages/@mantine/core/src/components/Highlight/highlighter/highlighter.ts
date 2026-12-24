function escapeRegex(value: string) {
  return value.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&');
}

export function foldAccents(text: string, map?: number[]): string {
  let folded = '';
  let offset = 0;
  for (const character of text) {
    const part = character
      .normalize('NFD')
      .replace(/(?=\p{M})[\p{Diacritic}\p{Script=Inherited}\p{Script=Arabic}]/gu, '');
    folded += part;
    if (map) {
      for (let i = 0; i < part.length; i += 1) {
        map.push(offset);
      }
    }
    offset += character.length;
  }
  map?.push(text.length);
  return folded;
}

function getAccentInsensitiveChunks(
  value: string,
  re: RegExp,
  getAlternatives: () => RegExp[]
): HighlightChunk[] {
  const map: number[] = [];
  const folded = foldAccents(value, map);
  const isBoundary = (index: number) => map[index] !== map[index - 1];
  const chunks: HighlightChunk[] = [];
  let lastOrigEnd = 0;
  let match: RegExpExecArray | null;
  let alternatives: RegExp[] | undefined;

  while ((match = re.exec(folded)) !== null) {
    const foldedStart = match.index;
    if (isBoundary(foldedStart) && !isBoundary(re.lastIndex)) {
      alternatives ??= getAlternatives();
      const alternative = alternatives.find((term) => {
        term.lastIndex = foldedStart;
        return term.test(folded) && isBoundary(term.lastIndex);
      });
      if (alternative) {
        re.lastIndex = alternative.lastIndex;
      }
    }

    if (!isBoundary(foldedStart) || !isBoundary(re.lastIndex)) {
      re.lastIndex = foldedStart + 1;
      while (!isBoundary(re.lastIndex)) {
        re.lastIndex += 1;
      }
      continue;
    }

    const origStart = map[foldedStart];
    const origEnd = map[re.lastIndex];

    if (origStart > lastOrigEnd) {
      chunks.push({ chunk: value.slice(lastOrigEnd, origStart), highlighted: false });
    }
    chunks.push({ chunk: value.slice(origStart, origEnd), highlighted: true });
    lastOrigEnd = origEnd;
  }

  if (lastOrigEnd < value.length) {
    chunks.push({ chunk: value.slice(lastOrigEnd), highlighted: false });
  }

  return chunks.filter(({ chunk }) => chunk);
}

export interface HighlightChunk {
  chunk: string;
  highlighted: boolean;
  color?: string;
}

export interface HighlighterOptions {
  wholeWord?: boolean;
  caseInsensitive?: boolean;
  accentInsensitive?: boolean;
}

export function highlighter(
  value: string,
  _highlight: string | string[],
  options: HighlighterOptions = {}
): HighlightChunk[] {
  if (_highlight == null) {
    return [{ chunk: value, highlighted: false }];
  }

  const { wholeWord = false, caseInsensitive = true, accentInsensitive = true } = options;

  const terms = (Array.isArray(_highlight) ? _highlight : [_highlight])
    .map((term) => (accentInsensitive ? foldAccents(term) : term).trim())
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)
    .map(escapeRegex);

  if (!terms.length) {
    return [{ chunk: value, highlighted: false }];
  }

  const pattern = (matcher: string) =>
    wholeWord ? `(?<![\\p{L}\\p{N}_]\\p{M}*)(${matcher})(?![\\p{L}\\p{M}\\p{N}_])` : `(${matcher})`;
  const flags = `${caseInsensitive ? 'i' : ''}${wholeWord ? 'u' : ''}`;
  const re = new RegExp(pattern(terms.join('|')), `g${flags}`);

  if (accentInsensitive) {
    return getAccentInsensitiveChunks(value, re, () =>
      terms.map((term) => new RegExp(pattern(term), `y${flags}`))
    );
  }

  return value
    .split(re)
    .map((part, index) => ({ chunk: part, highlighted: index % 2 === 1 }))
    .filter(({ chunk }) => chunk);
}
