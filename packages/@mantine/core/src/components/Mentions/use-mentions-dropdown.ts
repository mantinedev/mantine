import { useEffect, useSyncExternalStore } from 'react';
import type { ComboboxStore } from '../Combobox';

interface UseMentionsDropdownInput {
  combobox: ComboboxStore;
  shouldOpen: boolean;
  hasOptions: boolean;
  queryKey: string;
  optionsKey: string;
}

export function useMentionsDropdown({
  combobox,
  shouldOpen,
  hasOptions,
  queryKey,
  optionsKey,
}: UseMentionsDropdownInput) {
  const selectedOptionId = useSyncExternalStore(
    combobox.subscribeToSelectedOptionId,
    combobox.getSelectedOptionId,
    () => null
  );

  useEffect(() => {
    if (shouldOpen) {
      combobox.openDropdown();
    } else {
      combobox.closeDropdown();
    }
  }, [shouldOpen, queryKey, combobox.openDropdown, combobox.closeDropdown]);

  useEffect(() => {
    if (hasOptions) {
      combobox.selectFirstOption();
    } else {
      combobox.resetSelectedOption();
    }
  }, [hasOptions, queryKey, optionsKey, combobox.selectFirstOption, combobox.resetSelectedOption]);

  return {
    selectedOptionId,
    selectNext: combobox.selectNextOption,
    selectPrevious: combobox.selectPreviousOption,
    activeDescendant:
      combobox.dropdownOpened && hasOptions ? (selectedOptionId ?? undefined) : undefined,
  };
}
