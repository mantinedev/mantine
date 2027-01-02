import 'dayjs/locale/ru';
import { within } from '@testing-library/react';
import { DirectionProvider } from '@mantine/core';
import { render, screen, userEvent } from '@mantine-tests/core';
import { ResourcesSchedule } from '../ResourcesSchedule/ResourcesSchedule';
import { Schedule } from './Schedule';

const hours = {
  startTime: '09:00:00',
  endTime: '11:00:00',
  intervalMinutes: 60,
  withCurrentTimeIndicator: false,
  getCurrentTime: () => '2024-01-02 10:15:00',
};
const props = { view: 'day' as const, defaultDate: '2024-01-01', dayViewProps: hours };
const resources = [{ id: 'oak', label: 'Oak room' }];

function expectUngrouped(element: HTMLElement) {
  expect(element).not.toHaveAttribute('role');
  expect(element).not.toHaveAttribute('aria-label');
}

describe('@mantine/schedule day navigation', () => {
  it('tracks the displayed day across a year boundary and re-entry from Today', async () => {
    const onDateChange = jest.fn();
    render(<Schedule {...props} onDateChange={onDateChange} />);
    const group = screen.getByRole('group', { name: 'January 1, 2024' });
    const previous = within(group).getByRole('button', { name: 'Previous' });
    const next = within(group).getByRole('button', { name: 'Next' });
    const today = screen.getByRole('button', { name: 'Today' });
    expect(group).not.toContainElement(today);
    expect(group).not.toContainElement(screen.getByRole('tablist'));
    expect(group).not.toHaveAttribute('aria-live');

    await userEvent.tab();
    expect(previous).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(previous).toHaveFocus();
    expect(group).toHaveAccessibleName('December 31, 2023');
    expect(within(group).getByRole('button', { name: 'December 31, 2023' })).toHaveAttribute(
      'tabindex',
      '-1'
    );
    await userEvent.tab();
    expect(next).toHaveFocus();
    expect(next).toHaveAccessibleName('Next');
    await userEvent.keyboard(' ');
    expect(next).toHaveFocus();
    expect(group).toHaveAccessibleName('January 1, 2024');

    await userEvent.tab();
    expect(today).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(today).toHaveFocus();
    expect(group).toHaveAccessibleName('January 2, 2024');
    await userEvent.tab({ shift: true });
    expect(next).toHaveFocus();
    expect(onDateChange.mock.calls).toEqual([
      ['2023-12-31 00:00:00'],
      ['2024-01-01 00:00:00'],
      ['2024-01-02 00:00:00'],
    ]);
  });

  it('uses the rendered RTL resource date, even if a requested change is refused', async () => {
    const onDateChange = jest.fn();
    const schedule = (date: string, locale: string) => (
      <DirectionProvider initialDirection="rtl" detectDirection={false}>
        <ResourcesSchedule
          dir="rtl"
          resources={resources}
          date={date}
          locale={locale}
          dayViewProps={hours}
          onDateChange={onDateChange}
        />
      </DirectionProvider>
    );
    const { rerender } = render(schedule('2024-01-01', 'en'));
    const group = screen.getByRole('group', { name: 'January 1, 2024' });
    const next = within(group).getByRole('button', { name: 'Next' });
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard(' ');
    expect(onDateChange).toHaveBeenCalledWith('2024-01-02 00:00:00');
    expect(next).toHaveFocus();
    expect(group).toHaveAccessibleName('January 1, 2024');

    rerender(schedule('2024-01-15', 'ru'));
    expect(next).toHaveFocus();
    const caption = within(group).getByText('январь 15, 2024');
    expect(group).toHaveAttribute('aria-label', caption.textContent);
    await userEvent.tab({ shift: true });
    expect(within(group).getByRole('button', { name: 'Previous' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onDateChange).toHaveBeenLastCalledWith('2024-01-14 00:00:00');
    expect(group).toHaveAccessibleName('январь 15, 2024');
  });

  it('defers to header styling while retaining the same navigation controls', () => {
    const { rerender } = render(<Schedule {...props} />);
    const group = screen.getByRole('group', { name: 'January 1, 2024' });
    const previous = within(group).getByRole('button', { name: 'Previous' });
    rerender(
      <Schedule
        {...props}
        dayViewProps={{ ...hours, styles: { headerControl: { visibility: 'hidden' } } }}
      />
    );
    expectUngrouped(group);
    expect(previous).not.toBeVisible();
    rerender(<Schedule {...props} />);
    expect(screen.getByRole('group', { name: 'January 1, 2024' })).toBe(group);
    expect(screen.getByRole('button', { name: 'Previous' })).toBe(previous);
  });

  it('does not expose an empty date group when theme styles hide the controls', () => {
    render(<Schedule {...props} />, {
      components: {
        DayView: { styles: [{ headerControl: { visibility: 'hidden' } }] },
      },
    });
    const previous = screen.getByLabelText('Previous');
    expect(previous).not.toBeVisible();
    expectUngrouped(previous.parentElement!);
  });

  it('defers to header classes in an array of resource day theme overrides', () => {
    render(<ResourcesSchedule {...props} resources={resources} />, {
      components: {
        ResourcesDayView: { classNames: [{ headerControl: 'custom-control' }] },
      },
    });
    const next = screen.getByRole('button', { name: 'Next' });
    expect(next).toHaveClass('custom-control');
    expectUngrouped(next.parentElement!);
  });

  it('does not infer a day from a custom format or even an identical callback result', () => {
    const { rerender } = render(<ResourcesSchedule {...props} resources={resources} />);
    const group = screen.getByRole('group', { name: 'January 1, 2024' });
    for (const headerFormat of ['MMMM', () => 'January 1, 2024', () => '']) {
      rerender(
        <ResourcesSchedule
          {...props}
          resources={resources}
          dayViewProps={{ ...hours, headerFormat }}
        />
      );
      expectUngrouped(group);
    }
    rerender(<ResourcesSchedule {...props} resources={resources} />);
    expect(screen.getByRole('group', { name: 'January 1, 2024' })).toBe(group);
  });

  it('respects a replacement action and restores the group with stock controls', async () => {
    const onClick = jest.fn();
    const nextControlProps = { 'aria-label': 'Jump', onClick };
    const { rerender } = render(<Schedule {...props} />);
    const group = screen.getByRole('group', { name: 'January 1, 2024' });
    rerender(<Schedule {...props} dayViewProps={{ ...hours, nextControlProps }} />);
    expectUngrouped(group);
    await userEvent.click(screen.getByRole('button', { name: 'Jump' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(<Schedule {...props} />);
    expect(screen.getByRole('group', { name: 'January 1, 2024' })).toBe(group);
  });

  it('only groups the day grid header while switching to Agenda and back', async () => {
    render(<Schedule {...props} withAgenda />);
    const group = screen.getByRole('group', { name: 'January 1, 2024' });
    const agenda = screen.getAllByRole('button', { name: 'Agenda' })[0];
    await userEvent.click(agenda);
    expect(agenda).toHaveAttribute('aria-pressed', 'true');
    expectUngrouped(group);
    await userEvent.click(agenda);
    expect(screen.getByRole('group', { name: 'January 1, 2024' })).toBe(group);
  });

  it.each([
    { dayViewProps: { ...hours, attributes: { headerControl: { title: 'Instructions' } } } },
    { dayViewProps: { ...hours, previousControlProps: { disabled: true } } },
    { labels: { previous: 'Earlier' } },
    { mode: 'static' as const },
    { view: 'week' as const, weekViewProps: hours },
  ])('leaves non-stock or non-day controls ungrouped for %o', (overrides) => {
    render(<Schedule {...props} {...overrides} />);
    expectUngrouped(screen.getByRole('button', { name: 'Next' }).parentElement!);
  });

  it.each([
    { component: 'DayView', defaults: { headerFormat: 'YYYY' } },
    { component: 'ScheduleHeader', defaults: { role: 'toolbar', 'aria-label': 'Actions' } },
    { component: 'HeaderControl', defaults: () => ({ 'aria-label': 'Work day' }) },
    { component: 'UnstyledButton', defaults: { attributes: { root: { title: 'Details' } } } },
  ])('defers to $component theme defaults', ({ component, defaults }) => {
    render(<Schedule {...props} />, { components: { [component]: { defaultProps: defaults } } });
    expectUngrouped(screen.getByRole('button', { name: 'Previous' }).parentElement!);
  });
});
