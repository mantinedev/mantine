import { act, fireEvent, waitFor, within } from '@testing-library/react';
import { createPortal } from 'react-dom';
import { render, screen, userEvent } from '@mantine-tests/core';
import { datesTests } from '@mantine-tests/dates';
import { DatePickerInput } from '../DatePickerInput';
import { DateTimePicker } from '../DateTimePicker';
import { MonthPickerInput } from '../MonthPickerInput';
import { QuarterPickerInput } from '../QuarterPickerInput';
import { WeekPickerInput } from '../WeekPickerInput';
import { YearPickerInput } from '../YearPickerInput';
import { PickerInputBase, PickerInputBaseProps } from './PickerInputBase';

const noop = () => {};

const defaultProps: PickerInputBaseProps = {
  dropdownOpened: false,
  dropdownType: 'popover',
  dropdownHandlers: { open: noop, close: noop, toggle: noop, set: noop },
  formattedValue: 'test-value',
  __staticSelector: 'PickerInputBase',
  children: 'test-children',
  modalProps: { withinPortal: false, transitionProps: { duration: 0 } },
  popoverProps: { transitionProps: { duration: 0 }, withinPortal: false },
  onClear: noop,
  shouldClear: true,
  type: 'default',
  value: null,
};

describe('@mantine/dates/PickerInputBase', () => {
  it('opens a popover when dropdownType is omitted', () => {
    render(<PickerInputBase {...defaultProps} dropdownType={undefined} dropdownOpened />);
    expect(screen.getByRole('dialog')).toHaveTextContent('test-children');
  });

  it.each(['modal', 'drawer', 'popover'] as const)(
    'excludes the closing %s from navigation and restores it on rapid reopen',
    async (dropdownType) => {
      const props = {
        transitionProps: { duration: 200 },
        attributes: { overlay: { 'data-testid': 'backdrop' } },
      };
      const picker = (dropdownOpened: boolean) => (
        <PickerInputBase
          {...defaultProps}
          dropdownType={dropdownType}
          dropdownOpened={dropdownOpened}
          modalProps={props}
          drawerProps={{ transitionProps: props.transitionProps }}
          popoverProps={{ ...props, hideDetached: false, withOverlay: dropdownType === 'popover' }}
        >
          <button type="button">Choose day</button>
        </PickerInputBase>
      );
      const advance = (ms: number) =>
        act(async () => {
          jest.advanceTimersByTime(ms);
        });

      jest.useFakeTimers();
      try {
        const { rerender } = render(
          picker(false),
          { components: { Drawer: { defaultProps: { attributes: props.attributes } } } },
          { env: 'default' }
        );
        const trigger = screen.getByRole('button');
        rerender(picker(true));
        await advance(300);
        const dialog = screen.getByRole('dialog');
        expect(dialog.closest('[inert]')).toBeNull();

        rerender(picker(false));
        expect(trigger).toHaveAttribute('aria-expanded', 'false');
        expect(dialog.closest('[inert]')).toBeInTheDocument();
        await advance(50);
        expect(dialog).toBeInTheDocument();
        expect(dialog.closest('[inert]')).toBeInTheDocument();
        expect(screen.getByTestId('backdrop').closest('[inert]')).toBeNull();

        rerender(picker(true));
        expect(screen.getByRole('dialog').closest('[inert]')).toBeNull();
        await advance(300);
        const day = screen.getByRole('button', { name: 'Choose day' });
        expect(day).toBeVisible();
        expect(day.closest('[inert]')).toBeNull();
      } finally {
        jest.useRealTimers();
      }
    }
  );

  it('names the drawer from the trigger unless the drawer has its own name', () => {
    const { rerender } = render(
      <PickerInputBase {...defaultProps} label="Trip" dropdownType="drawer" dropdownOpened />
    );
    expect(screen.getByRole('dialog')).toHaveAccessibleName(/Trip/);
    rerender(
      <PickerInputBase
        {...defaultProps}
        label="Trip"
        dropdownType="drawer"
        dropdownOpened
        drawerProps={{ 'aria-label': 'Calendar' }}
      />
    );
    expect(screen.getByRole('dialog')).toHaveAccessibleName('Calendar');
  });

  datesTests.itSupportsClearableProps({ component: PickerInputBase, props: defaultProps });

  it('supports __staticSelector', () => {
    const { container } = render(
      <PickerInputBase {...defaultProps} __staticSelector="TestStaticSelector" />
    );
    expect(container.querySelector('*:not(style)')).toHaveClass('mantine-TestStaticSelector-root');
    expect(screen.getByText('test-value')).toHaveClass('mantine-TestStaticSelector-input');
  });

  it('changes between Popover and Modal based on dropdownType prop', () => {
    const { rerender, container } = render(
      <PickerInputBase {...defaultProps} dropdownOpened dropdownType="popover" />
    );

    expect(container.querySelector('.mantine-Popover-dropdown')).toBeInTheDocument();
    expect(container.querySelector('.mantine-Modal-content')).not.toBeInTheDocument();
    expect(screen.getByText('test-children')).toBeInTheDocument();

    rerender(<PickerInputBase {...defaultProps} dropdownOpened dropdownType="modal" />);
    expect(container.querySelector('.mantine-Popover-dropdown')).not.toBeInTheDocument();
    expect(container.querySelector('.mantine-Modal-content')).toBeInTheDocument();
    expect(screen.getByText('test-children')).toBeInTheDocument();
  });

  it('labels the dropdown with the input label', () => {
    render(<PickerInputBase {...defaultProps} label="test-label" dropdownOpened />);
    expect(screen.getByRole('dialog', { name: 'test-label' })).toBeInTheDocument();
  });

  it('labels the dropdown with the input label when id is set', () => {
    render(<PickerInputBase {...defaultProps} id="test-id" label="test-label" dropdownOpened />);
    expect(screen.getByRole('button', { name: 'test-label' })).toHaveAttribute('id', 'test-id');
    expect(screen.getByRole('dialog', { name: 'test-label' })).toBeInTheDocument();
  });

  it('passes the accessible name and description to a custom picker root', () => {
    render(
      <PickerInputBase
        {...defaultProps}
        aria-label="Birth date"
        formattedValue="April 12"
        description="Local date"
        renderRoot={(props) => <button type="button" {...props} data-custom-root />}
      />
    );
    const button = screen.getByRole('button', { name: 'Birth date' });
    expect(button).toHaveAttribute('data-custom-root');
    expect(button).toHaveAccessibleDescription('April 12 Local date');
    expect(button).not.toHaveAttribute('ariaprops');
    expect(button).not.toHaveAttribute('valueid');
  });

  it.each(['modal', 'drawer'] as const)(
    'respects the %s content name from attributes',
    (dropdownType) => {
      const props = { attributes: { content: { 'aria-label': 'Calendar' } } };
      render(
        <PickerInputBase
          {...defaultProps}
          label="Birth date"
          dropdownType={dropdownType}
          dropdownOpened
          modalProps={props}
          drawerProps={props}
        />
      );
      expect(screen.getByRole('dialog')).toHaveAccessibleName('Calendar');
    }
  );

  it.each(['modal', 'drawer'] as const)(
    'uses the %s content label reference from attributes',
    (dropdownType) => {
      const props = { attributes: { content: { 'aria-labelledby': 'calendar-title' } } };
      render(
        <PickerInputBase
          {...defaultProps}
          label="Birth date"
          dropdownType={dropdownType}
          dropdownOpened
          modalProps={props}
          drawerProps={props}
        >
          <h2 id="calendar-title">Choose a day</h2>
        </PickerInputBase>
      );
      expect(screen.getByRole('dialog')).toHaveAccessibleName('Choose a day');
    }
  );

  it('describes the named button with the displayed value and rendered messages', () => {
    const props = {
      ...defaultProps,
      id: 'deadline',
      label: 'Échéance',
      placeholder: 'Choisir une date',
      description: 'Heure locale',
      descriptionProps: { id: 'hint' },
      errorProps: { id: 'problem' },
      'aria-describedby': 'note',
    };
    const { rerender } = render(
      <>
        <span id="note">Paris</span>
        <PickerInputBase {...props} error="Date incorrecte" formattedValue="28 février" />
      </>
    );
    const trigger = screen.getByRole('button', { name: 'Échéance' });
    expect(trigger).toHaveAccessibleDescription('28 février Date incorrecte Heure locale Paris');
    expect(trigger).toHaveAttribute('aria-invalid', 'true');

    rerender(
      <>
        <span id="note">Paris</span>
        <PickerInputBase
          {...props}
          formattedValue={null}
          inputWrapperOrder={['input', 'label']}
          readOnly
        />
      </>
    );
    expect(trigger).toHaveAccessibleName('Échéance');
    expect(trigger).toHaveAccessibleDescription('Choisir une date Paris');
    expect(trigger).toHaveAttribute('aria-disabled', 'true');
    expect(trigger).not.toHaveAttribute('aria-haspopup');
  });

  it.each(['popover', 'modal', 'drawer'] as const)(
    'uses an external field label directly for the %s dialog',
    (dropdownType) => {
      render(
        <>
          <span id="task">Schedule visit</span>
          <PickerInputBase
            {...defaultProps}
            aria-labelledby="task"
            dropdownType={dropdownType}
            dropdownOpened
          />
        </>
      );
      const trigger = screen.getByRole('button', { name: 'Schedule visit' });
      expect(trigger).toHaveAccessibleDescription('test-value');
      expect(screen.getByRole('dialog')).toHaveAccessibleName('Schedule visit');
    }
  );

  it('names an untitled modal without overriding an explicit dialog name', () => {
    const props = {
      ...defaultProps,
      dropdownType: 'modal' as const,
      label: 'Trip',
      dropdownOpened: true,
    };
    const { rerender } = render(<PickerInputBase {...props} />);
    expect(screen.getByRole('dialog')).toHaveAccessibleName('Trip');
    rerender(<PickerInputBase {...props} modalProps={{ 'aria-label': 'Reisedaten' }} />);
    expect(screen.getByRole('dialog')).toHaveAccessibleName('Reisedaten');
  });

  it.each(['popover', 'modal', 'drawer'] as const)(
    'links the focused pills field to its %s without changing the input id',
    async (dropdownType) => {
      render(
        <DatePickerInput
          type="multiple"
          valueDisplay="pills"
          defaultValue={['2024-05-14']}
          id="practices"
          label="Practices"
          labelProps={{ id: 'practice-label' }}
          description="Local time"
          error="Pick two dates"
          dropdownType={dropdownType}
          popoverProps={{ ...defaultProps.popoverProps, id: 'calendar' }}
          modalProps={{ ...defaultProps.modalProps, id: 'schedule' }}
          drawerProps={{ withinPortal: false, transitionProps: { duration: 0 }, id: 'schedule' }}
        />
      );
      const field = screen.getByRole('textbox', { name: 'Practices' });
      expect(field).toHaveAttribute('id', 'practices');
      expect(field).toHaveAccessibleDescription('Pick two dates Local time');
      expect(field).toHaveAttribute('aria-invalid', 'true');
      expect(field).toHaveAttribute('aria-haspopup', 'dialog');
      expect(field).not.toHaveAttribute('aria-expanded');
      expect(field).not.toHaveAttribute('aria-controls');
      field.focus();
      await userEvent.keyboard('{ArrowDown}');
      const dialog = await screen.findByRole('dialog', { name: 'Practices' });
      const controlled = document.getElementById(field.getAttribute('aria-controls')!);
      expect(controlled?.closest('[role="dialog"]')).toBe(dialog);
      expect(field).not.toHaveAttribute('aria-expanded');
      expect(
        field.parentElement?.closest('[aria-controls], [aria-haspopup], [aria-expanded]')
      ).toBeNull();
      screen.getByRole('button', { name: '14 May 2024' }).focus();
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(field).toHaveFocus());
      expect(field).not.toHaveAttribute('aria-controls');
      await userEvent.keyboard('{Backspace}');
      expect(screen.queryByText('May 14, 2024')).not.toBeInTheDocument();
      expect(field).toHaveFocus();
    }
  );

  it('refreshes the description references when read-only years change without changing count', () => {
    const picker = (value: string[]) => (
      <YearPickerInput
        label="Published years"
        value={value}
        name="years"
        type="multiple"
        valueDisplay="pills"
        sortDates={false}
        attributes={{ pill: { id: 'first-year', 'data-testid': 'year' } }}
        readOnly
      />
    );
    const initial = ['2024-01-01', '2025-01-01'];
    const { container, rerender } = render(picker(initial));
    const field = screen.getByRole('textbox', { name: 'Published years' });
    field.focus();
    for (const years of [
      [...initial].reverse(),
      initial,
      ['2031-01-01', '2032-01-01'],
      ['2033-01-01', '2032-01-01'],
    ]) {
      const before = field.getAttribute('aria-describedby');
      rerender(picker(years));
      const [first, second] = screen.getAllByTestId('year');
      expect(first).toHaveAttribute('id', 'first-year');
      const references = `first-year ${second.id}`;
      expect(references).not.toBe(before);
      expect(field).toHaveAttribute('aria-describedby', references);
      expect(field).toHaveAccessibleDescription(years.map((year) => year.slice(0, 4)).join(' '));
      expect(container.querySelector('[name="years"]')).toHaveValue(years.join(', '));
      rerender(picker([...years]));
      expect(field).toHaveAttribute('aria-describedby', references);
      expect(field).toHaveFocus();
    }
  });

  it('refreshes the description of a single read-only year without replacing the caller id', () => {
    const picker = (year: string, id = 'approved-year') => (
      <YearPickerInput
        label="Published years"
        name="years"
        type="multiple"
        valueDisplay="pills"
        value={[`${year}-01-01`]}
        attributes={{ pill: { id, 'data-testid': 'year' } }}
        readOnly
      />
    );
    const { container, rerender } = render(picker('2024'));
    const field = screen.getByRole('textbox', { name: 'Published years' });
    field.focus();
    expect(field).toHaveAttribute('aria-describedby', 'approved-year');

    const references = new Set(['approved-year']);
    for (const year of ['2031', '2024']) {
      rerender(picker(year));
      const label = screen.getByText(year);
      expect(screen.getByTestId('year')).toHaveAttribute('id', 'approved-year');
      expect(screen.getByTestId('year')).toContainElement(label);
      expect(label.id).not.toBe('');
      expect(references.has(label.id)).toBe(false);
      references.add(label.id);
      expect(field).toHaveAttribute('aria-describedby', label.id);
      expect(field).toHaveAccessibleDescription(year);
      expect(field).toHaveFocus();
      expect(container.querySelector('[name="years"]')).toHaveValue(`${year}-01-01`);
      const reference = label.id;
      rerender(picker(year));
      expect(field).toHaveAttribute('aria-describedby', reference);
    }

    rerender(picker('2024', 'another-year'));
    expect(field).toHaveAttribute('aria-describedby', 'another-year');
    expect(screen.getByText('2024')).not.toHaveAttribute('id');
  });

  it('keeps ordered help and nested attributes when refreshing a pill description', () => {
    const picker = (year: string) => (
      <>
        <span id="policy">Final</span>
        <span id="zone">UTC</span>
        <YearPickerInput
          id="published"
          label="Published years"
          aria-describedby="zone"
          description="Local dates"
          type="multiple"
          valueDisplay="pills"
          value={[`${year}-01-01`]}
          attributes={{
            pillsList: { id: 'published-pill-0-r1' },
            pill: {
              id: 'approved-year',
              attributes: {
                root: { 'data-root-note': 'kept' },
                label: { lang: 'en' },
              },
            },
            inputField: { 'aria-describedby': 'policy zone' },
          }}
          readOnly
        />
      </>
    );
    const { rerender } = render(picker('2024'));
    const field = screen.getByRole('textbox', { name: 'Published years' });
    rerender(picker('2031'));
    const label = screen.getByText('2031');
    expect(label.parentElement).toHaveAttribute('id', 'approved-year');
    expect(label.parentElement).toHaveAttribute('data-root-note', 'kept');
    expect(label).toHaveAttribute('lang', 'en');
    expect(document.getElementById(label.id)).toBe(label);
    expect(field).toHaveAttribute(
      'aria-describedby',
      `published-description ${label.id} policy zone`
    );
    expect(field).toHaveAccessibleDescription('Local dates 2031 Final UTC');
  });

  it.each([
    { pill: { 'aria-label': 'Final year' } },
    { pill: { attributes: { label: { id: 'custom-label' } } } },
    { inputField: { 'aria-describedby': 'approved-year' } },
  ])('respects caller-owned pill descriptions with %o', ({ pill, inputField }) => {
    const picker = (year: string) => (
      <YearPickerInput
        label="Published years"
        type="multiple"
        valueDisplay="pills"
        value={[`${year}-01-01`]}
        attributes={{ pill: { id: 'approved-year', ...pill }, inputField }}
        readOnly
      />
    );
    const { rerender } = render(picker('2024'));
    rerender(picker('2031'));
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-describedby', 'approved-year');
    expect(screen.getByText('2031').id).toBe(pill?.attributes?.label.id ?? '');
  });

  it('preserves the themed pill label without resolving defaults twice', () => {
    const defaults = jest.fn(() => ({ attributes: { label: { id: 'themed-label' } } }));
    const picker = (year: string) => (
      <YearPickerInput
        label="Published years"
        type="multiple"
        valueDisplay="pills"
        value={[`${year}-01-01`]}
        attributes={{ pill: { id: 'approved-year' } }}
        readOnly
      />
    );
    const { rerender } = render(picker('2024'), {
      components: { Pill: { defaultProps: defaults } },
    });
    defaults.mockClear();
    rerender(picker('2031'));
    expect(defaults).toHaveBeenCalledTimes(1);
    expect(screen.getByText('2031')).toHaveAttribute('id', 'themed-label');
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-describedby', 'approved-year');
  });

  it.each([
    { pill: { className: 'published' }, components: {} },
    { pill: {}, components: { Pill: { defaultProps: { radius: 'sm' } } } },
    { pill: {}, components: { PillsInputField: { defaultProps: { size: 'sm' } } } },
  ])('refreshes the year description with presentation props %o', ({ pill, components }) => {
    const picker = (year: string) => (
      <YearPickerInput
        label="Published years"
        type="multiple"
        valueDisplay="pills"
        value={[`${year}-01-01`]}
        attributes={{ pill: { id: 'approved-year', ...pill } }}
        readOnly
      />
    );
    const { rerender } = render(picker('2024'), { components });
    rerender(picker('2031'));
    const label = screen.getByText('2031');
    expect(label.parentElement).toHaveAttribute('id', 'approved-year');
    expect(label.id).not.toBe('');
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-describedby', label.id);
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('2031');
  });

  it('preserves authored pill field names and descriptions when the label is omitted', () => {
    render(
      <>
        <span id="hint">Local time</span>
        <PickerInputBase
          {...defaultProps}
          type="multiple"
          valueDisplay="pills"
          label="Hidden"
          inputWrapperOrder={['input', 'error']}
          aria-label="Fechas"
          aria-describedby="hint"
          error="Required"
          dropdownOpened
        />
      </>
    );
    const field = screen.getByRole('textbox', { name: 'Fechas' });
    expect(field).toHaveAccessibleDescription(/Required/);
    expect(field).toHaveAccessibleDescription(/Local time/);
    expect(screen.getByRole('dialog')).toHaveAccessibleName('Fechas');
  });

  it('omits automatic popup semantics when Popover roles are disabled', () => {
    const { container } = render(
      <PickerInputBase
        {...defaultProps}
        type="multiple"
        valueDisplay="pills"
        label="Dates"
        popoverProps={{ ...defaultProps.popoverProps, withRoles: false }}
        dropdownOpened
      />
    );
    expect(screen.getByRole('textbox', { name: 'Dates' })).not.toHaveAttribute('aria-haspopup');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(container.querySelector('[data-dates-dropdown]')).not.toHaveAttribute('aria-modal');
  });

  it('keeps an explicit popover name instead of the trigger fallback', () => {
    render(
      <PickerInputBase
        {...defaultProps}
        label="Trip"
        popoverProps={{
          ...defaultProps.popoverProps,
          attributes: { dropdown: { 'aria-label': 'Reisedaten' } },
        }}
        dropdownOpened
      />
    );
    expect(screen.getByRole('dialog')).toHaveAccessibleName('Reisedaten');
  });

  it.each(['popover', 'modal', 'drawer'] as const)(
    'opens the %s on mouse press and fires onClick once on release',
    async (dropdownType) => {
      const user = userEvent.setup();
      const onClick = jest.fn();
      render(<MonthPickerInput dropdownType={dropdownType} label="Month" onClick={onClick} />);
      const trigger = screen.getByRole('button', { name: 'Month' });

      await user.pointer({ target: trigger, keys: '[MouseLeft>]' });
      expect(screen.getByRole('dialog')).toBeVisible();
      expect(onClick).not.toHaveBeenCalled();
      await user.pointer('[/MouseLeft]');
      expect(screen.getByRole('dialog')).toBeVisible();
      expect(onClick).toHaveBeenCalledTimes(1);
    }
  );

  it('toggles only once when the picker is inside a closed shadow root', async () => {
    const { container, rerender } = render(<div />);
    const root = container.attachShadow({ mode: 'closed' });
    const mount = root.appendChild(document.createElement('div'));
    rerender(createPortal(<MonthPickerInput label="Month" />, mount));
    const trigger = within(mount).getByRole('button');
    const pointer = (type: string) =>
      Object.assign(new MouseEvent(type, { bubbles: true, composed: true }), {
        pointerType: 'mouse',
        pointerId: 1,
      });
    fireEvent(trigger, pointer('pointerdown'));
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    fireEvent(trigger, pointer('pointerup'));
    await act(async () => {
      fireEvent.click(trigger, { detail: 1 });
    });
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });

  it('restores the previous state if onClick prevents the mouse toggle', async () => {
    const user = userEvent.setup();
    const preventClick = (event: React.MouseEvent) => event.preventDefault();
    const { rerender } = render(<MonthPickerInput onClick={preventClick} />);
    const trigger = screen.getByRole('button');
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    rerender(<MonthPickerInput />);
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    rerender(<MonthPickerInput onClick={preventClick} />);
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });

  it('opens on a pills press but not on a remove button press', async () => {
    const user = userEvent.setup();
    render(<DatePickerInput type="multiple" valueDisplay="pills" defaultValue={['2024-05-14']} />);
    await user.click(screen.getByLabelText('Remove May 14, 2024'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    const field = screen.getByRole('textbox');
    await user.pointer({ target: field, keys: '[MouseLeft>]' });
    expect(screen.getByRole('dialog')).toBeVisible();
    await user.pointer('[/MouseLeft]');
    expect(screen.getByRole('dialog')).toBeVisible();
  });

  it('waits for a touch tap and respects prevented mouse presses', async () => {
    const user = userEvent.setup();
    render(
      <MonthPickerInput
        onPointerDown={(event) => event.pointerType === 'mouse' && event.preventDefault()}
      />
    );
    const trigger = screen.getByRole('button');
    await user.click(trigger);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.pointer({ target: trigger, keys: '[TouchA>]' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.pointer('[/TouchA]');
    expect(screen.getByRole('dialog')).toBeVisible();
  });

  it('displays placeholder if formattedValue is not provided', () => {
    const { rerender } = render(
      <PickerInputBase {...defaultProps} formattedValue={null} placeholder="test-placeholder" />
    );

    expect(screen.getByText('test-placeholder')).toBeInTheDocument();
    rerender(
      <PickerInputBase
        {...defaultProps}
        formattedValue="test-value"
        placeholder="test-placeholder"
      />
    );
    expect(screen.getByText('test-value')).toBeInTheDocument();
    expect(screen.queryAllByText('test-placeholder')).toHaveLength(0);
  });

  it('renders clear button if both clearable and shouldClear props are set', () => {
    const { rerender } = render(
      <PickerInputBase
        {...defaultProps}
        clearable
        shouldClear
        clearButtonProps={{ 'aria-label': 'test-clear' }}
      />
    );

    expect(screen.getByLabelText('test-clear')).toBeInTheDocument();

    rerender(
      <PickerInputBase
        {...defaultProps}
        clearable={false}
        shouldClear
        clearButtonProps={{ 'aria-label': 'test-clear' }}
      />
    );

    expect(screen.queryAllByLabelText('test-clear')).toHaveLength(0);

    rerender(
      <PickerInputBase
        {...defaultProps}
        clearable
        shouldClear={false}
        clearButtonProps={{ 'aria-label': 'test-clear' }}
      />
    );

    expect(screen.queryAllByLabelText('test-clear')).toHaveLength(0);
  });

  it('calls onClear when clear button is clicked', async () => {
    const spy = jest.fn();

    render(
      <PickerInputBase
        {...defaultProps}
        clearable
        shouldClear
        onClear={spy}
        clearButtonProps={{ 'aria-label': 'test-clear' }}
      />
    );

    await userEvent.click(screen.getByLabelText('test-clear'));
    expect(spy).toHaveBeenCalled();
  });

  it('returns focus to the updated DateTimePicker button after a keyboard clear', async () => {
    render(
      <DateTimePicker
        label="Appointment"
        description="Local time"
        defaultValue="2024-04-11 14:30:35"
        valueFormat="D MMM YYYY HH:mm:ss"
        placeholder="Choose a slot"
        clearable
        clearButtonProps={{ 'aria-label': 'Clear appointment' }}
      />
    );
    const trigger = screen.getByRole('button', { name: 'Appointment' });
    expect(trigger).toHaveAccessibleDescription('11 Apr 2024 14:30:35 Local time');
    screen.getByRole('button', { name: 'Clear appointment' }).focus();
    await userEvent.keyboard('{Enter}');
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAccessibleDescription('Choose a slot Local time');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('returns focus to the pills field when Space clears all dates', async () => {
    render(
      <DatePickerInput
        label="Practices"
        type="multiple"
        valueDisplay="pills"
        defaultValue={['2024-05-14']}
        clearable
        clearButtonProps={{ 'aria-label': 'Clear dates' }}
      />
    );
    screen.getByRole('button', { name: 'Clear dates' }).focus();
    await userEvent.keyboard(' ');
    expect(screen.queryByRole('button', { name: 'Clear dates' })).not.toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Practices' })).toHaveFocus();
  });

  it.each([false, true])(
    'restores focus on deferred clear only if the user has not moved away (moved: %s)',
    async (moved) => {
      const onChange = jest.fn();
      const picker = (value: string | null) => (
        <>
          <DatePickerInput
            label="Visit"
            value={value}
            onChange={onChange}
            clearable
            clearButtonProps={{ 'aria-label': 'Clear visit' }}
          />
          <button type="button">Continue</button>
        </>
      );
      const { rerender } = render(picker('2024-05-14'));
      const trigger = screen.getByRole('button', { name: 'Visit' });
      const clear = screen.getByRole('button', { name: 'Clear visit' });
      const next = screen.getByRole('button', { name: 'Continue' });
      clear.focus();
      await userEvent.keyboard('{Enter}');
      expect(onChange).toHaveBeenCalledWith(null);
      expect(clear).toHaveFocus();
      if (moved) {
        await userEvent.tab();
      }
      expect(moved ? next : clear).toHaveFocus();
      rerender(picker(null));
      expect(clear).not.toBeInTheDocument();
      expect(moved ? next : trigger).toHaveFocus();
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    }
  );

  it('restores trigger focus after a non-pointer press without a popup keydown', async () => {
    render(
      <DatePickerInput
        label="Visit"
        placeholder="No visit"
        defaultValue="2024-04-15"
        dropdownType="popover"
        popoverProps={defaultProps.popoverProps}
        allowDeselect
      />
    );
    const trigger = screen.getByRole('button', { name: 'Visit' });
    await userEvent.click(trigger);
    const selected = screen.getByRole('button', { name: '15 April 2024' });
    selected.focus();
    fireEvent.click(selected, { detail: 0 });
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAccessibleDescription('No visit');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('does not render clear button when input is disabled or read only', () => {
    const { rerender } = render(
      <PickerInputBase
        {...defaultProps}
        clearable
        shouldClear
        disabled
        clearButtonProps={{ 'aria-label': 'test-clear' }}
      />
    );
    expect(screen.queryByLabelText('test-clear')).not.toBeInTheDocument();

    rerender(
      <PickerInputBase
        {...defaultProps}
        clearable
        shouldClear
        readOnly
        clearButtonProps={{ 'aria-label': 'test-clear' }}
      />
    );
    expect(screen.queryByLabelText('test-clear')).not.toBeInTheDocument();
  });

  it('sets data-read-only and does not render dropdown when read only', () => {
    const { container, rerender } = render(
      <PickerInputBase {...defaultProps} dropdownOpened readOnly />
    );
    expect(screen.getByText('test-value')).toHaveAttribute('data-read-only');
    expect(container.querySelector('.mantine-Popover-dropdown')).not.toBeInTheDocument();

    rerender(<PickerInputBase {...defaultProps} dropdownOpened dropdownType="modal" readOnly />);
    expect(container.querySelector('.mantine-Modal-content')).not.toBeInTheDocument();
  });

  it('does not open dropdown when picker input is disabled or read only', async () => {
    const { rerender } = render(
      <DatePickerInput disabled popoverProps={{ withinPortal: false }} />
    );
    await userEvent.click(screen.getByRole('button'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    rerender(<DatePickerInput readOnly popoverProps={{ withinPortal: false }} />);
    await userEvent.click(screen.getByRole('button'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button')).toHaveAttribute('data-read-only');
  });

  it('does not reference popover dropdown from the trigger in modal mode', () => {
    const { rerender } = render(<PickerInputBase {...defaultProps} dropdownType="modal" />);
    const trigger = screen.getByText('test-value');
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    rerender(<PickerInputBase {...defaultProps} dropdownType="modal" dropdownOpened />);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const controlled = document.getElementById(trigger.getAttribute('aria-controls')!);
    expect(controlled).toHaveTextContent('test-children');
    expect(controlled!.closest('[data-dates-modal]')).not.toBeNull();
  });

  it('labels popover dropdown with the trigger and marks it as modal', () => {
    render(<PickerInputBase {...defaultProps} dropdownOpened label="Pick date" />);
    const dialog = screen.getByRole('dialog');
    const trigger = screen.getByRole('button', { name: 'Pick date' });
    expect(dialog).toHaveAttribute('aria-labelledby', trigger.id);
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('dialog', { name: 'Pick date' })).toBe(dialog);
  });

  it('references popover dropdown from the trigger in popover mode', () => {
    const { container } = render(<PickerInputBase {...defaultProps} dropdownOpened />);
    const trigger = screen.getByText('test-value');
    const dropdown = container.querySelector('.mantine-Popover-dropdown')!;
    expect(trigger).toHaveAttribute('aria-controls', dropdown.id);
  });

  it.each([
    ['DatePickerInput', DatePickerInput],
    ['MonthPickerInput', MonthPickerInput],
    ['YearPickerInput', YearPickerInput],
    ['WeekPickerInput', WeekPickerInput],
    ['QuarterPickerInput', QuarterPickerInput],
    ['DateTimePicker', DateTimePicker],
  ] as [string, any][])(
    '%s does not call onDateChange when the dropdown reopens on the displayed date',
    async (_, Component) => {
      const onDateChange = jest.fn();
      const { unmount } = render(
        <Component
          label="picker"
          defaultValue="2024-05-06"
          onDateChange={onDateChange}
          popoverProps={{ withinPortal: false, transitionProps: { duration: 0 } }}
        />
      );

      await userEvent.click(screen.getByLabelText('picker'));
      await userEvent.click(screen.getByLabelText('picker'));
      await userEvent.click(screen.getByLabelText('picker'));
      expect(onDateChange).not.toHaveBeenCalled();
      unmount();

      render(
        <Component
          label="picker"
          onDateChange={onDateChange}
          popoverProps={{ withinPortal: false, transitionProps: { duration: 0 } }}
        />
      );

      await userEvent.click(screen.getByLabelText('picker'));
      await userEvent.click(screen.getByLabelText('picker'));
      await userEvent.click(screen.getByLabelText('picker'));
      expect(onDateChange).toHaveBeenCalledTimes(1);
    }
  );
});
