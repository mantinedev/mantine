import { MantineProvider, MantineTheme, UnstyledButton } from '@mantine/core';
import { render, screen, userEvent } from '@mantine-tests/core';
import { RenderEvent } from '../ScheduleEvent/ScheduleEvent';
import { Schedule, ScheduleProps } from './Schedule';

const openHouse = {
  id: 'open',
  title: 'Open house',
  start: '2024-01-01 00:00:00',
  end: '2024-01-01 23:59:59',
  color: 'blue',
};
const hours = {
  withHeader: false,
  withCurrentTimeIndicator: false,
  startTime: '09:00:00',
  endTime: '12:00:00',
  intervalMinutes: 60,
};
const props: ScheduleProps = {
  date: '2024-01-01',
  events: [openHouse],
  dayViewProps: hours,
  weekViewProps: { ...hours, firstDayOfWeek: 1 },
};
const busyDay = [
  openHouse,
  { ...openHouse, id: 'workshop', title: 'Workshop' },
  { ...openHouse, id: 'tour', title: 'Tour' },
];

describe('@mantine/schedule/Schedule all-day event descriptions', () => {
  it.each(['day', 'week'] as const)(
    'describes the event before activation and keeps the separate %s slot',
    async (view) => {
      const onEventClick = jest.fn();
      render(<Schedule {...props} view={view} onEventClick={onEventClick} />);
      const button = screen.getByRole('button', { name: 'Open house' });
      if (view === 'week') {
        await userEvent.tab();
      }
      await userEvent.tab();
      expect(button).toHaveFocus();
      expect(button).toHaveAttribute('aria-description', 'All day');
      await userEvent.keyboard(view === 'day' ? ' ' : '{Enter}');
      expect(button).toHaveFocus();
      expect(onEventClick).toHaveBeenCalledWith(
        expect.objectContaining(openHouse),
        expect.anything()
      );

      await userEvent.tab();
      const name = view === 'day' ? 'Time slot All day' : 'All day 2024-01-01';
      expect(screen.getByRole('button', { name })).toHaveFocus();
      await userEvent.click(button);
      expect(onEventClick).toHaveBeenCalledTimes(2);
    }
  );

  it('uses the localized row label for a different weekday ending at midnight', () => {
    const tuesday = { ...openHouse, start: '2024-01-02 00:00:00', end: '2024-01-03 00:00:00' };
    const overnight = {
      ...openHouse,
      id: 'late',
      title: 'Night shift',
      start: '2024-01-01 22:00:00',
      end: '2024-01-02 06:00:00',
    };
    const labels = { allDay: 'Toute la journée' };
    render(<Schedule {...props} view="week" events={[tuesday, overnight]} labels={labels} />);
    expect(screen.getByRole('button', { name: 'Open house' })).toHaveAttribute(
      'aria-description',
      screen.getByText(labels.allDay).textContent
    );
    expect(screen.getByRole('button', { name: 'Night shift' })).not.toHaveAttribute(
      'aria-description'
    );
  });

  it('does not treat a clipped middle day as an all-day event', () => {
    const event = { ...openHouse, start: '2023-12-31 22:00:00', end: '2024-01-02 06:00:00' };
    render(<Schedule {...props} view="day" events={[event]} />);
    expect(screen.getByRole('button', { name: 'Open house' })).not.toHaveAttribute(
      'aria-description'
    );
  });

  it('describes all-day events reached through the day overflow button', async () => {
    const onEventClick = jest.fn();
    render(
      <Schedule
        {...props}
        view="day"
        events={busyDay}
        labels={{ allDay: 'Toute la journée' }}
        onEventClick={onEventClick}
      />
    );
    expect(screen.queryByRole('button', { name: 'Tour' })).not.toBeInTheDocument();
    await userEvent.tab();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: /more/ })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    const button = await screen.findByRole('button', { name: 'Tour' });
    expect(button).toHaveAttribute('aria-description', 'Toute la journée');
    button.focus();
    await userEvent.keyboard(' ');
    expect(onEventClick).toHaveBeenCalledWith(
      expect.objectContaining(busyDay[2]),
      expect.anything()
    );
  });

  it('leaves custom overflow event bodies alone', async () => {
    render(
      <Schedule
        {...props}
        view="day"
        events={busyDay}
        dayViewProps={{
          ...hours,
          moreEventsProps: { renderEventBody: (event) => `Custom ${event.title}` },
        }}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: /more/ }));
    expect(await screen.findByRole('button', { name: 'Custom Tour' })).not.toHaveAttribute(
      'aria-description'
    );
  });

  it.each(['day', 'week'] as const)('leaves custom and static %s events alone', (view) => {
    const renderEvent: RenderEvent = (_, buttonProps) => <UnstyledButton {...buttonProps} />;
    const custom = { ...hours, renderEvent };
    const { rerender } = render(
      <Schedule {...props} view={view} dayViewProps={custom} weekViewProps={custom} />
    );
    expect(screen.getByRole('button', { name: 'Open house' })).not.toHaveAttribute(
      'aria-description'
    );
    rerender(<Schedule {...props} view={view} renderEventBody={() => 'Custom'} />);
    expect(screen.getByRole('button', { name: 'Custom' })).not.toHaveAttribute('aria-description');
    rerender(<Schedule {...props} view={view} mode="static" />);
    expect(screen.getByRole('button', { name: 'Open house' })).not.toHaveAttribute(
      'aria-description'
    );
  });

  it('respects authored descriptions and names on the day event slot', () => {
    const day = (event: React.AriaAttributes) => (
      <>
        <span id="details">Bring ID</span>
        <Schedule {...props} view="day" dayViewProps={{ ...hours, attributes: { event } }} />
      </>
    );
    const { rerender } = render(day({ 'aria-description': 'Bring ID' }));
    const button = screen.getByRole('button', { name: 'Open house' });
    expect(button).toHaveAttribute('aria-description', 'Bring ID');
    rerender(day({ 'aria-describedby': 'details' }));
    expect(button).toHaveAttribute('aria-describedby', 'details');
    expect(button).toHaveAccessibleDescription('Bring ID');
    expect(button).not.toHaveAttribute('aria-description');
    rerender(day({ 'aria-label': 'Tour' }));
    expect(button).toHaveAccessibleName('Tour');
    expect(button).not.toHaveAttribute('aria-description');
  });

  it('keeps an authored description on the underlying event button', () => {
    const event = { attributes: { root: { 'aria-description': 'Meet at the entrance' } } };
    render(<Schedule {...props} view="day" dayViewProps={{ ...hours, attributes: { event } }} />);
    expect(screen.getByRole('button', { name: 'Open house' })).toHaveAttribute(
      'aria-description',
      'Meet at the entrance'
    );
  });

  it('respects event and button theme defaults while allowing presentation overrides', () => {
    const week = (components: MantineTheme['components']) => (
      <MantineProvider theme={{ components }}>
        <span id="tour">Public tour</span>
        <Schedule {...props} view="week" />
      </MantineProvider>
    );
    const { rerender } = render(
      week({
        ScheduleEvent: { defaultProps: { attributes: { event: { 'aria-labelledby': 'tour' } } } },
      })
    );
    const button = screen.getByRole('button', { name: 'Public tour' });
    expect(button).toHaveAttribute('aria-labelledby', 'tour');
    expect(button).not.toHaveAttribute('aria-description');
    rerender(
      week({
        UnstyledButton: { defaultProps: { attributes: { root: { 'aria-description': 'Desk' } } } },
      })
    );
    expect(button).toHaveAttribute('aria-description', 'Desk');
    rerender(week({ ScheduleEvent: { defaultProps: () => ({ 'aria-description': 'Lobby' }) } }));
    expect(button).toHaveAttribute('aria-description', 'Lobby');
    rerender(week({ ScheduleEvent: { defaultProps: { radius: 'lg' } } }));
    expect(button).toHaveAttribute('aria-description', 'All day');
  });
});
