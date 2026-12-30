import { render, screen, userEvent } from '@mantine-tests/core';
import { Calendar } from '../Calendar';
import { CalendarHeader } from '../CalendarHeader';
import { YearPickerInput } from '../YearPickerInput';
import { YearPicker } from './YearPicker';

const date = '2032-02-01';

describe('@mantine/dates/YearPicker/header', () => {
  it('identifies the new decade when an empty page returns focus to a pager', async () => {
    const onChange = jest.fn();
    render(
      <YearPicker
        role="group"
        aria-label="Intake year"
        defaultDate={date}
        defaultValue="2039-01-01"
        ariaLabels={{ previousDecade: 'Earlier', nextDecade: 'Later' }}
        getYearControlProps={(year) => ({ disabled: year.startsWith('204') })}
        onChange={onChange}
      />
    );

    const header = screen.getByRole('group', { name: '2030 – 2039' });
    const previous = screen.getByRole('button', { name: 'Earlier' });
    const next = screen.getByRole('button', { name: 'Later' });
    expect(screen.getByRole('group', { name: 'Intake year' })).toContainElement(header);
    expect(previous.parentElement).toBe(header);
    expect(next.parentElement).toBe(header);
    expect(header).not.toContainElement(screen.getByRole('grid'));

    await userEvent.tab();
    expect(previous).toHaveFocus();
    await userEvent.tab();
    expect(next).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: '2039', pressed: true })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');

    expect(previous).toHaveFocus();
    expect(previous).toHaveAccessibleName('Earlier');
    expect(header).toHaveAccessibleName('2040 – 2049');
    expect(header).toContainElement(screen.getByText('2040 – 2049'));
    const grid = screen.getByRole('grid', { name: '2040 – 2049' });
    expect(grid.querySelectorAll('button:disabled')).toHaveLength(10);
    await userEvent.tab();
    expect(next).toHaveFocus();
    expect(next).toHaveAccessibleName('Later');
    await userEvent.tab({ shift: true });
    await userEvent.keyboard('{Enter}');
    expect(header).toHaveAccessibleName('2030 – 2039');
    expect(screen.getByRole('button', { name: '2039', pressed: true })).toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('tracks the accepted page rather than the requested step', async () => {
    const onDateChange = jest.fn();
    const props = { onDateChange, columnsToScroll: 2 };
    const { rerender } = render(<YearPicker {...props} date={date} />);
    const header = screen.getByRole('group', { name: '2030 – 2039' });
    const next = screen.getByRole('button', { name: 'Next period' });
    await userEvent.click(next);
    expect(onDateChange.mock.calls).toEqual([['2052-02-01']]);
    expect(header).toHaveAccessibleName('2030 – 2039');

    rerender(<YearPicker {...props} date="2062-02-01" />);
    expect(header).toHaveAccessibleName('2060 – 2069');
    expect(next).toHaveFocus();
  });

  it('does not infer ownership from a selector or group an input popup', () => {
    const { rerender } = render(
      <Calendar __staticSelector="YearPicker" minLevel="decade" defaultDate={date} />
    );
    expect(screen.getByRole('grid', { name: '2030 – 2039' })).toBeInTheDocument();
    expect(screen.queryByRole('group')).not.toBeInTheDocument();

    rerender(
      <YearPickerInput
        defaultDate={date}
        dropdownType="popover"
        popoverProps={{ opened: true, withinPortal: false }}
      />
    );
    expect(screen.getByRole('grid', { name: '2030 – 2039' })).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: '2030 – 2039' })).not.toBeInTheDocument();
  });

  it.each([
    { numberOfColumns: 2, columnsToScroll: 1 },
    { presets: [{ label: 'Start', value: date }] },
    { __staticSelector: 'Calendar' },
    { component: 'section' },
    { withNativeLevelSelect: true },
    { decadeLabelFormat: '[FY] YYYY' },
    { decadeLabelFormat: () => '2030 – 2039' },
    { decadeLabelFormat: () => <span>Fiscal years</span> },
    { headerControlsOrder: ['previous', 'next'] },
    { headerControlsOrder: ['level', 'next'] },
    { nextIcon: <span>Forward</span> },
    { attributes: { calendarHeaderLevel: { 'aria-hidden': true } } },
    { attributes: { calendarHeaderControl: { hidden: true } } },
    { styles: { calendarHeaderLevel: { display: 'none' as const } } },
  ])('skips split or customized headers (%p)', (props) => {
    render(<YearPicker defaultDate={date} {...props} />);
    expect(screen.queryByRole('group', { hidden: true })).not.toBeInTheDocument();
  });

  it('defers to authored header semantics without replacing a focused pager', () => {
    const { rerender } = render(<YearPicker defaultDate={date} />);
    const previous = screen.getByRole('button', { name: 'Previous decade' });
    previous.focus();
    rerender(
      <YearPicker
        defaultDate={date}
        attributes={{ calendarHeader: { role: 'navigation', 'aria-label': 'Budget years' } }}
      />
    );
    expect(screen.getByRole('navigation', { name: 'Budget years' })).toContainElement(previous);
    expect(previous).toHaveFocus();
  });

  it('respects header theme defaults', () => {
    render(<YearPicker defaultDate={date} />, {
      components: {
        CalendarHeader: CalendarHeader.extend({
          defaultProps: { headerControlsOrder: ['previous', 'next'], nextLabel: 'Later' },
        }),
      },
    });
    expect(screen.getByRole('button', { name: 'Later' })).toBeInTheDocument();
    expect(screen.queryByText('2030 – 2039')).not.toBeInTheDocument();
    expect(screen.queryByRole('group')).not.toBeInTheDocument();
  });
});
