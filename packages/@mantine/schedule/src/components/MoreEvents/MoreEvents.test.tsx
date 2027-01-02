import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { ScheduleEventData } from '../../types';
import { MoreEvents, MoreEventsProps, MoreEventsStylesNames } from './MoreEvents';

const events: ScheduleEventData[] = [
  {
    id: 1,
    title: 'Project Kickoff',
    start: new Date(2025, 11, 13, 9, 0),
    end: new Date(2025, 11, 13, 10, 0),
    color: 'blue',
    payload: {},
  },
  {
    id: 2,
    title: 'Team Standup',
    start: new Date(2025, 11, 13, 10, 30),
    end: new Date(2025, 11, 13, 11, 0),
    color: 'green',
    payload: {},
  },
  {
    id: 3,
    title: 'Client Meeting',
    start: new Date(2025, 11, 13, 14, 0),
    end: new Date(2025, 11, 13, 15, 30),
    color: 'red',
    payload: {},
  },
  {
    id: 4,
    title: 'Code Review',
    start: new Date(2025, 11, 13, 16, 0),
    end: new Date(2025, 11, 13, 17, 0),
    color: 'purple',
    payload: {},
  },
];

const defaultProps: MoreEventsProps = {
  events,
  moreEventsCount: 2,
};

describe('@mantine/schedule/MoreEvents', () => {
  tests.itSupportsSystemProps<MoreEventsProps, MoreEventsStylesNames>({
    component: MoreEvents,
    props: { ...defaultProps, popoverProps: { opened: true } },
    polymorphic: true,
    displayName: '@mantine/schedule/MoreEvents',
    stylesApiSelectors: ['moreEventsButton', 'moreEventsList'],
  });

  it('renders correct more events count', () => {
    render(<MoreEvents {...defaultProps} moreEventsCount={50} />);
    expect(screen.getByText('+50 more')).toBeInTheDocument();
  });

  it.each(['popover', 'modal'] as const)('opens the %s on mouse press', async (dropdownType) => {
    const user = userEvent.setup();
    render(<MoreEvents {...defaultProps} dropdownType={dropdownType} />);
    const target = screen.getByRole('button', { name: '+2 more' });
    await user.pointer({ target, keys: '[MouseLeft>]' });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.pointer('[/MouseLeft]');
    events.forEach((event) => {
      expect(screen.getByText(event.title)).toBeInTheDocument();
    });
  });

  it('calls onDropdownClose when popover is closed', async () => {
    const spy = jest.fn();
    render(<MoreEvents {...defaultProps} onDropdownClose={spy} />);
    await userEvent.click(screen.getByRole('button', { name: '+2 more' }));
    await userEvent.click(document.body);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('opens modal when dropdownType is set to modal', async () => {
    render(<MoreEvents {...defaultProps} dropdownType="modal" modalTitle="Test title" />);
    await userEvent.click(screen.getByRole('button', { name: '+2 more' }));

    expect(screen.getByRole('heading', { name: 'Test title' })).toBeInTheDocument();
    events.forEach((event) => {
      expect(screen.getByText(event.title)).toBeInTheDocument();
    });
  });

  it('calls onDropdownClose when modal is closed', async () => {
    const spy = jest.fn();
    render(<MoreEvents {...defaultProps} dropdownType="modal" onDropdownClose={spy} />);
    await userEvent.click(screen.getByRole('button', { name: '+2 more' }));
    await userEvent.click(document.querySelector('.mantine-CloseButton-root')!);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('supports renderEventBody prop', async () => {
    render(
      <MoreEvents
        {...defaultProps}
        moreEventsCount={4}
        dropdownType="modal"
        modalTitle="March 13, 2025 events"
        renderEventBody={(event) => (
          <div>
            <strong>{event.title}</strong>
            <div>Custom body</div>
          </div>
        )}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: '+4 more' }));

    events.forEach((event) => {
      expect(screen.getByText(event.title)).toBeInTheDocument();
      expect(screen.getAllByText('Custom body')).toHaveLength(events.length);
    });
  });

  it('calls onEventClick when an event in the popover is clicked', async () => {
    const spy = jest.fn();
    render(<MoreEvents {...defaultProps} moreEventsCount={4} onEventClick={spy} />);

    await userEvent.click(screen.getByRole('button', { name: '+4 more' }));
    await userEvent.click(screen.getByText('Project Kickoff'));

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(
      expect.objectContaining({ id: 1, title: 'Project Kickoff' }),
      expect.any(Object)
    );
  });

  it('calls onEventClick when an event in the modal is clicked', async () => {
    const spy = jest.fn();
    render(
      <MoreEvents
        {...defaultProps}
        moreEventsCount={4}
        dropdownType="modal"
        modalTitle="Events"
        onEventClick={spy}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: '+4 more' }));
    await userEvent.click(screen.getByText('Team Standup'));

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(
      expect.objectContaining({ id: 2, title: 'Team Standup' }),
      expect.any(Object)
    );
  });

  it('supports renderEvent prop', async () => {
    render(
      <MoreEvents
        {...defaultProps}
        moreEventsCount={4}
        dropdownType="modal"
        modalTitle="March 13, 2025 events"
        renderEvent={(event, props) => (
          <a href={`#event-${event.id}`} data-testid={`custom-event-${event.id}`}>
            {props.children}
          </a>
        )}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: '+4 more' }));

    events.forEach((event) => {
      const custom = screen.getByTestId(`custom-event-${event.id}`);
      expect(custom).toBeInTheDocument();
      expect(custom.tagName).toBe('A');
      expect(custom).toHaveAttribute('href', `#event-${event.id}`);
    });
  });
});
