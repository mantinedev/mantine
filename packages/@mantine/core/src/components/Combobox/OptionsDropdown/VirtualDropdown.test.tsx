import { useState } from 'react';
import { act, fireEvent } from '@testing-library/react';
import { renderWithAct, screen, userEvent } from '@mantine-tests/core';
import { Autocomplete } from '../../Autocomplete';
import { Cascader } from '../../Cascader';
import { ComboboxPopover } from '../../ComboboxPopover';
import { MultiSelect } from '../../MultiSelect';
import { Select, SelectStore, useSelect } from '../../Select';
import { TagsInput } from '../../TagsInput';
import { TreeSelect } from '../../TreeSelect';
import type { ComboboxVirtualizerProps } from '../Combobox.types';

function OneRow({ count, renderRow, selectedRowIndex }: ComboboxVirtualizerProps) {
  return count > 0 ? renderRow(Math.max(0, selectedRowIndex)) : null;
}

function FirstRow({ count, renderRow }: ComboboxVirtualizerProps) {
  return count > 0 ? renderRow(0) : null;
}

describe('virtualized dropdowns', () => {
  it('does not reuse custom option state when a different result occupies the same row', async () => {
    function Label({ value }: { value: string }) {
      const [initial] = useState(value);
      return initial;
    }
    const { rerender } = await renderWithAct(
      <Autocomplete
        data={['Alpha', 'Beta']}
        virtualizer={FirstRow}
        defaultDropdownOpened
        renderOption={({ option }) => <Label value={option.value} />}
      />
    );
    expect(screen.getByRole('option')).toHaveTextContent('Alpha');
    rerender(
      <Autocomplete
        data={['Beta']}
        virtualizer={FirstRow}
        defaultDropdownOpened
        renderOption={({ option }) => <Label value={option.value} />}
      />
    );
    expect(screen.getByRole('option')).toHaveTextContent('Beta');
  });

  it('navigates grouped, filtered options by logical index and skips disabled rows', async () => {
    await renderWithAct(
      <Autocomplete
        data={[{ group: 'Fruit', items: ['Apple', { value: 'Berry', disabled: true }, 'Cherry'] }]}
        virtualizer={OneRow}
      />
    );
    const target = screen.getByRole('combobox');
    await userEvent.click(target);
    expect(screen.queryAllByRole('option')).toHaveLength(0);
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    const cherry = screen.getByRole('option', { name: 'Cherry' });
    expect(cherry).toHaveAttribute('aria-posinset', '3');
    expect(target).toHaveAttribute('aria-activedescendant', cherry.id);
    await userEvent.type(target, 'err');
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('option')).toHaveAttribute('aria-setsize', '2');
    await userEvent.keyboard('{Enter}');
    expect(target).toHaveValue('Cherry');
  });

  it('keeps controller selection on the same value after reordering and clears it after removal', async () => {
    const onChange = jest.fn();
    let selectLast: () => void;
    function Test({ data }: { data: number[] }) {
      const store = useSelect<number>({ defaultDropdownOpened: true, onChange });
      selectLast = store.selectLastOption;
      return <Select store={store} data={data} virtualizer={FirstRow} />;
    }
    const { rerender } = await renderWithAct(<Test data={[1, 2, 3]} />);
    act(() => {
      selectLast();
    });
    expect(screen.queryByRole('option', { name: '3' })).not.toBeInTheDocument();
    rerender(<Test data={[1, 3, 2]} />);
    const target = screen.getByRole('combobox');
    fireEvent.keyDown(target, { key: 'Enter', code: 'Enter' });
    expect(onChange).toHaveBeenCalledWith(3, expect.objectContaining({ value: 3 }));
    await userEvent.click(target);
    act(() => {
      selectLast();
    });
    expect(target).toHaveAttribute('aria-activedescendant');
    rerender(<Test data={[1, 3]} />);
    expect(target).not.toHaveAttribute('aria-activedescendant');
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('uses the full list for typeahead on button targets', async () => {
    await renderWithAct(
      <ComboboxPopover data={['Alpha', 'Beta', 'Bravo']} virtualizer={OneRow}>
        <ComboboxPopover.Target>
          <button type="button">Pick</button>
        </ComboboxPopover.Target>
      </ComboboxPopover>
    );
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.keyboard('bb');
    expect(screen.getByRole('option')).toHaveTextContent('Bravo');
  });

  it('updates the controller navigation index without scrolling or changing the highlight', async () => {
    let controller!: SelectStore;
    function Test({ data }: { data: string[] }) {
      controller = useSelect({ defaultDropdownOpened: true });
      return <Select store={controller} data={data} virtualizer={OneRow} />;
    }
    const { rerender } = await renderWithAct(<Test data={['Alpha', 'Beta', 'Gamma']} />);
    act(() => {
      controller.selectFirstOption();
    });
    act(() => {
      controller.updateSelectedOptionIndex(1, { scrollIntoView: false });
    });
    rerender(<Test data={['Gamma', 'Alpha', 'Beta']} />);
    expect(controller.getSelectedOptionIndex()).toBe(2);
    const option = screen.getByRole('option', { name: 'Alpha' });
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-activedescendant', option.id);
    act(() => {
      controller.selectNextOption();
    });
    expect(screen.getByRole('option')).toHaveTextContent('Gamma');
  });

  it('removes picked options from the virtual list', async () => {
    await renderWithAct(
      <MultiSelect data={['Alpha', 'Beta']} hidePickedOptions virtualizer={OneRow} />
    );
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(screen.getByRole('option')).toHaveTextContent('Alpha');
    expect(screen.getByRole('option')).toHaveAttribute('aria-setsize', '1');
  });

  it('submits an unmounted tag suggestion instead of the search text', async () => {
    const onChange = jest.fn();
    await renderWithAct(
      <TagsInput data={['Alpha', 'Alpine']} onChange={onChange} virtualizer={FirstRow} />
    );
    await userEvent.type(screen.getByRole('combobox'), 'Al');
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenCalledWith(['Alpine']);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('navigates expanded tree nodes and submits an unmounted child', async () => {
    const onChange = jest.fn();
    await renderWithAct(
      <TreeSelect
        data={[{ value: 'root', label: 'Root', children: [{ value: 'leaf', label: 'Leaf' }] }]}
        onChange={onChange}
        virtualizer={FirstRow}
      />
    );
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.keyboard('{ArrowDown}{ArrowRight}{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenCalledWith('leaf');
  });

  it('submits a complete cascader path from the flat virtual list', async () => {
    const onChange = jest.fn();
    await renderWithAct(
      <Cascader
        data={[{ value: 'root', children: [{ value: 'one' }, { value: 'two' }] }]}
        onChange={onChange}
        virtualizer={FirstRow}
        withColumns={false}
      />
    );
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.keyboard('{End}{Enter}');
    expect(onChange).toHaveBeenCalledWith(['root', 'two'], expect.anything());
  });
});
