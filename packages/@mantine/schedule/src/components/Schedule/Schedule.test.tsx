import 'dayjs/locale/ru';
import { createEvent, fireEvent } from '@testing-library/react';
import { DatesProvider } from '@mantine/dates';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { Schedule, ScheduleProps, ScheduleStylesNames } from './Schedule';

const defaultProps: ScheduleProps = {
  date: '2024-01-15',
  events: [
    {
      id: 1,
      title: 'Team Meeting',
      start: '2024-01-15 10:00:00',
      end: '2024-01-15 11:00:00',
      color: 'blue',
      payload: {},
    },
    {
      id: 2,
      title: 'Project Review',
      start: '2024-01-16 14:00:00',
      end: '2024-01-16 16:00:00',
      color: 'green',
      payload: {},
    },
  ],
};

describe('@mantine/schedule/Schedule', () => {
  tests.itSupportsSystemProps<ScheduleProps, ScheduleStylesNames>({
    component: Schedule,
    props: defaultProps,
    displayName: '@mantine/schedule/Schedule',
    providerStylesApi: false,
    stylesApiSelectors: ['root'],
    attributes: false,
  });

  it('renders week view by default', () => {
    const { container } = render(<Schedule {...defaultProps} />);
    expect(container.querySelector('.mantine-WeekView-weekView')).toBeInTheDocument();
  });

  it('supports defaultView prop', () => {
    const { container: dayContainer } = render(<Schedule {...defaultProps} defaultView="day" />);
    expect(dayContainer.querySelector('.mantine-DayView-dayView')).toBeInTheDocument();

    const { container: monthContainer } = render(
      <Schedule {...defaultProps} defaultView="month" />
    );
    expect(monthContainer.querySelector('.mantine-MonthView-monthView')).toBeInTheDocument();

    const { container: yearContainer } = render(<Schedule {...defaultProps} defaultView="year" />);
    expect(yearContainer.querySelector('.mantine-YearView-yearView')).toBeInTheDocument();
  });

  it('supports controlled view prop', () => {
    const { container, rerender } = render(<Schedule {...defaultProps} view="day" />);
    expect(container.querySelector('.mantine-DayView-dayView')).toBeInTheDocument();

    rerender(<Schedule {...defaultProps} view="week" />);
    expect(container.querySelector('.mantine-WeekView-weekView')).toBeInTheDocument();

    rerender(<Schedule {...defaultProps} view="month" />);
    expect(container.querySelector('.mantine-MonthView-monthView')).toBeInTheDocument();

    rerender(<Schedule {...defaultProps} view="year" />);
    expect(container.querySelector('.mantine-YearView-yearView')).toBeInTheDocument();
  });

  it('calls onViewChange when view is changed via header controls', async () => {
    const spy = jest.fn();
    render(<Schedule {...defaultProps} defaultView="week" onViewChange={spy} />);

    await userEvent.click(screen.getByRole('tab', { name: 'Switch to day view' }));
    expect(spy).toHaveBeenCalledWith('day');

    await userEvent.click(screen.getByRole('tab', { name: 'Switch to month view' }));
    expect(spy).toHaveBeenCalledWith('month');

    await userEvent.click(screen.getByRole('tab', { name: 'Switch to year view' }));
    expect(spy).toHaveBeenCalledWith('year');
  });

  it('supports uncontrolled view switching', async () => {
    const { container } = render(<Schedule {...defaultProps} defaultView="week" />);
    expect(container.querySelector('.mantine-WeekView-weekView')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('tab', { name: 'Switch to day view' }));
    expect(container.querySelector('.mantine-DayView-dayView')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('tab', { name: 'Switch to month view' }));
    expect(container.querySelector('.mantine-MonthView-monthView')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('tab', { name: 'Switch to year view' }));
    expect(container.querySelector('.mantine-YearView-yearView')).toBeInTheDocument();
  });

  it('calls onDateChange when date is changed via navigation', async () => {
    const spy = jest.fn();
    render(<Schedule {...defaultProps} defaultView="week" onDateChange={spy} />);

    await userEvent.click(screen.getByRole('button', { name: 'Previous' }));
    expect(spy).toHaveBeenLastCalledWith('2024-01-08 00:00:00');

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(spy).toHaveBeenLastCalledWith('2024-01-22 00:00:00');

    await userEvent.click(screen.getByRole('button', { name: 'Today' }));
    expect(spy).toHaveBeenCalledTimes(3);
  });

  it('supports controlled date prop', () => {
    const { rerender } = render(<Schedule {...defaultProps} date="2024-01-15" view="day" />);
    expect(screen.getByText('January 15, 2024')).toBeInTheDocument();

    rerender(<Schedule {...defaultProps} date="2024-02-20" view="day" />);
    expect(screen.getByText('February 20, 2024')).toBeInTheDocument();
  });

  it('supports defaultDate prop', () => {
    render(<Schedule {...defaultProps} defaultDate="2024-01-15" view="day" />);
    expect(screen.getByText('January 15, 2024')).toBeInTheDocument();
  });

  it('passes common props to all views', () => {
    const getRadiusVar = (selector: string, variable: string) =>
      (container.querySelector(selector) as HTMLElement).style.getPropertyValue(variable);

    const { container, rerender } = render(<Schedule {...defaultProps} view="day" radius="lg" />);
    expect(getRadiusVar('.mantine-DayView-dayView', '--day-view-radius')).toBe(
      'var(--mantine-radius-lg)'
    );

    rerender(<Schedule {...defaultProps} view="week" radius="lg" />);
    expect(getRadiusVar('.mantine-WeekView-weekView', '--week-view-radius')).toBe(
      'var(--mantine-radius-lg)'
    );

    rerender(<Schedule {...defaultProps} view="month" radius="lg" />);
    expect(getRadiusVar('.mantine-MonthView-monthView', '--month-view-radius')).toBe(
      'var(--mantine-radius-lg)'
    );

    rerender(<Schedule {...defaultProps} view="year" radius="lg" />);
    expect(getRadiusVar('.mantine-YearView-yearView', '--year-view-radius')).toBe(
      'var(--mantine-radius-lg)'
    );
  });

  it('passes dayViewProps only to day view', () => {
    const { container } = render(
      <Schedule
        {...defaultProps}
        view="day"
        dayViewProps={{
          startTime: '08:00:00',
          endTime: '18:00:00',
          intervalMinutes: 60,
        }}
      />
    );

    // Day view should have 11 slots (10 hours + 1 all-day slot)
    expect(container.querySelectorAll('.mantine-DayView-dayViewSlot')).toHaveLength(11);
  });

  it('passes weekViewProps only to week view', () => {
    const { container } = render(
      <Schedule
        {...defaultProps}
        view="week"
        weekViewProps={{
          startTime: '09:00:00',
          endTime: '17:00:00',
          intervalMinutes: 60,
          withWeekNumber: false,
        }}
      />
    );

    expect(container.querySelector('.mantine-WeekView-weekViewWeekNumber')).not.toBeInTheDocument();
  });

  it('passes monthViewProps only to month view', () => {
    const { container } = render(
      <Schedule
        {...defaultProps}
        view="month"
        monthViewProps={{
          withWeekNumbers: true,
          consistentWeeks: true,
        }}
      />
    );

    expect(container.querySelector('.mantine-MonthView-monthViewWeekNumber')).toBeInTheDocument();
  });

  it('passes yearViewProps only to year view', () => {
    const { container } = render(
      <Schedule
        {...defaultProps}
        view="year"
        yearViewProps={{
          withWeekNumbers: true,
        }}
      />
    );

    expect(container.querySelector('.mantine-YearView-yearViewWeekNumber')).toBeInTheDocument();
  });

  it('supports locale prop', () => {
    render(<Schedule {...defaultProps} view="day" locale="ru" />);
    expect(screen.getByText('январь 15, 2024')).toBeInTheDocument();
  });

  it('supports locale from DatesProvider', () => {
    render(
      <DatesProvider settings={{ locale: 'ru' }}>
        <Schedule {...defaultProps} view="day" />
      </DatesProvider>
    );
    expect(screen.getByText('январь 15, 2024')).toBeInTheDocument();
  });

  it('renders events in day view', () => {
    render(<Schedule {...defaultProps} view="day" />);
    expect(screen.getByText('Team Meeting')).toBeInTheDocument();
  });

  it('supports renderEventBody prop', () => {
    const renderSpy = jest.fn((event) => <div>{event.title}</div>);

    const { container } = render(
      <Schedule {...defaultProps} view="day" renderEventBody={renderSpy} />
    );

    expect(container.querySelector('.mantine-DayView-dayView')).toBeInTheDocument();
    expect(renderSpy).toHaveBeenCalled();
  });

  it('supports withEventsDragAndDrop prop', () => {
    const spy = jest.fn();
    render(<Schedule {...defaultProps} view="day" withEventsDragAndDrop onEventDrop={spy} />);

    const event = screen.getByText('Team Meeting');
    expect(event.closest('[draggable="true"]')).toBeInTheDocument();
  });

  it('supports canDragEvent prop', () => {
    const canDragSpy = jest.fn((event) => event.id !== 1);

    render(
      <Schedule {...defaultProps} view="day" withEventsDragAndDrop canDragEvent={canDragSpy} />
    );

    const teamMeeting = screen.getByText('Team Meeting');
    expect(teamMeeting.closest('[draggable="true"]')).not.toBeInTheDocument();
    expect(canDragSpy).toHaveBeenCalled();
  });

  it('supports __staticSelector prop', () => {
    const { container } = render(<Schedule {...defaultProps} __staticSelector="TestSchedule" />);
    expect(container.querySelector('.mantine-TestSchedule-root')).toBeInTheDocument();
  });

  it('navigates from week view to day view when clicking day header', async () => {
    const onViewChangeSpy = jest.fn();
    const onDateChangeSpy = jest.fn();

    const { container } = render(
      <Schedule
        {...defaultProps}
        defaultView="week"
        onViewChange={onViewChangeSpy}
        onDateChange={onDateChangeSpy}
      />
    );

    expect(container.querySelector('.mantine-WeekView-weekView')).toBeInTheDocument();

    // Click on the first day label (weekday + number)
    const dayLabels = container.querySelectorAll('.mantine-WeekView-weekViewDayLabel');
    await userEvent.click(dayLabels[0] as HTMLElement);

    expect(onViewChangeSpy).toHaveBeenCalledWith('day');
    expect(onDateChangeSpy).toHaveBeenCalled();
    expect(container.querySelector('.mantine-DayView-dayView')).toBeInTheDocument();
  });

  it('navigates from month view to week view when clicking week number', async () => {
    const onViewChangeSpy = jest.fn();
    const onDateChangeSpy = jest.fn();

    const { container } = render(
      <Schedule
        {...defaultProps}
        defaultView="month"
        monthViewProps={{ withWeekNumbers: true }}
        onViewChange={onViewChangeSpy}
        onDateChange={onDateChangeSpy}
      />
    );

    expect(container.querySelector('.mantine-MonthView-monthView')).toBeInTheDocument();

    // Click on the first week number
    const weekNumbers = container.querySelectorAll('.mantine-MonthView-monthViewWeekNumber');
    await userEvent.click(weekNumbers[0] as HTMLElement);

    expect(onViewChangeSpy).toHaveBeenCalledWith('week');
    expect(onDateChangeSpy).toHaveBeenCalled();
    expect(container.querySelector('.mantine-WeekView-weekView')).toBeInTheDocument();
  });

  describe('responsive layout', () => {
    const getMobileRoot = (container: HTMLElement) =>
      container.querySelector('.mantine-MobileMonthView-mobileMonthView') as HTMLElement;

    it('renders MobileMonthView next to the desktop view', () => {
      const { container } = render(<Schedule {...defaultProps} layout="responsive" view="month" />);
      expect(container.querySelector('.mantine-MonthView-monthView')).toBeInTheDocument();
      expect(getMobileRoot(container)).toBeInTheDocument();
      expect(getMobileRoot(container)).not.toHaveAttribute('data-without-weekend-days');
    });

    it('passes withWeekendDays and weekendDays from monthViewProps to MobileMonthView', () => {
      const { container } = render(
        <Schedule
          {...defaultProps}
          layout="responsive"
          view="month"
          monthViewProps={{ withWeekendDays: false, weekendDays: [1, 2] }}
        />
      );

      expect(container.querySelector('.mantine-MonthView-monthView')).toHaveAttribute(
        'data-without-weekend-days'
      );
      expect(getMobileRoot(container)).toHaveAttribute('data-without-weekend-days');
      expect(
        getMobileRoot(container).querySelectorAll('.mantine-MobileMonthView-mobileMonthViewWeekday')
      ).toHaveLength(5);
      expect(
        getMobileRoot(container).querySelector('button[aria-label="January 17, 2024"]')
      ).toBeInTheDocument();
      expect(
        getMobileRoot(container).querySelector('button[aria-label="January 15, 2024"]')
      ).not.toBeInTheDocument();
    });

    it('lets mobileMonthViewProps override withWeekendDays from monthViewProps', () => {
      const { container } = render(
        <Schedule
          {...defaultProps}
          layout="responsive"
          view="month"
          monthViewProps={{ withWeekendDays: false }}
          mobileMonthViewProps={{ withWeekendDays: true }}
        />
      );

      expect(getMobileRoot(container)).not.toHaveAttribute('data-without-weekend-days');
    });
  });

  describe('withAgenda prop', () => {
    it('does not render agenda button by default', () => {
      render(<Schedule {...defaultProps} />);
      expect(screen.queryByText('Agenda')).not.toBeInTheDocument();
    });

    it('exposes the agenda toggle state in both header layouts', async () => {
      render(<Schedule {...defaultProps} withAgenda view="day" />);
      const controls = screen.getAllByRole('button', { name: 'Agenda' });
      controls[0].focus();
      expect(controls[0]).toHaveAttribute('aria-pressed', 'false');
      await userEvent.keyboard('{Enter}');
      expect(controls[0]).toHaveFocus();
      controls.forEach((control) => expect(control).toHaveAttribute('aria-pressed', 'true'));
      await userEvent.keyboard(' ');
      controls.forEach((control) => expect(control).toHaveAttribute('aria-pressed', 'false'));
    });

    it('passes withAgenda to views', () => {
      const { rerender } = render(<Schedule {...defaultProps} withAgenda defaultView="day" />);
      expect(screen.getAllByText('Agenda').length).toBeGreaterThan(0);

      rerender(<Schedule {...defaultProps} withAgenda defaultView="month" />);
      expect(screen.getAllByText('Agenda').length).toBeGreaterThan(0);
    });

    it('passes eventTimeFormat to the agenda of views', async () => {
      render(<Schedule {...defaultProps} withAgenda view="day" eventTimeFormat="h:mm A" />);
      await userEvent.click(screen.getAllByText('Agenda')[0]);
      expect(screen.getByText('10:00 AM – 11:00 AM')).toBeInTheDocument();
    });
  });

  it('passes eventTimeFormat to MobileMonthView', () => {
    render(
      <Schedule
        {...defaultProps}
        layout="responsive"
        view="month"
        eventTimeFormat="h:mm A"
        mobileMonthViewProps={{ selectedDate: '2024-01-15' }}
      />
    );
    expect(screen.getByText('10:00 AM – 11:00 AM')).toBeInTheDocument();
  });

  it('forwards withInteractiveBackgroundEvents to the day view', async () => {
    const spy = jest.fn();
    const { container } = render(
      <Schedule
        date="2025-11-03"
        view="day"
        withInteractiveBackgroundEvents
        onEventClick={spy}
        events={[
          {
            id: 'bg-1',
            title: 'Unavailable',
            start: '2025-11-03 12:00:00',
            end: '2025-11-03 13:00:00',
            color: 'gray',
            display: 'background',
          },
        ]}
      />
    );

    const bgEvent = container.querySelector('.mantine-DayView-dayViewBackgroundEvent')!;
    expect(bgEvent.tagName).toBe('BUTTON');

    await userEvent.click(bgEvent);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  describe('drop validation props', () => {
    const validationProps = {
      preventEventOverlap: true,
      canDropEvent: () => true,
      canDropExternalEvent: () => true,
      canResizeEventTo: () => true,
      onEventPlacementRejected: () => {},
    };

    const validationPropNames = Object.keys(validationProps);

    const collectValidationPropWarnings = (view: 'month' | 'year') => {
      const error = jest.spyOn(console, 'error').mockImplementation(() => {});
      render(<Schedule {...defaultProps} view={view} {...validationProps} />);
      const messages = error.mock.calls.map((call) => call.map(String).join(' '));
      error.mockRestore();
      return messages.filter((message) =>
        validationPropNames.some((name) => message.includes(name))
      );
    };

    it('does not forward validation props the month view does not declare', () => {
      expect(collectValidationPropWarnings('month')).toEqual([]);
    });

    it('does not forward validation props to the year view', () => {
      expect(collectValidationPropWarnings('year')).toEqual([]);
    });

    const fireDrag = (node: Element, type: 'dragStart' | 'drop') => {
      const event = createEvent[type](node);
      Object.defineProperty(event, 'dataTransfer', {
        value: {
          effectAllowed: 'move',
          types: ['application/json'],
          getData: jest.fn(),
          setData: jest.fn(),
        },
      });
      Object.defineProperty(event, 'clientX', { value: 0, configurable: true });
      Object.defineProperty(event, 'clientY', { value: 0, configurable: true });
      fireEvent(node, event);
    };

    const dropFirstEvent = (container: HTMLElement, target: Element) => {
      fireDrag(container.querySelector('[data-event-id="1"]')!, 'dragStart');
      fireDrag(target, 'drop');
    };

    it('forwards canDropEvent to the day view', () => {
      const canDropEvent = jest.fn(() => false);
      const onEventDrop = jest.fn();
      const { container } = render(
        <Schedule
          {...defaultProps}
          view="day"
          withEventsDragAndDrop
          canDropEvent={canDropEvent}
          onEventDrop={onEventDrop}
        />
      );

      dropFirstEvent(container, container.querySelector('.mantine-DayView-dayViewTimeSlots')!);

      expect(canDropEvent).toHaveBeenCalledTimes(1);
      expect(onEventDrop).not.toHaveBeenCalled();
    });

    it('forwards canDropEvent to the week view', () => {
      const canDropEvent = jest.fn(() => false);
      const onEventDrop = jest.fn();
      const { container } = render(
        <Schedule
          {...defaultProps}
          view="week"
          withEventsDragAndDrop
          canDropEvent={canDropEvent}
          onEventDrop={onEventDrop}
        />
      );

      dropFirstEvent(
        container,
        container.querySelectorAll('.mantine-WeekView-weekViewDaySlots')[0]
      );

      expect(canDropEvent).toHaveBeenCalledTimes(1);
      expect(onEventDrop).not.toHaveBeenCalled();
    });

    it('forwards canDropEvent to the month view', () => {
      const canDropEvent = jest.fn(() => false);
      const onEventDrop = jest.fn();
      const { container } = render(
        <Schedule
          {...defaultProps}
          view="month"
          withEventsDragAndDrop
          canDropEvent={canDropEvent}
          onEventDrop={onEventDrop}
        />
      );

      dropFirstEvent(container, screen.getByRole('button', { name: 'January 15, 2024' }));

      expect(canDropEvent).toHaveBeenCalledTimes(1);
      expect(onEventDrop).not.toHaveBeenCalled();
    });
  });

  it('calls onViewChange once per view change in uncontrolled and controlled mode', async () => {
    const uncontrolledSpy = jest.fn();
    const { unmount } = render(
      <Schedule {...defaultProps} defaultView="week" onViewChange={uncontrolledSpy} />
    );
    await userEvent.click(screen.getByRole('tab', { name: 'Switch to day view' }));
    expect(uncontrolledSpy.mock.calls).toEqual([['day']]);
    unmount();

    const controlledSpy = jest.fn();
    render(<Schedule {...defaultProps} view="week" onViewChange={controlledSpy} />);
    await userEvent.click(screen.getByRole('tab', { name: 'Switch to month view' }));
    expect(controlledSpy.mock.calls).toEqual([['month']]);
  });

  it('calls onViewChange once when a month is clicked in year view', async () => {
    const spy = jest.fn();
    render(<Schedule {...defaultProps} defaultView="year" onViewChange={spy} />);
    await userEvent.click(screen.getByRole('button', { name: 'March' }));
    expect(spy.mock.calls).toEqual([['month']]);
  });

  it('does not pass unsupported props to the DOM of any view', () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const views = ['day', 'week', 'month', 'year'] as const;

    views.forEach((view) => {
      const { container, unmount } = render(
        <Schedule
          {...defaultProps}
          view={view}
          withEventsDragAndDrop
          withEventResize
          withDragSlotSelect
          withAgenda
          onEventDrop={() => {}}
          onEventResize={() => {}}
          canResizeEvent={() => true}
          onTimeSlotClick={() => {}}
          onAllDaySlotClick={() => {}}
          onDayClick={() => {}}
          onExternalEventDrop={() => {}}
          onSlotDragEnd={() => {}}
          canDropEvent={() => true}
          canResizeEventTo={() => true}
        />
      );

      container.querySelectorAll('*').forEach((node) => {
        expect(node.hasAttribute('view')).toBe(false);
      });
      unmount();
    });

    expect(errorSpy).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  describe('keyboard navigation with disabled dates and times', () => {
    const timeGridProps = {
      withHeader: false,
      withCurrentTimeIndicator: false,
      startTime: '09:00:00',
      endTime: '12:00:00',
      intervalMinutes: 60,
    };

    it('restores day entry when a slot becomes available without taking focus', async () => {
      const schedule = (allDisabled: boolean) => (
        <>
          <Schedule
            view="day"
            date="2024-01-01"
            dayViewProps={{
              ...timeGridProps,
              withAllDaySlot: false,
              getTimeSlotProps: ({ start }) => ({
                disabled: allDisabled || start !== '2024-01-01 11:00:00',
              }),
            }}
          />
          <button type="button">After</button>
        </>
      );
      const { rerender } = render(schedule(true));
      const slots = screen.getAllByRole('button', { name: /^Time slot/ });
      expect(slots.map((slot) => slot.tabIndex)).toEqual([-1, -1, -1]);
      await userEvent.tab();
      const after = screen.getByRole('button', { name: 'After' });
      expect(after).toHaveFocus();

      rerender(schedule(false));
      expect(after).toHaveFocus();
      expect(slots.map((slot) => slot.tabIndex)).toEqual([-1, -1, 0]);
      await userEvent.tab({ shift: true });
      expect(slots[2]).toHaveFocus();
    });

    it('skips a newly disabled interval in both directions before activation', async () => {
      const onTimeSlotClick = jest.fn();
      const onClick = jest.fn();
      const schedule = (disabled?: string) => (
        <Schedule
          view="day"
          date="2024-01-01"
          onTimeSlotClick={onTimeSlotClick}
          dayViewProps={{
            ...timeGridProps,
            withAllDaySlot: false,
            getTimeSlotProps: ({ start }) => ({
              disabled: start === disabled,
              onClick: () => onClick(start),
            }),
          }}
        />
      );
      const { rerender } = render(schedule());
      const slots = screen.getAllByRole('button', { name: /^Time slot/ });
      await userEvent.tab();
      expect(slots[0]).toHaveFocus();
      await userEvent.keyboard('{ArrowDown}{ArrowDown}');
      expect(slots[2]).toHaveFocus();

      rerender(schedule('2024-01-01 10:00:00'));
      expect(slots[2]).toHaveFocus();
      expect(slots[1]).toBeDisabled();
      await userEvent.keyboard('{ArrowUp}');
      expect(slots[0]).toHaveFocus();
      await userEvent.keyboard('{ArrowDown}');
      expect(slots[2]).toHaveFocus();
      expect(onTimeSlotClick).not.toHaveBeenCalled();
      await userEvent.keyboard('{Enter}');
      expect(onTimeSlotClick).toHaveBeenCalledTimes(1);
      expect(onTimeSlotClick).toHaveBeenCalledWith({
        slotStart: '2024-01-01 11:00:00',
        slotEnd: '2024-01-01 12:00:00',
        nativeEvent: expect.anything(),
      });
      expect(onClick.mock.calls).toEqual([['2024-01-01 11:00:00']]);
    });

    it('links the first enabled week slot to the all-day slot on its date', async () => {
      const onTimeSlotClick = jest.fn();
      render(
        <Schedule
          view="week"
          date="2024-01-01"
          onTimeSlotClick={onTimeSlotClick}
          weekViewProps={{
            ...timeGridProps,
            firstDayOfWeek: 1,
            withAllDaySlots: true,
            getTimeSlotProps: ({ start }) => ({ disabled: start < '2024-01-02 10:00:00' }),
          }}
        />
      );
      const slots = screen.getAllByRole('button', { name: /^Time slot/ });
      const tuesday = screen.getByRole('button', {
        name: 'Time slot 2024-01-02 10:00:00 - 11:00:00',
      });
      expect(slots.filter((slot) => slot.tabIndex === 0)).toEqual([tuesday]);
      await userEvent.tab();
      expect(screen.getByRole('button', { name: 'Mon 1' })).toHaveFocus();
      await userEvent.tab();
      await userEvent.keyboard('{ArrowDown}');
      expect(screen.getByRole('button', { name: 'All day 2024-01-01' })).toHaveFocus();
      await userEvent.tab();
      expect(tuesday).toHaveFocus();
      await userEvent.keyboard('{ArrowUp}');
      expect(screen.getByRole('button', { name: 'All day 2024-01-02' })).toHaveFocus();
      await userEvent.keyboard('{ArrowDown}');
      expect(tuesday).toHaveFocus();
      await userEvent.keyboard(' ');
      expect(onTimeSlotClick).toHaveBeenCalledTimes(1);
      expect(onTimeSlotClick).toHaveBeenCalledWith({
        slotStart: '2024-01-02 10:00:00',
        slotEnd: '2024-01-02 11:00:00',
        nativeEvent: expect.anything(),
      });
    });

    it('skips a disabled week on entry and a disabled day on ArrowDown', async () => {
      const onDayClick = jest.fn();
      const onClick = jest.fn();
      const schedule = (firstEnabled: string) => (
        <Schedule
          view="month"
          date="2024-01-01"
          onDayClick={onDayClick}
          monthViewProps={{
            withHeader: false,
            withOutsideDays: false,
            withWeekendDays: false,
            firstDayOfWeek: 1,
            getDayProps: (day) => ({
              disabled: day < firstEnabled || day === '2024-01-15',
              onClick: () => onClick(day),
            }),
          }}
        />
      );
      const { rerender } = render(schedule('2024-01-08'));
      const days = screen.getAllByRole('button');
      const entry = screen.getByRole('button', { name: 'January 8, 2024' });
      expect(days.filter((day) => day.tabIndex === 0)).toEqual([entry]);
      await userEvent.tab();
      expect(entry).toHaveFocus();
      await userEvent.keyboard('{ArrowDown}');
      expect(screen.getByRole('button', { name: 'January 22, 2024' })).toHaveFocus();
      await userEvent.keyboard(' ');
      expect(onDayClick).toHaveBeenCalledTimes(1);
      expect(onDayClick).toHaveBeenCalledWith('2024-01-22', expect.anything());
      expect(onClick.mock.calls).toEqual([['2024-01-22']]);
      await userEvent.keyboard('{ArrowUp}');
      expect(entry).toHaveFocus();

      rerender(schedule('2024-01-01'));
      expect(entry).toHaveFocus();
      expect(days.filter((day) => day.tabIndex === 0)).toEqual([days[0]]);
    });

    it('keeps a separate first enabled inside date per month in year view', async () => {
      const onDayClick = jest.fn();
      const onViewChange = jest.fn();
      render(
        <Schedule
          view="year"
          date="2024-01-01"
          onDayClick={onDayClick}
          onViewChange={onViewChange}
          yearViewProps={{
            withHeader: false,
            withOutsideDays: true,
            getDayProps: (day) => ({
              disabled: day === '2024-01-01' || day.startsWith('2024-02-'),
            }),
          }}
        />
      );
      await userEvent.tab();
      expect(document.activeElement).toHaveAccessibleName('January');
      await userEvent.tab();
      expect(document.activeElement).toHaveAccessibleName('January 2, 2024');
      await userEvent.keyboard(' ');
      expect(onDayClick).toHaveBeenCalledWith('2024-01-02', expect.anything());
      expect(onViewChange).not.toHaveBeenCalled();
      await userEvent.tab();
      expect(document.activeElement).toHaveAccessibleName('February');
      await userEvent.tab();
      expect(document.activeElement).toHaveAccessibleName('March');
      await userEvent.tab();
      expect(document.activeElement).toHaveAccessibleName('March 1, 2024');
    });
  });

  it('keeps focus on the view control after switching views with the keyboard', async () => {
    render(<Schedule {...defaultProps} defaultView="week" />);
    screen.getByRole('tab', { name: 'Switch to week view' }).focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'Switch to day view' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('tab', { name: 'Switch to day view' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    expect(screen.getByRole('tab', { name: 'Switch to day view' })).toHaveFocus();

    await userEvent.keyboard('{ArrowRight}{ArrowRight} ');
    expect(screen.getByRole('tab', { name: 'Switch to month view' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    expect(screen.getByRole('tab', { name: 'Switch to month view' })).toHaveFocus();
  });

  it('does not move focus to the view control when the view changes from outside', () => {
    const { rerender } = render(<Schedule {...defaultProps} view="week" />);
    rerender(<Schedule {...defaultProps} view="day" />);
    expect(document.body).toHaveFocus();
  });
});
