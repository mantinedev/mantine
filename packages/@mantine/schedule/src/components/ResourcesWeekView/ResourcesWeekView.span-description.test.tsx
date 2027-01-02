import 'dayjs/locale/fr';
import { render, screen, userEvent } from '@mantine-tests/core';
import { ResourcesSchedule } from '../ResourcesSchedule/ResourcesSchedule';
import { ResourcesWeekView } from './ResourcesWeekView';

const training = {
  id: 'training',
  resourceId: 'ash',
  title: 'Training',
  color: 'green',
  start: '2024-01-01 00:00:00',
  end: '2024-01-02 23:59:59',
};
const schedule = {
  date: '2024-01-01',
  resources: [{ id: 'ash', label: 'Ash room' }],
  events: [training],
};
const week = {
  withHeader: false,
  withWeekendDays: false,
  startTime: '09:00:00',
  endTime: '11:00:00',
};
const defaultProps = { ...schedule, ...week };

describe('@mantine/schedule/ResourcesWeekView time bar descriptions', () => {
  it('describes the occupied days on the original event button before activation', async () => {
    const onEventClick = jest.fn();
    render(
      <ResourcesSchedule
        {...schedule}
        view="week"
        weekViewProps={week}
        onEventClick={onEventClick}
      />,
      { components: { ScheduleEvent: { defaultProps: { radius: 'lg' } } } }
    );
    await userEvent.tab();
    const button = screen.getByRole('button', { name: 'Training' });
    expect(button).toHaveFocus();
    expect(button).toHaveAttribute('title', 'Training');
    expect(button).toHaveAttribute('aria-description', 'Mon 1 – Tue 2');
    await userEvent.keyboard('{Enter}');
    expect(button).toHaveFocus();
    expect(onEventClick).toHaveBeenCalledTimes(1);
    await userEvent.click(button);
    expect(onEventClick.mock.calls.map(([event]) => event)).toEqual([training, training]);
  });

  it('uses the last occupied localized column and drops the range across a hidden day', () => {
    const events = [{ ...training, start: new Date(2024, 0, 2), end: new Date(2024, 0, 6) }];
    const props = { ...defaultProps, events, locale: 'fr' };
    const { rerender } = render(<ResourcesWeekView {...props} />);
    const button = screen.getByRole('button', { name: 'Training' });
    expect(button).toHaveAttribute('aria-description', 'mar. 2 – ven. 5');
    button.focus();
    rerender(<ResourcesWeekView {...props} weekendDays={[3, 6, 0]} />);
    expect(button).toHaveFocus();
    expect(button).not.toHaveAttribute('aria-description');
  });

  it.each([
    ['a single day', training.start, '2024-01-02 00:00:00'],
    ['an overnight shift', '2024-01-01 22:00:00', '2024-01-02 02:00:00'],
    ['a clipped start', '2023-12-31 00:00:00', training.end],
    ['a clipped end', training.start, '2024-01-07 00:00:00'],
    ['a late start', new Date(2024, 0, 1, 0, 0, 0, 1), training.end],
    ['a late end', training.start, new Date(2024, 0, 6, 0, 0, 0, 1)],
  ])('does not describe %s as a whole-day span', (_, start, end) => {
    render(<ResourcesWeekView {...defaultProps} events={[{ ...training, start, end }]} />);
    const button = screen.getByRole('button', { name: 'Training' });
    expect(button).not.toHaveAttribute('aria-description');
  });

  it.each([
    { mode: 'static' as const },
    { weekdayFormat: () => 'Day' },
    { renderEventBody: () => <strong>Training</strong> },
    { attributes: { resourcesWeekViewDayLabelsRow: { hidden: true } } },
    { attributes: { resourcesWeekViewAllDayEvent: { title: 'Ask first' } } },
  ])('leaves the description to the caller for %o', (props) => {
    render(<ResourcesWeekView {...defaultProps} {...props} />);
    const button = screen.getByRole('button', { name: 'Training' });
    expect(button).not.toHaveAttribute('aria-description');
  });

  it('does not pass inferred help to a custom event renderer', () => {
    const renderEvent = jest.fn(() => <button type="button">Book</button>);
    render(<ResourcesWeekView {...defaultProps} renderEvent={renderEvent} />);
    expect(renderEvent).toHaveBeenCalledWith(
      training,
      expect.not.objectContaining({ 'aria-description': expect.any(String) })
    );
  });

  it.each([
    {
      component: 'ScheduleEvent',
      defaults: { attributes: { event: { 'aria-description': '' } } },
      description: '',
    },
    {
      component: 'ScheduleEvent',
      defaults: { attributes: { eventInner: { title: 'Ask' } } },
      description: null,
    },
    {
      component: 'UnstyledButton',
      defaults: { attributes: { root: { 'aria-describedby': '' } } },
      description: null,
    },
    {
      component: 'UnstyledButton',
      defaults: () => ({ 'aria-description': 'Bring ID' }),
      description: 'Bring ID',
    },
  ])('defers to $component defaults: $defaults', ({ component, defaults, description }) => {
    render(<ResourcesWeekView {...defaultProps} />, {
      components: { [component]: { defaultProps: defaults } },
    });
    const button = screen.getByRole('button', { name: 'Training' });
    expect(button.getAttribute('aria-description')).toBe(description);
  });
});
