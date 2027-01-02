import { cloneElement } from 'react';
import cx from 'clsx';
import { useMergedRef } from '@mantine/hooks';
import { factory, Factory, getRefProp, getSingleElementChild, useProps } from '../../../core';
import { usePopoverContext } from '../Popover.context';
import { useDropdownPress } from '../use-dropdown-press/use-dropdown-press';

export interface PopoverTargetProps {
  /** Target element */
  children: React.ReactNode;

  /** Key of the prop that should be used to access element ref */
  refProp?: string;

  /** Popup accessible type @default 'dialog' */
  popupType?: string;

  /** Toggle the dropdown on primary mouse press instead of click, including in controlled mode @default false */
  toggleOnPress?: boolean;
}

const defaultProps = {
  refProp: 'ref',
  popupType: 'dialog',
} satisfies Partial<PopoverTargetProps>;

export type PopoverTargetFactory = Factory<{
  props: PopoverTargetProps;
  ref: HTMLElement;
  compound: true;
}>;

export const PopoverTarget = factory<PopoverTargetFactory>((props) => {
  const { children, refProp, popupType, toggleOnPress, ref, ...others } = useProps(
    'PopoverTarget',
    defaultProps,
    props
  );

  const child = getSingleElementChild(children);
  if (!child) {
    throw new Error(
      'Popover.Target component children should be an element or a component that accepts ref. Fragments, strings, numbers and other primitive values are not supported'
    );
  }

  const forwardedProps: any = others;
  const ctx = usePopoverContext();
  const targetRef = useMergedRef(ctx.reference, getRefProp(child), ref);
  const expanded = ctx.opened && !ctx.disabled;

  const accessibleProps = ctx.withRoles
    ? {
        'aria-haspopup': popupType,
        'aria-expanded': expanded,
        'aria-controls': expanded ? ctx.getDropdownId() : undefined,
        id: ctx.getTargetId(),
      }
    : {};

  const childProps = child.props as any;
  const pressProps = useDropdownPress({
    targetType: 'button',
    disabled: ctx.disabled,
    withOverlay: ctx.withOverlay,
    onPress: ctx.onToggle,
    handlers: { ...childProps, ...forwardedProps, ...ctx.targetProps },
  });

  return cloneElement(child, {
    ...forwardedProps,
    ...accessibleProps,
    ...ctx.targetProps,
    'data-mantine-escape-popover':
      (ctx.getFloatingProps && expanded && ctx.closeOnEscape) || undefined,
    className: cx(ctx.targetProps.className, forwardedProps.className, childProps.className),
    [refProp]: targetRef,
    ...(toggleOnPress
      ? pressProps
      : !ctx.controlled && {
          onClick: (event: React.MouseEvent<HTMLElement>) => {
            ctx.onToggle();
            childProps.onClick?.(event);
          },
        }),
  });
});

PopoverTarget.displayName = '@mantine/core/PopoverTarget';
