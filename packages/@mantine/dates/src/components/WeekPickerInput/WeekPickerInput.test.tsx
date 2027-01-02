import { createRef } from 'react';
import { __InputStylesNames } from '@mantine/core';
import {
  inputDefaultProps,
  inputStylesApiSelectors,
  render,
  screen,
  tests,
  userEvent,
} from '@mantine-tests/core';
import { datesTests, expectValue } from '@mantine-tests/dates';
import { DatesProvider } from '../DatesProvider';
import { WeekPickerInput, WeekPickerInputProps } from './WeekPickerInput';

const defaultProps = {
  popoverProps: { withinPortal: false, transitionProps: { duration: 0 } },
  modalProps: { withinPortal: false, transitionProps: { duration: 0 } },
};

const defaultPropsWithInputProps = {
  ...defaultProps,
  ...(inputDefaultProps as any),
};

const openedPopover = {
  popoverProps: { opened: true, withinPortal: false, transitionProps: { duration: 0 } },
};

describe('@mantine/dates/WeekPickerInput', () => {
  tests.axe([
    <WeekPickerInput aria-label="test-label" key="1" />,
    <WeekPickerInput aria-label="test-label" error key="2" />,
    <WeekPickerInput aria-label="test-label" error="test-error" id="test" key="3" />,
    <WeekPickerInput aria-label="test-label" description="test-description" key="4" />,
  ]);

  tests.itSupportsSystemProps<WeekPickerInputProps, __InputStylesNames>({
    component: WeekPickerInput,
    props: defaultPropsWithInputProps,
    displayName: '@mantine/dates/WeekPickerInput',
    stylesApiSelectors: [...inputStylesApiSelectors],
  });

  tests.itSupportsInputProps<WeekPickerInputProps>({
    component: WeekPickerInput,
    props: defaultPropsWithInputProps,
    selector: 'button',
  });

  tests.itSupportsSharedInputDefaults<WeekPickerInputProps>({
    component: WeekPickerInput,
    props: defaultPropsWithInputProps,
    componentName: 'WeekPickerInput',
  });

  datesTests.itSupportsDateInputProps({
    component: WeekPickerInput,
    props: { ...defaultProps, defaultDate: '2022-04-11' },
    secondControlIndex: 10,
  });
  datesTests.itSupportsClearableProps({
    component: WeekPickerInput,
    props: { ...defaultProps, defaultValue: '2022-04-11' },
  });
  datesTests.itSupportsYearsListProps({
    component: WeekPickerInput,
    props: {
      ...defaultProps,
      defaultLevel: 'decade',
      defaultValue: '2022-04-11',
      ...openedPopover,
    },
  });
  datesTests.itSupportsMonthsListProps({
    component: WeekPickerInput,
    props: { ...defaultProps, defaultLevel: 'year', defaultValue: '2022-04-11', ...openedPopover },
  });

  it('formats a week as start – end by default', () => {
    const { container } = render(<WeekPickerInput {...defaultProps} value="2026-03-04" />);
    expectValue(container, 'Mar 2, 2026 – Mar 8, 2026');
  });

  it('formats ranges and multiple values', () => {
    const { container, rerender } = render(
      <WeekPickerInput {...defaultProps} type="range" value={['2026-03-02', '2026-03-16']} />
    );
    expectValue(container, 'Mar 2, 2026 – Mar 22, 2026');

    rerender(
      <WeekPickerInput {...defaultProps} type="multiple" value={['2026-03-02', '2026-03-16']} />
    );
    expectValue(container, 'Mar 2, 2026 – Mar 8, 2026, Mar 16, 2026 – Mar 22, 2026');
  });

  it('exposes both week spans on the focused read-only pills field', async () => {
    const ref = createRef<HTMLButtonElement>();
    const onChange = jest.fn();
    const { container } = render(
      <>
        <WeekPickerInput
          label="Archived weeks"
          type="multiple"
          valueDisplay="pills"
          defaultValue={['2024-03-04']}
          dropdownType="drawer"
          disabled
          clearable
        />
        <WeekPickerInput
          ref={ref}
          label="Published weeks"
          name="choice"
          type="multiple"
          valueDisplay="pills"
          defaultValue={['2024-03-11', '2024-03-18']}
          dropdownType="popover"
          readOnly
          clearable
          onChange={onChange}
        />
        <input aria-label="After" readOnly />
      </>
    );
    const field = screen.getByRole('textbox', { name: 'Published weeks' });
    await userEvent.tab();
    expect(field).toHaveFocus();
    expect(ref.current).toBe(field);
    expect(field).toHaveValue('');
    expect(field).toHaveAccessibleDescription(
      'Mar 11, 2024 – Mar 17, 2024 Mar 18, 2024 – Mar 24, 2024'
    );
    expect(field).not.toHaveAttribute('aria-haspopup');
    expect(field).not.toHaveAttribute('aria-controls');
    expect(field).not.toHaveAttribute('aria-expanded');
    expect(container.querySelector('button')).toBeNull();

    await userEvent.keyboard('{Enter}{Backspace}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
    expect(container.querySelector('[name="choice"]')).toHaveValue('2024-03-11, 2024-03-18');
    await userEvent.tab();
    expect(screen.getByRole('textbox', { name: 'After' })).toHaveFocus();
  });

  it('preserves an explicit field description when switching to read-only pills', () => {
    const props = {
      label: 'Release weeks',
      type: 'multiple' as const,
      valueDisplay: 'pills' as const,
      defaultValue: ['2024-03-11'],
    };
    const { rerender } = render(<WeekPickerInput {...props} aria-description="Final" />);
    const field = screen.getByRole('textbox', { name: 'Release weeks' });
    rerender(<WeekPickerInput {...props} readOnly aria-description="Final" />);
    expect(field).toHaveAttribute('aria-description', 'Final');
    expect(field).not.toHaveAttribute('aria-describedby');

    rerender(<WeekPickerInput {...props} readOnly attributes={{ inputField: { title: 'UTC' } }} />);
    expect(field).toHaveAccessibleDescription('UTC');
    rerender(<WeekPickerInput {...props} readOnly />);
    expect(field).toHaveAccessibleDescription('Mar 11, 2024 – Mar 17, 2024');
  });

  it('references only current pills in display order and uses an authored pill id once', () => {
    const picker = (value: string[]) => (
      <WeekPickerInput
        id="release"
        aria-label="Release weeks"
        type="multiple"
        valueDisplay="pills"
        value={value}
        valueFormat="MMM D"
        labelSeparator="to"
        placeholder="Choose weeks"
        aria-describedby={value.length > 0 ? 'release-pill-1' : undefined}
        attributes={{ pill: { id: 'release-pill-1', 'data-testid': 'week' } }}
        readOnly
      />
    );
    const { rerender } = render(picker([]));
    const field = screen.getByRole('textbox', { name: 'Release weeks' });
    field.focus();
    expect(field).not.toHaveAttribute('aria-describedby');

    rerender(picker(['2024-03-11', '2024-03-18']));
    const [first, second] = screen.getAllByTestId('week');
    expect(first).toHaveAttribute('id', 'release-pill-1');
    expect(second.id).not.toBe(first.id);
    expect(field).toHaveAttribute('aria-describedby', `${first.id} ${second.id}`);
    expect(field).toHaveAccessibleDescription('Mar 11 to Mar 17 Mar 18 to Mar 24');

    rerender(picker(['2024-03-18', '2024-03-11']));
    expect(field).toHaveAccessibleDescription('Mar 18 to Mar 24 Mar 11 to Mar 17');
    rerender(picker(['2024-03-18']));
    expect(field).toHaveAttribute('aria-describedby', 'release-pill-1');
    expect(field).toHaveAccessibleDescription('Mar 18 to Mar 24');
    rerender(picker([]));
    expect(field).not.toHaveAttribute('aria-describedby');
    expect(field).toHaveAttribute('placeholder', 'Choose weeks');
    expect(field).toHaveFocus();
  });

  it('combines rendered pill text with validation and both sources of field help', () => {
    const valueFormatter = jest.fn().mockReturnValue(<strong>Recess</strong>);
    const picker = (value: string[]) => (
      <>
        <span id="schedule">Schedule</span>
        <span id="policy">Final</span>
        <span id="zone">UTC</span>
        <WeekPickerInput
          aria-labelledby="schedule"
          aria-describedby="zone zone"
          attributes={{ inputField: { 'aria-describedby': 'policy policy' } }}
          type="multiple"
          valueDisplay="pills"
          value={value}
          valueFormatter={valueFormatter}
          description="Local dates"
          error={value.length > 0 && 'Conflict'}
          success="Saved"
          inputWrapperOrder={value.length ? undefined : ['input', 'error']}
          readOnly
        />
      </>
    );
    const { rerender } = render(picker(['2024-03-11', '2024-03-18']));
    const field = screen.getByRole('textbox', { name: 'Schedule' });
    expect(field).toHaveAccessibleDescription('Conflict Local dates Recess Recess Final UTC');
    expect(field).toHaveAttribute('aria-invalid', 'true');
    rerender(picker([]));
    expect(field).toHaveAccessibleDescription('Saved Final UTC');
    expect(field).not.toHaveAttribute('aria-invalid', 'true');
  });

  it('drops pill references while editable and reflects removals when locked again', async () => {
    const picker = (readOnly: boolean) => (
      <WeekPickerInput
        label="Shifts"
        type="multiple"
        valueDisplay="pills"
        defaultValue={['2024-03-11', '2024-03-18']}
        valueFormat="MMM D"
        dropdownType="popover"
        readOnly={readOnly}
      />
    );
    const { rerender } = render(picker(true));
    const field = screen.getByRole('textbox', { name: 'Shifts' });
    field.focus();
    rerender(picker(false));
    expect(field).not.toHaveAttribute('aria-describedby');
    expect(field).toHaveAttribute('aria-haspopup', 'dialog');
    await userEvent.keyboard('{Backspace}');
    rerender(picker(true));
    expect(field).toHaveAccessibleDescription('Mar 11 – Mar 17');
    rerender(picker(false));
    await userEvent.click(screen.getByLabelText('Remove Mar 11 – Mar 17'));
    rerender(picker(true));
    expect(field).not.toHaveAttribute('aria-describedby');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('supports valueFormat prop', () => {
    const { container } = render(
      <WeekPickerInput {...defaultProps} valueFormat="DD.MM" value="2026-03-04" />
    );
    expectValue(container, '02.03 – 08.03');
  });

  it('supports labelSeparator prop', () => {
    const { container } = render(
      <WeekPickerInput
        {...defaultProps}
        labelSeparator="to"
        valueFormat="DD.MM"
        value="2026-03-04"
      />
    );
    expectValue(container, '02.03 to 08.03');
  });

  it('respects firstDayOfWeek prop and DatesProvider setting in the label', () => {
    const { container, rerender } = render(
      <WeekPickerInput
        {...defaultProps}
        firstDayOfWeek={0}
        valueFormat="DD.MM"
        value="2026-03-04"
      />
    );
    expectValue(container, '01.03 – 07.03');

    rerender(
      <DatesProvider settings={{ firstDayOfWeek: 6 }}>
        <WeekPickerInput {...defaultProps} valueFormat="DD.MM" value="2026-03-04" />
      </DatesProvider>
    );
    expectValue(container, '28.02 – 06.03');
  });

  it('supports custom valueFormatter with raw week-start values', () => {
    const spy = jest.fn(() => 'custom');
    const { container } = render(
      <WeekPickerInput {...defaultProps} value="2026-03-04" valueFormatter={spy} />
    );
    expectValue(container, 'custom');
    expect(spy).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'default', date: '2026-03-04' })
    );
  });

  it('emits week start when a day is picked in the dropdown', async () => {
    const spy = jest.fn();
    const { container } = render(
      <WeekPickerInput
        {...defaultProps}
        {...openedPopover}
        defaultDate="2022-04-11"
        onChange={spy}
      />
    );
    await userEvent.click(container.querySelectorAll('table button')[10]);
    expect(spy).toHaveBeenCalledWith('2022-04-04');
  });

  it('has correct default __staticSelector', () => {
    const { container } = render(<WeekPickerInput {...defaultProps} {...openedPopover} />);
    expect(container.querySelector('[data-dates-input]')).toHaveClass(
      'mantine-WeekPickerInput-input'
    );
    expect(container.querySelector('table button:not([data-week-control])')).toHaveClass(
      'mantine-WeekPickerInput-day'
    );
    expect(container.querySelector('[data-week-control]')).toHaveClass(
      'mantine-WeekPickerInput-weekControl'
    );
  });
});
