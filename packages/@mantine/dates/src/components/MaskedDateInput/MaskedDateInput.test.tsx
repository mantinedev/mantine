import { useState } from 'react';
import { act } from '@testing-library/react';
import { flushSync } from 'react-dom';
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

  it('targets the first custom field id after reordering unless htmlFor is set', async () => {
    const props: MaskedDateInputProps = {
      label: 'Filing date',
      withDropdown: false,
      dayInputProps: { id: 'filing-day' },
      monthInputProps: { id: 'filing-month' },
      yearInputProps: { id: 'filing-year' },
    };
    const { rerender } = render(<MaskedDateInput {...props} />);
    await userEvent.click(screen.getByText('Filing date'));
    expect(screen.getByRole('spinbutton', { name: 'Day' })).toHaveFocus();

    rerender(<MaskedDateInput {...props} fieldsOrder={['month', 'day', 'year']} />);
    await userEvent.click(screen.getByText('Filing date'));
    expect(screen.getByRole('spinbutton', { name: 'Month' })).toHaveFocus();

    const reordered: MaskedDateInputProps = {
      ...props,
      id: 'filing-year',
      fieldsOrder: ['year', 'month', 'day'],
    };
    rerender(<MaskedDateInput {...reordered} />);
    expect(document.querySelectorAll('#filing-year')).toHaveLength(1);
    const year = screen.getByRole('spinbutton', { name: 'Year' });
    expect(year).toHaveAttribute('id', 'filing-year');
    await userEvent.click(screen.getByText('Filing date'));
    expect(year).toHaveFocus();

    rerender(<MaskedDateInput {...reordered} labelProps={{ htmlFor: 'filing-day' }} />);
    await userEvent.click(screen.getByText('Filing date'));
    expect(screen.getByRole('spinbutton', { name: 'Day' })).toHaveFocus();
  });

  it('tracks a native label updated independently of the date input', async () => {
    function Label() {
      const [visible, setVisible] = useState(true);
      return (
        <>
          <button type="button" onClick={() => setVisible(!visible)}>
            Toggle label
          </button>
          {visible && <label htmlFor="arrival-day">Arrival day</label>}
        </>
      );
    }
    render(
      <>
        <Label />
        <MaskedDateInput dayInputProps={{ id: 'arrival-day' }} />
      </>
    );
    const day = screen.getByRole('spinbutton', { name: 'Arrival day' });
    const toggle = screen.getByRole('button', { name: 'Toggle label' });
    await userEvent.click(toggle);
    expect(day).toHaveAccessibleName('Day');
    await userEvent.click(toggle);
    expect(day).toHaveAccessibleName('Arrival day');
  });

  it('keeps the group warning separate from the custom day id', () => {
    render(
      <MaskedDateInput
        id="arrival"
        label="Arrival date"
        dayInputProps={{ id: 'arrival-warning' }}
        warning="Check before saving"
      />
    );
    expect(screen.getByRole('spinbutton', { name: 'Day' })).toHaveAttribute(
      'id',
      'arrival-warning'
    );
    expect(screen.getByRole('group', { name: 'Arrival date' })).toHaveAccessibleDescription(
      'Check before saving'
    );
  });

  it('keeps the warning separate from other date segments', () => {
    render(
      <MaskedDateInput
        id="arrival"
        label="Arrival date"
        monthInputProps={{ id: 'arrival-warning' }}
        warning="Check before saving"
      />
    );
    expect(screen.getByRole('spinbutton', { name: 'Month' })).toHaveAttribute(
      'id',
      'arrival-warning'
    );
    expect(screen.getByRole('group', { name: 'Arrival date' })).toHaveAccessibleDescription(
      'Check before saving'
    );
  });

  it('describes the named date group with external guidance and current wrapper feedback', () => {
    const field = (props: MaskedDateInputProps) => (
      <>
        <span id="office">London</span>
        <span id="title">Revised arrival</span>
        <MaskedDateInput
          label="Arrival"
          aria-describedby="office"
          description="Local time"
          descriptionProps={{ id: 'guide' }}
          errorProps={{ id: 'problem' }}
          successProps={{ id: 'confirmation' }}
          {...props}
        />
      </>
    );
    const { rerender } = render(field({ error: 'Unavailable' }));
    const group = screen.getByRole('group', { name: 'Arrival' });
    expect(group).toContainElement(screen.getByRole('spinbutton', { name: 'Day' }));
    expect(group).toHaveAccessibleDescription(/London/);
    expect(group).toHaveAccessibleDescription(/Local time/);
    expect(group).toHaveAccessibleDescription(/Unavailable/);
    expect(group).toBeInvalid();

    rerender(
      field({
        success: 'Confirmed',
        'aria-labelledby': 'title',
        'aria-describedby': 'office guide',
      })
    );
    expect(group).toHaveAccessibleName('Revised arrival');
    expect(group).toHaveAccessibleDescription(/London/);
    expect(group).toHaveAccessibleDescription(/Local time/);
    expect(group).toHaveAccessibleDescription(/Confirmed/);
    expect(group).not.toHaveAccessibleDescription(/Unavailable/);
    expect(group).not.toHaveAccessibleDescription(/Local time.*Local time/);
    expect(group).not.toBeInvalid();

    rerender(field({ 'aria-invalid': true, inputWrapperOrder: ['label', 'input'] }));
    expect(group).toHaveAccessibleName('Arrival');
    expect(group).toHaveAccessibleDescription('London');
    expect(group).toBeInvalid();
  });

  it('updates date, time and period names when individual labels change or are removed', () => {
    const field = (withLabels: boolean, props?: MaskedDateInputProps) => (
      <>
        <span id="year-label">Closing year</span>
        <MaskedDateInput
          withTime
          withSeconds
          format="12h"
          label="Deadline"
          labelProps={{ id: 'deadline-label' }}
          inputWrapperOrder={['input']}
          aria-label="Submission deadline"
          dayInputProps={{ id: 'day' }}
          monthInputProps={{ 'aria-label': 'Closing month' }}
          yearInputProps={{ 'aria-labelledby': 'year-label' }}
          hoursInputProps={{ 'aria-label': 'Closing hour' }}
          minutesInputLabel="Closing minute"
          secondsInputProps={{ id: 'second' }}
          amPmSelectProps={{ id: 'period' }}
          {...props}
        />
        {withLabels && (
          <>
            <label id="deadline-label" htmlFor="day">
              Closing day
            </label>
            <label htmlFor="second">Closing second</label>
            <label htmlFor="period">Closing period</label>
          </>
        )}
      </>
    );
    const { rerender } = render(
      field(true, {
        dayInputLabel: 'Due day',
        amPmSelectProps: { id: 'period', 'aria-label': 'Session period' },
      })
    );
    const [day, month, year, hours, minutes, seconds] = screen.getAllByRole('spinbutton');
    const period = screen.getByRole('combobox');
    expect(screen.getByRole('group', { name: 'Submission deadline' })).toContainElement(day);
    expect(day).toHaveAccessibleName('Due day');
    expect(month).toHaveAccessibleName('Closing month');
    expect(year).toHaveAccessibleName('Closing year');
    expect(hours).toHaveAccessibleName('Closing hour');
    expect(minutes).toHaveAccessibleName('Closing minute');
    expect(seconds).toHaveAccessibleName('Closing second');
    expect(period).toHaveAccessibleName('Session period');

    rerender(field(true));
    expect(day).toHaveAccessibleName('Closing day');
    expect(period).toHaveAccessibleName('Closing period');

    rerender(field(false));
    expect(day).toHaveAccessibleName('Day');
    expect(seconds).toHaveAccessibleName('Seconds');
    expect(period).toHaveAccessibleName('AM/PM');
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

  it('accepts typed custom separators when overwriting a filled date and time', async () => {
    const onChange = jest.fn();
    render(
      <MaskedDateInput
        {...defaultProps}
        withTime
        withDropdown={false}
        dateSeparator="."
        timeSeparator="h"
        fieldsOrder={['month', 'day', 'year']}
        defaultValue="2023-08-15 09:45:00"
        onChange={onChange}
      />
    );

    await userEvent.type(screen.getByLabelText('test-month'), '1.5.20261h30');
    expect(onChange).toHaveBeenLastCalledWith('2026-01-05 01:30:00');
  });

  it('advances focus from month to year after typing a complete value', async () => {
    render(<MaskedDateInput {...defaultProps} />);

    await userEvent.type(screen.getByLabelText('test-day'), '15');
    await userEvent.type(document.activeElement!, '3');
    expect(screen.getByLabelText('test-year')).toHaveFocus();
  });

  it.each([
    [{}, '05/01/2026', '2026-01-05'],
    [{ fieldsOrder: ['year', 'day', 'month'], dateSeparator: '-' }, '2026-05-01', '2026-05-01'],
    [{ fieldsOrder: ['year', 'day', 'month'], dateSeparator: '-' }, '2026-15-01', '2026-01-15'],
    [
      { fieldsOrder: ['month', 'day', 'year'], withTime: true },
      '1/5/2026 09:30',
      '2026-01-05 09:30:00',
    ],
    [
      {
        fieldsOrder: ['day', 'month', 'year'],
        dateSeparator: '-',
        timeSeparator: '.',
        withTime: true,
        withSeconds: true,
        format: '12h',
        amPmLabels: { am: 'a.m.', pm: 'p.m.' },
      },
      '5-1-2026 1.15.30 p.m.',
      '2026-01-05 13:15:30',
    ],
  ] satisfies [MaskedDateInputProps, string, string][])(
    'pastes a formatted or ISO date with %j',
    async (props, pasted, expected) => {
      const onChange = jest.fn();
      render(<MaskedDateInput {...defaultProps} {...props} name="start" onChange={onChange} />);
      await userEvent.click(screen.getByLabelText('test-month'));
      await userEvent.paste(pasted);
      expect(onChange).toHaveBeenLastCalledWith(expected);
      expect(document.querySelector('input[name="start"]')).toHaveValue(expected);
    }
  );

  it('keeps invalid pastes out of individual fields but accepts a single field value', async () => {
    const onChange = jest.fn();
    render(<MaskedDateInput {...defaultProps} onChange={onChange} />);
    const day = screen.getByLabelText('test-day');
    await userEvent.click(day);
    for (const text of ['junk 19', '31/02/2026', '05/01/2026 junk', '2026']) {
      await userEvent.paste(text);
      expect(day).toHaveValue('');
    }
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.paste('15');
    expect(day).toHaveValue('15');
  });

  it('uses the custom paste parser instead of the displayed format', async () => {
    const onChange = jest.fn();
    render(
      <MaskedDateInput
        {...defaultProps}
        onChange={onChange}
        pasteSplit={() => ({ day: 1, month: 5, year: 2026 })}
      />
    );
    await userEvent.click(screen.getByLabelText('test-day'));
    await userEvent.paste('05/01/2026');
    expect(onChange).toHaveBeenCalledWith('2026-05-01');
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

  it.each([
    ['2027-04-05', '31052027', '2027-05-31'],
    ['2027-02-02', '29032027', '2027-03-29'],
    ['2027-02-02', '30032027', '2027-03-30'],
    ['2027-02-02', '29022028', '2028-02-29'],
  ])('preserves the typed day when overwriting %s with %s', async (initial, keys, expected) => {
    function ControlledDate() {
      const [value, setValue] = useState<string | null>(initial);
      return <MaskedDateInput {...defaultProps} value={value} onChange={setValue} name="start" />;
    }

    const { container } = render(<ControlledDate />);
    await userEvent.type(screen.getByLabelText('test-day'), keys);
    expect(container.querySelector('input[name="start"]')).toHaveValue(expected);
    expect(screen.getByLabelText('test-day')).toHaveValue(expected.slice(-2));
  });

  it('clamps day when month changes to a month with fewer days', async () => {
    const spy = jest.fn();
    render(<MaskedDateInput {...defaultProps} defaultValue="2024-01-31" onChange={spy} />);

    expect(screen.getByLabelText('test-day')).toHaveValue('31');

    await userEvent.clear(screen.getByLabelText('test-month'));
    await userEvent.type(screen.getByLabelText('test-month'), '2');

    expect(screen.getByLabelText('test-day')).toHaveValue('29');
  });

  it('does not clamp day against a year that is still being typed', async () => {
    const spy = jest.fn();
    render(<MaskedDateInput {...defaultProps} onChange={spy} />);

    await userEvent.type(screen.getByLabelText('test-day'), '29');
    await userEvent.type(screen.getByLabelText('test-month'), '02');
    await userEvent.type(screen.getByLabelText('test-year'), '2024');

    expect(screen.getByLabelText('test-day')).toHaveValue('29');
    expect(spy).toHaveBeenLastCalledWith('2024-02-29');
  });

  it('clamps day when a complete non-leap year is entered', async () => {
    const spy = jest.fn();
    render(<MaskedDateInput {...defaultProps} onChange={spy} />);

    await userEvent.type(screen.getByLabelText('test-day'), '31');
    await userEvent.type(screen.getByLabelText('test-month'), '02');
    await userEvent.type(screen.getByLabelText('test-year'), '2023');

    expect(screen.getByLabelText('test-day')).toHaveValue('28');
    expect(spy).toHaveBeenLastCalledWith('2023-02-28');
  });

  it('submits the last valid day when leaving an overflowing day in place', async () => {
    const spy = jest.fn();
    const { container } = render(
      <>
        <MaskedDateInput {...defaultProps} defaultValue="2027-04-05" name="start" onChange={spy} />
        <button type="button">Done</button>
      </>
    );

    const day = screen.getByLabelText('test-day');
    const hiddenInput = container.querySelector('input[name="start"]');
    await userEvent.type(day, '31');
    expect(day).toHaveValue('31');
    expect(hiddenInput).toHaveValue('');
    await userEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(day).toHaveValue('30');
    expect(hiddenInput).toHaveValue('2027-04-30');
    expect(spy).toHaveBeenLastCalledWith('2027-04-30');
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

  it('gives the clear button a default accessible name', () => {
    render(<MaskedDateInput clearable defaultValue="2024-06-15" />);
    expect(screen.getByRole('button', { name: 'Clear value' })).toBeInTheDocument();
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
      <MaskedDateInput
        {...defaultProps}
        value="2023-02-10"
        ariaLabels={{ nextMonth: 'next-month' }}
      />
    );
    expect(screen.getByText('February 2023')).toBeInTheDocument();
  });

  it('opens on a wrapper press and focuses the first field in the configured order', async () => {
    const user = userEvent.setup();
    render(
      <MaskedDateInput
        {...defaultProps}
        fieldsOrder={['year', 'month', 'day']}
        presets={[{ label: 'Last delivery', value: '2027-04-01' }]}
      />
    );
    const year = screen.getByLabelText('test-year');
    await user.pointer({ target: screen.getByRole('group'), keys: '[MouseLeft>]' });
    expect(year).toHaveFocus();
    expect(screen.getByText('Last delivery')).toBeVisible();
    await user.pointer('[/MouseLeft]');
    await user.keyboard('{Escape}');
    expect(screen.queryByText('Last delivery')).not.toBeInTheDocument();
    await user.pointer({ target: year, keys: '[MouseLeft>]' });
    expect(screen.getByText('Last delivery')).toBeVisible();
    await user.pointer('[/MouseLeft]');
  });

  it('links the date and time spins to the open preset panel until Escape returns focus', async () => {
    const onChange = jest.fn();
    render(
      <MaskedDateInput
        {...defaultProps}
        defaultValue="2027-04-15 13:15:10"
        withTime
        withSeconds
        format="12h"
        onChange={onChange}
        presets={[{ label: 'Last delivery', value: '2027-04-01 12:00:00' }]}
        popoverProps={{ hideDetached: false, transitionProps: { duration: 0 } }}
      />,
      undefined,
      { env: 'default' }
    );

    const month = screen.getByLabelText('test-month');
    expect(month).not.toHaveAttribute('aria-controls');
    await userEvent.click(month);
    const preset = screen.getByRole('button', { name: 'Last delivery' });
    const panel = document.getElementById(month.getAttribute('aria-controls')!);
    expect(panel).toContainElement(preset);
    for (const field of ['day', 'month', 'year', 'hours', 'minutes', 'seconds']) {
      expect(screen.getByLabelText(`test-${field}`)).toHaveAttribute('aria-controls', panel!.id);
    }
    expect(screen.getByLabelText('test-am-pm')).not.toHaveAttribute('aria-controls');
    await userEvent.tab();
    expect(preset).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(month).toHaveFocus();
    expect(month).toHaveAttribute('aria-controls', panel!.id);
    await userEvent.tab();
    await userEvent.keyboard('{Escape}');
    expect(month).toHaveFocus();
    expect(month).toHaveValue('04');
    expect(month).not.toHaveAttribute('aria-controls');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('uses the rendered panel and retains authored relationships through a rejected close', async () => {
    const input = (opened: boolean) => (
      <MaskedDateInput
        {...defaultProps}
        dayInputProps={{ 'aria-controls': 'day-help other' }}
        monthInputProps={{ 'aria-controls': '' }}
        popoverProps={{ opened, keepMounted: true, attributes: { dropdown: { id: 'picker' } } }}
        presets={[{ label: 'Clear date', value: null }]}
      />
    );
    const { rerender } = render(input(true));
    const year = screen.getByLabelText('test-year');
    await userEvent.click(year);
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Clear date' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(year).toHaveFocus();
    expect(year).toHaveAttribute('aria-controls', 'picker');
    expect(screen.getByLabelText('test-day')).toHaveAttribute('aria-controls', 'day-help other');
    expect(screen.getByLabelText('test-month')).toHaveAttribute('aria-controls', '');
    rerender(input(false));
    expect(year).not.toHaveAttribute('aria-controls');
    expect(screen.getByLabelText('test-day')).toHaveAttribute('aria-controls', 'day-help other');
  });

  it('keeps the open panel id stable when the preset becomes unavailable', async () => {
    render(
      <MaskedDateInput
        {...defaultProps}
        popoverProps={{ opened: true, id: 'delivery' }}
        presets={[{ label: 'Last delivery', value: null }]}
      />
    );
    const day = screen.getByLabelText('test-day');
    const preset = screen.getByRole('button', { name: 'Last delivery' });
    const panel = document.getElementById('delivery-dropdown');
    expect(panel).toContainElement(preset);
    await act(async () => preset.setAttribute('hidden', ''));
    expect(day).not.toHaveAttribute('aria-controls');
    expect(panel).toHaveAttribute('id', 'delivery-dropdown');
    await act(async () => preset.removeAttribute('hidden'));
    expect(day).toHaveAttribute('aria-controls', 'delivery-dropdown');
  });

  it('tracks the replacement fields when inputContainer changes with the panel open', async () => {
    const input = (wrap: boolean) => (
      <MaskedDateInput
        {...defaultProps}
        inputContainer={(children) => (wrap ? <div>{children}</div> : children)}
        popoverProps={{ opened: true, id: 'delivery' }}
        presets={[{ label: 'Last delivery', value: null }]}
      />
    );
    const { rerender } = render(input(false));
    const previous = screen.getByLabelText('test-month');
    expect(previous).toHaveAttribute('aria-controls', 'delivery-dropdown');
    await act(async () => rerender(input(true)));
    const month = screen.getByLabelText('test-month');
    expect(month).not.toBe(previous);
    expect(month).toHaveAttribute('aria-controls', 'delivery-dropdown');
    await act(async () => month.setAttribute('readonly', ''));
    expect(month).not.toHaveAttribute('aria-controls');
    await act(async () => month.removeAttribute('readonly'));
    expect(month).toHaveAttribute('aria-controls', 'delivery-dropdown');
  });

  it('does not cross-link two preset panels with the same preferred id', async () => {
    const renderPair = (first: boolean) => (
      <>
        {first && (
          <MaskedDateInput
            {...defaultProps}
            dayInputLabel="First day"
            popoverProps={{ opened: true, id: 'delivery' }}
            presets={[{ label: 'First preset', value: null }]}
          />
        )}
        <MaskedDateInput
          {...defaultProps}
          dayInputLabel="Second day"
          popoverProps={{ opened: true, id: 'delivery' }}
          presets={[{ label: 'Second preset', value: null }]}
        />
      </>
    );
    const { rerender } = render(renderPair(true));
    expect(document.querySelectorAll('#delivery-dropdown')).toHaveLength(1);
    const first = screen.getByLabelText('First day');
    const second = screen.getByLabelText('Second day');
    const panel = document.getElementById('delivery-dropdown');
    const ownsFirst = panel?.contains(screen.getByRole('button', { name: 'First preset' }));
    expect(ownsFirst ? first : second).toHaveAttribute('aria-controls', 'delivery-dropdown');
    expect(ownsFirst ? second : first).not.toHaveAttribute('aria-controls');
    await act(async () => rerender(renderPair(false)));
    expect(second).toHaveAttribute('aria-controls', 'delivery-dropdown');
    expect(document.getElementById('delivery-dropdown')).toContainElement(
      screen.getByRole('button', { name: 'Second preset' })
    );
  });

  it('withdraws links if the preset is filtered, hidden, disabled or no longer unique', async () => {
    const input = (props: MaskedDateInputProps = {}) => (
      <MaskedDateInput
        {...defaultProps}
        popoverProps={{ opened: true }}
        attributes={{ dropdown: { id: 'choices' } }}
        presets={[{ label: 'New year', value: '2027-01-01' }]}
        {...props}
      />
    );
    const { rerender } = render(input());
    const day = screen.getByLabelText('test-day');
    expect(day).toHaveAttribute('aria-controls', 'choices');
    rerender(input({ minDate: '2027-02-01' }));
    expect(day).not.toHaveAttribute('aria-controls');
    rerender(input());
    const preset = screen.getByRole('button', { name: 'New year' });
    await act(async () => preset.setAttribute('disabled', ''));
    expect(day).not.toHaveAttribute('aria-controls');
    await act(async () => preset.removeAttribute('disabled'));
    expect(day).toHaveAttribute('aria-controls', 'choices');
    await act(async () => preset.parentElement!.setAttribute('hidden', ''));
    expect(day).not.toHaveAttribute('aria-controls');
    await act(async () => preset.parentElement!.removeAttribute('hidden'));
    expect(day).toHaveAttribute('aria-controls', 'choices');
    const duplicate = document.createElement('div');
    duplicate.id = 'choices';
    try {
      await act(async () => document.body.append(duplicate));
      expect(day).not.toHaveAttribute('aria-controls');
    } finally {
      await act(async () => duplicate.remove());
    }
    expect(day).toHaveAttribute('aria-controls', 'choices');
  });

  it('selects and clears date presets from the keyboard', async () => {
    const onChange = jest.fn();
    const onBlur = jest.fn();
    const { container } = render(
      <>
        <MaskedDateInput
          {...defaultProps}
          name="start"
          onChange={onChange}
          onBlur={onBlur}
          presets={[
            { label: 'New year', value: '2027-01-01' },
            { label: 'Clear date', value: null },
          ]}
        />
        <button type="button">Next field</button>
      </>
    );

    await userEvent.click(screen.getByLabelText('test-month'));
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'New year' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(container.querySelector('input[name="start"]')).toHaveValue('2027-01-01');
    expect(onChange).toHaveBeenLastCalledWith('2027-01-01');
    expect(screen.getByLabelText('test-month')).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'New year' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByLabelText('test-month'));
    expect(screen.getByText('January 2027')).toBeInTheDocument();
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenLastCalledWith(null);
    expect(container.querySelector('input[name="start"]')).toHaveValue('');
    expect(screen.getByLabelText('test-year')).toHaveValue('');
    expect(onBlur).not.toHaveBeenCalled();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Next field' })).toHaveFocus();
    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  it('handles blur when an outside click dismisses a focused preset immediately', async () => {
    const onFocus = jest.fn();
    const onBlur = jest.fn();
    render(
      <>
        <MaskedDateInput
          {...defaultProps}
          presets={[{ label: 'New year', value: '2027-01-01' }]}
          popoverProps={{ hideDetached: false, transitionProps: { duration: 0 } }}
          onFocus={onFocus}
          onBlur={onBlur}
        />
        <button type="button">Outside</button>
      </>,
      undefined,
      { env: 'default' }
    );

    await userEvent.click(screen.getByLabelText('test-day'));
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'New year' })).toHaveFocus();
    await userEvent.click(screen.getByRole('button', { name: 'Outside' }));
    expect(onBlur).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByLabelText('test-day'));
    expect(onFocus).toHaveBeenCalledTimes(2);
  });

  it.each(['12h', '24h'] as const)(
    'replaces the full controlled date and time in %s format',
    async (format) => {
      function Controlled() {
        const [value, setValue] = useState<string | null>('2024-01-15 09:00:00');
        return (
          <>
            <MaskedDateInput
              {...defaultProps}
              withTime
              withSeconds
              format={format}
              value={value}
              onChange={setValue}
              presets={[{ label: 'Appointment', value: '2027-02-03 14:15:45' }]}
            />
            <output>{value}</output>
          </>
        );
      }

      render(<Controlled />);
      await userEvent.click(screen.getByLabelText('test-hours'));
      await userEvent.click(screen.getByRole('button', { name: 'Appointment' }));
      expect(screen.getByRole('status')).toHaveTextContent('2027-02-03 14:15:45');
      expect(screen.getByLabelText('test-hours')).toHaveValue(format === '12h' ? '02' : '14');
      expect(screen.getByLabelText('test-seconds')).toHaveValue('45');
      const period = screen.queryByLabelText<HTMLSelectElement>('test-am-pm');
      expect(period?.value).toBe(format === '12h' ? 'PM' : undefined);
    }
  );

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

  it('exposes the read-only period until editing is enabled', async () => {
    const onChange = jest.fn();
    const props: MaskedDateInputProps = {
      ...defaultProps,
      withTime: true,
      format: '12h',
      defaultValue: '2030-04-12 15:45:00',
      onChange,
    };
    const { rerender } = render(<MaskedDateInput {...props} readOnly />);
    const period = screen.getByRole('combobox', { name: 'test-am-pm' });
    expect(period).toBeEnabled();
    expect(period).toHaveAttribute('aria-readonly', 'true');
    await userEvent.selectOptions(period, 'AM');
    expect(period).toHaveValue('PM');
    expect(onChange).not.toHaveBeenCalled();

    rerender(<MaskedDateInput {...props} />);
    expect(period).not.toHaveAttribute('aria-readonly');
    await userEvent.keyboard('{Home}');
    expect(period).toHaveValue('AM');
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('2030-04-12 03:45:00');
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

  it('retains day and month digits when the browser flushes between input listeners', async () => {
    const onChange = jest.fn();
    render(<MaskedDateInput label="Departure" withDropdown={false} onChange={onChange} />);
    const group = screen.getByRole('group', { name: 'Departure' });
    const flushBetweenListeners = () => flushSync(() => {});
    group.addEventListener('input', flushBetweenListeners);
    try {
      await userEvent.tab();
      await userEvent.keyboard('29022032');
    } finally {
      group.removeEventListener('input', flushBetweenListeners);
    }

    expect(screen.getByRole('spinbutton', { name: 'Day' })).toHaveValue('29');
    expect(screen.getByRole('spinbutton', { name: 'Month' })).toHaveValue('02');
    expect(screen.getByRole('spinbutton', { name: 'Year' })).toHaveFocus();
    expect(onChange).toHaveBeenLastCalledWith('2032-02-29');
  });

  it('does not reject the first digit of a day being entered within the allowed range', async () => {
    render(
      <MaskedDateInput
        label="Departure"
        defaultValue="2030-04-15"
        minDate="2030-04-10"
        maxDate="2030-04-20"
        withDropdown={false}
      />
    );
    const group = screen.getByRole('group', { name: 'Departure' });
    const day = screen.getByRole('spinbutton', { name: 'Day' });
    await userEvent.tab();
    await userEvent.keyboard('1');
    expect(day).toHaveValue('01');
    expect(group).not.toBeInvalid();
    expect(day).not.toBeInvalid();
    await userEvent.keyboard('6');
    expect(day).toHaveValue('16');
    expect(group).not.toBeInvalid();
    expect(day).not.toBeInvalid();

    await userEvent.keyboard('{ArrowLeft}1{ArrowRight}');
    expect(day).toHaveValue('01');
    expect(group).toBeInvalid();
    expect(day).toBeInvalid();
    expect(screen.getByRole('spinbutton', { name: 'Month' })).not.toBeInvalid();
    expect(screen.getByRole('spinbutton', { name: 'Year' })).not.toBeInvalid();
  });

  it('marks a rejected single-digit day when it completes the last segment', async () => {
    render(
      <MaskedDateInput
        label="Departure"
        defaultValue="2030-04-15"
        minDate="2030-04-10"
        fieldsOrder={['year', 'month', 'day']}
        withDropdown={false}
      />
    );
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}4');
    const day = screen.getByRole('spinbutton', { name: 'Day' });
    expect(day).toHaveFocus();
    expect(day).toHaveValue('04');
    expect(screen.getByRole('group', { name: 'Departure' })).toBeInvalid();
    expect(day).toBeInvalid();
  });

  it('identifies the first date segment outside the bounds regardless of field order', async () => {
    const props: MaskedDateInputProps = {
      label: 'Departure',
      fieldsOrder: ['month', 'day', 'year'],
      defaultValue: '2030-04-15 13:40:00',
      minDate: new Date(2030, 3, 10),
      withDropdown: false,
      withTime: true,
    };
    const { rerender } = render(<MaskedDateInput {...props} />);
    const month = screen.getByRole('spinbutton', { name: 'Month' });
    const day = screen.getByRole('spinbutton', { name: 'Day' });
    const year = screen.getByRole('spinbutton', { name: 'Year' });
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    expect(month).toHaveFocus();
    expect(month).toHaveValue('03');
    expect(month).toBeInvalid();
    expect(day).not.toBeInvalid();
    expect(year).not.toBeInvalid();

    rerender(<MaskedDateInput {...props} minDate="2030-03-20" />);
    expect(month).not.toBeInvalid();
    expect(day).toBeInvalid();
    expect(year).not.toBeInvalid();

    rerender(<MaskedDateInput {...props} minDate="2030-03-15" />);
    expect(month).toHaveFocus();
    expect(day).not.toBeInvalid();
    expect(screen.getByRole('group', { name: 'Departure' })).not.toBeInvalid();
  });

  it('does not infer a range error on a segment of an incomplete date and time', async () => {
    render(
      <MaskedDateInput
        defaultValue="2030-04-15 13:40:00"
        minDate="2030-04-10"
        withTime
        withDropdown={false}
      />
    );
    await userEvent.click(screen.getByRole('spinbutton', { name: 'Minutes' }));
    await userEvent.keyboard('{Backspace}');
    const year = screen.getByRole('spinbutton', { name: 'Year' });
    await userEvent.click(year);
    await userEvent.keyboard('{ArrowDown}');
    expect(year).toHaveValue('2029');
    expect(year).not.toBeInvalid();
  });

  it.each<Partial<MaskedDateInputProps>>([
    { 'aria-invalid': false },
    { attributes: { fieldsGroup: { 'aria-invalid': false } } },
    { attributes: { field: { 'aria-invalid': false } } },
    { monthInputProps: { 'aria-invalid': false } },
    { monthInputProps: { 'aria-valuetext': 'Custom month' } },
    { minDate: '2031-01-01', maxDate: '2029-12-31' },
    { readOnly: true },
    { disabled: true },
  ])('does not assign a segment error for overridden or unavailable fields: %j', (props) => {
    render(
      <MaskedDateInput
        defaultValue="2030-05-15"
        maxDate="2030-04-20"
        withDropdown={false}
        {...props}
      />
    );
    screen.getAllByRole('spinbutton').forEach((field) => expect(field).not.toBeInvalid());
  });

  it('marks a complete out-of-range date as invalid until it is corrected on exit', async () => {
    const spy = jest.fn();
    function Controlled() {
      const [value, setValue] = useState<string | null>('2024-06-15');
      return (
        <MaskedDateInput
          {...defaultProps}
          label="Arrival"
          value={value}
          onChange={(next) => {
            spy(next);
            setValue(next);
          }}
          minDate="1924-01-01"
          maxDate="2024-12-31"
        />
      );
    }

    render(<Controlled />);
    const group = screen.getByRole('group', { name: 'Arrival' });
    const year = screen.getByLabelText('test-year');
    expect(group).not.toBeInvalid();
    act(() => {
      year.focus();
    });
    await userEvent.keyboard('{ArrowUp}');

    expect(spy).toHaveBeenLastCalledWith(null);
    expect(screen.getByLabelText('test-day')).toHaveValue('15');
    expect(year).toHaveValue('2025');
    expect(group).toBeInvalid();
    expect(year).toBeInvalid();
    expect(screen.getByLabelText('test-month')).not.toBeInvalid();
    expect(screen.getByLabelText('test-day')).not.toBeInvalid();

    await userEvent.tab();
    expect(year).toHaveValue('2024');
    expect(spy).toHaveBeenLastCalledWith('2024-12-31');
    expect(group).not.toBeInvalid();
    expect(year).not.toBeInvalid();

    await userEvent.type(year, '{Backspace}');
    expect(year).toHaveValue('');
    expect(group).not.toBeInvalid();
  });

  it('clamps an out-of-range date on blur while retaining its time', async () => {
    const spy = jest.fn();
    render(
      <MaskedDateInput
        {...defaultProps}
        withTime
        withSeconds
        defaultValue="2025-06-15 10:30:45"
        minDate="2024-01-01"
        maxDate="2024-12-31"
        onChange={spy}
      />
    );

    await userEvent.click(screen.getByLabelText('test-year'));
    await userEvent.tab();

    expect(spy).toHaveBeenLastCalledWith('2024-12-31 10:30:45');
    expect(screen.getByLabelText('test-day')).toHaveValue('31');
    expect(screen.getByLabelText('test-year')).toHaveValue('2024');
  });
});
