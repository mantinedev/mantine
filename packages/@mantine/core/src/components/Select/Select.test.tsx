import React, { useState } from 'react';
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
import { Input } from '../Input';
import { Select, SelectProps, SelectStylesNames } from './Select';

const defaultProps: SelectProps = {
  ...inputDefaultProps,
  data: ['test-1', 'test-2'],
};

function InlineDataSearch() {
  const [, setSearch] = useState('');
  return (
    <Select
      searchable
      data={['React', 'Angular']}
      onSearchChange={setSearch}
      comboboxProps={{ withinPortal: false }}
    />
  );
}

describe('@mantine/core/Select', () => {
  tests.axe([
    <Select aria-label="test-label" data={['test-1', 'test-2']} key="1" />,
    <Select aria-label="test-label" dropdownOpened data={['test-1', 'test-2']} key="2" />,
    <Select label="test-label" data={['test-1', 'test-2']} key="3" />,
    <Select label="test-label" error data={['test-1', 'test-2']} key="4" />,
    <Select label="test-label" error="test-error" id="test" data={['test-1', 'test-2']} key="5" />,
    <Select
      label="test-label"
      description="test-description"
      data={['test-1', 'test-2']}
      key="6"
    />,
  ]);

  tests.itSupportsSystemProps<SelectProps, SelectStylesNames>({
    component: Select,
    props: defaultProps,
    displayName: '@mantine/core/Select',
    stylesApiSelectors: [...inputStylesApiSelectors],
  });

  tests.itSupportsInputProps<SelectProps>({
    component: Select,
    props: defaultProps,
    selector: 'input',
  });

  tests.itSupportsSharedInputDefaults<SelectProps>({
    component: Select,
    props: defaultProps,
    componentName: 'Select',
  });

  it('supports uncontrolled state', async () => {
    render(<Select {...defaultProps} />);
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(screen.getByRole('option', { name: 'test-1' }));
    expect(screen.getByRole('combobox')).toHaveValue('test-1');
  });

  it('allows deselecting option', async () => {
    render(<Select {...defaultProps} defaultValue="test-1" />);
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(screen.getByRole('option', { name: 'test-1' }));
    expect(screen.getByRole('combobox')).toHaveValue('');
  });

  it('does not allow to deselect option if allowDeselect is false', async () => {
    render(<Select {...defaultProps} defaultValue="test-1" allowDeselect={false} />);
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(screen.getByRole('option', { name: 'test-1' }));
    expect(screen.getByRole('combobox')).toHaveValue('test-1');
  });

  it('supports controlled state', async () => {
    const spy = jest.fn();
    render(<Select {...defaultProps} value="test-1" onChange={spy} />);
    expect(screen.getByRole('combobox')).toHaveValue('test-1');
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(screen.getByRole('option', { name: 'test-2' }));
    expect(screen.getByRole('combobox')).toHaveValue('test-1');
    expect(spy).toHaveBeenCalledWith('test-2', { label: 'test-2', value: 'test-2' });
  });

  it('calls onChange with null value and option when selected option is deselected', async () => {
    const spy = jest.fn();
    render(<Select {...defaultProps} defaultValue="test-1" onChange={spy} />);
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(screen.getByRole('option', { name: 'test-1' }));
    expect(spy).toHaveBeenCalledWith(null, null);
  });

  it('calls onChange with null value and option when clear button is clicked', async () => {
    const spy = jest.fn();
    const { container } = render(
      <Select {...defaultProps} defaultValue="test-1" clearable onChange={spy} />
    );
    await userEvent.click(container.querySelector('.mantine-InputClearButton-root')!);
    expect(spy).toHaveBeenCalledWith(null, null);
  });

  it('opens/closes dropdown on input click', async () => {
    render(<Select {...defaultProps} />);
    expect(screen.queryByRole('listbox')).toBe(null);
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.getByRole('listbox')).toBeVisible();
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.queryByRole('listbox')).toBe(null);
  });

  it('closes dropdown when focus leaves non-searchable select', async () => {
    render(
      <>
        <Select {...defaultProps} />
        <button type="button">next</button>
      </>
    );
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.getByRole('listbox')).toBeVisible();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'next' })).toHaveFocus();
    expect(screen.queryByRole('listbox')).toBe(null);
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');
  });

  it('does not announce the previously highlighted option when reopened by click', async () => {
    const user = userEvent.setup();
    render(<Select {...defaultProps} />);
    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute(
      'aria-activedescendant',
      screen.getByRole('option', { name: 'test-1' }).id
    );
    await user.keyboard('{Escape}');
    await user.click(input);
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(input).not.toHaveAttribute('aria-activedescendant');
  });

  it('keeps dropdown open when option is clicked with mouse in non-searchable select', async () => {
    const spy = jest.fn();
    render(<Select {...defaultProps} onChange={spy} />);
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(screen.getByRole('option', { name: 'test-2' }));
    expect(spy).toHaveBeenCalledWith('test-2', expect.objectContaining({ value: 'test-2' }));
    expect(screen.getByRole('combobox')).toHaveFocus();
  });

  it('allows controlling dropdown state with dropdownOpened prop', async () => {
    const { rerender } = render(<Select {...defaultProps} dropdownOpened />);
    expect(screen.getByRole('listbox')).toBeVisible();
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.getByRole('listbox')).toBeVisible();

    rerender(<Select {...defaultProps} dropdownOpened={false} />);
    expect(screen.queryByRole('listbox')).toBe(null);
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.queryByRole('listbox')).toBe(null);
  });

  it('sets aria-disabled on disabled options', () => {
    render(
      <Select
        {...defaultProps}
        dropdownOpened
        data={[
          { value: 'test-1', label: 'test-1' },
          { value: 'test-2', label: 'test-2', disabled: true },
        ]}
      />
    );
    expect(screen.getByRole('option', { name: 'test-1' })).not.toHaveAttribute('aria-disabled');
    expect(screen.getByRole('option', { name: 'test-2' })).toHaveAttribute('aria-disabled', 'true');
  });

  it('allows searching options with searchable prop', async () => {
    render(<Select {...defaultProps} searchable />);
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.type(screen.getByRole('combobox'), 'test-1');
    expect(screen.getByRole('option', { name: 'test-1' })).toBeVisible();
    expect(screen.queryByRole('option', { name: 'test-2' })).toBe(null);
  });

  it.each([0, null])(
    'commits the highlighted replacement with a %s typing delay',
    async (delay) => {
      const user = userEvent.setup({ delay });
      const submit = jest.fn((event: React.FormEvent) => event.preventDefault());
      render(
        <form onSubmit={submit}>
          <Select searchable selectFirstOptionOnChange data={['Apple', 'Banana']} />
          <button type="submit">Save</button>
        </form>
      );

      const input = screen.getByRole<HTMLInputElement>('combobox');
      await user.click(input);
      await user.keyboard('a{Enter}');
      expect(input).toHaveValue('Apple');
      input.select();
      await user.keyboard('b');
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(screen.getByRole('option', { name: 'Banana' })).toHaveAttribute(
        'data-combobox-selected'
      );
      await user.keyboard('{Enter}');
      expect(input).toHaveValue('Banana');
      expect(submit).not.toHaveBeenCalled();
    }
  );

  it.each([
    { refreshed: false, expected: 'Apple' },
    { refreshed: true, expected: 'Banana' },
  ])(
    'uses the rendered options on reopen (refreshed: $refreshed)',
    async ({ refreshed, expected }) => {
      const onOptionSubmit = jest.fn();
      function Example() {
        const [data, setData] = useState(['Apple', 'Banana', 'Cherry']);
        return (
          <Select
            searchable
            selectFirstOptionOnChange
            openOnFocus={false}
            searchValue="Banana"
            defaultValue="Banana"
            comboboxProps={{ keepMounted: true }}
            data={data}
            onDropdownOpen={() => refreshed && setData(['Cherry', 'Banana'])}
            onOptionSubmit={onOptionSubmit}
          />
        );
      }

      render(<Example />);
      await userEvent.tab();
      await userEvent.keyboard(' ');
      expect(screen.getByRole('option', { name: expected })).toHaveAttribute(
        refreshed ? 'data-combobox-active' : 'data-combobox-selected'
      );
      await userEvent.keyboard('{Enter}');
      expect(onOptionSubmit).toHaveBeenCalledWith(expected);
    }
  );

  it('displays nothing found message if no options matched search query', async () => {
    render(<Select {...defaultProps} searchable nothingFoundMessage="Nothing found" />);
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.type(screen.getByRole('combobox'), 'test-3');
    expect(screen.getByText('Nothing found')).toBeVisible();
  });

  it('does not render group labels whose items were filtered out by search', async () => {
    render(
      <Select
        {...defaultProps}
        searchable
        data={[
          { group: 'Europe', items: ['Germany', 'Georgia'] },
          { group: 'Asia', items: ['Japan', 'China'] },
        ]}
      />
    );
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.type(screen.getByRole('combobox'), 'Jap');
    expect(screen.getByRole('option', { name: 'Japan' })).toBeVisible();
    expect(screen.queryByText('Europe')).toBe(null);
    expect(screen.getByText('Asia')).toBeVisible();
  });

  it('displays the nothing found message if there is no data', async () => {
    render(<Select {...defaultProps} data={[]} nothingFoundMessage="No data" />);
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.getByText('No data')).toBeVisible();
  });

  it('allows controlling search value with searchValue prop', async () => {
    render(<Select {...defaultProps} searchable searchValue="test-1" />);
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.getByRole('option', { name: 'test-1' })).toBeVisible();
    expect(screen.queryByRole('option', { name: 'test-2' })).toBe(null);
  });

  it('calls onSearchChange when search value changes', async () => {
    const spy = jest.fn();
    render(<Select {...defaultProps} searchable onSearchChange={spy} />);
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.type(screen.getByRole('combobox'), 'test-1');
    expect(spy).toHaveBeenCalledWith('test-1');
  });

  it('sets input value on the hidden input', async () => {
    render(<Select {...defaultProps} name="test-select" />);
    expect(document.querySelector('input[name="test-select"]')).toHaveValue('');
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(screen.getByRole('option', { name: 'test-1' }));
    expect(screen.getByRole('combobox')).toHaveValue('test-1');
    expect(document.querySelector('input[name="test-select"]')).toHaveValue('test-1');
  });

  it('allows selecting multiple Selects with react testing library', async () => {
    render(
      <>
        <Select label="First" data={['first-1', 'first-2']} />
        <Select label="Second" data={['second-1', 'second-2']} />
      </>
    );

    await userEvent.click(screen.getByRole('combobox', { name: 'First' }));
    expect(screen.queryByRole('listbox', { name: 'First' })).toBeVisible();

    await userEvent.click(screen.getByRole('combobox', { name: 'Second' }));
    expect(screen.queryByRole('listbox', { name: 'Second' })).toBeVisible();
  });

  it('supports dynamically changing data', async () => {
    const Wrapper: React.FunctionComponent = () => {
      const [data, setData] = useState([{ value: '1', label: 'initial-label' }]);
      return (
        <>
          <Select label="First" data={data} value="1" />
          <button type="button" onClick={() => setData([{ value: '1', label: 'new-label' }])}>
            Set Data
          </button>
        </>
      );
    };

    render(<Wrapper />);

    expect(screen.getByRole('combobox')).toHaveValue('initial-label');
    await userEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('combobox')).toHaveValue('new-label');
  });

  it('opens dropdown on focus when openOnFocus is true and searchable', async () => {
    render(<Select {...defaultProps} searchable openOnFocus />);
    expect(screen.queryByRole('listbox')).toBe(null);
    await userEvent.tab();
    expect(screen.getByRole('listbox')).toBeVisible();
  });

  it('does not open dropdown on focus when openOnFocus is false', async () => {
    render(<Select {...defaultProps} searchable openOnFocus={false} />);
    await userEvent.tab();
    expect(screen.getByRole('combobox')).toHaveFocus();
    expect(screen.queryByRole('listbox')).toBe(null);
  });

  it('does not open dropdown on focus when openOnFocus is true but not searchable', async () => {
    render(<Select {...defaultProps} openOnFocus />);
    const input = screen.getByRole('combobox');
    await userEvent.tab();
    expect(input).toHaveFocus();
    expect(screen.queryByRole('listbox')).toBe(null);
  });

  it('does not open the dropdown when readOnly is set', async () => {
    const onDropdownOpen = jest.fn();
    render(<Select {...defaultProps} searchable readOnly onDropdownOpen={onDropdownOpen} />);
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.queryByRole('listbox')).toBe(null);
    expect(onDropdownOpen).not.toHaveBeenCalled();
  });

  it('selects highlighted option on blur when autoSelectOnBlur is true', async () => {
    render(<Select {...defaultProps} searchable autoSelectOnBlur />);
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.tab();
    expect(input).toHaveValue('test-1');
  });

  it('renders loading indicator when loading prop is set', () => {
    const { container } = render(<Select {...defaultProps} loading />);
    expect(container.querySelector('.mantine-Loader-root')).toBeInTheDocument();
  });

  it('supports uncontrolled state with numeric values', async () => {
    render(
      <Select
        data={[
          { value: 1, label: 'One' },
          { value: 2, label: 'Two' },
        ]}
      />
    );
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(screen.getByRole('option', { name: 'One' }));
    expect(screen.getByRole('combobox')).toHaveValue('One');
  });

  it('supports controlled state with numeric values', async () => {
    const spy = jest.fn();
    render(
      <Select
        value={1}
        onChange={spy}
        data={[
          { value: 1, label: 'One' },
          { value: 2, label: 'Two' },
        ]}
      />
    );
    expect(screen.getByRole('combobox')).toHaveValue('One');
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(screen.getByRole('option', { name: 'Two' }));
    expect(spy).toHaveBeenCalledWith(2, { label: 'Two', value: 2 });
  });

  it('allows deselecting option with numeric values', async () => {
    render(
      <Select
        defaultValue={1}
        data={[
          { value: 1, label: 'One' },
          { value: 2, label: 'Two' },
        ]}
      />
    );
    expect(screen.getByRole('combobox')).toHaveValue('One');
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(screen.getByRole('option', { name: 'One' }));
    expect(screen.getByRole('combobox')).toHaveValue('');
  });

  it('inherits classNames and styles from Input.extend defaultProps in theme', () => {
    const theme = {
      components: {
        Input: Input.extend({
          defaultProps: {
            classNames: { input: 'theme-input-class', wrapper: 'theme-wrapper-class' },
            styles: { input: { color: 'rgb(255, 0, 0)' } },
          },
        }),
      },
    };

    render(<Select {...defaultProps} />, theme);
    const input = screen.getByRole('combobox');
    expect(input).toHaveClass('theme-input-class');
    expect(input).toHaveStyle({ color: 'rgb(255, 0, 0)' });
  });

  it('displays clear button when clearable is true and value is set', () => {
    const { container } = render(
      <Select data={['test-1', 'test-2']} value="test-1" clearable onChange={() => {}} />
    );
    expect(container.querySelector('.mantine-InputClearButton-root')).toBeInTheDocument();
  });

  it('does not display clear button when clearable is true and value is null', () => {
    const { container } = render(
      <Select data={['test-1', 'test-2']} value={null} clearable onChange={() => {}} />
    );
    expect(container.querySelector('.mantine-InputClearButton-root')).not.toBeInTheDocument();
  });

  it('displays clear button when clearable is true and value is false', () => {
    const { container } = render(
      <Select
        data={[{ value: false, label: 'False option' }]}
        value={false}
        clearable
        onChange={() => {}}
      />
    );
    expect(container.querySelector('.mantine-InputClearButton-root')).toBeInTheDocument();
  });

  it('displays clear button when clearable is true and value is 0', () => {
    const { container } = render(
      <Select data={[{ value: 0, label: 'Zero option' }]} value={0} clearable onChange={() => {}} />
    );
    expect(container.querySelector('.mantine-InputClearButton-root')).toBeInTheDocument();
  });

  it('displays clear button when clearable is true and value is an empty string', () => {
    const { container } = render(
      <Select
        data={[
          { value: '', label: 'Empty' },
          { value: 'test-1', label: 'Test 1' },
        ]}
        value=""
        clearable
        onChange={() => {}}
      />
    );
    expect(container.querySelector('.mantine-InputClearButton-root')).toBeInTheDocument();
  });

  it('allows to change controlled search value when value is controlled and selected', async () => {
    const Wrapper: React.FunctionComponent = () => {
      const [value, setValue] = useState<string | null>('Angular');
      const [searchValue, setSearchValue] = useState('');

      return (
        <Select
          {...defaultProps}
          value={value}
          onChange={setValue}
          searchable
          searchValue={searchValue}
          onSearchChange={setSearchValue}
          data={['React', 'Angular', 'Svelte']}
        />
      );
    };

    render(<Wrapper />);

    await userEvent.click(screen.getByRole('combobox'));
    // Type backspace to remove last character
    await userEvent.type(screen.getByRole('combobox'), '{backspace}');
    expect(screen.getByRole('combobox')).toHaveValue('Angula');
  });

  describe('external input changes (autofill)', () => {
    const autofillProps: SelectProps = {
      ...defaultProps,
      searchable: true,
      name: 'test-select',
      data: ['Germany', 'Armenia'],
    };

    const getHiddenInput = () => document.querySelector('input[name="test-select"]');

    it('selects the option with a matching label', async () => {
      render(<Select {...autofillProps} />);
      await externalInputFill(screen.getByRole('combobox'), 'Germany');
      expect(screen.getByRole('combobox')).toHaveValue('Germany');
      expect(getHiddenInput()).toHaveValue('Germany');
    });

    it('ignores label casing and surrounding whitespace when matching', async () => {
      render(<Select {...autofillProps} />);
      await externalInputFill(screen.getByRole('combobox'), '  gERMANY ');
      expect(screen.getByRole('combobox')).toHaveValue('Germany');
      expect(getHiddenInput()).toHaveValue('Germany');
    });

    it('matches options nested in groups', async () => {
      render(
        <Select {...autofillProps} data={[{ group: 'Europe', items: ['Germany', 'Georgia'] }]} />
      );
      await externalInputFill(screen.getByRole('combobox'), 'Georgia');
      expect(screen.getByRole('combobox')).toHaveValue('Georgia');
      expect(getHiddenInput()).toHaveValue('Georgia');
    });

    it('does not display a value that was not selected when the label does not match', async () => {
      render(<Select {...autofillProps} />);
      await externalInputFill(screen.getByRole('combobox'), 'Georgia');
      expect(screen.getByRole('combobox')).toHaveValue('');
      expect(getHiddenInput()).toHaveValue('');
    });

    it('restores the label of the selected option when the label does not match', async () => {
      render(<Select {...autofillProps} defaultValue="Armenia" />);
      await externalInputFill(screen.getByRole('combobox'), 'Georgia');
      expect(screen.getByRole('combobox')).toHaveValue('Armenia');
      expect(getHiddenInput()).toHaveValue('Armenia');
    });

    it('does not deselect the option when its own label is filled in', async () => {
      render(<Select {...autofillProps} defaultValue="Armenia" allowDeselect />);
      await externalInputFill(screen.getByRole('combobox'), 'Armenia');
      expect(screen.getByRole('combobox')).toHaveValue('Armenia');
      expect(getHiddenInput()).toHaveValue('Armenia');
    });

    it('does not select anything when several options share the filled in label', async () => {
      render(
        <Select
          {...autofillProps}
          data={[
            { value: '1', label: 'John Smith' },
            { value: '2', label: 'John Smith' },
          ]}
        />
      );

      await externalInputFill(screen.getByRole('combobox'), 'John Smith');
      expect(screen.getByRole('combobox')).toHaveValue('');
      expect(getHiddenInput()).toHaveValue('');
    });

    it('does not select disabled options', async () => {
      render(
        <Select
          {...autofillProps}
          data={[{ value: 'Germany', label: 'Germany', disabled: true }]}
        />
      );
      await externalInputFill(screen.getByRole('combobox'), 'Germany');
      expect(screen.getByRole('combobox')).toHaveValue('');
      expect(getHiddenInput()).toHaveValue('');
    });

    it('calls onChange with the matched option', async () => {
      const spy = jest.fn();
      render(<Select {...autofillProps} onChange={spy} />);
      await externalInputFill(screen.getByRole('combobox'), 'Germany');
      expect(spy).toHaveBeenCalledWith('Germany', { value: 'Germany', label: 'Germany' });
    });

    it('does not call onChange when the label does not match', async () => {
      const spy = jest.fn();
      render(<Select {...autofillProps} onChange={spy} />);
      await externalInputFill(screen.getByRole('combobox'), 'Georgia');
      expect(spy).not.toHaveBeenCalled();
    });

    it('does not call onSearchChange with the filled in value when the label does not match', async () => {
      const spy = jest.fn();
      render(<Select {...autofillProps} onSearchChange={spy} />);
      await externalInputFill(screen.getByRole('combobox'), 'Georgia');
      expect(spy).not.toHaveBeenCalledWith('Georgia');
    });

    it('does not open the dropdown', async () => {
      render(<Select {...autofillProps} />);
      await externalInputFill(screen.getByRole('combobox'), 'Georgia');
      expect(screen.queryByRole('option')).toBe(null);
    });

    it('does not display phantom text in a non-searchable Select', async () => {
      render(<Select {...autofillProps} searchable={false} />);
      await externalInputFill(screen.getByRole('combobox'), 'Georgia');
      expect(screen.getByRole('combobox')).toHaveValue('');
      expect(getHiddenInput()).toHaveValue('');
    });

    it('does not change the value of a readOnly Select', async () => {
      render(<Select {...autofillProps} readOnly defaultValue="Armenia" />);
      await externalInputFill(screen.getByRole('combobox'), 'Germany');
      expect(screen.getByRole('combobox')).toHaveValue('Armenia');
      expect(getHiddenInput()).toHaveValue('Armenia');
    });

    it('does not interfere with typing', async () => {
      render(<Select {...autofillProps} />);
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.type(screen.getByRole('combobox'), 'Germ');
      expect(screen.getByRole('combobox')).toHaveValue('Germ');
      expect(screen.getByRole('option', { name: 'Germany' })).toBeVisible();
      expect(screen.queryByRole('option', { name: 'Armenia' })).toBe(null);
      expect(getHiddenInput()).toHaveValue('');
    });
  });

  describe('autofill suggestion picked in the focused input', () => {
    const autofillProps: SelectProps = {
      ...defaultProps,
      searchable: true,
      name: 'test-select',
      data: ['Germany', 'Armenia'],
    };

    const getHiddenInput = () => document.querySelector('input[name="test-select"]');
    const autofill = (value: string, inputType?: string) =>
      focusedAutofill(screen.getByRole('combobox'), value, inputType);

    it('selects the option with a matching label (Chrome, Safari)', async () => {
      const spy = jest.fn();
      render(<Select {...autofillProps} onChange={spy} />);
      await autofill('  gERMANY ');
      expect(spy).toHaveBeenCalledWith('Germany', { value: 'Germany', label: 'Germany' });
      expect(screen.getByRole('combobox')).toHaveValue('Germany');
      expect(getHiddenInput()).toHaveValue('Germany');
      expect(screen.queryByRole('option')).toBe(null);
    });

    it('selects the option with a matching label (Firefox, datalist)', async () => {
      render(<Select {...autofillProps} defaultValue="Armenia" />);
      await autofill('Germany', 'insertReplacementText');
      expect(screen.getByRole('combobox')).toHaveValue('Germany');
      expect(getHiddenInput()).toHaveValue('Germany');
    });

    it('does not deselect the option when its own label is filled in', async () => {
      render(<Select {...autofillProps} defaultValue="Armenia" allowDeselect />);
      await autofill('Armenia');
      expect(getHiddenInput()).toHaveValue('Armenia');
    });

    it('displays the label of the matched option in controlled mode', async () => {
      function Controlled() {
        const [value, setValue] = useState<string | null>(null);
        return <Select {...autofillProps} value={value} onChange={setValue} />;
      }

      render(<Controlled />);
      await autofill('germany');
      expect(screen.getByRole('combobox')).toHaveValue('Germany');
      expect(getHiddenInput()).toHaveValue('Germany');
    });

    it('restores the label when the controlled value is filled in after editing the search', async () => {
      render(<Select {...autofillProps} value="Germany" />);
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.clear(screen.getByRole('combobox'));
      await userEvent.type(screen.getByRole('combobox'), 'Ger');
      await autofill('Germany');
      expect(screen.getByRole('combobox')).toHaveValue('Germany');
    });

    it('keeps the filled in value as search when the label does not match', async () => {
      render(<Select {...autofillProps} />);
      await autofill('Germ');
      expect(screen.getByRole('combobox')).toHaveValue('Germ');
      expect(screen.getByRole('option', { name: 'Germany' })).toBeVisible();
      expect(getHiddenInput()).toHaveValue('');
    });

    it('does not select an option from a regular typing input event', async () => {
      render(<Select {...autofillProps} />);
      await autofill('Germany', 'insertText');
      expect(screen.getByRole('combobox')).toHaveValue('Germany');
      expect(getHiddenInput()).toHaveValue('');
    });
  });

  it('keeps typed search when data is recreated on every render', async () => {
    render(<InlineDataSearch />);
    await userEvent.type(screen.getByRole('combobox'), 'Ang');
    expect(screen.getByRole('combobox')).toHaveValue('Ang');
  });

  it('passes scrollBehavior to scrollIntoView when options are navigated with keyboard', async () => {
    const spy = jest.spyOn(window.HTMLElement.prototype, 'scrollIntoView');
    render(<Select {...defaultProps} scrollBehavior="smooth" />);
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.keyboard('{ArrowDown}');
    expect(spy).toHaveBeenLastCalledWith({ block: 'nearest', behavior: 'smooth' });
    spy.mockRestore();
  });

  it('sets aria-autocomplete="list" only when searchable', () => {
    const { rerender } = render(<Select {...defaultProps} />);
    expect(screen.getByRole('combobox')).not.toHaveAttribute('aria-autocomplete');
    rerender(<Select {...defaultProps} searchable />);
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-autocomplete', 'list');
  });

  it('passes typed value to onOptionSubmit', async () => {
    const spy = jest.fn();
    render(
      <Select<number>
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

  it('selects option with typeahead and Home/End when not searchable', async () => {
    const spy = jest.fn();
    render(
      <Select
        data={['Apple', 'Banana', 'Blueberry', 'Cherry']}
        onChange={spy}
        comboboxProps={{ withinPortal: false, transitionProps: { duration: 0 } }}
      />
    );
    screen.getByRole('combobox').focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('blu');
    await userEvent.keyboard('{Enter}');
    expect(spy).toHaveBeenLastCalledWith(
      'Blueberry',
      expect.objectContaining({ value: 'Blueberry' })
    );

    await userEvent.keyboard('{Enter}{End}{Enter}');
    expect(spy).toHaveBeenLastCalledWith('Cherry', expect.objectContaining({ value: 'Cherry' }));

    await userEvent.keyboard('{Enter}{Home}{Enter}');
    expect(spy).toHaveBeenLastCalledWith('Apple', expect.objectContaining({ value: 'Apple' }));
  });

  it('links listbox to the rendered label with aria-labelledby', () => {
    const { rerender } = render(
      <Select label="Test label" data={['test-1', 'test-2']} dropdownOpened />
    );
    expect(screen.getByRole('listbox')).toHaveAccessibleName('Test label');

    rerender(
      <Select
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
      <Select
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
});
