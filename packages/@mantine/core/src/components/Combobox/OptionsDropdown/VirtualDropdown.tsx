import { useId, useMemo, useSyncExternalStore } from 'react';
import { useCallbackRef, useIsomorphicEffect } from '@mantine/hooks';
import { useComboboxContext } from '../Combobox.context';
import type { ComboboxVirtualizerProps } from '../Combobox.types';
import type { ComboboxOptionProps } from '../ComboboxOption/ComboboxOption';
import { type VirtualOption, virtualOptions } from '../use-combobox/virtual-options';

export type VirtualRowProps = Pick<
  ComboboxOptionProps,
  'id' | 'selected' | 'aria-posinset' | 'aria-setsize'
>;

interface VirtualDropdownProps {
  virtualizer: React.ComponentType<ComboboxVirtualizerProps>;
  rows: (VirtualOption | { group: React.ReactNode })[];
  renderRow: (rowIndex: number, props: VirtualRowProps) => React.ReactNode;
  children?: (list: React.ReactNode) => React.ReactNode;
}

export function VirtualDropdown({
  virtualizer: Virtualizer,
  rows,
  renderRow,
  children,
}: VirtualDropdownProps) {
  const { store, onOptionSubmit } = useComboboxContext();
  const prefix = useId();
  const submit = useCallbackRef(onOptionSubmit);
  const model = useMemo(() => {
    const items: VirtualOption[] = [];
    const rowIndices: number[] = [];
    const optionIndices = rows.map((row, rowIndex) => {
      if ('group' in row) {
        return -1;
      }
      rowIndices.push(rowIndex);
      return items.push(row) - 1;
    });
    const idPrefix = `${prefix}-option-`;
    const getId = (index: number) => `${idPrefix}${index}`;
    return {
      items,
      rowIndices,
      optionIndices,
      getId,
      getIndex: (id: string | null) =>
        id?.startsWith(idPrefix) ? Number(id.slice(idPrefix.length)) : -1,
      submit(index: number) {
        const { value, disabled, active } = items[index];
        submit(value as string, { value, disabled, active, id: getId(index), selected: true });
      },
    };
  }, [rows, prefix]);

  const {
    targetRef,
    getSelectedOptionIndex,
    getSelectedOptionId,
    resetSelectedOption,
    selectOption,
    updateSelectedOptionIndex,
  } = store;
  useIsomorphicEffect(() => {
    const previous = virtualOptions.get(targetRef);
    const highlighted = previous?.getIndex(getSelectedOptionId()) ?? -1;
    virtualOptions.set(targetRef, model);
    const remap = (index: number) => {
      if (index === -1) {
        return -1;
      }
      const oldItem = previous?.items[index];
      const key = oldItem?.optionKey ?? oldItem?.value;
      const matches = (item: VirtualOption | undefined) =>
        item && (item.optionKey ?? item.value) === key && !item.disabled;
      return matches(model.items[index]) ? index : model.items.findIndex(matches);
    };
    const nextIndex = remap(getSelectedOptionIndex());
    const nextHighlight = remap(highlighted);
    if (nextHighlight === -1 && getSelectedOptionId()) {
      resetSelectedOption();
    } else if (nextHighlight !== highlighted) {
      selectOption(nextHighlight);
    }
    if (nextIndex !== getSelectedOptionIndex()) {
      updateSelectedOptionIndex(nextIndex);
    }
  }, [targetRef, model]);

  useIsomorphicEffect(
    () => () => {
      resetSelectedOption();
      virtualOptions.delete(targetRef);
    },
    [targetRef]
  );

  const selectedId = useSyncExternalStore(
    store.subscribeToSelectedOptionId,
    store.getSelectedOptionId,
    () => null
  );
  const selectedRowIndex = model.rowIndices[model.getIndex(selectedId)] ?? -1;

  const list =
    rows.length > 0 ? (
      <Virtualizer
        count={rows.length}
        selectedRowIndex={selectedRowIndex}
        renderRow={(rowIndex) => {
          const index = model.optionIndices[rowIndex];
          if (index === undefined) {
            return null;
          }
          return renderRow(
            rowIndex,
            index < 0
              ? {}
              : {
                  id: model.getId(index),
                  selected: rowIndex === selectedRowIndex,
                  'aria-posinset': index + 1,
                  'aria-setsize': model.items.length,
                }
          );
        }}
      />
    ) : null;
  return children ? children(list) : list;
}
