import { createRef, useState } from 'react';
import { act, fireEvent } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import {
  externalInputFill,
  inputDefaultProps,
  inputStylesApiSelectors,
  render,
  renderWithAct,
  screen,
  tests,
  userEvent,
} from '@mantine-tests/core';
import { DirectionProvider } from '../../core';
import { useCombobox } from '../Combobox';
import { Popover } from '../Popover';
import { Cascader, CascaderOption, CascaderProps, CascaderStylesNames } from './Cascader';

const data: CascaderOption[] = [
  {
    value: 'asia',
    label: 'Asia',
    children: [
      {
        value: 'jp',
        label: 'Japan',
        children: [
          { value: 'tokyo', label: 'Tokyo' },
          { value: 'osaka', label: 'Osaka' },
        ],
      },
      {
        value: 'kr',
        label: 'South Korea',
        children: [{ value: 'seoul', label: 'Seoul' }],
      },
    ],
  },
  {
    value: 'europe',
    label: 'Europe',
    children: [
      {
        value: 'fr',
        label: 'France',
        children: [
          { value: 'paris', label: 'Paris' },
          { value: 'lyon', label: 'Lyon' },
        ],
      },
      {
        value: 'de',
        label: 'Germany',
        disabled: true,
        children: [{ value: 'berlin', label: 'Berlin' }],
      },
    ],
  },
];

const defaultProps: CascaderProps = {
  ...inputDefaultProps,
  data,
};

function mockRect(
  element: Element,
  rect: { left: number; top: number; right: number; bottom: number }
) {
  element.getBoundingClientRect = () =>
    ({
      ...rect,
      x: rect.left,
      y: rect.top,
      width: rect.right - rect.left,
      height: rect.bottom - rect.top,
      toJSON: () => ({}),
    }) as DOMRect;
}

function getColumns() {
  return Array.from(document.querySelectorAll<HTMLElement>('.mantine-Cascader-column'));
}

function getColumnsList() {
  return document.querySelector<HTMLElement>('.mantine-Cascader-columnsList')!;
}

function leaveOption(name: string, coords?: { clientX: number; clientY: number }) {
  fireEvent.mouseOut(screen.getByRole('option', { name }), {
    ...coords,
    relatedTarget: getColumnsList(),
  });
}

function armSafeArea() {
  const asia = screen.getByRole('option', { name: 'Asia' });
  mockRect(asia, { left: 0, top: 0, right: 200, bottom: 30 });
  mockRect(getColumns()[1], { left: 200, top: 0, right: 400, bottom: 300 });
  leaveOption('Asia', { clientX: 195, clientY: 15 });
}

describe('@mantine/core/Cascader', () => {
  tests.axe([
    <Cascader aria-label="test-label" data={data} key="1" />,
    <Cascader label="test-label" data={data} key="2" />,
    <Cascader label="test-label" error data={data} key="3" />,
    <Cascader label="test-label" error="test-error" id="test" data={data} key="4" />,
    <Cascader label="test-label" description="test-description" data={data} key="5" />,
  ]);

  tests.itSupportsSystemProps<CascaderProps, CascaderStylesNames>({
    component: Cascader,
    props: defaultProps,
    displayName: '@mantine/core/Cascader',
    stylesApiSelectors: [...inputStylesApiSelectors],
  });

  tests.itSupportsInputProps<CascaderProps>({
    component: Cascader,
    props: defaultProps,
    selector: 'input',
  });

  tests.itSupportsSharedInputDefaults<CascaderProps>({
    component: Cascader,
    props: defaultProps,
    componentName: 'Cascader',
  });

  it.each([true, false])(
    'opens on mouse press and only toggles non-searchable inputs (searchable=%s)',
    async (searchable) => {
      const user = userEvent.setup();
      render(<Cascader {...defaultProps} searchable={searchable} openOnFocus={false} />);
      const input = screen.getByRole('combobox');
      await user.pointer({ target: input, keys: '[MouseLeft>]' });
      expect(screen.getByRole('option', { name: 'Asia' })).toBeVisible();
      await user.pointer('[/MouseLeft]');
      expect(input).toHaveAttribute('aria-expanded', 'true');
      await user.click(input);
      expect(input).toHaveAttribute('aria-expanded', String(searchable));
    }
  );

  it('sets aria-expanded and aria-controls on the target when columns are displayed', async () => {
    render(<Cascader {...defaultProps} />);
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    expect(input).toHaveAttribute('aria-expanded', 'true');
    const popup = document.getElementById(input.getAttribute('aria-controls')!);
    expect(popup).toHaveAttribute('role', 'listbox');
    expect(getColumns()[0]).toContainElement(popup);
    await userEvent.click(input);
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(input).not.toHaveAttribute('aria-controls');
  });

  it('points aria-controls at the displayed popup when search starts and is cleared', async () => {
    render(<Cascader {...defaultProps} searchable />);
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    const firstColumn = document.getElementById(input.getAttribute('aria-controls')!);
    expect(firstColumn).toHaveAttribute('role', 'listbox');
    expect(getColumns()[0]).toContainElement(firstColumn);
    await userEvent.type(input, 'par');
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(document.getElementById(input.getAttribute('aria-controls')!)).toBe(
      screen.getByRole('listbox')
    );
    await userEvent.clear(input);
    expect(input).toHaveAttribute('aria-expanded', 'true');
    const clearedPopup = document.getElementById(input.getAttribute('aria-controls')!);
    expect(clearedPopup).toHaveAttribute('role', 'listbox');
    expect(getColumns()[0]).toContainElement(clearedPopup);
  });

  it('keeps the external name and current option in sync when filtering columns', async () => {
    render(
      <>
        <span id="location">Shipping destination</span>
        <Cascader data={data} searchable aria-labelledby="location" />
      </>
    );
    const input = screen.getByRole('combobox', { name: 'Shipping destination' });
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowDown}{ArrowRight}');
    const [root, child] = screen.getAllByRole('listbox');
    expect(root).toHaveAccessibleName('Shipping destination');
    expect(child).toHaveAccessibleName('Asia');
    expect(input).toHaveAttribute('aria-controls', `${root.id} ${child.id}`);
    const japanId = screen.getByRole('option', { name: 'Japan' }).id;
    expect(input).toHaveAttribute('aria-activedescendant', japanId);

    await userEvent.keyboard('tok');
    const results = screen.getByRole('listbox');
    expect(results).toHaveAccessibleName('Shipping destination');
    expect(input).toHaveAttribute('aria-controls', results.id);
    expect(input).not.toHaveAttribute('aria-activedescendant');
    await userEvent.keyboard('{ArrowDown}');
    const tokyo = screen.getByRole('option', { name: 'Asia / Japan / Tokyo' });
    expect(results).toContainElement(tokyo);
    expect(input).toHaveAttribute('aria-activedescendant', tokyo.id);

    await userEvent.clear(input);
    expect(tokyo).not.toBeInTheDocument();
    expect(screen.getByRole('listbox', { name: 'Shipping destination' })).toHaveAttribute(
      'id',
      root.id
    );
    expect(screen.getByRole('listbox', { name: 'Asia' })).toContainElement(
      screen.getByRole('option', { name: 'Japan' })
    );
    expect(input).toHaveAttribute('aria-controls', `${root.id} ${child.id}`);
    expect(input).toHaveAttribute('aria-activedescendant', japanId);
    expect(input).toHaveFocus();
  });

  it('uses the direct accessible name for a flat list', () => {
    render(<Cascader data={data} withColumns={false} aria-label="Itinerary" dropdownOpened />);
    expect(screen.getByRole('listbox')).toHaveAccessibleName('Itinerary');
  });

  it.each([true, false])('uses the wrapper label for the popup withColumns=%s', (withColumns) => {
    render(
      <Cascader
        id="route"
        label="Destination"
        wrapperProps={{ id: 'outer' }}
        data={data}
        withColumns={withColumns}
        dropdownOpened
      />
    );
    expect(screen.getByRole('combobox')).toHaveAccessibleName('Destination');
    expect(screen.getByRole('listbox')).toHaveAccessibleName('Destination');
  });

  it('controls dropdown state with dropdownOpened prop', () => {
    const { rerender } = render(<Cascader {...defaultProps} dropdownOpened />);
    expect(screen.getByRole('option', { name: 'Asia' })).toBeVisible();
    rerender(<Cascader {...defaultProps} dropdownOpened={false} />);
    expect(screen.queryByRole('option', { name: 'Asia' })).toBe(null);
  });

  it('reveals the next column when a parent option is clicked', async () => {
    render(<Cascader {...defaultProps} dropdownOpened />);
    expect(screen.queryByRole('option', { name: 'Japan' })).toBe(null);
    await userEvent.click(screen.getByRole('option', { name: 'Asia' }));
    expect(screen.getByRole('option', { name: 'Japan' })).toBeVisible();
    expect(screen.getByRole('option', { name: 'South Korea' })).toBeVisible();
  });

  it('commits the path and calls onChange when a leaf is selected', async () => {
    const spy = jest.fn();
    render(<Cascader {...defaultProps} dropdownOpened onChange={spy} />);
    await userEvent.click(screen.getByRole('option', { name: 'Asia' }));
    await userEvent.click(screen.getByRole('option', { name: 'Japan' }));
    await userEvent.click(screen.getByRole('option', { name: 'Tokyo' }));
    expect(spy).toHaveBeenCalledTimes(1);
    const [pathArg, optionsArg] = spy.mock.calls[0];
    expect(pathArg).toStrictEqual(['asia', 'jp', 'tokyo']);
    expect(optionsArg.map((option: CascaderOption) => option.value)).toStrictEqual([
      'asia',
      'jp',
      'tokyo',
    ]);
  });

  it('does not call onChange for a parent option unless changeOnSelect is set', async () => {
    const spy = jest.fn();
    render(<Cascader {...defaultProps} dropdownOpened onChange={spy} />);
    await userEvent.click(screen.getByRole('option', { name: 'Asia' }));
    expect(spy).not.toHaveBeenCalled();
  });

  it('commits intermediate paths when changeOnSelect is set', async () => {
    const spy = jest.fn();
    render(<Cascader {...defaultProps} changeOnSelect dropdownOpened onChange={spy} />);
    await userEvent.click(screen.getByRole('option', { name: 'Asia' }));
    expect(spy).toHaveBeenCalledWith(['asia'], expect.any(Array));
  });

  it('displays the selected path in the input using the separator', () => {
    render(<Cascader {...defaultProps} defaultValue={['asia', 'jp', 'tokyo']} />);
    expect(screen.getByRole('combobox')).toHaveValue('Asia / Japan / Tokyo');
  });

  it('validates an external form and submits only the selected path', async () => {
    const onInvalid = jest.fn();
    const onSubmit = jest.fn((event: React.FormEvent) => event.preventDefault());
    const { container } = render(
      <>
        <form id="booking" onSubmit={onSubmit}>
          <button type="submit">Save</button>
        </form>
        <Cascader
          data={data}
          name="location"
          form="booking"
          searchable
          required
          onInvalid={onInvalid}
        />
      </>
    );

    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(onInvalid).toHaveBeenCalledTimes(1);
    expect(onSubmit).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.keyboard('{ArrowDown}{ArrowRight}{ArrowRight}{Enter}{Escape}');
    expect(onSubmit).not.toHaveBeenCalled();

    await userEvent.tab({ shift: true });
    await userEvent.keyboard('{Enter}');
    expect(onSubmit).toHaveBeenCalledTimes(1);
    const formData = new FormData(container.querySelector('form')!);
    expect(formData.getAll('location')).toEqual(['asia,jp,tokyo']);
  });

  it('respects independent form overrides and restores the ancestor form when unset', () => {
    const view = (props: Partial<CascaderProps>) => (
      <>
        <form id="booking">
          <Cascader data={data} name="location" {...props} />
        </form>
        <form id="other" />
      </>
    );
    const { container, rerender } = render(view({ form: 'other' }));
    const booking = container.querySelector('#booking');
    const other = container.querySelector('#other');
    const input = screen.getByRole<HTMLInputElement>('combobox');
    const hidden = container.querySelector<HTMLInputElement>('input[type="hidden"]')!;
    expect(input.form).toBe(other);
    expect(hidden.form).toBe(other);

    rerender(view({ form: 'other', attributes: { input: { form: 'booking' } } }));
    expect(input.form).toBe(booking);
    expect(hidden.form).toBe(other);

    rerender(view({ form: 'other', hiddenInputProps: { form: 'booking' } }));
    expect(input.form).toBe(other);
    expect(hidden.form).toBe(booking);

    rerender(view({}));
    expect(input.form).toBe(booking);
    expect(hidden.form).toBe(booking);
  });

  it('supports custom formatValue', () => {
    render(
      <Cascader
        {...defaultProps}
        defaultValue={['asia', 'jp', 'tokyo']}
        formatValue={({ options }) => options.map((option) => option.label).join(' > ')}
      />
    );
    expect(screen.getByRole('combobox')).toHaveValue('Asia > Japan > Tokyo');
  });

  it('does not expand or select disabled options', async () => {
    const spy = jest.fn();
    render(<Cascader {...defaultProps} dropdownOpened onChange={spy} />);
    await userEvent.click(screen.getByRole('option', { name: 'Europe' }));
    await userEvent.click(screen.getByRole('option', { name: 'Germany' }));
    expect(screen.queryByRole('option', { name: 'Berlin' })).toBe(null);
    expect(spy).not.toHaveBeenCalled();
  });

  it.each(['{Enter}', ' '])('does not toggle a disabled saved leaf with %p', async (key) => {
    const onChange = jest.fn();
    render(
      <Cascader
        data={[
          {
            value: 'Japan',
            children: [{ value: 'Tokyo', disabled: true }, { value: 'Osaka' }],
          },
        ]}
        defaultValue={['Japan', 'Tokyo']}
        onChange={onChange}
      />
    );
    const input = screen.getByRole('combobox');
    input.focus();
    await userEvent.keyboard('{Enter}');
    const tokyo = screen.getByRole('option', { name: 'Tokyo' });
    expect(tokyo).toHaveAttribute('aria-disabled', 'true');
    await userEvent.keyboard(key);
    expect(onChange).not.toHaveBeenCalled();
    expect(tokyo).toHaveAttribute('aria-selected', 'true');
    expect(input).toHaveValue('Japan / Tokyo');
    expect(input).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenCalledWith(['Japan', 'Osaka'], expect.any(Array));
  });

  it('does not expand or select a disabled saved parent with the keyboard', async () => {
    const onChange = jest.fn();
    render(
      <Cascader data={data} defaultValue={['europe', 'de']} changeOnSelect onChange={onChange} />
    );
    const input = screen.getByRole('combobox');
    input.focus();
    await userEvent.keyboard('{Enter}{ArrowRight}{Enter}');
    expect(screen.queryByRole('option', { name: 'Berlin' })).not.toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
    expect(input).toHaveValue('Europe / Germany');
  });

  it('clears the value with the clear button', async () => {
    const spy = jest.fn();
    render(
      <Cascader
        {...defaultProps}
        clearable
        defaultValue={['asia', 'jp', 'tokyo']}
        onChange={spy}
        clearButtonProps={{ 'aria-label': 'Clear value' }}
      />
    );
    expect(screen.getByRole('combobox')).toHaveValue('Asia / Japan / Tokyo');
    await userEvent.click(screen.getByLabelText('Clear value'));
    expect(spy).toHaveBeenCalledWith(null, []);
    expect(screen.getByRole('combobox')).toHaveValue('');
  });

  it('flattens paths into a searchable list and commits the picked path', async () => {
    const spy = jest.fn();
    render(<Cascader {...defaultProps} searchable onChange={spy} />);
    await userEvent.type(screen.getByRole('combobox'), 'Paris');
    const option = await screen.findByRole('option', { name: /Paris/ });
    await userEvent.click(option);
    expect(spy).toHaveBeenCalledWith(['europe', 'fr', 'paris'], expect.any(Array));
  });

  it('keeps content width when selecting consecutive leaves in searchable columns mode', async () => {
    render(
      <Cascader
        data={[
          { value: 'a', label: 'Apple' },
          { value: 'b', label: 'Banana' },
        ]}
        searchable
        dropdownOpened
        w={400}
      />
    );
    const input = screen.getByRole('combobox');
    mockRect(input, { left: 0, top: 0, right: 400, bottom: 30 });
    const dropdown = document.querySelector<HTMLElement>('.mantine-Cascader-dropdown')!;

    await userEvent.click(screen.getByRole('option', { name: 'Apple' }));
    await userEvent.click(screen.getByRole('option', { name: 'Banana' }));
    await act(() => Promise.resolve());

    expect(input).toHaveValue('Banana');
    expect(dropdown.style.width).toBe('max-content');

    await userEvent.clear(input);
    await userEvent.type(input, 'App');
    await act(() => Promise.resolve());
    expect(dropdown.style.width).toBe('var(--popover-target-width)');
    expect(dropdown.style.getPropertyValue('--popover-target-width')).toBe('400px');

    await userEvent.click(screen.getByRole('option', { name: 'Apple' }));
    await act(() => Promise.resolve());
    expect(input).toHaveValue('Apple');
    expect(dropdown.style.width).toBe('max-content');
  });

  it('reports no matches as a status and restores the named search results', async () => {
    render(
      <Cascader
        data={data}
        label={<span>Location</span>}
        searchable
        nothingFoundMessage="Nothing found"
      />
    );
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    const status = screen.getByRole('status');
    await userEvent.keyboard('par{ArrowDown}');
    expect(input).toHaveAttribute('aria-activedescendant', screen.getByRole('option').id);
    await userEvent.keyboard('x');
    expect(status).toHaveTextContent('Nothing found');
    expect(document.querySelector('.mantine-Cascader-empty')).toBeVisible();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(input).not.toHaveAttribute('aria-controls');
    expect(input).not.toHaveAttribute('aria-activedescendant');

    await userEvent.keyboard('{Backspace}{ArrowDown}');
    const list = screen.getByRole('listbox', { name: 'Location' });
    expect(status).toBeEmptyDOMElement();
    expect(input).toHaveAttribute('aria-controls', list.id);
    expect(input).toHaveAttribute('aria-activedescendant', screen.getByRole('option').id);
    expect(input).toHaveFocus();
  });

  it('collapses an expanded column with ArrowLeft', async () => {
    render(<Cascader {...defaultProps} dropdownOpened />);
    await userEvent.click(screen.getByRole('option', { name: 'Asia' }));
    expect(screen.getByRole('option', { name: 'Japan' })).toBeVisible();
    screen.getByRole('combobox').focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.queryByRole('option', { name: 'Japan' })).toBe(null);
  });

  it('limits the number of displayed columns with maxDisplayedLevels', async () => {
    render(
      <Cascader
        {...defaultProps}
        maxDisplayedLevels={2}
        defaultValue={['asia', 'jp', 'tokyo']}
        dropdownOpened
      />
    );
    // Columns are [root, Asia children, Japan children] – with 2 levels the root column is hidden
    expect(screen.queryByRole('option', { name: 'Europe' })).toBe(null);
    expect(screen.getByRole('option', { name: 'Japan' })).toBeVisible();
    expect(screen.getByRole('option', { name: 'Tokyo' })).toBeVisible();

    // The overflow control reveals the hidden previous level on click
    const showPrevious = screen.getByLabelText('Show previous levels');
    expect(showPrevious).toBeInTheDocument();
    await userEvent.click(showPrevious);
    expect(screen.getByRole('option', { name: 'Europe' })).toBeVisible();
    expect(screen.getByLabelText('Show next levels')).toBeInTheDocument();
  });

  it('supports custom overflow control labels', () => {
    render(
      <Cascader
        {...defaultProps}
        maxDisplayedLevels={2}
        defaultValue={['asia', 'jp', 'tokyo']}
        dropdownOpened
        previousLevelsControlLabel="Niveaux précédents"
      />
    );
    expect(screen.getByLabelText('Niveaux précédents')).toBeInTheDocument();
  });

  describe('overflow control focus', () => {
    const props = {
      data,
      label: 'Location',
      defaultValue: ['asia', 'jp', 'tokyo'],
      maxDisplayedLevels: 2,
      previousLevelsControlLabel: 'Earlier',
      nextLevelsControlLabel: 'Later',
    };

    function focusControl(name = 'Earlier') {
      const control = screen.getByRole('button', { name });
      act(() => control.focus());
      expect(control).toHaveFocus();
      return control;
    }

    it('allows focus and native keyboard activation in both directions', async () => {
      const onBlur = jest.fn();
      const onFocus = jest.fn();
      const onDropdownClose = jest.fn();
      render(
        <Cascader {...props} onBlur={onBlur} onFocus={onFocus} onDropdownClose={onDropdownClose} />
      );
      const input = screen.getByRole('combobox');
      input.focus();
      await userEvent.keyboard('{Enter}');
      const previous = focusControl();
      expect(previous).toHaveAttribute('tabindex', '-1');
      expect(onBlur).toHaveBeenCalledWith(expect.objectContaining({ relatedTarget: previous }));
      expect(input).toHaveAttribute('aria-expanded', 'true');

      await userEvent.keyboard('{Enter}');
      expect(input).toHaveFocus();
      expect(input).not.toHaveAttribute('aria-activedescendant');
      expect(screen.getByRole('option', { name: 'Europe' })).toBeVisible();
      expect(focusControl('Later')).toHaveAttribute('tabindex', '-1');
      await userEvent.keyboard(' ');
      expect(input).toHaveFocus();
      expect(input).toHaveAttribute(
        'aria-activedescendant',
        screen.getByRole('option', { name: 'Tokyo' }).id
      );
      expect(input).toHaveValue('Asia / Japan / Tokyo');
      expect(onBlur).toHaveBeenCalledTimes(2);
      expect(onFocus).toHaveBeenCalledTimes(3);
      expect(onDropdownClose).not.toHaveBeenCalled();
    });

    it('restores the selected leaf when reopening after showing previous levels', async () => {
      render(
        <Cascader
          data={[{ value: 'Japan', children: [{ value: 'Tokyo' }] }]}
          defaultValue={['Japan', 'Tokyo']}
          maxDisplayedLevels={1}
        />
      );
      const input = screen.getByRole('combobox');
      input.focus();
      await userEvent.keyboard('{Enter}');
      focusControl('Show previous levels');
      await userEvent.keyboard('{Enter}');
      expect(input).toHaveFocus();
      expect(screen.getByRole('option', { name: 'Japan' })).toBeVisible();
      expect(input).not.toHaveAttribute('aria-activedescendant');

      await userEvent.keyboard('{Escape}');
      expect(input).toHaveAttribute('aria-expanded', 'false');
      await userEvent.keyboard('{Enter}');
      expect(input).toHaveAttribute('aria-activedescendant');
      const leaf = screen.getByRole('option', { name: 'Tokyo' });
      expect(input).toHaveAttribute('aria-activedescendant', leaf.id);
      expect(input).toHaveAttribute('aria-controls', screen.getByRole('listbox').id);
      expect(leaf).toHaveAttribute('aria-selected', 'true');
      await userEvent.keyboard('{ArrowDown}{Enter}');
      expect(input).toHaveValue('');
    });

    it('keeps pointer focus and supports transfers between both visible controls', async () => {
      const onBlur = jest.fn();
      render(<Cascader {...props} maxDisplayedLevels={1} onBlur={onBlur} />);
      const input = screen.getByRole('combobox');
      await userEvent.click(input);
      await userEvent.click(screen.getByRole('button', { name: 'Earlier' }));
      expect(input).toHaveFocus();
      expect(onBlur).not.toHaveBeenCalled();
      focusControl();
      const next = focusControl('Later');
      await userEvent.click(next);
      expect(input).toHaveFocus();
      expect(screen.getByRole('option', { name: 'Tokyo' })).toBeVisible();
    });

    it.each([false, true])('tabs from the field across a portal (shift: %s)', async (shift) => {
      const onDropdownClose = jest.fn();
      const { container } = render(
        <>
          <input aria-label="Before" />
          <Cascader
            {...props}
            searchable
            comboboxProps={{ hideDetached: false }}
            onDropdownClose={onDropdownClose}
          />
          <input aria-label="After" />
        </>,
        undefined,
        { env: 'default' }
      );
      const input = screen.getByRole('combobox');
      await userEvent.click(input);
      expect(container).not.toContainElement(focusControl());
      await userEvent.tab({ shift });
      expect(screen.getByLabelText(shift ? 'Before' : 'After')).toHaveFocus();
      expect(input).toHaveAttribute('aria-expanded', 'false');
      expect(onDropdownClose).toHaveBeenCalledTimes(1);
    });

    it('dismisses only the inner popup on Escape without reopening on focus', async () => {
      const onDropdownOpen = jest.fn();
      const onDropdownClose = jest.fn();
      const onDismiss = jest.fn();
      render(
        <Popover defaultOpened>
          <Popover.Target>
            <button type="button">Parent</button>
          </Popover.Target>
          <Popover.Dropdown>
            <Cascader
              {...props}
              searchable
              onDropdownOpen={onDropdownOpen}
              onDropdownClose={onDropdownClose}
              comboboxProps={{ onDismiss, keepMounted: false }}
            />
          </Popover.Dropdown>
        </Popover>
      );
      const input = screen.getByRole('combobox');
      await userEvent.click(input);
      focusControl();
      await userEvent.keyboard('{Escape}');
      expect(input).toHaveFocus();
      expect(input).toHaveAttribute('aria-expanded', 'false');
      expect(onDropdownOpen).toHaveBeenCalledTimes(1);
      expect(onDropdownClose).toHaveBeenCalledTimes(1);
      expect(onDismiss).toHaveBeenCalledTimes(1);
      expect(onDismiss).toHaveBeenCalledWith('escape-key');
    });

    it.each([undefined, false])(
      'handles Escape without a recorded opener (returnFocus: %s)',
      async (returnFocus) => {
        render(
          <Cascader
            {...props}
            defaultDropdownOpened
            comboboxProps={{ keepMounted: false, returnFocus }}
          />
        );
        const input = screen.getByRole('combobox');
        focusControl();
        await userEvent.keyboard('{Escape}');
        expect(input).toHaveAttribute('aria-expanded', 'false');
        expect(document.activeElement === input).toBe(returnFocus !== false);
      }
    );

    it('leaves focus on a different Cascader even if the first stays open', () => {
      const onDropdownClose = jest.fn();
      render(
        <>
          <Cascader {...props} dropdownOpened onDropdownClose={onDropdownClose} />
          <Cascader {...props} label="Destination" defaultDropdownOpened />
        </>
      );
      const [first, second] = screen.getAllByRole('button', { name: 'Earlier' });
      screen.getByRole('combobox', { name: 'Location' }).focus();
      act(() => first.focus());
      expect(onDropdownClose).not.toHaveBeenCalled();
      act(() => second.focus());
      expect(onDropdownClose).toHaveBeenCalledTimes(1);
      fireEvent.click(first);
      expect(second).toHaveFocus();
    });

    it.each(['escape-key', 'outside-press'])('respects external focus on %s', async (reason) => {
      const onDismiss = jest.fn(() => screen.getByLabelText('After').focus());
      render(
        <>
          <Cascader {...props} searchable comboboxProps={{ onDismiss }} />
          <input aria-label="After" />
        </>
      );
      const input = screen.getByRole('combobox');
      await userEvent.tab();
      focusControl();
      if (reason === 'escape-key') {
        await userEvent.keyboard('{Escape}');
      } else {
        await userEvent.click(screen.getByLabelText('After'));
      }
      expect(onDismiss).toHaveBeenCalledWith(reason);
      expect(screen.getByLabelText('After')).toHaveFocus();
      expect(input).toHaveAttribute('aria-expanded', 'false');

      await userEvent.tab({ shift: true });
      expect(input).toHaveFocus();
      expect(input).toHaveAttribute('aria-expanded', 'true');
    });
  });

  it('does not open the dropdown when readOnly is set', async () => {
    const onDropdownOpen = jest.fn();
    render(<Cascader {...defaultProps} searchable readOnly onDropdownOpen={onDropdownOpen} />);
    await userEvent.click(screen.getByRole('textbox'));
    expect(screen.queryByRole('option', { name: 'Asia' })).toBe(null);
    expect(onDropdownOpen).not.toHaveBeenCalled();
  });

  it.each([false, true])(
    'tabs past disabled fields to a read-only path without opening it (searchable: %s)',
    async (searchable) => {
      const onDropdownOpen = jest.fn();
      const onChange = jest.fn();
      const props = { data, searchable, defaultValue: ['asia', 'jp', 'tokyo'] };
      render(
        <>
          <Cascader {...props} disabled label="Origin" />
          <Cascader {...props} disabled readOnly label="Stop" />
          <Cascader
            {...props}
            readOnly
            label="Destination"
            onDropdownOpen={onDropdownOpen}
            onChange={onChange}
          />
        </>
      );
      expect(screen.getByRole('combobox', { name: 'Origin', expanded: false })).toBeDisabled();
      expect(screen.getByRole('textbox', { name: 'Stop' })).toBeDisabled();
      const input = screen.getByRole('textbox', { name: 'Destination' });
      await userEvent.tab();
      expect(input).toHaveFocus();
      expect(input).toHaveAttribute('readonly');
      expect(input).toHaveAttribute('autocomplete', 'off');
      await userEvent.keyboard('{ArrowDown}{Enter} p{Backspace}');
      expect(input).toHaveValue('Asia / Japan / Tokyo');
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(onDropdownOpen).not.toHaveBeenCalled();
      expect(onChange).not.toHaveBeenCalled();
    }
  );

  it.each([
    { searchable: false, withColumns: true, keys: ' {ArrowDown}' },
    { searchable: false, withColumns: false, keys: ' {ArrowDown}{ArrowDown}' },
    { searchable: true, withColumns: true, keys: 'jap{ArrowDown}{ArrowDown}' },
  ])(
    'keeps the focused input and keyboard highlight across readOnly changes with %o',
    async ({ searchable, withColumns, keys }) => {
      const ref = createRef<HTMLInputElement>();
      const onChange = jest.fn();
      const onSearchChange = jest.fn();
      const onDropdownClose = jest.fn();
      const onKeyDown = jest.fn();
      const props = {
        data,
        searchable,
        withColumns,
        label: 'Location',
        error: 'Check this stop',
        defaultValue: ['asia', 'jp', 'tokyo'],
        defaultSearchValue: '',
        maxDisplayedLevels: 2,
        clearable: true,
        onChange,
        onSearchChange,
        onDropdownClose,
        onKeyDown,
      };
      const { rerender } = render(<Cascader {...props} ref={ref} />);
      const input = screen.getByRole<HTMLInputElement>('combobox', { name: 'Location' });
      expect(input).toHaveAttribute('aria-haspopup', 'listbox');
      expect(input.readOnly).toBe(!searchable);
      await userEvent.tab();
      await userEvent.keyboard(keys);
      expect(input).toHaveAttribute(
        'aria-activedescendant',
        screen.getByRole('option', { name: /Osaka/ }).id
      );
      onSearchChange.mockClear();
      onKeyDown.mockClear();

      rerender(<Cascader {...props} ref={ref} readOnly />);
      expect(screen.getByRole('textbox', { name: 'Location' })).toBe(input);
      expect(ref.current).toBe(input);
      expect(input).toHaveFocus();
      expect(input).toHaveAccessibleDescription('Check this stop');
      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(input).toHaveAttribute('readonly');
      expect(input).not.toHaveAttribute('role');
      expect(input).not.toHaveAttribute('aria-haspopup');
      expect(input).not.toHaveAttribute('aria-expanded');
      expect(input).not.toHaveAttribute('aria-controls');
      expect(input).not.toHaveAttribute('aria-autocomplete');
      expect(input).not.toHaveAttribute('aria-activedescendant');
      expect(input).toHaveAttribute('data-expanded', 'true');
      expect(input).toHaveAttribute('data-mantine-stop-propagation', 'true');
      expect(document.querySelector('.mantine-Cascader-dropdown')).toHaveAttribute('data-hidden');
      expect(screen.queryByLabelText('Clear value')).not.toBeInTheDocument();
      expect(fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' })).toBe(true);
      expect(onKeyDown).toHaveBeenCalledTimes(1);
      await userEvent.keyboard(' {ArrowDown}{ArrowLeft}t{Backspace}');
      expect(input).toHaveValue(searchable ? 'jap' : 'Asia / Japan / Tokyo');
      expect(onChange).not.toHaveBeenCalled();
      expect(onSearchChange).not.toHaveBeenCalled();
      expect(onDropdownClose).not.toHaveBeenCalled();

      rerender(<Cascader {...props} ref={ref} />);
      expect(screen.getByRole('combobox', { name: 'Location', expanded: true })).toBe(input);
      expect(input).toHaveFocus();
      expect(input.readOnly).toBe(!searchable);
      expect(input.getAttribute('aria-autocomplete')).toBe(searchable ? 'list' : null);
      expect(screen.getByLabelText('Clear value')).toBeInTheDocument();
      const lists = screen.getAllByRole('listbox');
      const osaka = screen.getByRole('option', { name: /Osaka/ });
      expect(lists.at(-1)).toContainElement(osaka);
      expect(input).toHaveAttribute('aria-controls', lists.map((list) => list.id).join(' '));
      expect(input).toHaveAttribute('aria-activedescendant', osaka.id);
      await userEvent.keyboard('{Enter}');
      expect(onChange).toHaveBeenCalledWith(['asia', 'jp', 'osaka'], expect.any(Array));
      expect(input).toHaveValue('Asia / Japan / Osaka');
    }
  );

  it.each(['{Escape}', '{Tab}'])(
    'keeps a read-only draft separate from the submitted path until dismissal with %s',
    async (key) => {
      const onDropdownClose = jest.fn();
      const onSearchChange = jest.fn();
      const onChange = jest.fn();
      const view = (readOnly: boolean) => (
        <>
          <form id="booking" />
          <Cascader
            data={data}
            searchable
            readOnly={readOnly}
            name="location"
            form="booking"
            defaultValue={['asia', 'jp', 'tokyo']}
            defaultSearchValue="par"
            defaultDropdownOpened
            onDropdownClose={onDropdownClose}
            onSearchChange={onSearchChange}
            onChange={onChange}
          />
          <button type="button">After</button>
        </>
      );
      const { container, rerender } = render(view(false));
      await userEvent.tab();
      await userEvent.keyboard('{ArrowDown}');
      const input = screen.getByRole('combobox');
      expect(input).toHaveAttribute('aria-activedescendant', screen.getByRole('option').id);
      rerender(view(true));
      expect(screen.getByRole('textbox')).toBe(input);
      expect(input).toHaveValue('par');
      const formData = new FormData(container.querySelector('form')!);
      expect(formData.getAll('location')).toEqual(['asia,jp,tokyo']);
      expect(onDropdownClose).not.toHaveBeenCalled();
      expect(onSearchChange).not.toHaveBeenCalled();

      await userEvent.keyboard(key);
      expect(onDropdownClose).toHaveBeenCalledTimes(1);
      expect(onSearchChange).toHaveBeenCalledWith('Asia / Japan / Tokyo');
      expect(onChange).not.toHaveBeenCalled();
      expect(input).toHaveValue('Asia / Japan / Tokyo');
      rerender(view(false));
      expect(screen.getByRole('combobox', { expanded: false })).toBe(input);
    }
  );

  it('keeps authored ARIA and follows the supplied store on a read-only field', () => {
    function Field({ opened, autoComplete }: { opened: boolean; autoComplete?: string }) {
      const store = useCombobox({ opened });
      return (
        <>
          <span id="itinerary">Itinerary</span>
          <Cascader
            data={data}
            role="searchbox"
            aria-labelledby="itinerary"
            aria-autocomplete="none"
            aria-controls="routes"
            aria-activedescendant="current-route"
            autoComplete={autoComplete}
            comboboxProps={{ store }}
          />
          <div role="listbox" id="routes" aria-label="Routes">
            <div role="option" id="current-route" aria-selected="true">
              Japan
            </div>
          </div>
        </>
      );
    }

    const { rerender } = render(<Field opened />, {
      components: {
        Cascader: { defaultProps: { readOnly: true } },
        ComboboxTarget: { defaultProps: { autoComplete: 'country-name' } },
      },
    });
    const input = screen.getByRole('searchbox', { name: 'Itinerary' });
    expect(input).toHaveAttribute('aria-autocomplete', 'none');
    expect(input).toHaveAttribute('aria-controls', 'routes');
    expect(input).toHaveAttribute('aria-activedescendant', 'current-route');
    expect(input).not.toHaveAttribute('aria-expanded');
    expect(input).toHaveAttribute('autocomplete', 'country-name');
    expect(input).toHaveAttribute('data-expanded', 'true');
    expect(input).toHaveAttribute('data-mantine-stop-propagation', 'true');

    rerender(<Field opened={false} autoComplete="organization" />);
    expect(input).toHaveAttribute('autocomplete', 'organization');
    expect(input).not.toHaveAttribute('data-expanded');
    expect(input).not.toHaveAttribute('data-mantine-stop-propagation');
  });

  it('opens the dropdown and highlights the first option on ArrowDown', async () => {
    render(<Cascader {...defaultProps} />);
    screen.getByRole('combobox').focus();
    await userEvent.keyboard('{ArrowDown}');
    const asia = screen.getByRole('option', { name: 'Asia' });
    expect(asia).toBeVisible();
    expect(asia).toHaveAttribute('data-current', 'true');
  });

  it('keeps the parent highlighted when collapsing back to the first column', async () => {
    render(<Cascader {...defaultProps} dropdownOpened />);
    const input = screen.getByRole('combobox');
    input.focus();

    // Down highlights Asia, Right enters its children (Japan highlighted)
    await userEvent.keyboard('{ArrowDown}{ArrowRight}');
    expect(screen.getByRole('option', { name: 'Japan' })).toHaveAttribute('data-current', 'true');

    // Left collapses back to a single column with Asia still highlighted
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.queryByRole('option', { name: 'Japan' })).toBe(null);
    expect(screen.getByRole('option', { name: 'Asia' })).toHaveAttribute('data-current', 'true');
  });

  it('keeps the dropdown open on select when closeOnSelect is false', async () => {
    const spy = jest.fn();
    render(<Cascader {...defaultProps} closeOnSelect={false} dropdownOpened onChange={spy} />);
    await userEvent.click(screen.getByRole('option', { name: 'Asia' }));
    await userEvent.click(screen.getByRole('option', { name: 'Japan' }));
    await userEvent.click(screen.getByRole('option', { name: 'Tokyo' }));
    expect(spy).toHaveBeenCalledWith(['asia', 'jp', 'tokyo'], expect.any(Array));
    // Dropdown stays open
    expect(screen.getByRole('option', { name: 'Asia' })).toBeVisible();
  });

  it('renders a flat list of paths when withColumns is false', async () => {
    const spy = jest.fn();
    render(<Cascader {...defaultProps} withColumns={false} dropdownOpened onChange={spy} />);
    const option = screen.getByRole('option', { name: /Tokyo/ });
    expect(option).toBeVisible();
    await userEvent.click(option);
    expect(spy).toHaveBeenCalledWith(['asia', 'jp', 'tokyo'], expect.any(Array));
  });

  it.each([{ closeOnSelect: true }, { allowDeselect: false }])(
    'keeps the dropdown open on a changeOnSelect parent selection with %o',
    async (props) => {
      const spy = jest.fn();
      render(<Cascader {...defaultProps} {...props} changeOnSelect onChange={spy} />);
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.click(screen.getByRole('option', { name: 'Asia' }));
      expect(spy).toHaveBeenLastCalledWith(['asia'], expect.any(Array));
      await userEvent.click(screen.getByRole('option', { name: 'Japan' }));
      expect(spy).toHaveBeenLastCalledWith(['asia', 'jp'], expect.any(Array));
      await userEvent.click(screen.getByRole('option', { name: 'Tokyo' }));
      expect(spy).toHaveBeenLastCalledWith(['asia', 'jp', 'tokyo'], expect.any(Array));
      expect(spy).toHaveBeenCalledTimes(3);
      expect(screen.queryByRole('option', { name: 'Asia' })).toBe(null);
    }
  );

  it('does not call onChange again for an unchanged path when allowDeselect is false', async () => {
    const spy = jest.fn();
    render(
      <Cascader
        {...defaultProps}
        changeOnSelect
        allowDeselect={false}
        defaultValue={['asia']}
        dropdownOpened
        onChange={spy}
      />
    );
    await userEvent.click(screen.getByRole('option', { name: 'Asia' }));
    await userEvent.click(screen.getByRole('option', { name: 'Japan' }));
    await userEvent.click(screen.getByRole('option', { name: 'Tokyo' }));
    await userEvent.click(screen.getByRole('option', { name: 'Tokyo' }));
    expect(spy.mock.calls.map((call) => call[0])).toEqual([
      ['asia', 'jp'],
      ['asia', 'jp', 'tokyo'],
    ]);
  });

  it('prevents Enter while the dropdown is open and no option is current', async () => {
    render(<Cascader {...defaultProps} />);
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    expect(screen.getByRole('option', { name: 'Asia' })).toBeVisible();
    expect(fireEvent.keyDown(input, { key: 'Enter' })).toBe(false);
    expect(screen.getByRole('option', { name: 'Asia' })).toBeVisible();
  });

  describe('closeOnSelect', () => {
    it('closes on a leaf picked with the mouse, with Enter and in the flat list', async () => {
      const { unmount } = render(<Cascader {...defaultProps} closeOnSelect />);
      const input = screen.getByRole('combobox');
      await userEvent.click(input);
      await userEvent.click(screen.getByRole('option', { name: 'Europe' }));
      await userEvent.click(screen.getByRole('option', { name: 'France' }));
      await userEvent.click(screen.getByRole('option', { name: 'Paris' }));
      expect(screen.queryByRole('option', { name: 'Europe' })).toBe(null);
      expect(input).toHaveValue('Europe / France / Paris');

      input.focus();
      await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
      expect(screen.queryByRole('option', { name: 'Lyon' })).toBe(null);
      expect(input).toHaveValue('Europe / France / Lyon');
      unmount();

      render(<Cascader {...defaultProps} withColumns={false} closeOnSelect />);
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.click(screen.getByRole('option', { name: /Osaka/ }));
      expect(screen.queryByRole('option', { name: /Osaka/ })).toBe(null);
      expect(screen.getByRole('combobox')).toHaveValue('Asia / Japan / Osaka');
    });

    it('stays open while a parent is expanded without changeOnSelect', async () => {
      const spy = jest.fn();
      render(<Cascader {...defaultProps} closeOnSelect onChange={spy} />);
      const input = screen.getByRole('combobox');
      input.focus();
      await userEvent.keyboard('{ArrowDown}{Enter}');
      expect(screen.getByRole('option', { name: 'Japan' })).toHaveAttribute('data-current');
      await userEvent.click(screen.getByRole('option', { name: 'Japan' }));
      expect(screen.getByRole('option', { name: 'Tokyo' })).toBeVisible();
      expect(spy).not.toHaveBeenCalled();
    });
  });

  it('deselects the current value with the keyboard when allowDeselect is set', async () => {
    const spy = jest.fn();
    render(
      <Cascader
        {...defaultProps}
        defaultValue={['asia', 'jp', 'tokyo']}
        dropdownOpened
        onChange={spy}
      />
    );
    screen.getByRole('combobox').focus();
    // The selected leaf is focused on open – pressing Enter toggles it off
    await userEvent.keyboard('{Enter}');
    expect(spy).toHaveBeenCalledWith(null, []);
  });

  it('ignores keyboard navigation during IME composition', () => {
    const spy = jest.fn();
    render(
      <Cascader
        {...defaultProps}
        defaultValue={['asia', 'jp', 'tokyo']}
        searchable
        dropdownOpened
        onChange={spy}
      />
    );
    const input = screen.getByRole('combobox');
    input.focus();
    fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
    fireEvent.keyDown(input, { key: 'Enter', keyCode: 229 });
    expect(spy).not.toHaveBeenCalled();
  });

  it('deselects the current value in flat list mode', async () => {
    const spy = jest.fn();
    render(
      <Cascader
        {...defaultProps}
        withColumns={false}
        defaultValue={['asia', 'jp', 'tokyo']}
        dropdownOpened
        onChange={spy}
      />
    );
    await userEvent.click(screen.getByRole('option', { name: /Tokyo/ }));
    expect(spy).toHaveBeenCalledWith(null, []);
  });

  it('keeps the expanded column while the cursor travels toward it inside the safe area', () => {
    render(
      <Cascader
        {...defaultProps}
        dropdownOpened
        expandTrigger="hover"
        safeAreaPolygon={{ requireIntent: false }}
      />
    );

    fireEvent.mouseOver(screen.getByRole('option', { name: 'Asia' }), {
      clientX: 100,
      clientY: 15,
    });
    expect(screen.getByRole('option', { name: 'Japan' })).toBeVisible();

    armSafeArea();
    fireEvent.mouseOver(screen.getByRole('option', { name: 'Europe' }), {
      clientX: 100,
      clientY: 45,
    });
    // Computed from armSafeArea's mocked rects (Asia: 0,0-200,30; next column: 200,0-400,300)
    // and floating-ui's default buffer (0.5): at y=100 the safe-area polygon spans
    // x≈196.29-200.5, so (198, 100) sits ~1.7px inside its left boundary. A future edit to
    // the mocked rects or to floating-ui's default buffer can silently flip this assertion.
    fireEvent.mouseMove(document, { clientX: 198, clientY: 100 });

    expect(screen.getByRole('option', { name: 'Japan' })).toBeVisible();
    expect(screen.queryByRole('option', { name: 'France' })).toBe(null);
  });

  it('keeps the expanded column with the default safeAreaPolygon config', () => {
    // With the default `requireIntent: true`, a matched mousemove schedules a 40ms
    // setTimeout inside floating-ui's safePolygon. Fake timers keep it from firing for
    // real and flushing a state update outside `act()` after this test finishes.
    jest.useFakeTimers();

    try {
      render(<Cascader {...defaultProps} dropdownOpened expandTrigger="hover" />);

      fireEvent.mouseOver(screen.getByRole('option', { name: 'Asia' }), {
        clientX: 100,
        clientY: 15,
      });
      expect(screen.getByRole('option', { name: 'Japan' })).toBeVisible();

      armSafeArea();
      fireEvent.mouseOver(screen.getByRole('option', { name: 'Europe' }), {
        clientX: 100,
        clientY: 45,
      });
      fireEvent.mouseMove(document, { clientX: 198, clientY: 100 });

      expect(screen.getByRole('option', { name: 'Japan' })).toBeVisible();
      expect(screen.queryByRole('option', { name: 'France' })).toBe(null);
    } finally {
      jest.useRealTimers();
    }
  });

  it('applies the suppressed option once the cursor leaves the safe area', () => {
    render(
      <Cascader
        {...defaultProps}
        dropdownOpened
        expandTrigger="hover"
        safeAreaPolygon={{ requireIntent: false }}
      />
    );

    fireEvent.mouseOver(screen.getByRole('option', { name: 'Asia' }), {
      clientX: 100,
      clientY: 15,
    });
    armSafeArea();
    fireEvent.mouseOver(screen.getByRole('option', { name: 'Europe' }), {
      clientX: 100,
      clientY: 45,
    });
    fireEvent.mouseMove(document, { clientX: 20, clientY: 250 });

    expect(screen.getByRole('option', { name: 'France' })).toBeVisible();
    expect(screen.queryByRole('option', { name: 'Japan' })).toBe(null);
  });

  it('does not apply a suppressed option the cursor has already left', () => {
    render(
      <Cascader
        {...defaultProps}
        dropdownOpened
        expandTrigger="hover"
        safeAreaPolygon={{ requireIntent: false }}
      />
    );

    fireEvent.mouseOver(screen.getByRole('option', { name: 'Asia' }), {
      clientX: 100,
      clientY: 15,
    });
    armSafeArea();
    fireEvent.mouseOver(screen.getByRole('option', { name: 'Europe' }), {
      clientX: 100,
      clientY: 45,
    });
    leaveOption('Europe');
    fireEvent.mouseMove(document, { clientX: 20, clientY: 250 });

    expect(screen.getByRole('option', { name: 'Japan' })).toBeVisible();
    expect(screen.queryByRole('option', { name: 'France' })).toBe(null);
  });

  it('expands immediately when safeAreaPolygon is false', () => {
    render(
      <Cascader {...defaultProps} dropdownOpened expandTrigger="hover" safeAreaPolygon={false} />
    );

    fireEvent.mouseOver(screen.getByRole('option', { name: 'Asia' }), {
      clientX: 100,
      clientY: 15,
    });
    armSafeArea();
    fireEvent.mouseOver(screen.getByRole('option', { name: 'Europe' }), {
      clientX: 100,
      clientY: 45,
    });

    expect(screen.getByRole('option', { name: 'France' })).toBeVisible();
    expect(screen.queryByRole('option', { name: 'Japan' })).toBe(null);
  });

  it('does not arm the safe area when expandTrigger is click', async () => {
    render(<Cascader {...defaultProps} dropdownOpened />);

    await userEvent.click(screen.getByRole('option', { name: 'Asia' }));
    expect(screen.getByRole('option', { name: 'Japan' })).toBeVisible();

    const addEventListenerSpy = jest.spyOn(document, 'addEventListener');
    try {
      armSafeArea();
      expect(addEventListenerSpy).not.toHaveBeenCalledWith('mousemove', expect.anything());
    } finally {
      addEventListenerSpy.mockRestore();
    }
  });

  describe('external input changes (autofill)', () => {
    it('does not display phantom text', async () => {
      render(<Cascader {...defaultProps} searchable defaultValue={['asia', 'jp', 'tokyo']} />);
      await externalInputFill(screen.getByRole('combobox'), 'Paris');
      expect(screen.getByRole('combobox')).toHaveValue('Asia / Japan / Tokyo');
    });

    it('does not open the dropdown', async () => {
      render(<Cascader {...defaultProps} searchable />);
      await externalInputFill(screen.getByRole('combobox'), 'Paris');
      expect(screen.queryByRole('option')).toBe(null);
    });

    it('does not interfere with typing', async () => {
      render(<Cascader {...defaultProps} searchable />);
      await userEvent.type(screen.getByRole('combobox'), 'Paris');
      expect(screen.getByRole('combobox')).toHaveValue('Paris');
      expect(screen.getByRole('option', { name: 'Europe / France / Paris' })).toBeVisible();
    });
  });
  describe('column mode accessibility', () => {
    it('only references the keyboard-current leaf while its column is displayed', async () => {
      render(
        <Cascader
          data={data}
          label="Location"
          maxDisplayedLevels={2}
          defaultValue={['asia', 'jp', 'tokyo']}
        />
      );
      const input = screen.getByRole('combobox');
      const expectWindow = (first: string, second: string) => {
        const lists = screen.getAllByRole('listbox');
        expect(lists).toHaveLength(2);
        expect(lists[0]).toHaveAccessibleName(first);
        expect(lists[1]).toHaveAccessibleName(second);
        expect(input).toHaveAttribute('aria-controls', `${lists[0].id} ${lists[1].id}`);
      };

      input.focus();
      await userEvent.keyboard('{Enter}{ArrowDown}');
      expectWindow('Asia', 'Japan');
      const osaka = screen.getByRole('option', { name: 'Osaka' });
      expect(input).toHaveAttribute('aria-activedescendant', osaka.id);
      expect(osaka).toHaveAttribute('aria-selected', 'false');

      fireEvent.click(screen.getByRole('button', { name: 'Show previous levels' }));
      expectWindow('Location', 'Asia');
      expect(osaka).not.toBeInTheDocument();
      expect(input).not.toHaveAttribute('aria-activedescendant');
      expect(input).toHaveValue('Asia / Japan / Tokyo');

      fireEvent.click(screen.getByRole('button', { name: 'Show next levels' }));
      expectWindow('Asia', 'Japan');
      expect(screen.getByRole('option', { name: 'Tokyo' })).toHaveAttribute(
        'aria-selected',
        'true'
      );
      expect(input).toHaveAttribute(
        'aria-activedescendant',
        screen.getByRole('option', { name: 'Osaka' }).id
      );
      expect(input).toHaveFocus();
      await userEvent.keyboard('{Enter}');
      expect(input).toHaveValue('Asia / Japan / Osaka');
    });

    it.each(['{Enter}', ' '])('does not activate a paged-out leaf with %p', async (key) => {
      const onChange = jest.fn();
      render(
        <Cascader
          data={data}
          label="Location"
          maxDisplayedLevels={2}
          defaultValue={['asia', 'jp', 'tokyo']}
          onChange={onChange}
        />
      );

      const input = screen.getByRole('combobox');
      input.focus();
      await userEvent.keyboard('{Enter}');
      fireEvent.click(screen.getByRole('button', { name: 'Show previous levels' }));
      await userEvent.keyboard(key);
      expect(onChange).not.toHaveBeenCalled();
      expect(input).toHaveValue('Asia / Japan / Tokyo');
      expect(input).toHaveFocus();

      fireEvent.click(screen.getByRole('button', { name: 'Show next levels' }));
      await userEvent.keyboard(key);
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(input).toHaveValue('');
    });

    it('does not substitute an ancestor for a current option missing during a refresh', async () => {
      const props = { label: 'Location', defaultValue: ['asia', 'jp', 'tokyo'] };
      const { rerender } = render(<Cascader {...props} data={data} />);
      const input = screen.getByRole('combobox');
      input.focus();
      await userEvent.keyboard('{Enter}');
      rerender(<Cascader {...props} data={[{ value: 'asia', label: 'Asia' }]} />);
      expect(input).toHaveAttribute('aria-controls', screen.getByRole('listbox').id);
      expect(input).not.toHaveAttribute('aria-activedescendant');

      rerender(<Cascader {...props} data={data} />);
      expect(input).toHaveAttribute(
        'aria-activedescendant',
        screen.getByRole('option', { name: 'Tokyo' }).id
      );
    });

    it('points aria-activedescendant at the keyboard-current option', async () => {
      render(<Cascader {...defaultProps} label="Location" />);
      const input = screen.getByRole('combobox');
      input.focus();
      await userEvent.keyboard('{ArrowDown}');
      const asia = screen.getByRole('option', { name: 'Asia' });
      expect(input).toHaveAttribute('aria-activedescendant', asia.id);
      expect(asia).toHaveAttribute('data-current', 'true');
      await userEvent.keyboard('{ArrowRight}');
      expect(input).toHaveAttribute(
        'aria-activedescendant',
        screen.getByRole('option', { name: 'Japan' }).id
      );
    });

    it('does not set aria-activedescendant during pointer navigation', async () => {
      render(<Cascader {...defaultProps} />);
      const input = screen.getByRole('combobox');
      await userEvent.click(input);
      expect(input).not.toHaveAttribute('aria-activedescendant');
    });

    it('marks the committed value with aria-selected', async () => {
      render(<Cascader {...defaultProps} defaultValue={['asia', 'jp', 'tokyo']} dropdownOpened />);
      expect(screen.getByRole('option', { name: 'Tokyo' })).toHaveAttribute(
        'aria-selected',
        'true'
      );
      expect(screen.getByRole('option', { name: 'Osaka' })).not.toHaveAttribute(
        'aria-selected',
        'true'
      );
      expect(screen.getByRole('option', { name: 'Asia' })).not.toHaveAttribute(
        'aria-selected',
        'true'
      );
    });

    it('labels every column and lists all visible columns in aria-controls', () => {
      render(
        <Cascader
          {...defaultProps}
          label="Location"
          defaultValue={['asia', 'jp', 'tokyo']}
          dropdownOpened
        />
      );
      const listboxes = screen.getAllByRole('listbox');
      expect(listboxes).toHaveLength(3);
      expect(listboxes[0]).toHaveAccessibleName('Location');
      expect(listboxes[1]).toHaveAccessibleName('Asia');
      expect(listboxes[2]).toHaveAccessibleName('Japan');
      const ids = listboxes.map((listbox) => listbox.id);
      expect(new Set(ids).size).toBe(3);
      expect(screen.getByRole('combobox')).toHaveAttribute('aria-controls', ids.join(' '));
    });

    it('builds valid option ids for values with spaces', async () => {
      const spacedData: CascaderOption[] = [
        { value: 'north america', children: [{ value: 'new york' }, { value: 'los "angeles"' }] },
        { value: 'south america', children: [{ value: 'lima' }] },
      ];
      render(<Cascader data={spacedData} label="Location" />);
      const input = screen.getByRole('combobox');
      input.focus();
      await userEvent.keyboard('{ArrowDown}{ArrowRight}{ArrowDown}');
      const activeId = input.getAttribute('aria-activedescendant')!;
      expect(activeId).not.toMatch(/[\s"]/);
      expect(document.getElementById(activeId)).toHaveTextContent('los "angeles"');
      const ids = screen.getAllByRole('option').map((option) => option.id);
      expect(ids.every((optionId) => !/[\s"]/.test(optionId))).toBe(true);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it('gives options with the same position under different parents different ids', async () => {
      render(<Cascader {...defaultProps} />);
      const input = screen.getByRole('combobox');
      input.focus();
      await userEvent.keyboard('{ArrowDown}{ArrowRight}');
      const japanId = input.getAttribute('aria-activedescendant');
      await userEvent.keyboard('{ArrowLeft}{ArrowDown}{ArrowRight}');
      expect(screen.getByRole('option', { name: 'France' })).toHaveAttribute('data-current');
      expect(input.getAttribute('aria-activedescendant')).not.toBe(japanId);
    });

    it('has no axe violations with open columns', async () => {
      const { container } = await renderWithAct(
        <Cascader
          {...defaultProps}
          label="Location"
          defaultValue={['asia', 'jp', 'tokyo']}
          dropdownOpened
        />
      );
      expect.extend(toHaveNoViolations);
      expect(await axe(container)).toHaveNoViolations();
    });
  });

  describe('column mode keyboard', () => {
    function getCurrent() {
      return document.querySelector('[data-current]')?.textContent;
    }

    it('swaps ArrowLeft and ArrowRight in RTL', async () => {
      render(
        <DirectionProvider initialDirection="rtl">
          <Cascader {...defaultProps} />
        </DirectionProvider>
      );
      const input = screen.getByRole('combobox');
      input.focus();
      await userEvent.keyboard('{ArrowDown}{ArrowRight}');
      expect(screen.queryByRole('option', { name: 'Japan' })).toBe(null);
      await userEvent.keyboard('{ArrowLeft}');
      expect(getCurrent()).toBe('Japan');
      await userEvent.keyboard('{ArrowRight}');
      expect(screen.queryByRole('option', { name: 'Japan' })).toBe(null);
      expect(getCurrent()).toBe('Asia');
    });

    it('opens the dropdown with the forward arrow key in RTL', async () => {
      render(
        <DirectionProvider initialDirection="rtl">
          <Cascader {...defaultProps} />
        </DirectionProvider>
      );
      const input = screen.getByRole('combobox');
      input.focus();
      await userEvent.keyboard('{ArrowRight}');
      expect(screen.queryByRole('option', { name: 'Asia' })).toBe(null);
      await userEvent.keyboard('{ArrowLeft}');
      expect(screen.getByRole('option', { name: 'Asia' })).toBeVisible();
    });

    it('moves to the first and last enabled options with Home and End', async () => {
      render(<Cascader {...defaultProps} />);
      screen.getByRole('combobox').focus();
      await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowRight}');
      expect(getCurrent()).toBe('France');
      await userEvent.keyboard('{End}');
      expect(getCurrent()).toBe('France');
      await userEvent.keyboard('{ArrowUp}{Home}');
      expect(getCurrent()).toBe('France');
      await userEvent.keyboard('{ArrowLeft}{Home}');
      expect(getCurrent()).toBe('Asia');
      await userEvent.keyboard('{End}');
      expect(getCurrent()).toBe('Europe');
    });

    it('supports typeahead in the current column', async () => {
      render(<Cascader {...defaultProps} />);
      screen.getByRole('combobox').focus();
      await userEvent.keyboard('{ArrowDown}');
      await userEvent.keyboard('e');
      expect(getCurrent()).toBe('Europe');
      await userEvent.keyboard('{ArrowLeft}{ArrowRight}');
      expect(getCurrent()).toBe('France');
    });

    it('selects the current option with Space', async () => {
      const spy = jest.fn();
      render(<Cascader {...defaultProps} defaultValue={['asia', 'jp', 'tokyo']} onChange={spy} />);
      screen.getByRole('combobox').focus();
      await userEvent.keyboard('{Enter}{ArrowDown}');
      expect(getCurrent()).toBe('Osaka');
      await userEvent.keyboard(' ');
      expect(spy).toHaveBeenCalledWith(['asia', 'jp', 'osaka'], expect.any(Array));
    });

    it('types a space in searchable mode', async () => {
      render(<Cascader {...defaultProps} searchable />);
      const input = screen.getByRole('combobox');
      await userEvent.type(input, 'south korea');
      expect(input).toHaveValue('south korea');
    });

    it('scrolls the current option into view on keyboard moves', async () => {
      const scrollIntoView = jest.fn();
      const original = HTMLElement.prototype.scrollIntoView;
      HTMLElement.prototype.scrollIntoView = scrollIntoView;
      render(<Cascader {...defaultProps} />);
      screen.getByRole('combobox').focus();
      await userEvent.keyboard('{ArrowDown}{ArrowDown}');
      const europe = screen.getByRole('option', { name: 'Europe' });
      expect(scrollIntoView.mock.contexts.at(-1)).toBe(europe);
      expect(scrollIntoView).toHaveBeenLastCalledWith({ block: 'nearest' });
      HTMLElement.prototype.scrollIntoView = original;
    });
  });

  it('ignores hover caused by a layout shift under a resting pointer', () => {
    render(
      <Cascader {...defaultProps} expandTrigger="hover" safeAreaPolygon={false} dropdownOpened />
    );
    fireEvent.mouseMove(document, { clientX: 180, clientY: 15 });
    fireEvent.mouseOver(screen.getByRole('option', { name: 'Asia' }), {
      clientX: 180,
      clientY: 15,
    });
    expect(screen.getByRole('option', { name: 'Japan' })).toBeInTheDocument();

    fireEvent.mouseOver(screen.getByRole('option', { name: 'Japan' }), {
      clientX: 180,
      clientY: 15,
    });
    expect(screen.queryByRole('option', { name: 'Tokyo' })).toBe(null);

    fireEvent.mouseMove(document, { clientX: 181, clientY: 15 });
    expect(screen.getByRole('option', { name: 'Tokyo' })).toBeInTheDocument();
  });

  it('expands every hovered option when hover events have no coordinates', async () => {
    const { unmount } = render(
      <Cascader {...defaultProps} expandTrigger="hover" safeAreaPolygon={false} dropdownOpened />
    );
    fireEvent.mouseOver(screen.getByRole('option', { name: 'Asia' }));
    fireEvent.mouseOver(screen.getByRole('option', { name: 'Europe' }));
    expect(screen.getByRole('option', { name: 'France' })).toBeInTheDocument();
    unmount();

    render(
      <Cascader {...defaultProps} expandTrigger="hover" safeAreaPolygon={false} dropdownOpened />
    );
    await userEvent.hover(screen.getByRole('option', { name: 'Asia' }));
    await userEvent.hover(screen.getByRole('option', { name: 'Europe' }));
    expect(screen.getByRole('option', { name: 'France' })).toBeInTheDocument();
  });

  it.each(['click', 'hover'] as const)(
    'keeps keyboard navigation when a column opens under a resting pointer (%s)',
    async (expandTrigger) => {
      render(<Cascader {...defaultProps} expandTrigger={expandTrigger} safeAreaPolygon={false} />);
      const input = screen.getByRole('combobox');
      await userEvent.click(input);
      fireEvent.mouseMove(document, { clientX: 300, clientY: 50 });
      await userEvent.keyboard('{ArrowDown}{ArrowRight}');
      fireEvent.mouseOver(screen.getByRole('option', { name: 'South Korea' }), {
        clientX: 300,
        clientY: 50,
      });
      const japan = screen.getByRole('option', { name: 'Japan' });
      expect(japan).toHaveAttribute('data-current');
      expect(input).toHaveAttribute('aria-activedescendant', japan.id);
      expect(screen.queryByRole('option', { name: 'Seoul' })).toBe(null);

      await userEvent.keyboard('{ArrowDown}');
      expect(screen.getByRole('option', { name: 'South Korea' })).toHaveAttribute('data-current');
    }
  );

  it.each(['click', 'hover'] as const)(
    'ignores a mousemove that does not change the pointer position (%s)',
    async (expandTrigger) => {
      render(<Cascader {...defaultProps} expandTrigger={expandTrigger} safeAreaPolygon={false} />);
      const input = screen.getByRole('combobox');
      await userEvent.click(input);
      fireEvent.mouseMove(document, { clientX: 300, clientY: 50 });
      await userEvent.keyboard('{ArrowDown}{ArrowRight}');
      const southKorea = screen.getByRole('option', { name: 'South Korea' });
      fireEvent.mouseOver(southKorea, { clientX: 300, clientY: 50 });
      fireEvent.mouseMove(southKorea, { clientX: 300, clientY: 50 });

      const japan = screen.getByRole('option', { name: 'Japan' });
      expect(japan).toHaveAttribute('data-current');
      expect(input).toHaveAttribute('aria-activedescendant', japan.id);
      expect(screen.queryByRole('option', { name: 'Seoul' })).toBe(null);

      fireEvent.mouseMove(southKorea, { clientX: 301, clientY: 50 });
      expect(japan).not.toHaveAttribute('data-current');
      expect(input).not.toHaveAttribute('aria-activedescendant');
    }
  );

  it('keeps the keyboard path when the columns shrink away from a resting pointer', async () => {
    render(<Cascader {...defaultProps} expandTrigger="hover" safeAreaPolygon={false} />);
    await userEvent.click(screen.getByRole('combobox'));
    fireEvent.mouseMove(document, { clientX: 300, clientY: 50 });
    await userEvent.keyboard('{ArrowDown}{ArrowRight}{ArrowLeft}');
    const asia = screen.getByRole('option', { name: 'Asia' });
    fireEvent.mouseLeave(asia.closest('.mantine-Cascader-columnsList')!, {
      clientX: 300,
      clientY: 50,
    });
    expect(asia).toHaveAttribute('data-current');
  });

  it.each([true, false])(
    'keeps text feedback live across opening, searching and reopening (keepMounted: %s)',
    async (keepMounted) => {
      const props = {
        label: 'Location',
        searchable: true,
        comboboxProps: { keepMounted },
        classNames: { columnEmpty: 'empty-column', empty: 'empty-results' },
      };
      const { rerender } = render(
        <Cascader {...props} data={[]} loading nothingFoundMessage="Loading stops" />
      );
      const input = screen.getByRole('combobox');
      const status = screen.getByRole('status');
      expect(status).toBeEmptyDOMElement();

      await userEvent.tab();
      expect(screen.getByRole('status')).toBe(status);
      expect(status).toHaveTextContent('Loading stops');
      expect(document.querySelector('.empty-column')).toHaveTextContent('Loading stops');
      expect(input).toHaveAttribute('aria-busy', 'true');
      expect(input).toHaveAttribute('aria-expanded', 'false');
      expect(input).not.toHaveAttribute('aria-controls');

      await userEvent.keyboard('p');
      expect(screen.getByRole('status')).toBe(status);
      expect(status).toHaveTextContent('Loading stops');
      expect(document.querySelector('.empty-results')).toHaveTextContent('Loading stops');
      await userEvent.keyboard('{Escape}');
      expect(status).toBeEmptyDOMElement();
      expect(input).toHaveAttribute('aria-busy', 'true');
      expect(input).toHaveFocus();

      await userEvent.keyboard('p');
      expect(screen.getByRole('status')).toBe(status);
      expect(status).toHaveTextContent('Loading stops');
      rerender(<Cascader {...props} data={data} nothingFoundMessage="No stops" />);
      expect(status).toBeEmptyDOMElement();
      expect(input).not.toHaveAttribute('aria-busy');
      expect(input).toHaveValue('p');
      expect(input).toHaveAttribute('aria-controls', screen.getByRole('listbox').id);

      await userEvent.keyboard('{Escape}z');
      expect(screen.getByRole('status')).toBe(status);
      expect(status).toHaveTextContent('No stops');
      expect(input).not.toHaveAttribute('aria-activedescendant');
      await userEvent.tab();
      expect(status).toBeEmptyDOMElement();
    }
  );

  it('only announces feedback when the controlled dropdown can display it', async () => {
    const props = { data: [], nothingFoundMessage: 'No stops', dropdownOpened: true };
    const { rerender } = render(<Cascader {...props} dropdownOpened={false} />);
    const status = screen.getByRole('status');
    await userEvent.click(screen.getByRole('combobox'));
    expect(status).toBeEmptyDOMElement();
    rerender(<Cascader {...props} />);
    expect(status).toHaveTextContent('No stops');
    rerender(<Cascader {...props} readOnly />);
    expect(status).toBeEmptyDOMElement();
    const input = screen.getByRole('textbox');
    rerender(<Cascader {...props} readOnly dropdownOpened={false} />);
    expect(input).not.toHaveAttribute('data-expanded');
    rerender(<Cascader {...props} readOnly />);
    expect(input).toHaveAttribute('data-expanded', 'true');
    expect(status).toBeEmptyDOMElement();
    rerender(<Cascader {...props} />);
    expect(screen.getByRole('combobox', { expanded: false })).toBe(input);
    expect(status).toHaveTextContent('No stops');
    rerender(<Cascader {...props} disabled />);
    expect(status).toBeEmptyDOMElement();
    rerender(<Cascader {...props} comboboxProps={{ disabled: true }} />);
    expect(status).toBeEmptyDOMElement();
  });

  it.each([true, false])(
    'renders rich feedback once in the dropdown status (withColumns: %s)',
    (withColumns) => {
      render(
        <Cascader
          data={[]}
          dropdownOpened
          withColumns={withColumns}
          nothingFoundMessage={<strong id="empty">No stops</strong>}
        />
      );
      const status = screen.getByRole('status');
      expect(status).toContainElement(screen.getByText('No stops'));
      expect(document.querySelector('.mantine-Cascader-dropdown')).toContainElement(status);
    }
  );

  it('only exposes a controlled list once options are available', async () => {
    const { rerender } = render(<Cascader label="Location" data={[]} />);
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    expect(document.querySelector('.mantine-Cascader-dropdown')).toHaveAttribute('data-hidden');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(input).not.toHaveAttribute('aria-controls');

    rerender(<Cascader label="Location" data={[]} loading nothingFoundMessage="Loading stops" />);
    expect(document.querySelector('.mantine-Cascader-dropdown')).not.toHaveAttribute('data-hidden');
    expect(screen.getByRole('status')).toHaveTextContent('Loading stops');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(input).toHaveAttribute('aria-busy', 'true');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(input).not.toHaveAttribute('aria-controls');
    expect(input).not.toHaveAttribute('aria-activedescendant');

    rerender(<Cascader label="Location" data={data} />);
    expect(document.querySelector('.mantine-Cascader-dropdown')).not.toHaveAttribute('data-hidden');
    expect(screen.queryByText('Loading stops')).not.toBeInTheDocument();
    expect(input).not.toHaveAttribute('aria-busy');
    expect(input).toHaveAttribute('aria-expanded', 'true');
    const root = screen.getByRole('listbox', { name: 'Location' });
    expect(input).toHaveAttribute('aria-controls', root.id);
  });

  it('does not show the dropdown when a search has no results', async () => {
    render(<Cascader {...defaultProps} searchable />);
    await userEvent.type(screen.getByRole('combobox'), 'zzz');
    expect(document.querySelector('.mantine-Cascader-dropdown')).toHaveAttribute('data-hidden');
  });

  describe('search', () => {
    it('resets the highlighted result when the query changes', async () => {
      const spy = jest.fn();
      render(<Cascader {...defaultProps} searchable onChange={spy} />);
      const input = screen.getByRole('combobox');
      await userEvent.type(input, 'o');
      await userEvent.keyboard('{ArrowDown}{ArrowDown}');
      await userEvent.type(input, 's');
      expect(document.querySelector('[data-combobox-selected]')).toBe(null);
      await userEvent.keyboard('{ArrowDown}{Enter}');
      expect(spy).toHaveBeenCalledWith(['asia', 'jp', 'osaka'], expect.any(Array));
    });

    it('keeps the query when a controlled value is rebuilt on every render', async () => {
      function Wrapper() {
        const [stored, setStored] = useState('asia/jp/tokyo');
        const [search, setSearch] = useState('');
        return (
          <Cascader
            {...defaultProps}
            searchable
            value={stored ? stored.split('/') : null}
            onChange={(val) => setStored(val ? val.join('/') : '')}
            searchValue={search}
            onSearchChange={setSearch}
          />
        );
      }

      render(<Wrapper />);
      const input = screen.getByRole('combobox');
      await userEvent.clear(input);
      await userEvent.type(input, 'fra');
      expect(input).toHaveValue('fra');
    });

    it('does not call onSearchChange on mount', () => {
      const spy = jest.fn();
      render(<Cascader {...defaultProps} searchable searchValue="eur" onSearchChange={spy} />);
      expect(spy).not.toHaveBeenCalled();
      expect(screen.getByRole('combobox')).toHaveValue('eur');
    });

    it('displays a controlled initial value in the search input', () => {
      render(<Cascader {...defaultProps} searchable value={['asia', 'jp', 'tokyo']} />);
      expect(screen.getByRole('combobox')).toHaveValue('Asia / Japan / Tokyo');
    });

    it('displays the value when data arrives after it', () => {
      const spy = jest.fn();
      const { rerender } = render(
        <Cascader
          {...defaultProps}
          data={[]}
          searchable
          defaultValue={['asia', 'jp', 'tokyo']}
          onSearchChange={spy}
        />
      );
      expect(spy).not.toHaveBeenCalled();
      rerender(
        <Cascader
          {...defaultProps}
          searchable
          defaultValue={['asia', 'jp', 'tokyo']}
          onSearchChange={spy}
        />
      );
      expect(screen.getByRole('combobox')).toHaveValue('Asia / Japan / Tokyo');
    });

    it('keeps the typed query when data changes while the dropdown is open', async () => {
      const { rerender } = render(
        <Cascader {...defaultProps} searchable defaultValue={['asia', 'jp', 'tokyo']} />
      );
      const input = screen.getByRole('combobox');
      await userEvent.clear(input);
      await userEvent.type(input, 'fra');
      rerender(
        <Cascader
          {...defaultProps}
          data={[...data]}
          searchable
          defaultValue={['asia', 'jp', 'tokyo']}
          formatValue={({ options }) => options.map((option) => option.label).join(' > ')}
        />
      );
      expect(input).toHaveValue('fra');
    });

    it('leaves Home and End to the input in column mode', async () => {
      render(<Cascader {...defaultProps} searchable />);
      const input = screen.getByRole('combobox');
      await userEvent.click(input);
      await userEvent.keyboard('{ArrowDown}{ArrowDown}');
      expect(screen.getByRole('option', { name: 'Europe' })).toHaveAttribute('data-current');
      expect(fireEvent.keyDown(input, { key: 'Home' })).toBe(true);
      expect(fireEvent.keyDown(input, { key: 'End' })).toBe(true);
      expect(screen.getByRole('option', { name: 'Europe' })).toHaveAttribute('data-current');
    });

    it('syncs the query when the value changes', async () => {
      const { rerender } = render(<Cascader {...defaultProps} searchable value={null} />);
      rerender(<Cascader {...defaultProps} searchable value={['europe', 'fr', 'paris']} />);
      expect(screen.getByRole('combobox')).toHaveValue('Europe / France / Paris');
      rerender(<Cascader {...defaultProps} searchable value={null} />);
      expect(screen.getByRole('combobox')).toHaveValue('');
    });
  });
});
