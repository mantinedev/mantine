import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { Booking } from './Booking';
import { fromDateString, shiftTime } from './data';
import { theme } from './theme';

describe('Piano Lessons booking', () => {
  it('uses the selected lesson date when Amsterdam and New York change clocks on different weekends', () => {
    expect(shiftTime(fromDateString('2026-10-29'), '11:30', 'America/New_York')).toBe('06:30');
    expect(shiftTime(fromDateString('2026-11-05'), '11:30', 'America/New_York')).toBe('05:30');
  });

  it('starts with a bookable lesson and a note enabled', () => {
    render(
      <MantineProvider theme={theme}>
        <Booking onToast={jest.fn()} />
      </MantineProvider>
    );

    expect(
      screen.getByRole<HTMLButtonElement>('button', { name: 'Book this lesson' }).disabled
    ).toBe(false);
    expect(screen.getByRole<HTMLInputElement>('radio', { name: '11:30' }).checked).toBe(true);
    expect(screen.getByRole<HTMLInputElement>('switch', { name: 'Play a note' }).checked).toBe(
      true
    );
  });

  it('keeps an available time selected when changing lesson and day', () => {
    render(
      <MantineProvider theme={theme}>
        <Booking onToast={jest.fn()} />
      </MantineProvider>
    );

    fireEvent.click(screen.getByRole('radio', { name: /Pack of 10/ }));
    expect(
      screen.getByRole<HTMLButtonElement>('button', { name: 'Book the first of 10' }).disabled
    ).toBe(false);

    fireEvent.click(screen.getByRole('radio', { name: /Tuesday 27 October/ }));
    expect(
      screen.getByRole<HTMLButtonElement>('button', { name: 'Book the first of 10' }).disabled
    ).toBe(false);
    expect(screen.queryByText('Tuesday 27 October')).not.toBeNull();
  });
});
