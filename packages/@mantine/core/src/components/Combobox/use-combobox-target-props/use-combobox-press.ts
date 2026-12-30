import { useDropdownPress } from '../../Popover';
import type { ComboboxStore } from '../use-combobox/use-combobox';

interface UseComboboxPressInput<T extends HTMLElement> {
  store: ComboboxStore;
  disabled?: boolean;
  targetType?: 'input' | 'button';
  toggleOnPress?: boolean;
  openOnPress?: boolean;
  openOnFocus?: boolean;
  fieldRef?: React.RefObject<HTMLElement | null>;
  handlers?: React.HTMLAttributes<T>;
}

export function useComboboxPress<T extends HTMLElement>({
  store,
  toggleOnPress,
  openOnPress,
  openOnFocus,
  ...others
}: UseComboboxPressInput<T>) {
  return useDropdownPress<T>({
    ...others,
    onPress: openOnPress ? store.openDropdown : toggleOnPress ? store.toggleDropdown : undefined,
    openOnFocus: openOnFocus ? store.openDropdown : undefined,
    shouldOpenOnFocus: () => !store.isDropdownOpened(),
  });
}
