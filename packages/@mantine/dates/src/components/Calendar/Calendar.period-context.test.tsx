import { act, within } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { MantineProvider } from '@mantine/core';
import { render, screen, userEvent } from '@mantine-tests/core';
import { MonthPicker } from '../MonthPicker';
import { QuarterPicker } from '../QuarterPicker';
import { QuarterPickerInput } from '../QuarterPickerInput';
import { Calendar } from './Calendar';

function getControl(year: string, name: string, pressed?: boolean) {
  return within(screen.getByRole('grid', { name: year })).getByRole('button', { name, pressed });
}

function expectPeriodDescriptions(year: string) {
  const grid = screen.getByRole('grid', { name: year });
  const buttons = within(grid).getAllByRole('button');
  expect(buttons.filter((button) => button.tabIndex === 0)).toHaveLength(1);
  buttons.forEach((button) => {
    expect(button).not.toHaveAttribute('aria-describedby');
    expect(button).toHaveAttribute('aria-description', year);
    expect(button).toHaveAccessibleName(button.textContent!);
  });
}

describe('@mantine/dates/Calendar/period-context', () => {
  it.each([
    { Picker: MonthPicker, value: '2033-12-01', from: 'Dec', to: 'Jan' },
    { Picker: QuarterPicker, value: '2033-10-01', from: 'Q4', to: 'Q1' },
  ])('updates both years when moving from $from to $to', async ({ Picker, value, from, to }) => {
    const onChange = jest.fn();
    render(
      <Picker
        defaultDate="2032-01-01"
        defaultValue={value}
        numberOfColumns={2}
        columnsToScroll={1}
        onChange={onChange}
      />
    );

    expectPeriodDescriptions('2032');
    expectPeriodDescriptions('2033');
    getControl('2033', from, true).focus();
    await userEvent.keyboard('{ArrowRight}');

    expect(getControl('2034', to, false)).toHaveFocus();
    expect(getControl('2033', from, true)).toHaveAttribute('data-selected');
    expectPeriodDescriptions('2033');
    expectPeriodDescriptions('2034');
    expect(onChange).not.toHaveBeenCalled();

    await userEvent.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('2034-01-01');
    expect(getControl('2034', to, true)).toHaveFocus();
    expect(getControl('2033', from, false)).not.toHaveAttribute('data-selected');
  });

  it('describes the new year before committing or cancelling a quarter input selection', async () => {
    const onChange = jest.fn();
    render(
      <QuarterPickerInput
        label="Forecast period"
        defaultValue="2023-10-01"
        quartersListFormat="[Quarter] Q"
        onChange={onChange}
      />
    );

    const input = screen.getByRole('button', { name: 'Forecast period' });
    await userEvent.tab();
    expect(input).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    const last = getControl('2023', 'Quarter 4', true);
    expectPeriodDescriptions('2023');
    last.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(getControl('2024', 'Quarter 1', false)).toHaveFocus();
    expectPeriodDescriptions('2024');
    expect(onChange).not.toHaveBeenCalled();

    await userEvent.keyboard('[Space]');
    expect(onChange).toHaveBeenCalledWith('2024-01-01');
    expect(input).toHaveTextContent('Q1 2024');
    await userEvent.click(input);
    getControl('2024', 'Quarter 1', true).focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(getControl('2023', 'Quarter 4', false)).toHaveFocus();
    expectPeriodDescriptions('2023');
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(input).toHaveTextContent('Q1 2024');
  });

  it('keeps authored quarter input help and skips year-bearing or custom formats', () => {
    const props = {
      defaultDate: '2032-01-01',
      popoverProps: { opened: true, withinPortal: false },
    };
    const { rerender } = render(
      <QuarterPickerInput
        {...props}
        getQuarterControlProps={(date) =>
          date === '2032-01-01' ? { 'aria-description': 'Final forecast' } : {}
        }
      />
    );
    expect(getControl('2032', 'Q1')).toHaveAttribute('aria-description', 'Final forecast');
    expect(getControl('2032', 'Q2')).toHaveAttribute('aria-description', '2032');
    rerender(<QuarterPickerInput {...props} quartersListFormat="[Trimestre] Q" />);
    expect(getControl('2032', 'Trimestre 1')).toHaveAttribute('aria-description', '2032');
    rerender(<QuarterPickerInput {...props} quartersListFormat="[Q]Q YY" />);
    expect(getControl('2032', 'Q1 32')).not.toHaveAttribute('aria-description');
    rerender(<QuarterPickerInput {...props} quartersListFormat={() => 'Budget'} />);
    expect(screen.getAllByRole('button', { name: 'Budget' })[0]).not.toHaveAttribute(
      'aria-description'
    );
    rerender(<QuarterPicker defaultDate="2032-01-01" quartersListFormat="[Quarter] Q" />);
    expect(getControl('2032', 'Quarter 1')).not.toHaveAttribute('aria-description');
  });

  it('updates the year on the focused quarter after hydration and paging', async () => {
    const ui = (
      <MantineProvider env="test">
        <QuarterPicker defaultDate="2033-01-01" />
      </MantineProvider>
    );
    const container = document.createElement('div');
    container.innerHTML = renderToString(ui);
    document.body.appendChild(container);
    let root: ReturnType<typeof hydrateRoot> | undefined;
    try {
      const quarter = getControl('2033', 'Q1');
      expectPeriodDescriptions('2033');
      quarter.focus();
      await act(async () => {
        root = hydrateRoot(container, ui);
      });
      expect(quarter).toHaveFocus();
      expectPeriodDescriptions('2033');

      await userEvent.keyboard('{ArrowDown}');
      expect(getControl('2034', 'Q1')).toBe(quarter);
      expect(quarter).toHaveFocus();
      expectPeriodDescriptions('2034');
    } finally {
      act(() => root?.unmount());
      container.remove();
    }
  });

  it('preserves authored names, help and fallback descriptions', () => {
    render(
      <>
        <span id="help">Bookings open</span>
        <MonthPicker
          defaultDate="2032-01-01"
          attributes={{ monthsListControl: { 'aria-describedby': 'help' } }}
          getMonthControlProps={(date) => ({ 'aria-label': `Start ${date}` })}
        />
        <QuarterPicker
          defaultDate="2033-01-01"
          getQuarterControlProps={(date) =>
            date === '2033-01-01' ? { title: 'Pending' } : { 'aria-description': 'Final' }
          }
        />
      </>
    );
    const start = getControl('2032', 'Start 2032-01-01');
    expect(start).toHaveAttribute('aria-describedby', 'help');
    expect(start).not.toHaveAttribute('aria-description');
    expect(start).toHaveAccessibleDescription('Bookings open');
    expect(getControl('2033', 'Q1')).toHaveAttribute('title', 'Pending');
    expect(getControl('2033', 'Q1')).not.toHaveAttribute('aria-description');
    expect(getControl('2033', 'Q1')).toHaveAccessibleDescription('Pending');
    expect(getControl('2033', 'Q2')).toHaveAttribute('aria-description', 'Final');
    expect(getControl('2033', 'Q2')).not.toHaveAttribute('aria-describedby');
  });

  it('keeps custom period and year formats without repeating the year', () => {
    const { rerender } = render(
      <MonthPicker defaultDate="2032-01-01" monthsListFormat="MMM YYYY" />
    );
    expect(getControl('2032', 'Jan 2032')).not.toHaveAttribute('aria-description');
    rerender(<QuarterPicker defaultDate="2032-01-01" quartersListFormat="[Q]Q YYYY" />);
    expect(getControl('2032', 'Q1 2032')).not.toHaveAttribute('aria-description');
    rerender(<QuarterPicker defaultDate="2032-01-01" yearLabelFormat="[FY] YYYY" />);
    expect(getControl('FY 2032', 'Q1')).not.toHaveAttribute('aria-description');
  });

  it('keeps year help local to stock picker buttons', () => {
    const { rerender } = render(
      <Calendar
        __staticSelector="MonthPicker"
        defaultLevel="year"
        defaultDate="2032-01-01"
        getMonthControlProps={() => ({ selected: false })}
      />
    );
    expect(getControl('2032', 'Jan')).not.toHaveAttribute('aria-description');
    rerender(<MonthPicker defaultDate="2032-01-01" type="range" />);
    expect(getControl('2032', 'Jan')).not.toHaveAttribute('aria-description');
    rerender(<MonthPicker defaultDate="2032-01-01" withNativeLevelSelect />);
    expect(getControl('2032', 'Jan')).not.toHaveAttribute('aria-description');
    rerender(<QuarterPicker defaultDate="2032-01-01" headerControlsOrder={['previous', 'next']} />);
    expect(getControl('2032', 'Q1')).not.toHaveAttribute('aria-description');
    rerender(<MonthPicker defaultDate="2032-01-01" type="multiple" />);
    expectPeriodDescriptions('2032');
  });

  it('describes both year crossings while selecting and revisiting month range endpoints', async () => {
    const onChange = jest.fn();
    render(
      <MonthPicker
        type="range"
        defaultDate="2032-12-01"
        defaultValue={['2032-12-01', null]}
        allowSingleDateInRange
        onChange={onChange}
      />
    );
    getControl('2032', 'Dec', true).focus();
    await userEvent.keyboard('{Enter}[Space]');
    expect(onChange).toHaveBeenNthCalledWith(1, ['2032-12-01', '2032-12-01']);
    expect(onChange).toHaveBeenNthCalledWith(2, ['2032-12-01', null]);
    expectPeriodDescriptions('2032');
    await userEvent.keyboard('{ArrowRight}');
    expect(getControl('2033', 'Jan', false)).toHaveFocus();
    expectPeriodDescriptions('2033');
    await userEvent.keyboard('{ArrowRight}{Enter}');
    expect(getControl('2033', 'Feb', true)).toHaveFocus();
    expect(getControl('2033', 'Jan', false)).toHaveAttribute('data-in-range');
    expectPeriodDescriptions('2033');
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(getControl('2032', 'Dec', true)).toHaveFocus();
    expectPeriodDescriptions('2032');
    expect(onChange).toHaveBeenCalledTimes(3);
    expect(onChange).toHaveBeenLastCalledWith(['2032-12-01', '2033-02-01']);
  });

  it('uses rendered range values instead of hover or unaccepted changes for month year help', async () => {
    const onChange = jest.fn();
    const picker = (start: string | null) => (
      <MonthPicker
        type="range"
        defaultDate="2032-01-01"
        numberOfColumns={2}
        value={[start, null]}
        onChange={onChange}
      />
    );
    const { rerender } = render(picker(null));
    const december = getControl('2032', 'Dec');
    december.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.hover(getControl('2033', 'Mar'));
    expect(onChange).toHaveBeenCalledWith(['2032-12-01', null]);
    expect(december).not.toHaveAttribute('aria-description');
    expect(getControl('2033', 'Mar')).not.toHaveAttribute('aria-description');
    rerender(picker('2032-12-01'));
    expect(december).toHaveFocus();
    expectPeriodDescriptions('2032');
    expectPeriodDescriptions('2033');
    rerender(picker(null));
    expect(december).toHaveFocus();
    expect(december).not.toHaveAttribute('aria-description');
    expect(getControl('2033', 'Mar')).not.toHaveAttribute('aria-description');
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('keeps custom month range controls and headers in charge of year context', () => {
    const props = {
      type: 'range' as const,
      defaultDate: '2032-01-01',
      defaultValue: ['2032-12-01', null] as [string, null],
    };
    const { rerender } = render(
      <MonthPicker
        {...props}
        getMonthControlProps={(date) =>
          date === '2032-12-01' ? { 'aria-description': 'Renewal' } : { inRange: false }
        }
      />
    );
    expect(getControl('2032', 'Dec')).toHaveAttribute('aria-description', 'Renewal');
    expect(getControl('2032', 'Jan')).not.toHaveAttribute('aria-description');
    rerender(<MonthPicker {...props} withNativeLevelSelect />);
    expect(getControl('2032', 'Dec')).not.toHaveAttribute('aria-description');
    rerender(<MonthPicker {...props} yearLabelFormat="[FY] YYYY" />);
    expect(getControl('FY 2032', 'Dec')).not.toHaveAttribute('aria-description');
  });

  it('updates the year on the same focused quarter while selecting and revisiting a range', async () => {
    const onChange = jest.fn();
    render(<QuarterPicker type="range" defaultDate="2032-01-01" onChange={onChange} />);
    const first = getControl('2032', 'Q1', false);
    first.focus();
    expect(first).not.toHaveAttribute('aria-description');

    await userEvent.keyboard('[Space]');
    expectPeriodDescriptions('2032');
    await userEvent.keyboard('{ArrowDown}');
    expectPeriodDescriptions('2033');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(getControl('2034', 'Q1', true)).toBe(first);
    expectPeriodDescriptions('2034');
    await userEvent.keyboard('{ArrowUp}');
    expect(getControl('2033', 'Q1', false)).toHaveAttribute('data-in-range');
    expectPeriodDescriptions('2033');
    await userEvent.keyboard('{ArrowUp}');
    expect(getControl('2032', 'Q1', true)).toBe(first);
    expect(first).toHaveFocus();
    expectPeriodDescriptions('2032');
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange).toHaveBeenLastCalledWith(['2032-01-01', '2034-01-01']);
  });

  it('uses the rendered quarter range and preserves custom controls and headers', async () => {
    const props = {
      type: 'range' as const,
      defaultDate: '2032-01-01',
      value: ['2032-01-01', null] as [string, null],
    };
    const { rerender } = render(<QuarterPicker {...props} value={[null, null]} />);
    const first = getControl('2032', 'Q1');
    first.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.hover(getControl('2032', 'Q3'));
    expect(first).not.toHaveAttribute('aria-description');
    rerender(<QuarterPicker {...props} />);
    expect(first).toHaveFocus();
    expectPeriodDescriptions('2032');
    rerender(<QuarterPicker {...props} value={[null, null]} />);
    expect(first).not.toHaveAttribute('aria-description');
    rerender(
      <QuarterPicker
        {...props}
        getQuarterControlProps={(date) =>
          date === '2032-01-01' ? { 'aria-description': 'Forecast' } : {}
        }
      />
    );
    expect(first).toHaveAttribute('aria-description', 'Forecast');
    expect(getControl('2032', 'Q2')).not.toHaveAttribute('aria-description');
    rerender(<QuarterPicker {...props} yearLabelFormat="[FY] YYYY" />);
    expect(getControl('FY 2032', 'Q1')).not.toHaveAttribute('aria-description');
    rerender(
      <QuarterPickerInput
        {...props}
        label="Forecast period"
        popoverProps={{ opened: true, withinPortal: false }}
      />
    );
    expect(getControl('2032', 'Q1')).not.toHaveAttribute('aria-description');
  });

  it('preserves a focused control as its own help is added and removed', () => {
    const props = { defaultDate: '2033-01-01' };
    const { rerender } = render(<QuarterPicker {...props} />);
    const first = getControl('2033', 'Q1');
    first.focus();
    expect(first).toHaveAttribute('aria-description', '2033');
    rerender(
      <QuarterPicker
        {...props}
        getQuarterControlProps={(date) =>
          date === '2033-01-01' ? { 'aria-description': 'Holiday' } : {}
        }
      />
    );
    expect(first).toHaveFocus();
    expect(first).toHaveAttribute('aria-description', 'Holiday');
    expect(getControl('2033', 'Q2')).toHaveAttribute('aria-description', '2033');
    rerender(<QuarterPicker {...props} />);
    expect(first).toHaveFocus();
    expect(first).toHaveAttribute('aria-description', '2033');
  });
});
