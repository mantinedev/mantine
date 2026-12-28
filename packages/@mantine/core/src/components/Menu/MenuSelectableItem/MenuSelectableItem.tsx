import { use, useRef } from 'react';
import { useMergedRef } from '@mantine/hooks';
import { createEventHandler, MantineColor, useDirection, useMantineTheme } from '../../../core';
import { UnstyledButton } from '../../UnstyledButton';
import { getMenuArrowKeys } from '../get-menu-arrow-keys';
import { getMenuItemActivation } from '../get-menu-item-activation';
import { getMenuItemVars } from '../get-menu-item-vars';
import { createMenuItemKeydownHandler } from '../menu-item-keydown';
import { useMenuItemContext } from '../Menu.context';
import { SubMenuContext } from '../MenuSub/MenuSub.context';

export interface MenuSelectableItemProps {
  role: 'menuitemcheckbox' | 'menuitemradio';
  checked: boolean;
  indicator: React.ReactNode;
  onSelect: () => void;
  color: MantineColor | undefined;
  closeMenuOnClick: boolean | undefined;
  rightSection: React.ReactNode;
  children: React.ReactNode;
  disabled: boolean | undefined;
  dataDisabled: boolean | undefined;
  className: string | undefined;
  style: any;
  styles: any;
  classNames: any;
  buttonRef: React.Ref<HTMLButtonElement> | undefined;
  others: Record<string, any>;
}

export function MenuSelectableItem({
  role,
  checked,
  indicator,
  onSelect,
  color,
  closeMenuOnClick,
  rightSection,
  children,
  disabled,
  dataDisabled,
  className,
  style,
  styles,
  classNames,
  buttonRef,
  others,
}: MenuSelectableItemProps) {
  const ctx = useMenuItemContext();
  const subCtx = use(SubMenuContext);
  const theme = useMantineTheme();
  const { dir } = useDirection();
  const itemRef = useRef<HTMLButtonElement>(null);

  const { isDisabled, handleClick } = getMenuItemActivation({
    disabled,
    dataDisabled,
    ariaDisabled: others['aria-disabled'],
    onClick: others.onClick,
    onActivate: (event) => {
      onSelect();
      if (closeMenuOnClick) {
        ctx.closeDropdownImmediately(event.nativeEvent);
      }
    },
  });

  const handleMouseMove = createEventHandler<any>(others.onMouseMove, () => {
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

  const handleKeydown = createEventHandler<any>(others.onKeyDown, (event) => {
    if (event.key === getMenuArrowKeys(dir).back && subCtx) {
      event.preventDefault();
      subCtx.close();
      subCtx.focusParentItem();
    }
  });

  const renderIndicator = ctx.alignItemsLabels !== 'none' || checked;

  return (
    <UnstyledButton
      onMouseDown={(event) => event.preventDefault()}
      {...others}
      unstyled={ctx.unstyled}
      tabIndex={ctx.menuItemTabIndex}
      {...ctx.getStyles('item', { className, style, styles, classNames, variant: ctx.variant })}
      ref={useMergedRef(itemRef, buttonRef)}
      role={role}
      aria-checked={checked}
      disabled={disabled}
      aria-disabled={others['aria-disabled'] ?? (disabled || dataDisabled || undefined)}
      data-menu-item
      data-checked={checked || undefined}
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
      {renderIndicator && (
        <div
          {...ctx.getStyles('itemIndicator', { styles, classNames })}
          data-checked={checked || undefined}
        >
          {checked ? indicator : null}
        </div>
      )}
      {children && (
        <div {...ctx.getStyles('itemLabel', { styles, classNames })} data-menu-item-label>
          {children}
        </div>
      )}
      {rightSection && (
        <div {...ctx.getStyles('itemSection', { styles, classNames })} data-position="right">
          {rightSection}
        </div>
      )}
    </UnstyledButton>
  );
}
