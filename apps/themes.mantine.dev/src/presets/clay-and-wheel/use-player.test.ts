import { expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react';
import { VIDEO_DURATION } from './data';
import { usePlayer } from './use-player';

it('replays from the start at the end and resumes from a selected transcript time', () => {
  const { result } = renderHook(usePlayer);
  act(() => result.current.setTime(VIDEO_DURATION));
  act(() => result.current.setPlaying(true));
  expect(result.current.time).toBe(0);
  expect(result.current.playing).toBe(true);

  act(() => result.current.setTime(VIDEO_DURATION));
  expect(result.current.playing).toBe(false);
  act(() => {
    result.current.setTime(90);
    result.current.setPlaying(true);
  });
  expect(result.current.time).toBe(90);
  expect(result.current.playing).toBe(true);
});
