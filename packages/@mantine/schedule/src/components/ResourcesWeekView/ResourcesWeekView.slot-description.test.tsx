/**
 * @jest-environment <rootDir>/jest.timezone-environment.ts
 * @timezone America/New_York
 */
import 'dayjs/locale/fr';
import { fireEvent } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { ResourcesWeekView } from './ResourcesWeekView';

const interview = {
  id: 'first',
  title: 'Interview',
  resourceId: 'oak',
  color: 'blue',
  start: '2024-01-01 09:00:00',
  end: '2024-01-01 10:00:00',
};
const oak = { id: 'oak', label: 'Oak room' };
const defaultProps = {
  date: '2024-01-01',
  resources: [oak],
  events: [interview],
  withHeader: false,
  withWeekendDays: false,
  startTime: '09:00:00',
  endTime: '11:00:00',
};
const description = 'Oak room January 1, 2024 09:00 - 10:00';
const getInterview = () => screen.getByRole('button', { name: 'Interview' });

describe('@mantine/schedule/ResourcesWeekView timed event descriptions', () => {
  it('describes the occupied slot on the original button independently of slot focus', async () => {
    const training = {
      ...interview,
      id: 'training',
      title: 'Training',
      resourceId: 'ash',
      start: '2024-01-01 00:00:00',
      end: '2024-01-02 23:59:59',
    };
    const onEventClick = jest.fn();
    const onTimeSlotClick = jest.fn();
    render(
      <ResourcesWeekView
        {...defaultProps}
        resources={[oak, { id: 'ash', label: 'Ash room' }]}
        groups={[{ label: 'West wing', resourceIds: ['ash', 'oak'] }]}
        events={[training, interview]}
        onEventClick={onEventClick}
        onTimeSlotClick={onTimeSlotClick}
      />,
      { components: { ScheduleEvent: { defaultProps: { radius: 'lg' } } } }
    );
    const button = getInterview();
    expect(button).toHaveAttribute('aria-description', description);
    expect(button).toHaveAttribute('title', 'Interview');
    expect(screen.getByRole('button', { name: 'Training' })).toHaveAttribute(
      'aria-description',
      'Mon 1 – Tue 2'
    );
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    expect(screen.getByRole('button', { name: /Ash room January 2, 2024 09:00/ })).toHaveFocus();
    await userEvent.tab();
    expect(button).toHaveFocus();
    expect(button).toHaveAttribute('aria-description', description);
    await userEvent.keyboard('{Enter}');
    expect(button).toHaveFocus();
    expect(onEventClick).toHaveBeenCalledTimes(1);
    await userEvent.click(button);
    expect(onEventClick).toHaveBeenCalledTimes(2);
    expect(onEventClick).toHaveBeenCalledWith(
      expect.objectContaining(interview),
      expect.objectContaining({ target: button })
    );
    expect(onTimeSlotClick).not.toHaveBeenCalled();
  });

  it('uses the displayed day and current room and clears stale help on a focused event', () => {
    const event = {
      ...interview,
      start: new Date(2024, 0, 4, 9, 30),
      end: new Date(2024, 0, 4, 10),
    };
    const props = { ...defaultProps, events: [event], intervalMinutes: 30 };
    const { rerender } = render(
      <ResourcesWeekView
        {...props}
        locale="fr"
        weekendDays={[3, 6, 0]}
        resources={[{ ...oak, label: 0 }]}
        labels={{ resourceSlot: 'Choisir' }}
      />
    );
    const button = getInterview();
    expect(button).toHaveAttribute('aria-description', '0 janvier 4, 2024 09:30 - 10:00');
    button.focus();
    rerender(<ResourcesWeekView {...props} />);
    expect(button).toHaveFocus();
    expect(button).toHaveAttribute('aria-description', 'Oak room January 4, 2024 09:30 - 10:00');
    rerender(<ResourcesWeekView {...props} intervalMinutes={60} />);
    expect(button).toHaveFocus();
    expect(button).not.toHaveAttribute('aria-description');
  });

  it.each([
    ['a clipped start', '2024-01-01 08:30:00', interview.end],
    ['a partial event', interview.start, '2024-01-01 09:30:00'],
    ['an offset hour', '2024-01-01 09:15:00', '2024-01-01 10:15:00'],
    ['two slots', interview.start, '2024-01-01 11:00:00'],
    ['the final unlabelled edge', interview.end, '2024-01-01 11:00:00'],
    ['an exclusive midnight', interview.start, '2024-01-02 00:00:00'],
    ['a late start', new Date(2024, 0, 1, 9, 0, 0, 1), interview.end],
    ['a late end', interview.start, new Date(2024, 0, 1, 10, 0, 0, 1)],
  ])('does not round %s to a visible slot', (_, start, end) => {
    render(<ResourcesWeekView {...defaultProps} events={[{ ...interview, start, end }]} />);
    expect(getInterview()).not.toHaveAttribute('aria-description');
  });

  it.each(['2024-03-10', '2024-11-03'])('omits the skipped or repeated hour on %s', (date) => {
    const event = { ...interview, start: `${date} 01:00:00`, end: `${date} 02:00:00` };
    render(
      <ResourcesWeekView
        {...defaultProps}
        date={date}
        withWeekendDays
        startTime="00:00:00"
        endTime="04:00:00"
        events={[event]}
      />
    );
    expect(getInterview()).not.toHaveAttribute('aria-description');
  });

  it('withdraws the committed range during a resize or drag and restores it on cancel', () => {
    const { container } = render(
      <ResourcesWeekView {...defaultProps} withEventResize withEventsDragAndDrop />
    );
    const button = getInterview();
    expect(button).toHaveAttribute('aria-description', description);
    fireEvent.pointerDown(container.querySelector('[data-edge="end"]')!);
    expect(button).not.toHaveAttribute('aria-description');
    fireEvent.pointerCancel(document);
    expect(button).toHaveAttribute('aria-description', description);
    fireEvent.dragStart(button, { dataTransfer: { setData: jest.fn() } });
    expect(button).not.toHaveAttribute('aria-description');
    fireEvent.dragEnd(button);
    expect(button).toHaveAttribute('aria-description', description);
  });

  it.each([
    { mode: 'static' as const },
    { endTime: '09:30:00', events: [{ ...interview, end: '2024-01-01 09:30:00' }] },
    {
      startTime: '09:00:01',
      events: [{ ...interview, start: '2024-01-01 09:00:01', end: '2024-01-01 10:00:01' }],
    },
    { resources: [{ ...oak, label: ' ' }] },
    { resources: [{ ...oak, label: <b>Oak</b> }] },
    { renderResourceLabel: () => 'Other' },
    { renderEventBody: () => <strong>Interview</strong> },
    { weekdayFormat: 'dddd' },
    { slotLabelFormat: 'h A' },
    { attributes: { resourcesWeekViewEventWrapper: { title: 'Call first' } } },
    { attributes: { resourcesWeekViewResourceLabel: { 'aria-label': 'Private' } } },
    { attributes: { resourcesWeekViewTimeLabel: { hidden: true } } },
  ])('omits inferred help for %o', (props) => {
    render(<ResourcesWeekView {...defaultProps} {...props} />);
    expect(getInterview()).not.toHaveAttribute('aria-description');
  });

  it('only calls the custom formatter for the ten axis labels per render', () => {
    const getCurrentTime = jest.fn(() => '2024-01-01 12:00:00');
    const slotLabelFormat = jest.fn(() => 'Hour');
    render(
      <ResourcesWeekView
        {...defaultProps}
        withCurrentTimeIndicator={false}
        getCurrentTime={getCurrentTime}
        slotLabelFormat={slotLabelFormat}
      />
    );
    expect(getInterview()).not.toHaveAttribute('aria-description');
    expect(slotLabelFormat).toHaveBeenCalledTimes(10 * getCurrentTime.mock.calls.length);
  });

  it('leaves the event renderer in control', () => {
    const renderEvent = jest.fn(() => <button type="button">Book</button>);
    render(<ResourcesWeekView {...defaultProps} renderEvent={renderEvent} />);
    expect(renderEvent).toHaveBeenCalledWith(
      expect.objectContaining(interview),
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
      component: 'UnstyledButton',
      defaults: { attributes: { root: { 'aria-describedby': 'notes' } } },
      description: null,
    },
    {
      component: 'ScheduleEvent',
      defaults: () => ({ 'aria-description': 'Bring ID' }),
      description: 'Bring ID',
    },
  ])('respects $component defaults: $defaults', ({ component, defaults, description }) => {
    render(<ResourcesWeekView {...defaultProps} />, {
      components: { [component]: { defaultProps: defaults } },
    });
    expect(getInterview().getAttribute('aria-description')).toBe(description);
  });
});
