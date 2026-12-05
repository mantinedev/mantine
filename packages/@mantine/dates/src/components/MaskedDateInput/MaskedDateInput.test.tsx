import { createRef, useState } from 'react';
import { act, fireEvent } from '@testing-library/react';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
import {
  MaskedDateInput,
  MaskedDateInputProps,
  MaskedDateInputStylesNames,
} from './MaskedDateInput';

const defaultProps: MaskedDateInputProps = {
  dayInputLabel: 'test-day',
  monthInputLabel: 'test-month',
  yearInputLabel: 'test-year',
  hoursInputLabel: 'test-hours',
  minutesInputLabel: 'test-minutes',
  secondsInputLabel: 'test-seconds',
  amPmInputLabel: 'test-am-pm',
  clearButtonProps: { 'aria-label': 'test-clear' },
};

describe('@mantine/dates/MaskedDateInput', () => {
  tests.axe([<MaskedDateInput {...defaultProps} />]);

  tests.itSupportsSystemProps<MaskedDateInputProps, MaskedDateInputStylesNames>({
    component: MaskedDateInput,
    props: defaultProps,
    displayName: '@mantine/dates/MaskedDateInput',
    stylesApiSelectors: ['root'],
  });

  it('renders day, month, and year fields by default', () => {
    render(<MaskedDateInput {...defaultProps} />);
    expect(screen.getByLabelText('test-day')).toBeInTheDocument();
    expect(screen.getByLabelText('test-month')).toBeInTheDocument();
    expect(screen.getByLabelText('test-year')).toBeInTheDocument();
  });

  it('does not render time fields by default', () => {
    render(<MaskedDateInput {...defaultProps} />);
    expect(screen.queryByLabelText('test-hours')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('test-minutes')).not.toBeInTheDocument();
  });

  it('renders time fields when withTime is set', () => {
    render(<MaskedDateInput {...defaultProps} withTime />);
    expect(screen.getByLabelText('test-hours')).toBeInTheDocument();
    expect(screen.getByLabelText('test-minutes')).toBeInTheDocument();
  });

  it('renders seconds field when withTime and withSeconds are set', () => {
    const { rerender } = render(<MaskedDateInput {...defaultProps} withTime />);
    expect(screen.queryByLabelText('test-seconds')).not.toBeInTheDocument();

    rerender(<MaskedDateInput {...defaultProps} withTime withSeconds />);
    expect(screen.getByLabelText('test-seconds')).toBeInTheDocument();
  });

  it('renders am/pm field for 12h format', () => {
    render(<MaskedDateInput {...defaultProps} withTime format="12h" />);
    expect(screen.getByLabelText('test-am-pm')).toBeInTheDocument();
  });

  it('does not render am/pm field for 24h format', () => {
    render(<MaskedDateInput {...defaultProps} withTime format="24h" />);
    expect(screen.queryByLabelText('test-am-pm')).not.toBeInTheDocument();
  });

  it('renders fields in correct order for custom fieldsOrder', () => {
    render(<MaskedDateInput {...defaultProps} fieldsOrder={['year', 'month', 'day']} />);

    const spinButtons = screen.getAllByRole('spinbutton');
    expect(spinButtons[0]).toHaveAttribute('aria-label', 'test-year');
    expect(spinButtons[1]).toHaveAttribute('aria-label', 'test-month');
    expect(spinButtons[2]).toHaveAttribute('aria-label', 'test-day');
  });

  it('renders custom date separator', () => {
    const { container } = render(<MaskedDateInput {...defaultProps} dateSeparator="-" />);
    const separators = container.querySelectorAll('[class*="dateSeparator"]');
    expect(separators.length).toBeGreaterThan(0);
    expect(separators[0]).toHaveTextContent('-');
  });

  it('advances focus from day to month after typing a complete value', async () => {
    render(<MaskedDateInput {...defaultProps} />);

    await userEvent.type(screen.getByLabelText('test-day'), '15');
    expect(screen.getByLabelText('test-month')).toHaveFocus();
  });

  it('advances focus from month to year after typing a complete value', async () => {
    render(<MaskedDateInput {...defaultProps} />);

    await userEvent.type(screen.getByLabelText('test-day'), '15');
    await userEvent.type(document.activeElement!, '3');
    expect(screen.getByLabelText('test-year')).toHaveFocus();
  });

  it('calls onChange with YYYY-MM-DD format when all date fields are filled', async () => {
    const spy = jest.fn();
    render(<MaskedDateInput {...defaultProps} onChange={spy} />);

    await userEvent.type(screen.getByLabelText('test-day'), '15');
    await userEvent.type(screen.getByLabelText('test-month'), '6');
    await userEvent.type(screen.getByLabelText('test-year'), '2024');

    expect(spy).toHaveBeenCalledWith('2024-06-15');
  });

  it('calls onChange with null when a field is cleared after complete value', async () => {
    const spy = jest.fn();
    render(<MaskedDateInput {...defaultProps} defaultValue="2024-06-15" onChange={spy} />);

    await userEvent.type(screen.getByLabelText('test-day'), '{backspace}');
    expect(spy).toHaveBeenCalledWith(null);
  });

  it('updates fields when controlled value changes', () => {
    const { rerender } = render(<MaskedDateInput {...defaultProps} value="2024-01-15" />);

    expect(screen.getByLabelText('test-day')).toHaveValue('15');
    expect(screen.getByLabelText('test-month')).toHaveValue('01');
    expect(screen.getByLabelText('test-year')).toHaveValue('2024');

    rerender(<MaskedDateInput {...defaultProps} value="2023-12-25" />);

    expect(screen.getByLabelText('test-day')).toHaveValue('25');
    expect(screen.getByLabelText('test-month')).toHaveValue('12');
    expect(screen.getByLabelText('test-year')).toHaveValue('2023');
  });

  it('clamps day when month changes to a month with fewer days', async () => {
    const spy = jest.fn();
    render(<MaskedDateInput {...defaultProps} defaultValue="2024-01-31" onChange={spy} />);

    expect(screen.getByLabelText('test-day')).toHaveValue('31');

    await userEvent.clear(screen.getByLabelText('test-month'));
    await userEvent.type(screen.getByLabelText('test-month'), '2');

    expect(screen.getByLabelText('test-day')).toHaveValue('29');
  });

  it('clears all fields when clear button is clicked', async () => {
    const spy = jest.fn();
    render(
      <MaskedDateInput {...defaultProps} clearable defaultValue="2024-06-15" onChange={spy} />
    );

    expect(screen.getByLabelText('test-day')).toHaveValue('15');
    expect(screen.getByLabelText('test-month')).toHaveValue('06');
    expect(screen.getByLabelText('test-year')).toHaveValue('2024');

    await userEvent.click(screen.getByLabelText('test-clear'));

    expect(screen.getByLabelText('test-day')).toHaveValue('');
    expect(screen.getByLabelText('test-month')).toHaveValue('');
    expect(screen.getByLabelText('test-year')).toHaveValue('');
    expect(spy).toHaveBeenLastCalledWith(null);
  });

  it('focuses the first field in fieldsOrder when clear button is clicked', async () => {
    render(
      <MaskedDateInput
        {...defaultProps}
        clearable
        defaultValue="2024-06-15"
        fieldsOrder={['year', 'month', 'day']}
      />
    );

    await userEvent.click(screen.getByLabelText('test-clear'));
    expect(screen.getByLabelText('test-year')).toHaveFocus();
  });

  it('allows calendar navigation after a full date is entered', async () => {
    render(
      <MaskedDateInput
        {...defaultProps}
        defaultValue="2024-06-15"
        ariaLabels={{ nextMonth: 'next-month', previousMonth: 'previous-month' }}
      />
    );

    await userEvent.click(screen.getByLabelText('test-day'));
    expect(screen.getByText('June 2024')).toBeInTheDocument();

    await userEvent.click(screen.getByLabelText('next-month'));
    expect(screen.getByText('July 2024')).toBeInTheDocument();

    await userEvent.click(screen.getByLabelText('previous-month'));
    await userEvent.click(screen.getByLabelText('previous-month'));
    expect(screen.getByText('May 2024')).toBeInTheDocument();
  });

  it('moves calendar to the entered date when value changes', async () => {
    const { rerender } = render(
      <MaskedDateInput
        {...defaultProps}
        value="2024-06-15"
        ariaLabels={{ nextMonth: 'next-month' }}
      />
    );

    await userEvent.click(screen.getByLabelText('test-day'));
    await userEvent.click(screen.getByLabelText('next-month'));
    expect(screen.getByText('July 2024')).toBeInTheDocument();

    rerender(
      <>
        <MaskedDateInput
          {...defaultProps}
          value="2023-02-10"
          ariaLabels={{ nextMonth: 'next-month' }}
        />
      </>
    );
    expect(screen.getByText('February 2023')).toBeInTheDocument();
  });

  it('disables all fields when disabled is set', () => {
    render(<MaskedDateInput {...defaultProps} disabled />);

    expect(screen.getByLabelText('test-day')).toBeDisabled();
    expect(screen.getByLabelText('test-month')).toBeDisabled();
    expect(screen.getByLabelText('test-year')).toBeDisabled();
  });

  it('prevents editing when readOnly is set', async () => {
    render(<MaskedDateInput {...defaultProps} readOnly />);

    await userEvent.type(screen.getByLabelText('test-day'), '15');
    expect(screen.getByLabelText('test-day')).toHaveValue('');

    await userEvent.type(screen.getByLabelText('test-month'), '6');
    expect(screen.getByLabelText('test-month')).toHaveValue('');

    await userEvent.type(screen.getByLabelText('test-year'), '2024');
    expect(screen.getByLabelText('test-year')).toHaveValue('');
  });

  it('calls onChange with YYYY-MM-DD HH:mm:ss format when withTime is set', async () => {
    const spy = jest.fn();
    render(<MaskedDateInput {...defaultProps} withTime withSeconds onChange={spy} />);

    await userEvent.type(screen.getByLabelText('test-day'), '15');
    await userEvent.type(screen.getByLabelText('test-month'), '6');
    await userEvent.type(screen.getByLabelText('test-year'), '2024');
    await userEvent.type(screen.getByLabelText('test-hours'), '10');
    await userEvent.type(screen.getByLabelText('test-minutes'), '30');
    await userEvent.type(screen.getByLabelText('test-seconds'), '45');

    expect(spy).toHaveBeenCalledWith('2024-06-15 10:30:45');
  });
  it('keeps other fields when a field is cleared in controlled mode', async () => {
    const Wrapper = () => {
      const [value, setValue] = useState<string | null>('2024-06-15');
      return (
        <>
          <MaskedDateInput {...defaultProps} value={value} onChange={setValue} />
          <div data-testid="value">{String(value)}</div>
        </>
      );
    };
    render(<Wrapper />);

    await userEvent.type(screen.getByLabelText('test-day'), '{backspace}');

    expect(screen.getByTestId('value')).toHaveTextContent('null');
    expect(screen.getByLabelText('test-day')).toHaveValue('');
    expect(screen.getByLabelText('test-month')).toHaveValue('06');
    expect(screen.getByLabelText('test-year')).toHaveValue('2024');
  });

  it('applies external controlled value after a keystroke that did not emit onChange', async () => {
    const Wrapper = () => {
      const [value, setValue] = useState<string | null>(null);
      return (
        <>
          <MaskedDateInput {...defaultProps} value={value} onChange={setValue} />
          <button type="button" onClick={() => setValue('2024-06-15')}>
            set
          </button>
        </>
      );
    };
    render(<Wrapper />);

    await userEvent.type(screen.getByLabelText('test-day'), '1');
    await userEvent.click(screen.getByRole('button', { name: 'set' }));

    expect(screen.getByLabelText('test-day')).toHaveValue('15');
    expect(screen.getByLabelText('test-month')).toHaveValue('06');
    expect(screen.getByLabelText('test-year')).toHaveValue('2024');
  });

  it('does not clamp the day while the year is incomplete', async () => {
    const spy = jest.fn();
    render(<MaskedDateInput {...defaultProps} onChange={spy} />);

    await userEvent.type(screen.getByLabelText('test-day'), '29');
    await userEvent.type(screen.getByLabelText('test-month'), '2');
    await userEvent.type(screen.getByLabelText('test-year'), '2024');

    expect(screen.getByLabelText('test-day')).toHaveValue('29');
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith('2024-02-29');
  });

  it('calls onChange once when the year is typed digit by digit', async () => {
    const spy = jest.fn();
    render(<MaskedDateInput {...defaultProps} onChange={spy} />);

    await userEvent.type(screen.getByLabelText('test-day'), '15');
    await userEvent.type(screen.getByLabelText('test-month'), '6');
    await userEvent.type(screen.getByLabelText('test-year'), '2024');

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith('2024-06-15');
  });

  it('does not emit an out of range date and keeps the hidden input empty', async () => {
    const spy = jest.fn();
    const { container } = render(
      <MaskedDateInput
        {...defaultProps}
        name="date"
        minDate="2024-01-01"
        maxDate="2024-12-31"
        onChange={spy}
      />
    );

    await userEvent.type(screen.getByLabelText('test-day'), '15');
    await userEvent.type(screen.getByLabelText('test-month'), '6');
    await userEvent.type(screen.getByLabelText('test-year'), '2020');

    expect(spy).not.toHaveBeenCalled();
    expect(container.querySelector('input[name="date"]')).toHaveValue('');

    await userEvent.clear(screen.getByLabelText('test-year'));
    await userEvent.type(screen.getByLabelText('test-year'), '2024');

    expect(spy).toHaveBeenCalledWith('2024-06-15');
    expect(container.querySelector('input[name="date"]')).toHaveValue('2024-06-15');
  });

  it('clamps an out of range date to maxDate when focus leaves the input', async () => {
    const spy = jest.fn();
    render(
      <MaskedDateInput
        {...defaultProps}
        defaultValue="2024-06-15"
        minDate="2024-01-01"
        maxDate="2024-12-31"
        onChange={spy}
      />
    );

    await userEvent.type(screen.getByLabelText('test-year'), '2025');
    expect(screen.getByLabelText('test-year')).toHaveValue('2025');
    expect(spy).not.toHaveBeenCalledWith('2025-06-15');

    await userEvent.tab();

    expect(screen.getByLabelText('test-day')).toHaveValue('31');
    expect(screen.getByLabelText('test-month')).toHaveValue('12');
    expect(screen.getByLabelText('test-year')).toHaveValue('2024');
    expect(spy).toHaveBeenLastCalledWith('2024-12-31');
  });

  it('clamps an out of range date to minDate when focus leaves the input', async () => {
    const spy = jest.fn();
    render(
      <MaskedDateInput
        {...defaultProps}
        defaultValue="2024-06-15"
        minDate="2024-03-01"
        maxDate="2024-12-31"
        onChange={spy}
      />
    );

    await userEvent.type(screen.getByLabelText('test-month'), '1');
    await userEvent.tab();

    expect(screen.getByLabelText('test-day')).toHaveValue('01');
    expect(screen.getByLabelText('test-month')).toHaveValue('03');
    expect(screen.getByLabelText('test-year')).toHaveValue('2024');
    expect(spy).toHaveBeenLastCalledWith('2024-03-01');
  });

  it('does not clamp an out of range value on blur when readOnly is set', async () => {
    const spy = jest.fn();
    render(
      <MaskedDateInput
        {...defaultProps}
        readOnly
        defaultValue="2025-06-15"
        maxDate="2024-12-31"
        onChange={spy}
      />
    );

    await userEvent.click(screen.getByLabelText('test-year'));
    await userEvent.tab();

    expect(screen.getByLabelText('test-year')).toHaveValue('2025');
    expect(spy).not.toHaveBeenCalled();
  });

  it('calls onChange with date only value for 12h format without withTime', async () => {
    const spy = jest.fn();
    render(<MaskedDateInput {...defaultProps} format="12h" onChange={spy} />);

    await userEvent.type(screen.getByLabelText('test-day'), '15');
    await userEvent.type(screen.getByLabelText('test-month'), '6');
    await userEvent.type(screen.getByLabelText('test-year'), '2024');

    expect(spy).toHaveBeenCalledWith('2024-06-15');
  });

  it('sets fields from a pasted YYYY-MM-DD value by default', () => {
    const spy = jest.fn();
    render(<MaskedDateInput {...defaultProps} onChange={spy} />);

    fireEvent.paste(screen.getByLabelText('test-day'), {
      clipboardData: { getData: () => '2024-06-15' },
    });

    expect(screen.getByLabelText('test-day')).toHaveValue('15');
    expect(screen.getByLabelText('test-month')).toHaveValue('06');
    expect(screen.getByLabelText('test-year')).toHaveValue('2024');
    expect(spy).toHaveBeenCalledWith('2024-06-15');
  });

  it('ignores paste when readOnly is set', () => {
    const spy = jest.fn();
    render(<MaskedDateInput {...defaultProps} readOnly onChange={spy} />);

    fireEvent.paste(screen.getByLabelText('test-day'), {
      clipboardData: { getData: () => '2024-06-15' },
    });

    expect(screen.getByLabelText('test-day')).toHaveValue('');
    expect(spy).not.toHaveBeenCalled();
  });

  it('ignores paste when disabled is set', () => {
    const spy = jest.fn();
    render(<MaskedDateInput {...defaultProps} disabled onChange={spy} />);

    fireEvent.paste(screen.getByLabelText('test-day'), {
      clipboardData: { getData: () => '2024-06-15' },
    });

    expect(screen.getByLabelText('test-day')).toHaveValue('');
    expect(spy).not.toHaveBeenCalled();
  });

  it('passes ref to the root element and keeps click outside handling', async () => {
    const ref = createRef<HTMLDivElement>();
    render(<MaskedDateInput {...defaultProps} ref={ref} defaultValue="2024-06-15" />);

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(ref.current).toContainElement(screen.getByLabelText('test-day'));

    await userEvent.click(screen.getByLabelText('test-day'));
    expect(screen.getByText('June 2024')).toBeInTheDocument();

    await act(async () => {
      fireEvent.mouseDown(document.body);
    });
    expect(screen.queryByText('June 2024')).not.toBeInTheDocument();
  });

  it('sets fields when a day is clicked in the dropdown', async () => {
    const spy = jest.fn();
    render(<MaskedDateInput {...defaultProps} defaultValue="2024-06-15" onChange={spy} />);

    await userEvent.click(screen.getByLabelText('test-day'));
    await userEvent.click(screen.getByText('20'));

    expect(screen.getByLabelText('test-day')).toHaveValue('20');
    expect(screen.getByLabelText('test-month')).toHaveValue('06');
    expect(screen.getByLabelText('test-year')).toHaveValue('2024');
    expect(spy).toHaveBeenLastCalledWith('2024-06-20');
    expect(screen.queryByText('June 2024')).not.toBeInTheDocument();
  });

  it('reopens the dropdown when an already focused field is clicked after Escape', async () => {
    render(<MaskedDateInput {...defaultProps} defaultValue="2024-06-15" />);

    await userEvent.click(screen.getByLabelText('test-day'));
    expect(screen.getByText('June 2024')).toBeInTheDocument();

    await userEvent.keyboard('{Escape}');
    expect(screen.queryByText('June 2024')).not.toBeInTheDocument();

    await userEvent.click(screen.getByLabelText('test-day'));
    expect(screen.getByText('June 2024')).toBeInTheDocument();
  });

  it('names the fields by default and groups them under the label', () => {
    const { rerender } = render(<MaskedDateInput withTime withSeconds format="12h" />);
    expect(screen.getByLabelText('Day')).toHaveAttribute('role', 'spinbutton');
    expect(screen.getByLabelText('Month')).toBeInTheDocument();
    expect(screen.getByLabelText('Year')).toBeInTheDocument();
    expect(screen.getByLabelText('Hours')).toBeInTheDocument();
    expect(screen.getByLabelText('Minutes')).toBeInTheDocument();
    expect(screen.getByLabelText('Seconds')).toBeInTheDocument();
    expect(screen.getByLabelText('AM/PM')).toBeInTheDocument();
    expect(screen.getByRole('group')).not.toHaveAttribute('aria-labelledby');

    rerender(
      <>
        <MaskedDateInput label="Birth date" />
      </>
    );
    expect(screen.getByRole('group', { name: 'Birth date' })).toContainElement(
      screen.getByLabelText('Day')
    );
  });

  it('does not render dropdown when withDropdown is false', async () => {
    render(<MaskedDateInput {...defaultProps} defaultValue="2024-06-15" withDropdown={false} />);

    await userEvent.click(screen.getByLabelText('test-day'));
    expect(screen.queryByText('June 2024')).not.toBeInTheDocument();
  });

  it.each([
    ['2027-04-30', '{ArrowUp}', '30', '2027-04-30'],
    ['2027-04-05', '{End}', '30', '2027-04-30'],
    ['2027-02-28', '{ArrowUp}', '28', '2027-02-28'],
  ])(
    'keeps %s within its month when pressing %s',
    async (initial, key, expectedDay, expectedDate) => {
      const spy = jest.fn();
      const { container } = render(
        <MaskedDateInput {...defaultProps} name="date" defaultValue={initial} onChange={spy} />
      );
      const day = screen.getByLabelText('test-day');

      await userEvent.click(day);
      await userEvent.keyboard(key);

      expect(day).toHaveValue(expectedDay);
      expect(day).toHaveAttribute('aria-valuemax', expectedDay);
      expect(container.querySelector('input[name="date"]')).toHaveValue(expectedDate);
      expect(spy).not.toHaveBeenCalledWith(null);
    }
  );

  it.each([false, true])(
    'keeps February 29 when overwriting a date from a non-leap year (controlled: %s)',
    async (controlled) => {
      const spy = jest.fn();
      const Test = () => {
        const [value, setValue] = useState<string | null>(null);

        return (
          <MaskedDateInput
            {...defaultProps}
            name="date"
            {...(controlled ? { value } : {})}
            onChange={(next) => {
              spy(next);
              setValue(next);
            }}
          />
        );
      };
      const { container } = render(<Test />);
      const day = screen.getByLabelText('test-day');
      const submitted = container.querySelector('input[name="date"]');

      await userEvent.click(day);
      await userEvent.keyboard('02022027');
      expect(submitted).toHaveValue('2027-02-02');

      await userEvent.click(day);
      await userEvent.keyboard('2902');

      const dayBeforeYear = (day as HTMLInputElement).value;
      const submittedBeforeYear = (submitted as HTMLInputElement).value;

      await userEvent.keyboard('2028');
      expect(day).toHaveValue('29');
      expect(screen.getByLabelText('test-month')).toHaveValue('02');
      expect(screen.getByLabelText('test-year')).toHaveValue('2028');
      expect(spy).toHaveBeenLastCalledWith('2028-02-29');
      expect(submitted).toHaveValue('2028-02-29');
      expect(dayBeforeYear).toBe('29');
      expect(submittedBeforeYear).toBe('');
    }
  );

  it('clamps the typed February 29 on blur if the year is still non-leap', async () => {
    const spy = jest.fn();
    const { container } = render(
      <MaskedDateInput {...defaultProps} name="date" defaultValue="2027-02-02" onChange={spy} />
    );
    const day = screen.getByLabelText('test-day');
    const submitted = container.querySelector('input[name="date"]');

    await userEvent.click(day);
    await userEvent.keyboard('2902');
    expect(day).toHaveValue('29');
    expect(submitted).toHaveValue('');

    await userEvent.tab();
    expect(day).toHaveValue('28');
    expect(spy).toHaveBeenLastCalledWith('2027-02-28');
    expect(submitted).toHaveValue('2027-02-28');
  });

  it('allows typing a full date with day 31 over a shorter month (uncontrolled)', async () => {
    const spy = jest.fn();
    render(<MaskedDateInput {...defaultProps} defaultValue="2027-04-05" onChange={spy} />);

    await userEvent.click(screen.getByLabelText('test-day'));
    await userEvent.keyboard('31052027');

    expect(screen.getByLabelText('test-day')).toHaveValue('31');
    expect(screen.getByLabelText('test-month')).toHaveValue('05');
    expect(screen.getByLabelText('test-year')).toHaveValue('2027');
    expect(spy).toHaveBeenLastCalledWith('2027-05-31');
  });

  it('allows typing a full date with day 31 over a shorter month (controlled)', async () => {
    const spy = jest.fn();
    const Wrapper = () => {
      const [value, setValue] = useState<string | null>('2027-04-05');
      return (
        <>
          <MaskedDateInput
            {...defaultProps}
            value={value}
            onChange={(next) => {
              spy(next);
              setValue(next);
            }}
          />
          <div data-testid="value">{String(value)}</div>
        </>
      );
    };

    render(<Wrapper />);

    await userEvent.click(screen.getByLabelText('test-day'));
    await userEvent.keyboard('31052027');

    expect(screen.getByLabelText('test-day')).toHaveValue('31');
    expect(screen.getByLabelText('test-month')).toHaveValue('05');
    expect(screen.getByLabelText('test-year')).toHaveValue('2027');
    expect(screen.getByTestId('value')).toHaveTextContent('2027-05-31');
    expect(spy).toHaveBeenLastCalledWith('2027-05-31');
  });

  it('allows typing 29/03/2027 and 30/03/2027 over February 2027', async () => {
    const spy1 = jest.fn();
    const { unmount } = render(
      <MaskedDateInput {...defaultProps} defaultValue="2027-02-02" onChange={spy1} />
    );

    await userEvent.click(screen.getByLabelText('test-day'));
    await userEvent.keyboard('29032027');

    expect(screen.getByLabelText('test-day')).toHaveValue('29');
    expect(screen.getByLabelText('test-month')).toHaveValue('03');
    expect(screen.getByLabelText('test-year')).toHaveValue('2027');
    expect(spy1).toHaveBeenLastCalledWith('2027-03-29');

    unmount();

    const spy2 = jest.fn();
    render(<MaskedDateInput {...defaultProps} defaultValue="2027-02-02" onChange={spy2} />);

    await userEvent.click(screen.getByLabelText('test-day'));
    await userEvent.keyboard('30032027');

    expect(screen.getByLabelText('test-day')).toHaveValue('30');
    expect(screen.getByLabelText('test-month')).toHaveValue('03');
    expect(screen.getByLabelText('test-year')).toHaveValue('2027');
    expect(spy2).toHaveBeenLastCalledWith('2027-03-30');
  });

  it('clamps an invalid day for the current month on blur and never emits an invalid date', async () => {
    const spy = jest.fn();
    const { container } = render(
      <MaskedDateInput {...defaultProps} name="date" defaultValue="2027-04-05" onChange={spy} />
    );

    await userEvent.click(screen.getByLabelText('test-day'));
    await userEvent.keyboard('31');

    expect(screen.getByLabelText('test-day')).toHaveValue('31');
    expect(screen.getByLabelText('test-day')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText('test-month')).toHaveValue('04');
    expect(screen.getByLabelText('test-year')).toHaveValue('2027');
    expect(spy).not.toHaveBeenCalledWith('2027-04-31');
    expect(container.querySelector('input[name="date"]')).toHaveValue('');
    expect(screen.getByText('April 2027')).toBeInTheDocument();

    await userEvent.tab();

    expect(screen.getByLabelText('test-day')).toHaveValue('30');
    expect(screen.getByLabelText('test-day')).not.toHaveAttribute('aria-invalid');
    expect(screen.getByLabelText('test-month')).toHaveValue('04');
    expect(screen.getByLabelText('test-year')).toHaveValue('2027');
    expect(spy).toHaveBeenLastCalledWith('2027-04-30');
    expect(container.querySelector('input[name="date"]')).toHaveValue('2027-04-30');
  });

  it('clamps an invalid day for the current month and then applies maxDate on blur', async () => {
    const spy = jest.fn();
    render(
      <MaskedDateInput
        {...defaultProps}
        defaultValue="2027-04-05"
        maxDate="2027-04-20"
        onChange={spy}
      />
    );

    await userEvent.click(screen.getByLabelText('test-day'));
    await userEvent.keyboard('31');

    expect(screen.getByLabelText('test-day')).toHaveValue('31');
    expect(spy).not.toHaveBeenCalledWith('2027-04-31');

    await userEvent.tab();

    expect(screen.getByLabelText('test-day')).toHaveValue('20');
    expect(screen.getByLabelText('test-month')).toHaveValue('04');
    expect(screen.getByLabelText('test-year')).toHaveValue('2027');
    expect(spy).toHaveBeenLastCalledWith('2027-04-20');
  });

  it('clamps an invalid day on blur without emitting when withTime has incomplete time fields', async () => {
    const spy = jest.fn();
    render(<MaskedDateInput {...defaultProps} withTime onChange={spy} />);

    await userEvent.type(screen.getByLabelText('test-day'), '05');
    await userEvent.type(screen.getByLabelText('test-month'), '04');
    await userEvent.type(screen.getByLabelText('test-year'), '2027');

    await userEvent.click(screen.getByLabelText('test-day'));
    await userEvent.keyboard('31');

    expect(screen.getByLabelText('test-day')).toHaveValue('31');

    await userEvent.tab();

    expect(screen.getByLabelText('test-day')).toHaveValue('30');
    expect(spy).not.toHaveBeenCalled();
  });

  it.each([false, true])(
    'keeps day 31 when typing day, year, month with fieldsOrder day/year/month (controlled: %s)',
    async (controlled) => {
      const spy = jest.fn();
      const Test = () => {
        const [value, setValue] = useState<string | null>(null);

        return (
          <MaskedDateInput
            {...defaultProps}
            name="date"
            fieldsOrder={['day', 'year', 'month']}
            {...(controlled ? { value } : {})}
            onChange={(next) => {
              spy(next);
              setValue(next);
            }}
          />
        );
      };

      const { container } = render(<Test />);
      const day = screen.getByLabelText('test-day');
      const month = screen.getByLabelText('test-month');
      const year = screen.getByLabelText('test-year');
      const submitted = container.querySelector('input[name="date"]');

      await userEvent.click(day);
      await userEvent.keyboard('05202704');
      expect(day).toHaveValue('05');
      expect(year).toHaveValue('2027');
      expect(month).toHaveValue('04');
      expect(submitted).toHaveValue('2027-04-05');

      await userEvent.click(day);
      await userEvent.keyboard('31202805');

      expect(day).toHaveValue('31');
      expect(year).toHaveValue('2028');
      expect(month).toHaveValue('05');
      expect(spy).toHaveBeenLastCalledWith('2028-05-31');
      expect(submitted).toHaveValue('2028-05-31');

      await userEvent.tab();
      expect(day).toHaveValue('31');
      expect(year).toHaveValue('2028');
      expect(month).toHaveValue('05');
      expect(spy).toHaveBeenLastCalledWith('2028-05-31');
      expect(submitted).toHaveValue('2028-05-31');
    }
  );

  it.each([false, true])(
    'keeps February 29 when typing day, year, month with fieldsOrder day/year/month (controlled: %s)',
    async (controlled) => {
      const spy = jest.fn();
      const Test = () => {
        const [value, setValue] = useState<string | null>(null);

        return (
          <MaskedDateInput
            {...defaultProps}
            name="date"
            fieldsOrder={['day', 'year', 'month']}
            {...(controlled ? { value } : {})}
            onChange={(next) => {
              spy(next);
              setValue(next);
            }}
          />
        );
      };

      const { container } = render(<Test />);
      const day = screen.getByLabelText('test-day');
      const submitted = container.querySelector('input[name="date"]');

      await userEvent.click(day);
      await userEvent.keyboard('05202704');
      expect(submitted).toHaveValue('2027-04-05');

      await userEvent.click(day);
      await userEvent.keyboard('29202802');

      expect(day).toHaveValue('29');
      expect(screen.getByLabelText('test-year')).toHaveValue('2028');
      expect(screen.getByLabelText('test-month')).toHaveValue('02');
      expect(spy).toHaveBeenLastCalledWith('2028-02-29');
      expect(submitted).toHaveValue('2028-02-29');

      await userEvent.click(day);
      await userEvent.keyboard('05202702');
      expect(submitted).toHaveValue('2027-02-05');

      await userEvent.click(day);
      await userEvent.keyboard('29202703');
      expect(day).toHaveValue('29');
      expect(screen.getByLabelText('test-year')).toHaveValue('2027');
      expect(screen.getByLabelText('test-month')).toHaveValue('03');
      expect(spy).toHaveBeenLastCalledWith('2027-03-29');
      expect(submitted).toHaveValue('2027-03-29');
    }
  );

  it('clamps typed day 31 when typing an invalid month last in day/year/month order or on blur', async () => {
    const spy = jest.fn();
    const { container, unmount } = render(
      <MaskedDateInput
        {...defaultProps}
        name="date"
        fieldsOrder={['day', 'year', 'month']}
        defaultValue="2027-04-05"
        onChange={spy}
      />
    );
    const day = screen.getByLabelText('test-day');
    const submitted = container.querySelector('input[name="date"]');

    await userEvent.click(day);
    await userEvent.keyboard('31202804');

    expect(day).toHaveValue('30');
    expect(screen.getByLabelText('test-year')).toHaveValue('2028');
    expect(screen.getByLabelText('test-month')).toHaveValue('04');
    expect(spy).toHaveBeenLastCalledWith('2028-04-30');
    expect(submitted).toHaveValue('2028-04-30');

    unmount();

    const spy2 = jest.fn();
    const { container: container2 } = render(
      <MaskedDateInput
        {...defaultProps}
        name="date"
        fieldsOrder={['day', 'year', 'month']}
        defaultValue="2027-04-05"
        onChange={spy2}
      />
    );
    const day2 = screen.getByLabelText('test-day');
    const submitted2 = container2.querySelector('input[name="date"]');

    await userEvent.click(day2);
    await userEvent.keyboard('312028');
    expect(day2).toHaveValue('31');
    expect(submitted2).toHaveValue('');

    await userEvent.tab();
    expect(day2).toHaveValue('30');
    expect(spy2).toHaveBeenLastCalledWith('2028-04-30');
    expect(submitted2).toHaveValue('2028-04-30');
  });

  it('clamps day when spinning year with ArrowUp after typing day 31 in day/year/month order', async () => {
    const spy = jest.fn();
    render(
      <MaskedDateInput
        {...defaultProps}
        fieldsOrder={['day', 'year', 'month']}
        defaultValue="2027-04-05"
        onChange={spy}
      />
    );

    await userEvent.click(screen.getByLabelText('test-day'));
    await userEvent.keyboard('31');
    expect(screen.getByLabelText('test-year')).toHaveFocus();

    await userEvent.keyboard('{ArrowUp}');
    expect(screen.getByLabelText('test-day')).toHaveValue('30');
    expect(screen.getByLabelText('test-year')).toHaveValue('2028');
    expect(spy).toHaveBeenLastCalledWith('2028-04-30');
  });

  it.each([
    [['year', 'day', 'month'] as ('day' | 'month' | 'year')[], '20283105', '2028-05-31'],
    [['year', 'day', 'month'] as ('day' | 'month' | 'year')[], '20282902', '2028-02-29'],
    [['month', 'day', 'year'] as ('day' | 'month' | 'year')[], '02292028', '2028-02-29'],
    [['month', 'year', 'day'] as ('day' | 'month' | 'year')[], '05202831', '2028-05-31'],
    [['year', 'month', 'day'] as ('day' | 'month' | 'year')[], '20280531', '2028-05-31'],
  ])(
    'supports overwriting a shorter month date with fieldsOrder %p',
    async (fieldsOrder, input, expected) => {
      const spy = jest.fn();
      const { container } = render(
        <MaskedDateInput
          {...defaultProps}
          name="date"
          fieldsOrder={fieldsOrder}
          defaultValue="2027-04-05"
          onChange={spy}
        />
      );
      const firstField = screen.getByLabelText(`test-${fieldsOrder[0]}`);
      await userEvent.click(firstField);
      await userEvent.keyboard(input);

      expect(spy).toHaveBeenLastCalledWith(expected);
      expect(container.querySelector('input[name="date"]')).toHaveValue(expected);
    }
  );
});
