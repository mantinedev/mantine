import { describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react';
import { usePresetNotifications } from './use-preset-notifications';

describe('usePresetNotifications', () => {
  it('replaces the previous message and keeps each preset instance isolated', () => {
    const first = renderHook(() => usePresetNotifications());
    const second = renderHook(() => usePresetNotifications());

    act(() => first.result.current.show('First'));
    act(() => first.result.current.show('Second', { title: 'Updated' }));

    expect(first.result.current.store.getState().notifications).toEqual([
      expect.objectContaining({ message: 'Second', title: 'Updated', withCloseButton: false }),
    ]);
    expect(second.result.current.store.getState().notifications).toEqual([]);
  });
});
