import { waitFor, within } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { ScheduleViewLevel } from '../../types';
import { ResourcesSchedule } from '../ResourcesSchedule/ResourcesSchedule';
import { Schedule } from './Schedule';

const hours = { startTime: '09:00:00', endTime: '10:00:00', intervalMinutes: 60 };
const props = { date: '2024-01-01', dayViewProps: hours, weekViewProps: hours };

function getPanel(view: ScheduleViewLevel, root: HTMLElement = document.body) {
  const scope = within(root);
  const tab = scope.getByRole('tab', { selected: true });
  const panel = scope.getByRole('tabpanel', { hidden: true });
  const name = `Switch to ${view} view`;

  expect(tab).toHaveAccessibleName(name);
  expect(panel).toHaveAccessibleName(name);
  expect(panel).not.toContainElement(scope.getByRole('tablist'));
  expect(root.querySelectorAll('[role="tab"][aria-controls]')).toHaveLength(1);
  expect(tab).toHaveAttribute('aria-controls', panel.id);
  expect(panel).toHaveAttribute('aria-labelledby', tab.id);
  for (const node of [tab, panel]) {
    expect(node.id).not.toBe('');
    expect(document.querySelectorAll(`[id="${node.id}"]`)).toHaveLength(1);
  }

  return panel;
}

describe('@mantine/schedule view panels', () => {
  beforeEach(() => {
    const rect = new DOMRect(0, 0, 240, 32);
    const rects = Object.assign([rect], { item: (index: number) => (index === 0 ? rect : null) });
    const isVisible = (node: HTMLElement) =>
      !node.closest('[hidden], [aria-hidden="true"]') &&
      (node.closest('[role="tablist"]') ||
        node.firstElementChild?.matches('[role="tablist"]') ||
        /-(dayViewInner|weekViewRoot|monthViewInner|yearViewMonths|agendaView|resources(Day|Week|Month)ViewRoot)\b/.test(
          node.className
        ));

    jest.spyOn(HTMLElement.prototype, 'getClientRects').mockImplementation(function (
      this: HTMLElement
    ) {
      return isVisible(this) ? rects : Element.prototype.getClientRects.call(this);
    });
    jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement
    ) {
      return isVisible(this) ? rect : Element.prototype.getBoundingClientRect.call(this);
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('links the year without rendering its days a second time', () => {
    const renderDay = jest.fn(() => null);
    render(
      <Schedule {...props} view="year" yearViewProps={{ withOutsideDays: false, renderDay }} />
    );
    getPanel('year');
    expect(renderDay).toHaveBeenCalledTimes(366);
  });

  it('tracks visibility changes without rerendering the view or resizing its content', async () => {
    const schedule = <Schedule {...props} view="day" />;
    const { container, rerender } = render(<div inert>{schedule}</div>);
    expect(container.querySelector('[role="tabpanel"]')).toBeNull();
    rerender(<div>{schedule}</div>);
    const panel = await screen.findByRole('tabpanel');
    expect(getPanel('day')).toBe(panel);

    const list = screen.getByRole('tablist');
    list.style.visibility = 'hidden';
    await waitFor(() => expect(panel).not.toHaveAttribute('role'));
    expect(list.querySelector('[aria-controls]')).toBeNull();
    list.style.visibility = 'visible';
    await waitFor(() => expect(panel).toHaveAttribute('role', 'tabpanel'));
    expect(getPanel('day')).toBe(panel);
  });

  it('keeps the day panel during arrow navigation and switches on Enter', async () => {
    render(<Schedule {...props} defaultView="day" />);
    const day = getPanel('day');
    expect(day).toContainElement(screen.getByRole('button', { name: /Time slot 09:00/ }));

    screen.getByRole('tab', { selected: true }).focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Switch to week view' })).toHaveFocus();
    expect(getPanel('day')).toBe(day);

    await userEvent.keyboard('{Enter}');
    const monday = screen.getByRole('button', { name: 'Mon 1' });
    expect(getPanel('week')).toContainElement(monday);
    expect(screen.getByRole('tab', { selected: true })).toHaveFocus();
    await userEvent.tab();
    expect(monday).toHaveFocus();
  });

  it('keeps the original pair after a refused switch and follows an external change', async () => {
    const onViewChange = jest.fn();
    const { rerender } = render(<Schedule {...props} view="month" onViewChange={onViewChange} />);
    const month = getPanel('month');
    const panelId = month.id;
    const tabId = screen.getByRole('tab', { selected: true }).id;
    expect(month).toContainElement(screen.getByRole('button', { name: 'January 1, 2024' }));

    screen.getByRole('tab', { selected: true }).focus();
    await userEvent.keyboard('{ArrowLeft}{Enter}');
    expect(onViewChange).toHaveBeenCalledWith('week');
    expect(getPanel('month').id).toBe(panelId);
    expect(screen.getByRole('tab', { selected: true }).id).toBe(tabId);

    rerender(<Schedule {...props} view="year" onViewChange={onViewChange} />);
    expect(getPanel('year')).toContainElement(screen.getByRole('button', { name: 'January' }));
    expect(document.getElementById(panelId)).toBeNull();
    expect(document.getElementById(tabId)).toBeNull();
  });

  it('keeps month navigation working when the panel is linked and its columns change', async () => {
    const { rerender } = render(<Schedule {...props} view="month" />);
    const month = getPanel('month');
    screen.getByRole('button', { name: 'January 5, 2024' }).focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'January 6, 2024' })).toHaveFocus();
    rerender(<Schedule {...props} view="month" monthViewProps={{ withWeekendDays: false }} />);
    expect(getPanel('month')).toBe(month);
    screen.getByRole('button', { name: 'January 5, 2024' }).focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'January 8, 2024' })).toHaveFocus();
  });

  it.each(['day', 'week', 'month'] as const)(
    'moves the %s panel to Agenda and back',
    async (view) => {
      const agendaProps = { ...props, view, withAgenda: true };
      const { rerender } = render(<Schedule {...agendaProps} />);
      const panelId = getPanel(view).id;
      const tabId = screen.getByRole('tab', { selected: true }).id;
      const toggle = screen.getAllByRole('button', { name: 'Agenda' })[0];
      await userEvent.click(toggle);
      const agenda = getPanel(view);
      expect(agenda.id).toBe(panelId);
      expect(agenda).toHaveAttribute('aria-labelledby', tabId);
      expect(agenda).toHaveTextContent('No events');

      const events = [
        {
          id: 1,
          title: 'Review',
          color: 'blue',
          start: '2024-01-01 09:00:00',
          end: '2024-01-01 09:30:00',
        },
      ];
      rerender(<Schedule {...agendaProps} events={events} />);
      expect(getPanel(view)).toContainElement(screen.getByRole('button', { name: /^Review/ }));
      await userEvent.click(toggle);
      expect(agenda).not.toBeInTheDocument();
      expect(getPanel(view)).toHaveAttribute('id', panelId);
      expect(screen.getByRole('tab', { selected: true })).toHaveAttribute('id', tabId);
    }
  );

  it('keeps time and day-cell resource weeks local to their own schedule', async () => {
    const resources = [{ id: 1, label: 'Room A' }];
    const { container: time } = render(
      <ResourcesSchedule {...props} resources={resources} defaultView="week" />
    );
    const { container: days } = render(
      <ResourcesSchedule
        {...props}
        resources={resources}
        defaultView="week"
        weekViewProps={{ layout: 'days' }}
      />
    );
    const week = getPanel('week', time);
    expect(week).toContainElement(
      within(time).getByRole('button', { name: /^Resource time slot Room A January 1,/ })
    );
    const grid = getPanel('week', days);
    expect(grid).toHaveClass('mantine-ResourcesWeekView-resourcesWeekViewRoot');
    expect(within(grid).getByRole('grid', { name: 'Resources' })).toBeInTheDocument();

    await userEvent.click(within(days).getByRole('tab', { name: 'Switch to month view' }));
    const lastDay = within(days).getByRole('gridcell', { name: 'Room A January 31, 2024' });
    expect(getPanel('month', days)).toContainElement(lastDay);
    expect(getPanel('week', time)).toBe(week);
    await userEvent.click(within(time).getByRole('tab', { name: 'Switch to day view' }));
    await userEvent.click(within(days).getByRole('tab', { name: 'Switch to day view' }));
    expect(getPanel('day', time)).toContainElement(
      within(time).getByRole('button', { name: /^Resource time slot Room A/ })
    );
    getPanel('day', days);
  });

  it.each([
    { withHeader: false },
    { viewSelectProps: { views: ['week', 'month'] as ScheduleViewLevel[] } },
    { viewSelectProps: { value: 'week' as const } },
  ])('removes both ends when the stock association is unavailable: %j', (overrides) => {
    const { container, rerender } = render(<Schedule {...props} view="day" />);
    getPanel('day');
    rerender(<Schedule {...props} view="day" dayViewProps={{ ...hours, ...overrides }} />);
    expect(container.querySelector('[role="tabpanel"]')).toBeNull();
    expect(container.querySelector('[role="tab"][aria-controls]')).toBeNull();
  });

  it('keeps a custom content ID without claiming it for the selected tab', () => {
    const { container, rerender } = render(<Schedule {...props} view="day" />);
    getPanel('day');
    const dayViewProps = { ...hours, attributes: { dayViewInner: { id: 'custom-day' } } };
    rerender(<Schedule {...props} view="day" dayViewProps={dayViewProps} />);
    expect(container.querySelector('[role="tabpanel"]')).toBeNull();
    expect(container.querySelector('[role="tab"][aria-controls]')).toBeNull();
    expect(document.getElementById('custom-day')).toContainElement(
      screen.getByRole('button', { name: /Time slot 09:00/ })
    );
  });
});
