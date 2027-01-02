import { ISSUES } from './data';
import {
  appendToken,
  commitFilters,
  getFreeText,
  matchIssues,
  resolveValue,
  type SearchQuery,
} from './query';

const token = (
  key: 'status' | 'label' | 'assignee' | 'priority' | 'due' | 'author',
  value: string
) => ({ key, value });
const query = (tokens: SearchQuery['tokens'], text = '') => ({ tokens, text });

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 10, 1, 12) });
});

afterEach(() => jest.useRealTimers());

describe('query parsing', () => {
  it('commits valid tokens after a space, including multi-word values', () => {
    expect(commitFilters(query([], 'fix status:in progress label:bug '))).toEqual(
      query([token('status', 'in progress'), token('label', 'bug')], 'fix ')
    );
  });

  it('commits a member by name or username', () => {
    expect(resolveValue('assignee', 'Ada Lovelace')).toBe('ada');
    expect(resolveValue('author', 'grace')).toBe('grace');
    expect(commitFilters(query([], 'author:Ada Lovelace ')).tokens).toEqual([
      token('author', 'ada'),
    ]);
  });

  it('leaves unknown keys and invalid values as plain text', () => {
    expect(commitFilters(query([], 'team:platform status:pending '))).toEqual(
      query([], 'team:platform status:pending ')
    );
    expect(getFreeText('team:platform status:pending ')).toEqual([
      'team:platform',
      'status:pending',
    ]);
  });

  it('ignores a key:value still being typed in live results', () => {
    expect(matchIssues(query([], 'status:closed')).length).toBe(ISSUES.length);
    expect(matchIssues(query([], 'fix status:closed')).map(({ number }) => number)).toEqual([
      801, 806, 810, 813, 816, 819, 822, 825, 826, 828,
    ]);
  });

  it('replaces single-valued filters and keeps distinct repeated values', () => {
    expect(appendToken([token('status', 'open')], token('status', 'closed'))).toEqual([
      token('status', 'closed'),
    ]);
    expect(appendToken([token('label', 'bug')], token('label', 'ui'))).toEqual([
      token('label', 'bug'),
      token('label', 'ui'),
    ]);
    expect(appendToken([token('label', 'bug')], token('label', 'bug'))).toEqual([
      token('label', 'bug'),
    ]);
  });

  it('allows a final complete token to be committed on search', () => {
    expect(commitFilters(query([], 'status:open'), true)).toEqual(
      query([token('status', 'open')], '')
    );
  });
});

describe('issue matching', () => {
  it('uses OR within a key and AND across keys', () => {
    expect(
      matchIssues(
        query([token('label', 'bug'), token('label', 'ui'), token('status', 'open')])
      ).map(({ number }) => number)
    ).toEqual([801, 805, 806, 810, 817, 819, 821, 822, 827, 829]);
  });

  it('matches free-text words against issue titles', () => {
    expect(matchIssues(query([], 'login redirect')).map(({ number }) => number)).toEqual([801]);
  });

  it('matches due dates relative to today and the Monday week boundary', () => {
    expect(matchIssues(query([token('due', 'today')])).map(({ number }) => number)).toEqual([
      802, 816,
    ]);
    expect(
      matchIssues(query([token('due', 'overdue')])).every(
        ({ dueOffset }) => dueOffset !== null && dueOffset < 0
      )
    ).toBe(true);
    expect(
      matchIssues(query([token('due', 'this week')])).every(
        ({ dueOffset }) => dueOffset !== null && dueOffset <= 0
      )
    ).toBe(true);
    expect(
      matchIssues(query([token('due', 'next week')])).some(
        ({ dueOffset }) => dueOffset !== null && dueOffset > 0
      )
    ).toBe(true);
  });

  it('matches unassigned issues with assignee:none', () => {
    expect(matchIssues(query([token('assignee', 'none')])).map(({ number }) => number)).toEqual([
      805, 810, 821, 830,
    ]);
  });
});
