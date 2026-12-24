import { matchesSearch, parseSearch } from './search';

const MESSAGE = 'Upstream 10.4.2.17 timed out after 3200 ms';
const matches = (text: string, query: string) => matchesSearch(text, parseSearch(query));

describe('matchesSearch', () => {
  it('matches every text when the query is empty', () => {
    expect(matches(MESSAGE, '  ')).toBe(true);
  });

  it('matches a substring regardless of case', () => {
    expect(matches(MESSAGE, 'TIMED OUT')).toBe(true);
  });

  it('matches a word with a missing letter', () => {
    expect(matches(MESSAGE, 'upstram')).toBe(true);
  });

  it('matches a word with swapped letters', () => {
    expect(matches(MESSAGE, 'tiemd')).toBe(true);
  });

  it('matches a word with a wrong letter', () => {
    expect(matches('Payment declined by stripe', 'paymant')).toBe(true);
  });

  it('matches a word that is still being typed with a typo', () => {
    expect(matches('Connection pool usage at 91%', 'conecti')).toBe(true);
  });

  it('matches a request id with one wrong character', () => {
    expect(matches('req-7f3a9c2e1b4d', 'req-7f3a9c2e1b5d')).toBe(true);
  });

  it('does not allow typos in terms shorter than four characters', () => {
    expect(matches('Session refreshed', 'sez')).toBe(false);
  });

  it('does not match a word with too many typos', () => {
    expect(matches(MESSAGE, 'downstream')).toBe(false);
  });

  it('requires every term of the query to match', () => {
    expect(matches(MESSAGE, 'upstream declined')).toBe(false);
  });
});
