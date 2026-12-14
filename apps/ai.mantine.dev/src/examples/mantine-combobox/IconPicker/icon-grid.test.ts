import { createGrid, moveInGrid } from './icon-grid';
import type { IconValue } from './icons';

const entries = (count: number, prefix = 'Icon'): IconValue[] =>
  Array.from({ length: count }, (_, index) => ({ name: `${prefix}${index}`, style: 'outline' }));

const grid = createGrid(entries(11), [], 3);

describe('moving the highlight', () => {
  it('moves by one cell to the left and right across rows', () => {
    expect(moveInGrid(grid, 2, 'ArrowRight', 2)).toBe(3);
    expect(moveInGrid(grid, 3, 'ArrowLeft', 2)).toBe(2);
  });

  it('keeps the column when moving up and down', () => {
    expect(moveInGrid(grid, 1, 'ArrowDown', 2)).toBe(4);
    expect(moveInGrid(grid, 4, 'ArrowUp', 2)).toBe(1);
  });

  it('stops at the last cell of a shorter last row', () => {
    expect(moveInGrid(grid, 8, 'ArrowDown', 2)).toBe(10);
  });

  it('moves by a page of rows', () => {
    expect(moveInGrid(grid, 1, 'PageDown', 2)).toBe(7);
    expect(moveInGrid(grid, 7, 'PageUp', 2)).toBe(1);
  });

  it('stays in the first and last rows at the edges', () => {
    expect(moveInGrid(grid, 1, 'ArrowUp', 2)).toBe(1);
    expect(moveInGrid(grid, 9, 'PageDown', 2)).toBe(9);
  });

  it('jumps to the first and last cells', () => {
    expect(moveInGrid(grid, 5, 'Home', 2)).toBe(0);
    expect(moveInGrid(grid, 5, 'End', 2)).toBe(10);
  });

  it('moves between the recent row and the results', () => {
    const withRecent = createGrid(entries(6), entries(2, 'Recent'), 3);
    expect(moveInGrid(withRecent, 1, 'ArrowDown', 2)).toBe(3);
    expect(moveInGrid(withRecent, 4, 'ArrowUp', 2)).toBe(1);
    expect(withRecent.rowOffsets[withRecent.iconRows[2]]).toBe(100);
  });
});
