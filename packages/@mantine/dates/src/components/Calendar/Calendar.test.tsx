import dayjs from 'dayjs';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { datesTests } from '@mantine-tests/dates';
import { DatesDropdownProvider } from '../PickerInputBase/DatesDropdown.context';
import { Calendar, CalendarProps, CalendarStylesNames } from './Calendar';

const defaultProps: CalendarProps = {
  defaultDate: '2022-04-11',
  ariaLabels: {
    monthLevelControl: 'month-level',
    yearLevelControl: 'year-level',
    nextMonth: 'next-month',
    previousMonth: 'previous-month',
    nextYear: 'next-year',
    previousYear: 'previous-year',
    nextDecade: 'next-decade',
    previousDecade: 'previous-decade',
  },
};

function expectLevelsCount([monthsCount, yearsCount]: [number, number]) {
  expect(screen.queryAllByLabelText('month-level')).toHaveLength(monthsCount);
  expect(screen.queryAllByLabelText('year-level')).toHaveLength(yearsCount);
}

function expectHeaderLevel(level: 'month' | 'year' | 'decade', label: string) {
  expect(screen.getByLabelText(`${level}-level`).textContent).toBe(label);
}

async function clickNext(level: 'month' | 'year' | 'decade') {
  await userEvent.click(screen.getByLabelText(`next-${level}`));
}

async function clickPrevious(level: 'month' | 'year' | 'decade') {
  await userEvent.click(screen.getByLabelText(`previous-${level}`));
}

describe('@mantine/dates/Calendar', () => {
  tests.itSupportsSystemProps<CalendarProps, CalendarStylesNames>({
    component: Calendar,
    props: defaultProps,
    displayName: '@mantine/dates/Calendar',
    stylesApiSelectors: [
      'levelsGroup',
      'calendarHeader',
      'calendarHeaderControl',
      'calendarHeaderControlIcon',
      'calendarHeaderLevel',
      'day',
      'month',
      'monthCell',
      'monthRow',
      'monthTbody',
      'monthThead',
      'weekday',
      'weekdaysRow',
    ],
    providerStylesApi: false,
  });

  datesTests.itSupportsMonthProps({ component: Calendar, props: defaultProps });
  datesTests.itSupportsNativeLevelSelect({ component: Calendar, props: defaultProps });
  datesTests.itSupportsMonthsListProps({
    component: Calendar,
    props: { ...defaultProps, defaultLevel: 'year' },
  });
  datesTests.itSupportsYearsListProps({
    component: Calendar,
    props: { ...defaultProps, defaultLevel: 'decade' },
  });
  datesTests.itHandlesMonthKeyboardEvents({
    component: Calendar,
    props: defaultProps,
    name: 'Calendar',
    withMonthChange: true,
  });

  datesTests.itHandlesControlsKeyboardEvents(
    {
      component: Calendar,
      props: { ...defaultProps, level: 'year' },
      listSelector: '.mantine-Calendar-monthsList',
      withPeriodChange: true,
    },
    'handle months list keyboard events'
  );

  datesTests.itHandlesControlsKeyboardEvents(
    {
      component: Calendar,
      props: { ...defaultProps, level: 'decade' },
      listSelector: '.mantine-Calendar-yearsList',
      withPeriodChange: true,
    },
    'handle years list keyboard events'
  );

  it('sets correct aria-labels based on ariaLabels prop', () => {
    const testLabels = {
      monthLevelControl: 'test-month-level',
      yearLevelControl: 'test-year-level',
      nextMonth: 'test-next-month',
      previousMonth: 'test-previous-month',
      nextYear: 'test-next-year',
      previousYear: 'test-previous-year',
      nextDecade: 'test-next-decade',
      previousDecade: 'test-previous-decade',
    };

    const { rerender } = render(
      <Calendar {...defaultProps} ariaLabels={testLabels} level="month" />
    );

    expect(screen.getByLabelText('test-month-level')).toBeInTheDocument();
    expect(screen.getByLabelText('test-next-month')).toBeInTheDocument();
    expect(screen.getByLabelText('test-previous-month')).toBeInTheDocument();

    rerender(<Calendar {...defaultProps} ariaLabels={testLabels} level="year" />);
    expect(screen.getByLabelText('test-year-level')).toBeInTheDocument();
    expect(screen.getByLabelText('test-next-year')).toBeInTheDocument();
    expect(screen.getByLabelText('test-previous-year')).toBeInTheDocument();

    rerender(<Calendar {...defaultProps} ariaLabels={testLabels} level="decade" />);
    expect(screen.getByLabelText('test-next-decade')).toBeInTheDocument();
    expect(screen.getByLabelText('test-previous-decade')).toBeInTheDocument();
  });

  it('supports numberOfColumns', () => {
    const { rerender } = render(<Calendar {...defaultProps} numberOfColumns={1} level="month" />);
    expectLevelsCount([1, 0]);

    rerender(<Calendar {...defaultProps} numberOfColumns={2} level="month" />);
    expectLevelsCount([2, 0]);

    rerender(<Calendar {...defaultProps} numberOfColumns={1} level="year" />);
    expectLevelsCount([0, 1]);

    rerender(<Calendar {...defaultProps} numberOfColumns={2} level="year" />);
    expectLevelsCount([0, 2]);
  });

  it('changes level correctly', async () => {
    const { container } = render(<Calendar {...defaultProps} />);
    expectLevelsCount([1, 0]);

    await userEvent.click(screen.getByLabelText('month-level'));
    expectLevelsCount([0, 1]);

    await userEvent.click(container.querySelector('table button')!);
    expectLevelsCount([1, 0]);
  });

  it('supports defaultLevel prop (uncontrolled)', () => {
    render(<Calendar {...defaultProps} defaultLevel="year" />);
    expectLevelsCount([0, 1]);
  });

  it('supports level prop (controlled)', async () => {
    render(<Calendar {...defaultProps} level="year" />);
    expectLevelsCount([0, 1]);
    await userEvent.click(screen.getByLabelText('year-level'));
    expectLevelsCount([0, 1]);
  });

  it('calls onLevelChange when level changes', async () => {
    const spy = jest.fn();
    const { container } = render(<Calendar {...defaultProps} onLevelChange={spy} />);

    await userEvent.click(screen.getByLabelText('month-level'));
    expect(spy).toHaveBeenCalledWith('year');

    await userEvent.click(screen.getByLabelText('year-level'));
    expect(spy).toHaveBeenCalledWith('decade');

    await userEvent.click(container.querySelector('table button')!);
    expect(spy).toHaveBeenCalledWith('year');

    await userEvent.click(container.querySelector('table button')!);
    expect(spy).toHaveBeenCalledWith('month');
  });

  it('renders correct header labels with defaultDate (uncontrolled)', async () => {
    render(<Calendar {...defaultProps} defaultDate="2021-04-11" />);
    expectHeaderLevel('month', 'April 2021');

    await userEvent.click(screen.getByLabelText('month-level'));
    expectHeaderLevel('year', '2021');

    await userEvent.click(screen.getByLabelText('year-level'));
    expect(screen.getByText('2020 – 2029')).toBeInTheDocument();
  });

  it('renders correct header labels with date (controlled)', async () => {
    render(<Calendar {...defaultProps} date="2021-04-11" />);
    expectHeaderLevel('month', 'April 2021');

    await userEvent.click(screen.getByLabelText('month-level'));
    expectHeaderLevel('year', '2021');

    await userEvent.click(screen.getByLabelText('year-level'));
    expect(screen.getByText('2020 – 2029')).toBeInTheDocument();
  });

  it('changes displayed date when next/previous controls are clicked with defaultDate prop (uncontrolled)', async () => {
    const { rerender } = render(<Calendar {...defaultProps} level="month" />);
    expectHeaderLevel('month', 'April 2022');
    await clickNext('month');
    expectHeaderLevel('month', 'May 2022');
    await clickPrevious('month');
    expectHeaderLevel('month', 'April 2022');

    rerender(<Calendar {...defaultProps} level="year" />);
    expectHeaderLevel('year', '2022');
    await clickNext('year');
    expectHeaderLevel('year', '2023');
    await clickPrevious('year');
    expectHeaderLevel('year', '2022');

    rerender(<Calendar {...defaultProps} level="decade" />);
    expect(screen.getByText('2020 – 2029')).toBeInTheDocument();
    await clickNext('decade');
    expect(screen.getByText('2030 – 2039')).toBeInTheDocument();
    await clickPrevious('decade');
    expect(screen.getByText('2020 – 2029')).toBeInTheDocument();
  });

  it('does not change date when next/previous controls are clicked with date prop (controlled)', async () => {
    const { rerender } = render(<Calendar {...defaultProps} date="2022-04-11" level="month" />);
    expectHeaderLevel('month', 'April 2022');
    await clickNext('month');
    expectHeaderLevel('month', 'April 2022');

    rerender(<Calendar {...defaultProps} date="2022-04-11" level="year" />);
    expectHeaderLevel('year', '2022');
    await clickNext('year');
    expectHeaderLevel('year', '2022');

    rerender(<Calendar {...defaultProps} date="2022-04-11" level="decade" />);
    expect(screen.getByText('2020 – 2029')).toBeInTheDocument();
    await clickNext('decade');
    expect(screen.getByText('2020 – 2029')).toBeInTheDocument();
  });

  it('calls onDateChange when date changes', async () => {
    const spy = jest.fn();
    const { rerender } = render(
      <Calendar {...defaultProps} level="month" date="2022-04-11" onDateChange={spy} />
    );

    await clickNext('month');
    expect(spy).toHaveBeenLastCalledWith('2022-05-11');

    await clickPrevious('month');
    expect(spy).toHaveBeenLastCalledWith('2022-03-11');

    rerender(<Calendar {...defaultProps} level="year" date="2022-04-11" onDateChange={spy} />);

    await clickNext('year');
    expect(spy).toHaveBeenLastCalledWith('2023-04-11');

    await clickPrevious('year');
    expect(spy).toHaveBeenLastCalledWith('2021-04-11');

    rerender(<Calendar {...defaultProps} level="decade" date="2022-04-11" onDateChange={spy} />);

    await clickNext('decade');
    expect(spy).toHaveBeenLastCalledWith('2032-04-11');

    await clickPrevious('decade');
    expect(spy).toHaveBeenLastCalledWith('2012-04-11');
  });

  it('supports maxLevel', async () => {
    render(<Calendar {...defaultProps} defaultLevel="month" maxLevel="year" />);
    expectLevelsCount([1, 0]);
    await userEvent.click(screen.getByLabelText('month-level'));
    expectLevelsCount([0, 1]);
    await userEvent.click(screen.getByLabelText('year-level'));
    expectLevelsCount([0, 1]);
  });

  it('supports minLevel', async () => {
    const { container } = render(
      <Calendar {...defaultProps} defaultLevel="decade" minLevel="year" />
    );
    expectLevelsCount([0, 0]);

    await userEvent.click(container.querySelector('table button')!);
    expectLevelsCount([0, 1]);

    await userEvent.click(container.querySelector('table button')!);
    expectLevelsCount([0, 1]);
  });

  it('calls onYearSelect when year control is clicked', async () => {
    const spy = jest.fn();
    const { container } = render(<Calendar {...defaultProps} level="decade" onYearSelect={spy} />);
    await userEvent.click(container.querySelector('table button')!);
    expect(spy).toHaveBeenCalledWith('2020-01-01');
  });

  it('calls onMonthSelect when month control is clicked', async () => {
    const spy = jest.fn();
    const { container } = render(<Calendar {...defaultProps} level="year" onMonthSelect={spy} />);
    await userEvent.click(container.querySelector('table button')!);
    expect(spy).toHaveBeenCalledWith('2022-01-01');
  });

  it('supports changing month label format', () => {
    render(<Calendar {...defaultProps} monthLabelFormat="MM/YY" />);
    expectHeaderLevel('month', '04/22');
  });

  it('supports changing month label with callback', () => {
    render(
      <Calendar
        {...defaultProps}
        monthLabelFormat={(date) => `${dayjs(date).month()}/${dayjs(date).year()}`}
      />
    );

    expectHeaderLevel('month', '3/2022');
  });

  it('supports changing year label format', () => {
    render(<Calendar {...defaultProps} level="year" yearLabelFormat="MM/YY" />);
    expectHeaderLevel('year', '04/22');
  });

  it('supports changing year label with callback', () => {
    render(
      <Calendar
        {...defaultProps}
        level="year"
        yearLabelFormat={(date) => `${dayjs(date).month()}/${dayjs(date).year()}`}
      />
    );

    expectHeaderLevel('year', '3/2022');
  });

  it('supports changing decade label format', () => {
    render(<Calendar {...defaultProps} level="decade" decadeLabelFormat="MM/YY" />);
    expect(screen.getByText('01/20 – 01/29')).toBeInTheDocument();
  });

  it('supports changing decade label with callback', () => {
    render(
      <Calendar
        {...defaultProps}
        level="decade"
        decadeLabelFormat={(startOfDecade, endOfDecade) =>
          `${dayjs(startOfDecade).month()}/${dayjs(startOfDecade).year()} – ${dayjs(endOfDecade).month()}/${dayjs(endOfDecade).year()}`
        }
      />
    );

    expect(screen.getByText('0/2020 – 0/2029')).toBeInTheDocument();
  });

  it('moves focus to the level control of the next level after level change with keyboard', async () => {
    render(<Calendar {...defaultProps} />);
    const monthLevel = screen.getByRole('button', {
      name: defaultProps.ariaLabels!.monthLevelControl,
    });
    monthLevel.focus();
    await userEvent.keyboard('{Enter}');

    const yearLevel = screen.getByRole('button', {
      name: defaultProps.ariaLabels!.yearLevelControl,
    });
    expect(yearLevel).toHaveFocus();

    await userEvent.keyboard('{Enter}');
    expect(screen.queryByLabelText('year-level')).not.toBeInTheDocument();
    expect(document.activeElement).toHaveAttribute('tabindex', '0');
    expect(document.activeElement!.closest('table')).not.toBeNull();
  });

  it('moves focus to the level control of the same column with numberOfColumns > 1', async () => {
    render(<Calendar {...defaultProps} numberOfColumns={2} />);
    const monthLevels = screen.getAllByRole('button', {
      name: defaultProps.ariaLabels!.monthLevelControl,
    });
    monthLevels[1].focus();
    await userEvent.keyboard('{Enter}');

    const yearLevels = screen.getAllByRole('button', {
      name: defaultProps.ariaLabels!.yearLevelControl,
    });
    expect(yearLevels[1]).toHaveFocus();
  });

  it('moves focus to the grid control after month is selected with keyboard', async () => {
    const { container } = render(<Calendar {...defaultProps} defaultLevel="year" />);
    const months = container.querySelectorAll<HTMLButtonElement>('table button');
    months[4].focus();
    await userEvent.keyboard('{Enter}');

    expectHeaderLevel('month', 'May 2022');
    expect(document.activeElement).toHaveAttribute('tabindex', '0');
    expect(document.activeElement!.closest('table')).not.toBeNull();
  });

  it('does not move focus after level change when dropdown context has preventFocus', async () => {
    render(
      <DatesDropdownProvider
        value={{ preventFocus: true, stopPropagation: false, layout: 'default' }}
      >
        <Calendar {...defaultProps} />
      </DatesDropdownProvider>
    );
    const monthLevel = screen.getByRole('button', {
      name: defaultProps.ariaLabels!.monthLevelControl,
    });
    monthLevel.focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByLabelText('year-level')).toBeInTheDocument();
    expect(document.body).toHaveFocus();
  });

  it('navigates to outside dates and switches month when navigation runs off the grid', async () => {
    const { container } = render(<Calendar {...defaultProps} />);
    const getDay = (label: string) =>
      container.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`);

    getDay('1 April 2022')!.focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(getDay('31 March 2022')).toHaveFocus();
    expect(getDay('31 March 2022')).toHaveAttribute('data-outside');
    expectHeaderLevel('month', 'April 2022');

    await userEvent.keyboard('{ArrowUp}');
    expectHeaderLevel('month', 'March 2022');
    expect(getDay('24 March 2022')).toHaveFocus();
    expect(getDay('24 March 2022')).not.toHaveAttribute('data-outside');

    getDay('31 March 2022')!.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(getDay('1 April 2022')).toHaveFocus();
    expect(getDay('1 April 2022')).toHaveAttribute('data-outside');

    await userEvent.keyboard('{ArrowDown}');
    expectHeaderLevel('month', 'March 2022');
    expect(getDay('8 April 2022')).toHaveFocus();
    expect(getDay('8 April 2022')).toHaveAttribute('data-outside');

    await userEvent.keyboard('{ArrowDown}');
    expectHeaderLevel('month', 'April 2022');
    expect(getDay('15 April 2022')).toHaveFocus();
  });

  it('switches month when hidden outside dates are reached with keyboard', async () => {
    const { container } = render(<Calendar {...defaultProps} hideOutsideDates />);
    const getDay = (label: string) =>
      container.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`);

    getDay('1 April 2022')!.focus();
    await userEvent.keyboard('{ArrowLeft}');
    expectHeaderLevel('month', 'March 2022');
    expect(getDay('31 March 2022')).toHaveFocus();
    expect(getDay('31 March 2022')).not.toHaveAttribute('data-hidden');
  });

  it('prefers the day inside its month when the same date is rendered in two columns', async () => {
    const { container } = render(<Calendar {...defaultProps} numberOfColumns={2} />);
    const getDays = (label: string) =>
      container.querySelectorAll<HTMLButtonElement>(
        `button[aria-label="${label}"]:not([data-outside])`
      );

    getDays('30 April 2022')[0].focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(getDays('1 May 2022')[0]).toHaveFocus();
    expect(getDays('1 May 2022')[0].closest('[data-month-level]')).toBe(
      container.querySelectorAll('[data-month-level]')[1]
    );

    await userEvent.keyboard('{ArrowLeft}');
    expect(getDays('30 April 2022')[0]).toHaveFocus();
    expect(getDays('30 April 2022')[0].closest('[data-month-level]')).toBe(
      container.querySelectorAll('[data-month-level]')[0]
    );
    expectLevelsCount([2, 0]);
  });

  it('does not switch month past minDate and maxDate with keyboard', async () => {
    const { container } = render(
      <Calendar {...defaultProps} minDate="2022-04-01" maxDate="2022-04-30" />
    );
    const getDay = (label: string) =>
      container.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`);

    getDay('1 April 2022')!.focus();
    await userEvent.keyboard('{ArrowLeft}');
    expectHeaderLevel('month', 'April 2022');
    expect(getDay('1 April 2022')).toHaveFocus();

    getDay('30 April 2022')!.focus();
    await userEvent.keyboard('{ArrowRight}');
    expectHeaderLevel('month', 'April 2022');
    expect(getDay('30 April 2022')).toHaveFocus();
  });

  it('skips disabled dates when switching month with keyboard', async () => {
    const { container } = render(
      <Calendar {...defaultProps} excludeDate={(date) => date === '2022-03-31'} />
    );
    const getDay = (label: string) =>
      container.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`);

    getDay('1 April 2022')!.focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(getDay('30 March 2022')).toHaveFocus();
  });

  it('only adds selected date in month to tab order', async () => {
    render(
      <Calendar
        {...defaultProps}
        getDayProps={(date) => ({
          selected: dayjs(date).isSame(defaultProps.defaultDate!, 'date'),
        })}
      />
    );

    await userEvent.tab();
    expect(
      screen.getByRole('button', { name: defaultProps.ariaLabels!.previousMonth })
    ).toHaveFocus();

    await userEvent.tab();
    expect(
      screen.getByRole('button', { name: defaultProps.ariaLabels!.monthLevelControl })
    ).toHaveFocus();

    await userEvent.tab();
    expect(screen.getByRole('button', { name: defaultProps.ariaLabels!.nextMonth })).toHaveFocus();

    await userEvent.tab();
    expect(
      screen.getByRole('button', { name: dayjs(defaultProps.defaultDate).format('D MMMM YYYY') })
    ).toHaveFocus();

    await userEvent.tab();
    expect(document.body).toHaveFocus();
  });

  it('only adds current date in month to tab order', async () => {
    render(<Calendar {...defaultProps} defaultDate={dayjs(new Date()).format('YYYY-MM-DD')} />);

    await userEvent.tab();
    expect(
      screen.getByRole('button', { name: defaultProps.ariaLabels!.previousMonth })
    ).toHaveFocus();

    await userEvent.tab();
    expect(
      screen.getByRole('button', { name: defaultProps.ariaLabels!.monthLevelControl })
    ).toHaveFocus();

    await userEvent.tab();
    expect(screen.getByRole('button', { name: defaultProps.ariaLabels!.nextMonth })).toHaveFocus();

    await userEvent.tab();
    expect(screen.getByRole('button', { name: dayjs().format('D MMMM YYYY') })).toHaveFocus();

    await userEvent.tab();
    expect(document.body).toHaveFocus();
  });

  it('displays current month if minDate/maxDate do not exclude it', () => {
    render(
      <Calendar
        {...defaultProps}
        defaultDate={undefined}
        minDate={dayjs().subtract(2, 'year').format('YYYY-MM-DD')}
        maxDate={dayjs().add(2, 'year').format('YYYY-MM-DD')}
      />
    );

    expectHeaderLevel('month', dayjs().format('MMMM YYYY'));
  });

  it('displays minDate month if minDate is in the future', () => {
    const minDate = dayjs().add(2, 'year');
    render(
      <Calendar {...defaultProps} defaultDate={undefined} minDate={minDate.format('YYYY-MM-DD')} />
    );

    expectHeaderLevel('month', minDate.format('MMMM YYYY'));
  });

  it('displays maxDate month if maxDate is in the past', () => {
    const maxDate = dayjs().subtract(2, 'year');
    render(
      <Calendar {...defaultProps} defaultDate={undefined} maxDate={maxDate.format('YYYY-MM-DD')} />
    );

    expectHeaderLevel('month', maxDate.format('MMMM YYYY'));
  });

  it('does not change displayed month when minDate is updated dynamically', () => {
    const { rerender } = render(<Calendar {...defaultProps} defaultDate={undefined} />);
    expectHeaderLevel('month', dayjs().format('MMMM YYYY'));

    rerender(
      <Calendar
        {...defaultProps}
        defaultDate={undefined}
        minDate={dayjs().add(2, 'year').format('YYYY-MM-DD')}
      />
    );

    expectHeaderLevel('month', dayjs().format('MMMM YYYY'));
  });

  it('only adds first non-disabled date in month to tab order', async () => {
    render(
      <Calendar
        {...defaultProps}
        minDate="2022-04-15"
        getDayProps={(date) => ({ disabled: dayjs(new Date(2022, 3, 15)).isSame(date, 'date') })}
      />
    );

    await userEvent.tab();
    expect(
      screen.getByRole('button', { name: defaultProps.ariaLabels!.monthLevelControl })
    ).toHaveFocus();

    await userEvent.tab();
    expect(screen.getByRole('button', { name: defaultProps.ariaLabels!.nextMonth })).toHaveFocus();

    await userEvent.tab();
    expect(
      screen.getByRole('button', { name: dayjs(new Date(2022, 3, 16)).format('D MMMM YYYY') })
    ).toHaveFocus();

    await userEvent.tab();
    expect(document.body).toHaveFocus();
  });

  it('clamps defaultLevel on mount and keeps it when maxLevel is relaxed later', () => {
    const { rerender } = render(
      <Calendar {...defaultProps} defaultLevel="decade" maxLevel="year" />
    );
    expectHeaderLevel('year', '2022');

    rerender(<Calendar {...defaultProps} defaultLevel="decade" maxLevel="decade" />);
    expectHeaderLevel('year', '2022');
  });

  it('moves the date and descends when a year is clicked at decade level and minLevel allows it', async () => {
    const onDateChange = jest.fn();
    const onYearSelect = jest.fn();
    const { container } = render(
      <Calendar
        {...defaultProps}
        defaultLevel="decade"
        onDateChange={onDateChange}
        onYearSelect={onYearSelect}
      />
    );

    await userEvent.click(container.querySelectorAll('table button')[3]);
    expect(onDateChange).toHaveBeenCalledWith('2023-01-01');
    expect(onYearSelect).toHaveBeenCalledWith('2023-01-01');
    expectHeaderLevel('year', '2023');
  });

  it('does not move the date when a year is clicked and minLevel is decade', async () => {
    const onDateChange = jest.fn();
    const onYearSelect = jest.fn();
    const { container } = render(
      <Calendar
        {...defaultProps}
        minLevel="decade"
        onDateChange={onDateChange}
        onYearSelect={onYearSelect}
      />
    );

    await userEvent.click(container.querySelectorAll('table button')[3]);
    expect(onDateChange).not.toHaveBeenCalled();
    expect(onYearSelect).toHaveBeenCalledWith('2023-01-01');
    expectLevelsCount([0, 0]);
    expect(container.querySelector('[data-decade-level]')).toBeInTheDocument();
  });

  it('moves the date and descends when a month is clicked at year level and minLevel allows it', async () => {
    const onDateChange = jest.fn();
    const onMonthSelect = jest.fn();
    const { container } = render(
      <Calendar
        {...defaultProps}
        defaultLevel="year"
        onDateChange={onDateChange}
        onMonthSelect={onMonthSelect}
      />
    );

    await userEvent.click(container.querySelectorAll('table button')[4]);
    expect(onDateChange).toHaveBeenCalledWith('2022-05-01');
    expect(onMonthSelect).toHaveBeenCalledWith('2022-05-01');
    expectHeaderLevel('month', 'May 2022');
  });

  it('does not move the date when a month is clicked and minLevel is year', async () => {
    const onDateChange = jest.fn();
    const onMonthSelect = jest.fn();
    const { container } = render(
      <Calendar
        {...defaultProps}
        minLevel="year"
        onDateChange={onDateChange}
        onMonthSelect={onMonthSelect}
      />
    );

    await userEvent.click(container.querySelectorAll('table button')[4]);
    expect(onDateChange).not.toHaveBeenCalled();
    expect(onMonthSelect).toHaveBeenCalledWith('2022-05-01');
    expectHeaderLevel('year', '2022');
  });

  describe('enableKeyboardNavigation', () => {
    const focusDay = () => screen.getByLabelText('11 April 2022').focus();

    it('navigates by year with Ctrl/Cmd + ArrowUp/ArrowDown', async () => {
      render(<Calendar {...defaultProps} />);
      focusDay();

      await userEvent.keyboard('{Control>}{ArrowDown}{/Control}');
      expectHeaderLevel('month', 'April 2023');
      expect(document.activeElement).toHaveAttribute('aria-label', '11 April 2023');

      await userEvent.keyboard('{Meta>}{ArrowUp}{/Meta}');
      await userEvent.keyboard('{Control>}{ArrowUp}{/Control}');
      expectHeaderLevel('month', 'April 2021');
    });

    it('navigates by decade with Ctrl/Cmd + Shift + ArrowUp/ArrowDown', async () => {
      render(<Calendar {...defaultProps} />);
      focusDay();

      await userEvent.keyboard('{Control>}{Shift>}{ArrowDown}{/Shift}{/Control}');
      expectHeaderLevel('month', 'April 2032');
      expect(document.activeElement).toHaveAttribute('aria-label', '11 April 2032');

      await userEvent.keyboard('{Meta>}{Shift>}{ArrowUp}{/Shift}{/Meta}');
      expectHeaderLevel('month', 'April 2022');
    });

    it('switches directly between levels with M, Y and D without changing the date', async () => {
      const onDateChange = jest.fn();
      render(<Calendar {...defaultProps} onDateChange={onDateChange} />);
      focusDay();

      await userEvent.keyboard('y');
      expectHeaderLevel('year', '2022');
      await userEvent.keyboard('d');
      expect(screen.getByRole('grid', { name: '2020 – 2029' })).toBeInTheDocument();
      await userEvent.keyboard('m');
      expectHeaderLevel('month', 'April 2022');

      await userEvent.keyboard('D');
      expect(screen.getByRole('grid', { name: '2020 – 2029' })).toBeInTheDocument();
      await userEvent.keyboard('Y');
      expectHeaderLevel('year', '2022');
      await userEvent.keyboard('M');
      expectHeaderLevel('month', 'April 2022');
      expect(onDateChange).not.toHaveBeenCalled();
    });

    it('keeps focus in the calendar when M opens a month with no available days', async () => {
      render(<Calendar {...defaultProps} defaultLevel="year" maxDate="2023-02-10" />);
      await clickNext('year');
      screen.getByRole('grid').querySelector<HTMLElement>('[tabindex="0"]')!.focus();

      await userEvent.keyboard('m');
      expectHeaderLevel('month', 'April 2023');
      expect(screen.getByLabelText('month-level')).toHaveFocus();
      await userEvent.keyboard('y');
      expectHeaderLevel('year', '2023');
    });

    it('keeps shortcuts available when the new level has no enabled controls', async () => {
      render(
        <Calendar
          {...defaultProps}
          minDate="2022-01-01"
          maxDate="2022-12-31"
          getYearControlProps={() => ({ disabled: true })}
        />
      );
      focusDay();

      await userEvent.keyboard('d');
      expect(screen.getByRole('grid', { name: '2020 – 2029' })).toHaveFocus();
      await userEvent.keyboard('m');
      expectHeaderLevel('month', 'April 2022');
    });

    it('ignores shortcuts for the current level and levels outside the allowed range', async () => {
      const onLevelChange = jest.fn();
      const { rerender } = render(
        <Calendar {...defaultProps} maxLevel="year" onLevelChange={onLevelChange} />
      );
      focusDay();
      await userEvent.keyboard('md');
      expect(onLevelChange).not.toHaveBeenCalled();

      rerender(<Calendar {...defaultProps} minLevel="year" onLevelChange={onLevelChange} />);
      screen.getByLabelText('year-level').focus();
      await userEvent.keyboard('d');
      expect(onLevelChange).toHaveBeenCalledWith('decade');
      await userEvent.keyboard('m');
      expect(onLevelChange).toHaveBeenCalledTimes(1);
    });

    it('leaves modified letter shortcuts and native select typeahead to the browser', async () => {
      const onLevelChange = jest.fn();
      render(<Calendar {...defaultProps} withNativeLevelSelect onLevelChange={onLevelChange} />);
      focusDay();
      await userEvent.keyboard('{Control>}d{/Control}{Meta>}y{/Meta}{Alt>}d{/Alt}');
      screen.getAllByRole('combobox')[0].focus();
      await userEvent.keyboard('d');
      expect(onLevelChange).not.toHaveBeenCalled();
    });

    it('ignores shortcuts when enableKeyboardNavigation is false', async () => {
      render(<Calendar {...defaultProps} enableKeyboardNavigation={false} />);
      focusDay();

      await userEvent.keyboard('{Control>}{ArrowDown}{/Control}');
      await userEvent.keyboard('{Control>}{Shift>}{ArrowDown}{/Shift}{/Control}');
      await userEvent.keyboard('yd');
      expectHeaderLevel('month', 'April 2022');
    });

    it('ignores shortcuts when calendar is static', async () => {
      render(<Calendar {...defaultProps} static />);
      screen.getByLabelText('next-month').focus();

      await userEvent.keyboard('{Control>}{ArrowDown}{/Control}');
      await userEvent.keyboard('yd');
      expectHeaderLevel('month', 'April 2022');
    });
  });

  it('exposes month grid with accessible name', async () => {
    render(<Calendar {...defaultProps} />);
    expect(screen.getByRole('grid', { name: 'April 2022' })).toBeInTheDocument();

    await userEvent.click(screen.getByLabelText('month-level'));
    expect(screen.getByRole('grid', { name: '2022' })).toBeInTheDocument();

    await userEvent.click(screen.getByLabelText('year-level'));
    expect(screen.getByRole('grid', { name: '2020 – 2029' })).toBeInTheDocument();
  });

  it('renders static month as a table without grid role', () => {
    render(<Calendar {...defaultProps} static />);
    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
    expect(screen.getByRole('table', { name: 'April 2022' })).toBeInTheDocument();
  });
});
