import { isNotEmptyHTML } from './is-not-empty-html';

describe('@mantine/form/isNotEmptyHTML', () => {
  it('correctly handles strings', () => {
    const validator = isNotEmptyHTML('test-error');

    expect(validator('<div>test-input</div>')).toBe(null);
    expect(validator('test-input')).toBe(null);

    expect(validator('')).toBe('test-error');
    expect(validator(' ')).toBe('test-error');
    expect(validator('<div></div>')).toBe('test-error');
    expect(validator('<div> </div>')).toBe('test-error');
    expect(validator('<div><b><i></b></i></div>')).toBe('test-error');
  });

  it.each(['&nbsp;&nbsp;', '&NonBreakingSpace;', '&#160;', '&#0160;', '&#xA0;', '&#X00a0;'])(
    'treats %s as whitespace in rich text',
    (space) => {
      const validator = isNotEmptyHTML('Required');
      expect(validator(`<p>${space} <strong>${space}</strong></p>`)).toBe('Required');
      expect(validator(`<p>${space}text${space}</p>`)).toBeNull();
    }
  );

  it.each(['&NBSP;', '&amp;nbsp;', '&nb<b>sp;</b>', '&#1600;', '&#xA01;'])(
    'preserves visible content in %s',
    (text) => {
      expect(isNotEmptyHTML()(`<p>${text}</p>`)).toBeNull();
    }
  );

  it('returns error if value is not a string', () => {
    const validator = isNotEmptyHTML('test-error');
    expect(validator(null)).toBe('test-error');
    expect(validator(undefined)).toBe('test-error');
    expect(validator(false)).toBe('test-error');
    expect(validator([])).toBe('test-error');
    expect(validator({})).toBe('test-error');
  });
});
