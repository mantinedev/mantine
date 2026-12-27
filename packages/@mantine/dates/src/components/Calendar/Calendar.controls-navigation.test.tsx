import { within } from '@testing-library/react';
import { DirectionProvider } from '@mantine/core';
import { render, screen, userEvent } from '@mantine-tests/core';
import { MonthPicker } from '../MonthPicker';
import { QuarterPicker } from '../QuarterPicker';
import { YearPicker } from '../YearPicker';

function getControl(year: string, name: string) {
  return within(screen.getByRole('grid', { name: year })).getByRole('button', { name });
}

describe('@mantine/dates/Calendar/controls-navigation', () => {
  it.each([
    { picker: <YearPicker defaultDate="2032-02-01" />, from: '2031', to: '2032' },
    { picker: <MonthPicker />, from: 'Feb', to: 'Mar' },
    { picker: <QuarterPicker />, from: 'Q2', to: 'Q3' },
  ])('mirrors movement from $from to $to and back in rtl', async ({ picker, from, to }) => {
    render(
      <DirectionProvider initialDirection="rtl" detectDirection={false}>
        {picker}
      </DirectionProvider>
    );

    screen.getByRole('button', { name: from }).focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByRole('button', { name: to })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: from })).toHaveFocus();
  });

  it('skips disabled months in the new year without selecting until Enter in rtl', async () => {
    const onNextYear = jest.fn();
    const onDateChange = jest.fn();
    const onChange = jest.fn();
    render(
      <DirectionProvider initialDirection="rtl" detectDirection={false}>
        <MonthPicker
          defaultDate="2032-02-01"
          numberOfColumns={2}
          columnsToScroll={1}
          getMonthControlProps={(date) => ({ disabled: date === '2034-01-01' })}
          onNextYear={onNextYear}
          onDateChange={onDateChange}
          onChange={onChange}
        />
      </DirectionProvider>
    );

    getControl('2033', 'Dec').focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(getControl('2034', 'Feb')).toHaveFocus();
    expect(onNextYear).toHaveBeenCalledTimes(1);
    expect(onNextYear).toHaveBeenCalledWith('2033-02-01');
    expect(onDateChange).toHaveBeenCalledTimes(1);
    expect(onDateChange).toHaveBeenCalledWith('2033-02-01');
    expect(onChange).not.toHaveBeenCalled();

    await userEvent.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith('2034-02-01');
  });

  it('moves to the last quarter of the newly visible year with ArrowRight in rtl', async () => {
    render(
      <DirectionProvider initialDirection="rtl" detectDirection={false}>
        <QuarterPicker defaultDate="2032-02-01" numberOfColumns={2} columnsToScroll={1} />
      </DirectionProvider>
    );

    getControl('2032', 'Q1').focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(getControl('2031', 'Q4')).toHaveFocus();
  });

  it('keeps the quarter when the first new year has that quarter disabled', async () => {
    render(
      <QuarterPicker
        defaultDate="2032-02-01"
        numberOfColumns={3}
        columnsToScroll={2}
        getQuarterControlProps={(date) => ({ disabled: date === '2035-04-01' })}
      />
    );

    getControl('2034', 'Q2').focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(getControl('2036', 'Q2')).toHaveFocus();
  });

  it.each([
    { columns: 2, step: 1, from: '2049', key: '{ArrowRight}', to: '2050' },
    { columns: 3, step: 1, from: '2030', key: '{ArrowLeft}', to: '2029' },
    { columns: 3, step: 2, from: '2059', key: '{ArrowRight}', to: '2060' },
    { columns: 3, step: 2, from: '2030', key: '{ArrowLeft}', to: '2029' },
    { columns: 2, step: undefined, from: '2049', key: '{ArrowRight}', to: '2050' },
    { columns: 2, step: 3, from: '2049', key: '{ArrowRight}', to: '2060' },
    { columns: 2, step: 3, from: '2030', key: '{ArrowLeft}', to: '2019' },
  ])(
    'focuses $to from $from with $columns decades and step $step',
    async ({ columns, step, from, key, to }) => {
      render(
        <YearPicker defaultDate="2032-02-01" numberOfColumns={columns} columnsToScroll={step} />
      );

      screen.getByRole('button', { name: from }).focus();
      await userEvent.keyboard(key);
      expect(screen.getByRole('button', { name: to })).toHaveFocus();
    }
  );

  it.each([
    { from: '2032', key: '{ArrowUp}', disabled: '2028-01-01', to: '2025' },
    { from: '2048', key: '{ArrowDown}', disabled: '2052-01-01', to: '2055' },
  ])(
    'keeps the column across the short decade row and skips $disabled',
    async ({ from, key, disabled, to }) => {
      render(
        <YearPicker
          defaultDate="2032-02-01"
          numberOfColumns={2}
          columnsToScroll={1}
          getYearControlProps={(date) => ({ disabled: date === disabled })}
        />
      );

      screen.getByRole('button', { name: from }).focus();
      await userEvent.keyboard(key);
      expect(screen.getByRole('button', { name: to })).toHaveFocus();
    }
  );
});
