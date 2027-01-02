import 'dayjs/locale/ru';
import { DatesProvider } from '@mantine/dates';
import { render, screen, userEvent } from '@mantine-tests/core';
import { ResourcesSchedule } from './ResourcesSchedule';

const hours = { withHeader: false, startTime: '09:00:00', endTime: '10:00:00' };

function RoomLabel({ name }: { name: string }) {
  return (
    <span>
      <span role="img" aria-label={name}>
        Tree
      </span>{' '}
      room
    </span>
  );
}

function getRooms(first: string, second: string) {
  return [
    {
      id: 'room 1',
      label: (
        <span>
          <span aria-hidden="true">★</span>
          <strong>{first}</strong> room
        </span>
      ),
    },
    { id: 'room 2', label: <RoomLabel name={second} /> },
  ];
}

describe.each(['day', 'week'] as const)('ResourcesSchedule %s time slots', (view) => {
  it('keeps focused room names and activation local to each schedule on rename', async () => {
    const onFirstClick = jest.fn();
    const onSecondClick = jest.fn();
    const props = { view, dayViewProps: hours, weekViewProps: hours };
    const schedules = (name: string) => (
      <>
        <ResourcesSchedule
          {...props}
          date="2024-05-06"
          resources={getRooms('Maple', name)}
          onTimeSlotClick={onFirstClick}
        />
        <ResourcesSchedule
          {...props}
          date="2024-05-13"
          labels={{ resourceSlot: 'Book' }}
          resources={getRooms('Cedar', 'Willow')}
          onTimeSlotClick={onSecondClick}
        />
      </>
    );

    const { rerender } = render(schedules('Birch'));
    await userEvent.tab();
    expect(document.activeElement).toHaveAccessibleName(
      'Resource time slot Maple room May 6, 2024 09:00 - 10:00'
    );
    await userEvent.keyboard('{ArrowDown}');
    const slot = screen.getByRole('button', {
      name: 'Resource time slot Birch room May 6, 2024 09:00 - 10:00',
    });
    expect(slot).toHaveFocus();

    rerender(schedules('Hazel'));
    expect(slot).toHaveFocus();
    expect(slot).toHaveAccessibleName('Resource time slot Hazel room May 6, 2024 09:00 - 10:00');
    expect(onFirstClick).not.toHaveBeenCalled();
    await userEvent.keyboard(' ');
    expect(onFirstClick).toHaveBeenCalledTimes(1);
    expect(onFirstClick.mock.calls[0][0]).toMatchObject({
      resourceId: 'room 2',
      slotStart: '2024-05-06 09:00:00',
      slotEnd: '2024-05-06 10:00:00',
    });

    await userEvent.tab();
    expect(document.activeElement).toHaveAccessibleName(
      'Book Cedar room May 13, 2024 09:00 - 10:00'
    );
    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement).toHaveAccessibleName(
      'Book Willow room May 13, 2024 09:00 - 10:00'
    );
    expect(onSecondClick).not.toHaveBeenCalled();
    await userEvent.keyboard('{Enter}');
    expect(onSecondClick).toHaveBeenCalledTimes(1);
    expect(onSecondClick.mock.calls[0][0]).toMatchObject({
      resourceId: 'room 2',
      slotStart: '2024-05-13 09:00:00',
      slotEnd: '2024-05-13 10:00:00',
    });
    expect(onFirstClick).toHaveBeenCalledTimes(1);
  });

  it('uses the rendered rich name but keeps string and numeric names in grouped rows', async () => {
    const grouped = { ...hours, groups: [{ label: 'Floor 1', resourceIds: [3, 1, 2] }] };
    render(
      <ResourcesSchedule
        view={view}
        date="2024-05-06"
        dayViewProps={grouped}
        weekViewProps={grouped}
        labels={{ resourceSlot: '' }}
        resources={[
          { id: 1, label: 'Pine' },
          { id: 2, label: 0 },
          { id: 3, label: <strong>Source</strong> },
        ]}
        renderResourceLabel={({ id }) => <RoomLabel name={id === 3 ? 'Elm' : 'Other'} />}
      />
    );

    await userEvent.tab();
    expect(document.activeElement).toHaveAccessibleName('Elm room May 6, 2024 09:00 - 10:00');
    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement).toHaveAccessibleName('Pine May 6, 2024 09:00 - 10:00');
    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement).toHaveAccessibleName('0 May 6, 2024 09:00 - 10:00');
  });
});

it('keeps the localized date and clipped wall-clock range across skipped weekdays', async () => {
  const onTimeSlotClick = jest.fn();
  render(
    <DatesProvider settings={{ locale: 'ru' }}>
      <ResourcesSchedule
        view="week"
        date={new Date(2025, 0, 13, 23, 30)}
        labels={{ resourceSlot: 'Слот' }}
        resources={[{ id: 7, label: <strong>Зал</strong> }]}
        weekViewProps={{
          withHeader: false,
          withWeekendDays: false,
          weekendDays: [2, 3],
          startTime: '23:00:00',
          endTime: '23:45:00',
          intervalMinutes: 30,
          slotLabelFormat: 'h:mm A',
          getCurrentTime: () => '2025-01-14 00:15:00',
        }}
        onTimeSlotClick={onTimeSlotClick}
      />
    </DatesProvider>
  );

  await userEvent.tab();
  await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}');
  expect(document.activeElement).toHaveAccessibleName('Слот Зал январь 16, 2025 23:30 - 23:45');
  await userEvent.keyboard('{Enter}');
  expect(onTimeSlotClick.mock.calls[0][0]).toMatchObject({
    resourceId: 7,
    slotStart: '2025-01-16 23:30:00',
    slotEnd: '2025-01-16 23:45:00',
  });
});
