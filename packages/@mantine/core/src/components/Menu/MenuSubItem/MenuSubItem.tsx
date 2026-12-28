import { use, useRef } from 'react';
import { useMergedRef } from '@mantine/hooks';
import {
  BoxProps,
  CompoundStylesApiProps,
  createEventHandler,
  MantineColor,
  polymorphicFactory,
  PolymorphicFactory,
  useDirection,
  useMantineTheme,
  useProps,
} from '../../../core';
import { AccordionChevron } from '../../Accordion';
import { UnstyledButton } from '../../UnstyledButton';
import { getMenuArrowKeys } from '../get-menu-arrow-keys';
import { getMenuItemActivation } from '../get-menu-item-activation';
import { getMenuItemVars } from '../get-menu-item-vars';
import { createMenuItemKeydownHandler } from '../menu-item-keydown';
import { useMenuItemContext } from '../Menu.context';
import { SubMenuContext } from '../MenuSub/MenuSub.context';
import classes from '../Menu.module.css';

export type MenuSubItemStylesNames = 'item' | 'itemLabel' | 'itemSection' | 'itemIndicator';

export interface MenuSubItemProps extends BoxProps, CompoundStylesApiProps<MenuSubItemFactory> {
  'data-disabled'?: boolean;

  /** Item label */
  children?: React.ReactNode;

  /** Key of `theme.colors` or any valid CSS color */
  color?: MantineColor;

  /** Section displayed at the start of the label */
  leftSection?: React.ReactNode;

  /** Section displayed at the end of the label */
  rightSection?: React.ReactNode;

  /** Sets disabled attribute, applies disabled styles */
  disabled?: boolean;

  /** If set, the menu is closed when the item is clicked. `closeOnItemClick` prop of the `Menu` component does not apply to sub items, they keep the menu opened unless this prop is set. @default false */
  closeMenuOnClick?: boolean;
}

export type MenuSubItemFactory = PolymorphicFactory<{
  props: MenuSubItemProps;
  defaultRef: HTMLButtonElement;
  defaultComponent: 'button';
  stylesNames: MenuSubItemStylesNames;
  compound: true;
}>;

export const MenuSubItem = polymorphicFactory<MenuSubItemFactory>((props) => {
  const {
    classNames,
    className,
    style,
    styles,
    vars,
    color,
    leftSection,
    rightSection,
    children,
    disabled,
    'data-disabled': dataDisabled,
    closeMenuOnClick,
    ref,
    ...others
  } = useProps('MenuSubItem', null, props);

  const ctx = useMenuItemContext();
  const subCtx = use(SubMenuContext);
  const theme = useMantineTheme();
  const { dir } = useDirection();
  const itemRef = useRef<HTMLButtonElement>(null);
  const _others: any = others;

  const openSubmenu = () => {
    if (subCtx && !subCtx.opened) {
      subCtx.open();
    }
    subCtx?.focusFirstItem();
  };

  const { isDisabled, handleClick } = getMenuItemActivation({
    disabled,
    dataDisabled,
    ariaDisabled: _others['aria-disabled'],
    onClick: _others.onClick,
    onActivate: (event) => {
      if (closeMenuOnClick) {
        ctx.closeDropdownImmediately(event.nativeEvent);
      } else if (!subCtx?.opened || event.detail === 0 || !event.currentTarget.matches(':hover')) {
        openSubmenu();
      }
    },
  });

  const handleKeydown = createEventHandler<any>(_others.onKeyDown, (event) => {
    const { forward: forwardKey, back: backKey } = getMenuArrowKeys(dir);
    const isActivationKey = event.key === 'Enter' || event.key === ' ';

    if (isActivationKey && !isDisabled && subCtx) {
      event.preventDefault();
      itemRef.current?.click();
    }

    if (event.key === forwardKey && !isDisabled && subCtx) {
      event.preventDefault();
      openSubmenu();
    }

    if (event.key === backKey && subCtx?.parentContext) {
      event.preventDefault();
      subCtx.parentContext.close();
      subCtx.parentContext.focusParentItem();
    }
  });

  const handleMouseMove = createEventHandler<any>(_others.onMouseMove, () => {
    if (!ctx.hasSearch) {
      return;
    }
    const dropdown = itemRef.current?.closest('[data-menu-dropdown]');
    if (!dropdown) {
      return;
    }
    dropdown.querySelectorAll<HTMLElement>('[data-menu-active]').forEach((node) => {
      if (node !== itemRef.current && node.closest('[data-menu-dropdown]') === dropdown) {
        node.removeAttribute('data-menu-active');
      }
    });
  });

  const hoverContext = isDisabled ? null : subCtx;
  const referenceProps = hoverContext?.getReferenceProps({
    onMouseEnter: _others.onMouseEnter,
    onMouseLeave: _others.onMouseLeave,
    onPointerEnter: _others.onPointerEnter,
    onPointerLeave: _others.onPointerLeave,
  });

  return (
    <UnstyledButton
      onMouseDown={(event) => event.preventDefault()}
      {...others}
      {...referenceProps}
      unstyled={ctx.unstyled}
      tabIndex={ctx.menuItemTabIndex}
      {...ctx.getStyles('item', { className, style, styles, classNames, variant: ctx.variant })}
      ref={useMergedRef(itemRef, ref, hoverContext?.setReference)}
      role="menuitem"
      disabled={disabled}
      aria-disabled={_others['aria-disabled'] ?? (disabled || dataDisabled || undefined)}
      data-menu-item
      data-sub-menu-item
      data-disabled={disabled || dataDisabled || undefined}
      data-mantine-stop-propagation
      onClick={handleClick}
      onMouseMove={handleMouseMove}
      onKeyDown={createMenuItemKeydownHandler({
        dir,
        loop: ctx.loop,
        disabled: isDisabled,
        onKeyDown: handleKeydown,
      })}
      __vars={getMenuItemVars({ theme, color, variant: ctx.variant })}
    >
      {ctx.alignItemsLabels === 'all' && (
        <div {...ctx.getStyles('itemIndicator', { styles, classNames })} data-placeholder />
      )}
      {leftSection && (
        <div {...ctx.getStyles('itemSection', { styles, classNames })} data-position="left">
          {leftSection}
        </div>
      )}

      {children && (
        <div {...ctx.getStyles('itemLabel', { styles, classNames })} data-menu-item-label>
          {children}
        </div>
      )}

      <div {...ctx.getStyles('itemSection', { styles, classNames })} data-position="right">
        {rightSection || <AccordionChevron {...ctx.getStyles('chevron')} size={14} />}
      </div>
    </UnstyledButton>
  );
});

MenuSubItem.classes = classes;
MenuSubItem.displayName = '@mantine/core/MenuSubItem';
