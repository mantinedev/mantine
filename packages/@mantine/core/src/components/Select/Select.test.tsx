import React, { createRef, useState } from 'react';
import { act, fireEvent } from '@testing-library/react';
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
import { HeadlessMantineProvider, MantineProvider } from '../../core';
import { type ComboboxVirtualizerProps, useCombobox } from '../Combobox';
import { Input } from '../Input';
import { Select, SelectProps, SelectStylesNames } from './Select';
import { useSelect } from './use-select/use-select';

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
  it('highlights the first match when a changed search is revealed', () => {
    const props = {
      ...defaultProps,
      searchable: true,
      selectFirstOptionOnChange: true,
      autoSelectOnBlur: true,
    };
    const { rerender } = render(<Select {...props} searchValue="" dropdownOpened={false} />);
    rerender(<Select {...props} searchValue="test-2" dropdownOpened={false} />);
    rerender(<Select {...props} searchValue="test-2" dropdownOpened />);
    expect(screen.getByRole('option', { name: 'test-2' })).toHaveAttribute(
      'data-combobox-selected'
    );
  });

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
    render(
      <Select
        {...defaultProps}
        defaultValue="test-1"
        clearable
        clearButtonProps={{ 'aria-label': 'Clear library' }}
        onChange={spy}
      />
    );
    const button = screen.getByRole('button', { name: 'Clear library' });
    expect(button).toHaveAttribute('tabindex', '-1');
    await userEvent.click(button);
    expect(spy).toHaveBeenCalledWith(null, null);
  });

  it('returns focus to the field when the focused clear button is removed', async () => {
    render(<Select {...defaultProps} defaultValue="test-1" clearable />);
    const button = screen.getByRole('button', { name: 'Clear value' });
    button.focus();
    await userEvent.keyboard('[Space]');
    expect(button).not.toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveFocus();
    expect(screen.getByRole('combobox')).toHaveValue('');
  });

  it('preserves focus moved by the clear callback', async () => {
    render(
      <>
        <Select
          {...defaultProps}
          defaultValue="test-1"
          clearable
          onClear={() => screen.getByRole('button', { name: 'Next' }).focus()}
        />
        <button type="button">Next</button>
      </>
    );
    screen.getByRole('button', { name: 'Clear value' }).focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
  });

  it.each(['Backspace', 'Delete'])('clears a non-searchable selection with %s', async (key) => {
    const onChange = jest.fn();
    const onClear = jest.fn();
    render(
      <Select
        data={['Angular', 'Vue']}
        name="library"
        defaultValue="Angular"
        clearable
        allowDeselect={false}
        onChange={onChange}
        onClear={onClear}
      />
    );
    await userEvent.tab();
    const input = screen.getByRole('combobox');
    expect(screen.getByRole('button', { name: 'Clear value' })).toBeInTheDocument();
    await userEvent.keyboard(`{${key}}{${key}}`);
    expect(input).toHaveFocus();
    expect(input).toHaveValue('');
    expect(document.querySelector('input[name="library"]')).toHaveValue('');
    expect(onChange).toHaveBeenCalledWith(null, null);
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('keeps the controlled label and form value until the clear is accepted', async () => {
    const onChange = jest.fn();
    const props = { ...defaultProps, name: 'library', clearable: true, onChange };
    const { rerender } = render(<Select {...props} value="test-1" />);
    await userEvent.tab();
    await userEvent.keyboard('{Backspace}');
    expect(onChange).toHaveBeenCalledWith(null, null);
    expect(screen.getByRole('combobox')).toHaveValue('test-1');
    expect(document.querySelector('input[name="library"]')).toHaveValue('test-1');
    rerender(<Select {...props} value={null} />);
    expect(screen.getByRole('combobox')).toHaveValue('');
    expect(document.querySelector('input[name="library"]')).toHaveValue('');
  });

  it('removes the old label when a controlled clear maps to an unmatched value', async () => {
    function Example() {
      const [value, setValue] = useState('test-1');
      return (
        <Select
          {...defaultProps}
          name="library"
          value={value}
          onChange={(next) => setValue(next ?? '')}
          clearable
        />
      );
    }

    render(<Example />);
    await userEvent.click(screen.getByRole('button', { name: 'Clear value' }));
    expect(screen.getByRole('combobox')).toHaveValue('');
    expect(document.querySelector('input[name="library"]')).toHaveValue('');
  });

  it('starts a new typeahead query after clearing the value', async () => {
    render(<Select data={['Apple', 'Pear', 'React']} defaultValue="React" clearable />);
    await userEvent.tab();
    await userEvent.keyboard('a{Delete}p{Enter}');
    expect(screen.getByRole('combobox')).toHaveValue('Pear');
  });

  it('cancels pending typeahead selection when clearing before the dropdown opens', async () => {
    render(<Select data={['Apple', 'React']} defaultValue="React" clearable autoSelectOnBlur />);
    await userEvent.tab();
    const input = screen.getByRole('combobox');
    fireEvent.keyDown(input, { key: 'a', code: 'KeyA' });
    fireEvent.keyDown(input, { key: 'Backspace', code: 'Backspace' });
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)));
    expect(input).not.toHaveAttribute('aria-activedescendant');
    await userEvent.tab();
    expect(input).toHaveValue('');
  });

  it('keeps the same value on blur when only searchable changes', async () => {
    const props = {
      data: ['Apple', 'React'],
      defaultValue: 'React',
      selectFirstOptionOnChange: true,
      autoSelectOnBlur: true,
    };
    const { rerender } = render(<Select {...props} />);
    await userEvent.tab();
    rerender(<Select {...props} searchable />);
    await userEvent.tab();
    expect(screen.getByRole('combobox')).toHaveValue('React');
  });

  it('drops the highlight when clearing so that blur cannot select it again', async () => {
    render(<Select {...defaultProps} defaultValue="test-1" clearable autoSelectOnBlur />);
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute('aria-activedescendant');
    await userEvent.keyboard('{Delete}');
    expect(input).not.toHaveAttribute('aria-activedescendant');
    await userEvent.tab();
    expect(input).toHaveValue('');
  });

  it.each(['Delete', 'button'])(
    'keeps a controlled selection empty after clearing with %s and blurring',
    async (action) => {
      function Example() {
        const [value, setValue] = useState<string | null>('Vue');
        return (
          <Select
            data={['React', 'Vue']}
            value={value}
            onChange={setValue}
            clearable
            selectFirstOptionOnChange
            autoSelectOnBlur
          />
        );
      }

      render(<Example />);
      await userEvent.tab();
      if (action === 'button') {
        await userEvent.click(screen.getByRole('button', { name: 'Clear value' }));
      } else {
        await userEvent.keyboard('{Delete}');
      }
      const input = screen.getByRole('combobox');
      expect(input).toHaveValue('');
      await userEvent.tab();
      expect(input).not.toHaveFocus();
      expect(input).toHaveValue('');
    }
  );

  it.each([
    { clearable: false },
    { clearable: true, readOnly: true },
    { clearable: true, clearButtonProps: { disabled: true } },
    { clearable: true, onKeyDown: (event: React.KeyboardEvent) => event.preventDefault() },
  ])('does not clear a protected selection with Backspace or Delete: %j', async (props) => {
    const onClear = jest.fn();
    const readOnly = 'readOnly' in props && props.readOnly;
    render(<Select {...defaultProps} {...props} defaultValue="test-1" onClear={onClear} />);
    await userEvent.tab();
    await userEvent.keyboard('{Backspace}{Delete}');
    expect(screen.getByRole(readOnly ? 'textbox' : 'combobox')).toHaveValue('test-1');
    expect(onClear).not.toHaveBeenCalled();
  });

  it('keeps native text editing in searchable clearable inputs', async () => {
    const onClear = jest.fn();
    render(
      <Select {...defaultProps} searchable clearable defaultValue="test-1" onClear={onClear} />
    );
    await userEvent.tab();
    await userEvent.keyboard('{End}{Backspace}{Home}{Delete}');
    expect(screen.getByRole('combobox')).toHaveValue('est-');
    expect(onClear).not.toHaveBeenCalled();
  });

  it('toggles the dropdown on mouse press without toggling again on release', async () => {
    const user = userEvent.setup();
    const onClick = jest.fn();
    render(<Select {...defaultProps} onClick={onClick} />);
    const input = screen.getByRole('combobox');

    await user.pointer({ target: input, keys: '[MouseLeft>]' });
    expect(input).toHaveFocus();
    expect(screen.getByRole('listbox')).toBeVisible();
    expect(onClick).not.toHaveBeenCalled();
    await user.pointer('[/MouseLeft]');
    expect(screen.getByRole('listbox')).toBeVisible();
    expect(onClick).toHaveBeenCalledTimes(1);

    await user.pointer({ target: input, keys: '[MouseLeft>]' });
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    await user.pointer('[/MouseLeft]');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('waits for a tap before opening on touch screens', async () => {
    const user = userEvent.setup();
    render(<Select {...defaultProps} />);
    await user.pointer({ target: screen.getByRole('combobox'), keys: '[TouchA>]' });
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    await user.pointer('[/TouchA]');
    expect(screen.getByRole('listbox')).toBeVisible();
  });

  it('supports click-only activation after releasing the mouse outside the input', async () => {
    const user = userEvent.setup();
    render(<Select {...defaultProps} />);
    const input = screen.getByRole('combobox');
    await user.pointer({ target: input, keys: '[MouseLeft>]' });
    await user.pointer({ target: document.body, keys: '[/MouseLeft]' });
    await user.keyboard('{Escape}');
    fireEvent.click(input, { detail: 1 });
    expect(await screen.findByRole('listbox')).toBeVisible();
  });

  it('ignores secondary mouse buttons and Ctrl+click', async () => {
    const user = userEvent.setup();
    const onDropdownOpen = jest.fn();
    render(<Select {...defaultProps} onDropdownOpen={onDropdownOpen} />);
    const input = screen.getByRole('combobox');
    await user.pointer({ target: input, keys: '[MouseRight][MouseMiddle]' });
    await user.keyboard('{Control>}');
    await user.click(input);
    expect(onDropdownOpen).not.toHaveBeenCalled();
  });

  it.each([{ readOnly: true }, { disabled: true }, { fieldsetDisabled: true }])(
    'ignores presses when interaction is disabled: %j',
    async ({ fieldsetDisabled, ...props }) => {
      const onDropdownOpen = jest.fn();
      render(
        <fieldset disabled={fieldsetDisabled}>
          <Select {...defaultProps} {...props} onDropdownOpen={onDropdownOpen} />
        </fieldset>
      );
      await userEvent.click(screen.getByRole(props.readOnly ? 'textbox' : 'combobox'));
      expect(onDropdownOpen).not.toHaveBeenCalled();
    }
  );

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
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    const status = screen.getByRole('status');
    expect(status).toBeEmptyDOMElement();
    await userEvent.keyboard('test-3');
    expect(status).toHaveTextContent('Nothing found');
    expect(status).toBeVisible();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(input).not.toHaveAttribute('aria-controls');
    await userEvent.keyboard('{Backspace}');
    expect(status).toBeEmptyDOMElement();
    expect(input).toHaveAttribute('aria-controls', screen.getByRole('listbox').id);
  });

  it('does not display a numeric empty message next to matching options', () => {
    render(<Select {...defaultProps} dropdownOpened nothingFoundMessage={0} />);
    expect(screen.queryByText('0')).not.toBeInTheDocument();
  });

  it('only exposes the popup when search results are available', async () => {
    render(<Select {...defaultProps} searchable />);
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowDown}z');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(input).not.toHaveAttribute('aria-controls');
    expect(input).not.toHaveAttribute('aria-activedescendant');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    await userEvent.keyboard('{Backspace}{ArrowDown}');
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(input).toHaveAttribute('aria-controls', screen.getByRole('listbox').id);
    expect(input).toHaveAttribute('aria-activedescendant', screen.getAllByRole('option')[0].id);
  });

  it.each([true, false])(
    'updates the same loading status on open and reopen (keepMounted: %s)',
    async (keepMounted) => {
      const props = {
        label: 'Library',
        loading: true,
        nothingFoundMessage: 'Loading libraries',
        comboboxProps: { keepMounted },
      };
      const { rerender } = render(<Select {...props} data={[]} />);
      const input = screen.getByRole('combobox');
      const status = screen.getByRole('status');
      expect(status).toBeEmptyDOMElement();

      await userEvent.tab();
      await userEvent.keyboard('{Enter}');
      expect(screen.getByRole('status')).toBe(status);
      expect(status).toHaveTextContent('Loading libraries');
      expect(document.querySelector('.mantine-Select-empty')).toHaveTextContent(
        'Loading libraries'
      );
      expect(input).not.toHaveAttribute('aria-controls');
      await userEvent.keyboard('{Escape}');
      expect(status).toBeEmptyDOMElement();
      expect(input).toHaveFocus();

      await userEvent.keyboard('{Enter}');
      expect(screen.getByRole('status')).toBe(status);
      expect(status).toHaveTextContent('Loading libraries');
      rerender(<Select {...props} data={['React']} />);
      expect(status).toBeEmptyDOMElement();
      expect(input).toHaveAttribute('aria-controls', screen.getByRole('listbox').id);
    }
  );

  it('only announces loading when the dropdown can display the message', () => {
    const props = { data: [], dropdownOpened: true, loading: true, nothingFoundMessage: 'Loading' };
    const { rerender } = render(<Select {...props} />);
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('Loading');
    rerender(<Select {...props} readOnly />);
    expect(status).toBeEmptyDOMElement();
    rerender(<Select {...props} disabled />);
    expect(status).toBeEmptyDOMElement();
    rerender(<Select {...props} comboboxProps={{ disabled: true }} />);
    expect(status).toBeEmptyDOMElement();
  });

  it.each([true, false])(
    'keeps one live region while a search starts and finishes (initial loading: %s)',
    (loading) => {
      const props = { data: [], dropdownOpened: true, searchable: true };
      const { rerender } = render(
        <Select {...props} loading={loading} nothingFoundMessage={loading ? 'Loading' : 'Empty'} />
      );
      const status = screen.getByRole('status');
      rerender(<Select {...props} loading nothingFoundMessage="Searching" />);
      expect(screen.getByRole('status')).toBe(status);
      expect(status).toHaveTextContent('Searching');
      rerender(<Select {...props} loading={false} nothingFoundMessage="No results" />);
      expect(screen.getByRole('status')).toBe(status);
      expect(status).toHaveTextContent('No results');
      rerender(<Select {...props} data={['React']} nothingFoundMessage="No results" />);
      expect(screen.getByRole('status')).toBe(status);
      expect(status).toBeEmptyDOMElement();
    }
  );

  it('does not announce loading for hidden feedback or a missing portal', () => {
    const props = {
      data: [],
      dropdownOpened: true,
      loading: true,
      nothingFoundMessage: 'Loading',
      comboboxProps: { hideDetached: false },
    };
    const { rerender } = render(
      <Select
        {...props}
        comboboxProps={{ ...props.comboboxProps, portalProps: { target: '#missing' } }}
      />,
      undefined,
      { env: 'default' }
    );
    expect(screen.queryByText('Loading')).not.toBeInTheDocument();
    rerender(<Select {...props} styles={{ dropdown: { display: 'none' } }} />);
    expect(screen.getByText('Loading')).not.toBeVisible();
    rerender(<Select {...props} styles={{ empty: { visibility: 'hidden' } }} />);
    expect(screen.getByText('Loading')).not.toBeVisible();
    rerender(<Select {...props} />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading');
  });

  it('respects combobox dropdown attributes when loading', () => {
    render(
      <Select
        data={[]}
        loading
        dropdownOpened
        nothingFoundMessage="Loading"
        comboboxProps={{ attributes: { dropdown: { 'aria-hidden': true } } }}
      />
    );
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('updates the loading status with unrelated theme defaults', async () => {
    render(
      <MantineProvider
        theme={{ components: { ComboboxEmpty: { defaultProps: { className: 'message' } } } }}
      >
        <Select
          data={[]}
          loading
          nothingFoundMessage="Loading"
          comboboxProps={{ hideDetached: false }}
        />
      </MantineProvider>
    );
    const status = screen.getByRole('status');
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('status')).toBe(status);
    expect(status).toHaveTextContent('Loading');
    expect(document.querySelector('.message')).toHaveTextContent('Loading');
  });

  it('keeps custom loading content and attributes in the dropdown status', () => {
    const props = { data: [], dropdownOpened: true, loading: true };
    const { rerender } = render(
      <Select {...props} nothingFoundMessage={<strong>Loading</strong>} />
    );
    expect(screen.getByRole('status')).toContainElement(screen.getByText('Loading'));
    rerender(
      <Select
        {...props}
        nothingFoundMessage="Loading"
        attributes={{ empty: { role: 'note', tabIndex: 0 } }}
      />
    );
    expect(screen.getByRole('status')).toContainElement(screen.getByRole('note'));
    expect(screen.getByRole('note')).toBe(screen.getByText('Loading'));
    rerender(
      <Select
        {...props}
        nothingFoundMessage="Loading"
        attributes={{ dropdown: { 'aria-hidden': true } }}
      />
    );
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('keeps the loading announcement visually hidden without Mantine classes', () => {
    render(
      <HeadlessMantineProvider>
        <Select data={[]} dropdownOpened loading nothingFoundMessage="Loading" />
      </HeadlessMantineProvider>
    );
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('Loading');
    expect(status).toHaveStyle({ position: 'absolute', clipPath: 'inset(50%)' });
  });

  it('respects a dropdown hidden from assistive technology by the theme', () => {
    render(
      <MantineProvider
        theme={{ components: { PopoverDropdown: { defaultProps: { 'aria-hidden': true } } } }}
      >
        <Select
          data={[]}
          dropdownOpened
          loading
          nothingFoundMessage="Loading"
          comboboxProps={{ hideDetached: false }}
        />
      </MantineProvider>
    );
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.getByText('Loading')).toBeInTheDocument();
  });

  it('exposes loading feedback without an empty listbox while waiting for data', () => {
    const { rerender } = render(
      <Select
        label="Library"
        data={[]}
        loading
        nothingFoundMessage="Loading libraries"
        dropdownOpened
      />
    );
    const input = screen.getByRole('combobox');
    expect(input).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('Loading libraries');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    rerender(<Select label="Library" data={['React']} loading dropdownOpened />);
    expect(screen.getByRole('listbox')).toHaveAttribute('aria-busy', 'true');
    rerender(<Select label="Library" data={['React']} dropdownOpened />);
    expect(screen.getByRole('listbox')).not.toHaveAttribute('aria-busy');
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(input).not.toHaveAttribute('aria-busy');
  });

  it('does not announce an expanded popup for an empty data set', async () => {
    render(<Select data={[]} />);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    const input = screen.getByRole('combobox');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(input).not.toHaveAttribute('aria-controls');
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

  it('validates an external required field and submits the selected value once', async () => {
    render(
      <>
        <form id="booking" aria-label="Booking" />
        <Select
          form="booking"
          name="guest"
          data={[{ value: '1', label: 'Ada' }]}
          searchable
          required
        />
      </>
    );
    const form = screen.getByRole<HTMLFormElement>('form');
    const input = screen.getByRole<HTMLInputElement>('combobox');
    expect(form).toBeInvalid();

    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(input.form).toBe(form);
    expect(input).toHaveValue('Ada');
    expect(form).toBeValid();
    expect(new FormData(form).getAll('guest')).toEqual(['1']);
  });

  it('allows overriding the form of the field and hidden input independently', () => {
    render(
      <>
        <form id="search" aria-label="Search" />
        <form id="selection" aria-label="Selection" />
        <Select
          {...defaultProps}
          form="booking"
          name="guest"
          defaultValue="test-1"
          attributes={{ input: { form: 'search' } }}
          hiddenInputProps={{ form: 'selection' }}
        />
      </>
    );
    const search = screen.getByRole<HTMLFormElement>('form', { name: 'Search' });
    const selection = screen.getByRole<HTMLFormElement>('form', { name: 'Selection' });
    expect(screen.getByRole<HTMLInputElement>('combobox').form).toBe(search);
    expect(new FormData(selection).getAll('guest')).toEqual(['test-1']);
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

  it.each([
    { keys: '{Enter}', expected: 'Angular' },
    { keys: '{ArrowDown}{Enter}', expected: 'Vue' },
  ])(
    'follows the highlighted option across a data refresh with $keys',
    async ({ keys, expected }) => {
      const { rerender } = render(<Select data={['React', 'Angular', 'Vue']} name="library" />);
      const input = screen.getByRole('combobox');
      await userEvent.click(input);
      await userEvent.keyboard('{ArrowDown}{ArrowDown}');
      rerender(<Select data={['Angular', 'Vue']} name="library" />);
      expect(input).toHaveAttribute(
        'aria-activedescendant',
        screen.getByRole('option', { name: 'Angular' }).id
      );
      await userEvent.keyboard(keys);
      expect(input).toHaveValue(expected);
      expect(document.querySelector('input[name="library"]')).toHaveValue(expected);
    }
  );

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

  it('opens a searchable dropdown on mouse press even when openOnFocus is false', async () => {
    const user = userEvent.setup();
    render(<Select {...defaultProps} searchable openOnFocus={false} />);
    const input = screen.getByRole('combobox');
    await user.tab();
    expect(input).toHaveFocus();
    expect(screen.queryByRole('listbox')).toBe(null);

    await user.pointer({ target: input, keys: '[MouseLeft>]' });
    expect(screen.getByRole('listbox')).toBeVisible();
    await user.pointer('[/MouseLeft]');
    await user.click(input);
    expect(screen.getByRole('listbox')).toBeVisible();

    await user.keyboard('{Escape}');
    await user.pointer({ target: input, keys: '[MouseLeft>]' });
    expect(screen.getByRole('listbox')).toBeVisible();
    await user.keyboard('{Escape}');
    await user.pointer('[/MouseLeft]');
    expect(screen.queryByRole('listbox')).toBe(null);
  });

  it.each(['[MouseLeft]', '[TouchA]'])(
    'requests opening a controlled searchable dropdown only once per %s press',
    async (keys) => {
      const onDropdownOpen = jest.fn();
      render(
        <Select
          {...defaultProps}
          searchable
          dropdownOpened={false}
          onDropdownOpen={onDropdownOpen}
        />
      );
      await userEvent.pointer({ target: screen.getByRole('combobox'), keys });
      expect(onDropdownOpen).toHaveBeenCalledTimes(1);
    }
  );

  it('ignores secondary and Ctrl-clicks on searchable inputs without disabling focus opening', async () => {
    const user = userEvent.setup();
    const onDropdownOpen = jest.fn();
    render(<Select {...defaultProps} searchable onDropdownOpen={onDropdownOpen} />);
    const input = screen.getByRole('combobox');
    await user.pointer({ target: input, keys: '[MouseRight]' });
    await user.click(document.body);
    await user.keyboard('{Control>}');
    await user.click(input);
    await user.keyboard('{/Control}');
    expect(onDropdownOpen).not.toHaveBeenCalled();
    await user.click(document.body);
    await user.tab();
    expect(onDropdownOpen).toHaveBeenCalledTimes(1);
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
    await userEvent.click(screen.getByRole('textbox'));
    expect(screen.queryByRole('listbox')).toBe(null);
    expect(onDropdownOpen).not.toHaveBeenCalled();
  });

  it('keeps a read-only field focusable and submits only its selected value', async () => {
    const onKeyDown = jest.fn();
    const props = {
      data: [{ value: 'vue', label: 'Vue' }],
      defaultValue: 'vue',
      form: 'settings',
      searchable: true,
      clearable: true,
      required: true,
    };
    render(
      <>
        <form id="settings" aria-label="Settings" />
        <Select {...props} name="disabled" label="Disabled" disabled />
        <Select {...props} name="both" label="Both" disabled readOnly />
        <Select
          {...props}
          name="library"
          label="Library"
          description="Saved choice"
          error="Unavailable"
          onKeyDown={onKeyDown}
          readOnly
        />
      </>
    );
    const form = screen.getByRole<HTMLFormElement>('form');
    const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Library' });
    expect(screen.getByRole('combobox', { name: 'Disabled' })).toBeDisabled();
    expect(screen.getByRole('textbox', { name: 'Both' })).toBeDisabled();
    await userEvent.tab();
    expect(input).toHaveFocus();
    expect(input).toHaveAccessibleDescription('Unavailable Saved choice');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('autocomplete', 'off');
    expect(input).toBeRequired();
    expect(input.willValidate).toBe(false);
    expect(input.form).toBe(form);
    await userEvent.keyboard('{ArrowDown}');
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(input).toHaveValue('Vue');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Clear value' })).not.toBeInTheDocument();
    expect(Array.from(new FormData(form).entries())).toEqual([['library', 'vue']]);
  });

  it.each([false, true])(
    'keeps focus and the open store across readOnly changes (searchable: %s)',
    async (searchable) => {
      const ref = createRef<HTMLInputElement>();
      const onChange = jest.fn();
      const onDropdownClose = jest.fn();
      function Field({ readOnly }: { readOnly?: boolean }) {
        const store = useSelect({ onChange, onDropdownClose });
        const ignoredStore = useCombobox();
        return (
          <Select
            ref={ref}
            label="Library"
            labelProps={{ id: 'library-label' }}
            data={['React', 'Vue']}
            store={store}
            comboboxProps={{ store: ignoredStore }}
            autoComplete="organization"
            searchable={searchable}
            readOnly={readOnly}
          />
        );
      }

      const { rerender } = render(<Field />, {
        components: { ComboboxTarget: { defaultProps: { autoComplete: 'country-name' } } },
      });
      const input = screen.getByRole<HTMLInputElement>('combobox', { name: 'Library' });
      expect(input.readOnly).toBe(!searchable);
      await userEvent.tab();
      await userEvent.keyboard(searchable ? 'Re' : '[Space]');
      expect(input).toHaveAttribute('aria-expanded', 'true');
      await userEvent.keyboard('{ArrowDown}');
      expect(input).toHaveAttribute(
        'aria-activedescendant',
        screen.getByRole('option', { name: 'React' }).id
      );

      rerender(<Field readOnly />);
      expect(screen.getByRole('textbox', { name: 'Library' })).toBe(input);
      expect(ref.current).toBe(input);
      expect(input).toHaveFocus();
      expect(input).toHaveAttribute('readonly');
      expect(input).toHaveAttribute('autocomplete', 'organization');
      expect(input).toHaveAttribute('data-expanded', 'true');
      expect(input).toHaveAttribute('data-mantine-stop-propagation', 'true');
      expect(input).not.toHaveAttribute('role');
      expect(input).not.toHaveAttribute('aria-haspopup');
      expect(input).not.toHaveAttribute('aria-expanded');
      expect(input).not.toHaveAttribute('aria-controls');
      expect(input).not.toHaveAttribute('aria-activedescendant');
      expect(input).not.toHaveAttribute('aria-autocomplete');
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      await userEvent.keyboard('{ArrowDown}{Enter}');
      expect(input).toHaveValue(searchable ? 'Re' : '');
      expect(onChange).not.toHaveBeenCalled();
      expect(onDropdownClose).not.toHaveBeenCalled();

      rerender(<Field />);
      expect(screen.getByRole('combobox', { name: 'Library', expanded: true })).toBe(input);
      expect(input).toHaveFocus();
      expect(input.readOnly).toBe(!searchable);
      expect(input).toHaveAttribute('aria-haspopup', 'listbox');
      const listbox = screen.getByRole('listbox', { name: 'Library' });
      expect(input).toHaveAttribute('aria-controls', listbox.id);
      expect(input.getAttribute('aria-autocomplete')).toBe(searchable ? 'list' : null);
      await userEvent.keyboard(searchable ? '{End}a{ArrowDown}' : 'r');
      expect(input).toHaveAttribute(
        'aria-activedescendant',
        screen.getByRole('option', { name: 'React' }).id
      );
      await userEvent.keyboard('{Enter}');
      expect(input).toHaveValue('React');
      expect(onChange).toHaveBeenCalledWith('React', { value: 'React', label: 'React' });
      expect(onDropdownClose).toHaveBeenCalledTimes(1);
    }
  );

  it('keeps authored semantics and themed autocomplete on a read-only field', () => {
    render(
      <Select
        searchable
        role="searchbox"
        aria-haspopup="dialog"
        aria-autocomplete="none"
        attributes={{ input: { 'aria-haspopup': false } }}
      />,
      {
        components: {
          Select: { defaultProps: { readOnly: true } },
          ComboboxTarget: { defaultProps: { autoComplete: 'country-name' } },
        },
      }
    );
    const input = screen.getByRole('searchbox');
    expect(input).toHaveAttribute('readonly');
    expect(input).toHaveAttribute('autocomplete', 'country-name');
    expect(input).toHaveAttribute('aria-haspopup', 'false');
    expect(input).toHaveAttribute('aria-autocomplete', 'none');
    expect(input).not.toHaveAttribute('aria-expanded');
  });

  it('respects the target ARIA opt-out on a read-only field', () => {
    render(<Select {...defaultProps} readOnly dropdownOpened autoComplete="organization" />, {
      components: { ComboboxTarget: { defaultProps: { withAriaAttributes: false } } },
    });
    const input = screen.getByRole('textbox');
    expect(input).not.toHaveAttribute('autocomplete');
    expect(input).not.toHaveAttribute('data-expanded');
    expect(input).not.toHaveAttribute('data-mantine-stop-propagation');
  });

  it.each([
    { searchable: false, readOnly: true },
    { searchable: true, readOnly: true },
    { searchable: false, readOnly: false },
    { searchable: true, readOnly: false },
  ])(
    'only submits virtual highlights on blur while interactive (searchable: $searchable, readOnly: $readOnly)',
    async ({ searchable, readOnly }) => {
      function OneRow({ count, renderRow, selectedRowIndex }: ComboboxVirtualizerProps) {
        return count > 0 ? renderRow(Math.max(0, selectedRowIndex)) : null;
      }

      const onChange = jest.fn();
      const onOptionSubmit = jest.fn();
      const onBlur = jest.fn();
      const onDropdownClose = jest.fn();
      const data = [
        { value: 'vue', label: 'Vue' },
        { value: 'angular', label: 'Angular', disabled: true },
        { value: 'react', label: 'React' },
      ];
      const view = (locked: boolean) => (
        <form aria-label="Settings">
          <Select
            name="library"
            label="Library"
            data={data}
            defaultValue="vue"
            virtualizer={OneRow}
            searchable={searchable}
            readOnly={locked}
            autoSelectOnBlur
            onOptionSubmit={onOptionSubmit}
            onChange={onChange}
            onBlur={onBlur}
            onDropdownClose={onDropdownClose}
          />
          <button type="button">After</button>
        </form>
      );
      const { rerender } = render(view(false));
      const input = screen.getByRole('combobox');
      await userEvent.tab();
      await userEvent.keyboard(searchable ? '{ArrowDown}' : '[Space]{ArrowDown}');
      expect(input).toHaveAttribute(
        'aria-activedescendant',
        screen.getByRole('option', { name: 'React' }).id
      );
      expect(input).toHaveValue('Vue');

      rerender(view(readOnly));
      expect(input).toHaveFocus();
      expect(screen.queryAllByRole('option')).toHaveLength(readOnly ? 0 : 1);
      await userEvent.tab();
      expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
      expect(onDropdownClose).toHaveBeenCalledTimes(1);
      expect(onBlur).toHaveBeenCalledTimes(1);
      expect(onOptionSubmit).toHaveBeenCalledTimes(readOnly ? 0 : 1);
      expect(onChange).toHaveBeenCalledTimes(readOnly ? 0 : 1);
      expect(input).toHaveValue(readOnly ? 'Vue' : 'React');
      const form = screen.getByRole<HTMLFormElement>('form');
      expect(new FormData(form).get('library')).toBe(readOnly ? 'vue' : 'react');
    }
  );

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
      await externalInputFill(screen.getByRole('textbox'), 'Germany');
      expect(screen.getByRole('textbox')).toHaveValue('Armenia');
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

    it.each([undefined, 'insertReplacementText'])(
      'ignores a focused read-only replacement with inputType %s',
      async (inputType) => {
        const onInput = jest.fn();
        const onSearchChange = jest.fn();
        const onDropdownOpen = jest.fn();
        render(
          <Select
            {...autofillProps}
            label="Country"
            readOnly
            defaultValue="Armenia"
            onInput={onInput}
            onSearchChange={onSearchChange}
            onDropdownOpen={onDropdownOpen}
          />
        );
        const input = screen.getByLabelText(/Country/);
        onSearchChange.mockClear();
        await focusedAutofill(input, 'Germany', inputType);
        expect(onInput).toHaveBeenCalledTimes(1);
        expect(onSearchChange).not.toHaveBeenCalled();
        expect(onDropdownOpen).not.toHaveBeenCalled();
        expect(input).toHaveValue('Armenia');
        expect(getHiddenInput()).toHaveValue('Armenia');
      }
    );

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

  it('uses the same external label for the input and the listbox', () => {
    render(
      <>
        <span id="framework">Framework</span>
        <Select aria-labelledby="framework" data={['React']} dropdownOpened />
      </>
    );
    expect(screen.getByRole('combobox')).toHaveAccessibleName('Framework');
    expect(screen.getByRole('listbox')).toHaveAccessibleName('Framework');
  });

  it('names the listbox with the rendered label when aria-labelledby references a missing element', () => {
    render(
      <Select
        label={<span>Test label</span>}
        aria-labelledby="missing-id"
        aria-label=" "
        data={['test-1', 'test-2']}
        dropdownOpened
      />
    );
    expect(screen.getByRole('combobox')).toHaveAccessibleName('Test label');
    expect(screen.getByRole('listbox')).toHaveAccessibleName('Test label');
  });

  it('uses the accessible name of the rendered label when the external label is missing', () => {
    render(
      <Select
        label="State"
        labelProps={{ 'aria-label': 'State or territory' }}
        aria-labelledby="missing"
        data={['Victoria']}
        dropdownOpened
      />
    );
    expect(screen.getByRole('listbox')).toHaveAccessibleName('State or territory');
  });

  it('preserves the options ref and label with an external select store', () => {
    const ref = React.createRef<HTMLDivElement>();
    function Demo() {
      const store = useSelect({ dropdownOpened: true });
      return (
        <Select
          label={<span>Local label</span>}
          aria-labelledby="missing"
          data={['React']}
          store={store}
          comboboxProps={{ attributes: { options: { ref } } }}
        />
      );
    }

    render(<Demo />);
    expect(ref.current).toBe(screen.getByRole('listbox'));
    expect(ref.current).toHaveAccessibleName('Local label');
  });

  it('uses the rendered label only while all external labels are missing', async () => {
    function ExternalLabel() {
      const [visible, setVisible] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setVisible(!visible)}>
            Toggle
          </button>
          {visible && <span id="external">External label</span>}
        </>
      );
    }

    render(
      <>
        <ExternalLabel />
        <Select
          label={<span>Local label</span>}
          labelProps={{ id: 'local' }}
          aria-labelledby="missing external"
          data={['React']}
          dropdownOpened
        />
      </>
    );

    const listbox = screen.getByRole('listbox');
    expect(listbox).toHaveAccessibleName('Local label');
    await userEvent.click(screen.getByRole('button', { name: 'Toggle' }));
    expect(listbox).toHaveAccessibleName('External label');
    await userEvent.click(screen.getByRole('button', { name: 'Toggle' }));
    expect(listbox).toHaveAccessibleName('Local label');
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
