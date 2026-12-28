import { useState } from 'react';
import { act, fireEvent } from '@testing-library/react';
import { FormMode, useForm, UseFormReturnType } from '@mantine/form';
import {
  externalInputFill,
  inputDefaultProps,
  inputStylesApiSelectors,
  render,
  screen,
  tests,
  userEvent,
} from '@mantine-tests/core';
import { DirectionProvider } from '../../core';
import { useCombobox } from '../Combobox';
import type { TreeNodeData } from '../Tree';
import {
  TreeSelect,
  TreeSelectProps,
  TreeSelectRenderPillPayload,
  TreeSelectStylesNames,
} from './TreeSelect';

const treeData: TreeNodeData[] = [
  {
    value: 'fruits',
    label: 'Fruits',
    children: [
      { value: 'apple', label: 'Apple' },
      { value: 'banana', label: 'Banana' },
    ],
  },
  {
    value: 'vegetables',
    label: 'Vegetables',
    children: [
      { value: 'carrot', label: 'Carrot' },
      { value: 'broccoli', label: 'Broccoli' },
    ],
  },
  { value: 'milk', label: 'Milk' },
];

const deepData: TreeNodeData[] = [
  {
    value: 'root',
    label: 'Root',
    children: [
      {
        value: 'branch',
        label: 'Branch',
        children: [{ value: 'leaf', label: 'Leaf' }],
      },
    ],
  },
];

const defaultProps = {
  ...inputDefaultProps,
  data: treeData,
};

describe('@mantine/core/TreeSelect', () => {
  tests.axe([
    <TreeSelect aria-label="test-label" data={treeData} key="1" />,
    <TreeSelect label="test-label" data={treeData} key="3" />,
    <TreeSelect label="test-label" error data={treeData} key="4" />,
    <TreeSelect label="test-label" error="test-error" id="test" data={treeData} key="5" />,
    <TreeSelect label="test-label" description="test-description" data={treeData} key="6" />,
  ]);

  tests.itSupportsSystemProps<TreeSelectProps, TreeSelectStylesNames>({
    component: TreeSelect,
    props: defaultProps,
    displayName: '@mantine/core/TreeSelect',
    stylesApiSelectors: [...inputStylesApiSelectors],
  });

  tests.itSupportsInputProps<TreeSelectProps>({
    component: TreeSelect,
    props: defaultProps,
    selector: 'input',
  });

  tests.itSupportsSharedInputDefaults<TreeSelectProps>({
    component: TreeSelect,
    props: defaultProps,
    componentName: 'TreeSelect',
  });

  it.each(['single', 'multiple', 'checkbox'] as const)(
    'links the %s input to the listbox when opened by default',
    (mode) => {
      render(<TreeSelect data={treeData} mode={mode} defaultDropdownOpened />);
      const listbox = screen.getByRole('listbox');
      expect(screen.getByRole('combobox', { expanded: true })).toHaveAttribute(
        'aria-controls',
        listbox.id
      );
    }
  );

  it.each(['multiple', 'checkbox'] as const)(
    'describes the supplied %s pills without adding other nodes in the checked branch',
    async (mode) => {
      const props = { label: 'Saved', data: treeData, mode, readOnly: true };
      const { rerender } = render(<TreeSelect {...props} value={['banana', 'apple']} />);
      const field = screen.getByRole('textbox', { name: 'Saved' });
      await userEvent.tab();
      expect(field).toHaveAccessibleDescription('Banana Apple');
      expect(field).toHaveValue('');
      rerender(<TreeSelect {...props} value={['fruits', 'milk']} />);
      expect(field).toHaveAccessibleDescription('Fruits Milk');
      rerender(<TreeSelect {...props} value={['missing']} />);
      expect(field).toHaveAccessibleDescription('missing');
      expect(field).toHaveFocus();
      rerender(<TreeSelect {...props} value={['milk']} aria-description="Saved groceries" />);
      expect(field).not.toHaveAttribute('aria-describedby');
    }
  );

  it('does not repeat a read-only single value in the description', () => {
    render(
      <TreeSelect label="Saved" data={treeData} readOnly value="apple" description="Seasonal" />
    );
    const field = screen.getByRole('textbox');
    expect(field).toHaveValue('Apple');
    expect(field).toHaveAccessibleDescription('Seasonal');
  });

  it('tracks the listbox when it is mounted on demand', async () => {
    render(<TreeSelect data={treeData} comboboxProps={{ keepMounted: false }} />);
    const input = screen.getByRole('combobox', { expanded: false });

    await userEvent.click(input);
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(input).toHaveAttribute('aria-controls', screen.getByRole('listbox').id);

    await userEvent.keyboard('{Escape}');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(input).not.toHaveAttribute('aria-controls');
  });

  it('does not announce an open listbox when the dropdown is disabled', async () => {
    render(<TreeSelect data={treeData} comboboxProps={{ disabled: true }} />);
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(input).not.toHaveAttribute('aria-controls');
  });

  it.each(['single', 'multiple', 'checkbox'] as const)(
    'opens on mouse press and toggles only when not searchable in %s mode',
    async (mode) => {
      const user = userEvent.setup();
      const { rerender } = render(<TreeSelect data={treeData} mode={mode} />);
      const input = screen.getByRole('combobox');
      await user.pointer({ target: input, keys: '[MouseLeft>]' });
      expect(screen.getByRole('listbox')).toBeVisible();
      await user.pointer('[/MouseLeft]');
      expect(input).toHaveAttribute('aria-expanded', 'true');
      await user.click(input);
      expect(input).toHaveAttribute('aria-expanded', 'false');

      rerender(<TreeSelect data={treeData} mode={mode} searchable openOnFocus={false} />);
      await user.pointer({ target: input, keys: '[MouseLeft>]' });
      expect(screen.getByRole('listbox')).toBeVisible();
      await user.pointer('[/MouseLeft]');
      await user.click(input);
      expect(input).toHaveAttribute('aria-expanded', 'true');
    }
  );

  it.each(['single', 'multiple', 'checkbox'] as const)(
    'removes only the popup semantics when a focused select-only %s field becomes read-only',
    async (mode) => {
      const props = { data: treeData, mode, label: 'Food', dropdownOpened: true };
      const { rerender } = render(<TreeSelect {...props} />);
      const input = screen.getByRole('combobox', { name: 'Food', expanded: true });
      expect(input).toHaveAttribute('readonly');
      expect(input).toHaveAttribute('aria-haspopup', 'listbox');
      expect(input).not.toHaveAttribute('aria-autocomplete');
      await userEvent.tab();
      await userEvent.keyboard('{ArrowDown}');
      const fruits = screen.getByRole('option', { name: 'Fruits' });
      expect(input).toHaveAttribute('aria-activedescendant', fruits.id);

      rerender(<TreeSelect {...props} readOnly />);
      expect(screen.getByRole('textbox', { name: 'Food' })).toBe(input);
      expect(input).toHaveFocus();
      expect(input).toHaveAttribute('readonly');
      expect(input).not.toHaveAttribute('role');
      expect(input).toHaveAttribute('autocomplete', 'off');
      expect(input).toHaveAttribute('data-expanded', 'true');
      expect(input).toHaveAttribute('data-mantine-stop-propagation', 'true');
      expect(input).not.toHaveAttribute('aria-haspopup');
      expect(input).not.toHaveAttribute('aria-expanded');
      expect(input).not.toHaveAttribute('aria-controls');
      expect(input).not.toHaveAttribute('aria-activedescendant');
      expect(input).not.toHaveAttribute('aria-autocomplete');

      rerender(<TreeSelect {...props} />);
      expect(screen.getByRole('combobox', { expanded: true })).toBe(input);
      expect(input).toHaveFocus();
      expect(input).toHaveAttribute('aria-controls', screen.getByRole('listbox').id);
      expect(input).toHaveAttribute('aria-activedescendant', fruits.id);
      expect(fruits).toHaveAttribute('data-combobox-selected');
    }
  );

  it('keeps authored semantics and the provided store markers on a read-only input', () => {
    function Field() {
      const store = useCombobox({ opened: true });
      return (
        <TreeSelect
          data={treeData}
          readOnly
          searchable
          defaultValue="milk"
          role="searchbox"
          aria-haspopup="dialog"
          autoComplete="on"
          comboboxProps={{ store }}
        />
      );
    }

    render(<Field />);
    const input = screen.getByRole('searchbox');
    expect(input).toHaveValue('Milk');
    expect(input).toHaveAttribute('aria-haspopup', 'dialog');
    expect(input).not.toHaveAttribute('aria-expanded');
    expect(input).toHaveAttribute('autocomplete', 'on');
    expect(input).toHaveAttribute('data-expanded', 'true');
    expect(input).toHaveAttribute('data-mantine-stop-propagation', 'true');
  });

  it('does not open the dropdown when readOnly is set', async () => {
    const onDropdownOpen = jest.fn();
    render(<TreeSelect {...defaultProps} searchable readOnly onDropdownOpen={onDropdownOpen} />);
    await userEvent.click(screen.getByRole('textbox'));
    expect(screen.queryByRole('listbox')).toBe(null);
    expect(onDropdownOpen).not.toHaveBeenCalled();
  });

  it('allows controlling dropdown state with dropdownOpened prop', async () => {
    const { rerender } = render(<TreeSelect {...defaultProps} dropdownOpened />);
    expect(screen.getByRole('listbox')).toBeVisible();
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.getByRole('listbox')).toBeVisible();

    rerender(<TreeSelect {...defaultProps} dropdownOpened={false} />);
    expect(screen.queryByRole('listbox')).toBe(null);
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.queryByRole('listbox')).toBe(null);
  });

  it('renders tree nodes when dropdown is opened', async () => {
    render(<TreeSelect {...defaultProps} />);
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.getByRole('option', { name: 'Fruits' })).toBeVisible();
    expect(screen.getByRole('option', { name: 'Vegetables' })).toBeVisible();
    expect(screen.getByRole('option', { name: 'Milk' })).toBeVisible();
  });

  it('shows children when parent is expanded', async () => {
    render(<TreeSelect {...defaultProps} defaultExpandedValues={['fruits']} />);
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.getByRole('option', { name: 'Apple' })).toBeVisible();
    expect(screen.getByRole('option', { name: 'Banana' })).toBeVisible();
    expect(screen.queryByRole('option', { name: 'Carrot' })).toBe(null);
  });

  it('expands all nodes when defaultExpandAll is true', async () => {
    render(<TreeSelect {...defaultProps} defaultExpandAll />);
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.getByRole('option', { name: 'Apple' })).toBeVisible();
    expect(screen.getByRole('option', { name: 'Banana' })).toBeVisible();
    expect(screen.getByRole('option', { name: 'Carrot' })).toBeVisible();
    expect(screen.getByRole('option', { name: 'Broccoli' })).toBeVisible();
  });

  it('does not show children when parent is collapsed', async () => {
    render(<TreeSelect {...defaultProps} />);
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.queryByRole('option', { name: 'Apple' })).toBe(null);
    expect(screen.queryByRole('option', { name: 'Banana' })).toBe(null);
  });

  describe('single mode', () => {
    it('supports uncontrolled state', async () => {
      render(<TreeSelect {...defaultProps} />);
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.click(screen.getByRole('option', { name: 'Milk' }));
      expect(screen.getByRole('combobox')).toHaveValue('Milk');
    });

    it('supports controlled state', async () => {
      const spy = jest.fn();
      render(<TreeSelect {...defaultProps} value="milk" onChange={spy} />);
      expect(screen.getByRole('combobox')).toHaveValue('Milk');
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.click(screen.getByRole('option', { name: 'Fruits' }));
      expect(screen.getByRole('combobox')).toHaveValue('Milk');
      expect(spy).toHaveBeenCalledWith('fruits');
    });

    it('allows deselecting option by default', async () => {
      render(<TreeSelect {...defaultProps} defaultValue="milk" />);
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.click(screen.getByRole('option', { name: 'Milk' }));
      expect(screen.getByRole('combobox')).toHaveValue('');
    });

    it('does not allow to deselect option if allowDeselect is false', async () => {
      render(<TreeSelect {...defaultProps} defaultValue="milk" allowDeselect={false} />);
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.click(screen.getByRole('option', { name: 'Milk' }));
      expect(screen.getByRole('combobox')).toHaveValue('Milk');
    });

    it('selects nested child nodes', async () => {
      render(<TreeSelect {...defaultProps} defaultExpandedValues={['fruits']} />);
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.click(screen.getByRole('option', { name: 'Apple' }));
      expect(screen.getByRole('combobox')).toHaveValue('Apple');
    });

    it('sets hidden input value', async () => {
      render(<TreeSelect {...defaultProps} name="test-tree-select" />);
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.click(screen.getByRole('option', { name: 'Milk' }));
      expect(document.querySelector('input[name="test-tree-select"]')).toHaveValue('milk');
    });

    it('closes the dropdown when focus leaves the non-searchable input', async () => {
      render(
        <>
          <TreeSelect {...defaultProps} />
          <button type="button">Next</button>
        </>
      );
      const input = screen.getByRole('combobox');
      await userEvent.click(input);
      expect(input).toHaveAttribute('aria-expanded', 'true');

      await userEvent.click(screen.getAllByRole('button', { name: 'Expand' })[0]);
      expect(screen.getByRole('option', { name: 'Apple' })).toBeInTheDocument();
      expect(input).toHaveAttribute('aria-expanded', 'true');

      await userEvent.tab();
      expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
      expect(input).toHaveAttribute('aria-expanded', 'false');
    });
  });

  describe('multiple mode', () => {
    it('supports uncontrolled state', async () => {
      render(<TreeSelect {...defaultProps} mode="multiple" defaultExpandAll name="test-multi" />);
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.click(screen.getByRole('option', { name: 'Apple' }));
      expect(document.querySelector('input[name="test-multi"]')).toHaveValue('apple');

      await userEvent.click(screen.getByRole('option', { name: 'Banana' }));
      expect(document.querySelector('input[name="test-multi"]')).toHaveValue('apple,banana');
    });

    it('supports controlled state', async () => {
      const spy = jest.fn();
      render(
        <TreeSelect
          {...defaultProps}
          mode="multiple"
          defaultExpandAll
          value={['apple']}
          onChange={spy}
          name="test-multi"
        />
      );
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.click(screen.getByRole('option', { name: 'Banana' }));
      expect(document.querySelector('input[name="test-multi"]')).toHaveValue('apple');
      expect(spy).toHaveBeenCalledWith(['apple', 'banana']);
    });

    it('deselects value on second click', async () => {
      render(
        <TreeSelect
          {...defaultProps}
          mode="multiple"
          defaultExpandAll
          defaultValue={['apple', 'banana']}
          name="test-multi"
        />
      );
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.click(screen.getByRole('option', { name: 'Apple' }));
      expect(document.querySelector('input[name="test-multi"]')).toHaveValue('banana');
    });

    it('calls onRemove when pill remove button is clicked', async () => {
      const spy = jest.fn();
      render(
        <TreeSelect {...defaultProps} mode="multiple" defaultValue={['milk']} onRemove={spy} />
      );
      await userEvent.click(document.querySelector('.mantine-Pill-remove')!);
      expect(spy).toHaveBeenCalledWith('milk');
    });

    it('removes last value when backspace is pressed with empty search', async () => {
      render(
        <TreeSelect {...defaultProps} mode="multiple" defaultValue={['apple', 'milk']} searchable />
      );
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.keyboard('{Backspace}');
      expect(
        screen.queryByText('Milk', { selector: '.mantine-Pill-label' })
      ).not.toBeInTheDocument();
      expect(screen.getByText('Apple', { selector: '.mantine-Pill-label' })).toBeInTheDocument();
    });

    it('prevents browser navigation on Backspace even after the last pill is removed', () => {
      const onRemove = jest.fn();
      render(
        <TreeSelect {...defaultProps} mode="multiple" defaultValue={['milk']} onRemove={onRemove} />
      );
      const field = screen.getByRole('combobox');
      expect(fireEvent.keyDown(field, { key: 'Backspace' })).toBe(false);
      expect(fireEvent.keyDown(field, { key: 'Backspace' })).toBe(false);
      expect(onRemove).toHaveBeenCalledTimes(1);
      expect(onRemove).toHaveBeenCalledWith('milk');
    });

    it('keeps the pill when the consumer cancels Backspace', () => {
      const onRemove = jest.fn();
      render(
        <TreeSelect
          {...defaultProps}
          mode="multiple"
          defaultValue={['milk']}
          onRemove={onRemove}
          onKeyDown={(event) => event.preventDefault()}
        />
      );
      fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Backspace' });
      expect(onRemove).not.toHaveBeenCalled();
    });

    it('does not remove last value when backspace is pressed and readOnly is set', async () => {
      render(
        <TreeSelect
          {...defaultProps}
          mode="multiple"
          defaultValue={['apple', 'milk']}
          searchable
          readOnly
        />
      );
      await userEvent.click(screen.getByRole('textbox'));
      await userEvent.keyboard('{Backspace}');
      expect(screen.getByText('Apple', { selector: '.mantine-Pill-label' })).toBeInTheDocument();
      expect(screen.getByText('Milk', { selector: '.mantine-Pill-label' })).toBeInTheDocument();
    });

    it('does not remove last value when backspace is pressed during IME composition', () => {
      render(
        <TreeSelect {...defaultProps} mode="multiple" defaultValue={['apple', 'milk']} searchable />
      );
      fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Backspace', isComposing: true });
      expect(screen.getByText('Apple', { selector: '.mantine-Pill-label' })).toBeInTheDocument();
      expect(screen.getByText('Milk', { selector: '.mantine-Pill-label' })).toBeInTheDocument();
    });

    it('does not open the dropdown when readOnly is set', async () => {
      const onDropdownOpen = jest.fn();
      render(
        <TreeSelect
          {...defaultProps}
          mode="multiple"
          searchable
          readOnly
          onDropdownOpen={onDropdownOpen}
        />
      );
      await userEvent.click(screen.getByRole('textbox'));
      expect(screen.queryByRole('listbox')).toBe(null);
      expect(onDropdownOpen).not.toHaveBeenCalled();
    });

    it('does not toggle the dropdown with Space when readOnly is set', () => {
      const onDropdownOpen = jest.fn();
      render(
        <TreeSelect
          {...defaultProps}
          mode="multiple"
          placeholder="Pick"
          readOnly
          onDropdownOpen={onDropdownOpen}
        />
      );
      fireEvent.keyDown(screen.getByRole('textbox'), { key: ' ' });
      expect(screen.queryByRole('listbox')).toBe(null);
      expect(onDropdownOpen).not.toHaveBeenCalled();
    });

    it('does not open the dropdown when disabled', async () => {
      const onDropdownOpen = jest.fn();
      const { container } = render(
        <TreeSelect {...defaultProps} mode="multiple" disabled onDropdownOpen={onDropdownOpen} />
      );
      await userEvent.click(container.querySelector('.mantine-TreeSelect-input')!);
      expect(screen.queryByRole('listbox')).toBe(null);
      expect(onDropdownOpen).not.toHaveBeenCalled();
    });

    it('renders pills for selected values', () => {
      render(
        <TreeSelect
          {...defaultProps}
          mode="multiple"
          defaultExpandAll
          defaultValue={['apple', 'milk']}
        />
      );
      expect(screen.getByText('Apple', { selector: '.mantine-Pill-label' })).toBeInTheDocument();
      expect(screen.getByText('Milk', { selector: '.mantine-Pill-label' })).toBeInTheDocument();
    });
  });

  describe('renderPill', () => {
    const customPill = ({ value, onRemove }: TreeSelectRenderPillPayload) => (
      <button type="button" onClick={onRemove} data-testid={`custom-${value}`}>
        {`custom-${value}`}
      </button>
    );

    it('calls renderPill with node, value, onRemove, disabled and readOnly', () => {
      const renderPill = jest.fn(customPill);
      render(
        <TreeSelect
          {...defaultProps}
          mode="multiple"
          defaultValue={['apple', 'milk']}
          disabled
          readOnly
          renderPill={renderPill}
        />
      );

      expect(renderPill).toHaveBeenCalledWith(
        expect.objectContaining({
          node: expect.objectContaining({ value: 'apple', label: 'Apple' }),
          value: 'apple',
          onRemove: expect.any(Function),
          disabled: true,
          readOnly: true,
        })
      );
      expect(renderPill).toHaveBeenCalledWith(
        expect.objectContaining({
          node: expect.objectContaining({ value: 'milk', label: 'Milk' }),
          value: 'milk',
        })
      );
    });

    it('renders renderPill output instead of the default pill', () => {
      render(
        <TreeSelect
          {...defaultProps}
          mode="multiple"
          defaultValue={['apple', 'milk']}
          renderPill={customPill}
        />
      );

      expect(screen.getByTestId('custom-apple')).toBeInTheDocument();
      expect(screen.getByTestId('custom-milk')).toBeInTheDocument();
      expect(document.querySelector('.mantine-Pill-root')).toBe(null);
    });

    it('removes the value when onRemove from the payload is called in multiple mode', async () => {
      const spy = jest.fn();
      render(
        <TreeSelect
          {...defaultProps}
          mode="multiple"
          defaultValue={['apple', 'milk']}
          name="test-multiple"
          onRemove={spy}
          renderPill={customPill}
        />
      );

      await userEvent.click(screen.getByTestId('custom-apple'));

      expect(document.querySelector('input[name="test-multiple"]')).toHaveValue('milk');
      expect(spy).toHaveBeenCalledWith('apple');
      expect(screen.queryByTestId('custom-apple')).toBe(null);
    });

    it('unchecks the whole subtree when onRemove is called for a parent pill in checkbox mode', async () => {
      const spy = jest.fn();
      render(
        <TreeSelect
          {...defaultProps}
          mode="checkbox"
          checkedStrategy="parent"
          defaultValue={['fruits']}
          name="test-checkbox"
          onRemove={spy}
          renderPill={customPill}
        />
      );

      await userEvent.click(screen.getByTestId('custom-fruits'));

      expect(document.querySelector('input[name="test-checkbox"]')).toHaveValue('');
      expect(spy).toHaveBeenCalledWith('fruits');
    });

    it('unchecks only the node itself when checkStrictly is set', async () => {
      render(
        <TreeSelect
          {...defaultProps}
          mode="checkbox"
          checkStrictly
          defaultValue={['fruits', 'apple']}
          name="test-checkbox"
          renderPill={customPill}
        />
      );

      await userEvent.click(screen.getByTestId('custom-fruits'));

      expect(document.querySelector('input[name="test-checkbox"]')).toHaveValue('apple');
    });

    it('passes a placeholder node when the value is not present in data', () => {
      const renderPill = jest.fn(customPill);
      render(
        <TreeSelect
          {...defaultProps}
          mode="multiple"
          defaultValue={['unknown']}
          renderPill={renderPill}
        />
      );

      expect(renderPill).toHaveBeenCalledWith(
        expect.objectContaining({ node: { value: 'unknown', label: 'unknown' }, value: 'unknown' })
      );
    });

    it('keeps pills on one line with wrapPills={false}', () => {
      const { container } = render(
        <TreeSelect
          {...defaultProps}
          mode="multiple"
          defaultValue={['apple', 'milk']}
          maxDisplayedValues={1}
          wrapPills={false}
        />
      );

      expect(container.querySelector('.mantine-TreeSelect-pillsList')).toHaveAttribute(
        'data-no-wrap'
      );
      expect(
        screen.getByText('+1 more', { selector: '.mantine-Pill-label' }).parentElement
      ).toHaveAttribute('data-overflow');
    });

    it('does not call renderPill for the overflow pill', () => {
      const renderPill = jest.fn(customPill);
      render(
        <TreeSelect
          {...defaultProps}
          mode="multiple"
          defaultValue={['apple', 'milk']}
          maxDisplayedValues={1}
          renderPill={renderPill}
        />
      );

      expect(renderPill).toHaveBeenCalledWith(expect.objectContaining({ value: 'apple' }));
      expect(renderPill).not.toHaveBeenCalledWith(expect.objectContaining({ value: 'milk' }));
      expect(screen.getByText('+1 more', { selector: '.mantine-Pill-label' })).toBeInTheDocument();
    });
  });

  describe('checkbox mode', () => {
    it('supports uncontrolled state', async () => {
      render(
        <TreeSelect {...defaultProps} mode="checkbox" defaultExpandAll name="test-checkbox" />
      );
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.click(screen.getByRole('option', { name: 'Apple' }));
      expect(document.querySelector('input[name="test-checkbox"]')).toHaveValue('apple');
    });

    it('cascades check to children when parent is clicked', async () => {
      render(
        <TreeSelect {...defaultProps} mode="checkbox" defaultExpandAll name="test-checkbox" />
      );
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.click(screen.getByRole('option', { name: 'Fruits' }));
      expect(document.querySelector('input[name="test-checkbox"]')).toHaveValue('apple,banana');
    });

    it('does not cascade when checkStrictly is true', async () => {
      render(
        <TreeSelect
          {...defaultProps}
          mode="checkbox"
          checkStrictly
          defaultExpandAll
          name="test-checkbox"
        />
      );
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.click(screen.getByRole('option', { name: 'Fruits' }));
      expect(document.querySelector('input[name="test-checkbox"]')).toHaveValue('fruits');
    });

    it('unchecks all children when parent is unchecked', async () => {
      render(
        <TreeSelect
          {...defaultProps}
          mode="checkbox"
          defaultExpandAll
          defaultValue={['apple', 'banana']}
          name="test-checkbox"
        />
      );
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.click(screen.getByRole('option', { name: 'Fruits' }));
      expect(document.querySelector('input[name="test-checkbox"]')).toHaveValue('');
    });

    it('supports checkedStrategy="all"', async () => {
      render(
        <TreeSelect
          {...defaultProps}
          mode="checkbox"
          checkedStrategy="all"
          defaultExpandAll
          name="test-checkbox"
        />
      );
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.click(screen.getByRole('option', { name: 'Fruits' }));
      const hiddenValue = document
        .querySelector('input[name="test-checkbox"]')!
        .getAttribute('value')!;
      expect(hiddenValue.split(',').sort()).toEqual(['apple', 'banana', 'fruits']);
    });

    it('supports checkedStrategy="parent"', async () => {
      render(
        <TreeSelect
          {...defaultProps}
          mode="checkbox"
          checkedStrategy="parent"
          defaultExpandAll
          name="test-checkbox"
        />
      );
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.click(screen.getByRole('option', { name: 'Fruits' }));
      expect(document.querySelector('input[name="test-checkbox"]')).toHaveValue('fruits');
    });

    it('renders pills for checked values', () => {
      render(<TreeSelect {...defaultProps} mode="checkbox" defaultValue={['apple']} />);
      expect(screen.getByText('Apple', { selector: '.mantine-Pill-label' })).toBeInTheDocument();
    });
  });

  describe('expand/collapse', () => {
    it('expands collapsed parent via chevron click', async () => {
      render(<TreeSelect {...defaultProps} dropdownOpened />);

      expect(screen.queryByRole('option', { name: 'Apple' })).toBe(null);

      const expandButtons = screen.getAllByLabelText('Expand');
      await userEvent.click(expandButtons[0]);

      expect(screen.getByRole('option', { name: 'Apple' })).toBeVisible();
    });

    it('expands parent on click when expandOnClick is true', async () => {
      render(<TreeSelect {...defaultProps} expandOnClick dropdownOpened />);

      expect(screen.queryByRole('option', { name: 'Apple' })).toBe(null);

      await userEvent.click(screen.getByRole('option', { name: 'Fruits' }));

      expect(screen.getByRole('option', { name: 'Apple' })).toBeVisible();
    });

    it('calls onExpandedChange when expand state changes', async () => {
      const spy = jest.fn();
      render(<TreeSelect {...defaultProps} dropdownOpened onExpandedChange={spy} />);

      const expandButtons = screen.getAllByLabelText('Expand');
      await userEvent.click(expandButtons[0]);
      expect(spy).toHaveBeenCalled();
      expect(spy.mock.calls[0][0]).toContain('fruits');
    });

    it('exposes expand handler in renderNode payload to toggle expanded state', async () => {
      render(
        <TreeSelect
          {...defaultProps}
          dropdownOpened
          renderNode={({ node, hasChildren, expand }) => (
            <span>
              {hasChildren && (
                <button type="button" aria-label={`toggle-${node.value}`} onClick={expand} />
              )}
              {node.label}
            </span>
          )}
        />
      );

      expect(screen.queryByRole('option', { name: 'Apple' })).toBe(null);

      await userEvent.click(screen.getByLabelText('toggle-fruits'));
      expect(screen.getByRole('option', { name: 'Apple' })).toBeVisible();

      await userEvent.click(screen.getByLabelText('toggle-fruits'));
      expect(screen.queryByRole('option', { name: 'Apple' })).toBe(null);
    });

    it('renderNode expand handler is a no-op without side effects for leaf nodes', async () => {
      const onExpandedChange = jest.fn();
      const onChange = jest.fn();
      render(
        <TreeSelect
          {...defaultProps}
          dropdownOpened
          onExpandedChange={onExpandedChange}
          onChange={onChange}
          renderNode={({ node, expand }) => (
            <button type="button" aria-label={`toggle-${node.value}`} onClick={expand}>
              {node.label}
            </button>
          )}
        />
      );

      await userEvent.click(screen.getByLabelText('toggle-milk'));
      expect(onExpandedChange).not.toHaveBeenCalled();
      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe('search', () => {
    it('filters options with searchable prop', async () => {
      render(<TreeSelect {...defaultProps} searchable defaultExpandAll />);
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.type(screen.getByRole('combobox'), 'Apple');
      expect(screen.getByRole('option', { name: 'Apple' })).toBeVisible();
      expect(screen.queryByRole('option', { name: 'Milk' })).toBe(null);
    });

    it('reports no matches as a status and restores the named list when matches return', async () => {
      render(
        <TreeSelect
          data={treeData}
          label="Food"
          labelProps={{ id: 'food-label' }}
          searchable
          nothingFoundMessage="Nothing found"
        />
      );
      const input = screen.getByRole('combobox');
      await userEvent.click(input);
      const status = screen.getByRole('status');
      await userEvent.keyboard('mil{ArrowDown}');
      expect(input).toHaveAttribute('aria-activedescendant', screen.getByRole('option').id);
      await userEvent.keyboard('x');
      expect(status).toHaveTextContent('Nothing found');
      expect(status).toBeVisible();
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(input).toHaveAttribute('aria-expanded', 'false');
      expect(input).not.toHaveAttribute('aria-controls');
      expect(input).not.toHaveAttribute('aria-activedescendant');

      await userEvent.keyboard('{Backspace}{ArrowDown}');
      const list = screen.getByRole('listbox', { name: 'Food' });
      expect(list).toHaveAttribute('aria-labelledby', 'food-label');
      expect(status).toBeEmptyDOMElement();
      expect(input).toHaveAttribute('aria-controls', list.id);
      expect(input).toHaveAttribute('aria-activedescendant', screen.getByRole('option').id);
      expect(input).toHaveFocus();
    });

    it.each(['local', 'comboboxProps', 'Combobox'])(
      'respects the listbox name from %s without renaming the field',
      (source) => {
        const attributes = { options: { 'aria-label': 'Available produce' } };
        render(
          <TreeSelect
            label="Food"
            data={treeData}
            dropdownOpened
            attributes={source === 'local' ? attributes : undefined}
            comboboxProps={source === 'comboboxProps' ? { attributes } : undefined}
          />,
          source === 'Combobox'
            ? { components: { Combobox: { defaultProps: { attributes } } } }
            : undefined
        );
        expect(screen.getByRole('listbox')).toHaveAccessibleName('Available produce');
        expect(screen.getByRole('combobox')).toHaveAccessibleName('Food');
      }
    );

    it.each(['single', 'multiple', 'checkbox'] as const)(
      'uses the wrapper label for the %s listbox',
      (mode) => {
        render(
          <TreeSelect
            id="food"
            label="Produce"
            wrapperProps={{ id: 'outer' }}
            data={treeData}
            mode={mode}
            dropdownOpened
          />
        );
        expect(screen.getByRole('combobox')).toHaveAccessibleName('Produce');
        expect(screen.getByRole('listbox')).toHaveAccessibleName('Produce');
      }
    );

    it('prefers the listbox label reference over the field label', () => {
      render(
        <>
          <span id="list-title">Options for delivery</span>
          <TreeSelect
            label="Food"
            data={treeData}
            dropdownOpened
            attributes={{ options: { 'aria-labelledby': 'list-title' } }}
          />
        </>
      );
      expect(screen.getByRole('listbox')).toHaveAccessibleName('Options for delivery');
    });

    it('calls onSearchChange when search value changes', async () => {
      const spy = jest.fn();
      render(<TreeSelect {...defaultProps} searchable onSearchChange={spy} />);
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.type(screen.getByRole('combobox'), 'test');
      expect(spy).toHaveBeenCalledWith('test');
    });

    it('clears search on selection when clearSearchOnChange is true', async () => {
      render(<TreeSelect {...defaultProps} searchable />);
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.type(screen.getByRole('combobox'), 'Mil');
      await userEvent.click(screen.getByRole('option', { name: 'Milk' }));
      expect(screen.getByRole('combobox')).toHaveValue('Milk');
    });

    it('auto-expands parent branches in filtered results', async () => {
      render(<TreeSelect {...defaultProps} searchable />);
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.type(screen.getByRole('combobox'), 'Apple');
      expect(screen.getByRole('option', { name: 'Apple' })).toBeVisible();
    });
  });

  describe('keyboard navigation', () => {
    it.each([
      ['ltr', 'single'],
      ['rtl', 'multiple'],
      ['ltr', 'checkbox'],
    ] as const)('leaves branch arrows to a read-only %s field in %s mode', async (dir, mode) => {
      const onExpandedChange = jest.fn();
      const onKeyDown = jest.fn();
      const field = (readOnly: boolean) => (
        <DirectionProvider initialDirection={dir} detectDirection={false}>
          <TreeSelect
            data={treeData}
            mode={mode}
            searchable
            readOnly={readOnly}
            defaultDropdownOpened
            onExpandedChange={onExpandedChange}
            onKeyDown={onKeyDown}
          />
        </DirectionProvider>
      );
      const { rerender } = render(field(false));
      const input = screen.getByRole('combobox');
      const expandKey = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
      await userEvent.tab();
      await userEvent.keyboard('{ArrowDown}');
      const fruits = screen.getByRole('option', { name: 'Fruits' });
      expect(input).toHaveAttribute('aria-activedescendant', fruits.id);

      rerender(field(true));
      onKeyDown.mockClear();
      expect(fireEvent.keyDown(input, { key: expandKey, code: expandKey })).toBe(true);
      expect(onKeyDown).toHaveBeenCalledTimes(1);
      expect(onExpandedChange).not.toHaveBeenCalled();

      rerender(field(false));
      expect(input).toHaveAttribute('aria-activedescendant', fruits.id);
      expect(fireEvent.keyDown(input, { key: expandKey, code: expandKey })).toBe(false);
      expect(onExpandedChange).toHaveBeenCalledWith(['fruits']);

      const collapseKey = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
      rerender(field(true));
      onExpandedChange.mockClear();
      expect(fireEvent.keyDown(input, { key: collapseKey, code: collapseKey })).toBe(true);
      expect(onExpandedChange).not.toHaveBeenCalled();

      rerender(field(false));
      expect(fruits).toHaveAttribute('aria-expanded', 'true');
      await userEvent.keyboard('{ArrowDown}');
      const apple = screen.getByRole('option', { name: 'Apple' });
      expect(input).toHaveAttribute('aria-activedescendant', apple.id);

      rerender(field(true));
      expect(fireEvent.keyDown(input, { key: collapseKey, code: collapseKey })).toBe(true);
      rerender(field(false));
      expect(input).toHaveAttribute('aria-activedescendant', apple.id);
      expect(fireEvent.keyDown(input, { key: collapseKey, code: collapseKey })).toBe(false);
      expect(input).toHaveAttribute('aria-activedescendant', fruits.id);
    });

    it('expands node on ArrowRight key', async () => {
      render(<TreeSelect {...defaultProps} />);
      await userEvent.click(screen.getByRole('combobox'));

      expect(screen.queryByRole('option', { name: 'Apple' })).toBe(null);

      await userEvent.keyboard('{ArrowDown}');
      await userEvent.keyboard('{ArrowRight}');

      expect(screen.getByRole('option', { name: 'Apple' })).toBeVisible();
    });

    it('collapses node on ArrowLeft key', async () => {
      render(<TreeSelect {...defaultProps} defaultExpandedValues={['fruits']} />);
      await userEvent.click(screen.getByRole('combobox'));

      expect(screen.getByRole('option', { name: 'Apple' })).toBeVisible();

      await userEvent.keyboard('{ArrowDown}');
      await userEvent.keyboard('{ArrowLeft}');

      expect(screen.queryByRole('option', { name: 'Apple' })).toBe(null);
    });

    it('mirrors ArrowLeft and ArrowRight in rtl direction', async () => {
      render(
        <DirectionProvider initialDirection="rtl" detectDirection={false}>
          <TreeSelect {...defaultProps} />
        </DirectionProvider>
      );
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.keyboard('{ArrowDown}');

      await userEvent.keyboard('{ArrowRight}');
      expect(screen.queryByRole('option', { name: 'Apple' })).toBe(null);

      await userEvent.keyboard('{ArrowLeft}');
      expect(screen.getByRole('option', { name: 'Apple' })).toBeVisible();

      await userEvent.keyboard('{ArrowRight}');
      expect(screen.queryByRole('option', { name: 'Apple' })).toBe(null);
    });

    it('moves to the parent node on ArrowRight in rtl direction', async () => {
      render(
        <DirectionProvider initialDirection="rtl" detectDirection={false}>
          <TreeSelect {...defaultProps} defaultExpandedValues={['fruits']} />
        </DirectionProvider>
      );
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.keyboard('{ArrowDown}{ArrowDown}');
      expect(screen.getByRole('option', { name: 'Apple' })).toHaveAttribute(
        'data-combobox-selected'
      );

      await userEvent.keyboard('{ArrowRight}');
      expect(screen.getByRole('option', { name: 'Fruits' })).toHaveAttribute(
        'data-combobox-selected'
      );
      expect(screen.getByRole('option', { name: 'Apple' })).toBeVisible();
    });
  });

  describe('clearable', () => {
    it('clears value when clear button is clicked in single mode', async () => {
      render(
        <TreeSelect
          {...defaultProps}
          defaultValue="milk"
          clearable
          clearButtonProps={{ 'aria-label': 'Clear value' }}
        />
      );
      expect(screen.getByRole('combobox')).toHaveValue('Milk');
      await userEvent.click(screen.getByLabelText('Clear value'));
      expect(screen.getByRole('combobox')).toHaveValue('');
    });

    it('calls onClear when clear button is clicked', async () => {
      const spy = jest.fn();
      render(
        <TreeSelect
          {...defaultProps}
          defaultValue="milk"
          clearable
          onClear={spy}
          clearButtonProps={{ 'aria-label': 'Clear value' }}
        />
      );
      await userEvent.click(screen.getByLabelText('Clear value'));
      expect(spy).toHaveBeenCalled();
    });
  });

  it('displays nothing found message when data is empty', async () => {
    render(<TreeSelect {...defaultProps} data={[]} nothingFoundMessage="No data" />);
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.getByText('No data')).toBeVisible();
  });

  it('supports custom hidden input divider', () => {
    render(
      <TreeSelect
        {...defaultProps}
        mode="multiple"
        defaultValue={['apple', 'milk']}
        hiddenInputValuesDivider="|"
        name="test"
      />
    );
    expect(document.querySelector('input[name="test"]')).toHaveValue('apple|milk');
  });

  it.each(['single', 'multiple', 'checkbox'] as const)(
    'validates the searchable %s field in its external form and submits only the selected value',
    async (mode) => {
      const { container } = render(
        <>
          <form id="order" />
          <TreeSelect data={treeData} mode={mode} form="order" name="food" searchable required />
        </>
      );
      const form = container.querySelector('form')!;
      const input = screen.getByRole<HTMLInputElement>('combobox');
      expect(input.form).toBe(form);
      expect(form.checkValidity()).toBe(false);

      await userEvent.click(input);
      await userEvent.click(screen.getByRole('option', { name: 'Milk' }));
      expect(form.checkValidity()).toBe(true);
      expect(new FormData(form).getAll('food')).toEqual(['milk']);
    }
  );

  it.each(['single', 'multiple', 'checkbox'] as const)(
    'preserves independent field and hidden input overrides in %s mode',
    (mode) => {
      const field = { form: 'visible', required: false, 'aria-required': false };
      const { container } = render(
        <TreeSelect
          data={treeData}
          mode={mode}
          searchable
          required
          form="order"
          attributes={mode === 'single' ? { input: field } : { inputField: field }}
          hiddenInputProps={{ form: 'saved' }}
        />
      );
      const input = screen.getByRole('combobox');
      expect(input).toHaveAttribute('form', 'visible');
      expect(input).not.toHaveAttribute('required');
      expect(input).toHaveAttribute('aria-required', 'false');
      expect(container.querySelector('input[type="hidden"]')).toHaveAttribute('form', 'saved');
    }
  );

  it.each(['multiple', 'checkbox'] as const)(
    'validates the controlled %s value even when selected pills collapse into the overflow count',
    (mode) => {
      const props = {
        data: treeData,
        mode,
        searchable: true,
        required: true,
        maxDisplayedValues: 0,
      };
      const { rerender } = render(<TreeSelect {...props} value={['milk']} />);
      const input = screen.getByRole<HTMLInputElement>('combobox');
      expect(input).toHaveValue('');
      expect(input).toHaveAttribute('aria-required', 'true');
      expect(input.checkValidity()).toBe(true);

      rerender(<TreeSelect {...props} value={[]} />);
      expect(input.validity.valueMissing).toBe(true);
    }
  );

  it.each([
    { searchable: true, withAsterisk: true },
    { required: true },
    { required: true, searchable: true, readOnly: true },
    { required: true, searchable: true, disabled: true },
  ])('does not add native required to optional or non-editable pill fields (%j)', (props) => {
    render(<TreeSelect data={treeData} mode="multiple" form="order" {...props} />);
    const readOnly = 'readOnly' in props && props.readOnly;
    const input = screen.getByRole(readOnly ? 'textbox' : 'combobox');
    expect(input).toHaveAttribute('form', 'order');
    expect(input).not.toHaveAttribute('required');
  });

  it('supports dynamically changing data', async () => {
    function Wrapper() {
      const [data, setData] = useState<TreeNodeData[]>([{ value: 'a', label: 'Alpha' }]);
      return (
        <>
          <TreeSelect label="Test" data={data} value="a" />
          <button type="button" onClick={() => setData([{ value: 'a', label: 'Updated' }])}>
            Update
          </button>
        </>
      );
    }

    render(<Wrapper />);
    expect(screen.getByRole('combobox')).toHaveValue('Alpha');
    await userEvent.click(screen.getByRole('button', { name: 'Update' }));
    expect(screen.getByRole('combobox')).toHaveValue('Updated');
  });

  it('renders tree lines with withLines prop', async () => {
    const { container } = render(
      <TreeSelect {...defaultProps} dropdownOpened defaultExpandAll withLines />
    );
    expect(container.querySelector('.branchVertical')).toBeInTheDocument();
  });

  it('does not render tree lines when withLines is false', async () => {
    const { container } = render(
      <TreeSelect {...defaultProps} dropdownOpened defaultExpandAll withLines={false} />
    );
    expect(container.querySelector('.branchVertical')).toBe(null);
  });

  it('supports deep nesting', async () => {
    render(<TreeSelect data={deepData} defaultExpandAll dropdownOpened aria-label="test" />);
    expect(screen.getByRole('option', { name: 'Root' })).toBeVisible();
    expect(screen.getByRole('option', { name: 'Branch' })).toBeVisible();
    expect(screen.getByRole('option', { name: 'Leaf' })).toBeVisible();
  });

  describe('searchable single mode displays selection', () => {
    it('shows defaultValue label on mount', () => {
      render(<TreeSelect {...defaultProps} searchable defaultValue="milk" />);
      expect(screen.getByRole('combobox')).toHaveValue('Milk');
    });

    it('shows controlled value label on mount', () => {
      render(<TreeSelect {...defaultProps} searchable value="milk" />);
      expect(screen.getByRole('combobox')).toHaveValue('Milk');
    });

    it('updates displayed label when controlled value changes', () => {
      const { rerender } = render(<TreeSelect {...defaultProps} searchable value="milk" />);
      expect(screen.getByRole('combobox')).toHaveValue('Milk');

      rerender(<TreeSelect {...defaultProps} searchable value="fruits" />);
      expect(screen.getByRole('combobox')).toHaveValue('Fruits');
    });

    it('clears displayed label when controlled value becomes null', () => {
      const { rerender } = render(<TreeSelect {...defaultProps} searchable value="milk" />);
      expect(screen.getByRole('combobox')).toHaveValue('Milk');

      rerender(<TreeSelect {...defaultProps} searchable value={null} />);
      expect(screen.getByRole('combobox')).toHaveValue('');
    });
  });

  describe('expandOnClick expands parent nodes without selecting', () => {
    it('expands parent without selecting in single mode', async () => {
      render(<TreeSelect {...defaultProps} expandOnClick name="test" />);
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.click(screen.getByRole('option', { name: 'Fruits' }));
      expect(document.querySelector('input[name="test"]')).toHaveValue('');
      expect(screen.getByRole('option', { name: 'Apple' })).toBeVisible();
    });

    it('expands parent without selecting in multiple mode', async () => {
      render(<TreeSelect {...defaultProps} mode="multiple" expandOnClick name="test" />);
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.click(screen.getByRole('option', { name: 'Fruits' }));
      expect(document.querySelector('input[name="test"]')).toHaveValue('');
      expect(screen.getByRole('option', { name: 'Apple' })).toBeVisible();
    });

    it('selects leaf nodes normally in single mode with expandOnClick', async () => {
      render(<TreeSelect {...defaultProps} expandOnClick defaultExpandAll name="test" />);
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.click(screen.getByRole('option', { name: 'Apple' }));
      expect(document.querySelector('input[name="test"]')).toHaveValue('apple');
    });
  });

  describe('maxValues in checkbox mode', () => {
    it('prevents exceeding maxValues when checking a leaf', async () => {
      render(
        <TreeSelect
          {...defaultProps}
          mode="checkbox"
          maxValues={1}
          defaultExpandAll
          defaultValue={['apple']}
          name="test"
        />
      );
      await userEvent.click(screen.getByRole('combobox'));
      expect(screen.getByRole('option', { name: 'Banana' })).toHaveAttribute(
        'aria-disabled',
        'true'
      );
      await userEvent.click(screen.getByRole('option', { name: 'Banana' }));
      expect(document.querySelector('input[name="test"]')).toHaveValue('apple');
    });

    it('prevents exceeding maxValues when checking a parent that would cascade', async () => {
      render(
        <TreeSelect {...defaultProps} mode="checkbox" maxValues={1} defaultExpandAll name="test" />
      );
      await userEvent.click(screen.getByRole('combobox'));
      expect(screen.getByRole('option', { name: 'Fruits' })).toHaveAttribute(
        'aria-disabled',
        'true'
      );
      await userEvent.click(screen.getByRole('option', { name: 'Fruits' }));
      expect(document.querySelector('input[name="test"]')).toHaveValue('');
    });

    it('allows unchecking even when at maxValues', async () => {
      render(
        <TreeSelect
          {...defaultProps}
          mode="checkbox"
          maxValues={1}
          defaultExpandAll
          defaultValue={['apple']}
          name="test"
        />
      );
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.click(screen.getByRole('option', { name: 'Apple' }));
      expect(document.querySelector('input[name="test"]')).toHaveValue('');
    });

    it('preserves search query when checkbox click is rejected by maxValues', async () => {
      render(
        <TreeSelect
          {...defaultProps}
          mode="checkbox"
          maxValues={1}
          searchable
          defaultExpandAll
          defaultValue={['apple']}
          name="test"
        />
      );
      const input = screen.getByRole('combobox');
      await userEvent.click(input);
      await userEvent.type(input, 'Ban');
      await userEvent.click(screen.getByRole('option', { name: 'Banana' }));
      expect(document.querySelector('input[name="test"]')).toHaveValue('apple');
      expect(input).toHaveValue('Ban');
    });
  });

  describe('maxValues in multiple mode', () => {
    it('allows expanding a limited branch and deselecting its child with the keyboard', async () => {
      render(
        <TreeSelect
          {...defaultProps}
          mode="multiple"
          maxValues={1}
          defaultValue={['apple']}
          name="test"
        />
      );
      await userEvent.click(screen.getByRole('combobox'));
      expect(screen.getByRole('option', { name: 'Milk' })).toHaveAttribute('aria-disabled', 'true');
      await userEvent.keyboard('{ArrowDown}{ArrowRight}{ArrowDown}{Enter}');
      expect(document.querySelector('input[name="test"]')).toHaveValue('');
      expect(screen.getByRole('option', { name: 'Milk' })).not.toHaveAttribute('aria-disabled');
    });

    it('preserves search query when click is rejected by maxValues', async () => {
      render(
        <TreeSelect
          {...defaultProps}
          mode="multiple"
          maxValues={1}
          searchable
          defaultExpandAll
          defaultValue={['apple']}
          name="test"
        />
      );
      const input = screen.getByRole('combobox');
      await userEvent.click(input);
      await userEvent.type(input, 'Ban');
      await userEvent.click(screen.getByRole('option', { name: 'Banana' }));
      expect(document.querySelector('input[name="test"]')).toHaveValue('apple');
      expect(input).toHaveValue('Ban');
    });

    it('clears search after a successful selection', async () => {
      render(
        <TreeSelect {...defaultProps} mode="multiple" searchable defaultExpandAll name="test" />
      );
      const input = screen.getByRole('combobox');
      await userEvent.click(input);
      await userEvent.type(input, 'App');
      await userEvent.click(screen.getByRole('option', { name: 'Apple' }));
      expect(document.querySelector('input[name="test"]')).toHaveValue('apple');
      expect(input).toHaveValue('');
    });
  });

  describe('external input changes (autofill)', () => {
    const getHiddenInput = () => document.querySelector('input[name="test"]');

    it('does not display phantom text in single mode', async () => {
      render(
        <TreeSelect {...defaultProps} searchable name="test" defaultValue="apple" data={treeData} />
      );

      await externalInputFill(screen.getByRole('combobox'), 'Broccoli');
      expect(screen.getByRole('combobox')).toHaveValue('Apple');
      expect(getHiddenInput()).toHaveValue('apple');
    });

    it('does not display phantom text in multiple mode', async () => {
      render(
        <TreeSelect {...defaultProps} searchable mode="multiple" name="test" data={treeData} />
      );

      await externalInputFill(screen.getByRole('combobox'), 'Broccoli');
      expect(screen.getByRole('combobox')).toHaveValue('');
      expect(getHiddenInput()).toHaveValue('');
    });

    it('does not open the dropdown', async () => {
      render(<TreeSelect {...defaultProps} searchable name="test" data={treeData} />);
      await externalInputFill(screen.getByRole('combobox'), 'Broccoli');
      expect(screen.queryByRole('option')).toBe(null);
    });

    it('does not interfere with typing', async () => {
      render(<TreeSelect {...defaultProps} searchable name="test" data={treeData} />);
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.type(screen.getByRole('combobox'), 'Broc');
      expect(screen.getByRole('combobox')).toHaveValue('Broc');
      expect(screen.getByRole('option', { name: 'Broccoli' })).toBeVisible();
      expect(screen.queryByRole('option', { name: 'Apple' })).toBe(null);
    });
  });

  describe('accessibility attributes', () => {
    it.each(['single', 'multiple', 'checkbox'] as const)(
      'uses the external field label for the %s listbox when filtering',
      async (mode) => {
        render(
          <>
            <span id="foods">Local produce</span>
            <TreeSelect data={treeData} mode={mode} aria-labelledby="foods" searchable />
          </>
        );
        const input = screen.getByRole('combobox', { name: 'Local produce' });
        await userEvent.click(input);
        expect(screen.getByRole('listbox')).toHaveAccessibleName('Local produce');
        await userEvent.keyboard('mil{ArrowDown}');
        const list = screen.getByRole('listbox', { name: 'Local produce' });
        const milk = screen.getByRole('option', { name: 'Milk' });
        expect(list).toContainElement(milk);
        expect(input).toHaveAttribute('aria-controls', list.id);
        expect(input).toHaveAttribute('aria-activedescendant', milk.id);
        expect(milk).toHaveAttribute('aria-selected', 'false');
        expect(list.getAttribute('aria-multiselectable')).toBe(mode === 'single' ? null : 'true');
        expect(milk.getAttribute('aria-checked')).toBe(mode === 'checkbox' ? 'false' : null);
      }
    );

    it('only exposes an expanded popup once there are options', async () => {
      const { rerender } = render(<TreeSelect data={[]} aria-label="Pantry" />);
      const input = screen.getByRole('combobox');
      input.focus();
      await userEvent.keyboard('{Enter}{ArrowDown}');
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(input).toHaveAttribute('aria-expanded', 'false');
      expect(input).not.toHaveAttribute('aria-controls');
      expect(input).not.toHaveAttribute('aria-activedescendant');

      rerender(<TreeSelect data={treeData} aria-label="Pantry" />);
      const list = screen.getByRole('listbox', { name: 'Pantry' });
      expect(input).toHaveAttribute('aria-expanded', 'true');
      expect(input).toHaveAttribute('aria-controls', list.id);
    });

    it('sets role="combobox" and aria-expanded on the single mode input', async () => {
      render(<TreeSelect {...defaultProps} />);
      const input = screen.getByRole('combobox');
      expect(input).toHaveAttribute('aria-expanded', 'false');
      await userEvent.click(input);
      expect(input).toHaveAttribute('aria-expanded', 'true');
    });

    it('sets role="combobox" and aria-expanded on the multiple mode input', async () => {
      render(<TreeSelect {...defaultProps} mode="multiple" />);
      const input = screen.getByRole('combobox');
      expect(input).toHaveAttribute('aria-expanded', 'false');
      await userEvent.click(input);
      expect(input).toHaveAttribute('aria-expanded', 'true');
    });

    it('sets aria-checked="mixed" on partially checked parent', async () => {
      render(
        <TreeSelect {...defaultProps} mode="checkbox" defaultExpandAll defaultValue={['apple']} />
      );
      await userEvent.click(screen.getByRole('combobox'));
      expect(screen.getByRole('option', { name: 'Fruits' })).toHaveAttribute(
        'aria-checked',
        'mixed'
      );
      expect(screen.getByRole('option', { name: 'Apple' })).toHaveAttribute('aria-checked', 'true');
      expect(screen.getByRole('option', { name: 'Vegetables' })).toHaveAttribute(
        'aria-checked',
        'false'
      );
    });
  });

  it('moves highlight from a leaf to its parent on ArrowLeft', async () => {
    render(<TreeSelect {...defaultProps} defaultExpandedValues={['fruits']} />);
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    const apple = screen.getByRole('option', { name: 'Apple' });
    expect(apple).toHaveAttribute('data-combobox-selected');

    await userEvent.keyboard('{ArrowLeft}');
    const fruits = screen.getByRole('option', { name: 'Fruits' });
    expect(fruits).toHaveAttribute('data-combobox-selected');
    expect(input).toHaveAttribute('aria-activedescendant', fruits.id);
    expect(screen.getByRole('option', { name: 'Apple' })).toBeInTheDocument();
  });

  describe('disabled nodes in checkbox mode', () => {
    const disabledData: TreeNodeData[] = [
      {
        value: 'fruits',
        label: 'Fruits',
        children: [
          { value: 'apple', label: 'Apple' },
          { value: 'banana', label: 'Banana', nodeProps: { disabled: true } },
        ],
      },
    ];

    it('counts disabled rows in flat positions across expansion, search and re-entry', async () => {
      const data = [...disabledData, { value: 'milk', label: 'Milk' }];
      render(<TreeSelect data={data} mode="checkbox" searchable />);
      const input = screen.getByRole('combobox');
      const expectPositions = (...labels: string[]) => {
        const options = screen.getAllByRole('option');
        expect(options).toHaveLength(labels.length);
        options.forEach((option, index) => {
          expect(option).toHaveTextContent(labels[index]);
          expect(option).toHaveAttribute('aria-posinset', String(index + 1));
          expect(option).toHaveAttribute('aria-setsize', String(labels.length));
        });
      };

      await userEvent.click(input);
      expectPositions('Fruits', 'Milk');

      await userEvent.keyboard('{ArrowDown}{ArrowRight}{ArrowUp}');
      expectPositions('Fruits', 'Apple', 'Banana', 'Milk');
      const milk = screen.getByRole('option', { name: 'Milk' });
      expect(input).toHaveAttribute('aria-activedescendant', milk.id);

      await userEvent.keyboard('{ArrowUp}');
      const apple = screen.getByRole('option', { name: 'Apple' });
      expect(input).toHaveAttribute('aria-activedescendant', apple.id);

      await userEvent.keyboard('ban');
      expectPositions('Fruits', 'Banana');
      const banana = screen.getByRole('option', { name: 'Banana' });
      expect(banana).toHaveAttribute('aria-disabled', 'true');

      await userEvent.tab();
      expect(screen.queryByRole('listbox')).toBeNull();
      await userEvent.click(input);
      expectPositions('Fruits', 'Apple', 'Banana', 'Milk');
    });

    it('does not check disabled leaves when parent is checked', async () => {
      const spy = jest.fn();
      render(<TreeSelect data={disabledData} mode="checkbox" defaultExpandAll onChange={spy} />);
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.click(screen.getByRole('option', { name: 'Fruits' }));
      expect(spy).toHaveBeenLastCalledWith(['apple']);
    });

    it('does not uncheck disabled leaves when parent is unchecked', async () => {
      const spy = jest.fn();
      render(
        <TreeSelect
          data={disabledData}
          mode="checkbox"
          defaultExpandAll
          defaultValue={['apple', 'banana']}
          checkedStrategy="child"
          onChange={spy}
        />
      );
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.click(screen.getByRole('option', { name: 'Fruits' }));
      expect(spy).toHaveBeenLastCalledWith(['banana']);
    });

    it('unchecks enabled leaves when parent has unchecked disabled leaf', async () => {
      const spy = jest.fn();
      render(
        <TreeSelect
          data={disabledData}
          mode="checkbox"
          defaultExpandAll
          defaultValue={['apple']}
          onChange={spy}
        />
      );
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.click(screen.getByRole('option', { name: 'Fruits' }));
      expect(spy).toHaveBeenLastCalledWith([]);
    });

    it('expands parent with only disabled leaves on click when expandOnClick is set', async () => {
      const spy = jest.fn();
      const allDisabledData: TreeNodeData[] = [
        {
          value: 'fruits',
          label: 'Fruits',
          children: [
            { value: 'apple', label: 'Apple', nodeProps: { disabled: true } },
            { value: 'banana', label: 'Banana', nodeProps: { disabled: true } },
          ],
        },
      ];

      render(<TreeSelect data={allDisabledData} mode="checkbox" expandOnClick onChange={spy} />);
      await userEvent.click(screen.getByRole('combobox'));
      expect(screen.queryByRole('option', { name: 'Apple' })).not.toBeInTheDocument();
      await userEvent.click(screen.getByRole('option', { name: 'Fruits' }));
      expect(screen.getByRole('option', { name: 'Apple' })).toBeInTheDocument();
      expect(spy).not.toHaveBeenCalled();
    });

    it('does not remove disabled values with Backspace and hides their pill remove button', async () => {
      const spy = jest.fn();
      render(
        <TreeSelect
          data={disabledData}
          mode="multiple"
          defaultValue={['apple', 'banana']}
          searchable
          onChange={spy}
        />
      );
      expect(document.querySelectorAll('.mantine-Pill-remove')).toHaveLength(1);
      await userEvent.type(screen.getByRole('combobox'), '{Backspace}');
      expect(spy).toHaveBeenLastCalledWith(['banana']);
      await userEvent.type(screen.getByRole('combobox'), '{Backspace}');
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('late data', () => {
    it('applies defaultExpandAll when data arrives after mount', async () => {
      const { rerender } = render(<TreeSelect data={[]} defaultExpandAll />);
      rerender(<TreeSelect data={treeData} defaultExpandAll />);
      await userEvent.click(screen.getByRole('combobox'));
      expect(screen.getByRole('option', { name: 'Apple' })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: 'Carrot' })).toBeInTheDocument();
    });

    it('applies defaultExpandedValues when data arrives after mount', async () => {
      const { rerender } = render(<TreeSelect data={[]} defaultExpandedValues={['fruits']} />);
      rerender(<TreeSelect data={treeData} defaultExpandedValues={['fruits']} />);
      await userEvent.click(screen.getByRole('combobox'));
      expect(screen.getByRole('option', { name: 'Apple' })).toBeInTheDocument();
      expect(screen.queryByRole('option', { name: 'Carrot' })).not.toBeInTheDocument();
    });

    it('shows defaultValue label in searchable mode when data arrives after mount', () => {
      const { rerender } = render(<TreeSelect data={[]} searchable defaultValue="milk" />);
      rerender(<TreeSelect data={treeData} searchable defaultValue="milk" />);
      expect(screen.getByRole('combobox')).toHaveValue('Milk');
    });

    it('does not restore defaultValue label when value was cleared before data arrived', async () => {
      const clearProps = {
        searchable: true,
        clearable: true,
        defaultValue: 'milk',
        clearButtonProps: { 'aria-label': 'Clear value' },
      };
      const { rerender } = render(<TreeSelect data={[]} {...clearProps} />);
      await userEvent.click(screen.getByLabelText('Clear value'));
      rerender(<TreeSelect data={treeData} {...clearProps} />);
      expect(screen.getByRole('combobox')).toHaveValue('');
    });
  });

  describe('searchable single mode label follows the resolved value', () => {
    it.each<FormMode>(['uncontrolled', 'controlled'])(
      'restores label after form.reset() in %s form mode',
      async (mode) => {
        let form!: UseFormReturnType<{ food: string | null }>;

        function Wrapper() {
          form = useForm({ mode, initialValues: { food: 'milk' as string | null } });
          return (
            <TreeSelect
              data={treeData}
              searchable
              defaultExpandAll
              {...form.getInputProps('food')}
            />
          );
        }

        render(<Wrapper />);
        const input = screen.getByRole('combobox');
        expect(input).toHaveValue('Milk');

        await userEvent.click(input);
        await userEvent.click(screen.getByRole('option', { name: 'Apple' }));
        expect(form.getValues().food).toBe('apple');
        expect(input).toHaveValue('Apple');

        act(() => form.reset());
        expect(input).toHaveValue('Milk');

        act(() => form.setFieldValue('food', null));
        expect(input).toHaveValue('');
      }
    );

    it('keeps label sync unchanged for non-form controlled and uncontrolled callers', async () => {
      function Controlled() {
        const [value, setValue] = useState<string | null>('milk');
        return (
          <>
            <TreeSelect
              data={treeData}
              searchable
              defaultExpandAll
              value={value}
              onChange={setValue}
            />
            <button type="button" onClick={() => setValue('milk')}>
              reset
            </button>
          </>
        );
      }

      const { unmount } = render(<Controlled />);
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.click(screen.getByRole('option', { name: 'Apple' }));
      expect(screen.getByRole('combobox')).toHaveValue('Apple');
      await userEvent.click(screen.getByRole('button', { name: 'reset' }));
      expect(screen.getByRole('combobox')).toHaveValue('Milk');
      unmount();

      render(<TreeSelect data={treeData} searchable defaultExpandAll defaultValue="milk" />);
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.click(screen.getByRole('option', { name: 'Banana' }));
      expect(screen.getByRole('combobox')).toHaveValue('Banana');
    });
  });

  it('passes loaderProps to the Loader component in single and multiple modes', () => {
    const { container, rerender } = render(
      <TreeSelect data={treeData} loading loaderProps={{ className: 'test-loader' }} />
    );
    expect(container.querySelector('.test-loader')).toBeInTheDocument();

    rerender(
      <>
        <TreeSelect
          data={treeData}
          mode="multiple"
          loading
          loaderProps={{ className: 'test-loader' }}
        />
      </>
    );
    expect(container.querySelector('.test-loader')).toBeInTheDocument();
  });
});
