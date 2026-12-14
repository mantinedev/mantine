import { FloatingNode } from '@floating-ui/react';
import { useMergedRef } from '@mantine/hooks';
import {
  Box,
  BoxProps,
  closeOnEscape,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  rem,
  useDirection,
  useProps,
} from '../../../core';
import { FloatingArrow, getArrowMergeDropdownStyles } from '../../../utils/Floating';
import { getEscapeLayer } from '../../../utils/get-escape-layer';
import { FocusTrap } from '../../FocusTrap';
import { OptionalPortal } from '../../Portal';
import { Transition } from '../../Transition';
import type { PopoverStylesNames } from '../Popover';
import { usePopoverContext } from '../Popover.context';
import classes from '../Popover.module.css';

export interface PopoverDropdownProps
  extends BoxProps, CompoundStylesApiProps<PopoverDropdownFactory>, ElementProps<'div'> {}

export type PopoverDropdownFactory = Factory<{
  props: PopoverDropdownProps;
  ref: HTMLDivElement;
  stylesNames: PopoverStylesNames;
  compound: true;
}>;

export const PopoverDropdown = factory<PopoverDropdownFactory>((_props) => {
  const props = useProps('PopoverDropdown', null, _props);
  const {
    className,
    style,
    vars,
    children,
    onKeyDownCapture,
    variant,
    classNames,
    styles,
    ref,
    ...others
  } = props;

  const ctx = usePopoverContext();
  const { dir } = useDirection();
  const hasStalePosition = !ctx.isPositioned && (ctx.x !== 0 || ctx.y !== 0);
  const waitingForPosition =
    ctx.opened && ctx.keepMounted && ctx.keepMountedMode === 'display-none' && hasStalePosition;

  const mergeStyles =
    ctx.arrowPosition === 'merge' && ctx.withArrow
      ? getArrowMergeDropdownStyles({ position: ctx.placement, dir })
      : undefined;

  const accessibleProps = ctx.withRoles
    ? {
        'aria-labelledby': ctx.getTargetId(),
        id: ctx.getDropdownId(),
        role: 'dialog',
        tabIndex: -1,
      }
    : {};

  const mergedRef = useMergedRef(ref, ctx.floating);

  if (ctx.disabled) {
    return null;
  }

  return (
    <OptionalPortal {...ctx.portalProps} withinPortal={ctx.withinPortal}>
      <Transition
        mounted={ctx.opened}
        {...ctx.transitionProps}
        transition={ctx.transitionProps?.transition || 'fade'}
        duration={ctx.transitionProps?.duration ?? 150}
        keepMounted={ctx.keepMounted}
        keepMountedMode={ctx.keepMountedMode}
        exitDuration={
          typeof ctx.transitionProps?.exitDuration === 'number'
            ? ctx.transitionProps.exitDuration
            : ctx.transitionProps?.duration
        }
      >
        {(transitionStyles) => (
          <FocusTrap
            active={ctx.trapFocus && ctx.opened && !waitingForPosition}
            innerRef={mergedRef}
          >
            <Box
              {...accessibleProps}
              {...(ctx.getFloatingProps ? ctx.getFloatingProps(others) : others)}
              variant={variant}
              onKeyDownCapture={
                ctx.getFloatingProps
                  ? (event) => {
                      ctx.captureEscape(event);
                      onKeyDownCapture?.(event);
                    }
                  : closeOnEscape(
                      (event: React.KeyboardEvent<HTMLDivElement>) => {
                        const layer = getEscapeLayer(event.nativeEvent);
                        if (layer && layer !== event.currentTarget) {
                          return;
                        }
                        ctx.onClose?.();
                        ctx.onDismiss?.('escape-key');
                        ctx.restoreFocus();
                      },
                      {
                        active: ctx.opened && ctx.closeOnEscape,
                        onKeyDown: onKeyDownCapture,
                      }
                    )
              }
              data-mantine-escape-popover={(ctx.opened && ctx.closeOnEscape) || undefined}
              data-position={ctx.placement}
              data-fixed={ctx.floatingStrategy === 'fixed' || undefined}
              {...ctx.getStyles('dropdown', {
                className,
                props,
                classNames,
                styles,
                style: [
                  {
                    ...transitionStyles,
                    ...mergeStyles,
                    zIndex: ctx.zIndex as React.CSSProperties['zIndex'],
                    ...(waitingForPosition
                      ? { top: 0, left: 0, visibility: 'hidden' }
                      : { top: ctx.y ?? 0, left: ctx.x ?? 0 }),
                    width: ctx.width === 'target' ? 'var(--popover-target-width)' : rem(ctx.width),
                    ...(ctx.referenceHidden ? { display: 'none' } : null),
                  },
                  ctx.resolvedStyles?.dropdown,
                  styles?.dropdown,
                  style,
                ],
              })}
            >
              <FloatingNode id={ctx.nodeId}>{children}</FloatingNode>

              <FloatingArrow
                ref={ctx.arrowRef}
                arrowX={ctx.arrowX}
                arrowY={ctx.arrowY}
                visible={ctx.withArrow}
                position={ctx.placement}
                arrowSize={ctx.arrowSize}
                arrowRadius={ctx.arrowRadius}
                arrowOffset={ctx.arrowOffset}
                arrowPosition={ctx.arrowPosition}
                {...ctx.getStyles('arrow', {
                  props,
                  classNames,
                  styles,
                })}
              />
            </Box>
          </FocusTrap>
        )}
      </Transition>
    </OptionalPortal>
  );
});

PopoverDropdown.classes = classes;
PopoverDropdown.displayName = '@mantine/core/PopoverDropdown';
