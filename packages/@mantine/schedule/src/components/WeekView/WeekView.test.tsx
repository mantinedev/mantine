import dayjs from 'dayjs';
import 'dayjs/locale/ru';
import { act, createEvent, fireEvent } from '@testing-library/react';
import { DirectionProvider, UnstyledButton } from '@mantine/core';
import { DatesProvider } from '@mantine/dates';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { toDateString } from '../../utils';
import { WeekView, WeekViewProps, WeekViewStylesNames } from './WeekView';

const defaultProps: WeekViewProps = {
  date: '2025-11-03 00:00:00',
};

describe('@mantine/schedule/WeekView', () => {
  tests.itSupportsSystemProps<WeekViewProps, WeekViewStylesNames>({
    component: WeekView,
    props: defaultProps,
    varsResolver: true,
    displayName: '@mantine/schedule/WeekView',
    stylesApiSelectors: [
      'weekView',
      'weekViewRoot',
      'weekViewHeader',
      'weekViewInner',
      'weekViewAllDaySlots',
      'weekViewAllDaySlotsLabel',
      'weekViewScrollArea',
      'weekViewCorner',
      'weekViewSlotLabels',
      'weekViewSlotLabel',
      'weekViewDayLabel',
      'weekViewDayWeekday',
      'weekViewDay',
      'weekViewDayNumber',
      'weekViewDaySlot',
      'weekViewDaySlots',
      'weekViewWeekLabel',
      'weekViewWeekNumber',
    ],
  });

  it('does not display a range for an invalid week', () => {
    const renderWeekLabel = jest.fn();
    const slotLabelFormat = jest.fn();
    const { container } = render(
      <WeekView
        date=""
        renderWeekLabel={renderWeekLabel}
        slotLabelFormat={slotLabelFormat}
        withAgenda
      />
    );
    expect(container.querySelectorAll('.mantine-WeekView-weekViewDay')).toHaveLength(0);
    expect(renderWeekLabel).not.toHaveBeenCalled();
    expect(slotLabelFormat).not.toHaveBeenCalled();
    expect(screen.queryByText('Agenda')).not.toBeInTheDocument();
  });

  it('renders view of the given week', () => {
    const { container } = render(<WeekView {...defaultProps} />);
    expect(container.querySelectorAll('.mantine-WeekView-weekViewDay')).toHaveLength(7);
    expect(screen.getByRole('button', { name: 'Mon 3' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'All day 2025-11-05' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Time slot 2025-11-09 10:00:00 - 11:00:00' })
    ).toBeInTheDocument();
  });

  it('supports custom start and end time', () => {
    const { container } = render(
      <WeekView {...defaultProps} startTime="08:00:00" endTime="12:00:00" withAllDaySlots={false} />
    );
    // 7 days * 4 slots = 28 regular slots, all-day slots are disabled
    expect(container.querySelectorAll('.mantine-WeekView-weekViewDaySlot')).toHaveLength(28);
    expect(
      screen.getByRole('button', { name: 'Time slot 2025-11-06 08:00:00 - 09:00:00' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Time slot 2025-11-09 11:00:00 - 12:00:00' })
    ).toBeInTheDocument();
  });

  it('supports custom intervalMinutes prop', () => {
    const { container } = render(
      <WeekView
        {...defaultProps}
        startTime="08:00:00"
        endTime="12:00:00"
        withAllDaySlots={false}
        intervalMinutes={15}
      />
    );

    // 7 days * 16 slots = 112 regular slots, all-day slots are disabled
    expect(container.querySelectorAll('.mantine-WeekView-weekViewDaySlot')).toHaveLength(112);
    expect(
      screen.getByRole('button', { name: 'Time slot 2025-11-04 08:00:00 - 08:15:00' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Time slot 2025-11-07 11:45:00 - 12:00:00' })
    ).toBeInTheDocument();
  });

  it('renders one slot label per hour for sub-hour intervals', () => {
    const { container } = render(
      <WeekView
        {...defaultProps}
        startTime="08:00:00"
        endTime="12:00:00"
        withAllDaySlots={false}
        intervalMinutes={15}
      />
    );

    // 4 hour labels (08:00, 09:00, 10:00, 11:00), not one per 15 minutes interval
    expect(container.querySelectorAll('.mantine-WeekView-weekViewSlotLabel')).toHaveLength(4);
  });

  it('scales slot height to the interval with the --slot-size variable', () => {
    const { container } = render(
      <WeekView
        {...defaultProps}
        startTime="08:00:00"
        endTime="12:00:00"
        withAllDaySlots={false}
        intervalMinutes={15}
      />
    );

    const slot = container.querySelector('.mantine-WeekView-weekViewDaySlot') as HTMLElement;
    expect(slot.style.getPropertyValue('--slot-size')).toBe('0.25');
  });

  it('supports withSubHourGridLines={false}', () => {
    const { container, rerender } = render(<WeekView {...defaultProps} />);
    expect(container.querySelector('.mantine-WeekView-weekViewRoot')).not.toHaveAttribute(
      'data-hide-sub-hour-grid-lines'
    );

    rerender(<WeekView {...defaultProps} withSubHourGridLines={false} />);
    expect(container.querySelector('.mantine-WeekView-weekViewRoot')).toHaveAttribute(
      'data-hide-sub-hour-grid-lines'
    );
  });

  it('supports custom slotLabelFormat (dayjs string)', () => {
    render(
      <WeekView
        {...defaultProps}
        startTime="08:00:00"
        endTime="12:00:00"
        withAllDaySlots={false}
        slotLabelFormat="h:mm A"
      />
    );

    expect(screen.getByText('8:00 AM')).toBeInTheDocument();
    expect(screen.getByText('11:00 AM')).toBeInTheDocument();
  });

  it('supports custom slotLabelFormat (function)', () => {
    render(
      <WeekView
        {...defaultProps}
        startTime="08:00:00"
        endTime="12:00:00"
        withAllDaySlots={false}
        slotLabelFormat={(date) => `Test ${dayjs(date).format('HH:mm A')}`}
      />
    );

    expect(screen.getByText('Test 08:00 AM')).toBeInTheDocument();
    expect(screen.getByText('Test 11:00 AM')).toBeInTheDocument();
  });

  it('supports custom firstDayOfWeek (prop)', () => {
    const { container } = render(<WeekView {...defaultProps} firstDayOfWeek={0} />);
    expect(
      container.querySelectorAll('.mantine-WeekView-weekViewDayLabel')[0]
    ).toHaveAccessibleName('Sun 2');
  });

  it('supports custom firstDayOfWeek (DatesProvider)', () => {
    const { container } = render(
      <DatesProvider settings={{ firstDayOfWeek: 0 }}>
        <WeekView {...defaultProps} />
      </DatesProvider>
    );

    expect(
      container.querySelectorAll('.mantine-WeekView-weekViewDayLabel')[0]
    ).toHaveAccessibleName('Sun 2');
  });

  it('supports custom weekdayFormat (dayjs string)', () => {
    const { container } = render(<WeekView {...defaultProps} weekdayFormat="dddd" />);
    expect(container.querySelector('.mantine-WeekView-weekViewDayWeekday')).toHaveTextContent(
      'Monday'
    );
  });

  it('supports custom weekdayFormat (function)', () => {
    const { container } = render(
      <WeekView
        {...defaultProps}
        weekdayFormat={(date) => `Test ${dayjs(date).format('DD.MM.YYYY')}`}
      />
    );
    expect(container.querySelector('.mantine-WeekView-weekViewDayWeekday')).toHaveTextContent(
      'Test 03.11.2025'
    );
  });

  it('supports weekendDays (prop)', () => {
    const { container } = render(<WeekView {...defaultProps} weekendDays={[1, 2]} />);
    const weekends = container.querySelectorAll('.mantine-WeekView-weekViewDayLabel[data-weekend]');
    expect(weekends).toHaveLength(2);
    expect(weekends[0]).toHaveAccessibleName('Mon 3');
    expect(weekends[1]).toHaveAccessibleName('Tue 4');
  });

  it('supports weekendDays (DatesProvider)', () => {
    const { container } = render(
      <DatesProvider settings={{ weekendDays: [1, 2] }}>
        <WeekView {...defaultProps} />
      </DatesProvider>
    );

    const weekends = container.querySelectorAll('.mantine-WeekView-weekViewDayLabel[data-weekend]');
    expect(weekends).toHaveLength(2);
    expect(weekends[0]).toHaveAccessibleName('Mon 3');
    expect(weekends[1]).toHaveAccessibleName('Tue 4');
  });

  it('supports withWeekendDays={false}', () => {
    const { container, rerender } = render(<WeekView {...defaultProps} withWeekendDays={false} />);
    const days = container.querySelectorAll('.mantine-WeekView-weekViewDayLabel');
    expect(days).toHaveLength(5);
    expect(days[0]).toHaveAccessibleName('Mon 3');
    expect(days[4]).toHaveAccessibleName('Fri 7');

    rerender(<WeekView {...defaultProps} withWeekendDays={false} weekendDays={[1, 2, 3]} />);
    const daysWithCustomWeekend = container.querySelectorAll('.mantine-WeekView-weekViewDayLabel');
    expect(daysWithCustomWeekend).toHaveLength(4);
    expect(daysWithCustomWeekend[0]).toHaveAccessibleName('Thu 6');
    expect(daysWithCustomWeekend[daysWithCustomWeekend.length - 1]).toHaveAccessibleName('Sun 9');
  });

  it('names weekday buttons by their visible text', () => {
    const { container } = render(<WeekView {...defaultProps} />);
    const weekdays = container.querySelectorAll('.mantine-WeekView-weekViewDayLabel');
    expect(weekdays).toHaveLength(7);
    weekdays.forEach((weekday) => expect(weekday).not.toHaveAttribute('aria-label'));
    expect(weekdays[0]).toHaveAccessibleName('Mon 3');
    expect(weekdays[6]).toHaveAccessibleName('Sun 9');
  });

  it('supports weekday button aria-label override with attributes', () => {
    render(
      <WeekView
        {...defaultProps}
        attributes={{ weekViewDayLabel: { 'aria-label': 'Custom weekday label' } }}
      />
    );
    expect(screen.getAllByRole('button', { name: 'Custom weekday label' })).toHaveLength(7);
  });

  it('passes props down to ScrollArea', () => {
    const { container } = render(
      <WeekView {...defaultProps} scrollAreaProps={{ 'data-test': 'scroll-area', mah: 500 }} />
    );

    expect(container.querySelector('[data-test="scroll-area"]')).toBeInTheDocument();
  });

  it('supports locale (prop)', () => {
    const { container } = render(<WeekView {...defaultProps} locale="ru" />);
    expect(container.querySelector('.mantine-WeekView-weekViewDayWeekday')).toHaveTextContent(
      'пнд'
    );
  });

  it('supports locale (DatesProvider)', () => {
    const { container } = render(
      <DatesProvider settings={{ locale: 'ru' }}>
        <WeekView {...defaultProps} />
      </DatesProvider>
    );
    expect(container.querySelector('.mantine-WeekView-weekViewDayWeekday')).toHaveTextContent(
      'пнд'
    );
  });

  it('supports withWeekNumber={false}', () => {
    const { container, rerender } = render(<WeekView {...defaultProps} withWeekNumber={false} />);
    expect(container.querySelector('.mantine-WeekView-weekViewWeekLabel')).not.toBeInTheDocument();

    rerender(<WeekView {...defaultProps} withWeekNumber />);
    expect(container.querySelector('.mantine-WeekView-weekViewWeekLabel')).toBeInTheDocument();
  });

  it('displays current time indicator', () => {
    jest.useFakeTimers().setSystemTime(new Date('2025-11-05 10:30:00'));
    const { container, rerender } = render(<WeekView {...defaultProps} withCurrentTimeIndicator />);

    expect(container.querySelector('.mantine-WeekView-currentTimeIndicator')).toBeInTheDocument();

    rerender(<WeekView {...defaultProps} withCurrentTimeIndicator={false} />);
    expect(
      container.querySelector('.mantine-WeekView-currentTimeIndicator')
    ).not.toBeInTheDocument();
    jest.useRealTimers();
  });

  it('supports withCurrentTimeBubble={false}', () => {
    jest.useFakeTimers().setSystemTime(new Date('2025-11-05 10:30:00'));
    const { container, rerender } = render(
      <WeekView {...defaultProps} withCurrentTimeIndicator withCurrentTimeBubble={false} />
    );

    expect(
      container.querySelector('.mantine-WeekView-currentTimeIndicatorTimeBubble')
    ).not.toBeInTheDocument();

    rerender(<WeekView {...defaultProps} withCurrentTimeIndicator withCurrentTimeBubble />);
    expect(
      container.querySelector('.mantine-WeekView-currentTimeIndicatorTimeBubble')
    ).toBeInTheDocument();
    jest.useRealTimers();
  });

  it('uses getCurrentTime to position the indicator within the displayed week', () => {
    jest.useFakeTimers().setSystemTime(new Date('2025-11-15 10:30:00'));

    const { container, rerender } = render(
      <WeekView {...defaultProps} date="2025-11-03" withCurrentTimeIndicator />
    );
    expect(
      container.querySelector('.mantine-WeekView-currentTimeIndicator')
    ).not.toBeInTheDocument();

    rerender(
      <WeekView
        {...defaultProps}
        date="2025-11-03"
        withCurrentTimeIndicator
        getCurrentTime={() => '2025-11-05 10:30:00'}
      />
    );
    expect(container.querySelector('.mantine-WeekView-currentTimeIndicator')).toBeInTheDocument();
    jest.useRealTimers();
  });

  it('does not display current time indicator on a different week by default', () => {
    jest.useFakeTimers().setSystemTime(new Date('2025-11-05 10:30:00'));
    const { container } = render(
      <WeekView {...defaultProps} date="2025-11-10" withCurrentTimeIndicator />
    );

    expect(
      container.querySelector('.mantine-WeekView-currentTimeIndicator')
    ).not.toBeInTheDocument();
    jest.useRealTimers();
  });

  it('displays current time indicator on same day of week with forceCurrentTimeIndicator', () => {
    jest.useFakeTimers().setSystemTime(new Date('2025-11-05 10:30:00'));
    const { container } = render(
      <WeekView
        {...defaultProps}
        date="2025-11-10"
        withCurrentTimeIndicator
        forceCurrentTimeIndicator
      />
    );

    expect(container.querySelector('.mantine-WeekView-currentTimeIndicator')).toBeInTheDocument();
    jest.useRealTimers();
  });

  it('does not display indicator with forceCurrentTimeIndicator when withCurrentTimeIndicator is false', () => {
    jest.useFakeTimers().setSystemTime(new Date('2025-11-05 10:30:00'));
    const { container } = render(
      <WeekView
        {...defaultProps}
        date="2025-11-10"
        withCurrentTimeIndicator={false}
        forceCurrentTimeIndicator
      />
    );

    expect(
      container.querySelector('.mantine-WeekView-currentTimeIndicator')
    ).not.toBeInTheDocument();
    jest.useRealTimers();
  });

  it('supports withAllDaySlots={false}', () => {
    const { container, rerender } = render(<WeekView {...defaultProps} withAllDaySlots={false} />);
    expect(
      container.querySelector('.mantine-WeekView-weekViewAllDaySlots')
    ).not.toBeInTheDocument();

    rerender(<WeekView {...defaultProps} withAllDaySlots />);
    expect(container.querySelector('.mantine-WeekView-weekViewAllDaySlots')).toBeInTheDocument();
  });

  it('supports __staticSelector prop', () => {
    const { container } = render(<WeekView {...defaultProps} __staticSelector="CustomWeekView" />);
    expect(container.querySelector('.mantine-CustomWeekView-weekView')).toBeInTheDocument();
  });

  it('renders header based on withHeader prop', () => {
    const { container, rerender } = render(<WeekView {...defaultProps} withHeader={false} />);
    expect(container.querySelector('.mantine-WeekView-header')).not.toBeInTheDocument();

    rerender(<WeekView {...defaultProps} withHeader />);
    expect(container.querySelector('.mantine-WeekView-header')).toBeInTheDocument();
  });

  it('supports todayControlProps, nextControlProps, previousControlProps and viewSelectProps props', () => {
    const { container } = render(
      <WeekView
        {...defaultProps}
        todayControlProps={{ 'data-today-prop': 'test' }}
        nextControlProps={{ 'data-next-prop': 'test' }}
        previousControlProps={{ 'data-previous-prop': 'test' }}
        viewSelectProps={{ 'data-view-select-prop': 'test' }}
      />
    );

    expect(
      container.querySelector('button.mantine-WeekView-headerControl[data-today-prop]')
    ).toBeInTheDocument();
    expect(
      container.querySelector('button.mantine-WeekView-headerControl[data-next-prop]')
    ).toBeInTheDocument();
    expect(
      container.querySelector('button.mantine-WeekView-headerControl[data-previous-prop]')
    ).toBeInTheDocument();
    expect(
      container.querySelector('.mantine-WeekView-viewSelect[data-view-select-prop]')
    ).toBeInTheDocument();
  });

  it('calls onDateChange when navigating with header controls', async () => {
    const spy = jest.fn();
    render(<WeekView {...defaultProps} onDateChange={spy} />);

    await userEvent.click(screen.getByRole('button', { name: 'Previous' }));
    expect(spy).toHaveBeenCalledWith(toDateString(dayjs('2025-10-27 00:00:00')));

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(spy).toHaveBeenCalledWith(toDateString(dayjs('2025-11-10 00:00:00')));

    await userEvent.click(screen.getByRole('button', { name: 'Today' }));
    expect(spy).toHaveBeenCalledWith(expect.any(String));
  });

  it('navigates to getCurrentTime date when Today control is clicked', async () => {
    const spy = jest.fn();
    render(
      <WeekView {...defaultProps} onDateChange={spy} getCurrentTime={() => '2025-12-25 10:00:00'} />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Today' }));
    expect(spy).toHaveBeenCalledWith(toDateString(dayjs('2025-12-25 10:00:00')));
  });

  it('calls onViewChange when view button is clicked', async () => {
    const spy = jest.fn();
    render(<WeekView {...defaultProps} onViewChange={spy} />);
    await userEvent.click(screen.getByRole('tab', { name: 'Switch to day view' }));
    expect(spy).toHaveBeenCalledWith('day');
  });

  it('supports custom labels prop for header elements', () => {
    render(
      <WeekView
        {...defaultProps}
        labels={{
          today: 'Hoy',
          previous: 'Anterior',
          next: 'Siguiente',
          switchToDayView: 'Ver día',
          switchToWeekView: 'Ver semana',
          switchToMonthView: 'Ver mes',
          switchToYearView: 'Ver año',
        }}
      />
    );

    expect(screen.getByRole('button', { name: 'Hoy' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Ver día' })).toBeInTheDocument();
  });

  it('supports custom renderWeekLabel', () => {
    const { container } = render(
      <WeekView
        {...defaultProps}
        date="2025-11-03"
        renderWeekLabel={({ weekStart, weekEnd }) => (
          <span data-week-label>
            {dayjs(weekStart).format('DD')} - {dayjs(weekEnd).format('DD')}
          </span>
        )}
      />
    );

    const label = container.querySelector('[data-week-label]');
    expect(label).toBeInTheDocument();
    expect(label).toHaveTextContent('03 - 09');
  });

  describe('keyboard navigation', () => {
    it('only first slot should be in tab order', () => {
      render(
        <WeekView
          {...defaultProps}
          startTime="08:00:00"
          endTime="10:00:00"
          withAllDaySlots={false}
        />
      );

      expect(
        screen.getByRole('button', { name: 'Time slot 2025-11-03 08:00:00 - 09:00:00' })
      ).toHaveAttribute('tabIndex', '0');
      expect(
        screen.getByRole('button', { name: 'Time slot 2025-11-03 09:00:00 - 10:00:00' })
      ).toHaveAttribute('tabIndex', '-1');
      expect(
        screen.getByRole('button', { name: 'Time slot 2025-11-04 08:00:00 - 09:00:00' })
      ).toHaveAttribute('tabIndex', '-1');
    });

    it('supports ArrowDown/ArrowUp to navigate between time slots', async () => {
      render(
        <WeekView
          {...defaultProps}
          startTime="08:00:00"
          endTime="10:00:00"
          withAllDaySlots={false}
        />
      );

      screen.getByRole('button', { name: 'Time slot 2025-11-03 08:00:00 - 09:00:00' }).focus();
      await userEvent.keyboard('{ArrowDown}');
      expect(
        screen.getByRole('button', { name: 'Time slot 2025-11-03 09:00:00 - 10:00:00' })
      ).toHaveFocus();

      await userEvent.keyboard('{ArrowUp}');
      expect(
        screen.getByRole('button', { name: 'Time slot 2025-11-03 08:00:00 - 09:00:00' })
      ).toHaveFocus();
    });

    it('supports ArrowRight/ArrowLeft to navigate between days', async () => {
      render(
        <WeekView
          {...defaultProps}
          startTime="08:00:00"
          endTime="10:00:00"
          withAllDaySlots={false}
        />
      );

      screen.getByRole('button', { name: 'Time slot 2025-11-03 08:00:00 - 09:00:00' }).focus();
      await userEvent.keyboard('{ArrowRight}');
      expect(
        screen.getByRole('button', { name: 'Time slot 2025-11-04 08:00:00 - 09:00:00' })
      ).toHaveFocus();

      await userEvent.keyboard('{ArrowLeft}');
      expect(
        screen.getByRole('button', { name: 'Time slot 2025-11-03 08:00:00 - 09:00:00' })
      ).toHaveFocus();
    });

    it('mirrors ArrowLeft and ArrowRight in rtl direction', async () => {
      render(
        <DirectionProvider initialDirection="rtl" detectDirection={false}>
          <WeekView
            {...defaultProps}
            startTime="08:00:00"
            endTime="10:00:00"
            withAllDaySlots={false}
          />
        </DirectionProvider>
      );

      screen.getByRole('button', { name: 'Time slot 2025-11-04 08:00:00 - 09:00:00' }).focus();
      await userEvent.keyboard('{ArrowRight}');
      expect(
        screen.getByRole('button', { name: 'Time slot 2025-11-03 08:00:00 - 09:00:00' })
      ).toHaveFocus();

      await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
      expect(
        screen.getByRole('button', { name: 'Time slot 2025-11-05 08:00:00 - 09:00:00' })
      ).toHaveFocus();
    });

    it('ArrowLeft on first day moves to next day in rtl direction', async () => {
      render(
        <DirectionProvider initialDirection="rtl" detectDirection={false}>
          <WeekView
            {...defaultProps}
            startTime="08:00:00"
            endTime="10:00:00"
            withAllDaySlots={false}
          />
        </DirectionProvider>
      );

      const firstDaySlot = screen.getByRole('button', {
        name: 'Time slot 2025-11-03 08:00:00 - 09:00:00',
      });
      firstDaySlot.focus();
      await userEvent.keyboard('{ArrowRight}');
      expect(firstDaySlot).toHaveFocus();

      await userEvent.keyboard('{ArrowLeft}');
      expect(
        screen.getByRole('button', { name: 'Time slot 2025-11-04 08:00:00 - 09:00:00' })
      ).toHaveFocus();
    });

    it('does not move focus past boundaries', async () => {
      render(
        <WeekView
          {...defaultProps}
          startTime="08:00:00"
          endTime="10:00:00"
          withAllDaySlots={false}
        />
      );

      // First slot - ArrowUp and ArrowLeft should not move
      const firstSlot = screen.getByRole('button', {
        name: 'Time slot 2025-11-03 08:00:00 - 09:00:00',
      });
      firstSlot.focus();
      await userEvent.keyboard('{ArrowUp}');
      expect(firstSlot).toHaveFocus();
      await userEvent.keyboard('{ArrowLeft}');
      expect(firstSlot).toHaveFocus();

      // Last slot - ArrowDown should not move
      const lastSlot = screen.getByRole('button', {
        name: 'Time slot 2025-11-03 09:00:00 - 10:00:00',
      });
      lastSlot.focus();
      await userEvent.keyboard('{ArrowDown}');
      expect(lastSlot).toHaveFocus();

      // Last day - ArrowRight should not move
      const lastDaySlot = screen.getByRole('button', {
        name: 'Time slot 2025-11-09 08:00:00 - 09:00:00',
      });
      lastDaySlot.focus();
      await userEvent.keyboard('{ArrowRight}');
      expect(lastDaySlot).toHaveFocus();
    });

    it('does not navigate with arrow keys in static mode', () => {
      render(
        <WeekView
          {...defaultProps}
          startTime="08:00:00"
          endTime="10:00:00"
          withAllDaySlots={false}
          mode="static"
        />
      );

      const slots = screen
        .getAllByRole('button')
        .filter((btn) => btn.classList.contains('mantine-WeekView-weekViewDaySlot'));

      slots.forEach((slot) => {
        expect(slot).toHaveAttribute('tabIndex', '-1');
      });
    });
  });

  describe('weekdays row keyboard navigation', () => {
    it('only first weekday should be in tab order', () => {
      render(<WeekView {...defaultProps} />);

      expect(screen.getByRole('button', { name: 'Mon 3' })).toHaveAttribute('tabIndex', '0');
      expect(screen.getByRole('button', { name: 'Tue 4' })).toHaveAttribute('tabIndex', '-1');
    });

    it('supports ArrowRight/ArrowLeft to navigate between weekdays', async () => {
      render(<WeekView {...defaultProps} />);

      screen.getByRole('button', { name: 'Mon 3' }).focus();
      await userEvent.keyboard('{ArrowRight}');
      expect(screen.getByRole('button', { name: 'Tue 4' })).toHaveFocus();

      await userEvent.keyboard('{ArrowLeft}');
      expect(screen.getByRole('button', { name: 'Mon 3' })).toHaveFocus();
    });

    it('mirrors ArrowLeft and ArrowRight in rtl direction', async () => {
      render(
        <DirectionProvider initialDirection="rtl" detectDirection={false}>
          <WeekView {...defaultProps} />
        </DirectionProvider>
      );

      screen.getByRole('button', { name: 'Tue 4' }).focus();
      await userEvent.keyboard('{ArrowRight}');
      expect(screen.getByRole('button', { name: 'Mon 3' })).toHaveFocus();

      await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
      expect(screen.getByRole('button', { name: 'Wed 5' })).toHaveFocus();
    });

    it('does not move focus past boundaries in rtl direction', async () => {
      render(
        <DirectionProvider initialDirection="rtl" detectDirection={false}>
          <WeekView {...defaultProps} />
        </DirectionProvider>
      );

      const firstWeekday = screen.getByRole('button', { name: 'Mon 3' });
      firstWeekday.focus();
      await userEvent.keyboard('{ArrowRight}');
      expect(firstWeekday).toHaveFocus();

      const lastWeekday = screen.getByRole('button', { name: 'Sun 9' });
      lastWeekday.focus();
      await userEvent.keyboard('{ArrowLeft}');
      expect(lastWeekday).toHaveFocus();
    });

    it('does not move focus past boundaries', async () => {
      render(<WeekView {...defaultProps} />);

      const firstWeekday = screen.getByRole('button', { name: 'Mon 3' });
      firstWeekday.focus();
      await userEvent.keyboard('{ArrowLeft}');
      expect(firstWeekday).toHaveFocus();

      const lastWeekday = screen.getByRole('button', { name: 'Sun 9' });
      lastWeekday.focus();
      await userEvent.keyboard('{ArrowRight}');
      expect(lastWeekday).toHaveFocus();
    });

    it('does not navigate weekdays in static mode', () => {
      render(<WeekView {...defaultProps} mode="static" />);
      expect(screen.getByRole('button', { name: 'Mon 3' })).toHaveAttribute('tabIndex', '-1');
    });
  });

  describe('all-day slots keyboard navigation', () => {
    it('only first all-day slot should be in tab order', () => {
      render(<WeekView {...defaultProps} withAllDaySlots />);

      expect(screen.getByRole('button', { name: 'All day 2025-11-03' })).toHaveAttribute(
        'tabIndex',
        '0'
      );
      expect(screen.getByRole('button', { name: 'All day 2025-11-04' })).toHaveAttribute(
        'tabIndex',
        '-1'
      );
    });

    it('supports ArrowRight/ArrowLeft to navigate between all-day slots', async () => {
      render(<WeekView {...defaultProps} withAllDaySlots />);

      screen.getByRole('button', { name: 'All day 2025-11-03' }).focus();
      await userEvent.keyboard('{ArrowRight}');
      expect(screen.getByRole('button', { name: 'All day 2025-11-04' })).toHaveFocus();

      await userEvent.keyboard('{ArrowLeft}');
      expect(screen.getByRole('button', { name: 'All day 2025-11-03' })).toHaveFocus();
    });

    it('mirrors ArrowLeft and ArrowRight in rtl direction', async () => {
      render(
        <DirectionProvider initialDirection="rtl" detectDirection={false}>
          <WeekView {...defaultProps} withAllDaySlots startTime="08:00:00" endTime="10:00:00" />
        </DirectionProvider>
      );

      screen.getByRole('button', { name: 'All day 2025-11-04' }).focus();
      await userEvent.keyboard('{ArrowRight}');
      expect(screen.getByRole('button', { name: 'All day 2025-11-03' })).toHaveFocus();

      await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
      expect(screen.getByRole('button', { name: 'All day 2025-11-05' })).toHaveFocus();

      await userEvent.keyboard('{ArrowDown}');
      expect(
        screen.getByRole('button', { name: 'Time slot 2025-11-05 08:00:00 - 09:00:00' })
      ).toHaveFocus();
    });

    it('does not move focus past boundaries in rtl direction', async () => {
      render(
        <DirectionProvider initialDirection="rtl" detectDirection={false}>
          <WeekView {...defaultProps} withAllDaySlots />
        </DirectionProvider>
      );

      const firstAllDaySlot = screen.getByRole('button', { name: 'All day 2025-11-03' });
      firstAllDaySlot.focus();
      await userEvent.keyboard('{ArrowRight}');
      expect(firstAllDaySlot).toHaveFocus();

      const lastAllDaySlot = screen.getByRole('button', { name: 'All day 2025-11-09' });
      lastAllDaySlot.focus();
      await userEvent.keyboard('{ArrowLeft}');
      expect(lastAllDaySlot).toHaveFocus();
    });

    it('supports ArrowDown/ArrowUp to navigate between all-day slot and time slots', async () => {
      render(
        <WeekView {...defaultProps} withAllDaySlots startTime="08:00:00" endTime="10:00:00" />
      );

      screen.getByRole('button', { name: 'All day 2025-11-03' }).focus();
      await userEvent.keyboard('{ArrowDown}');
      expect(
        screen.getByRole('button', { name: 'Time slot 2025-11-03 08:00:00 - 09:00:00' })
      ).toHaveFocus();

      await userEvent.keyboard('{ArrowUp}');
      expect(screen.getByRole('button', { name: 'All day 2025-11-03' })).toHaveFocus();
    });

    it('does not move focus past boundaries', async () => {
      render(<WeekView {...defaultProps} withAllDaySlots />);

      const firstAllDaySlot = screen.getByRole('button', { name: 'All day 2025-11-03' });
      firstAllDaySlot.focus();
      await userEvent.keyboard('{ArrowLeft}');
      expect(firstAllDaySlot).toHaveFocus();

      const lastAllDaySlot = screen.getByRole('button', { name: 'All day 2025-11-09' });
      lastAllDaySlot.focus();
      await userEvent.keyboard('{ArrowRight}');
      expect(lastAllDaySlot).toHaveFocus();
    });
  });

  describe('event interaction callbacks', () => {
    const eventsData = [
      {
        id: 1,
        title: 'Test Event',
        start: '2025-11-03 09:00:00',
        end: '2025-11-03 10:00:00',
        color: 'blue',
        payload: {},
      },
    ];

    it('calls onTimeSlotClick when time slot is clicked', async () => {
      const spy = jest.fn();
      const { container } = render(
        <WeekView
          {...defaultProps}
          startTime="08:00:00"
          endTime="10:00:00"
          intervalMinutes={60}
          onTimeSlotClick={spy}
        />
      );

      const slot = container.querySelector(
        '.mantine-WeekView-weekViewDaySlot[data-hour-start]'
      ) as HTMLButtonElement;
      expect(slot).toBeInTheDocument();
      await userEvent.click(slot);

      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith(
        expect.objectContaining({
          slotStart: '2025-11-03 08:00:00',
          slotEnd: '2025-11-03 09:00:00',
          nativeEvent: expect.any(Object),
        })
      );
    });

    it('calls onAllDaySlotClick when all-day slot is clicked', async () => {
      const spy = jest.fn();
      render(<WeekView {...defaultProps} onAllDaySlotClick={spy} />);

      await userEvent.click(screen.getByRole('button', { name: 'All day 2025-11-05' }));

      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith('2025-11-05', expect.any(Object));
    });

    it('calls onEventClick when event is clicked', async () => {
      const spy = jest.fn();
      render(<WeekView {...defaultProps} events={eventsData} onEventClick={spy} />);

      const event = screen.getByText('Test Event');
      await userEvent.click(event);

      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 1,
          title: 'Test Event',
        }),
        expect.any(Object)
      );
    });

    it('does not call callbacks in static mode', async () => {
      const timeSlotSpy = jest.fn();
      const allDaySlotSpy = jest.fn();
      const eventSpy = jest.fn();

      const { container } = render(
        <WeekView
          {...defaultProps}
          mode="static"
          events={eventsData}
          onTimeSlotClick={timeSlotSpy}
          onAllDaySlotClick={allDaySlotSpy}
          onEventClick={eventSpy}
        />
      );

      const timeSlot = container.querySelector(
        '.mantine-WeekView-weekViewDaySlot[data-hour-start]'
      ) as HTMLButtonElement;
      expect(timeSlot).toBeInTheDocument();

      await userEvent.click(timeSlot);
      await userEvent.click(screen.getByRole('button', { name: 'All day 2025-11-03' }));
      await userEvent.click(screen.getByText('Test Event'));

      expect(timeSlotSpy).not.toHaveBeenCalled();
      expect(allDaySlotSpy).not.toHaveBeenCalled();
      expect(eventSpy).not.toHaveBeenCalled();
    });
  });

  describe('getTimeSlotProps', () => {
    it('spreads props returned by getTimeSlotProps onto time slots', () => {
      const { container } = render(
        <WeekView
          {...defaultProps}
          withAllDaySlots={false}
          startTime="09:00:00"
          endTime="10:59:59"
          intervalMinutes={60}
          getTimeSlotProps={({ start }) => {
            if (start.endsWith('09:00:00')) {
              return { 'data-business': true };
            }
            return undefined;
          }}
        />
      );

      const slots = container.querySelectorAll('.mantine-WeekView-weekViewDaySlot');
      expect(slots[0]).toHaveAttribute('data-business', 'true');
      expect(slots[1]).not.toHaveAttribute('data-business');
    });

    it('composes onClick from getTimeSlotProps with onTimeSlotClick', async () => {
      const externalClickSpy = jest.fn();
      const timeSlotClickSpy = jest.fn();

      const { container } = render(
        <WeekView
          {...defaultProps}
          withAllDaySlots={false}
          startTime="09:00:00"
          endTime="09:59:59"
          intervalMinutes={60}
          onTimeSlotClick={timeSlotClickSpy}
          getTimeSlotProps={() => ({ onClick: externalClickSpy })}
        />
      );

      const slot = container.querySelector(
        '.mantine-WeekView-weekViewDaySlot'
      ) as HTMLButtonElement;
      await userEvent.click(slot);

      expect(timeSlotClickSpy).toHaveBeenCalledTimes(1);
      expect(externalClickSpy).toHaveBeenCalledTimes(1);
    });

    it('does not call getTimeSlotProps onClick in static mode', async () => {
      const externalClickSpy = jest.fn();

      const { container } = render(
        <WeekView
          {...defaultProps}
          withAllDaySlots={false}
          mode="static"
          startTime="09:00:00"
          endTime="09:59:59"
          intervalMinutes={60}
          getTimeSlotProps={() => ({ onClick: externalClickSpy })}
        />
      );

      const slot = container.querySelector(
        '.mantine-WeekView-weekViewDaySlot'
      ) as HTMLButtonElement;
      await userEvent.click(slot);

      expect(externalClickSpy).not.toHaveBeenCalled();
    });
  });

  describe('business hours', () => {
    it('marks slots and labels that contain a business hours boundary as partial', () => {
      const { container } = render(
        <WeekView
          {...defaultProps}
          highlightBusinessHours
          businessHours={['07:42', '19:01:00']}
          intervalMinutes={15}
        />
      );

      const partialSlot = screen.getByLabelText('Time slot 2025-11-03 07:30:00 - 07:45:00');
      expect(partialSlot).toHaveAttribute('data-partial-business-hours');
      expect(partialSlot).not.toHaveAttribute('data-business-hours');
      expect(partialSlot).not.toHaveAttribute('data-non-business-hours');
      expect(partialSlot.style.getPropertyValue('--business-hours-from')).toBe('80%');
      expect(partialSlot.style.getPropertyValue('--business-hours-to')).toBe('100%');

      expect(screen.getByLabelText('Time slot 2025-11-03 07:45:00 - 08:00:00')).toHaveAttribute(
        'data-business-hours'
      );

      const partialLabels = container.querySelectorAll<HTMLElement>(
        '.mantine-WeekView-weekViewSlotLabel[data-partial-business-hours]'
      );
      expect(partialLabels).toHaveLength(2);
      expect(partialLabels[0].style.getPropertyValue('--business-hours-from')).toBe('70%');
      expect(partialLabels[1].style.getPropertyValue('--business-hours-to')).toBe('1.67%');
    });

    it('resolves per-day business hours for partial slots', () => {
      render(
        <WeekView
          {...defaultProps}
          highlightBusinessHours
          businessHours={{ 1: ['09:30:00', '17:00:00'] }}
        />
      );

      const monday = screen.getByLabelText('Time slot 2025-11-03 09:00:00 - 10:00:00');
      expect(monday).toHaveAttribute('data-partial-business-hours');
      expect(monday.style.getPropertyValue('--business-hours-from')).toBe('50%');
      expect(screen.getByLabelText('Time slot 2025-11-04 09:00:00 - 10:00:00')).toHaveAttribute(
        'data-non-business-hours'
      );
    });
  });

  describe('startScrollTime', () => {
    it('scrolls when the date first becomes valid', () => {
      const originalScrollTo = Element.prototype.scrollTo;
      const scrollTo = jest.fn();
      Element.prototype.scrollTo = scrollTo;
      try {
        const { rerender } = render(<WeekView date="" startScrollTime="09:00:00" />);
        expect(scrollTo).not.toHaveBeenCalled();
        rerender(<WeekView {...defaultProps} startScrollTime="09:00:00" />);
        expect(scrollTo).toHaveBeenCalledWith({ left: 0, top: expect.any(Number) });
      } finally {
        Element.prototype.scrollTo = originalScrollTo;
      }
    });

    it('calls scrollTo on mount when startScrollTime is set', () => {
      const scrollToSpy = jest.fn();
      const originalScrollTo = Element.prototype.scrollTo;
      Element.prototype.scrollTo = scrollToSpy;

      render(<WeekView {...defaultProps} startScrollTime="09:00:00" />);

      expect(scrollToSpy).toHaveBeenCalledWith({ left: 0, top: expect.any(Number) });
      Element.prototype.scrollTo = originalScrollTo;
    });

    it('does not call scrollTo when startScrollTime is not provided', () => {
      const scrollToSpy = jest.fn();
      const originalScrollTo = Element.prototype.scrollTo;
      Element.prototype.scrollTo = scrollToSpy;

      render(<WeekView {...defaultProps} />);

      expect(scrollToSpy).not.toHaveBeenCalled();
      Element.prototype.scrollTo = originalScrollTo;
    });
  });

  describe('withAgenda prop', () => {
    it('does not render agenda button by default', () => {
      render(<WeekView {...defaultProps} />);
      expect(screen.queryByText('Agenda')).not.toBeInTheDocument();
    });

    it('shows AgendaView when agenda button is clicked', async () => {
      const { container } = render(<WeekView {...defaultProps} withAgenda />);

      expect(container.querySelector('.mantine-WeekView-agendaView')).not.toBeInTheDocument();

      await userEvent.click(screen.getAllByText('Agenda')[0]);

      expect(container.querySelector('.mantine-WeekView-agendaView')).toBeInTheDocument();
    });

    it('toggles AgendaView off when agenda button is clicked again', async () => {
      const { container } = render(<WeekView {...defaultProps} withAgenda />);
      await userEvent.click(screen.getAllByText('Agenda')[0]);
      expect(container.querySelector('.mantine-WeekView-agendaView')).toBeInTheDocument();

      await userEvent.click(screen.getAllByText('Agenda')[0]);
      expect(container.querySelector('.mantine-WeekView-agendaView')).not.toBeInTheDocument();
    });

    it('passes the visible week as the agenda range', async () => {
      render(<WeekView {...defaultProps} withAgenda />);
      await userEvent.click(screen.getAllByText('Agenda')[0]);
      expect(screen.getByText('November 3, 2025 – November 9, 2025')).toBeInTheDocument();
    });

    it('renders both regular and compact agenda buttons', () => {
      const { container } = render(<WeekView {...defaultProps} withAgenda />);
      const agendaButtons = container.querySelectorAll('[data-type="agenda"]');
      expect(agendaButtons).toHaveLength(2);
    });
  });

  describe('eventResizeInterval prop', () => {
    it('resizes on eventResizeInterval independently of intervalMinutes', () => {
      const rect = {
        top: 0,
        left: 0,
        right: 480,
        bottom: 480,
        width: 480,
        height: 480,
        x: 0,
        y: 0,
        toJSON: () => {},
      };
      const spy = jest
        .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
        .mockReturnValue(rect as DOMRect);
      const onEventResize = jest.fn();

      const { container } = render(
        <WeekView
          date="2025-11-03"
          startTime="08:00:00"
          endTime="16:00:00"
          intervalMinutes={30}
          eventResizeInterval={15}
          withEventResize
          onEventResize={onEventResize}
          events={[
            {
              id: 1,
              title: 'Event',
              start: '2025-11-03 09:00:00',
              end: '2025-11-03 09:30:00',
              color: 'blue',
              payload: {},
            },
          ]}
        />
      );

      const handle = container.querySelector('[data-edge="bottom"]')!;
      fireEvent.pointerDown(handle);
      act(() => {
        // clientY 165 = 165 min from 08:00 = 10:45, a 15-min boundary off the 30-min grid
        document.dispatchEvent(new MouseEvent('pointermove', { clientY: 165 }));
        document.dispatchEvent(new MouseEvent('pointerup'));
      });

      expect(onEventResize).toHaveBeenCalledWith(
        expect.objectContaining({ newEnd: '2025-11-03 10:45:00' })
      );
      spy.mockRestore();
    });
  });

  describe('eventDragInterval prop', () => {
    const dragEvents = [
      {
        id: 1,
        title: 'E',
        start: '2025-11-03 09:00:00',
        end: '2025-11-03 09:30:00',
        color: 'blue',
        payload: {},
      },
    ];

    const fireDrag = (node: Element, type: 'dragStart' | 'dragOver' | 'drop', clientY?: number) => {
      const event = createEvent[type](node);
      Object.defineProperty(event, 'dataTransfer', {
        value: {
          effectAllowed: 'move',
          types: ['application/json'],
          getData: jest.fn(),
          setData: jest.fn(),
        },
      });
      if (clientY !== undefined) {
        Object.defineProperty(event, 'clientY', { value: clientY, configurable: true });
      }
      fireEvent(node, event);
    };

    // Give the target day column's slots distinct 30px rects (clientY 165 -> slot 5, +15px -> 10:45).
    const mockDaySlotRects = (dayColumn: Element) => {
      Array.from(dayColumn.querySelectorAll('.mantine-WeekView-weekViewDaySlot')).forEach(
        (node, i) => {
          (node as HTMLElement).getBoundingClientRect = () =>
            ({
              top: i * 30,
              bottom: (i + 1) * 30,
              left: 0,
              right: 100,
              width: 100,
              height: 30,
              x: 0,
              y: i * 30,
              toJSON: () => {},
            }) as DOMRect;
        }
      );
    };

    it('drops on eventDragInterval independently of intervalMinutes', () => {
      const onEventDrop = jest.fn();
      const { container } = render(
        <WeekView
          date="2025-11-03"
          startTime="08:00:00"
          endTime="16:00:00"
          intervalMinutes={30}
          eventDragInterval={15}
          withEventsDragAndDrop
          onEventDrop={onEventDrop}
          events={dragEvents}
        />
      );

      const dayColumn = container.querySelectorAll('.mantine-WeekView-weekViewDaySlots')[0];
      mockDaySlotRects(dayColumn);
      const eventNode = container.querySelector('[data-event-id="1"]')!;

      fireDrag(eventNode, 'dragStart');
      fireDrag(dayColumn, 'drop', 165);

      expect(onEventDrop).toHaveBeenCalledWith(
        expect.objectContaining({ newStart: expect.stringContaining('10:45:00') })
      );
    });

    it('shows a drag ghost at the snapped position and clears it', () => {
      const { container } = render(
        <WeekView
          date="2025-11-03"
          startTime="08:00:00"
          endTime="16:00:00"
          intervalMinutes={30}
          eventDragInterval={15}
          withEventsDragAndDrop
          onEventDrop={jest.fn()}
          events={dragEvents}
        />
      );

      const dayColumn = container.querySelectorAll('.mantine-WeekView-weekViewDaySlots')[0];
      mockDaySlotRects(dayColumn);
      const eventNode = container.querySelector('[data-event-id="1"]')!;

      fireDrag(eventNode, 'dragStart');
      fireDrag(dayColumn, 'dragOver', 165);

      expect(container.querySelector('.mantine-WeekView-weekViewDragPreview')).toBeInTheDocument();

      fireEvent.dragLeave(dayColumn);
      expect(
        container.querySelector('.mantine-WeekView-weekViewDragPreview')
      ).not.toBeInTheDocument();
    });
  });

  describe('background events', () => {
    const backgroundEventProps: WeekViewProps = {
      date: '2025-11-03 00:00:00',
      events: [
        {
          id: 'bg-1',
          title: 'Unavailable',
          start: '2025-11-03 12:00:00',
          end: '2025-11-03 13:00:00',
          color: 'gray',
          display: 'background',
        },
      ],
    };

    it('renders background events as non-interactive divs by default', async () => {
      const spy = jest.fn();
      const { container } = render(<WeekView {...backgroundEventProps} onEventClick={spy} />);
      const bgEvent = container.querySelector('.mantine-WeekView-weekViewBackgroundEvent')!;

      expect(bgEvent.tagName).toBe('DIV');
      await userEvent.click(bgEvent);
      expect(spy).not.toHaveBeenCalled();
    });

    it('calls onEventClick when a background event is clicked with withInteractiveBackgroundEvents', async () => {
      const spy = jest.fn();
      const { container } = render(
        <WeekView {...backgroundEventProps} withInteractiveBackgroundEvents onEventClick={spy} />
      );
      const bgEvent = container.querySelector('.mantine-WeekView-weekViewBackgroundEvent')!;

      expect(bgEvent.tagName).toBe('BUTTON');
      await userEvent.click(bgEvent);
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy.mock.calls[0][0].id).toBe('bg-1');
    });

    it('does not make background events interactive in static mode', () => {
      const { container } = render(
        <WeekView {...backgroundEventProps} withInteractiveBackgroundEvents mode="static" />
      );
      expect(container.querySelector('.mantine-WeekView-weekViewBackgroundEvent')!.tagName).toBe(
        'DIV'
      );
    });
  });

  describe('background events resize', () => {
    const handleSelector = '.mantine-WeekView-weekViewBackgroundEventResizeHandle';

    const resizeProps: WeekViewProps = {
      date: '2025-11-03 00:00:00',
      startTime: '08:00:00',
      endTime: '16:00:00',
      intervalMinutes: 30,
      events: [
        {
          id: 'bg-1',
          title: 'Unavailable',
          start: '2025-11-03 12:00:00',
          end: '2025-11-03 13:00:00',
          color: 'gray',
          display: 'background',
        },
      ],
    };

    it('renders resize handles with withEventResize and withInteractiveBackgroundEvents', () => {
      const { container } = render(
        <WeekView {...resizeProps} withEventResize withInteractiveBackgroundEvents />
      );

      const handles = container.querySelectorAll(handleSelector);
      expect(handles).toHaveLength(2);
      expect(handles[0]).toHaveAttribute('data-edge', 'top');
      expect(handles[1]).toHaveAttribute('data-edge', 'bottom');
    });

    it('does not render resize handles without withInteractiveBackgroundEvents', () => {
      const { container } = render(<WeekView {...resizeProps} withEventResize />);
      expect(container.querySelector(handleSelector)).not.toBeInTheDocument();
    });

    it('does not render resize handles on all day background events', () => {
      const { container } = render(
        <WeekView
          {...resizeProps}
          withEventResize
          withInteractiveBackgroundEvents
          events={[
            {
              id: 'bg-all-day',
              title: 'Holiday',
              start: '2025-11-03 00:00:00',
              end: '2025-11-04 00:00:00',
              color: 'gray',
              display: 'background',
            },
          ]}
        />
      );

      expect(container.querySelector(handleSelector)).not.toBeInTheDocument();
    });

    it('previews a resize only on the day segment being dragged', () => {
      const spy = jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
        top: 0,
        left: 0,
        right: 480,
        bottom: 480,
        width: 480,
        height: 480,
        x: 0,
        y: 0,
        toJSON: () => {},
      } as DOMRect);

      const { container } = render(
        <WeekView
          {...resizeProps}
          withEventResize
          withInteractiveBackgroundEvents
          events={[
            {
              id: 'bg-overnight',
              title: 'Maintenance',
              start: '2025-11-03 14:00:00',
              end: '2025-11-04 10:00:00',
              color: 'gray',
              display: 'background',
            },
          ]}
        />
      );

      const segments = container.querySelectorAll('.mantine-WeekView-weekViewBackgroundEvent');
      expect(segments).toHaveLength(2);

      fireEvent.pointerDown(segments[1].querySelector('[data-edge="bottom"]')!);
      act(() => {
        document.dispatchEvent(new MouseEvent('pointermove', { clientY: 420 }));
      });

      expect(segments[1]).toHaveAttribute('data-resizing');
      expect(segments[0]).not.toHaveAttribute('data-resizing');

      act(() => {
        document.dispatchEvent(new MouseEvent('pointerup'));
      });
      spy.mockRestore();
    });

    it('calls onEventResize when a background event edge is dragged', () => {
      const spy = jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
        top: 0,
        left: 0,
        right: 480,
        bottom: 480,
        width: 480,
        height: 480,
        x: 0,
        y: 0,
        toJSON: () => {},
      } as DOMRect);
      const onEventResize = jest.fn();

      const { container } = render(
        <WeekView
          {...resizeProps}
          withEventResize
          withInteractiveBackgroundEvents
          onEventResize={onEventResize}
        />
      );

      fireEvent.pointerDown(container.querySelectorAll(handleSelector)[1]);
      act(() => {
        document.dispatchEvent(new MouseEvent('pointermove', { clientY: 360 }));
        document.dispatchEvent(new MouseEvent('pointerup'));
      });

      expect(onEventResize).toHaveBeenCalledWith(
        expect.objectContaining({
          eventId: 'bg-1',
          newStart: '2025-11-03 12:00:00',
          newEnd: '2025-11-03 14:00:00',
        })
      );
      spy.mockRestore();
    });
  });

  describe('all-day drag and drop', () => {
    const allDayDragEvent = {
      id: 'all-day-1',
      title: 'Conference',
      start: '2025-11-03 00:00:00',
      end: '2025-11-04 00:00:00',
      color: 'blue',
      payload: {},
    };

    const timedDragEvent = {
      id: 'timed-1',
      title: 'Standup',
      start: '2025-11-03 09:30:00',
      end: '2025-11-03 10:30:00',
      color: 'blue',
      payload: {},
    };

    const fireDrag = (node: Element, type: 'dragStart' | 'dragOver' | 'drop', clientY?: number) => {
      const event = createEvent[type](node);
      Object.defineProperty(event, 'dataTransfer', {
        value: {
          effectAllowed: 'move',
          types: ['application/json'],
          getData: jest.fn(),
          setData: jest.fn(),
        },
      });
      if (clientY !== undefined) {
        Object.defineProperty(event, 'clientY', { value: clientY, configurable: true });
      }
      fireEvent(node, event);
    };

    const getAllDaySlots = (container: HTMLElement) =>
      container.querySelectorAll('.mantine-WeekView-weekViewAllDaySlotsList > button');

    it('sets data-event-interaction on weekViewRoot while an all-day event is dragged', () => {
      const { container } = render(
        <WeekView {...defaultProps} withEventsDragAndDrop events={[allDayDragEvent]} />
      );

      const root = container.querySelector('.mantine-WeekView-weekViewRoot')!;
      expect(root).not.toHaveAttribute('data-event-interaction');

      const eventNode = container.querySelector('[data-event-id="all-day-1"]')!;
      fireDrag(eventNode, 'dragStart');
      expect(root).toHaveAttribute('data-event-interaction');

      fireEvent.dragEnd(eventNode);
      expect(root).not.toHaveAttribute('data-event-interaction');
    });

    it('moves an all-day event to another all-day slot keeping its duration', () => {
      const onEventDrop = jest.fn();
      const { container } = render(
        <WeekView
          date="2026-03-09"
          withEventsDragAndDrop
          onEventDrop={onEventDrop}
          events={[
            { ...allDayDragEvent, start: '2026-03-10 00:00:00', end: '2026-03-11 00:00:00' },
          ]}
        />
      );

      fireDrag(container.querySelector('[data-event-id="all-day-1"]')!, 'dragStart');
      fireDrag(getAllDaySlots(container)[3], 'drop');

      expect(onEventDrop).toHaveBeenCalledTimes(1);
      expect(onEventDrop.mock.calls[0][0]).toMatchObject({
        newStart: '2026-03-12 00:00:00',
        newEnd: '2026-03-13 00:00:00',
      });
    });

    it('calls onEventDrop keeping the time of day when a timed event is dropped on an all-day slot', () => {
      const onEventDrop = jest.fn();
      const onExternalEventDrop = jest.fn();
      const { container } = render(
        <WeekView
          {...defaultProps}
          withEventsDragAndDrop
          onEventDrop={onEventDrop}
          onExternalEventDrop={onExternalEventDrop}
          events={[timedDragEvent]}
        />
      );

      fireDrag(container.querySelector('[data-event-id="timed-1"]')!, 'dragStart');
      fireDrag(getAllDaySlots(container)[2], 'dragOver');
      fireDrag(getAllDaySlots(container)[2], 'drop');

      expect(onExternalEventDrop).not.toHaveBeenCalled();
      expect(onEventDrop).toHaveBeenCalledTimes(1);
      expect(onEventDrop.mock.calls[0][0]).toMatchObject({
        eventId: 'timed-1',
        newStart: '2025-11-05 09:30:00',
        newEnd: '2025-11-05 10:30:00',
      });
    });

    it('calls onEventDrop when an all-day event is dropped on a time slot', () => {
      const onEventDrop = jest.fn();
      const onExternalEventDrop = jest.fn();
      const onEventDragEnd = jest.fn();
      const { container } = render(
        <WeekView
          {...defaultProps}
          withAllDaySlots
          withEventsDragAndDrop
          onEventDrop={onEventDrop}
          onExternalEventDrop={onExternalEventDrop}
          onEventDragEnd={onEventDragEnd}
          events={[allDayDragEvent]}
        />
      );

      const dayColumn = container.querySelectorAll('.mantine-WeekView-weekViewDaySlots')[1];
      Array.from(dayColumn.querySelectorAll('.mantine-WeekView-weekViewDaySlot')).forEach(
        (node, i) => {
          (node as HTMLElement).getBoundingClientRect = () =>
            ({ top: i * 30, bottom: (i + 1) * 30, height: 30 }) as DOMRect;
        }
      );

      const eventNode = container.querySelector('[data-event-id="all-day-1"]')!;
      fireDrag(eventNode, 'dragStart');
      fireDrag(dayColumn, 'drop', 9 * 30 + 5);
      fireEvent.dragEnd(eventNode);

      expect(onExternalEventDrop).not.toHaveBeenCalled();
      expect(onEventDrop).toHaveBeenCalledTimes(1);
      expect(onEventDrop.mock.calls[0][0]).toMatchObject({
        eventId: 'all-day-1',
        newStart: '2025-11-04 09:00:00',
      });
      expect(onEventDragEnd).toHaveBeenCalledTimes(1);
    });
  });

  it('positions events from the calendar inline start even when event text has a different direction', () => {
    const allDay = { start: '2025-11-04 00:00:00', end: '2025-11-05 00:00:00', color: 'blue' };
    const timed = { start: '2025-11-04 10:00:00', end: '2025-11-04 11:00:00', color: 'blue' };
    const { container } = render(
      <WeekView
        {...defaultProps}
        dir="rtl"
        renderEvent={(_, props) => <UnstyledButton {...props} dir="ltr" />}
        withInteractiveBackgroundEvents
        events={[
          { ...allDay, id: 1, title: 'All day' },
          { ...allDay, id: 2, title: 'Background', display: 'background' },
          { ...timed, id: 3, title: 'Overlapping 1' },
          { ...timed, id: 4, title: 'Overlapping 2' },
        ]}
      />
    );

    const expectedOffsets = { 1: 100 / 7, 2: 100 / 7, 3: 0, 4: 50 };

    for (const [id, offset] of Object.entries(expectedOffsets)) {
      const event = container.querySelector<HTMLElement>(`[data-event-id="${id}"]`)!;
      expect(event.dir).toBe('ltr');
      expect(parseFloat(event.style.insetInline.replace('calc(', ''))).toBeCloseTo(offset);
    }
  });

  describe('eventOverlapMode', () => {
    const overlappingEvents = [
      {
        id: 1,
        title: 'First',
        start: '2025-11-03 10:00:00',
        end: '2025-11-03 12:00:00',
        color: 'blue',
      },
      {
        id: 2,
        title: 'Second',
        start: '2025-11-03 10:30:00',
        end: '2025-11-03 12:00:00',
        color: 'violet',
      },
      {
        id: 3,
        title: 'Third',
        start: '2025-11-03 11:00:00',
        end: '2025-11-03 12:00:00',
        color: 'cyan',
      },
    ];

    const getEventStyles = (container: HTMLElement) =>
      Array.from(container.querySelectorAll<HTMLElement>('[data-event-id]')).map((element) => ({
        insetInline: element.style.insetInline,
        width: element.style.width,
        zIndex: element.style.getPropertyValue('--event-z-index'),
        zIndexRaised: element.style.getPropertyValue('--event-z-index-raised'),
        cascade: element.hasAttribute('data-cascade'),
      }));

    it('splits the available width between overlapping events by default', () => {
      const { container } = render(<WeekView {...defaultProps} events={overlappingEvents} />);

      expect(getEventStyles(container)).toStrictEqual([
        {
          insetInline: '0%',
          width: '33.333333333333336%',
          zIndex: '3',
          zIndexRaised: '6',
          cascade: false,
        },
        {
          insetInline: '33.333333333333336%',
          width: '33.333333333333336%',
          zIndex: '4',
          zIndexRaised: '6',
          cascade: false,
        },
        {
          insetInline: '66.66666666666667%',
          width: '33.333333333333336%',
          zIndex: '5',
          zIndexRaised: '6',
          cascade: false,
        },
      ]);
    });

    it('indents and stacks overlapping events when eventOverlapMode is cascade', () => {
      const { container } = render(
        <WeekView {...defaultProps} events={overlappingEvents} eventOverlapMode="cascade" />
      );

      expect(getEventStyles(container)).toStrictEqual([
        { insetInline: '0%', width: '100%', zIndex: '3', zIndexRaised: '6', cascade: true },
        { insetInline: '20%', width: '80%', zIndex: '4', zIndexRaised: '6', cascade: true },
        { insetInline: '40%', width: '60%', zIndex: '5', zIndexRaised: '6', cascade: true },
      ]);
    });

    it('applies the default raise delay of 600ms', () => {
      const { container } = render(
        <WeekView {...defaultProps} events={overlappingEvents} eventOverlapMode="cascade" />
      );
      const root = container.querySelector('.mantine-WeekView-weekViewRoot') as HTMLElement;

      expect(root.style.getPropertyValue('--event-raise-delay')).toBe('600ms');
    });

    it('supports a custom eventOverlapRaiseDelay', () => {
      const { container } = render(
        <WeekView
          {...defaultProps}
          events={overlappingEvents}
          eventOverlapMode="cascade"
          eventOverlapRaiseDelay={250}
        />
      );
      const root = container.querySelector('.mantine-WeekView-weekViewRoot') as HTMLElement;

      expect(root.style.getPropertyValue('--event-raise-delay')).toBe('250ms');
    });
  });

  describe('drop validation', () => {
    const movingEvent = {
      id: 1,
      title: 'Moving',
      start: '2025-11-03 09:00:00',
      end: '2025-11-03 09:30:00',
      color: 'blue',
      payload: {},
    };

    const blockingEvent = {
      id: 2,
      title: 'Blocking',
      start: '2025-11-03 10:45:00',
      end: '2025-11-03 11:15:00',
      color: 'red',
      payload: {},
    };

    const fireDrag = (node: Element, type: 'dragStart' | 'dragOver' | 'drop', clientY?: number) => {
      const event = createEvent[type](node);
      Object.defineProperty(event, 'dataTransfer', {
        value: {
          effectAllowed: 'move',
          types: ['application/json'],
          getData: jest.fn(),
          setData: jest.fn(),
        },
      });
      if (clientY !== undefined) {
        Object.defineProperty(event, 'clientY', { value: clientY, configurable: true });
      }
      fireEvent(node, event);
    };

    const mockDaySlotRects = (dayColumn: Element) => {
      Array.from(dayColumn.querySelectorAll('.mantine-WeekView-weekViewDaySlot')).forEach(
        (node, i) => {
          (node as HTMLElement).getBoundingClientRect = () =>
            ({
              top: i * 30,
              bottom: (i + 1) * 30,
              left: 0,
              right: 100,
              width: 100,
              height: 30,
              x: 0,
              y: i * 30,
              toJSON: () => {},
            }) as DOMRect;
        }
      );
    };

    // clientY 165 snaps the dragged event to 10:45, which collides with `blockingEvent`.
    const dropOnBlockedSlot = (props: Partial<WeekViewProps>) => {
      const { container } = render(
        <WeekView
          date="2025-11-03"
          startTime="08:00:00"
          endTime="16:00:00"
          intervalMinutes={30}
          eventDragInterval={15}
          withEventsDragAndDrop
          events={[movingEvent, blockingEvent]}
          {...props}
        />
      );

      const dayColumn = container.querySelectorAll('.mantine-WeekView-weekViewDaySlots')[0];
      mockDaySlotRects(dayColumn);

      fireDrag(container.querySelector('[data-event-id="1"]')!, 'dragStart');
      fireDrag(dayColumn, 'drop', 165);
    };

    it('does not call onEventDrop when preventEventOverlap finds a conflict', () => {
      const onEventDrop = jest.fn();
      dropOnBlockedSlot({ onEventDrop, preventEventOverlap: true });

      expect(onEventDrop).not.toHaveBeenCalled();
    });

    it('calls onEventPlacementRejected with the conflicting event', () => {
      const onEventPlacementRejected = jest.fn();
      dropOnBlockedSlot({
        onEventDrop: jest.fn(),
        onEventPlacementRejected,
        preventEventOverlap: true,
      });

      expect(onEventPlacementRejected).toHaveBeenCalledTimes(1);
      expect(onEventPlacementRejected.mock.calls[0][0]).toMatchObject({
        action: 'drop',
        reason: 'overlap',
        start: '2025-11-03 10:45:00',
      });
      expect(onEventPlacementRejected.mock.calls[0][0].conflicts).toHaveLength(1);
      expect(onEventPlacementRejected.mock.calls[0][0].conflicts[0].id).toBe(2);
    });

    it('calls onEventDrop when preventEventOverlap is not set', () => {
      const onEventDrop = jest.fn();
      dropOnBlockedSlot({ onEventDrop });

      expect(onEventDrop).toHaveBeenCalledTimes(1);
    });

    it('does not call onEventDrop when canDropEvent returns false', () => {
      const onEventDrop = jest.fn();
      dropOnBlockedSlot({ onEventDrop, canDropEvent: () => false });

      expect(onEventDrop).not.toHaveBeenCalled();
    });

    const dragOverSlot = (props: Partial<WeekViewProps>, clientY: number) => {
      const { container } = render(
        <WeekView
          date="2025-11-03"
          startTime="08:00:00"
          endTime="16:00:00"
          intervalMinutes={30}
          eventDragInterval={15}
          withEventsDragAndDrop
          onEventDrop={jest.fn()}
          events={[movingEvent, blockingEvent]}
          {...props}
        />
      );

      const dayColumn = container.querySelectorAll('.mantine-WeekView-weekViewDaySlots')[0];
      mockDaySlotRects(dayColumn);

      fireDrag(container.querySelector('[data-event-id="1"]')!, 'dragStart');
      fireDrag(dayColumn, 'dragOver', clientY);

      return container.querySelector('.mantine-WeekView-weekViewDragPreview');
    };

    it('marks the drag ghost as invalid over a conflicting slot', () => {
      const ghost = dragOverSlot({ preventEventOverlap: true }, 165);

      expect(ghost).toBeInTheDocument();
      expect(ghost).toHaveAttribute('data-invalid');
    });

    it('does not mark the drag ghost as invalid over a free slot', () => {
      const ghost = dragOverSlot({ preventEventOverlap: true }, 15);

      expect(ghost).toBeInTheDocument();
      expect(ghost).not.toHaveAttribute('data-invalid');
    });

    it('never marks the drag ghost as invalid when validation is off', () => {
      const ghost = dragOverSlot({}, 165);

      expect(ghost).toBeInTheDocument();
      expect(ghost).not.toHaveAttribute('data-invalid');
    });
  });

  describe('resize validation', () => {
    const rect = {
      top: 0,
      left: 0,
      right: 480,
      bottom: 480,
      width: 480,
      height: 480,
      x: 0,
      y: 0,
      toJSON: () => {},
    };

    const resizingEvent = {
      id: 1,
      title: 'Resizing',
      start: '2025-11-03 09:00:00',
      end: '2025-11-03 09:30:00',
      color: 'blue',
      payload: {},
    };

    const blockingEvent = {
      id: 2,
      title: 'Blocking',
      start: '2025-11-03 10:00:00',
      end: '2025-11-03 11:00:00',
      color: 'red',
      payload: {},
    };

    // 480px for 08:00–16:00: clientY 165 drags the bottom edge of the 09:00 event to 10:45.
    const resizeBottomEdgeTo1045 = (props: Partial<WeekViewProps>) => {
      const spy = jest
        .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
        .mockReturnValue(rect as DOMRect);
      const { container } = render(
        <WeekView
          date="2025-11-03"
          startTime="08:00:00"
          endTime="16:00:00"
          intervalMinutes={30}
          eventResizeInterval={15}
          withEventResize
          events={[resizingEvent, blockingEvent]}
          {...props}
        />
      );

      const isInvalid = () =>
        container.querySelector('[data-event-id="1"]')!.hasAttribute('data-invalid');

      fireEvent.pointerDown(container.querySelector('[data-event-id="1"] [data-edge="bottom"]')!);
      act(() => {
        document.dispatchEvent(new MouseEvent('pointermove', { clientY: 165 }));
      });
      const invalidWhileResizing = isInvalid();

      act(() => {
        document.dispatchEvent(new MouseEvent('pointerup'));
      });
      const invalidAfterRelease = isInvalid();

      spy.mockRestore();
      return { invalidWhileResizing, invalidAfterRelease };
    };

    it('commits the resize when the new range is allowed', () => {
      const onEventResize = jest.fn();
      const { invalidWhileResizing } = resizeBottomEdgeTo1045({
        onEventResize,
        preventEventOverlap: true,
        events: [resizingEvent],
      });

      expect(invalidWhileResizing).toBe(false);
      expect(onEventResize).toHaveBeenCalledWith(
        expect.objectContaining({ newEnd: '2025-11-03 10:45:00' })
      );
    });

    it('marks the resizing event as invalid and rejects the resize when preventEventOverlap finds a conflict', () => {
      const onEventResize = jest.fn();
      const onEventPlacementRejected = jest.fn();
      const { invalidWhileResizing, invalidAfterRelease } = resizeBottomEdgeTo1045({
        onEventResize,
        onEventPlacementRejected,
        preventEventOverlap: true,
      });

      expect(invalidWhileResizing).toBe(true);
      expect(invalidAfterRelease).toBe(false);
      expect(onEventResize).not.toHaveBeenCalled();
      expect(onEventPlacementRejected).toHaveBeenCalledTimes(1);
      expect(onEventPlacementRejected.mock.calls[0][0]).toMatchObject({
        action: 'resize',
        edge: 'end',
        reason: 'overlap',
        start: '2025-11-03 09:00:00',
        end: '2025-11-03 10:45:00',
      });
      expect(onEventPlacementRejected.mock.calls[0][0].conflicts[0].id).toBe(2);
    });

    it('rejects the resize when canResizeEventTo returns false', () => {
      const onEventResize = jest.fn();
      const onEventPlacementRejected = jest.fn();
      const { invalidWhileResizing } = resizeBottomEdgeTo1045({
        onEventResize,
        onEventPlacementRejected,
        canResizeEventTo: () => false,
        events: [resizingEvent],
      });

      expect(invalidWhileResizing).toBe(true);
      expect(onEventResize).not.toHaveBeenCalled();
      expect(onEventPlacementRejected).toHaveBeenCalledTimes(1);
      expect(onEventPlacementRejected.mock.calls[0][0]).toMatchObject({
        action: 'resize',
        reason: 'rejected',
        conflicts: [],
      });
    });
  });

  describe('header week label', () => {
    it('does not zero-pad days and appends the year once', () => {
      render(<WeekView date="2026-10-05" />);
      expect(screen.getByText('Oct 5 – Oct 11, 2026')).toBeInTheDocument();
    });

    it('does not append the year when weekLabelFormat includes it', () => {
      render(<WeekView date="2026-10-12" weekLabelFormat="MMMM D, YYYY" />);
      expect(screen.getByText('October 12, 2026 – October 18, 2026')).toBeInTheDocument();
    });

    it('shows both years for a week across New Year', () => {
      render(<WeekView date="2025-12-31" />);
      expect(screen.getByText('Dec 29, 2025 – Jan 4, 2026')).toBeInTheDocument();
    });
  });

  describe('current time bubble format', () => {
    it('adds minutes to an hour-only slotLabelFormat', () => {
      const { container } = render(
        <WeekView
          {...defaultProps}
          slotLabelFormat="h A"
          getCurrentTime={() => '2025-11-04 14:44:00'}
        />
      );

      expect(
        container.querySelector('.mantine-WeekView-currentTimeIndicatorTimeBubble')
      ).toHaveTextContent('2:44 PM');
    });
  });

  describe('today', () => {
    it('highlights today by default, based on getCurrentTime', () => {
      const { container, rerender } = render(
        <WeekView {...defaultProps} getCurrentTime={() => '2025-11-05 10:00:00'} />
      );

      const getDays = () => container.querySelectorAll('.mantine-WeekView-weekViewDay');
      expect(getDays()[2]).toHaveAttribute('data-today');
      expect(container.querySelectorAll('.mantine-WeekView-weekViewDay[data-today]')).toHaveLength(
        1
      );

      rerender(
        <WeekView
          {...defaultProps}
          highlightToday={false}
          getCurrentTime={() => '2025-11-05 10:00:00'}
        />
      );
      expect(container.querySelectorAll('.mantine-WeekView-weekViewDay[data-today]')).toHaveLength(
        0
      );
    });
  });

  describe('static mode all-day slots', () => {
    it('removes all-day slots from the tab order and keyboard navigation', () => {
      const { container } = render(<WeekView {...defaultProps} mode="static" />);
      const allDaySlots = container.querySelectorAll(
        '.mantine-WeekView-weekViewAllDaySlotsList > .mantine-WeekView-weekViewDaySlot'
      );

      allDaySlots.forEach((slot) => {
        expect(slot).toHaveAttribute('tabindex', '-1');
        expect(slot).toHaveAttribute('data-static');
      });

      (allDaySlots[0] as HTMLElement).focus();
      fireEvent.keyDown(allDaySlots[0], { key: 'ArrowDown' });
      fireEvent.keyDown(allDaySlots[0], { key: 'ArrowRight' });
      expect(document.activeElement).toBe(allDaySlots[0]);
    });
  });

  describe('all-day events renderEventBody', () => {
    it('renders all-day events with renderEventBody', () => {
      const { container } = render(
        <WeekView
          {...defaultProps}
          events={[
            {
              id: 'all-day',
              title: 'Conference',
              start: '2025-11-03 00:00:00',
              end: '2025-11-05 00:00:00',
              color: 'blue',
              payload: {},
            },
          ]}
          renderEventBody={(event) => <span data-custom-body>{event.title} custom</span>}
        />
      );

      expect(
        container.querySelector('[data-event-id="all-day"] [data-custom-body]')
      ).toHaveTextContent('Conference custom');
    });
  });

  describe('getTimeSlotProps handlers', () => {
    it('calls onKeyDown, onPointerDown and onDragOver from getTimeSlotProps in addition to internal handlers', () => {
      const onKeyDown = jest.fn();
      const onPointerDown = jest.fn();
      const onDragOver = jest.fn();
      const { container } = render(
        <WeekView
          {...defaultProps}
          withAllDaySlots={false}
          withDragSlotSelect
          withEventsDragAndDrop
          getTimeSlotProps={() => ({ onKeyDown, onPointerDown, onDragOver })}
        />
      );

      const slots = container.querySelectorAll(
        '.mantine-WeekView-weekViewDaySlots > .mantine-WeekView-weekViewDaySlot'
      );
      (slots[0] as HTMLElement).focus();
      fireEvent.keyDown(slots[0], { key: 'ArrowDown' });
      expect(onKeyDown).toHaveBeenCalledTimes(1);
      expect(document.activeElement).toBe(slots[1]);

      fireEvent.pointerDown(slots[1]);
      expect(onPointerDown).toHaveBeenCalledTimes(1);
      expect(slots[1]).toHaveAttribute('data-drag-selected');

      const dragOver = createEvent.dragOver(slots[1]);
      fireEvent(slots[1], dragOver);
      expect(onDragOver).toHaveBeenCalledTimes(1);
      expect(dragOver.defaultPrevented).toBe(true);
    });
  });
});

describe('@mantine/schedule/WeekView RTL arrow keys', () => {
  const renderRtl = (ui: React.ReactElement) =>
    render(<DirectionProvider initialDirection="rtl">{ui}</DirectionProvider>);

  it('mirrors ArrowLeft and ArrowRight for time slots, weekdays and all-day slots', async () => {
    const { container } = renderRtl(
      <WeekView {...defaultProps} startTime="08:00:00" endTime="10:00:00" />
    );

    screen.getByRole('button', { name: 'Time slot 2025-11-03 08:00:00 - 09:00:00' }).focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(
      screen.getByRole('button', { name: 'Time slot 2025-11-04 08:00:00 - 09:00:00' })
    ).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(
      screen.getByRole('button', { name: 'Time slot 2025-11-03 08:00:00 - 09:00:00' })
    ).toHaveFocus();

    screen.getByRole('button', { name: 'Mon 3' }).focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByRole('button', { name: 'Tue 4' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Mon 3' })).toHaveFocus();

    const allDaySlots = container.querySelectorAll<HTMLElement>(
      '.mantine-WeekView-weekViewAllDaySlotsList > .mantine-WeekView-weekViewDaySlot'
    );
    allDaySlots[0].focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(allDaySlots[1]).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(allDaySlots[0]).toHaveFocus();
  });
});

describe('@mantine/schedule/WeekView background events clipped edges', () => {
  it('marks and does not resize the clipped edges of a background event that spans midnight', () => {
    const spy = jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      top: 0,
      left: 0,
      right: 1440,
      bottom: 1440,
      width: 1440,
      height: 1440,
      x: 0,
      y: 0,
      toJSON: () => {},
    } as DOMRect);
    const onEventResize = jest.fn();
    const { container } = render(
      <WeekView
        date="2025-11-03"
        withEventResize
        withInteractiveBackgroundEvents
        onEventResize={onEventResize}
        events={[
          {
            id: 'bg-night',
            title: 'Maintenance',
            start: '2025-11-03 22:00:00',
            end: '2025-11-04 02:00:00',
            color: 'gray',
            display: 'background',
          },
        ]}
      />
    );

    const [monday, tuesday] = Array.from(
      container.querySelectorAll('.mantine-WeekView-weekViewBackgroundEvent')
    );
    expect(monday).toHaveAttribute('data-continues-after');
    expect(monday).not.toHaveAttribute('data-continues-before');
    expect(tuesday).toHaveAttribute('data-continues-before');
    expect(tuesday).not.toHaveAttribute('data-continues-after');

    fireEvent.pointerDown(monday.querySelector('[data-edge="bottom"]')!);
    act(() => {
      document.dispatchEvent(new MouseEvent('pointermove', { clientY: 1380 }));
      document.dispatchEvent(new MouseEvent('pointerup'));
    });
    fireEvent.pointerDown(tuesday.querySelector('[data-edge="top"]')!);
    act(() => {
      document.dispatchEvent(new MouseEvent('pointermove', { clientY: 60 }));
      document.dispatchEvent(new MouseEvent('pointerup'));
    });
    expect(onEventResize).not.toHaveBeenCalled();
    spy.mockRestore();
  });
});

describe('@mantine/schedule/WeekView slotLabelInterval', () => {
  const props: WeekViewProps = {
    ...defaultProps,
    startTime: '08:00:00',
    endTime: '12:00:00',
    intervalMinutes: 15,
    withAllDaySlots: false,
  };

  const getLabels = (container: HTMLElement) =>
    Array.from(container.querySelectorAll<HTMLElement>('.mantine-WeekView-weekViewSlotLabel'));

  it('renders one label per hour by default', () => {
    const { container } = render(<WeekView {...props} />);
    const labels = getLabels(container);
    expect(labels).toHaveLength(4);
    expect(labels[0]).not.toHaveAttribute('data-sub-hour');
    expect(labels[0].style.getPropertyValue('--slot-label-size')).toBe('1');
  });

  it('renders a label for every slot with slotLabelInterval equal to intervalMinutes', () => {
    const { container } = render(<WeekView {...props} slotLabelInterval={15} />);
    const labels = getLabels(container);
    expect(labels).toHaveLength(16);
    expect(labels[1].textContent).toBe('08:15');
    expect(labels[0]).toHaveAttribute('data-hour-start');
    expect(labels[1]).toHaveAttribute('data-sub-hour');
    expect(labels[1].style.getPropertyValue('--slot-label-size')).toBe('0.25');
  });

  it('renders a label every 30 minutes with slotLabelInterval={30}', () => {
    const { container } = render(<WeekView {...props} slotLabelInterval={30} />);
    const labels = getLabels(container);
    expect(labels).toHaveLength(8);
    expect(labels[0].style.getPropertyValue('--slot-label-size')).toBe('0.5');
  });

  it('falls back to hour labels for invalid slotLabelInterval values', () => {
    const { container } = render(<WeekView {...props} slotLabelInterval={7} />);
    expect(getLabels(container)).toHaveLength(4);
  });

  it('rounds slotLabelInterval up to a multiple of intervalMinutes', () => {
    const { container } = render(<WeekView {...props} slotLabelInterval={20} />);
    expect(getLabels(container)).toHaveLength(8);
  });

  it('never renders labels more often than slots', () => {
    const { container } = render(<WeekView {...props} slotLabelInterval={5} />);
    expect(getLabels(container)).toHaveLength(16);
  });

  it('renders an empty leading label when startTime is before the first label', () => {
    const { container } = render(<WeekView {...props} startTime="08:30:00" />);
    const labels = getLabels(container);
    expect(labels).toHaveLength(4);
    expect(labels[0].textContent).toBe('');
    expect(labels[0].style.getPropertyValue('--slot-label-size')).toBe('0.5');
    expect(labels[1].textContent).toBe('09:00');
  });

  it('sizes labels to the slots when intervalMinutes is longer than an hour', () => {
    const { container } = render(
      <WeekView {...props} startTime="09:00:00" endTime="15:00:00" intervalMinutes={120} />
    );
    const labels = getLabels(container);
    expect(labels.map((label) => label.textContent)).toEqual(['09:00', '11:00', '13:00']);
    expect(labels[0].style.getPropertyValue('--slot-label-size')).toBe('2');
  });
});
