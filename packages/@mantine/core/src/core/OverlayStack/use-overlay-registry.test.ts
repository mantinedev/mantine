import { act, renderHook } from '@testing-library/react';
import { getBaseZIndex, useOverlayRegistry, useOverlayStackValue } from './use-overlay-registry';

it('retains the top modal size while the whole stack exits', () => {
  const { result } = renderHook(() =>
    useOverlayStackValue(useOverlayRegistry(), 'modal', {
      maxDepth: 5,
      withStackTransform: true,
      shared: true,
    })
  );
  const confirmSize = { width: 380, height: 150 };
  act(() => {
    result.current.addOverlay('editor', 200);
    result.current.reportTopRect('editor', { width: 620, height: 640 });
    result.current.addOverlay('confirm', 200);
    result.current.reportTopRect('confirm', confirmSize);
  });
  act(() => {
    result.current.markClosing('confirm');
    result.current.markClosing('editor');
  });
  expect(result.current.currentId).toBeUndefined();
  expect(result.current.topRect).toEqual(confirmSize);
  act(() => {
    result.current.removeOverlay('editor');
    result.current.removeOverlay('confirm');
  });
  expect(result.current.topRect).toBeNull();
});

it('moves a reopened overlay above layers opened during its exit', () => {
  const { result } = renderHook(() =>
    useOverlayStackValue(useOverlayRegistry(), 'modal', {
      maxDepth: 5,
      withStackTransform: true,
      shared: true,
    })
  );
  act(() => result.current.addOverlay('editor', 200));
  act(() => {
    result.current.markClosing('editor');
    result.current.addOverlay('review', 200);
  });
  act(() => result.current.addOverlay('editor', 200));
  expect(result.current.openStack).toEqual(['review', 'editor']);
  expect(result.current.isActive('editor')).toBe(true);
  act(() => result.current.addOverlay('review', 300));
  expect(result.current.openStack).toEqual(['review', 'editor']);
});

describe('@mantine/core/OverlayStack/get-base-z-index', () => {
  it('returns the default modal z-index when there are no entries', () => {
    expect(getBaseZIndex([])).toBe(200);
  });

  it('returns the largest numeric z-index', () => {
    expect(getBaseZIndex([{ zIndex: 100 }, { zIndex: 1000 }, { zIndex: 300 }])).toBe(1000);
  });

  it('converts numeric strings to numbers', () => {
    expect(getBaseZIndex([{ zIndex: '1000' }, { zIndex: 300 }])).toBe(1000);
    expect(getBaseZIndex([{ zIndex: ' 50 ' }])).toBe(200);
    expect(getBaseZIndex([{ zIndex: ' 1500 ' }])).toBe(1500);
  });

  it('keeps non-numeric z-index values in CSS max()', () => {
    expect(getBaseZIndex([{ zIndex: 'var(--z)' }, { zIndex: 500 }, { zIndex: 'var(--z)' }])).toBe(
      'max(500, var(--z))'
    );
  });

  it('ignores empty z-index values', () => {
    expect(getBaseZIndex([{ zIndex: '' }, { zIndex: ' ' }])).toBe(200);
  });
});
