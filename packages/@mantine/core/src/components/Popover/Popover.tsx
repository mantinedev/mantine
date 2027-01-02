import { useCallback, useRef, useState } from 'react';
import {
  FloatingTree,
  useDismiss,
  useFloatingNodeId,
  useFloatingTree,
  useInteractions,
} from '@floating-ui/react';
import { getNodeChildren } from '@floating-ui/react/utils';
import { useClickOutside, useId } from '@mantine/hooks';
import {
  createVarsResolver,
  ElementProps,
  ExtendComponent,
  Factory,
  getDefaultZIndex,
  getRadius,
  getShadow,
  MantineRadius,
  MantineShadow,
  StylesApiProps,
  useDirection,
  useMantineEnv,
  useProps,
  useResolvedStylesApi,
  useStyles,
} from '../../core';
import {
  ArrowPosition,
  FloatingAxesOffsets,
  FloatingPosition,
  FloatingStrategy,
  getFloatingPosition,
} from '../../utils/Floating';
import { Overlay, OverlayProps } from '../Overlay';
import { BasePortalProps, OptionalPortal } from '../Portal';
import { Transition, TransitionOverride } from '../Transition';
import { PopoverContextProvider, PopoverContextValue } from './Popover.context';
import { PopoverMiddlewares, PopoverWidth } from './Popover.types';
import {
  PopoverContextMenu,
  PopoverContextMenuProps,
} from './PopoverContextMenu/PopoverContextMenu';
import { PopoverDropdown, PopoverDropdownProps } from './PopoverDropdown/PopoverDropdown';
import { PopoverGroup, PopoverGroupContext, PopoverGroupProps } from './PopoverGroup/PopoverGroup';
import { PopoverScrollArea, PopoverScrollAreaProps } from './PopoverScrollArea/PopoverScrollArea';
import { PopoverTarget, PopoverTargetProps } from './PopoverTarget/PopoverTarget';
import { usePopover } from './use-popover';
import classes from './Popover.module.css';

export type PopoverStylesNames = 'dropdown' | 'arrow' | 'overlay';
export type PopoverCssVariables = {
  dropdown: '--popover-radius' | '--popover-shadow';
};

export interface __PopoverProps {
  /** Dropdown position relative to the target element @default 'bottom' */
  position?: FloatingPosition;

  /** Offset of the dropdown element @default 8 */
  offset?: number | FloatingAxesOffsets;

  /** Called when dropdown position changes */
  onPositionChange?: (position: FloatingPosition) => void;

  /** Called when dropdown closes */
  onClose?: () => void;

  /** Called when the popover is dismissed by clicking outside or by pressing escape */
  onDismiss?: (reason: 'escape-key' | 'outside-press') => void;

  /** Called when dropdown opens */
  onOpen?: () => void;

  /** If set, the dropdown is not unmounted from the DOM when hidden. `display: none` styles are added instead. */
  keepMounted?: boolean;

  /**
   * Controls how the dropdown is hidden when `keepMounted` is set:
   * `'activity'` – hidden with React 19 `Activity` component,
   * `'display-none'` – hidden with `display: none` styles
   * @default 'activity'
   */
  keepMountedMode?: 'activity' | 'display-none';

  /** Props passed down to the `Transition` component. Use to configure duration and animation type. @default { duration: 150, transition: 'fade' } */
  transitionProps?: TransitionOverride;

  /** Called when exit transition ends */
  onExitTransitionEnd?: () => void;

  /** Called when enter transition ends */
  onEnterTransitionEnd?: () => void;

  /** Dropdown width, or `'target'` to make dropdown width the same as target element @default 'max-content' */
  width?: PopoverWidth;

  /** Floating ui middlewares to configure position handling @default { flip: true, shift: true, inline: false } */
  middlewares?: PopoverMiddlewares;

  /** Determines whether component should have an arrow @default false */
  withArrow?: boolean;

  /** Determines whether the overlay should be displayed when the dropdown is opened @default false */
  withOverlay?: boolean;

  /** Props passed down to `Overlay` component */
  overlayProps?: OverlayProps & ElementProps<'div'>;

  /** Arrow size in px @default 7 */
  arrowSize?: number;

  /** Arrow offset in px @default 5 */
  arrowOffset?: number;

  /** Arrow `border-radius` in px @default 0 */
  arrowRadius?: number;

  /** Arrow position */
  arrowPosition?: ArrowPosition;

  /** Determines whether dropdown should be rendered within the `Portal` @default true */
  withinPortal?: boolean;

  /** Props to pass down to the `Portal` when `withinPortal` is true */
  portalProps?: BasePortalProps;

  /** Dropdown `z-index` @default 300 */
  zIndex?: string | number;

  /** Key of `theme.radius` or any valid CSS value to set border-radius @default theme.defaultRadius */
  radius?: MantineRadius;

  /** Key of `theme.shadows` or any other valid CSS `box-shadow` value */
  shadow?: MantineShadow;

  /** If set, popover dropdown will not be rendered */
  disabled?: boolean;

  /** Determines whether focus should be automatically returned to control when dropdown closes @default false */
  returnFocus?: boolean;

  /** Changes floating ui [position strategy](https://floating-ui.com/docs/usefloating#strategy) @default 'absolute' */
  floatingStrategy?: FloatingStrategy;

  /** If set, the dropdown is hidden when the element is hidden with styles or not visible on the screen @default true */
  hideDetached?: boolean;

  /** If `true`, the dropdown picks its side on open (flip runs once, preferring the `position` prop) and then never changes side — scrolling, resizing, and content size changes will not flip the dropdown. The side is recalculated fresh on the next open. Does not affect the `shift` middleware. Set to `false` to keep flip active and allow the dropdown to re-flip on every change. @default true */
  preventPositionChangeWhenVisible?: boolean;

  /** If set, outside click listeners are registered in the capture phase @default false */
  clickOutsideCapture?: boolean;

  /** `'tree'` treats nested portaled dropdowns as inside and dismisses the innermost popover on Escape. `'legacy'` uses DOM containment and dropdown capture-phase Escape handling. @default 'tree' */
  dismissMode?: 'tree' | 'legacy';

  /** In tree mode, lets Escape dismiss ancestor popovers as well as this dropdown. @default false */
  escapeKeyBubbles?: boolean;
}

export interface PopoverProps extends __PopoverProps, StylesApiProps<PopoverFactory> {
  __staticSelector?: string;

  /** `Popover.Target` and `Popover.Dropdown` components @category appearance */
  children?: React.ReactNode;

  /** Initial opened state for uncontrolled component @category state */
  defaultOpened?: boolean;

  /** Controlled dropdown opened state @category state */
  opened?: boolean;

  /** Called with current state when dropdown opens or closes @category state */
  onChange?: (opened: boolean) => void;

  /** Determines whether dropdown should be closed on outside clicks @default true @category behavior */
  closeOnClickOutside?: boolean;

  /** Events that trigger outside clicks @category behavior */
  clickOutsideEvents?: string[];

  /** Determines whether focus should be trapped within dropdown @default false @category behavior */
  trapFocus?: boolean;

  /** Determines whether dropdown should be closed when `Escape` key is pressed @default true @category behavior */
  closeOnEscape?: boolean;

  /** In tree mode, `document` also handles Escape when focus is outside the popover tree. @default 'tree' @category behavior */
  escapeKeyScope?: 'tree' | 'document';

  /** Id base to create accessibility connections */
  id?: string;

  /** Determines whether dropdown and target elements should have accessible roles @default true @category accessibility */
  withRoles?: boolean;
}

export type PopoverFactory = Factory<{
  props: PopoverProps;
  stylesNames: PopoverStylesNames;
  vars: PopoverCssVariables;
}>;

const defaultProps = {
  position: 'bottom',
  offset: 8,
  transitionProps: { transition: 'fade', duration: 150 },
  middlewares: { flip: true, shift: true, inline: false },
  arrowSize: 7,
  arrowOffset: 5,
  arrowRadius: 0,
  arrowPosition: 'side',
  closeOnClickOutside: true,
  withinPortal: true,
  closeOnEscape: true,
  trapFocus: false,
  withRoles: true,
  returnFocus: false,
  withOverlay: false,
  hideDetached: true,
  preventPositionChangeWhenVisible: true,
  clickOutsideEvents: ['mousedown', 'touchstart'],
  clickOutsideCapture: false,
  dismissMode: 'tree',
  zIndex: getDefaultZIndex('popover'),
  __staticSelector: 'Popover',
  width: 'max-content',
} satisfies Partial<PopoverProps>;

const varsResolver = createVarsResolver<PopoverFactory>((_, { radius, shadow }) => ({
  dropdown: {
    '--popover-radius': radius === undefined ? undefined : getRadius(radius),
    '--popover-shadow': getShadow(shadow),
  },
}));

function PopoverRoot(_props: PopoverProps) {
  const props = useProps('Popover', defaultProps, _props);
  const {
    children,
    position,
    offset,
    onPositionChange,
    opened,
    transitionProps,
    onExitTransitionEnd,
    onEnterTransitionEnd,
    width,
    middlewares,
    withArrow,
    arrowSize,
    arrowOffset,
    arrowRadius,
    arrowPosition,
    unstyled,
    classNames,
    styles,
    closeOnClickOutside,
    withinPortal,
    portalProps,
    closeOnEscape,
    escapeKeyScope,
    clickOutsideEvents,
    clickOutsideCapture,
    dismissMode,
    escapeKeyBubbles,
    trapFocus,
    onClose,
    onDismiss,
    onOpen,
    onChange,
    zIndex,
    radius,
    shadow,
    id,
    defaultOpened,
    __staticSelector,
    withRoles,
    disabled,
    returnFocus,
    variant,
    keepMounted,
    keepMountedMode,
    vars,
    floatingStrategy,
    withOverlay,
    overlayProps,
    hideDetached,
    attributes,
    preventPositionChangeWhenVisible,
    ...others
  } = props;

  const getStyles = useStyles<PopoverFactory>({
    name: __staticSelector,
    props,
    classes,
    classNames,
    styles,
    unstyled,
    attributes,
    rootSelector: 'dropdown',
    vars,
    varsResolver,
  });

  const { resolvedStyles } = useResolvedStylesApi<PopoverFactory>({ classNames, styles, props });

  const arrowRef = useRef<HTMLDivElement | null>(null);
  const additionalTargets = useRef(new Set<HTMLElement>());
  const additionalTargetRef = useCallback((node: HTMLElement | null) => {
    if (node) {
      additionalTargets.current.add(node);
      return () => {
        additionalTargets.current.delete(node);
      };
    }
  }, []);
  const [targetNode, setTargetNode] = useState<HTMLElement | null>(null);
  const [dropdownNode, setDropdownNode] = useState<HTMLElement | null>(null);
  const { dir } = useDirection();
  const env = useMantineEnv();

  const uid = useId(id);
  const nodeId = useFloatingNodeId();
  const tree = useFloatingTree();
  const legacy = dismissMode === 'legacy';
  const popover = usePopover({
    handlesEscape: !legacy && closeOnEscape && !escapeKeyBubbles,
    escapeKeyScope,
    nodeId,
    onDismiss,
    returnFocus,
    middlewares,
    width,
    position: getFloatingPosition(dir, position),
    offset: typeof offset === 'number' ? offset + (withArrow ? arrowSize / 2 : 0) : offset,
    arrowRef,
    arrowOffset,
    onPositionChange,
    opened,
    defaultOpened,
    onChange,
    onOpen,
    onClose,
    strategy: floatingStrategy,
    disabled,
    preventPositionChangeWhenVisible,
    keepMounted,
    keepMountedMode,
  });

  const pressEvent = clickOutsideEvents?.find(
    (event) => event === 'mousedown' || event === 'pointerdown' || event === 'click'
  );
  const dismiss = useDismiss(popover.floating.context, {
    enabled: !disabled && !!dropdownNode,
    outsidePress:
      !!(!legacy && closeOnClickOutside && pressEvent) &&
      ((event) =>
        !additionalTargets.current.size ||
        !event.composedPath().some((node) => additionalTargets.current.has(node as HTMLElement))),
    outsidePressEvent: pressEvent,
    escapeKey: !legacy && closeOnEscape,
    bubbles: { escapeKey: legacy || !closeOnEscape || escapeKeyBubbles, outsidePress: true },
    capture: { outsidePress: clickOutsideCapture },
  });
  const { getFloatingProps } = useInteractions([
    { floating: { ...dismiss.floating, onKeyDown: undefined } },
  ]);

  useClickOutside(
    (event) => {
      if (closeOnClickOutside && popover.opened) {
        popover.onClose(event.type === 'keydown');
        onDismiss?.('outside-press');
      }
    },
    legacy ? clickOutsideEvents : clickOutsideEvents?.filter((event) => event !== pressEvent),
    () => [
      targetNode,
      dropdownNode,
      ...additionalTargets.current,
      ...(!legacy && tree
        ? getNodeChildren(tree.nodesRef.current, nodeId).flatMap((node) =>
            node.context?.elements.floating ? [node.context.elements.floating] : []
          )
        : []),
    ],
    !!(popover.opened && closeOnClickOutside && !disabled),
    clickOutsideCapture
  );

  const reference = useCallback(
    (node: HTMLElement) => {
      setTargetNode(node);
      popover.floating.refs.setReference(node);
    },
    [popover.floating.refs.setReference]
  );

  const floating = useCallback(
    (node: HTMLElement) => {
      setDropdownNode(node);
      popover.floating.refs.setFloating(node);
    },
    [popover.floating.refs.setFloating]
  );

  const onExited = useCallback(() => {
    transitionProps?.onExited?.();
    onExitTransitionEnd?.();
    popover.resetLockedPlacement();
  }, [transitionProps?.onExited, onExitTransitionEnd, popover.resetLockedPlacement]);

  const onEntered = useCallback(() => {
    transitionProps?.onEntered?.();
    onEnterTransitionEnd?.();
  }, [transitionProps?.onEntered, onEnterTransitionEnd]);

  return (
    <PopoverContextProvider
      value={{
        nodeId,
        getFloatingProps: legacy ? undefined : getFloatingProps,
        returnFocus,
        restoreFocus: popover.restoreFocus,
        captureEscape: popover.captureEscape,
        disabled,
        controlled: popover.controlled,
        reference,
        additionalTargetRef,
        floating,
        x: popover.floating.x,
        y: popover.floating.y,
        arrowX: popover.floating?.middlewareData?.arrow?.x,
        arrowY: popover.floating?.middlewareData?.arrow?.y,
        opened: popover.opened,
        isPositioned: popover.isPositioned,
        arrowRef,
        transitionProps: { ...transitionProps, onExited, onEntered },
        width,
        withArrow,
        arrowSize,
        arrowOffset,
        arrowRadius,
        arrowPosition,
        placement: popover.floating.placement,
        trapFocus,
        withinPortal,
        portalProps,
        zIndex,
        radius,
        shadow,
        closeOnEscape,
        escapeKeyBubbles,
        onDismiss,
        onClose: popover.onClose,
        onToggle: popover.onToggle,
        getTargetId: () => uid,
        getDropdownId: () => `${uid}-dropdown`,
        withOverlay,
        withRoles,
        targetProps: others,
        __staticSelector,
        classNames,
        styles,
        unstyled,
        variant,
        keepMounted,
        keepMountedMode,
        getStyles,
        resolvedStyles,
        floatingStrategy,
        referenceHidden:
          hideDetached && env !== 'test'
            ? popover.floating.middlewareData.hide?.referenceHidden
            : false,
      }}
    >
      <PopoverGroupContext value={null}>{children}</PopoverGroupContext>
      {withOverlay && (
        <Transition
          transition="fade"
          mounted={popover.opened}
          duration={transitionProps?.duration ?? 250}
          exitDuration={transitionProps?.exitDuration ?? transitionProps?.duration ?? 250}
        >
          {(transitionStyles) => (
            <OptionalPortal withinPortal={withinPortal}>
              <Overlay
                {...overlayProps}
                {...getStyles('overlay', {
                  className: overlayProps?.className,
                  style: [transitionStyles, overlayProps?.style],
                })}
              />
            </OptionalPortal>
          )}
        </Transition>
      )}
    </PopoverContextProvider>
  );
}

export function Popover(props: PopoverProps) {
  const tree = useFloatingTree();
  return tree ? (
    <PopoverRoot {...props} />
  ) : (
    <FloatingTree>
      <PopoverRoot {...props} />
    </FloatingTree>
  );
}

Popover.Target = PopoverTarget;
Popover.Group = PopoverGroup;
Popover.Dropdown = PopoverDropdown;
Popover.ContextMenu = PopoverContextMenu;
Popover.ScrollArea = PopoverScrollArea;
Popover.varsResolver = varsResolver;
Popover.displayName = '@mantine/core/Popover';
Popover.extend = (input: ExtendComponent<PopoverFactory>) => input;
Popover.withProps = (fixedProps: Partial<PopoverProps>) => {
  const Extended = (props: PopoverProps) => <Popover {...fixedProps} {...props} />;
  Extended.extend = Popover.extend;
  Extended.displayName = `WithProps(${Popover.displayName})`;
  return Extended;
};

export namespace Popover {
  export type Props = PopoverProps;
  export type __Props = __PopoverProps;
  export type Factory = PopoverFactory;
  export type StylesNames = PopoverStylesNames;
  export type TargetProps = PopoverTargetProps;
  export type DropdownProps = PopoverDropdownProps;
  export type Width = PopoverWidth;
  export type ContextValue = PopoverContextValue;

  export namespace Target {
    export type Props = PopoverTargetProps;
  }

  export namespace Group {
    export type Props = PopoverGroupProps;
  }

  export namespace Dropdown {
    export type Props = PopoverDropdownProps;
  }

  export namespace ContextMenu {
    export type Props = PopoverContextMenuProps;
  }

  export namespace ScrollArea {
    export type Props = PopoverScrollAreaProps;
  }
}
