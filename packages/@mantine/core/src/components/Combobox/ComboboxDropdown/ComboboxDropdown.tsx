import { factory, Factory, useProps } from '../../../core';
import { Popover, PopoverDropdownProps } from '../../Popover';
import { ComboboxDropdownHidden, useComboboxContext } from '../Combobox.context';
import classes from '../Combobox.module.css';

export type ComboboxDropdownStylesNames = 'dropdown';

export interface ComboboxDropdownProps extends PopoverDropdownProps {
  /** Determines whether the dropdown should be hidden, for example, when there are no options to display */
  hidden?: boolean;
}

export type ComboboxDropdownFactory = Factory<{
  props: ComboboxDropdownProps;
  ref: HTMLDivElement;
  stylesNames: ComboboxDropdownStylesNames;
  compound: true;
}>;

export const ComboboxDropdown = factory<ComboboxDropdownFactory>((props) => {
  const { classNames, styles, className, style, hidden, ...others } = useProps(
    'ComboboxDropdown',
    null,
    props
  );

  const ctx = useComboboxContext();

  return (
    <ComboboxDropdownHidden value={!!hidden}>
      <Popover.Dropdown
        {...others}
        role="presentation"
        data-hidden={hidden || undefined}
        data-floating-height={ctx.floatingHeight || undefined}
        {...ctx.getStyles('dropdown', { className, style, classNames, styles })}
      />
    </ComboboxDropdownHidden>
  );
});

ComboboxDropdown.classes = classes;
ComboboxDropdown.displayName = '@mantine/core/ComboboxDropdown';
