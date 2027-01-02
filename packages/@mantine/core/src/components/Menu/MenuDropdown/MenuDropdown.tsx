import { useMergedRef } from '@mantine/hooks';
import {
  BoxProps,
  CompoundStylesApiProps,
  createEventHandler,
  ElementProps,
  factory,
  Factory,
  useProps,
} from '../../../core';
import { Popover } from '../../Popover';
import { trackMenuActivation } from '../get-menu-item-activation';
import { FOCUSABLE_MENU_ITEM } from '../menu-item-keydown';
import { useMenuContext } from '../Menu.context';
import { useMenuTypeAhead } from '../use-menu-type-ahead';
import classes from '../Menu.module.css';

export type MenuDropdownStylesNames = 'dropdown';

export interface MenuDropdownProps
  extends BoxProps, CompoundStylesApiProps<MenuDropdownFactory>, ElementProps<'div'> {}

export type MenuDropdownFactory = Factory<{
  props: MenuDropdownProps;
  ref: HTMLDivElement;
  stylesNames: MenuDropdownStylesNames;
  compound: true;
}>;

export const MenuDropdown = factory<MenuDropdownFactory>((props) => {
  const {
    classNames,
    className,
    style,
    styles,
    vars,
    onMouseEnter,
    onMouseLeave,
    onKeyDown,
    children,
    ref,
    ...others
  } = useProps('MenuDropdown', null, props);

  const ctx = useMenuContext();
  const wrapperRef = ctx.dropdownRef;

  const typeAhead = useMenuTypeAhead({
    enabled: !ctx.hasSearch,
    opened: ctx.opened,
    getDropdown: () => wrapperRef.current,
  });

  const handleKeyDown = createEventHandler<any>(onKeyDown, (event) => {
    typeAhead(event);
    if (event.defaultPrevented || ctx.hasSearch) {
      return;
    }
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      wrapperRef.current?.querySelector<HTMLElement>(FOCUSABLE_MENU_ITEM)?.focus();
    }
  });

  const handleMouseEnter = createEventHandler<any>(
    onMouseEnter,
    () => (ctx.trigger === 'hover' || ctx.trigger === 'click-hover') && ctx.openDropdown()
  );

  const handleMouseLeave = createEventHandler<any>(
    onMouseLeave,
    () => (ctx.trigger === 'hover' || ctx.trigger === 'click-hover') && ctx.closeDropdown()
  );

  const dropdownStyles = ctx.getStyles('dropdown', {
    className,
    style,
    styles,
    classNames,
    withStaticClass: false,
  });
  const { onClickCapture, onKeyDownCapture } = { ...others, ...dropdownStyles };

  return (
    <Popover.Dropdown
      data-autofocus={(ctx.withInitialFocusPlaceholder && !ctx.hasSearch) || undefined}
      data-mantine-stop-propagation
      {...others}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      role="menu"
      aria-orientation="vertical"
      ref={useMergedRef(ref, wrapperRef)}
      {...dropdownStyles}
      tabIndex={-1}
      data-menu-dropdown
      onClickCapture={(event) => {
        trackMenuActivation(event);
        onClickCapture?.(event);
      }}
      onKeyDownCapture={(event) => {
        trackMenuActivation(event);
        onKeyDownCapture?.(event);
      }}
      onKeyDown={handleKeyDown}
    >
      {children}
    </Popover.Dropdown>
  );
});

MenuDropdown.classes = classes;
MenuDropdown.displayName = '@mantine/core/MenuDropdown';
