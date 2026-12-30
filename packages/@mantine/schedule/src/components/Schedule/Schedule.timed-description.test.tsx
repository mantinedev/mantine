/**
 * @jest-environment <rootDir>/jest.timezone-environment.ts
 * @timezone Europe/Helsinki
 */
import 'dayjs/locale/zh-cn';
import { MantineProvider, MantineTheme } from '@mantine/core';
import { DatesProvider } from '@mantine/dates';
import { render, screen, userEvent } from '@mantine-tests/core';
import { Schedule, ScheduleProps } from './Schedule';

const review = {
  id: 'review',
  title: 'Review',
  color: 'grape',
  start: '2024-01-01 09:00:00',
  end: '2024-01-01 10:00:00',
};
const hours = {
  startTime: '09:00:00',
  endTime: '12:00:00',
  intervalMinutes: 60,
  withHeader: false,
  withCurrentTimeIndicator: false,
};
const props: ScheduleProps = {
  date: '2024-01-01',
  events: [review],
  dayViewProps: { ...hours, withAllDaySlot: false },
  weekViewProps: { ...hours, withAllDaySlots: false, firstDayOfWeek: 1 },
};

describe.each(['day', 'week'] as const)('Schedule %s timed event descriptions', (view) => {
  it('distinguishes events sharing a title and keeps their actions and separate slot', async () => {
    const later = { ...review, id: 'later', start: review.end, end: '2024-01-01 11:00:00' };
    const onEventClick = jest.fn();
    render(
      <Schedule {...props} view={view} events={[review, later]} onEventClick={onEventClick} />
    );
    const [first, second] = screen.getAllByRole('button', { name: 'Review' });
    if (view === 'week') {
      await userEvent.tab();
    }
    await userEvent.tab();
    expect(first).toHaveFocus();
    expect(first).toHaveAttribute('title', 'Review');
    expect(first).toHaveAttribute('aria-description', '09:00 - 10:00');
    await userEvent.keyboard('{Enter}');
    await userEvent.tab();
    expect(second).toHaveFocus();
    expect(second).toHaveAttribute('aria-description', '10:00 - 11:00');
    await userEvent.keyboard(' ');
    await userEvent.tab();
    const prefix = view === 'day' ? 'Time slot' : 'Time slot 2024-01-01';
    const slot = screen.getByRole('button', { name: `${prefix} 09:00:00 - 10:00:00` });
    expect(slot).toHaveFocus();
    expect(slot).not.toHaveAttribute('aria-description');
    await userEvent.click(first);
    expect(onEventClick.mock.calls.map(([event]) => event.id)).toEqual([
      'review',
      'later',
      'review',
    ]);
  });

  it('updates a focused event only when both endpoints have exact axis labels', () => {
    const event = { ...review, start: '2024-01-01 09:30:00' };
    const grid = (slotLabelInterval: number, slotLabelFormat = 'HH:mm') => {
      const options = {
        ...hours,
        startTime: '09:30:00',
        intervalMinutes: 30,
        slotLabelInterval,
        slotLabelFormat,
      };
      return (
        <Schedule
          {...props}
          view={view}
          events={[event]}
          dayViewProps={options}
          weekViewProps={options}
        />
      );
    };
    const { rerender } = render(grid(60));
    const button = screen.getByRole('button', { name: 'Review' });
    button.focus();
    expect(screen.queryByText('09:30')).not.toBeInTheDocument();
    expect(button).not.toHaveAttribute('aria-description');
    rerender(grid(30));
    expect(button).toHaveFocus();
    expect(screen.getByText('09:30')).toBeVisible();
    expect(button).toHaveAttribute('aria-description', '09:30 - 10:00');
    for (const format of ['h A', 'h:mm', 'ddd HH:mm', '[Time]']) {
      rerender(grid(30, format));
      expect(button).not.toHaveAttribute('aria-description');
    }
  });

  it('never rounds, clips or invents a closing label', () => {
    const events = [
      { ...review, id: 'overnight', title: 'Overnight', start: '2023-12-31 09:00:00' },
      { ...review, id: 'early', title: 'Early', start: '2024-01-01 08:00:00' },
      { ...review, id: 'closing', title: 'Closing', end: '2024-01-01 12:00:00' },
      { ...review, id: 'partial', title: 'Partial', end: '2024-01-01 10:15:00' },
      { ...review, id: 'subsecond', title: 'Subsecond', start: new Date(2024, 0, 1, 9, 0, 0, 1) },
      { ...review, id: 'bg', title: 'Maintenance', display: 'background' as const },
    ];
    render(
      <Schedule
        {...props}
        view={view}
        events={events}
        withInteractiveBackgroundEvents
        weekViewProps={hours}
      />
    );
    expect(screen.queryByText('12:00')).not.toBeInTheDocument();
    for (const event of events) {
      expect(screen.getByRole('button', { name: event.title })).not.toHaveAttribute(
        'aria-description'
      );
    }
  });

  it('calls custom formatters only for the visible labels', () => {
    const slotLabelFormat = jest.fn((date: string) => date.slice(11, 16));
    const options = { ...hours, slotLabelFormat };
    render(<Schedule {...props} view={view} dayViewProps={options} weekViewProps={options} />);
    expect(slotLabelFormat.mock.calls.map(([date]) => date)).toEqual([
      review.start,
      review.end,
      '2024-01-01 11:00:00',
    ]);
    expect(screen.getByRole('button', { name: 'Review' })).not.toHaveAttribute('aria-description');
  });

  it('leaves hidden axes, static events and custom event bodies alone', () => {
    const { rerender } = render(
      <Schedule
        {...props}
        view={view}
        dayViewProps={{ ...hours, attributes: { dayViewSlotLabels: { hidden: true } } }}
        weekViewProps={{ ...hours, styles: () => ({ weekViewSlotLabel: { display: 'none' } }) }}
      />
    );
    expect(screen.getByRole('button', { name: 'Review' })).not.toHaveAttribute('aria-description');
    rerender(<Schedule {...props} view={view} mode="static" />);
    expect(screen.getByRole('button', { name: 'Review' })).not.toHaveAttribute('aria-description');
    rerender(<Schedule {...props} view={view} renderEventBody={() => 'Meeting'} />);
    expect(screen.getByRole('button', { name: 'Meeting' })).not.toHaveAttribute('aria-description');
  });
});

it('uses the localized clock even when the event is not on the Week reference day', () => {
  const tuesday = { ...review, start: new Date(2024, 0, 2, 9), end: new Date(2024, 0, 2, 10) };
  const week = (locale?: string) => (
    <DatesProvider settings={{ locale: 'zh-cn' }}>
      <Schedule
        {...props}
        view="week"
        events={[tuesday]}
        locale={locale}
        weekViewProps={{ ...hours, slotLabelFormat: 'h:mm A' }}
      />
    </DatesProvider>
  );
  const { rerender } = render(week());
  const button = screen.getByRole('button', { name: 'Review' });
  expect(screen.getByText('9:00 上午')).toBeVisible();
  expect(button).toHaveAttribute('aria-description', '9:00 上午 - 10:00 上午');
  rerender(week('en'));
  expect(button).toHaveAttribute('aria-description', '9:00 AM - 10:00 AM');
});

it.each([
  ['2026-03-23', '2026-03-29', '05:00:00'],
  ['2026-10-19', '2026-10-25', '03:30:00'],
])('skips only the clock change day in the week of %s', (monday, sunday, end) => {
  const event = (day: string) => ({
    ...review,
    id: day,
    title: day,
    start: `${day} 03:00:00`,
    end: `${day} ${end}`,
  });
  const grid = {
    ...hours,
    startTime: '02:00:00',
    endTime: '06:00:00',
    intervalMinutes: 30,
    slotLabelInterval: 30,
  };
  render(
    <Schedule
      date={monday}
      view="week"
      events={[event(monday), event(sunday)]}
      weekViewProps={grid}
    />
  );
  expect(screen.getByRole('button', { name: monday })).toHaveAttribute(
    'aria-description',
    `03:00 - ${end.slice(0, 5)}`
  );
  expect(screen.getByRole('button', { name: sunday })).not.toHaveAttribute('aria-description');
});

it('respects authored references and button defaults while allowing presentation overrides', () => {
  const grid = (event: Record<string, unknown>, components: MantineTheme['components'] = {}) => (
    <MantineProvider theme={{ components }}>
      <span id="help">Bring ID</span>
      <Schedule {...props} view="day" dayViewProps={{ ...hours, attributes: { event } }} />
    </MantineProvider>
  );
  const { rerender } = render(grid({ 'aria-describedby': 'help' }));
  const button = screen.getByRole('button', { name: 'Review' });
  expect(button).toHaveAccessibleDescription('Bring ID');
  expect(button).not.toHaveAttribute('aria-description');
  rerender(grid({}, { ScheduleEvent: { defaultProps: () => ({ 'aria-description': 'Room B' }) } }));
  expect(button).toHaveAttribute('aria-description', 'Room B');
  rerender(
    grid(
      {},
      { UnstyledButton: { defaultProps: { attributes: { root: { 'aria-label': 'Call' } } } } }
    )
  );
  expect(button).toHaveAccessibleName('Call');
  expect(button).not.toHaveAttribute('aria-description');
  rerender(grid({ 'data-track': 'review' }, { ScheduleEvent: { defaultProps: { radius: 'lg' } } }));
  expect(button).toHaveAttribute('aria-description', '09:00 - 10:00');
});
