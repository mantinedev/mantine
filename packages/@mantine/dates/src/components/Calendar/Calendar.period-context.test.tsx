import { act, within } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { MantineProvider } from '@mantine/core';
import { render, screen, userEvent } from '@mantine-tests/core';
import { MonthPicker } from '../MonthPicker';
import { QuarterPicker } from '../QuarterPicker';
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
