import { useState } from 'react';
import { act } from '@testing-library/react';
import { __InputStylesNames } from '@mantine/core';
import { FormMode, useForm, UseFormReturnType } from '@mantine/form';
import {
  inputDefaultProps,
  inputStylesApiSelectors,
  render,
  screen,
  tests,
  userEvent,
} from '@mantine-tests/core';
import {
  clickControl,
  datesTests,
  expectNoPopover,
  expectOpenedPopover,
  expectValue,
} from '@mantine-tests/dates';
import { DateInput, DateInputProps } from './DateInput';

const defaultProps: DateInputProps = {
  popoverProps: { transitionProps: { duration: 0 }, withinPortal: false },
  ariaLabels: {
    monthLevelControl: 'level-control',
    yearLevelControl: 'level-control',
    nextMonth: 'next',
    previousMonth: 'previous',
    nextYear: 'next',
    previousYear: 'previous',
    nextDecade: 'next',
    previousDecade: 'previous',
  },
};

const defaultPropsWithInputProps: DateInputProps = {
  ...defaultProps,
  ...(inputDefaultProps as any),
};

function getInput(container: HTMLElement | null) {
  return container!.querySelector('[data-dates-input]')!;
}

describe('@mantine/dates/DateInput', () => {
  tests.axe([
    <DateInput aria-label="test-label" key="1" />,
    <DateInput label="test-label" key="2" />,
    <DateInput label="test-label" error key="3" />,
    <DateInput label="test-label" error="test-error" id="test" key="4" />,
    <DateInput label="test-label" description="test-description" key="5" />,
  ]);

  tests.itSupportsSystemProps<DateInputProps, __InputStylesNames>({
    component: DateInput,
    props: defaultPropsWithInputProps,
    displayName: '@mantine/dates/DateInput',
    stylesApiSelectors: [...inputStylesApiSelectors],
  });

  tests.itSupportsInputProps<DateInputProps>({
    component: DateInput,
    props: defaultPropsWithInputProps,
    selector: 'input',
  });

  tests.itSupportsSharedInputDefaults<DateInputProps>({
    component: DateInput,
    props: defaultPropsWithInputProps,
    componentName: 'DateInput',
  });

  datesTests.itSupportsClearableProps({
    component: DateInput,
    props: { defaultValue: '2022-04-11' },
  });

  datesTests.itSupportsYearsListProps({
    component: DateInput,
    props: {
      ...defaultProps,
      defaultLevel: 'decade',
      defaultValue: '2022-04-11',
      popoverProps: { opened: true, withinPortal: false, transitionProps: { duration: 0 } },
    },
  });

  datesTests.itSupportsMonthsListProps({
    component: DateInput,
    props: {
      ...defaultProps,
      defaultLevel: 'year',
      defaultValue: '2022-04-11',
      popoverProps: { opened: true, withinPortal: false, transitionProps: { duration: 0 } },
    },
  });

  it('opens/closes dropdown when input is focused/blurred', async () => {
    const { container } = render(<DateInput {...defaultProps} />);
    expectNoPopover(container);

    await userEvent.tab();
    expect(getInput(container)).toHaveFocus();
    expectOpenedPopover(container);

    await userEvent.tab();
    expect(document.body).toHaveFocus();
    expectNoPopover(container);
  });

  it('does not open popover if readOnly prop is set', async () => {
    const { container } = render(<DateInput {...defaultProps} readOnly />);
    expectNoPopover(container);
    await userEvent.tab();
    expectNoPopover(container);
  });

  describe('dropdown focus', () => {
    const props = {
      ...defaultProps,
      defaultValue: '2030-04-15',
      valueFormat: 'YYYY-MM-DD',
      presets: [
        { label: 'Opening day', value: '2030-04-16' },
        { label: 'Closing day', value: '2030-04-20' },
      ],
    };

    function focusControl(name: string) {
      const control = screen.getByRole('button', { name });
      act(() => control.focus());
      expect(control).toHaveFocus();
    }

    it.each([
      ['Opening day', '{ArrowDown}{Enter}', '2030-04-20'],
      ['17 April 2030', '{ArrowRight}{Enter}', '2030-04-18'],
    ])('returns focus after keyboard selection from %s', async (name, keys, value) => {
      const onChange = jest.fn();
      const { container } = render(<DateInput {...props} onChange={onChange} />);
      await userEvent.tab();
      focusControl(name);
      await userEvent.keyboard(keys);
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith(value);
      expectValue(container, value);
      expect(getInput(container)).toHaveFocus();
      expectNoPopover(container);
    });

    it('preserves Tab order and returns focus on Escape from a portaled day', async () => {
      const { container } = render(
        <>
          <DateInput
            {...props}
            popoverProps={{ hideDetached: false, transitionProps: { duration: 0 } }}
          />
          <button type="button">After</button>
        </>,
        undefined,
        { env: 'default' }
      );
      await userEvent.tab();
      expectOpenedPopover(document.body);
      await userEvent.tab();
      expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
      expectNoPopover(document.body);

      await userEvent.tab({ shift: true });
      focusControl('17 April 2030');
      await userEvent.keyboard('{Escape}');
      expect(getInput(container)).toHaveFocus();
      expectValue(container, '2030-04-15');
      expectNoPopover(document.body);
    });

    it('closes when focus leaves a preset with closeOnEscape disabled', async () => {
      const { container } = render(
        <>
          <DateInput {...props} popoverProps={{ ...props.popoverProps, closeOnEscape: false }} />
          <button type="button">After</button>
        </>
      );
      await userEvent.tab();
      focusControl('Opening day');
      await userEvent.keyboard('{Escape}');
      expect(screen.getByRole('button', { name: 'Opening day' })).toHaveFocus();
      await userEvent.tab();
      expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
      expectNoPopover(container);
    });
  });

  it('closes popover after date control was clicked', async () => {
    const { container } = render(<DateInput {...defaultProps} />);
    await userEvent.tab();
    await clickControl(container, 10);
    expectNoPopover(container);
  });

  it('opens popover when input is clicked', async () => {
    const { container } = render(<DateInput {...defaultProps} />);
    await userEvent.tab();
    await clickControl(container, 10);
    await userEvent.click(getInput(container));
    expectOpenedPopover(container);
  });

  it('reopens the popover on mouse press while the input still has focus', async () => {
    const user = userEvent.setup();
    const { container } = render(<DateInput {...defaultProps} />);
    await user.tab();
    await user.keyboard('{Escape}');
    expect(getInput(container)).toHaveFocus();
    expectNoPopover(container);
    await user.pointer({ target: getInput(container), keys: '[MouseLeft>]' });
    expectOpenedPopover(container);
    await user.pointer('[/MouseLeft]');
    expectOpenedPopover(container);
  });

  it('allows changing levels in popover', async () => {
    const { container } = render(<DateInput {...defaultProps} />);
    await userEvent.tab();
    await userEvent.click(screen.getByLabelText('level-control'));
    await userEvent.click(screen.getByLabelText('level-control'));
    await userEvent.click(screen.getByLabelText('previous'));
    await userEvent.click(container.querySelector('table button')!);
    await userEvent.click(container.querySelector('table button')!);
    await userEvent.click(container.querySelectorAll('table button')[4]);
    expect(getInput(container)).toHaveFocus();
    expectValue(container, 'January 1, 2010');
  });

  it('supports uncontrolled state (dropdown click)', async () => {
    const { container } = render(<DateInput date="2022-04-11" {...defaultProps} />);
    await userEvent.tab();
    await clickControl(container, 4);
    expectValue(container, 'April 1, 2022');
  });

  it('supports controlled state (dropdown click)', async () => {
    const spy = jest.fn();
    const { container } = render(
      <DateInput {...defaultProps} date="2022-04-11" value="2022-04-11" onChange={spy} />
    );
    await userEvent.tab();
    await clickControl(container, 4);
    expectValue(container, 'April 11, 2022');
    expect(spy).toHaveBeenCalledWith('2022-04-01');
  });

  it('supports uncontrolled state (free input)', async () => {
    const { container } = render(<DateInput date="2022-04-11" {...defaultProps} />);
    await userEvent.tab();
    await userEvent.type(getInput(container), 'April 1, 2022');
    await userEvent.tab();
    expectValue(container, 'April 1, 2022');
  });

  it('supports controlled state (free input)', async () => {
    const spy = jest.fn();
    const { container } = render(<DateInput {...defaultProps} value="2022-04-11" onChange={spy} />);
    await userEvent.tab();
    await userEvent.clear(getInput(container));
    await userEvent.type(getInput(container), 'April 1, 2022');
    await userEvent.tab();
    expectValue(container, 'April 11, 2022');
    expect(spy).toHaveBeenLastCalledWith('2022-04-01');
  });

  it('clears input when clear button is clicked (uncontrolled)', async () => {
    const { container } = render(
      <DateInput
        {...defaultProps}
        clearable
        defaultValue="2022-04-11"
        clearButtonProps={{ 'aria-label': 'clear-button' }}
      />
    );

    expectValue(container, 'April 11, 2022');
    await userEvent.click(screen.getByLabelText('clear-button'));
    expectValue(container, '');
  });

  it('clears input when clear button is clicked (controlled)', async () => {
    const spy = jest.fn();
    const { container } = render(
      <DateInput
        {...defaultProps}
        clearable
        value="2022-04-11"
        onChange={spy}
        clearButtonProps={{ 'aria-label': 'clear-button' }}
      />
    );

    expectValue(container, 'April 11, 2022');
    await userEvent.click(screen.getByLabelText('clear-button'));
    expectValue(container, 'April 11, 2022');
    expect(spy).toHaveBeenLastCalledWith(null);
  });

  describe('keyboard clearing', () => {
    const props = {
      ...defaultProps,
      clearable: true,
      clearButtonProps: { 'aria-label': 'Clear' },
      name: 'expiry',
    };

    it('returns focus to the empty input without reopening the dropdown', async () => {
      const { container } = render(<DateInput {...props} defaultValue="2030-04-17" />);
      await userEvent.tab();
      expectOpenedPopover(container);
      await userEvent.tab();
      const clear = screen.getByRole('button', { name: 'Clear' });
      expect(clear).toHaveFocus();
      expectNoPopover(container);
      await userEvent.keyboard('{Enter}');
      expect(clear).not.toBeInTheDocument();
      expectValue(container, '');
      expect(container.querySelector('input[name="expiry"]')).toHaveValue('');
      expect(getInput(container)).toHaveFocus();
      expectNoPopover(container);
    });

    it.each(['Clear', 'After'])('accepts a delayed clear while %s has focus', async (target) => {
      const onChange = jest.fn();
      const field = (value: string | null) => (
        <>
          <DateInput {...props} value={value} onChange={onChange} />
          <button type="button">After</button>
        </>
      );
      const { container, rerender } = render(field('2030-04-17'));
      const clear = screen.getByRole('button', { name: 'Clear' });
      const after = screen.getByRole('button', { name: 'After' });
      await userEvent.tab();
      await userEvent.tab();
      expect(clear).toHaveFocus();
      await userEvent.keyboard('[Space]');
      expect(onChange).toHaveBeenCalledWith(null);
      expectValue(container, 'April 17, 2030');
      expect(clear).toHaveFocus();
      if (target === 'After') {
        await userEvent.tab();
      }

      expect(target === 'After' ? after : clear).toHaveFocus();
      rerender(field(null));
      expectValue(container, '');
      expect(target === 'After' ? after : getInput(container)).toHaveFocus();
      expectNoPopover(container);
    });
  });

  it('allows to clear input value when clearable is set (uncontrolled)', async () => {
    const { container } = render(
      <DateInput {...defaultProps} clearable defaultValue="2022-04-11" />
    );

    expectValue(container, 'April 11, 2022');
    await userEvent.clear(getInput(container));
    await userEvent.tab();
    expectValue(container, '');
  });

  it('allows to clear input value when clearable is set (controlled)', async () => {
    const spy = jest.fn();
    const { container } = render(
      <DateInput {...defaultProps} clearable value="2022-04-11" onChange={spy} />
    );

    expectValue(container, 'April 11, 2022');
    await userEvent.clear(getInput(container));
    await userEvent.tab();
    expectValue(container, 'April 11, 2022');
    expect(spy).toHaveBeenLastCalledWith(null);
  });

  it('does not allow to clear input value when clearable is not set (uncontrolled)', async () => {
    const { container } = render(
      <DateInput {...defaultProps} clearable={false} defaultValue="2022-04-11" />
    );

    expectValue(container, 'April 11, 2022');
    await userEvent.clear(getInput(container));
    await userEvent.tab();
    expectValue(container, 'April 11, 2022');
  });

  it('does not allow to clear input value when clearable is not set (controlled)', async () => {
    const spy = jest.fn();
    const { container } = render(
      <DateInput {...defaultProps} clearable={false} value="2022-04-11" onChange={spy} />
    );

    expectValue(container, 'April 11, 2022');
    await userEvent.clear(getInput(container));
    await userEvent.tab();
    expectValue(container, 'April 11, 2022');
    expect(spy).not.toHaveBeenCalled();
  });

  it('allows to clear input value by clicking the selected date when clearable and allowDeselect are set (uncontrolled)', async () => {
    const { container } = render(
      <DateInput {...defaultProps} clearable allowDeselect defaultValue="2022-04-01" />
    );

    expectValue(container, 'April 1, 2022');
    await userEvent.tab();
    await clickControl(container, 4);
    expectValue(container, '');
  });

  it('allows to clear input value by clicking the selected date when clearable and allowDeselect are set (controlled)', async () => {
    const spy = jest.fn();
    const { container } = render(
      <DateInput {...defaultProps} clearable allowDeselect value="2022-04-01" onChange={spy} />
    );

    expectValue(container, 'April 1, 2022');
    await userEvent.tab();
    await clickControl(container, 4);
    expectValue(container, 'April 1, 2022');
    expect(spy).toHaveBeenLastCalledWith(null);
  });

  it('does not allow to clear input value by clicking the selected date when allowDeselect is not set (uncontrolled)', async () => {
    const { container } = render(
      <DateInput {...defaultProps} clearable allowDeselect={false} defaultValue="2022-04-01" />
    );

    expectValue(container, 'April 1, 2022');
    await userEvent.tab();
    await clickControl(container, 4);
    expectValue(container, 'April 1, 2022');
  });

  it('does not allow to clear input value by clicking the selected date when allowDeselect is not set (controlled)', async () => {
    const spy = jest.fn();
    const { container } = render(
      <DateInput
        {...defaultProps}
        clearable
        allowDeselect={false}
        value="2022-04-01"
        onChange={spy}
      />
    );

    expectValue(container, 'April 1, 2022');
    await userEvent.tab();
    await clickControl(container, 4);
    expectValue(container, 'April 1, 2022');
    expect(spy).toHaveBeenLastCalledWith('2022-04-01');
  });

  it('calls onClick when input is clicked', async () => {
    const spy = jest.fn();
    const { container } = render(<DateInput {...defaultProps} onClick={spy} />);
    await userEvent.click(getInput(container));
    expect(spy).toHaveBeenCalled();
  });

  it('validates the external required input and submits only the canonical date', async () => {
    const { container } = render(
      <>
        <form id="booking" />
        <DateInput {...defaultProps} form="booking" name="departure" required />
      </>
    );
    const form = container.querySelector('form')!;
    const input = screen.getByRole<HTMLInputElement>('textbox');
    expect(input.form).toBe(form);
    expect(form.checkValidity()).toBe(false);

    await userEvent.tab();
    await userEvent.keyboard('April 16, 2030{Escape}');
    expect(input).toHaveValue('April 16, 2030');
    expect(form.checkValidity()).toBe(true);
    expect(new FormData(form).getAll('departure')).toEqual(['2030-04-16']);
  });

  it('allows overriding the input form independently of the hidden date', () => {
    const props = {
      ...defaultProps,
      value: '2022-04-11',
      name: 'hidden-name',
      form: 'hidden-form',
    };
    const { container, rerender } = render(<DateInput {...props} />);
    expect(getInput(container)).toHaveAttribute('form', 'hidden-form');

    rerender(<DateInput {...props} attributes={{ input: { form: 'editor-form' } }} />);
    expect(getInput(container)).toHaveAttribute('form', 'editor-form');
    const input = container.querySelector('input[type="hidden"]');
    expect(input).toHaveValue('2022-04-11');
    expect(input).toHaveAttribute('name', 'hidden-name');
    expect(input).toHaveAttribute('form', 'hidden-form');
  });

  it('supports custom value format', () => {
    const { container } = render(
      <DateInput {...defaultProps} defaultValue="2022-04-11" valueFormat="DD/MM/YYYY" />
    );
    expectValue(container, '11/04/2022');
  });

  it('supports valueFormat as a function', () => {
    const { container } = render(
      <DateInput
        {...defaultProps}
        defaultValue="2022-04-11"
        valueFormat={(date) => `formatted ${date}`}
      />
    );
    expectValue(container, 'formatted 2022-04-11');
  });

  it('parses user input with dateParser when valueFormat is a function', async () => {
    const { container } = render(
      <DateInput
        {...defaultProps}
        valueFormat={(date) => `formatted ${date}`}
        dateParser={(input) => (input === 'secret-date' ? '2022-04-11' : null)}
      />
    );

    await userEvent.type(getInput(container), 'secret-date');
    await userEvent.tab();
    expectValue(container, 'formatted 2022-04-11');
  });

  it('does not update value on blur if fixOnBlur={false}', async () => {
    const { container } = render(
      <DateInput {...defaultProps} fixOnBlur={false} defaultValue="2022-04-11" />
    );

    expectValue(container, 'April 11, 2022');
    await userEvent.clear(getInput(container));
    await userEvent.type(getInput(container), 'invalid value');
    await userEvent.tab();
    expectValue(container, 'invalid value');
  });

  it('updates value on blur if fixOnBlur={true}', async () => {
    const { container } = render(
      <DateInput {...defaultProps} fixOnBlur defaultValue="2022-04-11" />
    );

    expectValue(container, 'April 11, 2022');
    await userEvent.clear(getInput(container));
    await userEvent.type(getInput(container), 'invalid value');
    await userEvent.tab();
    expectValue(container, 'April 11, 2022');
  });

  it('supports custom date parser', async () => {
    const { container } = render(
      <DateInput
        {...defaultProps}
        dateParser={(input) => (input === 'secret-date' ? '2022-04-11' : null)}
      />
    );

    await userEvent.type(getInput(container), 'secret-date');
    await userEvent.tab();
    expectValue(container, 'April 11, 2022');
  });

  it('correctly handles presets', async () => {
    const spy = jest.fn();
    const { container } = render(
      <DateInput
        {...defaultProps}
        onChange={spy}
        presets={[
          { label: 'Today', value: '2022-04-11' },
          { label: 'Tomorrow', value: '2022-04-12' },
        ]}
      />
    );

    await userEvent.tab();
    expectOpenedPopover(container);
    expect(screen.getByText('Today')).toBeInTheDocument();
    expect(screen.getByText('Tomorrow')).toBeInTheDocument();

    await userEvent.click(screen.getByText('Tomorrow'));
    expect(spy).toHaveBeenLastCalledWith('2022-04-12');
    expectValue(container, 'April 12, 2022');
    expectNoPopover(container);
  });

  it('marks only complete out-of-range drafts invalid until corrected', async () => {
    const { container } = render(
      <DateInput
        {...defaultProps}
        name="departure"
        defaultValue="2030-04-15"
        valueFormat="YYYY-MM-DD"
        minDate="2030-04-10"
        maxDate="2030-04-20"
        required
      />
    );
    const input = screen.getByRole<HTMLInputElement>('textbox');
    const saved = container.querySelector('input[name="departure"]');
    await userEvent.clear(input);
    await userEvent.keyboard('2030-04-2');
    expect(input).not.toHaveAttribute('aria-invalid', 'true');
    await userEvent.keyboard('5');
    expect(input).toHaveValue('2030-04-25');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input.checkValidity()).toBe(true);
    expect(saved).toHaveValue('2030-04-15');

    await userEvent.keyboard('{Backspace}0');
    expect(input).not.toHaveAttribute('aria-invalid', 'true');
    expect(saved).toHaveValue('2030-04-20');
  });

  it('rechecks a complete draft when the bounds change without invoking a custom parser', async () => {
    const { rerender } = render(<DateInput {...defaultProps} maxDate="2030-04-20" />);
    const input = screen.getByRole('textbox');
    await userEvent.tab();
    await userEvent.keyboard('April 25, 2030');
    expect(input).toHaveAttribute('aria-invalid', 'true');

    rerender(<DateInput {...defaultProps} maxDate="2030-04-26" />);
    expect(input).not.toHaveAttribute('aria-invalid', 'true');
    rerender(<DateInput {...defaultProps} maxDate="2030-04-21" />);
    expect(input).toHaveAttribute('aria-invalid', 'true');

    const dateParser = jest.fn(() => '2030-04-25');
    rerender(<DateInput {...defaultProps} maxDate="2030-04-20" dateParser={dateParser} />);
    expect(input).not.toHaveAttribute('aria-invalid', 'true');
    expect(dateParser).not.toHaveBeenCalled();
    await userEvent.keyboard('{Backspace}');
    expect(dateParser).toHaveBeenCalledTimes(1);
    expect(input).not.toHaveAttribute('aria-invalid', 'true');
  });

  it('preserves a rejected draft on blur and consumer errors on correction', async () => {
    const props = {
      ...defaultProps,
      valueFormat: 'YYYY-MM-DD',
      maxDate: '2030-04-20',
      fixOnBlur: false,
    };
    const { rerender } = render(<DateInput {...props} />);
    const input = screen.getByRole('textbox');
    await userEvent.tab();
    await userEvent.keyboard('2030-04-25');
    await userEvent.tab();
    expect(input).toHaveValue('2030-04-25');
    expect(input).toHaveAttribute('aria-invalid', 'true');

    rerender(<DateInput {...props} attributes={{ input: { 'aria-invalid': false } }} />);
    expect(input).toHaveAttribute('aria-invalid', 'false');
    rerender(<DateInput {...props} error="Date unavailable" />);
    await userEvent.clear(input);
    await userEvent.keyboard('2030-04-16');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Date unavailable');
  });

  it('reverts typed date outside of minDate/maxDate on blur', async () => {
    const spy = jest.fn();
    const { container } = render(
      <DateInput
        {...defaultProps}
        defaultValue="2022-04-11"
        minDate="2022-04-01"
        maxDate="2022-04-30"
        valueFormat="YYYY-MM-DD"
        onChange={spy}
      />
    );

    await userEvent.clear(getInput(container));
    await userEvent.type(getInput(container), '2022-05-15');
    expect(getInput(container)).toHaveAttribute('aria-invalid', 'true');
    await userEvent.tab();
    expectValue(container, '2022-04-11');
    expect(getInput(container)).not.toHaveAttribute('aria-invalid', 'true');
    expect(spy).not.toHaveBeenCalledWith('2022-05-15');

    await userEvent.clear(getInput(container));
    await userEvent.type(getInput(container), '2022-03-15');
    expect(getInput(container)).toHaveAttribute('aria-invalid', 'true');
    await userEvent.tab();
    expectValue(container, '2022-04-11');
    expect(getInput(container)).not.toHaveAttribute('aria-invalid', 'true');
    expect(spy).not.toHaveBeenCalledWith('2022-03-15');

    await userEvent.clear(getInput(container));
    await userEvent.type(getInput(container), '2022-04-20');
    await userEvent.tab();
    expectValue(container, '2022-04-20');
    expect(spy).toHaveBeenLastCalledWith('2022-04-20');
  });

  it('keeps time part of typed value when withTime is set', async () => {
    const spy = jest.fn();
    const { container } = render(
      <DateInput
        {...defaultProps}
        withTime
        valueFormat="YYYY-MM-DD HH:mm:ss"
        onChange={spy}
        name="date"
      />
    );

    await userEvent.type(getInput(container), '2022-04-11 14:45:30');
    await userEvent.tab();
    expect(spy).toHaveBeenLastCalledWith('2022-04-11 14:45:30');
    expect(container.querySelector('input[type="hidden"]')).toHaveValue('2022-04-11 14:45:30');
    expectValue(container, '2022-04-11 14:45:30');
  });

  it('calls getDayProps once per day render and its onClick once per click', async () => {
    const onDayClick = jest.fn();
    const getDayProps = jest.fn(() => ({ onClick: onDayClick }));
    const { container } = render(
      <DateInput {...defaultProps} defaultValue="2022-04-11" getDayProps={getDayProps} />
    );
    await userEvent.click(getInput(container));
    getDayProps.mockClear();

    await userEvent.click(container.querySelectorAll('table button')[10]);
    expect(onDayClick).toHaveBeenCalledTimes(1);
    expect(getDayProps).not.toHaveBeenCalled();
  });

  it('keeps time part of the value when a day is picked and withTime is set (uncontrolled)', async () => {
    const spy = jest.fn();
    const { container } = render(
      <DateInput
        {...defaultProps}
        withTime
        valueFormat="YYYY-MM-DD HH:mm"
        defaultValue="2022-04-11 14:30:15"
        onChange={spy}
      />
    );

    await userEvent.click(getInput(container));
    await userEvent.click(screen.getByRole('button', { name: '20 April 2022' }));
    expect(spy).toHaveBeenLastCalledWith('2022-04-20 14:30:15');
    expectValue(container, '2022-04-20 14:30');

    await userEvent.click(getInput(container));
    await userEvent.click(screen.getByRole('button', { name: '20 April 2022' }));
    expect(spy).toHaveBeenLastCalledWith('2022-04-20 14:30:15');
    expectValue(container, '2022-04-20 14:30');
  });

  it('keeps time part of the value when a day is picked and withTime is set (controlled)', async () => {
    const spy = jest.fn();
    const { container } = render(
      <DateInput
        {...defaultProps}
        withTime
        valueFormat="YYYY-MM-DD HH:mm"
        value="2022-04-11 14:30:15"
        onChange={spy}
      />
    );

    await userEvent.click(getInput(container));
    await userEvent.click(screen.getByRole('button', { name: '20 April 2022' }));
    expect(spy).toHaveBeenLastCalledWith('2022-04-20 14:30:15');
  });

  it('calls onChange with time when withTime is set and value is empty', async () => {
    const spy = jest.fn();
    const { container } = render(
      <DateInput {...defaultProps} withTime defaultDate="2022-04-01" onChange={spy} />
    );

    await userEvent.click(getInput(container));
    await userEvent.click(screen.getByRole('button', { name: '20 April 2022' }));
    expect(spy).toHaveBeenLastCalledWith('2022-04-20 00:00:00');
  });

  it('has correct default __staticSelector', () => {
    const { container } = render(
      <DateInput
        {...defaultProps}
        popoverProps={{ opened: true, withinPortal: false, transitionProps: { duration: 0 } }}
      />
    );
    expect(container.querySelector('[data-dates-input]')).toHaveClass('mantine-DateInput-input');

    expect(container.querySelector('table button')!).toHaveClass('mantine-DateInput-day');
  });

  it('keeps days out of the tab order and does not steal focus from the input on click', async () => {
    const { container } = render(<DateInput {...defaultProps} defaultValue="2022-04-11" />);
    await userEvent.click(getInput(container));

    const days = container.querySelectorAll('table button');
    expect(days.length).toBeGreaterThan(0);
    days.forEach((day) => expect(day).toHaveAttribute('tabindex', '-1'));

    await userEvent.click(days[10]);
    expect(getInput(container)).toHaveFocus();
  });

  it.each(['set', 'reset'])('replaces focused partial text on a form %s', async (operation) => {
    let form!: UseFormReturnType<{ date: string | null }>;
    function Wrapper() {
      form = useForm({ initialValues: { date: null as string | null } });
      return <DateInput {...defaultProps} {...form.getInputProps('date')} fixOnBlur={false} />;
    }
    const { container } = render(<Wrapper />);
    await userEvent.type(getInput(container), 'partial');
    expectValue(container, 'partial');
    expect(form.getValues().date).toBeNull();
    if (operation === 'set') {
      act(() => form.setFieldValue('date', '2024-03-10'));
      expectValue(container, 'March 10, 2024');
    } else {
      act(() => form.reset());
      expectValue(container, '');
    }
    expect(getInput(container)).toHaveFocus();
  });

  describe('calendar month follows the resolved value', () => {
    const getLevelControl = () => screen.getByRole('button', { name: 'level-control' });

    it.each<FormMode>(['uncontrolled', 'controlled'])(
      'shows the month of the reset value after form.reset() in %s form mode',
      async (mode) => {
        let form!: UseFormReturnType<{ date: string | null }>;

        function Wrapper() {
          form = useForm({ mode, initialValues: { date: '2024-01-15' as string | null } });
          return <DateInput {...defaultProps} {...form.getInputProps('date')} />;
        }

        const { container } = render(<Wrapper />);
        await userEvent.tab();
        expect(getLevelControl()).toHaveTextContent('January 2024');

        await userEvent.clear(getInput(container));
        await userEvent.type(getInput(container), 'March 10, 2024');
        expect(form.getValues().date).toBe('2024-03-10');
        expect(getLevelControl()).toHaveTextContent('March 2024');
        await userEvent.tab();

        act(() => form.reset());
        expectValue(container, 'January 15, 2024');
        act(() => (getInput(container) as HTMLInputElement).focus());
        expect(getLevelControl()).toHaveTextContent('January 2024');
      }
    );

    it('keeps month sync unchanged for non-form controlled and uncontrolled callers', async () => {
      function Controlled() {
        const [value, setValue] = useState<string | null>('2024-01-15');
        return (
          <>
            <DateInput {...defaultProps} value={value} onChange={setValue} />
            <button type="button" onClick={() => setValue('2024-01-15')}>
              reset
            </button>
          </>
        );
      }

      const { container, unmount } = render(<Controlled />);
      await userEvent.tab();
      await userEvent.clear(getInput(container));
      await userEvent.type(getInput(container), 'March 10, 2024');
      expect(getLevelControl()).toHaveTextContent('March 2024');
      await userEvent.click(screen.getByRole('button', { name: 'reset' }));
      act(() => (getInput(container) as HTMLInputElement).focus());
      expect(getLevelControl()).toHaveTextContent('January 2024');
      unmount();

      const uncontrolled = render(<DateInput {...defaultProps} defaultValue="2024-01-15" />);
      await userEvent.tab();
      await userEvent.clear(getInput(uncontrolled.container));
      await userEvent.type(getInput(uncontrolled.container), 'March 10, 2024');
      expect(getLevelControl()).toHaveTextContent('March 2024');
    });
  });
});
