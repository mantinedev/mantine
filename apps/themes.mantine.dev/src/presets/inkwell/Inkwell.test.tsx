import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { Inkwell } from './Inkwell';
import { theme } from './theme';

jest.mock(
  '@/components/PresetFrame',
  () => ({
    PresetFrame: ({ children }: { children: React.ReactNode }) => children,
  }),
  { virtual: true }
);
jest.mock(
  '@/components/PresetProvider',
  () => ({
    PresetProvider: ({ children }: { children: React.ReactNode }) => children,
  }),
  { virtual: true }
);

describe('Inkwell snackbar', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('keeps its message visible during the exit transition', () => {
    jest.useFakeTimers();
    render(
      <MantineProvider theme={theme}>
        <Inkwell />
      </MantineProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'New order' }));
    expect(
      screen.getByText('New order form opens here').closest('[data-presentation="snackbar"]')
    ).not.toBeNull();

    act(() => jest.advanceTimersByTime(2600));
    expect(
      screen.getByText('New order form opens here').closest<HTMLElement>('[role="status"]')?.style
        .transitionDuration
    ).toBe('160ms, 160ms, 160ms');

    act(() => jest.advanceTimersByTime(160));
    expect(screen.queryByText('New order form opens here')).toBeNull();
  });
});
