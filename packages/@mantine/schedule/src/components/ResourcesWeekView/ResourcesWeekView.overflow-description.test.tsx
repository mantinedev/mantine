import 'dayjs/locale/fr';
import { waitFor, within } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { ResourcesSchedule } from '../ResourcesSchedule/ResourcesSchedule';
import { ResourcesWeekView } from './ResourcesWeekView';

const interview = {
  id: 'first',
  resourceId: 'oak',
  title: 'Interview',
  color: 'blue',
  start: '2024-01-01 09:00:00',
  end: '2024-01-01 10:00:00',
};
const handover = {
  ...interview,
  id: 'second',
  title: 'Handover',
  start: '2024-01-01 10:00:00',
  end: '2024-01-01 11:00:00',
};
const schedule = {
  date: '2024-01-01',
  resources: [{ id: 'oak', label: 'Oak room' }],
  events: [handover, interview],
};
const week = {
  layout: 'days',
  withHeader: false,
  withWeekendDays: false,
  maxEventsPerTimeSlot: 1,
} as const;
const defaultProps = { ...schedule, ...week };
const count = '+1 more';
const context = 'Oak room January 1, 2024';

describe('@mantine/schedule/ResourcesWeekView days overflow', () => {
  it('describes the count and its dialog through keyboard activation and focus return', async () => {
    const onEventClick = jest.fn();
    const onDayClick = jest.fn();
    const onTimeSlotClick = jest.fn();
    const onDropdownClose = jest.fn();
    render(
      <>
        <input aria-label="Before" />
        <ResourcesSchedule
          {...schedule}
          view="week"
          weekViewProps={{ ...week, moreEventsProps: { onDropdownClose } }}
          onEventClick={onEventClick}
          onDayClick={onDayClick}
          onTimeSlotClick={onTimeSlotClick}
        />
        <input aria-label="After" />
      </>
    );

    screen.getByRole('textbox', { name: 'Before' }).focus();
    for (const name of [context, 'Interview', count]) {
      await userEvent.tab();
      expect(screen.getByRole('button', { name })).toHaveFocus();
    }
    const button = screen.getByRole('button', { name: count, expanded: false });
    expect(button).toHaveAttribute('aria-haspopup', 'dialog');
    expect(button).not.toHaveAttribute('aria-controls');
    expect(button).toHaveAccessibleDescription(context);
    expect(button).toHaveTextContent(/^\+1 more$/);
    expect(screen.queryByRole('button', { name: 'Handover' })).not.toBeInTheDocument();

    await userEvent.keyboard('[Space]');
    const dialog = screen.getByRole('dialog', { name: count });
    expect(dialog).toHaveAccessibleDescription(context);
    expect(dialog).not.toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('aria-labelledby', button.id);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(button).toHaveAttribute('aria-controls', dialog.id);
    for (const text of screen.queryAllByText(/January 1, 2024/)) {
      expect(text).not.toBeVisible();
    }

    const first = within(dialog).getByRole('button', { name: 'Interview' });
    const second = within(dialog).getByRole('button', { name: 'Handover' });
    await waitFor(() => expect(first).toHaveFocus());
    await userEvent.tab();
    expect(second).toHaveFocus();
    expect(onEventClick).not.toHaveBeenCalled();
    await userEvent.keyboard('{Enter}');
    expect(onEventClick).toHaveBeenCalledWith(
      expect.objectContaining(handover),
      expect.objectContaining({ type: 'click', target: second })
    );
    expect(second).toHaveFocus();
    expect(onDropdownClose).not.toHaveBeenCalled();

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(button).toHaveFocus());
    expect(dialog).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: count, expanded: false })).toBe(button);
    expect(button).toHaveAccessibleDescription(context);
    expect(button).not.toHaveAttribute('aria-controls');
    await userEvent.tab();
    expect(screen.getByRole('textbox', { name: 'After' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(button).toHaveFocus();
    expect(button).toHaveAccessibleDescription(context);
    expect(onDropdownClose).toHaveBeenCalledTimes(1);
    expect(onEventClick).toHaveBeenCalledTimes(1);
    expect(onDayClick).not.toHaveBeenCalled();
    expect(onTimeSlotClick).not.toHaveBeenCalled();
  });

  it('uses the grouped room and localized day of each list, even for a spanning event', async () => {
    const resources = [
      { id: 'oak', label: <em>Source</em> },
      { id: 7, label: 0 },
    ];
    const events = resources.flatMap(({ id: resourceId }) =>
      [interview, handover].map((event) => ({
        ...event,
        resourceId,
        id: `${resourceId}-${event.id}`,
        start: '2024-01-31 09:00:00',
        end: '2024-02-01 10:00:00',
      }))
    );
    const label = (
      <strong>
        <span aria-hidden="true">★</span>Érable
      </strong>
    );
    render(
      <ResourcesWeekView
        {...week}
        date="2024-01-29"
        locale="fr"
        resources={resources}
        events={events}
        groups={[{ label: 'Étage', resourceIds: [7, 'oak'] }]}
        labels={{ moreLabel: (n) => `+${n} de plus` }}
        renderDay={() => 'Aide'}
        renderResourceLabel={({ id }) => (id === 7 ? 'Zéro' : label)}
      />
    );

    const descriptions = [
      '0 janvier 31, 2024',
      '0 février 1, 2024',
      'Érable janvier 31, 2024',
      'Érable février 1, 2024',
    ];
    const name = '+1 de plus';
    const buttons = screen.getAllByRole('button', { name });
    expect(buttons).toHaveLength(descriptions.length);
    expect(screen.getByText('Érable')).toBeVisible();
    expect(screen.getByRole('gridcell', { name: descriptions[1] })).toHaveAccessibleDescription(
      'Aide Interview'
    );
    for (const [index, button] of buttons.entries()) {
      expect(button).toHaveAccessibleDescription(descriptions[index]);
      await userEvent.click(button);
      expect(screen.getByRole('dialog', { name })).toHaveAccessibleDescription(descriptions[index]);
      await userEvent.keyboard('{Escape}');
    }
  });

  it('updates a focused count and an open list locally when schedules reuse ids', async () => {
    const props = { ...schedule, view: 'week' as const, weekViewProps: week };
    const schedules = (label: string) => (
      <>
        <ResourcesSchedule {...props} />
        <ResourcesSchedule {...props} resources={[{ id: 'oak', label }]} />
      </>
    );
    const { rerender } = render(schedules('Cedar'));
    const [oak, peer] = screen.getAllByRole('button', { name: count });
    peer.focus();
    expect(peer).toHaveAccessibleDescription('Cedar January 1, 2024');
    rerender(schedules('Maple'));
    expect(peer).toHaveFocus();
    expect(peer).toHaveAccessibleDescription('Maple January 1, 2024');
    await userEvent.keyboard('{Enter}');
    const dialog = screen.getByRole('dialog', { name: count });
    const first = within(dialog).getByRole('button', { name: 'Interview' });
    await waitFor(() => expect(first).toHaveFocus());
    rerender(schedules('Birch'));
    expect(first).toHaveFocus();
    expect(dialog).toHaveAccessibleDescription('Birch January 1, 2024');
    expect(peer).toHaveAccessibleDescription('Birch January 1, 2024');
    expect(oak).toHaveAccessibleDescription(context);
  });

  it('respects a named button while describing the stock dialog', async () => {
    render(<ResourcesWeekView {...defaultProps} moreEventsProps={{ 'aria-label': 'Bookings' }} />);
    const button = screen.getByRole('button', { name: 'Bookings' });
    expect(button).not.toHaveAccessibleDescription();
    expect(button).toHaveTextContent(/^\+1 more$/);
    await userEvent.click(button);
    expect(screen.getByRole('dialog', { name: 'Bookings' })).toHaveAccessibleDescription(context);
  });

  it('respects a named dialog while describing the stock button', async () => {
    render(
      <>
        <span id="list-name">All bookings</span>
        <ResourcesWeekView
          {...defaultProps}
          attributes={{ moreEventsButton: { 'data-source': 'week' } }}
          moreEventsProps={{
            popoverProps: { attributes: { dropdown: { 'aria-labelledby': 'list-name' } } },
          }}
        />
      </>
    );
    const button = screen.getByRole('button', { name: count });
    expect(button).toHaveAttribute('data-source', 'week');
    expect(button).toHaveAccessibleDescription(context);
    await userEvent.click(button);
    expect(screen.getByRole('dialog', { name: 'All bookings' })).not.toHaveAccessibleDescription();
  });

  const attributes = {
    moreEventsButton: { title: 'Check in' },
    moreEventsDropdown: { 'aria-describedby': 'desk wing' },
  };
  const nested = {
    moreEventsButton: { 'aria-describedby': 'wing desk' },
    moreEventsDropdown: { 'aria-description': 'Bring a key' },
  };

  it.each([
    { source: 'week', props: {}, trigger: 'Check in', references: 'desk wing', detail: null },
    {
      source: 'nested',
      props: { attributes: nested },
      trigger: 'West wing Front desk',
      references: null,
      detail: 'Bring a key',
    },
    {
      source: 'button and popover',
      props: {
        attributes: nested,
        'aria-describedby': 'desk',
        popoverProps: { attributes: { dropdown: { 'aria-description': 'Ask first' } } },
      },
      trigger: 'Front desk',
      references: null,
      detail: 'Ask first',
    },
  ])(
    'keeps help from $source props in spread order',
    async ({ props, trigger, references, detail }) => {
      render(
        <>
          <span id="desk">Front desk</span>
          <span id="wing">West wing</span>
          <ResourcesWeekView {...defaultProps} attributes={attributes} moreEventsProps={props} />
        </>
      );
      const button = screen.getByRole('button', { name: count });
      expect(button).toHaveAccessibleDescription(trigger);
      await userEvent.click(button);
      const dialog = screen.getByRole('dialog', { name: count });
      expect(dialog.getAttribute('aria-description')).toBe(detail);
      expect(dialog.getAttribute('aria-describedby')).toBe(references);
    }
  );

  it('preserves help supplied by MoreEvents theme defaults', async () => {
    const defaults = () => ({
      'aria-description': 'Check in',
      popoverProps: { attributes: { dropdown: { title: 'Bring a key' } } },
    });
    render(<ResourcesWeekView {...defaultProps} />, {
      components: { MoreEvents: { defaultProps: defaults } },
    });
    const button = screen.getByRole('button', { name: count });
    expect(button).toHaveAttribute('aria-description', 'Check in');
    expect(button).not.toHaveAttribute('aria-describedby');
    await userEvent.click(button);
    expect(screen.getByRole('dialog', { name: count })).toHaveAccessibleDescription('Bring a key');
  });

  it('describes an enabled overflow when Popover is disabled by default', async () => {
    render(<ResourcesWeekView {...defaultProps} />, {
      components: { Popover: { defaultProps: { disabled: true } } },
    });
    const button = screen.getByRole('button', { name: count });
    button.focus();
    await userEvent.keyboard('[Space]');
    const dialog = screen.getByRole('dialog', { name: count });
    expect(button).toHaveAccessibleDescription(context);
    expect(dialog).toHaveAccessibleDescription(context);
  });

  it('keeps list overrides separate from the visible booking', async () => {
    const onEventClick = jest.fn();
    const onListClick = jest.fn();
    const cover = { ...handover, id: 'cover', title: 'Cover' };
    render(
      <ResourcesWeekView
        {...defaultProps}
        labels={{ moreLabel: (n) => `${n} bookings` }}
        onEventClick={onEventClick}
        renderEventBody={(event) => <strong>View {event.title}</strong>}
        renderEvent={(_, { children, onClick, title }) => (
          <button type="button" aria-label={`Review ${title}`} title={title} onClick={onClick}>
            {children}
          </button>
        )}
        moreEventsProps={{
          labels: { moreLabel: (n) => `${n} substitutions` },
          moreEventsCount: 7,
          events: [cover],
          onEventClick: onListClick,
        }}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Review Interview' }));
    const button = screen.getByRole('button', { name: '7 substitutions' });
    expect(button).toHaveAccessibleDescription(context);
    await userEvent.click(button);
    const dialog = screen.getByRole('dialog', { name: '7 substitutions' });
    expect(dialog).toHaveAccessibleDescription(context);
    const item = within(dialog).getByRole('button');
    expect(item).toHaveAccessibleName('Review Cover');
    expect(item).toHaveTextContent('View Cover');
    expect(item).toHaveAttribute('title', 'Cover');
    await userEvent.click(item);
    expect(onListClick).toHaveBeenCalledTimes(1);
    expect(onListClick).toHaveBeenCalledWith(cover, expect.any(Object));
    expect(onEventClick).toHaveBeenCalledTimes(1);
    expect(onEventClick).toHaveBeenCalledWith(interview, expect.any(Object));
  });

  it('omits both descriptions when popover roles are disabled', async () => {
    render(
      <ResourcesWeekView
        {...defaultProps}
        moreEventsProps={{
          popoverProps: { withRoles: false },
          attributes: { moreEventsDropdown: { 'data-testid': 'list' } },
        }}
      />
    );
    const button = screen.getByRole('button', { name: count });
    expect(button).not.toHaveAccessibleDescription();
    expect(button).not.toHaveAttribute('aria-haspopup');
    await userEvent.click(button);
    expect(button).not.toHaveAttribute('aria-controls');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    const list = screen.getByTestId('list');
    expect(list).not.toHaveAccessibleDescription();
    expect(within(list).getByRole('button', { name: 'Handover' })).toBeVisible();
  });

  it.each([
    { modalProps: {}, name: 'Bookings' },
    { modalProps: { title: 'Appointments' }, name: 'Appointments' },
  ])('keeps the modal title "$name" and body description', async ({ modalProps, name }) => {
    render(
      <ResourcesWeekView
        {...defaultProps}
        moreEventsProps={{ dropdownType: 'modal', modalTitle: 'Bookings', modalProps }}
      />
    );
    const button = screen.getByRole('button', { name: count });
    expect(button).not.toHaveAccessibleDescription();
    await userEvent.click(button);
    const dialog = screen.getByRole('dialog', { name });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAccessibleDescription('Interview Handover');
  });
});
