import 'dayjs/locale/ru';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { MiniCalendar, MiniCalendarProps, MiniCalendarStylesNames } from './MiniCalendar';

const defaultProps: MiniCalendarProps = {
  nextControlProps: { 'aria-label': 'next' },
  previousControlProps: { 'aria-label': 'previous' },
};

describe('@mantine/dates/MiniCalendar', () => {
  tests.axe([<MiniCalendar {...defaultProps} />]);
  tests.itSupportsSystemProps<MiniCalendarProps, MiniCalendarStylesNames>({
    component: MiniCalendar,
    props: defaultProps,
    varsResolver: true,
    polymorphic: true,
    displayName: '@mantine/dates/MiniCalendar',
    stylesApiSelectors: ['root', 'control', 'days', 'day', 'dayMonth', 'dayNumber'],
  });

  it('displays given date range', () => {
    const { container } = render(
      <MiniCalendar {...defaultProps} date="2025-01-01" numberOfDays={3} />
    );
    expect(container.querySelectorAll('.mantine-MiniCalendar-day')).toHaveLength(3);
    expect(screen.getByLabelText('1 January 2025')).toBeInTheDocument();
    expect(screen.getByLabelText('2 January 2025')).toBeInTheDocument();
    expect(screen.getByLabelText('3 January 2025')).toBeInTheDocument();
  });

  it('supports defaultDate', async () => {
    render(<MiniCalendar {...defaultProps} defaultDate="2025-01-01" numberOfDays={7} />);
    expect(screen.getByLabelText('1 January 2025')).toBeInTheDocument();

    await userEvent.click(screen.getByLabelText('next'));
    expect(screen.getByLabelText('8 January 2025')).toBeInTheDocument();
  });

  it('supports controlled date', async () => {
    const spy = jest.fn();
    render(
      <MiniCalendar {...defaultProps} date="2025-01-01" numberOfDays={7} onDateChange={spy} />
    );
    expect(screen.getByLabelText('1 January 2025')).toBeInTheDocument();

    await userEvent.click(screen.getByLabelText('next'));
    expect(spy).toHaveBeenCalledWith('2025-01-08');
    expect(screen.getByLabelText('1 January 2025')).toBeInTheDocument();
    expect(screen.queryByLabelText('8 January 2025')).not.toBeInTheDocument();
  });

  describe('pager focus', () => {
    function renderControlled(maxDate = '2025-01-02') {
      const onFocus = jest.fn();
      const onDateChange = jest.fn();
      const props = {
        ...defaultProps,
        date: '2025-01-01',
        numberOfDays: 1,
        maxDate,
        onDateChange,
        onFocus,
      };
      const { rerender } = render(<MiniCalendar {...props} />);
      const next = screen.getByLabelText('next');
      const update = (changes: MiniCalendarProps) =>
        rerender(<MiniCalendar {...props} {...changes} />);
      return { next, update, onFocus, onDateChange };
    }

    it('uses the adjacent day at both limits and preserves tab order and selection', async () => {
      const onChange = jest.fn();
      render(
        <MiniCalendar
          {...defaultProps}
          defaultDate="2032-02-28"
          minDate="2032-02-29"
          maxDate="2032-03-03"
          numberOfDays={3}
          value="2032-03-01"
          onChange={onChange}
        />
      );

      const next = screen.getByLabelText('next');
      const previous = screen.getByLabelText('previous');
      next.focus();
      await userEvent.keyboard('{Enter}');
      expect(next).toBeDisabled();
      expect(screen.getByLabelText('3 March 2032')).toHaveFocus();
      await userEvent.tab({ shift: true });
      expect(screen.getByLabelText('2 March 2032')).toHaveFocus();
      await userEvent.tab({ shift: true });
      expect(previous).toHaveFocus();

      await userEvent.keyboard(' ');
      expect(previous).toBeDisabled();
      expect(screen.getByLabelText('29 February 2032')).toHaveFocus();
      await userEvent.tab();
      expect(screen.getByLabelText('1 March 2032')).toHaveFocus();
      expect(screen.getByLabelText('1 March 2032')).toHaveAttribute('aria-pressed', 'true');
      expect(onChange).not.toHaveBeenCalled();
    });

    it('keeps focus for repeat paging, then skips days outside the tab order', async () => {
      render(
        <MiniCalendar
          {...defaultProps}
          defaultDate="2025-01-01"
          numberOfDays={2}
          maxDate="2025-01-06"
          getDayProps={(date) => ({
            disabled: date === '2025-01-05',
            tabIndex: date === '2025-01-06' ? -1 : 0,
          })}
        />
      );
      const next = screen.getByLabelText('next');
      next.focus();
      await userEvent.keyboard('{Enter}');
      expect(next).toHaveFocus();
      await userEvent.keyboard('{Enter}');
      expect(next).toBeDisabled();
      expect(screen.getByLabelText('previous')).toHaveFocus();
    });

    it('waits for the requested controlled date after a focused direct activation', () => {
      const { next, update, onDateChange } = renderControlled();
      next.focus();
      next.click();
      expect(onDateChange).toHaveBeenCalledWith('2025-01-02');
      update({ 'aria-busy': true });
      expect(next).toHaveFocus();
      update({ date: '2025-01-02' });
      expect(screen.getByLabelText('2 January 2025')).toHaveFocus();
    });

    it('does not transfer focus after paging without a controlled change handler', async () => {
      const props = { ...defaultProps, numberOfDays: 1, maxDate: '2025-01-02' };
      const { rerender } = render(<MiniCalendar {...props} date="2025-01-01" />);
      const next = screen.getByLabelText('next');
      next.focus();
      await userEvent.keyboard('{Enter}');
      expect(next).toHaveFocus();
      rerender(<MiniCalendar {...props} date="2025-01-02" />);
      expect(next).toBeDisabled();
      expect(screen.getByLabelText('2 January 2025')).not.toHaveFocus();
    });

    it('ignores a controlled jump past the requested page to the limit', () => {
      const { next, update, onFocus } = renderControlled('2025-01-03');
      next.focus();
      next.click();
      onFocus.mockClear();
      update({ date: '2025-01-03' });
      expect(next).toBeDisabled();
      expect(onFocus).not.toHaveBeenCalled();
    });

    it.each(['other key', 'blur and refocus'])('drops the request after %s', async (reason) => {
      const { next, update, onFocus } = renderControlled();
      next.focus();
      next.click();
      if (reason === 'other key') {
        await userEvent.keyboard('{Escape}');
      } else {
        next.blur();
        next.focus();
      }

      expect(next).toHaveFocus();
      onFocus.mockClear();
      update({ date: '2025-01-02' });
      expect(onFocus).not.toHaveBeenCalled();
    });

    it.each(['focused pointer', 'unfocused direct'])(
      'ignores %s clicks for focus',
      async (mode) => {
        const { next, update, onFocus } = renderControlled();
        if (mode === 'focused pointer') {
          next.focus();
          await userEvent.click(next);
        } else {
          next.click();
        }

        onFocus.mockClear();
        update({ date: '2025-01-02' });
        expect(onFocus).not.toHaveBeenCalled();
      }
    );

    it('respects focus moved by the consumer before the page commits', async () => {
      render(
        <>
          <MiniCalendar
            {...defaultProps}
            defaultDate="2025-01-02"
            numberOfDays={1}
            minDate="2025-01-01"
            onPrevious={() => screen.getByLabelText('after').focus()}
          />
          <input aria-label="after" />
        </>
      );
      screen.getByLabelText('previous').focus();
      await userEvent.keyboard('{Enter}');
      expect(screen.getByLabelText('previous')).toBeDisabled();
      expect(screen.getByLabelText('after')).toHaveFocus();
    });
  });

  it('calls onChange when day is clicked', () => {
    const spy = jest.fn();
    render(<MiniCalendar {...defaultProps} onChange={spy} date="2025-01-01" />);
    screen.getByLabelText('2 January 2025').click();
    expect(spy).toHaveBeenCalledWith('2025-01-02');
  });

  it('sets data-selected attribute on selected day', () => {
    render(<MiniCalendar {...defaultProps} value="2025-01-02" date="2025-01-01" />);
    expect(screen.getByLabelText('2 January 2025')).toHaveAttribute('data-selected');
    expect(screen.getByLabelText('1 January 2025')).not.toHaveAttribute('data-selected');
  });

  it('calls onNext and onPrevious callbacks', () => {
    const nextSpy = jest.fn();
    const previousSpy = jest.fn();
    render(
      <MiniCalendar {...defaultProps} onNext={nextSpy} onPrevious={previousSpy} date="2025-01-01" />
    );

    screen.getByLabelText('next').click();
    expect(nextSpy).toHaveBeenCalledTimes(1);

    screen.getByLabelText('previous').click();
    expect(previousSpy).toHaveBeenCalledTimes(1);
  });

  it('supports maxDate', () => {
    render(
      <MiniCalendar {...defaultProps} date="2025-01-01" maxDate="2025-01-03" numberOfDays={7} />
    );
    expect(screen.getByLabelText('4 January 2025')).toBeDisabled();
    expect(screen.getByLabelText('next')).toBeDisabled();
  });

  it('supports minDate', () => {
    render(
      <MiniCalendar {...defaultProps} date="2025-01-01" minDate="2025-01-03" numberOfDays={7} />
    );
    expect(screen.getByLabelText('2 January 2025')).toBeDisabled();
    expect(screen.getByLabelText('previous')).toBeDisabled();
  });

  it('supports monthLabelFormat', () => {
    const { rerender } = render(
      <MiniCalendar {...defaultProps} date="2025-01-01" monthLabelFormat="MMM" numberOfDays={1} />
    );
    expect(screen.getByText('Jan')).toBeInTheDocument();

    rerender(
      <MiniCalendar {...defaultProps} date="2025-01-01" monthLabelFormat="MMMM" numberOfDays={1} />
    );
    expect(screen.getByText('January')).toBeInTheDocument();
  });

  it('supports monthLabelFormat as a function', () => {
    render(
      <MiniCalendar
        {...defaultProps}
        date="2025-01-01"
        monthLabelFormat={(date) => `Test ${date}`}
        numberOfDays={1}
      />
    );
    expect(screen.getByText('Test 2025-01-01')).toBeInTheDocument();
  });

  it('supports getDayProps', () => {
    const { container } = render(
      <MiniCalendar
        {...defaultProps}
        date="2025-01-01"
        numberOfDays={3}
        getDayProps={(date) => ({ 'data-day': date })}
      />
    );

    expect(container.querySelector('[data-day="2025-01-01"]')).toBeInTheDocument();
    expect(container.querySelector('[data-day="2025-01-02"]')).toBeInTheDocument();
    expect(container.querySelector('[data-day="2025-01-03"]')).toBeInTheDocument();
  });

  it('supports previousControlProps and nextControlProps', () => {
    const { container } = render(
      <MiniCalendar
        {...defaultProps}
        date="2025-01-01"
        previousControlProps={{ 'data-test-previous': true }}
        nextControlProps={{ 'data-test-next': true }}
      />
    );

    expect(container.querySelector('[data-test-previous]')).toBeInTheDocument();
    expect(container.querySelector('[data-test-next]')).toBeInTheDocument();
  });

  it('exposes selected state with aria-pressed', () => {
    render(<MiniCalendar {...defaultProps} date="2025-01-01" value="2025-01-02" />);
    expect(screen.getByLabelText('2 January 2025')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByLabelText('1 January 2025')).toHaveAttribute('aria-pressed', 'false');
  });

  it('formats day aria-label with locale and supports getDayAriaLabel', () => {
    const { rerender } = render(<MiniCalendar {...defaultProps} date="2025-01-01" locale="ru" />);
    expect(screen.getByLabelText('1 января 2025')).toBeInTheDocument();

    rerender(
      <MiniCalendar {...defaultProps} date="2025-01-01" getDayAriaLabel={(date) => `Day ${date}`} />
    );
    expect(screen.getByLabelText('Day 2025-01-01')).toBeInTheDocument();
  });
});
