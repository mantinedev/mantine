import { useState } from 'react';
import { fireEvent } from '@testing-library/react';
import {
  externalInputFill,
  focusedAutofill,
  inputDefaultProps,
  inputStylesApiSelectors,
  render,
  screen,
  tests,
  userEvent,
} from '@mantine-tests/core';
import { MultiSelect, MultiSelectProps, MultiSelectStylesNames } from './MultiSelect';

const defaultProps: MultiSelectProps = {
  ...inputDefaultProps,
  data: ['test-1', 'test-2'],
};

describe('@mantine/core/MultiSelect', () => {
  tests.axe([
    <MultiSelect aria-label="test-label" data={['test-1', 'test-2']} key="1" />,
    <MultiSelect label="test-label" data={['test-1', 'test-2']} key="2" />,
    <MultiSelect label="test-label" error data={['test-1', 'test-2']} key="3" />,
    <MultiSelect
      label="test-label"
      error="test-error"
      id="test"
      data={['test-1', 'test-2']}
      key="4"
    />,
    <MultiSelect
      label="test-label"
      description="test-description"
      data={['test-1', 'test-2']}
      key="5"
    />,
    <MultiSelect label="test-label" data={['test-1', 'test-2']} dropdownOpened key="6" />,
  ]);

  tests.itSupportsSystemProps<MultiSelectProps, MultiSelectStylesNames>({
    component: MultiSelect,
    props: defaultProps,
    displayName: '@mantine/core/MultiSelect',
    stylesApiSelectors: [...inputStylesApiSelectors],
  });

  tests.itSupportsInputProps<MultiSelectProps>({
    component: MultiSelect,
    props: defaultProps,
    selector: 'input',
  });

  tests.itSupportsSharedInputDefaults<MultiSelectProps>({
    component: MultiSelect,
    props: defaultProps,
    componentName: 'MultiSelect',
  });

  it('supports uncontrolled state', async () => {
    render(<MultiSelect {...defaultProps} name="test-multi-select" />);
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(screen.getByRole('option', { name: 'test-1' }));
    expect(document.querySelector('input[name="test-multi-select"]')).toHaveValue('test-1');

    await userEvent.click(screen.getByRole('option', { name: 'test-2' }));
    expect(document.querySelector('input[name="test-multi-select"]')).toHaveValue('test-1,test-2');
  });

  it('supports controlled state', async () => {
    const spy = jest.fn();
    render(
      <MultiSelect {...defaultProps} value={['test-1']} onChange={spy} name="test-multi-select" />
    );
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(screen.getByRole('option', { name: 'test-2' }));
    expect(document.querySelector('input[name="test-multi-select"]')).toHaveValue('test-1');
    expect(spy).toHaveBeenLastCalledWith(['test-1', 'test-2']);
  });

  it('supports defaultValue', () => {
    render(<MultiSelect {...defaultProps} defaultValue={['test-1']} name="test-multi-select" />);
    expect(document.querySelector('input[name="test-multi-select"]')).toHaveValue('test-1');
  });

  it('allows controlling dropdown state with dropdownOpened prop', async () => {
    const { rerender } = render(<MultiSelect {...defaultProps} dropdownOpened />);
    expect(screen.getByRole('listbox')).toBeVisible();
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.getByRole('listbox')).toBeVisible();

    rerender(<MultiSelect {...defaultProps} dropdownOpened={false} />);
    expect(screen.queryByRole('listbox')).toBe(null);
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.queryByRole('listbox')).toBe(null);
  });

  it('displays the nothing found message if no options matched the search query', async () => {
    render(<MultiSelect {...defaultProps} searchable nothingFoundMessage="Nothing found" />);
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.type(screen.getByRole('combobox'), 'test-3');
    expect(screen.getByText('Nothing found')).toBeVisible();
  });

  it('displays the nothing found message if there is no data', async () => {
    render(<MultiSelect {...defaultProps} data={[]} nothingFoundMessage="No data" />);
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.getByText('No data')).toBeVisible();
  });

  it('retains labels of selected values when data changes', async () => {
    function Demo() {
      const [data, setData] = useState([
        { value: '1', label: 'React' },
        { value: '2', label: 'Angular' },
        { value: '3', label: 'Svelte' },
      ]);

      return (
        <div>
          <button
            type="button"
            onClick={() =>
              setData([
                { value: '4', label: 'Vue' },
                { value: '5', label: 'Ember' },
                { value: '6', label: 'Backbone' },
              ])
            }
          >
            Update data
          </button>
          <MultiSelect data={data} defaultValue={['1', '2']} searchable />
        </div>
      );
    }

    render(<Demo />);
    expect(screen.getAllByText('React').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Angular').length).toBeGreaterThan(0);

    await userEvent.click(screen.getByRole('button', { name: 'Update data' }));

    expect(screen.getAllByText('React').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Angular').length).toBeGreaterThan(0);
  });

  it('calls onRemove when pill remove button is clicked', async () => {
    const spy = jest.fn();
    render(<MultiSelect {...defaultProps} defaultValue={['test-1']} onRemove={spy} />);
    await userEvent.click(document.querySelector('.mantine-Pill-remove')!);
    expect(spy).toHaveBeenCalledWith('test-1');
  });

  it('calls onClear when clear button is clicked', async () => {
    const spy = jest.fn();
    render(
      <MultiSelect
        {...defaultProps}
        defaultValue={['test-1']}
        clearable
        onClear={spy}
        clearButtonProps={{ 'aria-label': 'Clear value' }}
      />
    );
    await userEvent.click(screen.getByLabelText('Clear value'));
    expect(spy).toHaveBeenCalled();
  });

  it('removes last value when backspace is pressed with empty search', async () => {
    render(<MultiSelect {...defaultProps} defaultValue={['test-1', 'test-2']} searchable />);
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.keyboard('{Backspace}');
    expect(
      screen.queryByText('test-2', { selector: '.mantine-Pill-label' })
    ).not.toBeInTheDocument();
    expect(screen.getByText('test-1', { selector: '.mantine-Pill-label' })).toBeInTheDocument();
  });

  it('prevents browser navigation on repeated Backspace in select-only mode', () => {
    const onRemove = jest.fn();
    render(
      <MultiSelect
        name="fruit"
        data={['Apple', { value: 'Fig', label: 'Fig', disabled: true }]}
        defaultValue={['Apple', 'Fig']}
        onRemove={onRemove}
      />
    );
    const input = screen.getByRole('combobox');
    expect(fireEvent.keyDown(input, { key: 'Backspace' })).toBe(false);
    expect(fireEvent.keyDown(input, { key: 'Backspace', repeat: true })).toBe(false);
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onRemove).toHaveBeenCalledWith('Apple');
    expect(document.querySelector('input[name="fruit"]')).toHaveValue('Fig');
  });

  it('keeps native Backspace editing when the query is not empty', async () => {
    const onRemove = jest.fn();
    render(
      <MultiSelect {...defaultProps} searchable defaultValue={['test-1']} onRemove={onRemove} />
    );
    const input = screen.getByRole('combobox');
    await userEvent.type(input, 't{Backspace}');
    expect(input).toHaveValue('');
    expect(onRemove).not.toHaveBeenCalled();
  });

  it('does not remove last value when backspace is pressed and readOnly is set', async () => {
    render(
      <MultiSelect {...defaultProps} defaultValue={['test-1', 'test-2']} searchable readOnly />
    );
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.keyboard('{Backspace}');
    expect(screen.getByText('test-1', { selector: '.mantine-Pill-label' })).toBeInTheDocument();
    expect(screen.getByText('test-2', { selector: '.mantine-Pill-label' })).toBeInTheDocument();
  });

  it('does not remove last value when backspace is pressed during IME composition', () => {
    render(<MultiSelect {...defaultProps} defaultValue={['test-1', 'test-2']} searchable />);
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Backspace', isComposing: true });
    expect(screen.getByText('test-1', { selector: '.mantine-Pill-label' })).toBeInTheDocument();
    expect(screen.getByText('test-2', { selector: '.mantine-Pill-label' })).toBeInTheDocument();
  });

  it('toggles dropdown when space is pressed and searchable is false', async () => {
    render(<MultiSelect {...defaultProps} searchable={false} />);
    // Use focus instead of click to avoid triggering onClick handler
    screen.getByRole('combobox').focus();
    await userEvent.keyboard(' ');
    expect(screen.getByRole('listbox')).toBeVisible();
    await userEvent.keyboard(' ');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('disables unselected options at maxValues until a value is deselected', async () => {
    const onMaxValues = jest.fn();
    render(
      <MultiSelect
        {...defaultProps}
        maxValues={1}
        data={[
          {
            group: 'Options',
            items: ['test-1', 'test-2', { value: 'test-3', label: 'test-3', disabled: true }],
          },
        ]}
        onMaxValues={onMaxValues}
      />
    );
    await userEvent.click(screen.getByRole('combobox'));

    const [first, second, disabled] = screen.getAllByRole('option');
    await userEvent.click(second);
    expect(first).toHaveAttribute('aria-disabled', 'true');
    expect(second).not.toHaveAttribute('aria-disabled');
    await userEvent.click(first);
    await userEvent.click(disabled);
    expect(onMaxValues).toHaveBeenCalledTimes(1);
    expect(first).toHaveAttribute('aria-selected', 'false');

    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(second).toHaveAttribute('aria-selected', 'false');
    expect(first).not.toHaveAttribute('aria-disabled');
    expect(disabled).toHaveAttribute('aria-disabled', 'true');
  });

  it('clears search on change when clearSearchOnChange is true', async () => {
    render(<MultiSelect {...defaultProps} searchable clearSearchOnChange data={['test-1']} />);
    await userEvent.type(screen.getByRole('combobox'), 'test');
    expect(screen.getByRole('combobox')).toHaveValue('test');
    await userEvent.click(screen.getByRole('option', { name: 'test-1' }));
    expect(screen.getByRole('combobox')).toHaveValue('');
  });

  it('does not clear search on change when clearSearchOnChange is false', async () => {
    render(
      <MultiSelect {...defaultProps} searchable clearSearchOnChange={false} data={['test-1']} />
    );
    await userEvent.type(screen.getByRole('combobox'), 'test');
    expect(screen.getByRole('combobox')).toHaveValue('test');
    await userEvent.click(screen.getByRole('option', { name: 'test-1' }));
    expect(screen.getByRole('combobox')).toHaveValue('test');
  });

  it('opens dropdown on focus when openOnFocus is true', async () => {
    render(<MultiSelect {...defaultProps} searchable openOnFocus />);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    await userEvent.tab();
    expect(screen.getByRole('combobox')).toHaveFocus();
    expect(screen.getByRole('listbox')).toBeVisible();
  });

  it('opens on mouse press but not focus when openOnFocus is false', async () => {
    const user = userEvent.setup();
    render(<MultiSelect {...defaultProps} searchable openOnFocus={false} />);
    const input = screen.getByRole('combobox');
    await user.tab();
    expect(input).toHaveFocus();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    await user.pointer({ target: input, keys: '[MouseLeft>]' });
    expect(screen.getByRole('listbox')).toBeVisible();
    await user.pointer('[/MouseLeft]');
    await user.click(input);
    expect(screen.getByRole('listbox')).toBeVisible();
  });

  it('toggles on mouse press on the pills wrapper and the non-searchable field', async () => {
    const user = userEvent.setup();
    render(<MultiSelect {...defaultProps} />);
    const input = screen.getByRole('combobox');
    await user.pointer({ target: input.closest('[data-pills]')!, keys: '[MouseLeft>]' });
    expect(input).toHaveFocus();
    expect(screen.getByRole('listbox')).toBeVisible();
    await user.pointer('[/MouseLeft]');
    expect(input).toHaveAttribute('aria-expanded', 'true');
    await user.pointer({ target: input, keys: '[MouseLeft>]' });
    expect(input).toHaveAttribute('aria-expanded', 'false');
    await user.pointer('[/MouseLeft]');
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('opens on initial autoFocus when searchable', async () => {
    render(<MultiSelect {...defaultProps} searchable autoFocus />);
    expect(screen.getByRole('combobox')).toHaveFocus();
    expect(await screen.findByRole('listbox')).toBeVisible();
  });

  it('focuses the field on click-only activation so Escape can close the dropdown', async () => {
    render(<MultiSelect {...defaultProps} searchable openOnFocus={false} />);
    const input = screen.getByRole('combobox');
    fireEvent.click(input);
    expect(input).toHaveFocus();
    expect(await screen.findByRole('listbox')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  it('toggles once even when the field stops pointerup propagation', async () => {
    render(<MultiSelect {...defaultProps} onPointerUp={(event) => event.stopPropagation()} />);
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    expect(input).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(input);
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  it.each(['[MouseLeft]', '[TouchA]'])(
    'does not open a searchable input on a prevented %s press',
    async (keys) => {
      const onDropdownOpen = jest.fn();
      render(
        <MultiSelect
          {...defaultProps}
          searchable
          onPointerDown={(event) => event.preventDefault()}
          onDropdownOpen={onDropdownOpen}
        />
      );
      await userEvent.pointer({ target: screen.getByRole('combobox'), keys });
      expect(onDropdownOpen).not.toHaveBeenCalled();
    }
  );

  it('does not open when interacting with a draggable pill or its remove button', async () => {
    const user = userEvent.setup();
    const onDropdownOpen = jest.fn();
    const { container } = render(
      <MultiSelect
        {...defaultProps}
        defaultValue={['test-1']}
        searchable
        withPillsReorder
        onDropdownOpen={onDropdownOpen}
      />
    );
    await user.pointer({
      target: screen.getByRole('group', { name: 'test-1' }),
      keys: '[MouseLeft>]',
    });
    expect(onDropdownOpen).not.toHaveBeenCalled();
    await user.pointer('[/MouseLeft]');
    expect(onDropdownOpen).not.toHaveBeenCalled();
    await user.click(container.querySelector('.mantine-Pill-remove')!);
    expect(onDropdownOpen).not.toHaveBeenCalled();
  });

  it.each([{ disabled: true }, { readOnly: true }])(
    'does not open on focus or press when the combobox is %o',
    async (comboboxProps) => {
      const onDropdownOpen = jest.fn();
      render(
        <MultiSelect
          {...defaultProps}
          searchable
          comboboxProps={comboboxProps}
          onDropdownOpen={onDropdownOpen}
        />
      );
      await userEvent.tab();
      await userEvent.click(screen.getByRole('combobox'));
      expect(onDropdownOpen).not.toHaveBeenCalled();
    }
  );

  it('does not open the dropdown when readOnly is set', async () => {
    const onDropdownOpen = jest.fn();
    render(<MultiSelect {...defaultProps} searchable readOnly onDropdownOpen={onDropdownOpen} />);
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(onDropdownOpen).not.toHaveBeenCalled();
  });

  it('does not toggle the dropdown with Space when readOnly is set', () => {
    const onDropdownOpen = jest.fn();
    render(<MultiSelect {...defaultProps} readOnly onDropdownOpen={onDropdownOpen} />);
    fireEvent.keyDown(screen.getByRole('combobox'), { key: ' ' });
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(onDropdownOpen).not.toHaveBeenCalled();
  });

  it('does not open the dropdown when disabled', async () => {
    const onDropdownOpen = jest.fn();
    const { container } = render(
      <MultiSelect {...defaultProps} disabled onDropdownOpen={onDropdownOpen} />
    );
    await userEvent.click(container.querySelector('.mantine-MultiSelect-input')!);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(onDropdownOpen).not.toHaveBeenCalled();
  });

  it('hides picked options when hidePickedOptions is true', async () => {
    render(
      <MultiSelect
        {...defaultProps}
        hidePickedOptions
        data={['test-1', 'test-2']}
        defaultValue={['test-1']}
      />
    );
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.queryByRole('option', { name: 'test-1' })).not.toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'test-2' })).toBeVisible();
  });

  it('does not allow removing disabled option', async () => {
    const onRemove = jest.fn();
    render(
      <MultiSelect
        {...defaultProps}
        data={[{ value: 'test-1', label: 'test-1', disabled: true }, 'test-2']}
        defaultValue={['test-1', 'test-2']}
        onRemove={onRemove}
      />
    );

    const pill1 = screen
      .getByText('test-1', { selector: '.mantine-Pill-label' })
      .closest('.mantine-Pill-root');
    expect(pill1?.querySelector('button')).toBeNull();
  });

  it('does not remove values with Backspace when all selected options are disabled', async () => {
    const onRemove = jest.fn();
    render(
      <MultiSelect
        {...defaultProps}
        data={[
          { value: 'test-1', label: 'test-1', disabled: true },
          { value: 'test-2', label: 'test-2', disabled: true },
        ]}
        defaultValue={['test-1', 'test-2']}
        onRemove={onRemove}
        searchable
      />
    );

    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.keyboard('{Backspace}');

    expect(screen.getByText('test-1', { selector: '.mantine-Pill-label' })).toBeInTheDocument();
    expect(screen.getByText('test-2', { selector: '.mantine-Pill-label' })).toBeInTheDocument();
    expect(onRemove).not.toHaveBeenCalled();
  });

  it('supports custom hidden input divider', () => {
    render(
      <MultiSelect
        {...defaultProps}
        defaultValue={['test-1', 'test-2']}
        hiddenInputValuesDivider="|"
        name="test"
      />
    );
    expect(document.querySelector('input[name="test"]')).toHaveValue('test-1|test-2');
  });

  it('does not change aria-selected of options when the highlighted option changes', async () => {
    render(<MultiSelect data={['ID', 'Tax', 'Total']} defaultValue={['ID', 'Total']} />);
    await userEvent.click(screen.getByRole('combobox'));

    const getAriaSelected = () =>
      screen.getAllByRole('option').map((option) => option.getAttribute('aria-selected'));

    expect(getAriaSelected()).toStrictEqual(['true', 'false', 'true']);

    await userEvent.keyboard('{ArrowDown}');
    expect(getAriaSelected()).toStrictEqual(['true', 'false', 'true']);

    await userEvent.keyboard('{ArrowDown}');
    expect(getAriaSelected()).toStrictEqual(['true', 'false', 'true']);

    await userEvent.keyboard('{ArrowDown}');
    expect(getAriaSelected()).toStrictEqual(['true', 'false', 'true']);
  });

  describe('withPillsReorder', () => {
    const reorderProps: MultiSelectProps = {
      ...defaultProps,
      data: ['a', 'b', 'c'],
      defaultValue: ['a', 'b', 'c'],
      withPillsReorder: true,
    };

    const getPills = (root: ParentNode = document) =>
      Array.from(root.querySelectorAll<HTMLElement>('[data-mantine-pill-index]'));

    function Controlled({ onChangeSpy }: { onChangeSpy?: (value: string[]) => void }) {
      const [value, setValue] = useState(['a', 'b', 'c']);
      return (
        <MultiSelect
          {...defaultProps}
          data={['a', 'b', 'c']}
          withPillsReorder
          value={value}
          onChange={(next) => {
            setValue(next);
            onChangeSpy?.(next);
          }}
        />
      );
    }

    it('exposes the index attribute and keeps pills out of the tab order', () => {
      render(<MultiSelect {...reorderProps} />);
      const pills = getPills();
      expect(pills).toHaveLength(3);
      pills.forEach((pill, index) => {
        expect(pill).toHaveAttribute('tabindex', '-1');
        expect(pill).toHaveAttribute('data-mantine-pill-index', String(index));
        expect(pill).toHaveAttribute('draggable', 'true');
        expect(pill).toHaveAttribute('aria-keyshortcuts', 'Alt+ArrowLeft Alt+ArrowRight');
      });
    });

    it('focuses the last pill when ArrowLeft is pressed in the empty input', async () => {
      render(<Controlled />);
      const input = screen.getByRole('combobox');
      input.focus();
      await userEvent.keyboard('{ArrowLeft}');
      const pills = getPills();
      expect(pills[pills.length - 1]).toHaveFocus();
    });

    it('identifies the focused pill by its displayed label after reordering', async () => {
      render(
        <MultiSelect
          data={['Apple', { value: 'b', label: 'Berry' }]}
          defaultValue={['Apple', 'b']}
          withPillsReorder
        />
      );
      screen.getByRole('combobox').focus();
      await userEvent.keyboard('{ArrowLeft}{Alt>}{ArrowLeft}{/Alt}');
      expect(screen.getByRole('group', { name: 'Berry' })).toHaveFocus();
    });

    it('navigates between pills with bare ArrowLeft / ArrowRight', async () => {
      render(<Controlled />);
      const pills = getPills();
      pills[2].focus();
      await userEvent.keyboard('{ArrowLeft}');
      expect(pills[1]).toHaveFocus();
      await userEvent.keyboard('{ArrowLeft}');
      expect(pills[0]).toHaveFocus();
      await userEvent.keyboard('{ArrowRight}');
      expect(pills[1]).toHaveFocus();
    });

    it('does not move focus past the first pill on ArrowLeft', async () => {
      render(<Controlled />);
      const pills = getPills();
      pills[0].focus();
      await userEvent.keyboard('{ArrowLeft}');
      expect(pills[0]).toHaveFocus();
    });

    it('returns focus to the input on ArrowRight from the last pill', async () => {
      render(<Controlled />);
      const pills = getPills();
      pills[pills.length - 1].focus();
      await userEvent.keyboard('{ArrowRight}');
      expect(screen.getByRole('combobox')).toHaveFocus();
    });

    it('returns focus to the search input even when renderPill contains another input', async () => {
      function CustomRenderPill() {
        const [value, setValue] = useState(['a', 'b', 'c']);
        return (
          <MultiSelect
            {...defaultProps}
            data={['a', 'b', 'c']}
            withPillsReorder
            value={value}
            onChange={setValue}
            renderPill={({ value: pillValue, reorderProps }) => (
              <span {...reorderProps} data-testid={`custom-${pillValue}`}>
                <input aria-label={`pill-${pillValue}`} />
              </span>
            )}
          />
        );
      }
      render(<CustomRenderPill />);
      const pills = getPills();
      pills[pills.length - 1].focus();
      await userEvent.keyboard('{ArrowRight}');
      expect(screen.getByRole('combobox')).toHaveFocus();
    });

    it('flips bare arrow navigation in RTL layouts', async () => {
      const original = window.getComputedStyle.bind(window);
      const computedSpy = jest
        .spyOn(window, 'getComputedStyle')
        .mockImplementation((el, pseudo) => {
          const style = original(el as Element, pseudo ?? null);
          Object.defineProperty(style, 'direction', { value: 'rtl', configurable: true });
          return style;
        });
      try {
        render(<Controlled />);
        const pills = getPills();
        pills[2].focus();
        await userEvent.keyboard('{ArrowRight}');
        expect(pills[1]).toHaveFocus();
        await userEvent.keyboard('{ArrowLeft}');
        expect(pills[2]).toHaveFocus();
      } finally {
        computedSpy.mockRestore();
      }
    });

    it('does not steal ArrowLeft when the caret is not at the start', async () => {
      function WithSearch() {
        const [value, setValue] = useState(['a', 'b', 'c']);
        return (
          <MultiSelect
            {...defaultProps}
            data={['a', 'b', 'c', 'd']}
            withPillsReorder
            searchable
            value={value}
            onChange={setValue}
          />
        );
      }
      render(<WithSearch />);
      const input = screen.getByRole('combobox') as HTMLInputElement;
      await userEvent.type(input, 'ab');
      input.setSelectionRange(2, 2);
      await userEvent.keyboard('{ArrowLeft}');
      expect(input).toHaveFocus();
      expect(input.selectionStart).toBe(1);
    });

    it('does not enable reorder when disabled or readOnly', () => {
      const { rerender } = render(<MultiSelect {...reorderProps} disabled />);
      expect(getPills()).toHaveLength(0);

      rerender(<MultiSelect {...reorderProps} disabled={false} readOnly />);
      expect(getPills()).toHaveLength(0);
    });

    it('moves the focused pill forward with Alt+ArrowRight and focus follows', async () => {
      const spy = jest.fn();
      render(<Controlled onChangeSpy={spy} />);
      getPills()[0].focus();
      await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}');
      expect(spy).toHaveBeenLastCalledWith(['b', 'a', 'c']);
      expect(getPills()[1]).toHaveFocus();
    });

    it('moves the focused pill backward with Alt+ArrowLeft and focus follows', async () => {
      const spy = jest.fn();
      render(<Controlled onChangeSpy={spy} />);
      getPills()[2].focus();
      await userEvent.keyboard('{Alt>}{ArrowLeft}{/Alt}');
      expect(spy).toHaveBeenLastCalledWith(['a', 'c', 'b']);
      expect(getPills()[1]).toHaveFocus();
    });

    it('chains multiple moves keeping focus on the same item', async () => {
      const spy = jest.fn();
      render(<Controlled onChangeSpy={spy} />);
      getPills()[0].focus();
      await userEvent.keyboard('{Alt>}{ArrowRight}{ArrowRight}{/Alt}');
      expect(spy).toHaveBeenLastCalledWith(['b', 'c', 'a']);
      expect(getPills()[2]).toHaveFocus();
    });

    it('does not move past the boundary', async () => {
      const spy = jest.fn();
      render(<Controlled onChangeSpy={spy} />);
      getPills()[0].focus();
      await userEvent.keyboard('{Alt>}{ArrowLeft}{/Alt}');
      getPills()[2].focus();
      await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}');
      expect(spy).not.toHaveBeenCalled();
    });

    it('ignores arrow keys without the Alt modifier', async () => {
      const spy = jest.fn();
      render(<Controlled onChangeSpy={spy} />);
      getPills()[0].focus();
      await userEvent.keyboard('{ArrowRight}');
      expect(spy).not.toHaveBeenCalled();
    });

    it('does not restore focus when a controlled parent rejects the change', async () => {
      const spy = jest.fn();
      render(
        <MultiSelect
          {...defaultProps}
          data={['a', 'b', 'c']}
          value={['a', 'b', 'c']}
          onChange={spy}
          withPillsReorder
        />
      );
      const startingPill = getPills()[0];
      startingPill.focus();
      await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}');
      expect(spy).toHaveBeenLastCalledWith(['b', 'a', 'c']);
      expect(startingPill).toHaveFocus();
    });

    it('flips horizontal direction in RTL layouts', async () => {
      const original = window.getComputedStyle.bind(window);
      const computedSpy = jest
        .spyOn(window, 'getComputedStyle')
        .mockImplementation((el, pseudo) => {
          const style = original(el as Element, pseudo ?? null);
          Object.defineProperty(style, 'direction', { value: 'rtl', configurable: true });
          return style;
        });

      try {
        const spy = jest.fn();
        render(<Controlled onChangeSpy={spy} />);
        getPills()[0].focus();
        await userEvent.keyboard('{Alt>}{ArrowLeft}{/Alt}');
        expect(spy).toHaveBeenLastCalledWith(['b', 'a', 'c']);
        expect(getPills()[1]).toHaveFocus();
      } finally {
        computedSpy.mockRestore();
      }
    });
  });

  describe('external input changes (autofill)', () => {
    const autofillProps: MultiSelectProps = {
      ...defaultProps,
      searchable: true,
      name: 'test-multi-select',
      data: ['Germany', 'Armenia'],
    };

    const getHiddenInput = () => document.querySelector('input[name="test-multi-select"]');

    it('selects the option with a matching label', async () => {
      render(<MultiSelect {...autofillProps} />);
      await externalInputFill(screen.getByRole('combobox'), 'Germany');
      expect(getHiddenInput()).toHaveValue('Germany');
    });

    it('ignores label casing and surrounding whitespace when matching', async () => {
      render(<MultiSelect {...autofillProps} />);
      await externalInputFill(screen.getByRole('combobox'), '  gERMANY ');
      expect(getHiddenInput()).toHaveValue('Germany');
    });

    it('does not deselect an option that is already selected', async () => {
      render(<MultiSelect {...autofillProps} defaultValue={['Germany']} />);
      await externalInputFill(screen.getByRole('combobox'), 'Germany');
      expect(getHiddenInput()).toHaveValue('Germany');
    });

    it('does not select more options than maxValues allows', async () => {
      render(<MultiSelect {...autofillProps} defaultValue={['Armenia']} maxValues={1} />);
      await externalInputFill(screen.getByRole('combobox'), 'Germany');
      expect(getHiddenInput()).toHaveValue('Armenia');
    });

    it('does not leave the search value in the input when the label does not match', async () => {
      render(<MultiSelect {...autofillProps} />);
      await externalInputFill(screen.getByRole('combobox'), 'Georgia');
      expect(screen.getByRole('combobox')).toHaveValue('');
      expect(getHiddenInput()).toHaveValue('');
    });

    it('does not change the value of a readOnly MultiSelect', async () => {
      render(<MultiSelect {...autofillProps} readOnly />);
      await externalInputFill(screen.getByRole('combobox'), 'Germany');
      expect(getHiddenInput()).toHaveValue('');
    });

    it('does not open the dropdown', async () => {
      render(<MultiSelect {...autofillProps} />);
      await externalInputFill(screen.getByRole('combobox'), 'Georgia');
      expect(screen.queryByRole('option')).toBe(null);
    });

    it('does not interfere with typing', async () => {
      render(<MultiSelect {...autofillProps} />);
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.type(screen.getByRole('combobox'), 'Germ');
      expect(screen.getByRole('combobox')).toHaveValue('Germ');
      expect(screen.getByRole('option', { name: 'Germany' })).toBeVisible();
      expect(screen.queryByRole('option', { name: 'Armenia' })).toBe(null);
      expect(getHiddenInput()).toHaveValue('');
    });
  });

  describe('autofill suggestion picked in the focused input', () => {
    const autofillProps: MultiSelectProps = {
      ...defaultProps,
      searchable: true,
      name: 'test-multi-select',
      data: ['Germany', 'Armenia'],
    };

    const getHiddenInput = () => document.querySelector('input[name="test-multi-select"]');
    const autofill = (value: string, inputType?: string) =>
      focusedAutofill(screen.getByRole('combobox'), value, inputType);

    it('adds the option with a matching label (Chrome, Safari)', async () => {
      const spy = jest.fn();
      render(<MultiSelect {...autofillProps} defaultValue={['Armenia']} onChange={spy} />);
      await autofill('  gERMANY ');
      expect(spy).toHaveBeenLastCalledWith(['Armenia', 'Germany']);
      expect(screen.getByRole('combobox')).toHaveValue('');
      expect(getHiddenInput()).toHaveValue('Armenia,Germany');
    });

    it('adds the option with a matching label (Firefox, datalist)', async () => {
      render(<MultiSelect {...autofillProps} />);
      await autofill('Germany', 'insertReplacementText');
      expect(getHiddenInput()).toHaveValue('Germany');
    });

    it('does not deselect an option that is already selected', async () => {
      render(<MultiSelect {...autofillProps} defaultValue={['Germany']} />);
      await autofill('Germany');
      expect(screen.getByRole('combobox')).toHaveValue('');
      expect(getHiddenInput()).toHaveValue('Germany');
    });

    it('does not select more options than maxValues allows', async () => {
      const spy = jest.fn();
      render(
        <MultiSelect
          {...autofillProps}
          defaultValue={['Armenia']}
          maxValues={1}
          onMaxValues={spy}
        />
      );
      await autofill('Germany');
      expect(spy).toHaveBeenCalled();
      expect(getHiddenInput()).toHaveValue('Armenia');
    });

    it('keeps the filled in value as search when the label does not match', async () => {
      render(<MultiSelect {...autofillProps} />);
      await autofill('Germ');
      expect(screen.getByRole('combobox')).toHaveValue('Germ');
      expect(screen.getByRole('option', { name: 'Germany' })).toBeVisible();
      expect(getHiddenInput()).toHaveValue('');
    });

    it('does not add an option from a regular typing input event', async () => {
      render(<MultiSelect {...autofillProps} />);
      await autofill('Germany', 'insertText');
      expect(screen.getByRole('combobox')).toHaveValue('Germany');
      expect(getHiddenInput()).toHaveValue('');
    });
  });

  it('passes scrollBehavior to scrollIntoView when options are navigated with keyboard', async () => {
    const spy = jest.spyOn(window.HTMLElement.prototype, 'scrollIntoView');
    render(<MultiSelect {...defaultProps} scrollBehavior="smooth" />);
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.keyboard('{ArrowDown}');
    expect(spy).toHaveBeenLastCalledWith({ block: 'nearest', behavior: 'smooth' });
    spy.mockRestore();
  });

  it('collapses values that exceed maxDisplayedValues into an overflow pill', () => {
    const { container } = render(
      <MultiSelect
        {...defaultProps}
        defaultValue={['test-1', 'test-2', 'test-3']}
        maxDisplayedValues={1}
      />
    );

    const pills = container.querySelectorAll('.mantine-MultiSelect-pill');
    expect(pills).toHaveLength(2);
    expect(pills[0]).toHaveTextContent('test-1');
    expect(pills[1]).toHaveTextContent('+2 more');
    expect(pills[1].querySelector('button')).toBeNull();
  });

  it('keeps pills on one line with wrapPills={false}', () => {
    const { container } = render(
      <MultiSelect
        {...defaultProps}
        defaultValue={['test-1', 'test-2', 'test-3']}
        maxDisplayedValues={1}
        wrapPills={false}
      />
    );

    expect(container.querySelector('.mantine-MultiSelect-pillsList')).toHaveAttribute(
      'data-no-wrap'
    );
    const pills = container.querySelectorAll('.mantine-MultiSelect-pill');
    expect(pills[0]).not.toHaveAttribute('data-overflow');
    expect(pills[1]).toHaveAttribute('data-overflow');
  });

  it('wraps pills by default', () => {
    const { container } = render(
      <MultiSelect {...defaultProps} defaultValue={['test-1', 'test-2']} />
    );
    expect(container.querySelector('.mantine-MultiSelect-pillsList')).not.toHaveAttribute(
      'data-no-wrap'
    );
  });

  it('does not render overflow pill when values fit into maxDisplayedValues', () => {
    const { container } = render(
      <MultiSelect {...defaultProps} defaultValue={['test-1', 'test-2']} maxDisplayedValues={2} />
    );

    expect(container.querySelectorAll('.mantine-MultiSelect-pill')).toHaveLength(2);
    expect(screen.queryByText(/more/)).not.toBeInTheDocument();
  });

  it('supports maxDisplayedValuesContent and does not call renderPill for hidden values', () => {
    const renderPill = jest.fn(({ value }) => <span>{value}</span>);
    const maxDisplayedValuesContent = jest.fn((overflow: number) => `and ${overflow} others`);
    render(
      <MultiSelect
        {...defaultProps}
        defaultValue={['test-1', 'test-2', 'test-3']}
        maxDisplayedValues={1}
        maxDisplayedValuesContent={maxDisplayedValuesContent}
        renderPill={renderPill}
      />
    );

    expect(screen.getByText('and 2 others')).toBeInTheDocument();
    expect(maxDisplayedValuesContent).toHaveBeenCalledWith(2);
    expect(renderPill).toHaveBeenCalledWith(expect.objectContaining({ value: 'test-1' }));
    expect(renderPill).not.toHaveBeenCalledWith(expect.objectContaining({ value: 'test-2' }));
  });

  it('keeps collapsed values in place when visible pills are reordered', async () => {
    const spy = jest.fn();
    const { container } = render(
      <MultiSelect
        {...defaultProps}
        defaultValue={['test-1', 'test-2', 'test-3']}
        maxDisplayedValues={2}
        withPillsReorder
        onChange={spy}
      />
    );

    const getPill = (index: number) =>
      container.querySelector<HTMLElement>(`[data-mantine-pill-index="${index}"]`)!;

    getPill(1).focus();
    await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}');
    expect(spy).not.toHaveBeenCalled();

    getPill(0).focus();
    await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}');
    expect(spy).toHaveBeenLastCalledWith(['test-2', 'test-1', 'test-3']);
    expect(getPill(1)).toHaveFocus();
  });

  it('sets aria-multiselectable on the listbox', async () => {
    render(
      <MultiSelect {...defaultProps} dropdownOpened comboboxProps={{ withinPortal: false }} />
    );
    expect(screen.getByRole('listbox')).toHaveAttribute('aria-multiselectable', 'true');
  });

  it('removes the last value with Backspace, skipping values of disabled options', async () => {
    const onChange = jest.fn();
    const onRemove = jest.fn();
    render(
      <MultiSelect
        {...defaultProps}
        data={[
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B', disabled: true },
        ]}
        defaultValue={['a', 'b']}
        searchable
        onChange={onChange}
        onRemove={onRemove}
      />
    );

    await userEvent.type(screen.getByRole('combobox'), '{Backspace}');
    expect(onRemove).toHaveBeenCalledWith('a');
    expect(onChange).toHaveBeenLastCalledWith(['b']);

    onRemove.mockClear();
    await userEvent.type(screen.getByRole('combobox'), '{Backspace}');
    expect(onRemove).not.toHaveBeenCalled();
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('does not remove values with Backspace when readOnly', async () => {
    const onChange = jest.fn();
    render(
      <MultiSelect {...defaultProps} defaultValue={['test-1']} readOnly onChange={onChange} />
    );
    await userEvent.type(screen.getByRole('combobox'), '{Backspace}');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('deselects an option when it is submitted again from the dropdown', async () => {
    const onChange = jest.fn();
    const onRemove = jest.fn();
    render(
      <MultiSelect
        {...defaultProps}
        defaultValue={['test-1']}
        dropdownOpened
        comboboxProps={{ withinPortal: false }}
        onChange={onChange}
        onRemove={onRemove}
      />
    );

    await userEvent.click(screen.getByRole('option', { name: 'test-1' }));
    expect(onChange).toHaveBeenLastCalledWith([]);
    expect(onRemove).toHaveBeenCalledWith('test-1');
  });

  it('passes typed value to onOptionSubmit', async () => {
    const spy = jest.fn();
    render(
      <MultiSelect<number>
        data={[
          { value: 1, label: 'One' },
          { value: 2, label: 'Two' },
        ]}
        dropdownOpened
        comboboxProps={{ withinPortal: false }}
        onOptionSubmit={spy}
      />
    );
    await userEvent.click(screen.getByRole('option', { name: 'Two' }));
    expect(spy).toHaveBeenCalledWith(2);
  });

  it('clears aria-activedescendant when search changes', async () => {
    render(
      <MultiSelect
        data={['React', 'Angular', 'Vue']}
        searchable
        comboboxProps={{ withinPortal: false, transitionProps: { duration: 0 } }}
      />
    );
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute('aria-activedescendant');
    await userEvent.type(input, 'vu');
    expect(input).not.toHaveAttribute('aria-activedescendant');
  });

  it('sets native required on the input only when no values are selected', () => {
    const { rerender } = render(<MultiSelect {...defaultProps} required value={[]} />);
    expect(screen.getByRole('combobox')).toHaveAttribute('required');
    rerender(<MultiSelect {...defaultProps} required value={['test-1']} />);
    expect(screen.getByRole('combobox')).not.toHaveAttribute('required');
  });

  it('uses the external field name for the listbox, including after filtering', async () => {
    render(
      <>
        <span id="trees">Tree species</span>
        <MultiSelect aria-labelledby="trees" data={['Maple', 'Cedar']} searchable />
      </>
    );
    await userEvent.type(screen.getByRole('combobox', { name: 'Tree species' }), 'ced');
    expect(screen.getByRole('listbox', { name: 'Tree species' })).toHaveTextContent('Cedar');
  });

  it('exposes a pending refresh on the field and options', () => {
    const { rerender } = render(<MultiSelect {...defaultProps} loading dropdownOpened />);
    const input = screen.getByRole('combobox');
    expect(input).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('listbox')).toHaveAttribute('aria-busy', 'true');

    rerender(<MultiSelect {...defaultProps} dropdownOpened />);
    expect(input).not.toHaveAttribute('aria-busy');
    expect(screen.getByRole('listbox')).not.toHaveAttribute('aria-busy');
  });

  it('links listbox to the rendered label with aria-labelledby', () => {
    const { rerender } = render(
      <MultiSelect label="Test label" data={['test-1', 'test-2']} dropdownOpened />
    );
    expect(screen.getByRole('listbox')).toHaveAccessibleName('Test label');

    rerender(
      <MultiSelect
        label="Test label"
        labelProps={{ id: 'custom-label-id' }}
        data={['test-1', 'test-2']}
        dropdownOpened
      />
    );
    expect(screen.getByRole('listbox')).toHaveAttribute('aria-labelledby', 'custom-label-id');
    expect(screen.getByRole('listbox')).toHaveAccessibleName('Test label');
  });

  it('does not reference label in aria-labelledby when label is excluded from inputWrapperOrder', () => {
    render(
      <MultiSelect
        label="Test label"
        aria-label="Test aria-label"
        inputWrapperOrder={['input']}
        data={['test-1', 'test-2']}
        dropdownOpened
      />
    );
    expect(screen.getByRole('listbox')).not.toHaveAttribute('aria-labelledby');
    expect(screen.getByRole('listbox')).toHaveAccessibleName('Test aria-label');
  });

  it('passes loaderProps to the Loader component', () => {
    const { container } = render(
      <MultiSelect data={['test-1']} loading loaderProps={{ className: 'test-loader' }} />
    );
    expect(container.querySelector('.test-loader')).toBeInTheDocument();
  });
});
