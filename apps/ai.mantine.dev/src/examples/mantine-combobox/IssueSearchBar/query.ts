import { addDays, FILTER_KEYS, ISSUES, LABELS, MEMBERS, type FilterKey, type Issue } from './data';

export interface FilterToken {
  key: FilterKey;
  value: string;
}

export interface SearchQuery {
  tokens: FilterToken[];
  text: string;
}

const STATUSES = ['open', 'in progress', 'closed'];
const PRIORITIES = ['urgent', 'high', 'medium', 'low'];
const DUE_VALUES = ['today', 'this week', 'next week', 'overdue', 'none'];
const SINGLE_KEYS: FilterKey[] = ['status', 'priority', 'due', 'author'];

export function isFilterKey(value: string): value is FilterKey {
  return FILTER_KEYS.some(({ key }) => key === value);
}

export function getValues(key: FilterKey) {
  switch (key) {
    case 'status':
      return STATUSES;
    case 'priority':
      return PRIORITIES;
    case 'due':
      return DUE_VALUES;
    case 'label':
      return LABELS.map((label) => label.name);
    case 'author':
      return MEMBERS.map((member) => member.username);
    case 'assignee':
      return [...MEMBERS.map((member) => member.username), 'none'];
  }
}

export function resolveValue(key: FilterKey, input: string) {
  const value = input.trim().toLowerCase();
  if (key === 'author' || key === 'assignee') {
    return (
      MEMBERS.find((member) => member.username === value || member.name.toLowerCase() === value)
        ?.username ?? (key === 'assignee' && value === 'none' ? 'none' : null)
    );
  }
  return getValues(key).find((option) => option === value) ?? null;
}

export function appendToken(tokens: FilterToken[], token: FilterToken) {
  if (SINGLE_KEYS.includes(token.key)) {
    return [...tokens.filter(({ key }) => key !== token.key), token];
  }
  return tokens.some(({ key, value }) => key === token.key && value === token.value)
    ? tokens
    : [...tokens, token];
}

export function commitFilters(query: SearchQuery, includeFinal = false): SearchQuery {
  const extracted: FilterToken[] = [];
  let remaining = query.text;
  const matches = [...remaining.matchAll(/(^|\s)([a-z]+):/gi)].reverse();

  for (const match of matches) {
    const key = match[2].toLowerCase();
    if (!isFilterKey(key)) {
      continue;
    }
    const valueStart = match.index! + match[0].length;
    const after = remaining.slice(valueStart);
    const candidates = [
      ...getValues(key),
      ...(key === 'author' || key === 'assignee' ? MEMBERS.map((member) => member.name) : []),
    ].sort((a, b) => b.length - a.length);
    const candidate = candidates.find((value) => {
      if (!after.toLowerCase().startsWith(value.toLowerCase())) {
        return false;
      }
      const next = after[value.length];
      if ((key === 'author' || key === 'assignee') && /^[A-Z]/.test(after)) {
        const matchingName = MEMBERS.find((member) =>
          member.name.toLowerCase().startsWith(after.trim().toLowerCase())
        );
        if (matchingName && value === matchingName.username) {
          return false;
        }
      }
      return next === undefined ? includeFinal : /\s/.test(next);
    });
    if (!candidate) {
      continue;
    }
    const value = resolveValue(key, candidate);
    if (!value) {
      continue;
    }
    const end = valueStart + candidate.length;
    extracted.unshift({ key, value });
    remaining = `${remaining.slice(0, match.index!)}${remaining.slice(end)}`;
  }

  if (extracted.length === 0) {
    return query;
  }
  const tokens = extracted.reduce(appendToken, query.tokens);
  const text = remaining.replace(/\s+/g, ' ').trim();
  return {
    tokens,
    text: text && tokens !== query.tokens && query.text.endsWith(' ') ? `${text} ` : text,
  };
}

export function getContext(text: string): { key: FilterKey; value: string; start: number } | null {
  if (/\s$/.test(text)) {
    return null;
  }
  const match = [...text.matchAll(/(^|\s)([a-z]+):/gi)].at(-1);
  if (!match || !isFilterKey(match[2].toLowerCase())) {
    return null;
  }
  return {
    key: match[2].toLowerCase() as FilterKey,
    value: text.slice(match.index! + match[0].length),
    start: match.index! + match[1].length,
  };
}

export function getFreeText(text: string) {
  const context = getContext(text);
  const free = context ? text.slice(0, context.start) : text;
  return free.trim().toLowerCase().split(/\s+/).filter(Boolean);
}

export function matchIssues(query: SearchQuery, today = new Date()) {
  const words = getFreeText(query.text);
  const tokensByKey = new Map<FilterKey, string[]>();
  query.tokens.forEach(({ key, value }) =>
    tokensByKey.set(key, [...(tokensByKey.get(key) ?? []), value])
  );

  const startOfWeek = addDays(today, -((today.getDay() + 6) % 7));
  const nextWeek = addDays(startOfWeek, 7);
  const followingWeek = addDays(nextWeek, 7);
  const currentDay = addDays(today, 0).getTime();

  const matchesDue = (issue: Issue, value: string) => {
    const due = issue.dueOffset === null ? null : addDays(today, issue.dueOffset).getTime();
    if (value === 'none') {
      return due === null;
    }
    if (due === null) {
      return false;
    }
    if (value === 'today') {
      return due === currentDay;
    }
    if (value === 'overdue') {
      return due < currentDay;
    }
    if (value === 'this week') {
      return due >= startOfWeek.getTime() && due < nextWeek.getTime();
    }
    return due >= nextWeek.getTime() && due < followingWeek.getTime();
  };

  return ISSUES.filter(
    (issue) =>
      words.every((word) => issue.title.toLowerCase().includes(word)) &&
      [...tokensByKey].every(([key, values]) =>
        values.some((value) => {
          switch (key) {
            case 'status':
              return issue.status === value;
            case 'priority':
              return issue.priority === value;
            case 'author':
              return issue.author === value;
            case 'assignee':
              return value === 'none'
                ? issue.assignees.length === 0
                : issue.assignees.includes(value);
            case 'label':
              return issue.labels.includes(value);
            case 'due':
              return matchesDue(issue, value);
          }
          return false;
        })
      )
  );
}

export function serializeQuery(query: SearchQuery) {
  return [
    ...query.tokens.map(({ key, value }) => `${key}:${value.includes(' ') ? `"${value}"` : value}`),
    query.text.trim(),
  ]
    .filter(Boolean)
    .join(' ');
}
