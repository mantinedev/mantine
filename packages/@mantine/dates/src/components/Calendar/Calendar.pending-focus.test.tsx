import { useState } from 'react';
import { fireEvent, within } from '@testing-library/react';
import { createPortal } from 'react-dom';
import { render, screen, userEvent } from '@mantine-tests/core';
import { DatePicker } from '../DatePicker';
import { DatesProvider } from '../DatesProvider';
import { WeekPicker } from '../WeekPicker';
import { YearPicker } from '../YearPicker';
import { Calendar } from './Calendar';
import { useCalendar } from './use-calendar/use-calendar';

const day = {
  name: 'day',
  date: '2032-04-01',
  origin: '30 April 2032',
  key: '{ArrowRight}',
  requested: '2032-05-01',
  target: '1 May 2032',
  selection: '2032-05-01',
};

const yearShortcut = {
  ...day,
  name: 'year shortcut',
  key: '{Control>}{ArrowDown}{/Control}',
  requested: '2033-04-01',
  target: '30 April 2033',
  selection: '2033-04-30',
};

const year = {
  name: 'year',
  date: '2032-04-01',
  origin: '2039',
  key: '{ArrowRight}',
  requested: '2042-04-01',
  target: '2040',
  selection: '2040-01-01',
};

const cases = [
  day,
  yearShortcut,
  {
    name: 'week',
    date: '2022-04-01',
    origin: '18: 2 May 2022 – 8 May 2022',
    key: '{ArrowDown}',
    requested: '2022-05-01',
    target: '19: 9 May 2022 – 15 May 2022',
    selection: '2022-05-09',
  },
  year,
];

const getButton = (name: string) => screen.getByRole('button', { name });

describe('@mantine/dates/Calendar/shortcut-focus', () => {
  it.each([
    {
      key: '{Control>}{ArrowDown}{/Control}',
      columnsToScroll: undefined,
      requested: '2034-01-01',
      target: '28 February 2034',
    },
    {
      key: '{Meta>}{Shift>}{ArrowDown}{/Shift}{/Meta}',
      columnsToScroll: undefined,
      requested: '2052-01-01',
      target: '29 February 2052',
    },
    {
      key: '{Control>}{Shift>}{ArrowDown}{/Shift}{/Control}',
      columnsToScroll: 1,
      requested: '2042-01-01',
      target: '28 February 2042',
    },
  ])('keeps leap day in the second column ($target)', async (scenario) => {
    const onDateChange = jest.fn();
    const onShift = jest.fn();
    const onMonth = jest.fn();
    const onChange = jest.fn();
    render(
      <DatePicker
        defaultDate="2032-01-01"
        defaultValue="2032-02-29"
        numberOfColumns={2}
        columnsToScroll={scenario.columnsToScroll}
        onNextYear={onShift}
        onNextDecade={onShift}
        onNextMonth={onMonth}
        onPreviousMonth={onMonth}
        onDateChange={onDateChange}
        onChange={onChange}
      />
    );

    getButton('29 February 2032').focus();
    await userEvent.keyboard(scenario.key);

    const target = getButton(scenario.target);
    expect(target).toHaveFocus();
    expect(screen.getAllByRole('grid')[1]).toContainElement(target);
    expect(onDateChange.mock.calls).toEqual([[scenario.requested]]);
    expect(onShift.mock.calls).toEqual([[scenario.requested]]);
    expect(onMonth).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
  });

  it.each([
    {
      page: '2032-04-01',
      origin: '14: 29 March 2032 – 4 April 2032',
      target: '14: 31 March 2031 – 6 April 2031',
      requested: '2031-04-01',
      initialRows: 5,
      firstDayOfWeek: 1 as const,
    },
    {
      page: '2032-04-01',
      origin: '14: 28 March 2032 – 3 April 2032',
      target: '14: 30 March 2031 – 5 April 2031',
      requested: '2031-04-01',
      initialRows: 5,
      firstDayOfWeek: 0 as const,
    },
    {
      page: '2032-05-01',
      origin: '23: 31 May 2032 – 6 June 2032',
      target: '22: 26 May 2031 – 1 June 2031',
      requested: '2031-05-01',
      initialRows: 6,
      firstDayOfWeek: 1 as const,
    },
  ])('lands on the available week overlapping the shifted $origin', async (scenario) => {
    const onDateChange = jest.fn();
    const onMonth = jest.fn();
    const onChange = jest.fn();
    const { container } = render(
      <DatesProvider settings={{ consistentWeeks: false }}>
        <WeekPicker
          firstDayOfWeek={scenario.firstDayOfWeek}
          defaultDate={scenario.page}
          onNextMonth={onMonth}
          onPreviousMonth={onMonth}
          onDateChange={onDateChange}
          onChange={onChange}
        />
      </DatesProvider>
    );

    expect(container.querySelectorAll('[data-week-control]')).toHaveLength(scenario.initialRows);
    getButton(scenario.origin).focus();
    await userEvent.keyboard('{Control>}{ArrowUp}{/Control}');
    expect(container.querySelectorAll('[data-week-control]')).toHaveLength(5);
    expect(getButton(scenario.target)).toHaveFocus();
    expect(onDateChange.mock.calls).toEqual([[scenario.requested]]);
    expect(onMonth).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
  });

  it.each([
    {
      firstDayOfWeek: 1 as const,
      key: '{Control>}{ArrowDown}{/Control}',
      origin: '17: 19 April 2032 – 25 April 2032',
      target: '16: 18 April 2033 – 24 April 2033',
      requested: '2033-04-01',
    },
    {
      firstDayOfWeek: 0 as const,
      key: '{Meta>}{ArrowUp}{/Meta}',
      origin: '17: 18 April 2032 – 24 April 2032',
      target: '16: 13 April 2031 – 19 April 2031',
      requested: '2031-04-01',
    },
  ])('focuses the week containing the shifted date ($target)', async (scenario) => {
    const onDateChange = jest.fn();
    const onMonth = jest.fn();
    const onChange = jest.fn();
    render(
      <WeekPicker
        firstDayOfWeek={scenario.firstDayOfWeek}
        defaultDate="2032-04-01"
        defaultValue="2032-04-19"
        onNextMonth={onMonth}
        onPreviousMonth={onMonth}
        onDateChange={onDateChange}
        onChange={onChange}
      />
    );

    getButton(scenario.origin).focus();
    await userEvent.keyboard(scenario.key);

    expect(getButton(scenario.target)).toHaveFocus();
    expect(onDateChange.mock.calls).toEqual([[scenario.requested]]);
    expect(onMonth).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe.each(cases)('@mantine/dates/Calendar/pending-focus/$name', (scenario) => {
  async function requestPage(immediate = false) {
    const onDateChange = jest.fn();
    const onNext = jest.fn();
    const onPrevious = jest.fn();
    const onChange = jest.fn();

    function Example({ date, loading = false }: { date: string; loading?: boolean }) {
      const [acceptedDate, setAcceptedDate] = useState<string>();
      const controller = useCalendar({
        date: acceptedDate ?? date,
        onDateChange: (nextDate) => {
          onDateChange(nextDate);
          if (immediate) {
            setAcceptedDate(nextDate);
          }
        },
      });
      const props = { controller, onChange, nextLabel: 'Next' };
      const monthProps = { ...props, onNextMonth: onNext, onPreviousMonth: onPrevious };

      return (
        <>
          <div aria-busy={loading}>
            {scenario.name === 'year' ? (
              <YearPicker
                {...props}
                defaultValue="2039-01-01"
                onNextDecade={onNext}
                onPreviousDecade={onPrevious}
              />
            ) : scenario.name === 'week' ? (
              <WeekPicker {...monthProps} defaultValue="2022-05-02" />
            ) : (
              <DatePicker
                {...monthProps}
                defaultValue="2032-04-30"
                hideOutsideDates
                onNextYear={onNext}
              />
            )}
          </div>
          <input aria-label="After" />
        </>
      );
    }

    const expectSingleRequest = () => {
      expect(onNext.mock.calls).toEqual([[scenario.requested]]);
      expect(onDateChange.mock.calls).toEqual([[scenario.requested]]);
      expect(onPrevious).not.toHaveBeenCalled();
      expect(onChange).not.toHaveBeenCalled();
    };

    const { rerender } = render(<Example date={scenario.date} />);
    getButton(scenario.origin).focus();
    await userEvent.keyboard(scenario.key);
    expectSingleRequest();
    expect(getButton(immediate ? scenario.target : scenario.origin)).toHaveFocus();

    const update = (date: string, loading = false) => {
      rerender(<Example date={date} loading={loading} />);
      expectSingleRequest();
    };

    return { update, onChange };
  }

  it.each(['immediate', 'delayed', 'loading'] as const)(
    'focuses the requested control on acceptance (%s)',
    async (mode) => {
      const { update, onChange } = await requestPage(mode === 'immediate');
      if (mode === 'loading') {
        update(scenario.date, true);
      }
      expect(getButton(mode === 'immediate' ? scenario.target : scenario.origin)).toHaveFocus();
      if (mode !== 'immediate') {
        update(scenario.requested);
      }

      expect(getButton(scenario.target)).toHaveFocus();
      await userEvent.keyboard('{Enter}');
      expect(onChange.mock.calls).toEqual([[scenario.selection]]);
      expect(getButton(scenario.target)).toHaveAttribute('aria-pressed', 'true');
    }
  );

  it.each(['After', 'Next'])('keeps focus on %s when the page arrives', async (name) => {
    const { update } = await requestPage();
    const field = name === 'After' ? screen.getByRole('textbox', { name }) : getButton(name);
    await userEvent.tab({ shift: name === 'Next' });
    expect(field).toHaveFocus();
    update(scenario.requested);
    expect(getButton(scenario.target)).toBeInTheDocument();
    expect(field).toHaveFocus();
  });

  it('respects a blur before the requested grid is rendered', async () => {
    const { update } = await requestPage();
    getButton(scenario.origin).blur();
    update(scenario.requested);
    expect(document.body).toHaveFocus();
  });

  if (scenario.name === 'week' || scenario.name === 'year') {
    it('does not override a more recent move within the grid', async () => {
      const { update } = await requestPage();
      const week = scenario.name === 'week';
      await userEvent.keyboard(week ? '{ArrowUp}' : '{ArrowLeft}');
      expect(getButton(week ? '17: 25 April 2022 – 1 May 2022' : '2038')).toHaveFocus();
      update(scenario.requested);
      expect(getButton(scenario.target)).not.toHaveFocus();
    });
  }

  it('does not replay navigation when the date changes within the same grid', async () => {
    const { update } = await requestPage();
    update(scenario.date.replace(/01$/, '02'));
    expect(getButton(scenario.origin)).toHaveFocus();
  });

  it('does not claim a different date within the requested period', async () => {
    const { update } = await requestPage();
    update(scenario.requested.replace(/01$/, '15'));
    expect(getButton(scenario.target)).not.toHaveFocus();
  });

  it('does not request a return page when the parent supplies a different date', async () => {
    const { update } = await requestPage();
    update('2036-07-01');
    const destination =
      scenario.name === 'year'
        ? getButton('2039')
        : screen.getByRole('grid', { name: 'July 2036' });
    expect(destination).toBeInTheDocument();
    expect(destination === document.activeElement).toBe(scenario.name === 'year');
  });
});

describe('@mantine/dates/Calendar/grid-ownership', () => {
  it.each([
    { date: '2032-05-01', accepted: false },
    { date: '2032-05-15', accepted: true },
  ])('matches the displayed date independently of the day ($date)', ({ date, accepted }) => {
    const onDateChange = jest.fn();
    const calendar = (value: string) => (
      <Calendar date={value} onDateChange={onDateChange} hideOutsideDates />
    );
    const { rerender } = render(calendar('2032-04-15'));
    const origin = getButton(day.origin);
    origin.focus();
    fireEvent.keyDown(origin, { key: 'ArrowRight' });
    expect(onDateChange.mock.calls).toEqual([['2032-05-15']]);
    rerender(calendar(date));
    expect(document.activeElement === getButton(day.target)).toBe(accepted);
  });

  it.each([true, false])('does not reverse an unrelated update (readOnly=%s)', (readOnly) => {
    const onDateChange = jest.fn();
    const onPreviousMonth = jest.fn();
    const calendar = (date: string) => (
      <Calendar
        date={date}
        hideOutsideDates
        excludeDate={(value) => value.startsWith('2032-05')}
        onPreviousMonth={onPreviousMonth}
        onDateChange={readOnly ? undefined : onDateChange}
      />
    );
    const { rerender } = render(calendar(day.date));
    const origin = getButton(day.origin);
    origin.focus();
    expect(fireEvent.keyDown(origin, { key: 'ArrowRight' })).toBe(readOnly);
    rerender(calendar(readOnly ? day.requested : '2032-05-15'));
    expect(screen.getByRole('grid', { name: 'May 2032' })).toBeInTheDocument();
    expect(onDateChange.mock.calls).toEqual(readOnly ? [] : [[day.requested]]);
    expect(onPreviousMonth).not.toHaveBeenCalled();
  });

  describe.each([
    { ...day, level: 'month', event: { key: 'ArrowRight' }, callback: 'onNextMonth' },
    {
      ...yearShortcut,
      level: 'month',
      event: { key: 'ArrowDown', ctrlKey: true },
      callback: 'onNextYear',
    },
    { ...year, level: 'decade', event: { key: 'ArrowRight' }, callback: 'onNextDecade' },
  ] as const)('read-only $name shift', (scenario) => {
    it.each([false, true])('requires the relevant direction callback (present=%s)', (enabled) => {
      const onNext = jest.fn();
      const unrelated = jest.fn();
      const callbacks = {
        onNextMonth: unrelated,
        onNextYear: unrelated,
        onNextDecade: unrelated,
        [scenario.callback]: enabled ? onNext : undefined,
      };
      const calendar = (date: string) => (
        <Calendar date={date} level={scenario.level} hideOutsideDates {...callbacks} />
      );
      const { rerender } = render(calendar(scenario.date));
      const origin = getButton(scenario.origin);
      origin.focus();
      expect(fireEvent.keyDown(origin, scenario.event)).toBe(!enabled);
      rerender(calendar(scenario.requested));
      expect(document.activeElement === getButton(scenario.target)).toBe(enabled);
      expect(onNext.mock.calls).toEqual(enabled ? [[scenario.requested]] : []);
      expect(unrelated).not.toHaveBeenCalled();
    });
  });

  it('keeps arrow navigation inside a read-only grid up to its edge', () => {
    render(<Calendar date={day.date} level="decade" />);
    getButton('2038').focus();
    expect(fireEvent.keyDown(getButton('2038'), { key: 'ArrowRight' })).toBe(false);
    expect(getButton('2039')).toHaveFocus();
    expect(fireEvent.keyDown(getButton('2039'), { key: 'ArrowRight' })).toBe(true);
    expect(getButton('2039')).toHaveFocus();
  });

  it.each(['key', 'pointer'])('observes a new %s press even when focus stays put', (press) => {
    const onDateChange = jest.fn();
    const calendar = (date: string) => (
      <Calendar date={date} onDateChange={onDateChange} hideOutsideDates />
    );
    const { rerender } = render(calendar(day.date));
    const origin = getButton(day.origin);
    origin.focus();
    fireEvent.keyDown(origin, { key: 'ArrowRight' });
    const allowed =
      press === 'key'
        ? fireEvent.keyDown(origin, { key: 'Escape' })
        : fireEvent.pointerDown(origin);
    expect(allowed).toBe(true);
    expect(origin).toHaveFocus();
    rerender(calendar(day.requested));
    expect(getButton(day.target)).not.toHaveFocus();
    expect(onDateChange.mock.calls).toEqual([[day.requested]]);
  });

  it('does not preserve a sibling focused by the consumer during a shortcut', () => {
    const onDateChange = jest.fn();
    const calendar = (date: string) => (
      <Calendar
        date={date}
        onDateChange={onDateChange}
        onKeyDown={() => getButton('29 April 2032').focus()}
      />
    );
    const { rerender } = render(calendar(day.date));
    const origin = getButton(day.origin);
    origin.focus();
    fireEvent.keyDown(origin, { key: 'ArrowDown', ctrlKey: true });
    expect(getButton('29 April 2032')).toHaveFocus();
    expect(onDateChange.mock.calls).toEqual([['2033-04-01']]);
    rerender(calendar('2033-04-01'));
    expect(getButton('29 April 2033')).not.toHaveFocus();
    expect(getButton('30 April 2033')).not.toHaveFocus();
  });

  it('preserves the day on a year shortcut inside a closed shadow root', () => {
    const { container, rerender } = render(<div />);
    const root = container.attachShadow({ mode: 'closed' });
    const mount = root.appendChild(document.createElement('div'));
    rerender(createPortal(<Calendar defaultDate={day.date} hideOutsideDates />, mount));
    const origin = within(mount).getByRole('button', { name: day.origin });
    origin.focus();
    fireEvent.keyDown(origin, { key: 'ArrowDown', ctrlKey: true, composed: true });
    expect(root.activeElement).toBe(
      within(mount).getByRole('button', { name: yearShortcut.target })
    );
  });

  it.each(['owned', 'returned', 'removed'])('tracks focus inside a shadow root (%s)', (mode) => {
    const { container, rerender } = render(<div />);
    const root = container.attachShadow({ mode: 'open' });
    const mount = root.appendChild(document.createElement('div'));
    const getDay = (name: string) => within(mount).getByRole('button', { name });
    const onDateChange = jest.fn(() => {
      if (mode === 'returned') {
        getDay('29 April 2032').focus();
        getDay(day.origin).focus();
      } else if (mode === 'removed') {
        within(mount).getByRole('textbox').focus();
      }
    });
    const calendar = (date: string) =>
      createPortal(
        <>
          <Calendar date={date} onDateChange={onDateChange} hideOutsideDates />
          {date === day.date && <input />}
        </>,
        mount
      );
    rerender(calendar(day.date));
    const origin = getDay(day.origin);
    origin.focus();
    fireEvent.keyDown(origin, { key: 'ArrowRight' });
    expect(onDateChange).toHaveBeenCalledWith(day.requested);
    const owner = mode === 'removed' ? within(mount).getByRole('textbox') : origin;
    expect(root.activeElement).toBe(owner);
    rerender(calendar(day.requested));
    expect(root.activeElement === getDay(day.target)).toBe(mode === 'owned');
  });
});
