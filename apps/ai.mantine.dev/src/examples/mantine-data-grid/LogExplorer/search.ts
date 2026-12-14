import { rankItem } from '@tanstack/match-sorter-utils';
import type { DataGridFilterFn } from '@mantine/data-grid';
import type { LogEntry } from './log-data';

interface SearchTerm {
  term: string;
  maxTypos: number;
  /** Results per word: the same words repeat across thousands of entries */
  matches: Map<string, boolean>;
}

export interface SearchQuery {
  text: string;
  terms: SearchTerm[];
}

/** Longer terms tolerate more typos; terms shorter than 4 characters must match exactly */
function getMaxTypos(term: string) {
  if (term.length < 4) {
    return 0;
  }
  return term.length < 8 ? 1 : 2;
}

// Terms are reused between queries: typing "connection pool" after "connection" or changing
// a column filter keeps the word results computed for "connection"
const termCache = new Map<string, SearchTerm>();
const MAX_CACHED_TERMS = 32;

function getSearchTerm(term: string) {
  let searchTerm = termCache.get(term);
  if (!searchTerm) {
    if (termCache.size >= MAX_CACHED_TERMS) {
      termCache.delete(termCache.keys().next().value!);
    }
    searchTerm = { term, maxTypos: getMaxTypos(term), matches: new Map() };
    termCache.set(term, searchTerm);
  }
  return searchTerm;
}

export function parseSearch(value: unknown): SearchQuery {
  const text = (typeof value === 'string' ? value : '').trim().toLowerCase();
  return { text, terms: text.split(/\s+/).filter(Boolean).map(getSearchTerm) };
}

interface IndexedText {
  lower: string;
  words: string[];
}

const textCache = new Map<string, IndexedText>();

/** Lowercased text and its words: whole tokens (`req-7f3a9c2e1b4d`) and their parts split on `-` and `_` */
function indexText(value: string) {
  let indexed = textCache.get(value);
  if (!indexed) {
    const lower = value.toLowerCase();
    const tokens = lower.split(/[^a-z0-9_-]+/).filter(Boolean);
    const parts = tokens.flatMap((token) => token.split(/[-_]+/));
    indexed = { lower, words: [...new Set([...tokens, ...parts])].filter(Boolean) };
    textCache.set(value, indexed);
  }
  return indexed;
}

const charCounts = new Int32Array(128);

/** Number of characters of `term` that do not occur in the first `length` characters of `word` */
function countMissingChars(term: string, word: string, length: number) {
  for (let index = 0; index < length; index += 1) {
    charCounts[word.charCodeAt(index) & 127] += 1;
  }
  let missing = 0;
  for (let index = 0; index < term.length; index += 1) {
    const code = term.charCodeAt(index) & 127;
    if (charCounts[code] > 0) {
      charCounts[code] -= 1;
    } else {
      missing += 1;
    }
  }
  for (let index = 0; index < length; index += 1) {
    charCounts[word.charCodeAt(index) & 127] = 0;
  }
  return missing;
}

let rows = [new Int32Array(64), new Int32Array(64), new Int32Array(64)];

/**
 * Edit distance (with transpositions) between `term` and the closest prefix of `word`,
 * so that both a whole word and a word that is still being typed match.
 * Returns `maxTypos + 1` as soon as the distance cannot stay within `maxTypos`.
 */
export function prefixDistance(term: string, word: string, maxTypos: number) {
  const m = term.length;
  const n = Math.min(word.length, m + maxTypos);
  // Every typo accounts for at most one character of the term that is missing from the word
  if (n < m - maxTypos || countMissingChars(term, word, n) > maxTypos) {
    return maxTypos + 1;
  }
  if (n + 1 > rows[0].length) {
    rows = rows.map(() => new Int32Array(n + 1));
  }

  let previousPrevious = rows[0];
  let previous = rows[1];
  let current = rows[2];
  for (let j = 0; j <= n; j += 1) {
    previous[j] = j;
  }

  for (let i = 1; i <= m; i += 1) {
    current[0] = i;
    let rowMin = i;
    for (let j = 1; j <= n; j += 1) {
      const cost = term.charCodeAt(i - 1) === word.charCodeAt(j - 1) ? 0 : 1;
      let value = previous[j - 1] + cost;
      if (previous[j] + 1 < value) {
        value = previous[j] + 1;
      }
      if (current[j - 1] + 1 < value) {
        value = current[j - 1] + 1;
      }
      if (
        i > 1 &&
        j > 1 &&
        previousPrevious[j - 2] + 1 < value &&
        term.charCodeAt(i - 1) === word.charCodeAt(j - 2) &&
        term.charCodeAt(i - 2) === word.charCodeAt(j - 1)
      ) {
        value = previousPrevious[j - 2] + 1;
      }
      current[j] = value;
      if (value < rowMin) {
        rowMin = value;
      }
    }
    if (rowMin > maxTypos) {
      return maxTypos + 1;
    }
    const recycled = previousPrevious;
    previousPrevious = previous;
    previous = current;
    current = recycled;
  }

  let best = maxTypos + 1;
  for (let j = Math.max(0, m - maxTypos); j <= n; j += 1) {
    best = Math.min(best, previous[j]);
  }
  return best;
}

function matchesWord(searchTerm: SearchTerm, word: string) {
  let result = searchTerm.matches.get(word);
  if (result === undefined) {
    result = prefixDistance(searchTerm.term, word, searchTerm.maxTypos) <= searchTerm.maxTypos;
    searchTerm.matches.set(word, result);
  }
  return result;
}

export function matchesSearch(value: string, query: SearchQuery) {
  if (!query.text) {
    return true;
  }
  const { lower, words } = indexText(value);
  if (lower.includes(query.text)) {
    return true;
  }
  return query.terms.every(
    (searchTerm) =>
      lower.includes(searchTerm.term) ||
      (searchTerm.maxTypos > 0 && words.some((word) => matchesWord(searchTerm, word)))
  );
}

/** Global filter of the log grid: every search term must appear in the cell, allowing small typos */
export const typoTolerantFilter: DataGridFilterFn<LogEntry> = (row, columnId, query: SearchQuery) =>
  matchesSearch(String(row.getValue(columnId) ?? ''), query) ||
  rankItem(String(row.getValue(columnId) ?? ''), query.text).passed;

typoTolerantFilter.resolveFilterValue = (value) => parseSearch(value);
typoTolerantFilter.autoRemove = (value) => typeof value !== 'string' || !value.trim();
