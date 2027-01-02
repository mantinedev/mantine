import { getFirstIndex, getNextIndex, getPreviousIndex } from './get-index';

function getOptions(totalOptionsCount = 5, disabled: number[] = []) {
  return { totalOptionsCount, isOptionDisabled: (index: number) => disabled.includes(index) };
}

describe('@mantine/core/Combobox/get-next-index', () => {
  it('returns correct next index for elements without disabled elements (loop: false)', () => {
    const options = getOptions(5);
    expect(getNextIndex({ ...options, currentIndex: 0, loop: false })).toBe(1);
    expect(getNextIndex({ ...options, currentIndex: 2, loop: false })).toBe(3);
    expect(getNextIndex({ ...options, currentIndex: 4, loop: false })).toBe(4);
  });

  it('returns correct next index for elements without disabled elements (loop: true)', () => {
    const options = getOptions(5);
    expect(getNextIndex({ ...options, currentIndex: 0, loop: true })).toBe(1);
    expect(getNextIndex({ ...options, currentIndex: 2, loop: true })).toBe(3);
    expect(getNextIndex({ ...options, currentIndex: 4, loop: true })).toBe(0);
  });

  it('returns correct next index if current index is -1', () => {
    const options = getOptions(5);
    expect(getNextIndex({ ...options, currentIndex: -1, loop: true })).toBe(0);
  });

  it('returns correct next index if next element is disabled', () => {
    const options = getOptions(10, [1, 3, 4, 6, 7, 8]);
    expect(getNextIndex({ ...options, currentIndex: 0, loop: false })).toBe(2);
    expect(getNextIndex({ ...options, currentIndex: 2, loop: false })).toBe(5);
    expect(getNextIndex({ ...options, currentIndex: 5, loop: false })).toBe(9);
  });
});

describe('@mantine/core/Combobox/get-previous-index', () => {
  it('returns correct previous index for elements without disabled elements (loop: false)', () => {
    const options = getOptions(5);
    expect(getPreviousIndex({ ...options, currentIndex: 4, loop: false })).toBe(3);
    expect(getPreviousIndex({ ...options, currentIndex: 2, loop: false })).toBe(1);
    expect(getPreviousIndex({ ...options, currentIndex: 0, loop: false })).toBe(0);
  });

  it('returns correct previous index for elements without disabled elements (loop: true)', () => {
    const options = getOptions(5);
    expect(getPreviousIndex({ ...options, currentIndex: 4, loop: true })).toBe(3);
    expect(getPreviousIndex({ ...options, currentIndex: 2, loop: true })).toBe(1);
    expect(getPreviousIndex({ ...options, currentIndex: 0, loop: true })).toBe(4);
  });

  it('returns correct previous index if current index is -1', () => {
    const options = getOptions(5);
    expect(getPreviousIndex({ ...options, currentIndex: -1, loop: true })).toBe(4);
  });

  it('returns correct previous index if previous element is disabled', () => {
    const options = getOptions(10, [1, 3, 4, 6, 7, 8]);
    expect(getPreviousIndex({ ...options, currentIndex: 9, loop: false })).toBe(5);
    expect(getPreviousIndex({ ...options, currentIndex: 5, loop: false })).toBe(2);
    expect(getPreviousIndex({ ...options, currentIndex: 2, loop: false })).toBe(0);
  });
});

describe('@mantine/core/Combobox/get-first-index', () => {
  it('returns correct first index for elements without disabled elements', () => {
    const options = getOptions(5);
    expect(getFirstIndex(options)).toBe(0);
  });

  it('returns correct first index when first element is disabled', () => {
    const options = getOptions(10, [0, 1, 2]);
    expect(getFirstIndex(options)).toBe(3);
  });

  it('returns -1 if all elements are disabled', () => {
    const options = getOptions(5, [0, 1, 2, 3, 4, 5]);
    expect(getFirstIndex(options)).toBe(-1);
  });
});
