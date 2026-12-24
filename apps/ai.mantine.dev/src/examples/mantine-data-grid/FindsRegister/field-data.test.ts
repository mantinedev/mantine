import { formatWeight, makeFinds, moveToLayer } from './field-data';

it('generates stable unique finds from a six-week season', () => {
  const finds = makeFinds();
  expect(finds).toHaveLength(420);
  expect(new Set(finds.map((find) => find.number)).size).toBe(420);
  expect(
    finds.every((find) => find.dateFound >= '2026-06-01' && find.dateFound <= '2026-07-12')
  ).toBe(true);
  expect(makeFinds()).toEqual(finds);
});

it('switches to kilograms at 1,000 grams', () => {
  expect(formatWeight(999)).toBe('999 g');
  expect(formatWeight(1000)).toBe('1.00 kg');
});

it('renumbers a moved find after the highest existing number in its new layer', () => {
  const finds = makeFinds();
  const first = finds[0];
  const moved = moveToLayer(finds, first.id, 'L2');
  expect(moved.find((find) => find.id === first.id)).toMatchObject({
    trench: 'T1',
    layer: 'L2',
    number: 'T1-L2-015',
  });
  expect(new Set(moved.map((find) => find.number)).size).toBe(moved.length);
  expect(finds[0].layer).toBe('L1');
});
