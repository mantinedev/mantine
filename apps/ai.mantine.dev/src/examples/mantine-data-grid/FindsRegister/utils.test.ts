import { generateFinds } from './data';
import { Find } from './types';
import {
  formatWeight,
  getNextFindNumber,
  moveFindToLayer,
  SEASON_END,
  SEASON_START,
} from './utils';

const find = (id: string, number: string): Find => {
  const [trench, layer] = number.split('-') as [Find['trench'], Find['layer']];
  return {
    id,
    number,
    trench,
    layer,
    material: 'bone',
    description: 'Bone',
    weight: 10,
    condition: 'fragment',
    dateFound: SEASON_START,
    finder: 'A. Okafor',
  };
};

describe('formatWeight', () => {
  it('keeps 1,000 g in grams', () => {
    expect(formatWeight(1000)).toBe('1,000 g');
  });

  it('switches to kilograms above 1,000 g', () => {
    expect(formatWeight(1001)).toBe('1.00 kg');
    expect(formatWeight(4250)).toBe('4.25 kg');
  });
});

describe('getNextFindNumber', () => {
  it('continues after the highest number in the layer', () => {
    const finds = [find('a', 'T2-L4-003'), find('b', 'T2-L4-010'), find('c', 'T3-L4-020')];
    expect(getNextFindNumber(finds, 'T2', 'L4')).toBe('T2-L4-011');
  });

  it('starts at 001 in an empty layer', () => {
    expect(getNextFindNumber([], 'T5', 'L6')).toBe('T5-L6-001');
  });
});

describe('moveFindToLayer', () => {
  it('changes the layer and the find number', () => {
    const finds = [find('a', 'T1-L1-001'), find('b', 'T1-L3-004')];
    expect(moveFindToLayer(finds, 'a', 'L3')[0]).toMatchObject({
      layer: 'L3',
      number: 'T1-L3-005',
    });
  });
});

describe('generateFinds', () => {
  const finds = generateFinds();

  it('generates 400 finds', () => {
    expect(finds).toHaveLength(400);
  });

  it('numbers every find after its trench and layer', () => {
    expect(finds.every((item) => item.number.startsWith(`${item.trench}-${item.layer}-`))).toBe(
      true
    );
  });

  it('gives every find a unique number', () => {
    expect(new Set(finds.map((item) => item.number)).size).toBe(finds.length);
  });

  it('dates every find within the season', () => {
    expect(
      finds.every((item) => item.dateFound >= SEASON_START && item.dateFound <= SEASON_END)
    ).toBe(true);
  });
});
