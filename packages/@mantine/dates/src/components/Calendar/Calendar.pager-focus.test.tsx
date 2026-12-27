import { createRef } from 'react';
import { act, fireEvent } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { DatesDropdownProvider } from '../PickerInputBase/DatesDropdown.context';
import { Calendar, CalendarProps } from './Calendar';
import { useCalendar } from './use-calendar/use-calendar';

const defaultProps: CalendarProps = {
  defaultDate: '2032-02-01',
  minDate: '2032-01-01',
  maxDate: '2032-03-31',
  previousLabel: 'Previous',
  nextLabel: 'Next',
  hideOutsideDates: true,
};

function expectNoTransfer(button: HTMLElement) {
  expect(button).toBeDisabled();
  expect([button, document.body]).toContain(document.activeElement);
}

describe('@mantine/dates/Calendar/pager-focus', () => {
  it.each([
    ['Previous', '{Enter}', '2032-01-01', 'January 2032'],
    ['Next', ' ', '2032-03-01', 'March 2032'],
  ])('keeps focus in the new period when %s disables itself', async (name, key, date, label) => {
    const calls: string[] = [];
    const onClick = jest.fn();
    render(
      <Calendar
        {...defaultProps}
        onNextMonth={(value) => calls.push(`Next ${value}`)}
        onPreviousMonth={(value) => calls.push(`Previous ${value}`)}
        onDateChange={(value) => calls.push(`Date ${value}`)}
        getDayProps={() => ({ onClick })}
      />
    );

    const button = screen.getByLabelText(name);
    button.focus();
    await userEvent.keyboard(key);

    expect(button).toBeDisabled();
    expect(screen.getByRole('button', { name: label })).toHaveFocus();
    const grid = screen.getByRole('grid', { name: label });
    expect(grid.querySelectorAll('button:enabled[tabindex="0"]')).toHaveLength(1);
    expect(calls).toEqual([`${name} ${date}`, `Date ${date}`]);
    expect(onClick).not.toHaveBeenCalled();
  });

  it.each([
    { columnsToScroll: 1, maxDate: '2032-04-30', label: 'April 2032' },
    { columnsToScroll: undefined, maxDate: '2032-05-31', label: 'May 2032' },
  ])('keeps a direct activation in the last column ($label)', ({ label, ...props }) => {
    render(<Calendar {...defaultProps} {...props} numberOfColumns={2} />);
    const button = screen.getByLabelText('Next');
    button.focus();
    act(() => button.click());
    expect(screen.getByRole('button', { name: label })).toHaveFocus();
  });

  it('allows repeated paging and finds the reverse pager across empty columns', async () => {
    render(
      <Calendar
        {...defaultProps}
        maxDate="2032-05-31"
        numberOfColumns={2}
        columnsToScroll={1}
        maxLevel="month"
        excludeDate={() => true}
      />
    );
    const next = screen.getByLabelText('Next');
    next.focus();
    await userEvent.keyboard('{Enter}');
    expect(next).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(next).toBeDisabled();
    expect(screen.getByLabelText('Previous')).toHaveFocus();
  });

  it.each([{ hidden: true }, { disabled: true }])(
    'uses the grid tab stop when the only other header control is unavailable (%p)',
    (levelProps) => {
      const ref = createRef<HTMLButtonElement>();
      render(
        <Calendar
          {...defaultProps}
          headerControlsOrder={['next', 'level']}
          nextIcon={<span>Forward</span>}
          attributes={{ calendarHeaderControl: { ref }, calendarHeaderLevel: levelProps }}
          getDayProps={(date) => ({ disabled: date === '2032-03-01' })}
        />
      );
      const button = screen.getByLabelText('Next');
      button.focus();
      fireEvent.click(button, { detail: 0 });
      expect(ref.current).toBe(button);
      expect(button).toBeDisabled();
      expect(screen.getByRole('grid').querySelector('button[tabindex="0"]')).toHaveFocus();
    }
  );

  it('can fall back to a visible outside day that is the grid tab stop', async () => {
    render(
      <Calendar
        {...defaultProps}
        defaultDate="2032-04-01"
        maxDate="2032-05-31"
        hideOutsideDates={false}
        headerControlsOrder={['next']}
      />
    );
    const next = screen.getByLabelText('Next');
    next.focus();
    await userEvent.keyboard('{Enter}');
    expect(next).toBeDisabled();
    const entry = screen.getByRole('grid').querySelector('button[tabindex="0"]');
    expect(entry).toHaveAttribute('data-outside');
    expect(entry).toHaveFocus();
  });

  it('can use a native select when there is no other pager or day stop', () => {
    render(
      <Calendar
        {...defaultProps}
        withNativeLevelSelect
        headerControlsOrder={['next', 'level']}
        ariaLabels={{ monthLevelControl: 'Period' }}
        excludeDate={() => true}
      />
    );
    const button = screen.getByLabelText('Next');
    button.focus();
    fireEvent.click(button);
    expect(screen.getAllByRole('combobox', { name: 'Period' })[0]).toHaveFocus();
  });

  it('waits for the requested controlled date while the pager owns focus', () => {
    const props = { ...defaultProps, onDateChange: jest.fn() };
    const { rerender } = render(<Calendar {...props} date="2032-02-01" />);
    const button = screen.getByLabelText('Next');
    button.focus();
    fireEvent.click(button);
    expect(button).toHaveFocus();
    expect(props.onDateChange).toHaveBeenCalledWith('2032-03-01');
    rerender(<Calendar {...props} date="2032-02-01" aria-busy />);
    expect(button).toHaveFocus();
    rerender(<Calendar {...props} date="2032-03-01" />);
    expect(screen.getByText('March 2032')).toHaveFocus();
    expect(props.onDateChange).toHaveBeenCalledTimes(1);
  });

  it('does not reclaim focus after an explicit blur while a page is pending', () => {
    const props = { ...defaultProps, onDateChange: jest.fn() };
    const { rerender } = render(<Calendar {...props} date="2032-02-01" />);
    const button = screen.getByLabelText('Next');
    button.focus();
    fireEvent.click(button);
    button.blur();
    rerender(<Calendar {...props} date="2032-03-01" />);
    expect(button).toBeDisabled();
    expect(document.body).toHaveFocus();
  });

  it.each(['keyboard', 'pointer'])(
    'drops delayed pager focus after another %s action without a focus change',
    (action) => {
      const props = { ...defaultProps, onDateChange: jest.fn() };
      const { rerender } = render(<Calendar {...props} date="2032-02-01" />);
      const button = screen.getByLabelText('Next');
      button.focus();
      fireEvent.click(button);
      rerender(<Calendar {...props} date="2032-02-01" aria-busy />);

      if (action === 'keyboard') {
        fireEvent.keyDown(button, { key: 'Escape' });
      } else {
        fireEvent.pointerDown(document.body);
      }

      expect(button).toHaveFocus();
      rerender(<Calendar {...props} date="2032-03-01" />);
      expectNoTransfer(button);
      expect(props.onDateChange).toHaveBeenCalledTimes(1);
    }
  );

  it('skips a disabled native select when a direction callback controls the year', () => {
    const props: CalendarProps = {
      ...defaultProps,
      level: 'year',
      maxDate: '2033-12-31',
      withNativeLevelSelect: true,
      headerControlsOrder: ['level', 'next'],
      onNextYear: jest.fn(),
    };
    const { rerender } = render(<Calendar {...props} date="2032-02-01" />);
    const button = screen.getByLabelText('Next');
    button.focus();
    fireEvent.click(button);
    expect(props.onNextYear).toHaveBeenCalledWith('2033-02-01');
    rerender(<Calendar {...props} date="2033-02-01" />);
    expect(screen.getByRole('combobox')).toBeDisabled();
    expect(screen.getByRole('grid').querySelector('button[tabindex="0"]')).toHaveFocus();
  });

  it('does not claim a later prop change after clicking a read-only calendar', () => {
    const { rerender } = render(<Calendar {...defaultProps} date="2032-02-01" />);
    const button = screen.getByLabelText('Next');
    button.focus();
    fireEvent.click(button);
    rerender(<Calendar {...defaultProps} date="2032-03-01" />);
    expectNoTransfer(button);
  });

  it.each(['disabled before acceptance', 'different date', 'left and returned'])(
    'drops a pending request when it no longer owns the transition (%s)',
    (reason) => {
      const props = { ...defaultProps, onDateChange: jest.fn() };
      const { rerender } = render(<Calendar {...props} date="2032-02-01" />);
      const button = screen.getByLabelText('Next');
      button.focus();
      fireEvent.click(button);
      if (reason === 'disabled before acceptance') {
        rerender(<Calendar {...props} date="2032-02-01" maxDate="2032-02-29" />);
        expectNoTransfer(button);
      } else if (reason === 'left and returned') {
        screen.getByLabelText('Previous').focus();
        button.focus();
      }

      const date = reason === 'different date' ? '2032-03-15' : '2032-03-01';
      rerender(<Calendar {...props} date={date} />);
      expectNoTransfer(button);
    }
  );

  it('does not claim a focused pager disabled by an external controller action', () => {
    let controller: Calendar.Controller;
    function Example() {
      controller = useCalendar({ defaultDate: '2032-02-01' });
      return <Calendar {...defaultProps} controller={controller} />;
    }

    render(<Example />);
    const button = screen.getByLabelText('Next');
    button.focus();
    act(() => controller.next());
    expectNoTransfer(button);
  });

  it('respects focus moved by a date callback', () => {
    render(
      <>
        <Calendar {...defaultProps} onDateChange={() => screen.getByRole('textbox').focus()} />
        <input />
      </>
    );
    const button = screen.getByLabelText('Next');
    button.focus();
    fireEvent.click(button);
    expect(button).toBeDisabled();
    expect(screen.getByRole('textbox')).toHaveFocus();
  });

  it('does not transfer focus on a pointer click on an already focused pager', async () => {
    render(<Calendar {...defaultProps} />);
    const button = screen.getByLabelText('Next');
    button.focus();
    await userEvent.click(button);
    expectNoTransfer(button);
  });

  it('does not claim an unfocused direct click', () => {
    render(<Calendar {...defaultProps} />);
    const button = screen.getByLabelText('Next');
    fireEvent.click(button);
    expect(button).toBeDisabled();
    expect(document.body).toHaveFocus();
  });

  it('respects dropdown focus suppression even for a programmatically focused pager', () => {
    render(
      <DatesDropdownProvider
        value={{ preventFocus: true, stopPropagation: false, layout: 'default' }}
      >
        <Calendar {...defaultProps} />
      </DatesDropdownProvider>
    );
    const button = screen.getByLabelText('Previous');
    button.focus();
    fireEvent.click(button);
    expectNoTransfer(button);
  });
});
