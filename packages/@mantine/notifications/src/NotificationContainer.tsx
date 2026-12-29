import { useEffect, useEffectEvent, useId, useRef, useState } from 'react';
import {
  CloseButton,
  extractStyleProps,
  getStyleObject,
  Notification,
  NotificationProps,
  useMantineTheme,
} from '@mantine/core';
import { useDidUpdate, useDrag, useMergedRef } from '@mantine/hooks';
import { getAutoClose } from './get-auto-close/get-auto-close';
import { NotificationAutoCloseProgressPosition, NotificationData } from './notifications.store';
import classes from './Notifications.module.css';

const SCROLL_DISMISS_RESET_TIMEOUT = 120;
const SNACKBAR_CLOSE_LABEL = 'Dismiss notification';
export const WHEEL_GESTURE_QUIET_TIMEOUT = 250;

interface NotificationContainerProps extends NotificationProps {
  data: NotificationData;
  onHide: (id: string) => void;
  autoClose: number | false;
  transitionDuration: number;
  allowDragDismiss: boolean;
  allowScrollDismiss: boolean;
  onWheelGesture?: (id: string, holdDuration?: number) => boolean;
  paused: boolean;
  withAutoCloseProgress: boolean;
  autoCloseProgressPosition: NotificationAutoCloseProgressPosition;
  progressProps: Record<string, any>;
  onHoverStart?: () => void;
  onHoverEnd?: () => void;
  onExpandRequest?: () => void;
  ref?: React.Ref<HTMLDivElement>;
  renderNotification?: ((notification: NotificationData) => React.ReactNode) | null;
  layout?: 'default' | 'stacked';
  stackIndex?: number;
  stackSize?: number;
  stackPosition?: string;
  stackExpanded?: boolean;
  stackExpandedOffset?: number;
  transitionState?: string;
  presentation?: 'default' | 'snackbar';
  singleSnackbar?: boolean;
}

const MAX_VISIBLE_STACK_DEPTH = 4;

/**
 * Props that belong to the default `Notification` rendering or to the Styles API and must
 * not reach the plain `div` used for custom rendering. Everything else is a valid div prop
 * and is forwarded – an allow list would silently drop supported props like `onClick`,
 * `dir`, `lang` or `hidden`.
 */
const NON_DOM_PROPS = new Set([
  'classNames',
  'styles',
  'unstyled',
  'vars',
  'attributes',
  'variant',
  'autoContrast',
  'color',
  'radius',
  'icon',
  'title',
  'loading',
  'loaderProps',
  'withBorder',
  'withCloseButton',
  'closeButtonProps',
  'className',
  'style',
  'role',
  'ref',
  'children',
  'mod',
]);

function pickDomProps(props: Record<string, any>) {
  // Mantine style props (`mt`, `bg`, `w`, …) are valid `NotificationProps` but are not DOM
  // attributes, so they are separated out rather than leaked onto the element.
  const { rest } = extractStyleProps(props);

  return Object.fromEntries(
    Object.entries(rest).filter(([key, value]) => !NON_DOM_PROPS.has(key) && value !== undefined)
  );
}

export function NotificationContainer({
  data,
  onHide,
  autoClose,
  transitionDuration,
  allowDragDismiss,
  allowScrollDismiss,
  onWheelGesture,
  paused,
  withAutoCloseProgress,
  autoCloseProgressPosition,
  progressProps,
  onHoverStart,
  onHoverEnd,
  onExpandRequest,
  ref,
  style,
  renderNotification,
  layout,
  stackIndex,
  stackSize,
  stackPosition,
  stackExpanded,
  stackExpandedOffset,
  transitionState,
  presentation,
  singleSnackbar,
  ...others
}: NotificationContainerProps) {
  const [offset, setOffset] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const [dismissDirection, setDismissDirection] = useState<-1 | 1>(1);
  const [scrollDismissActive, setScrollDismissActive] = useState(false);
  const theme = useMantineTheme();
  const messageId = useId();
  const {
    autoClose: _autoClose,
    message,
    allowClose,
    position: _position,
    style: dataStyle,
    withCloseButton,
    renderNotification: _renderNotification,
    onOpen: _onOpen,
    priority: _priority,
    withAutoCloseProgress: _withAutoCloseProgress,
    autoCloseProgressPosition: _autoCloseProgressPosition,
    __sequence: _sequence,
    ...notificationProps
  } = data as NotificationData & { __sequence?: number };
  const autoCloseDuration = getAutoClose(autoClose, data.autoClose);
  const [autoCloseProgress, setAutoCloseProgress] = useState({ running: false, cycle: 0 });
  const hasAutoCloseProgress =
    (data.withAutoCloseProgress ?? withAutoCloseProgress) && typeof autoCloseDuration === 'number';
  const autoCloseTimeout = useRef<number>(-1);
  const hideTimeout = useRef<number>(-1);
  const scrollDismissTimeout = useRef<number>(-1);
  const notificationRef = useRef<HTMLDivElement>(null);
  const hoveredRef = useRef(false);
  const focusedRef = useRef(false);

  // Hover and focus both keep the notification "active". The contribution to the parent
  // counter is tracked so it can be released on unmount – a notification dismissed while
  // hovered or focused never fires `mouseleave` or `blur`, which would otherwise leave the
  // stack expanded and auto close paused forever.
  const contributedActiveRef = useRef(false);
  const offsetRef = useRef(0);
  const isCloseDisabled = allowClose === false;

  const syncActive = () => {
    const shouldContribute = hoveredRef.current || focusedRef.current;

    if (shouldContribute && !contributedActiveRef.current) {
      contributedActiveRef.current = true;
      onHoverStart?.();
    } else if (!shouldContribute && contributedActiveRef.current) {
      contributedActiveRef.current = false;
      onHoverEnd?.();
    }
  };

  const releaseActive = useEffectEvent(() => {
    if (contributedActiveRef.current) {
      contributedActiveRef.current = false;
      onHoverEnd?.();
    }
  });

  useEffect(() => () => releaseActive(), []);

  const cancelAutoClose = () => {
    window.clearTimeout(autoCloseTimeout.current);
    setAutoCloseProgress((current) => (current.running ? { ...current, running: false } : current));
  };
  const cancelHide = () => window.clearTimeout(hideTimeout.current);
  const cancelScrollDismissReset = () => window.clearTimeout(scrollDismissTimeout.current);

  const setSwipeOffset = (value: number) => {
    offsetRef.current = value;
    setOffset(value);
  };

  const handleHide = () => {
    onHide(data.id!);
    cancelAutoClose();
    cancelHide();
    cancelScrollDismissReset();
  };

  // `handleAutoClose` is also called from timeouts scheduled in earlier renders, so the
  // latest `paused` is read through a ref. Written in an effect rather than during render –
  // this effect is declared before every effect that calls `handleAutoClose`, so it is
  // always up to date by the time they run.
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
  });

  const handleAutoClose = () => {
    if (
      dismissed ||
      active ||
      hoveredRef.current ||
      focusedRef.current ||
      pausedRef.current ||
      typeof autoCloseDuration !== 'number'
    ) {
      return;
    }

    cancelAutoClose();
    autoCloseTimeout.current = window.setTimeout(handleHide, autoCloseDuration);
    setAutoCloseProgress((current) => ({ running: true, cycle: current.cycle + 1 }));
  };

  const getExitOffset = (direction: -1 | 1) => {
    const width = notificationRef.current?.offsetWidth ?? 440;
    return direction * (width + 40);
  };

  const shouldDismiss = (movement: number, velocity: number) => {
    const width = notificationRef.current?.offsetWidth ?? 440;
    return Math.abs(movement) > width * 0.35 || velocity > 0.5;
  };

  const resetSwipe = () => {
    cancelScrollDismissReset();
    setScrollDismissActive(false);
    setSwipeOffset(0);
  };

  const dismissNotification = (direction: -1 | 1) => {
    setDismissDirection(direction);
    setDismissed(true);
    setScrollDismissActive(false);
    setSwipeOffset(getExitOffset(direction));
    cancelAutoClose();
    cancelHide();
    cancelScrollDismissReset();
    hideTimeout.current = window.setTimeout(handleHide, transitionDuration);
  };

  const scheduleScrollDismissReset = () => {
    cancelScrollDismissReset();
    scrollDismissTimeout.current = window.setTimeout(() => {
      setScrollDismissActive(false);
      setSwipeOffset(0);
      handleAutoClose();
    }, SCROLL_DISMISS_RESET_TIMEOUT);
  };

  const { ref: dragRef, active } = useDrag<HTMLDivElement>(
    (state) => {
      if (dismissed) {
        return;
      }

      if (state.first) {
        cancelAutoClose();
      }

      if (state.last) {
        if (state.tap || state.canceled) {
          setSwipeOffset(0);
          handleAutoClose();
          return;
        }

        const movement = state.movement[0];
        const direction =
          movement === 0 ? (state.direction[0] === -1 ? -1 : 1) : movement > 0 ? 1 : -1;

        if (shouldDismiss(movement, state.velocity[0])) {
          dismissNotification(direction);
        } else {
          setSwipeOffset(0);
          handleAutoClose();
        }
      } else {
        setSwipeOffset(state.movement[0]);
      }
    },
    {
      axis: 'x',
      threshold: 5,
      filterTaps: true,
      enabled: allowDragDismiss && !isCloseDisabled && !dismissed,
    }
  );

  const mergedRef = useMergedRef(ref, notificationRef, dragRef);
  const resolvedStyle = getStyleObject(style, theme);
  const resolvedDataStyle = getStyleObject(dataStyle, theme);
  const baseStyle = { ...resolvedStyle, ...resolvedDataStyle };
  const baseOpacity = typeof baseStyle.opacity === 'number' ? baseStyle.opacity : 1;
  const swipeOpacity = dismissed ? 0 : 1 - Math.min(Math.abs(offset) / 200, 1) * 0.6;
  const resolvedTransitionDuration =
    baseStyle.transitionDuration ??
    `${transitionDuration}ms, ${transitionDuration}ms, ${transitionDuration}ms`;

  const isStackedLayout = layout === 'stacked';
  const isStacked = isStackedLayout && stackIndex !== undefined && stackIndex > 0;
  const isCollapsed = isStacked && !stackExpanded;
  const isExiting = transitionState === 'exiting' || transitionState === 'exited';
  const stackDirection = stackPosition?.startsWith('top') ? 1 : -1;

  // Only a few layers are visible behind the front notification – without a cap the scale
  // below reaches 0 at 34 stacked notifications and inverts beyond that, which `limit` can
  // easily exceed.
  const stackDepth = Math.min(stackIndex ?? 0, MAX_VISIBLE_STACK_DEPTH);
  const collapsedOffset = isCollapsed ? stackDepth * 10 * stackDirection : 0;
  const staggerDelay = isStackedLayout ? (stackIndex || 0) * 30 : 0;
  const isDragging = active || scrollDismissActive;

  const getStackedTransform = () => {
    if (!isStackedLayout) {
      return 'var(--notifications-state-transform) translate3d(var(--notifications-swipe-offset), 0, 0)';
    }

    if (isExiting) {
      const exitOffset = stackExpanded ? stackExpandedOffset || 0 : collapsedOffset;
      return `translateY(${exitOffset}px) var(--notifications-state-transform) translate3d(var(--notifications-swipe-offset), 0, 0)`;
    }

    if (stackExpanded) {
      return `translateY(${stackExpandedOffset || 0}px) translate3d(var(--notifications-swipe-offset), 0, 0)`;
    }

    if (isStacked) {
      return `scale(${1 - stackDepth * 0.03}) translateY(${collapsedOffset}px)`;
    }

    return 'var(--notifications-state-transform) translate3d(var(--notifications-swipe-offset), 0, 0)';
  };

  const notificationStyle = {
    ...baseStyle,
    ...(isStackedLayout ? { maxHeight: undefined } : {}),
    ['--notifications-state-transform' as string]:
      typeof baseStyle.transform === 'string' ? baseStyle.transform : 'translateX(0)',
    ['--notifications-state-opacity' as string]: String(baseOpacity),
    ['--notifications-swipe-offset' as string]: `${offset}px`,
    ['--notifications-swipe-opacity' as string]: String(swipeOpacity),
    transform: getStackedTransform(),
    opacity: 'calc(var(--notifications-state-opacity) * var(--notifications-swipe-opacity))',
    transitionDuration: isDragging ? '0ms, 0ms, 0ms' : resolvedTransitionDuration,
    cursor: 'default',
    touchAction: 'pan-y',
    ...(isStackedLayout
      ? {
          gridArea: '1 / 1' as const,
          // `z-index` is not animatable, so it must not depend on `stackExpanded` – flipping
          // the stack to a single layer on hover repaints every notification in front of the
          // first one a frame before the reveal transform has moved anything.
          zIndex: (stackSize || 5) - (stackIndex ?? 0),
          pointerEvents: isCollapsed ? ('none' as const) : undefined,
          alignSelf: stackDirection === 1 ? ('start' as const) : ('end' as const),
          transitionProperty: isDragging ? 'none' : 'transform, opacity',
          transitionDuration: `${transitionDuration}ms, ${transitionDuration}ms`,
          transitionTimingFunction: 'cubic-bezier(.51,.3,0,1.21), ease',
          transitionDelay: isDragging || isExiting ? '0ms' : `${staggerDelay}ms`,
        }
      : {}),
    ...(singleSnackbar && isExiting
      ? {
          position: 'absolute' as const,
          insetInline: 0,
          [stackDirection === 1 ? 'top' : 'bottom']: 0,
        }
      : {}),
  } as React.CSSProperties;

  const handleMouseEnter = () => {
    hoveredRef.current = true;
    cancelAutoClose();
    syncActive();
  };

  const handleMouseLeave = () => {
    hoveredRef.current = false;
    if (!scrollDismissActive) {
      resetSwipe();
      handleAutoClose();
    }
    syncActive();
  };

  // Keyboard users never trigger the hover handlers, and touch devices have no hover at
  // all – both need a way to expand a collapsed stack. Scoped to the stacked layout: its
  // only purpose is keeping the stack expanded, and applying it everywhere would silently
  // change the default layout, where a notification that merely contains the focused
  // element (an action button the user just clicked) would stop auto closing.
  const handleFocusCapture = isStackedLayout
    ? () => {
        focusedRef.current = true;
        cancelAutoClose();
        syncActive();
      }
    : undefined;

  const handleBlurCapture = isStackedLayout
    ? () => {
        focusedRef.current = false;
        if (!scrollDismissActive) {
          handleAutoClose();
        }
        syncActive();
      }
    : undefined;

  const handlePointerDownCapture = (event: React.PointerEvent) => {
    // Explicitly opt in for touch and pen: hover already covers the mouse, and an unknown
    // pointer type should not pin the stack open.
    if (isStackedLayout && (event.pointerType === 'touch' || event.pointerType === 'pen')) {
      onExpandRequest?.();
    }
  };

  const handleWheel = useEffectEvent((event: WheelEvent) => {
    const isDocumentEvent = event.currentTarget === document;
    if (!isDocumentEvent && !hoveredRef.current) {
      return;
    }

    const { deltaX, deltaY } = event;
    if (Math.abs(deltaX) <= Math.abs(deltaY) || deltaX === 0) {
      return;
    }

    if (!allowScrollDismiss || isCloseDisabled) {
      return;
    }

    if ((onWheelGesture && !onWheelGesture(data.id!)) || dismissed || active) {
      if (!isDocumentEvent) {
        event.preventDefault();
        event.stopPropagation();
      }
      return;
    }

    if (!isDocumentEvent) {
      event.preventDefault();
      event.stopPropagation();
    }

    cancelAutoClose();
    setScrollDismissActive(true);

    const nextOffset = offsetRef.current - deltaX;
    const direction = nextOffset > 0 ? 1 : -1;

    if (shouldDismiss(nextOffset, 0)) {
      onWheelGesture?.(data.id!, transitionDuration + WHEEL_GESTURE_QUIET_TIMEOUT);
      dismissNotification(direction);
      return;
    }

    setSwipeOffset(nextOffset);
    scheduleScrollDismissReset();
  });

  useEffect(() => {
    if (!scrollDismissActive) {
      return undefined;
    }

    document.addEventListener('wheel', handleWheel, { passive: false });
    return () => document.removeEventListener('wheel', handleWheel, { passive: false } as any);
  }, [scrollDismissActive]);

  useEffect(() => {
    const handleResize = () => {
      if (dismissed) {
        setSwipeOffset(getExitOffset(dismissDirection));
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [dismissDirection, dismissed]);

  useEffect(() => {
    const node = notificationRef.current;
    if (!node) {
      return undefined;
    }

    node.addEventListener('wheel', handleWheel, { passive: false });
    return () => node.removeEventListener('wheel', handleWheel, { passive: false } as any);
  }, []);

  useEffect(() => {
    return () => {
      cancelHide();
      cancelScrollDismissReset();
    };
  }, []);

  useEffect(() => {
    data.onOpen?.(data);
  }, []);

  const previousTransitionState = useRef(transitionState);

  useEffect(() => {
    const wasExiting = previousTransitionState.current === 'exiting';
    previousTransitionState.current = transitionState;

    if (transitionState !== 'entering' || !wasExiting) {
      return;
    }

    cancelHide();

    if (dismissed) {
      setDismissed(false);
      setScrollDismissActive(false);
      setSwipeOffset(0);
    } else {
      handleAutoClose();
    }

    data.onOpen?.(data);
  }, [transitionState]);

  useEffect(() => {
    handleAutoClose();
    return cancelAutoClose;
  }, [autoCloseDuration, active, dismissed]);

  useDidUpdate(() => {
    if (hasAutoCloseProgress) {
      handleAutoClose();
    }
  }, [hasAutoCloseProgress]);

  useEffect(() => {
    if (paused) {
      cancelAutoClose();
    } else {
      handleAutoClose();
    }

    return cancelAutoClose;
  }, [paused]);

  const consumerProps: Record<string, any> = { ...others, ...notificationProps };

  // The interaction handlers below are internal, but the same events are part of the public
  // props of both `Notifications` and every notification – they are composed with whatever
  // the consumer passed instead of replacing it.
  const interactionProps = {
    style: notificationStyle,
    // A collapsed notification is hidden behind the one in front of it – `pointer-events`
    // alone does not take its controls out of the tab order or hide them from a screen
    // reader, so it is fully inert until the stack is expanded.
    inert: isCollapsed,
    onMouseEnter: (event: React.MouseEvent<HTMLDivElement>) => {
      consumerProps.onMouseEnter?.(event);
      handleMouseEnter();
    },
    onMouseLeave: (event: React.MouseEvent<HTMLDivElement>) => {
      consumerProps.onMouseLeave?.(event);
      handleMouseLeave();
    },
    onFocusCapture: (event: React.FocusEvent<HTMLDivElement>) => {
      consumerProps.onFocusCapture?.(event);
      handleFocusCapture?.();
    },
    onBlurCapture: (event: React.FocusEvent<HTMLDivElement>) => {
      consumerProps.onBlurCapture?.(event);
      handleBlurCapture?.();
    },
    onPointerDownCapture: (event: React.PointerEvent<HTMLDivElement>) => {
      consumerProps.onPointerDownCapture?.(event);
      handlePointerDownCapture(event);
    },
  };

  const progress = hasAutoCloseProgress && (
    <div
      key={autoCloseProgress.cycle}
      aria-hidden
      {...progressProps}
      data-position={data.autoCloseProgressPosition ?? autoCloseProgressPosition}
      data-paused={!autoCloseProgress.running || undefined}
      style={{
        ...progressProps.style,
        ['--notifications-progress-duration' as string]: `${autoCloseDuration}ms`,
      }}
    />
  );

  if (renderNotification) {
    const classNames = [others.className, notificationProps.className].filter(Boolean).join(' ');

    return (
      <div
        ref={mergedRef}
        role={notificationProps.role || others.role || 'alert'}
        {...pickDomProps(consumerProps)}
        className={classNames || undefined}
        {...interactionProps}
      >
        {renderNotification(data)}
      </div>
    );
  }

  if (presentation === 'snackbar') {
    const classNames = [others.className, notificationProps.className].filter(Boolean).join(' ');
    const role = notificationProps.role || others.role;
    const domProps = pickDomProps(consumerProps);
    const showCloseButton = withCloseButton !== false && !isCloseDisabled;
    const describeCloseButton =
      showCloseButton &&
      typeof message === 'string' &&
      message.trim() !== '' &&
      message.trim().replace(/\s+/g, ' ') !== SNACKBAR_CLOSE_LABEL &&
      !hasAutoCloseProgress &&
      !consumerProps.icon &&
      consumerProps.title == null &&
      !consumerProps.closeButtonProps &&
      !role &&
      !Object.keys(domProps).some((key) => key.startsWith('aria-')) &&
      !theme.components.CloseButton?.defaultProps &&
      !theme.components.UnstyledButton?.defaultProps;

    return (
      <div
        ref={mergedRef}
        role={role || 'status'}
        {...domProps}
        className={classNames || undefined}
        {...interactionProps}
        data-with-icon={!!notificationProps.icon || undefined}
      >
        {notificationProps.icon && (
          <span aria-hidden="true" className={classes.snackbarIcon}>
            {notificationProps.icon}
          </span>
        )}
        <span id={describeCloseButton ? messageId : undefined} className={classes.snackbarMessage}>
          {message}
        </span>
        {progress}
        {showCloseButton && (
          <CloseButton
            aria-label={SNACKBAR_CLOSE_LABEL}
            aria-describedby={describeCloseButton ? messageId : undefined}
            size="xs"
            variant="transparent"
            {...notificationProps.closeButtonProps}
            className={[classes.snackbarCloseButton, notificationProps.closeButtonProps?.className]
              .filter(Boolean)
              .join(' ')}
            onClick={(event) => {
              notificationProps.closeButtonProps?.onClick?.(event);
              handleHide();
            }}
          />
        )}
      </div>
    );
  }

  return (
    <Notification
      ref={mergedRef}
      {...others}
      {...notificationProps}
      {...interactionProps}
      withCloseButton={isCloseDisabled ? false : withCloseButton}
      onClose={handleHide}
    >
      {message}
      {progress}
    </Notification>
  );
}

NotificationContainer.displayName = '@mantine/notifications/NotificationContainer';
