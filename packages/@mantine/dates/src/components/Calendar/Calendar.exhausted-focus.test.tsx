import { render, screen, userEvent } from '@mantine-tests/core';
import { MonthPicker } from '../MonthPicker';
import { DatesDropdownProvider } from '../PickerInputBase/DatesDropdown.context';
import { QuarterPicker } from '../QuarterPicker';
import { YearPicker } from '../YearPicker';
import { Calendar } from './Calendar';

const getButton = (name: string) => screen.getByRole('button', { name });

describe('@mantine/dates/Calendar/exhausted-focus', () => {
  it.each([{ hidden: true }, { inert: true }])(
    'skips an unavailable first year (%p) without selecting its replacement',
    async (props) => {
      const onChange = jest.fn();
      render(
        <YearPicker
          defaultDate="2032-02-01"
          getYearControlProps={(year) => (year === '2040-01-01' ? props : {})}
          onChange={onChange}
        />
      );

      getButton('2039').focus();
      await userEvent.keyboard('{ArrowRight}');
      expect(getButton('2041')).toHaveFocus();
      expect(onChange).not.toHaveBeenCalled();
      await userEvent.keyboard('{Enter}');
      expect(onChange.mock.calls).toEqual([['2041-01-01']]);
    }
  );

  it.each(['is removed', 'ignores focus'])('continues to 2041 when 2040 %s', async (reason) => {
    const onDateChange = jest.fn();
    const { rerender } = render(<YearPicker date="2032-02-01" onDateChange={onDateChange} />);
    getButton('2039').focus();
    await userEvent.keyboard('{ArrowRight}');

    rerender(
      <YearPicker
        date="2042-02-01"
        onDateChange={onDateChange}
        ref={(node) => {
          if (node) {
            const first = getButton('2040');
            if (reason === 'is removed') {
              first.remove();
            } else {
              first.focus = () => {};
            }
          }
        }}
      />
    );
    expect(getButton('2041')).toHaveFocus();
    expect(onDateChange.mock.calls).toEqual([['2042-02-01']]);
  });

  it.each(['After', '2049'])('respects a focus handler redirecting to %s', async (name) => {
    render(
      <>
        <YearPicker
          defaultDate="2032-02-01"
          getYearControlProps={(year) =>
            year === '2040-01-01' ? { onFocus: () => getButton(name).focus() } : {}
          }
        />
        <button type="button">After</button>
      </>
    );

    getButton('2039').focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(getButton(name)).toHaveFocus();
  });

  it('focuses the return pager without reversing the shift or selecting a year', async () => {
    const onNextDecade = jest.fn();
    const onDateChange = jest.fn();
    const onPreviousDecade = jest.fn();
    const onChange = jest.fn();
    render(
      <Calendar
        minLevel="decade"
        defaultDate="2032-02-01"
        headerControlsOrder={['next', 'level', 'previous']}
        previousLabel="Previous decade"
        getYearControlProps={(year) => ({ disabled: year.startsWith('204') })}
        onNextDecade={onNextDecade}
        onPreviousDecade={onPreviousDecade}
        onDateChange={onDateChange}
        onYearSelect={onChange}
      />
    );

    getButton('2039').focus();
    await userEvent.keyboard('{ArrowRight}');

    const grid = screen.getByRole('grid', { name: '2040 – 2049' });
    expect(grid.querySelectorAll('button:disabled')).toHaveLength(10);
    expect(grid.querySelector('[tabindex="0"], [aria-pressed="true"]')).toBeNull();
    expect(getButton('Previous decade')).toHaveFocus();
    expect(onNextDecade.mock.calls).toEqual([['2042-02-01']]);
    expect(onDateChange.mock.calls).toEqual([['2042-02-01']]);
    expect(onPreviousDecade).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('tries the other pager when the return pager does not take focus', async () => {
    render(
      <YearPicker
        defaultDate="2032-02-01"
        previousLabel="Previous decade"
        nextLabel="Next decade"
        getYearControlProps={(year) => ({ disabled: year.startsWith('204') })}
      />
    );
    getButton('Previous decade').focus = () => {};
    getButton('2039').focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(getButton('Next decade')).toHaveFocus();
  });

  it('consumes an empty decade once even when the header is omitted', async () => {
    const onChange = jest.fn();
    const onDateChange = jest.fn();
    const onNextDecade = jest.fn();
    const onPreviousDecade = jest.fn();
    const picker = (empty: boolean) => (
      <Calendar
        minLevel="decade"
        defaultDate="2032-02-01"
        headerControlsOrder={[]}
        getYearControlProps={(year) => ({ disabled: empty && year.startsWith('204') })}
        onYearSelect={onChange}
        onDateChange={onDateChange}
        onNextDecade={onNextDecade}
        onPreviousDecade={onPreviousDecade}
      />
    );

    const { rerender } = render(picker(true));
    getButton('2039').focus();
    await userEvent.keyboard('{ArrowRight}');
    const grid = screen.getByRole('grid', { name: '2040 – 2049' });
    expect(grid.querySelectorAll('button:disabled')).toHaveLength(10);
    expect(grid.querySelector('[tabindex="0"], [aria-pressed="true"]')).toBeNull();
    const active = document.activeElement;
    expect([document.body, getButton('2049')]).toContain(active);

    rerender(picker(false));
    expect(getButton('2040')).toBeEnabled();
    expect(document.activeElement).toBe(active);
    expect(onDateChange.mock.calls).toEqual([['2042-02-01']]);
    expect(onNextDecade.mock.calls).toEqual([['2042-02-01']]);
    expect(onPreviousDecade).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
  });

  it.each([
    { columns: 1, date: '2032-02-01', requested: '2042-02-01', leave: false },
    { columns: 2, date: '2022-02-01', requested: '2032-02-01', leave: false },
    { columns: 1, date: '2032-02-01', requested: '2042-02-01', leave: true },
  ])('recovers in the new grid only while owned ($columns, leave=$leave)', async (scenario) => {
    const onDateChange = jest.fn();
    const picker = (date: string) => (
      <>
        <YearPicker
          date={date}
          onDateChange={onDateChange}
          value="2038-01-01"
          maxDate="2041-12-31"
          numberOfColumns={scenario.columns}
          columnsToScroll={1}
        />
        <input aria-label="After" />
      </>
    );
    const { rerender } = render(picker(scenario.date));
    getButton('2038').focus();
    await userEvent.keyboard('{ArrowDown}');
    rerender(picker(scenario.date));
    expect(getButton('2038')).toHaveFocus();

    if (scenario.leave) {
      await userEvent.tab();
    }
    expect(scenario.leave ? screen.getByLabelText('After') : getButton('2038')).toHaveFocus();
    rerender(picker(scenario.requested));
    const grid = screen.getByRole('grid', { name: '2040 – 2049' });
    const stop = grid.querySelector('button:enabled[tabindex="0"]');
    expect(grid.querySelectorAll('button:enabled')).toHaveLength(2);
    expect(scenario.leave ? screen.getByLabelText('After') : stop).toHaveFocus();
    expect(onDateChange.mock.calls).toEqual([[scenario.requested]]);
  });

  it('keeps the first available year in the lane ahead of the grid tab stop', async () => {
    render(
      <YearPicker
        defaultDate="2032-02-01"
        maxDate="2045-12-31"
        getYearControlProps={(year) => (year === '2042-01-01' ? { disabled: true } : {})}
      />
    );
    getButton('2038').focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(getButton('2045')).toHaveFocus();
  });

  it('recovers from a disabled quarter in the only row', async () => {
    render(<QuarterPicker defaultDate="2032-02-01" maxDate="2033-03-31" />);
    getButton('Q4').focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(getButton('Q4')).toBeDisabled();
    expect(getButton('Q1')).toHaveFocus();
  });

  it('prefers Next year when moving backwards into an empty year', async () => {
    render(
      <MonthPicker
        defaultDate="2032-02-01"
        nextLabel="Next year"
        getMonthControlProps={(month) => ({ disabled: month.startsWith('2031') })}
      />
    );
    getButton('Jan').focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(getButton('Jan')).toBeDisabled();
    expect(getButton('Next year')).toHaveFocus();
  });

  it.each([false, true])('respects preventFocus=%s for a year select', async (preventFocus) => {
    render(
      <DatesDropdownProvider value={{ preventFocus, stopPropagation: false, layout: 'default' }}>
        <QuarterPicker
          defaultDate="2032-02-01"
          headerControlsOrder={['level']}
          withNativeLevelSelect
          getQuarterControlProps={(quarter) => ({ disabled: quarter.startsWith('2031') })}
        />
      </DatesDropdownProvider>
    );
    getButton('Q1').focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(getButton('Q1')).toBeDisabled();
    expect(screen.getByRole('combobox') === document.activeElement).toBe(!preventFocus);
  });
});
