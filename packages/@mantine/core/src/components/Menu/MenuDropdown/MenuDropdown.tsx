import { useRef } from 'react';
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

  const wrapperRef = useRef<HTMLDivElement>(null);
  const ctx = useMenuContext();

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
      const items = Array.from(
        wrapperRef.current?.querySelectorAll<HTMLButtonElement>(
          '[data-menu-item]:not([data-disabled])'
        ) ?? []
      );
      if (items.length === 0) {
        return;
      }

      const currentIndex = items.indexOf(document.activeElement as HTMLButtonElement);
      if (currentIndex === -1) {
        (event.key === 'ArrowUp' ? items[items.length - 1] : items[0])?.focus();
        return;
      }

      const nextIndex = currentIndex + (event.key === 'ArrowUp' ? -1 : 1);
      if (nextIndex < 0 || nextIndex >= items.length) {
        if (ctx.loop) {
          items[(nextIndex + items.length) % items.length]?.focus();
        }
        return;
      }
      items[nextIndex]?.focus();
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

  return (
    <Popover.Dropdown
      {...others}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      role="menu"
      aria-orientation="vertical"
      ref={useMergedRef(ref, wrapperRef)}
      {...ctx.getStyles('dropdown', {
        className,
        style,
        styles,
        classNames,
        withStaticClass: false,
      })}
      tabIndex={-1}
      data-menu-dropdown
      onKeyDown={handleKeyDown}
    >
      {ctx.withInitialFocusPlaceholder && !ctx.hasSearch && (
        <div
          role="presentation"
          tabIndex={-1}
          data-autofocus
          data-mantine-stop-propagation
          style={{ outline: 0 }}
        />
      )}
      {children}
    </Popover.Dropdown>
  );
});

MenuDropdown.classes = classes;
MenuDropdown.displayName = '@mantine/core/MenuDropdown';
