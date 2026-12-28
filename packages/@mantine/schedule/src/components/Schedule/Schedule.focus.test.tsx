import { within } from '@testing-library/react';
import { createPortal } from 'react-dom';
import { render, screen, userEvent } from '@mantine-tests/core';
import { Schedule, ScheduleProps } from './Schedule';

const timeProps = {
  withHeader: false,
  withCurrentTimeIndicator: false,
  startTime: '09:00:00',
  endTime: '12:00:00',
  intervalMinutes: 60,
};

const props: ScheduleProps = {
  defaultDate: '2024-01-01',
  weekViewProps: { ...timeProps, firstDayOfWeek: 1 },
  dayViewProps: { ...timeProps, withAllDaySlot: false },
  yearViewProps: { withHeader: false },
  monthViewProps: { withHeader: false, firstDayOfWeek: 1 },
};

describe('@mantine/schedule/Schedule view focus', () => {
  it('moves from a weekday to the first available slot on the activated date', async () => {
    const onTimeSlotClick = jest.fn();
    render(
      <Schedule
        {...props}
        defaultView="week"
        dayViewProps={{
          ...props.dayViewProps,
          getTimeSlotProps: ({ start }) => ({ disabled: start.endsWith('09:00:00') }),
        }}
        onTimeSlotClick={onTimeSlotClick}
      />
    );
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}{Enter}');
    expect(screen.getByRole('button', { name: 'Time slot 10:00:00 - 11:00:00' })).toHaveFocus();
    expect(onTimeSlotClick).not.toHaveBeenCalled();
    await userEvent.keyboard(' ');
    expect(onTimeSlotClick).toHaveBeenCalledWith(
      expect.objectContaining({ slotStart: '2024-01-02 10:00:00' })
    );
  });

  it('enters the day at the first available slot from the initial scroll time', async () => {
    const originalScrollTo = Element.prototype.scrollTo;
    Element.prototype.scrollTo = jest.fn();
    try {
      render(
        <Schedule
          {...props}
          defaultView="week"
          dayViewProps={{
            ...props.dayViewProps,
            startScrollTime: '10:00:00',
            getTimeSlotProps: ({ start }) => ({ disabled: start.endsWith('10:00:00') }),
          }}
        />
      );
      await userEvent.tab();
      await userEvent.keyboard('{Enter}');
      expect(screen.getByRole('button', { name: 'Time slot 11:00:00 - 12:00:00' })).toHaveFocus();
      expect(screen.getByRole('button', { name: 'Time slot 09:00:00 - 10:00:00' })).toHaveAttribute(
        'tabindex',
        '0'
      );
    } finally {
      Element.prototype.scrollTo = originalScrollTo;
    }
  });

  it('moves from a week number to the weekday row of the selected week', async () => {
    render(
      <Schedule
        {...props}
        defaultView="month"
        monthViewProps={{ ...props.monthViewProps, withWeekNumbers: true }}
      />
    );
    screen.getByRole('button', { name: 'Week 2' }).focus();
    await userEvent.keyboard(' ');
    expect(screen.getByRole('button', { name: 'Mon 8' })).toHaveFocus();
  });

  it('moves from a month caption to the first date of the new calendar', async () => {
    render(<Schedule {...props} defaultView="year" />);
    screen.getByRole('button', { name: 'January' }).focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'January 1, 2024' })).toHaveFocus();
  });

  it('enters the chosen month without changing the tab stop on an outside date', async () => {
    render(
      <Schedule
        {...props}
        defaultView="year"
        monthViewProps={{
          ...props.monthViewProps,
          withOutsideDays: true,
          getDayProps: (day) => ({ disabled: day === '2024-02-01' }),
        }}
      />
    );
    screen.getByRole('button', { name: 'February' }).focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'February 2, 2024' })).toHaveFocus();
    expect(screen.getByRole('button', { name: 'January 29, 2024' })).toHaveAttribute(
      'tabindex',
      '0'
    );
  });

  it('keeps focus in the mobile copy when entering and leaving the year view', async () => {
    const { container } = render(<Schedule {...props} layout="responsive" defaultView="month" />);
    const mobile = within(container.querySelector<HTMLElement>('.mantine-Schedule-mobileView')!);
    mobile.getByRole('button', { name: '2024' }).focus();
    await userEvent.keyboard('{Enter}');
    expect(mobile.getByRole('button', { name: 'January' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(mobile.getByRole('button', { name: 'January 1, 2024' })).toHaveFocus();
  });

  it('does not claim focus after pointer activation or an external redirect', async () => {
    const { unmount } = render(<Schedule {...props} defaultView="week" />);
    await userEvent.click(screen.getByRole('button', { name: 'Mon 1' }));
    expect(document.body).toHaveFocus();
    unmount();

    render(
      <>
        <Schedule
          {...props}
          defaultView="week"
          onViewChange={() => screen.getByRole('button', { name: 'Exit' }).focus()}
        />
        <button type="button">Exit</button>
      </>
    );
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Exit' })).toHaveFocus();
  });

  it('moves focus to the new view inside a shadow root', async () => {
    const host = document.body.appendChild(document.createElement('div'));
    const shadow = host.attachShadow({ mode: 'open' });
    try {
      render(createPortal(<Schedule {...props} defaultView="week" />, shadow));
      shadow.querySelector<HTMLElement>('[data-schedule-view="day"]')!.focus();
      await userEvent.keyboard('{Enter}');
      expect(shadow.activeElement).toBe(
        shadow.querySelector('[aria-label="Time slot 09:00:00 - 10:00:00"]')
      );
    } finally {
      host.remove();
    }
  });

  it('respects a focus redirect out of a shadow root after a view click', async () => {
    const host = document.body.appendChild(document.createElement('div'));
    const shadow = host.attachShadow({ mode: 'open' });
    const exit = document.body.appendChild(document.createElement('button'));
    try {
      render(
        createPortal(
          <Schedule {...props} defaultView="week" onClick={() => exit.focus()} />,
          shadow
        )
      );
      shadow.querySelector<HTMLElement>('[data-schedule-view="day"]')!.focus();
      await userEvent.keyboard('{Enter}');
      expect(exit).toHaveFocus();
    } finally {
      exit.remove();
      host.remove();
    }
  });

  it('does not restore focus for a refused switch followed by an unrelated view change', async () => {
    const { rerender } = render(<Schedule {...props} view="week" />);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Mon 1' })).toHaveFocus();
    rerender(<Schedule {...props} view="day" />);
    expect(document.body).toHaveFocus();
  });
});
