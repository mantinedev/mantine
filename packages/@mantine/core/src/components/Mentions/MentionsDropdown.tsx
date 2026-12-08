import { Combobox } from '../Combobox';
import { PopoverScrollArea } from '../Popover/PopoverScrollArea/PopoverScrollArea';
import { MentionsOptions, type MentionsOptionsProps } from './MentionsOptions';

export interface MentionsDropdownProps extends Omit<MentionsOptionsProps, 'query'> {
  query: string | null;
  label: string | undefined;
  maxHeight: number | string | undefined;
  unstyled: boolean | undefined;
}

export function MentionsDropdown({
  query,
  label,
  maxHeight,
  unstyled,
  ...others
}: MentionsDropdownProps) {
  const options = query != null ? <MentionsOptions query={query} {...others} /> : null;
  return (
    <Combobox.Dropdown>
      <Combobox.Options aria-label={label}>
        {others.virtualizer ? (
          options
        ) : (
          <PopoverScrollArea mah={maxHeight ?? 220} scrollbars="y" unstyled={unstyled}>
            {options}
          </PopoverScrollArea>
        )}
      </Combobox.Options>
    </Combobox.Dropdown>
  );
}

MentionsDropdown.displayName = '@mantine/core/MentionsDropdown';
