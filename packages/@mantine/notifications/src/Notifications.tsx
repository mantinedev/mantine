import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Transition as _Transition,
  TransitionGroup,
  TransitionStatus,
} from 'react-transition-group';
import {
  BasePortalProps,
  Box,
  BoxProps,
  createVarsResolver,
  ElementProps,
  factory,
  Factory,
  getDefaultZIndex,
  OptionalPortal,
  rem,
  RemoveScroll,
  StylesApiProps,
  useMantineTheme,
  useProps,
  useStyles,
} from '@mantine/core';
import { useDidUpdate, useForceUpdate, useReducedMotion } from '@mantine/hooks';
import {
  getGroupedNotifications,
  positions,
} from './get-grouped-notifications/get-grouped-notifications';
import { getNotificationStateStyles } from './get-notification-state-styles';
import { NotificationContainer, WHEEL_GESTURE_QUIET_TIMEOUT } from './NotificationContainer';
import { NotificationGroup } from './NotificationGroup';
import {
  hideNotification,
  NotificationAutoCloseProgressPosition,
  NotificationData,
  NotificationPosition,
  notifications,
  NotificationsStore,
  notificationsStore,
  SequencedNotificationData,
  useNotifications,
} from './notifications.store';
import classes from './Notifications.module.css';

const Transition: any = _Transition;

/** Vertical gap between notifications of an expanded stack, in px */
const STACK_EXPANDED_GAP = 16;

/** Offset step used for a notification that has not been measured yet, in px */
const FALLBACK_NOTIFICATION_HEIGHT = 80;

export type NotificationsStylesNames = 'root' | 'notification' | 'progress';
export type NotificationsCssVariables = {
  root: '--notifications-z-index' | '--notifications-container-width';
};

export interface NotificationsProps
  extends BoxProps, StylesApiProps<NotificationsFactory>, ElementProps<'div'> {
  /** Notifications default position @default 'bottom-right' @category appearance */
  position?: NotificationPosition;

  /** Auto close timeout for all notifications in ms, `false` to disable auto close, can be overwritten for individual notifications in `notifications.show` function @default 4000 @category behavior */
  autoClose?: number | false;

  /** Notification transition duration in ms @default 250 @category appearance */
  transitionDuration?: number;

  /** Determines whether notifications can be dismissed by dragging left or right @default true @category behavior */
  allowDragDismiss?: boolean;

  /** Determines whether notifications can be dismissed with horizontal scroll gesture while hovered @default true @category behavior */
  allowScrollDismiss?: boolean;

  /** Notification width, cannot exceed 100% @default 440 @category appearance */
  containerWidth?: number | string;

  /** Notification `max-height`, used for transitions @default 200 @category appearance */
  notificationMaxHeight?: number | string;

  /** Maximum number of notifications displayed at a time, other new notifications will be added to queue @default 5 @category appearance */
  limit?: number;

  /** Notifications container z-index @default 400 */
  zIndex?: string | number;

  /** Props passed down to the `Portal` component */
  portalProps?: BasePortalProps;

  /** Store for notifications state, can be used to create multiple instances of notifications system in your application @category state */
  store?: NotificationsStore;

  /** Determines whether notifications container should be rendered inside `Portal` @default true */
  withinPortal?: boolean;

  /** Determines which notifications should pause auto close on hover, `'all'` – pauses auto close for all notifications when any notification is hovered, `'notification'` – pauses auto close only for the hovered notification @default 'all' @category behavior */
  pauseResetOnHover?: 'all' | 'notification';

  /** Custom render function that replaces the default notification, can be overridden per notification @category appearance */
  renderNotification?: (notification: NotificationData) => React.ReactNode;

  /** Controls how notifications are positioned in the stack, `'default'` – standard vertical list, `'stacked'` – only first notification is fully visible, rest are stacked behind @default 'default' @category appearance */
  layout?: 'default' | 'stacked';

  /** Notification appearance, `'snackbar'` displays compact messages at the bottom center by default @default 'default' @category appearance */
  presentation?: 'default' | 'snackbar';

  /** Determines whether a progress line that fills up until the notification auto closes is displayed at the bottom of every notification, can be overwritten for individual notifications in `notifications.show` and `notifications.update` functions @default false @category appearance */
  withAutoCloseProgress?: boolean;

  /** Position of the auto close progress line, can be overwritten for individual notifications in `notifications.show` and `notifications.update` functions @default 'bottom' */
  autoCloseProgressPosition?: NotificationAutoCloseProgressPosition;
}

export type NotificationsFactory = Factory<{
  props: NotificationsProps;
  ref: HTMLDivElement;
  stylesNames: NotificationsStylesNames;
  vars: NotificationsCssVariables;
  staticComponents: {
    show: typeof notifications.show;
    hide: typeof notifications.hide;
    update: typeof notifications.update;
    promise: typeof notifications.promise;
    clean: typeof notifications.clean;
    cleanQueue: typeof notifications.cleanQueue;
    updateState: typeof notifications.updateState;
  };
}>;

const defaultProps = {
  autoClose: 4000,
  transitionDuration: 250,
  allowDragDismiss: true,
  allowScrollDismiss: true,
  containerWidth: 440,
  notificationMaxHeight: 200,
  limit: 5,
  zIndex: getDefaultZIndex('overlay'),
  store: notificationsStore,
  withinPortal: true,
  pauseResetOnHover: 'all',
  layout: 'default',
  presentation: 'default',
  withAutoCloseProgress: false,
  autoCloseProgressPosition: 'bottom',
} satisfies Partial<NotificationsProps>;

const varsResolver = createVarsResolver<NotificationsFactory>((_, { zIndex, containerWidth }) => ({
  root: {
    '--notifications-z-index': zIndex?.toString(),
    '--notifications-container-width': rem(containerWidth),
  },
}));

export const Notifications = factory<NotificationsFactory>((_props) => {
  const props = useProps('Notifications', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    attributes,
    position: configuredPosition,
    autoClose,
    transitionDuration,
    allowDragDismiss,
    allowScrollDismiss,
    containerWidth,
    notificationMaxHeight,
    limit,
    zIndex,
    store,
    portalProps,
    withinPortal,
    pauseResetOnHover,
    renderNotification,
    layout,
    presentation,
    withAutoCloseProgress,
    autoCloseProgressPosition,
    ...others
  } = props;
  const position =
    configuredPosition ?? (presentation === 'snackbar' ? 'bottom-center' : 'bottom-right');

  const theme = useMantineTheme();
  const data = useNotifications(store);
  const forceUpdate = useForceUpdate();
  const shouldReduceMotion = useReducedMotion();
  const reduceMotion = theme.respectReducedMotion ? shouldReduceMotion : false;
  const duration = reduceMotion ? 1 : transitionDuration;
  const refs = useRef<Record<string, HTMLDivElement>>({});
  const exitedIds = useRef(new Set<string>());
  const previousLength = useRef<number>(0);
  // Every position renders its own stack, so hover, expansion and pinning are tracked per
  // position – a single shared flag made hovering one corner expand all six of them.
  const [hoveredCounts, setHoveredCounts] = useState<Partial<Record<NotificationPosition, number>>>(
    {}
  );
  const [expandedPositions, setExpandedPositions] = useState<
    Partial<Record<NotificationPosition, boolean>>
  >({});
  const [hoveredGroups, setHoveredGroups] = useState<
    Partial<Record<NotificationPosition, boolean>>
  >({});
  const [pinnedPosition, setPinnedPosition] = useState<NotificationPosition | null>(null);
  const collapseTimeouts = useRef<Partial<Record<NotificationPosition, number>>>({});
  const wheelGestures = useRef<
    Partial<Record<NotificationPosition, { id: string; timeout: number; expiresAt: number }>>
  >({});

  const claimWheelGesture = useCallback(
    (pos: NotificationPosition, id: string, holdDuration = WHEEL_GESTURE_QUIET_TIMEOUT) => {
      const current = wheelGestures.current[pos];
      window.clearTimeout(current?.timeout);
      const expiresAt = Math.max(current?.expiresAt ?? 0, Date.now() + holdDuration);
      const timeout = window.setTimeout(() => {
        delete wheelGestures.current[pos];
      }, expiresAt - Date.now());
      wheelGestures.current[pos] = { id: current?.id ?? id, timeout, expiresAt };
      return wheelGestures.current[pos]?.id === id;
    },
    []
  );

  useEffect(
    () => () =>
      Object.values(wheelGestures.current).forEach((gesture) =>
        window.clearTimeout(gesture?.timeout)
      ),
    []
  );

  // `pauseResetOnHover="all"` is documented as pausing every notification when any one of
  // them is hovered, so this stays global while the stack state above does not.
  const hoveredCount =
    Object.values(hoveredCounts).reduce((acc, count) => acc + (count ?? 0), 0) +
    Object.values(hoveredGroups).filter(Boolean).length;

  const handleHoverStart = useCallback(
    (pos: NotificationPosition) =>
      setHoveredCounts((current) => ({ ...current, [pos]: (current[pos] ?? 0) + 1 })),
    []
  );

  const handleHoverEnd = useCallback(
    (pos: NotificationPosition) =>
      setHoveredCounts((current) => ({ ...current, [pos]: Math.max(0, (current[pos] ?? 0) - 1) })),
    []
  );

  // Stacked hover is also tracked on the group element that wraps a stack, not only on the
  // individual notifications. When the hovered notification unmounts, React does not deliver
  // `onMouseEnter` to the one that slides under a stationary pointer: the browser dispatches
  // only a `mouseover` for the new target (no `mouseout`, the old node is gone), and the
  // enter/leave plugin drops it because its `relatedTarget` still resolves to a React
  // instance. The group is hovered throughout, so its state needs no event to stay correct
  // and the stack stays open until the pointer really leaves.
  // Kept apart from the notification counter above so that it can be released on its own –
  // the group has no unmount hook to fall back on the way a notification does.
  const getGroupProps = (pos: NotificationPosition, height?: number) => ({
    component: NotificationGroup,
    anchor: pos.startsWith('top') ? 'top' : 'bottom',
    reflowDuration:
      presentation === 'snackbar' && layout === 'default' && limit !== 1 && !reduceMotion
        ? transitionDuration
        : 0,
    ...(layout === 'stacked'
      ? {
          style: height ? { minHeight: height } : undefined,
          onMouseEnter: () => setHoveredGroups((current) => ({ ...current, [pos]: true })),
          onMouseLeave: () => setHoveredGroups((current) => ({ ...current, [pos]: false })),
        }
      : {}),
  });

  // Touch devices have no hover, so tapping the stack pins it open until the next tap
  // outside of it. Without this the notifications behind the first one are unreachable.
  const handleExpandRequest = useCallback(
    (pos: NotificationPosition) => setPinnedPosition(pos),
    []
  );

  useEffect(() => {
    if (layout !== 'stacked') {
      return undefined;
    }

    const timeouts = collapseTimeouts.current;

    positions.forEach((pos) => {
      if ((hoveredCounts[pos] ?? 0) > 0 || hoveredGroups[pos] || pinnedPosition === pos) {
        window.clearTimeout(timeouts[pos]);
        setExpandedPositions((current) => (current[pos] ? current : { ...current, [pos]: true }));
      } else {
        timeouts[pos] = window.setTimeout(() => {
          setExpandedPositions((current) =>
            current[pos] ? { ...current, [pos]: false } : current
          );
        }, 200);
      }
    });

    return () => positions.forEach((pos) => window.clearTimeout(timeouts[pos]));
  }, [hoveredCounts, hoveredGroups, pinnedPosition, layout]);

  useEffect(() => {
    if (!pinnedPosition) {
      return undefined;
    }

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      const insideStack =
        target !== null && Object.values(refs.current).some((element) => element?.contains(target));

      if (!insideStack) {
        setPinnedPosition(null);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [pinnedPosition]);

  const grouped = getGroupedNotifications(data.notifications, position);
  const pinnedCount = pinnedPosition ? grouped[pinnedPosition].length : 0;

  useEffect(() => {
    if (layout !== 'stacked' || (pinnedPosition !== null && pinnedCount === 0)) {
      setPinnedPosition(null);
    }
  }, [pinnedCount, pinnedPosition, layout]);

  // Leaving the stacked layout takes the handlers below out of the tree, so nothing can ever
  // deliver the `mouseleave` that would release the group and a stale flag would keep auto
  // close paused forever. Emptying a stack needs no such handling – the browser drops the
  // hover on its own once the last notification is removed, and releasing it here instead
  // would fire while the dismissed notification is still exiting under the pointer.
  useEffect(() => {
    if (layout !== 'stacked') {
      setHoveredGroups((current) => (Object.values(current).some(Boolean) ? {} : current));
    }
  }, [layout]);

  // Expanded stack offsets need the height of every notification. Measuring during render
  // would force a layout pass on every hover, focus and store update, so heights are cached
  // here and refreshed from the ResizeObserver – which also covers a notification that grows
  // after mount (image loads, async content, viewport reflow) and would otherwise leave the
  // ones after it overlapping or gapped until something else triggered a render.
  const resizeObserver = useRef<ResizeObserver | null>(null);
  const measuredHeights = useRef<Record<string, number>>({});
  const observedIds = useRef(new WeakMap<Element, string>());

  const measureNotification = useCallback((id: string, element: HTMLElement) => {
    const height = element.offsetHeight;

    if (measuredHeights.current[id] === height) {
      return false;
    }

    measuredHeights.current[id] = height;
    return true;
  }, []);

  useEffect(() => {
    if (layout !== 'stacked' || typeof ResizeObserver === 'undefined') {
      return undefined;
    }

    const observer = new ResizeObserver((entries) => {
      let changed = false;

      entries.forEach((entry) => {
        const id = observedIds.current.get(entry.target);

        if (id && measureNotification(id, entry.target as HTMLElement)) {
          changed = true;
        }
      });

      if (changed) {
        forceUpdate();
      }
    });

    resizeObserver.current = observer;
    Object.values(refs.current).forEach((element) => element && observer.observe(element));

    return () => {
      observer.disconnect();
      resizeObserver.current = null;
    };
  }, [layout, forceUpdate, measureNotification]);

  const refCallbacks = useRef<Record<string, (node: HTMLDivElement | null) => void>>({});

  const getNotificationRef = useCallback(
    (id: string) => {
      if (!refCallbacks.current[id]) {
        refCallbacks.current[id] = (node: HTMLDivElement | null) => {
          const previous = refs.current[id];

          if (previous && previous !== node) {
            resizeObserver.current?.unobserve(previous);
            observedIds.current.delete(previous);
          }

          if (node) {
            refs.current[id] = node;
            observedIds.current.set(node, id);
            // Measured here rather than during render – the commit phase is where a layout
            // read is already paid for, and the ResizeObserver keeps the value fresh after.
            measureNotification(id, node);
            resizeObserver.current?.observe(node);
          } else {
            exitedIds.current.delete(id);
            delete refs.current[id];
            delete refCallbacks.current[id];
            delete measuredHeights.current[id];
          }
        };
      }

      return refCallbacks.current[id];
    },
    [measureNotification]
  );

  const getStyles = useStyles<NotificationsFactory>({
    name: 'Notifications',
    classes,
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    attributes,
    vars,
    varsResolver,
  });

  useEffect(() => {
    store?.updateState((current) => ({
      ...current,
      limit: limit || 5,
      defaultPosition: position,
    }));
  }, [limit, position]);

  useDidUpdate(() => {
    if (data.notifications.length > previousLength.current) {
      setTimeout(() => forceUpdate(), 0);
    }
    previousLength.current = data.notifications.length;
  }, [data.notifications]);

  const stackHeights: Partial<Record<NotificationPosition, number>> = {};
  const groupedComponents = positions.reduce(
    (acc, pos) => {
      const groupLength = grouped[pos].length;
      const expandedOffsets: number[] = new Array(groupLength).fill(0);
      const stackExpanded = layout === 'stacked' && !!expandedPositions[pos];

      // `grouped[pos]` is sorted by priority descending, with equal priorities in insertion
      // order. A stack is rendered front to back, so `stackOrder[0]` is the notification in
      // front: the most urgent one, and the newest among equal priorities – only the
      // tie-break is reversed here. Taking the front from the end of the priority-sorted
      // array instead would put the *lowest* priority notification in front and leave an
      // urgent one inert behind it.
      // Rendering front first also keeps DOM order matching the visual stack – otherwise a
      // forward Tab from the front notification (the only focusable one while collapsed)
      // skips past the ones it just un-inerted and leaves the region. Placement is
      // unaffected: stacked notifications share one grid cell and are positioned by
      // transform and an explicit z-index.
      const stackOrder =
        layout === 'stacked'
          ? [...(grouped[pos] as SequencedNotificationData[])].sort(
              (a, b) =>
                (b.priority ?? 0) - (a.priority ?? 0) || (b.__sequence ?? 0) - (a.__sequence ?? 0)
            )
          : grouped[pos];

      if (layout === 'stacked' && groupLength > 0) {
        const heights = stackOrder.map(
          (item) => measuredHeights.current[item.id!] || FALLBACK_NOTIFICATION_HEIGHT
        );
        stackHeights[pos] = stackExpanded
          ? heights.reduce((sum, height) => sum + height, 0) +
            (groupLength - 1) * STACK_EXPANDED_GAP
          : Math.max(...heights) + Math.min(groupLength - 1, 4) * 10;
      }

      if (stackExpanded && groupLength > 0) {
        const direction = pos.startsWith('top') ? 1 : -1;
        let cumOffset = 0;

        for (let i = 0; i < groupLength; i += 1) {
          expandedOffsets[i] = cumOffset * direction;
          cumOffset +=
            (measuredHeights.current[stackOrder[i].id!] || FALLBACK_NOTIFICATION_HEIGHT) +
            STACK_EXPANDED_GAP;
        }
      }

      acc[pos] = stackOrder.map((item, stackIndex) => {
        const { style: notificationStyle, ...notification } = item;

        return (
          <Transition
            key={notification.id}
            timeout={duration}
            onEnter={() => refs.current[notification.id!].offsetHeight}
            onExited={() => {
              exitedIds.current.add(notification.id!);
              const node = refs.current[notification.id!];
              if (
                layout === 'stacked' &&
                node?.parentElement &&
                Array.from(node.parentElement.children).every((child) =>
                  exitedIds.current.has(child.id)
                ) &&
                getGroupedNotifications(store!.getState().notifications, position)[pos].length === 0
              ) {
                setHoveredGroups((current) =>
                  current[pos] ? { ...current, [pos]: false } : current
                );
                setExpandedPositions((current) =>
                  current[pos] ? { ...current, [pos]: false } : current
                );
              }
            }}
            nodeRef={{ current: refs.current[notification.id!] }}
          >
            {(state: TransitionStatus) => (
              <NotificationContainer
                ref={getNotificationRef(notification.id!)}
                data={notification}
                onHide={(id) => hideNotification(id, store)}
                autoClose={autoClose}
                transitionDuration={duration}
                allowDragDismiss={allowDragDismiss}
                allowScrollDismiss={allowScrollDismiss}
                onWheelGesture={(id, holdDuration) => claimWheelGesture(pos, id, holdDuration)}
                paused={
                  (pauseResetOnHover === 'all' ? hoveredCount > 0 : false) ||
                  (layout === 'stacked' && !stackExpanded && stackIndex > 0)
                }
                onHoverStart={() => handleHoverStart(pos)}
                onHoverEnd={() => handleHoverEnd(pos)}
                onExpandRequest={() => handleExpandRequest(pos)}
                renderNotification={
                  'renderNotification' in notification
                    ? notification.renderNotification
                    : renderNotification
                }
                presentation={presentation}
                singleSnackbar={presentation === 'snackbar' && limit === 1}
                layout={layout}
                withAutoCloseProgress={withAutoCloseProgress}
                autoCloseProgressPosition={autoCloseProgressPosition}
                progressProps={getStyles('progress')}
                stackIndex={stackIndex}
                stackSize={groupLength}
                stackPosition={pos}
                stackExpanded={stackExpanded}
                stackExpandedOffset={expandedOffsets[stackIndex]}
                transitionState={state}
                {...getStyles('notification', {
                  style: {
                    ...getNotificationStateStyles({
                      state,
                      position: pos,
                      transitionDuration: duration,
                      maxHeight: notificationMaxHeight,
                    }),
                    ...(presentation === 'snackbar' ? { maxHeight: notificationMaxHeight } : {}),
                    ...notificationStyle,
                  },
                })}
              />
            )}
          </Transition>
        );
      });

      return acc;
    },
    {} as Record<NotificationPosition, React.JSX.Element[]>
  );

  return (
    <OptionalPortal withinPortal={withinPortal} {...portalProps}>
      <Box
        {...getStyles('root')}
        data-position="top-center"
        data-layout={layout}
        data-presentation={presentation}
        {...others}
      >
        <TransitionGroup {...getGroupProps('top-center', stackHeights['top-center'])}>
          {groupedComponents['top-center']}
        </TransitionGroup>
      </Box>

      <Box
        {...getStyles('root')}
        data-position="top-left"
        data-layout={layout}
        data-presentation={presentation}
        {...others}
      >
        <TransitionGroup {...getGroupProps('top-left', stackHeights['top-left'])}>
          {groupedComponents['top-left']}
        </TransitionGroup>
      </Box>

      <Box
        {...getStyles('root', { className: RemoveScroll.classNames.fullWidth })}
        data-position="top-right"
        data-layout={layout}
        data-presentation={presentation}
        {...others}
      >
        <TransitionGroup {...getGroupProps('top-right', stackHeights['top-right'])}>
          {groupedComponents['top-right']}
        </TransitionGroup>
      </Box>

      <Box
        {...getStyles('root', { className: RemoveScroll.classNames.fullWidth })}
        data-position="bottom-right"
        data-layout={layout}
        data-presentation={presentation}
        {...others}
      >
        <TransitionGroup {...getGroupProps('bottom-right', stackHeights['bottom-right'])}>
          {groupedComponents['bottom-right']}
        </TransitionGroup>
      </Box>

      <Box
        {...getStyles('root')}
        data-position="bottom-left"
        data-layout={layout}
        data-presentation={presentation}
        {...others}
      >
        <TransitionGroup {...getGroupProps('bottom-left', stackHeights['bottom-left'])}>
          {groupedComponents['bottom-left']}
        </TransitionGroup>
      </Box>

      <Box
        {...getStyles('root')}
        data-position="bottom-center"
        data-layout={layout}
        data-presentation={presentation}
        {...others}
      >
        <TransitionGroup {...getGroupProps('bottom-center', stackHeights['bottom-center'])}>
          {groupedComponents['bottom-center']}
        </TransitionGroup>
      </Box>
    </OptionalPortal>
  );
});

Notifications.classes = classes;
Notifications.varsResolver = varsResolver;
Notifications.displayName = '@mantine/notifications/Notifications';
Notifications.show = notifications.show;
Notifications.hide = notifications.hide;
Notifications.update = notifications.update;
Notifications.promise = notifications.promise;
Notifications.clean = notifications.clean;
Notifications.cleanQueue = notifications.cleanQueue;
Notifications.updateState = notifications.updateState;
