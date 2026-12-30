import dayjs from 'dayjs';
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  Box,
  BoxProps,
  createVarsResolver,
  DataAttributes,
  ElementProps,
  factory,
  Factory,
  getRadius,
  MantineRadius,
  rem,
  ScrollArea,
  ScrollAreaProps,
  StylesApiProps,
  useDirection,
  useMantineTheme,
  useProps,
  useResolvedStylesApi,
  useStyles,
} from '@mantine/core';
import { useDatesContext } from '@mantine/dates';
import { useIsomorphicEffect, useMergedRef } from '@mantine/hooks';
import { useDragDropHandlers } from '../../hooks/use-drag-drop-handlers';
import { useHorizontalEventResize } from '../../hooks/use-horizontal-event-resize';
import { useNow } from '../../hooks/use-now';
import { useResourceSlotLabels } from '../../hooks/use-resource-slot-labels';
import { useSlotDragSelect } from '../../hooks/use-slot-drag-select';
import { getLabel, ScheduleLabelsOverride } from '../../labels';
import {
  AnyDateValue,
  DateLabelFormat,
  DateStringValue,
  DateTimeStringValue,
  DayPositionedEventData,
  PreventEventOverlap,
  ScheduleCanDropEventData,
  ScheduleCanDropExternalEventData,
  ScheduleCanResizeEventToData,
  ScheduleEventData,
  ScheduleEventPlacementRejectedData,
  ScheduleMode,
  ScheduleResourceData,
  ScheduleResourceGroup,
  ScheduleViewLevel,
} from '../../types';
import {
  calculateDropTime,
  expandRecurringEvents,
  formatDate,
  addMinutesToTime,
  clampIntervalMinutes,
  getBusinessHoursState,
  getDayPosition,
  getCurrentTimePosition,
  getDayTimeIntervals,
  getGroupToResourceIdMap,
  getIndexFromDragPoint,
  getOrderedResources,
  getOverlapClusters,
  handleResourcesGridKeyDown,
  isAllDayEvent,
  ResourcesGridControlsRef,
  toDateString,
} from '../../utils';
import { getClippedEdges } from '../../utils/clip-event-to-day/clip-event-to-day';
import { getSlotLabelDate } from '../../utils/get-slot-label-date/get-slot-label-date';
import { resolveNow } from '../../utils/resolve-now/resolve-now';
import {
  getInlineTimeAxisEventStyle,
  getSlotDateTimeLabels,
  scrollCellIntoInlineView,
  scrollCellToInlineStart,
} from '../../utils/resources-view-utils/resources-view-utils';
import { CurrentTimeIndicator } from '../CurrentTimeIndicator/CurrentTimeIndicator';
import { getCurrentTimeFormat } from '../CurrentTimeIndicator/get-current-time-format';
import { getIndicatorStylesApiProps } from '../CurrentTimeIndicator/get-indicator-styles-api-props';
import { DragContext, DragContextValue } from '../DragContext/DragContext';
import { MoreEvents, MoreEventsProps, MoreEventsStylesNames } from '../MoreEvents/MoreEvents';
import { ScheduleBackgroundEvent } from '../ScheduleBackgroundEvent';
import { RenderEvent, RenderEventBody, ScheduleEvent } from '../ScheduleEvent/ScheduleEvent';
import { CombinedScheduleHeaderStylesNames } from '../ScheduleHeader/ScheduleHeader';
import { ScheduleHeaderBase } from '../ScheduleHeader/ScheduleHeaderBase';
import { useSchedulePanel } from '../ScheduleHeader/use-schedule-panel';
import { ViewSelectProps } from '../ScheduleHeader/ViewSelect/ViewSelect';
import { getResourcesDayViewEvents } from './get-resources-day-view-events/get-resources-day-view-events';
import { ResourcesDayViewRow } from './ResourcesDayViewColumn';
import classes from './ResourcesDayView.module.css';

export type ResourcesDayViewStylesNames =
  | 'resourcesDayView'
  | 'resourcesDayViewRoot'
  | 'resourcesDayViewInner'
  | 'resourcesDayViewTimeLabelsRow'
  | 'resourcesDayViewScrollArea'
  | 'resourcesDayViewCorner'
  | 'resourcesDayViewTimeLabel'
  | 'resourcesDayViewResourceLabel'
  | 'resourcesDayViewRow'
  | 'resourcesDayViewRowSlot'
  | 'resourcesDayViewRowSlots'
  | 'resourcesDayViewBackgroundEvent'
  | 'resourcesDayViewAllDayEvent'
  | 'resourcesDayViewCurrentTimeIndicator'
  | 'resourcesDayViewCurrentTimeIndicatorLine'
  | 'resourcesDayViewCurrentTimeIndicatorThumb'
  | 'resourcesDayViewCurrentTimeIndicatorTimeBubble'
  | 'resourcesDayViewEventWrapper'
  | 'resourcesDayViewDragPreview'
  | 'resourcesDayViewResizeHandle'
  | 'resourcesDayViewGroupColumn'
  | 'resourcesDayViewGroupColumnEmpty'
  | MoreEventsStylesNames
  | CombinedScheduleHeaderStylesNames;

export type ResourcesDayViewCssVariables = {
  resourcesDayView:
    | '--resources-day-view-radius'
    | '--resources-day-view-slot-width'
    | '--resources-day-view-row-height'
    | '--resources-day-view-group-label-width'
    | '--resources-day-view-business-hours-bg'
    | '--resources-day-view-non-business-hours-bg';
};

export interface ResourcesDayViewProps
  extends BoxProps, StylesApiProps<ResourcesDayViewFactory>, ElementProps<'div'> {
  __staticSelector?: string;

  /** Day to display, Date object or date string in `YYYY-MM-DD` format @category state */
  date: Date | string;

  /** Called with the new date value when a date is selected @category state */
  onDateChange?: (value: DateStringValue) => void;

  /** List of resources to display as rows @category appearance */
  resources: ScheduleResourceData[];

  /** Start time for the day view, in `HH:mm:ss` format @default 00:00:00 @category appearance */
  startTime?: string;

  /** End time for the day view, in `HH:mm:ss` format @default 23:59:59 @category appearance */
  endTime?: string;

  /** Number of minutes for each interval in the day view. Must divide evenly into an hour (e.g. `15`, `30`) or be a whole number of hours (e.g. `120`, `240`) @default 60 @category appearance */
  intervalMinutes?: number;

  /** Minimum on-screen size of an event along the time axis, in px. Prevents very short events from collapsing. Larger values make brief events easier to see but extend them past their real start time. @default 1 @category appearance */
  minEventSize?: number;

  /** Dayjs format for slot labels or a callback function that returns formatted value @default HH:mm @category appearance */
  slotLabelFormat?: DateLabelFormat;

  /** Key of `theme.radius` or any valid CSS value to set `border-radius` @default theme.defaultRadius @category appearance */
  radius?: MantineRadius;

  /** Time to scroll to on initial render, in `HH:mm:ss` format @category appearance */
  startScrollTime?: string;

  /** Props passed down to the `ScrollArea` component */
  scrollAreaProps?: Partial<ScrollAreaProps> & DataAttributes;

  /** Locale passed down to dayjs, overrides value defined on `DatesProvider` @category appearance */
  locale?: string;

  /** If set, displays a vertical line indicating the current time. By default, displayed only for the current day. @category appearance */
  withCurrentTimeIndicator?: boolean;

  /** If set, the time indicator displays the current time in the bubble @default true @category appearance */
  withCurrentTimeBubble?: boolean;

  /** A function to get the current time, called on every tick. Can be used to display the current time indicator in a different timezone. @default () => dayjs() @category appearance */
  getCurrentTime?: () => AnyDateValue;

  /** If set, the header is displayed @default true @category appearance */
  withHeader?: boolean;

  /** Called when view level select button is clicked @category state */
  onViewChange?: (view: ScheduleViewLevel) => void;

  /** Props passed to previous control */
  previousControlProps?: React.ComponentProps<'button'> & DataAttributes;

  /** Props passed to next control */
  nextControlProps?: React.ComponentProps<'button'> & DataAttributes;

  /** Props passed to today control */
  todayControlProps?: React.ComponentProps<'button'> & DataAttributes;

  /** Props passed to view level select */
  viewSelectProps?: Partial<ViewSelectProps> & DataAttributes;

  /** Dayjs format for header label @default 'MMMM D, YYYY' @category appearance */
  headerFormat?: DateLabelFormat;

  /** List of events to display @category appearance */
  events?: ScheduleEventData[];

  /** Width of each time slot column @default 80px @category appearance */
  slotWidth?: React.CSSProperties['width'];

  /** Height of each resource row @default 64px @category appearance */
  rowHeight?: React.CSSProperties['height'];

  /** Labels override @category appearance */
  labels?: ScheduleLabelsOverride;

  /** If set to true, highlights business hours with white background @default false @category appearance */
  highlightBusinessHours?: boolean;

  /** Business hours range in `HH:mm:ss` format @default ['09:00:00', '17:00:00'] @category appearance */
  businessHours?: [string, string];

  /** Function to customize event body @category appearance */
  renderEventBody?: RenderEventBody;

  /** Function to fully customize event rendering @category appearance */
  renderEvent?: RenderEvent;

  /** Function to customize resource label rendering @category appearance */
  renderResourceLabel?: (resource: ScheduleResourceData) => React.ReactNode;

  /** List of resource groups to display as a column to the left of resource labels @category appearance */
  groups?: ScheduleResourceGroup[];

  /** Function to customize group label rendering @category appearance */
  renderGroupLabel?: (group: ScheduleResourceGroup) => React.ReactNode;

  /** Width of the group label column @default 80px @category appearance */
  groupLabelWidth?: React.CSSProperties['width'];

  /** If true, events can be dragged and dropped @default false @category behavior */
  withEventsDragAndDrop?: boolean;

  /** Called when event is dropped at new time, includes target resourceId @category behavior */
  onEventDrop?: (data: {
    eventId: string | number;
    newStart: DateTimeStringValue;
    newEnd: DateTimeStringValue;
    event: ScheduleEventData;
    resourceId?: string | number;
  }) => void;

  /** Function to determine if event can be dragged @category behavior */
  canDragEvent?: (event: ScheduleEventData) => boolean;

  /** Snap step for moving events by drag and drop, in minutes. Must divide evenly into an hour (e.g. `15`, `30`) or be a whole number of hours. When not set, `intervalMinutes` is used. @default intervalMinutes @category behavior */
  eventDragInterval?: number;

  /** Called when any event drag starts @category behavior */
  onEventDragStart?: (event: ScheduleEventData) => void;

  /** Called when any event drag ends @category behavior */
  onEventDragEnd?: () => void;

  /** Called when time slot is clicked, includes resourceId @category behavior */
  onTimeSlotClick?: (data: {
    slotStart: DateTimeStringValue;
    slotEnd: DateTimeStringValue;
    nativeEvent: React.MouseEvent<HTMLButtonElement>;
    resourceId?: string | number;
  }) => void;

  /** Called when event is clicked @category behavior */
  onEventClick?: (event: ScheduleEventData, e: React.MouseEvent<HTMLButtonElement>) => void;

  /** If set, background events (`display: 'background'`) can be clicked and trigger `onEventClick`. Combined with `withEventResize`, timed background events can also be resized by dragging their edges. @default false @category behavior */
  withInteractiveBackgroundEvents?: boolean;

  /** If set, enables drag-to-select time slot ranges @default false @category behavior */
  withDragSlotSelect?: boolean;

  /** Called when a time slot range is selected by dragging, includes resourceId @category behavior */
  onSlotDragEnd?: (data: {
    rangeStart: DateTimeStringValue;
    rangeEnd: DateTimeStringValue;
    resourceId?: string | number;
  }) => void;

  /** Interaction mode @default default @category behavior */
  mode?: ScheduleMode;

  /** Called when an external item is dropped onto the schedule @category behavior */
  onExternalEventDrop?: (data: {
    dataTransfer: DataTransfer;
    dropDateTime: DateTimeStringValue;
    resourceId?: string | number;
  }) => void;

  /** If true, events can be resized by dragging their left/right edges @default false @category behavior */
  withEventResize?: boolean;

  /** Called when event is resized @category behavior */
  onEventResize?: (data: {
    eventId: string | number;
    newStart: DateTimeStringValue;
    newEnd: DateTimeStringValue;
    event: ScheduleEventData;
  }) => void;

  /** Function to determine if event can be resized @category behavior */
  canResizeEvent?: (event: ScheduleEventData) => boolean;

  /** Called while an event is dragged over a target to compute live feedback and again before the drop is committed, return `false` to reject the drop. Must be pure and cheap. @category behavior */
  canDropEvent?: (data: ScheduleCanDropEventData) => boolean;

  /** Called while an external item is dragged over a target to compute live feedback and again before the drop is committed, return `false` to reject the drop. Must be pure and cheap. Only `dataTransfer.types` can be read while the drag is in progress. @category behavior */
  canDropExternalEvent?: (data: ScheduleCanDropExternalEventData) => boolean;

  /** Called on every pointer move while an event is resized to compute live feedback and again before the resize is committed, return `false` to reject the new size. Must be pure and cheap. @category behavior */
  canResizeEventTo?: (data: ScheduleCanResizeEventToData) => boolean;

  /** If set, drops and resizes that would make the event overlap another event are rejected. Pass a function to decide per pair of events: return `true` to forbid the overlap. The function runs while dragging and resizing to compute live feedback, it must be pure and cheap. @default false @category behavior */
  preventEventOverlap?: PreventEventOverlap;

  /** Called when a drop or resize is rejected @category behavior */
  onEventPlacementRejected?: (data: ScheduleEventPlacementRejectedData) => void;

  /** Snap step for resizing events, in minutes. Must divide evenly into an hour (e.g. `15`, `30`) or be a whole number of hours. When not set, `intervalMinutes` is used. @default intervalMinutes @category behavior */
  eventResizeInterval?: number;

  /** Max number of generated recurring instances per recurring series @default 2000 */
  recurrenceExpansionLimit?: number;

  /** Maximum number of events visible per time slot before "+more" indicator shows, minimum value is 1 @default 2 @category appearance */
  maxEventsPerTimeSlot?: number;

  /** Props passed down to `MoreEvents` component */
  moreEventsProps?: Partial<MoreEventsProps>;
}

export type ResourcesDayViewFactory = Factory<{
  props: ResourcesDayViewProps;
  ref: HTMLDivElement;
  stylesNames: ResourcesDayViewStylesNames;
  vars: ResourcesDayViewCssVariables;
}>;

const defaultProps = {
  __staticSelector: 'ResourcesDayView',
  startTime: '00:00:00',
  endTime: '23:59:59',
  slotLabelFormat: 'HH:mm',
  intervalMinutes: 60,
  minEventSize: 1,
  withHeader: true,
  headerFormat: 'MMMM D, YYYY',
  highlightBusinessHours: false,
  businessHours: ['09:00:00', '17:00:00'],
  withEventsDragAndDrop: false,
  withDragSlotSelect: false,
  withEventResize: false,
  mode: 'default',
  maxEventsPerTimeSlot: 2,
  withInteractiveBackgroundEvents: false,
} satisfies Partial<ResourcesDayViewProps>;

const varsResolver = createVarsResolver<ResourcesDayViewFactory>(
  (_theme, { radius, slotWidth, rowHeight, groupLabelWidth }) => ({
    resourcesDayView: {
      '--resources-day-view-radius': radius ? getRadius(radius) : undefined,
      '--resources-day-view-slot-width': rem(slotWidth),
      '--resources-day-view-row-height': rem(rowHeight),
      '--resources-day-view-group-label-width': rem(groupLabelWidth),
      '--resources-day-view-business-hours-bg': undefined,
      '--resources-day-view-non-business-hours-bg': undefined,
    },
  })
);

function hasEventOverrides(
  defaults: { attributes?: Record<string, object> } | (() => unknown) | undefined,
  slot: 'event' | 'root'
) {
  if (typeof defaults === 'function') {
    return true;
  }

  if (!defaults) {
    return false;
  }

  const attributes = defaults.attributes?.[slot];
  return [
    'aria-label',
    'aria-labelledby',
    'aria-description',
    'aria-describedby',
    'title',
    'role',
    'component',
    'renderRoot',
    'renderEvent',
    'renderEventBody',
  ].some((key) => key in defaults || (attributes && key in attributes));
}

function getEventDescription(
  event: ScheduleEventData,
  resource: ScheduleResourceData,
  date: string,
  locale: string
) {
  const { label } = resource;
  const name =
    typeof label === 'string' ? label.trim() : Number.isFinite(label) ? String(label) : '';
  if (event.resourceId !== resource.id || !name) {
    return undefined;
  }

  const start = dayjs(event.start);
  const end = dayjs(event.end);
  if (
    start.format('YYYY-MM-DD') !== date ||
    end.format('YYYY-MM-DD') !== date ||
    start.utcOffset() !== end.utcOffset() ||
    !end.isAfter(start)
  ) {
    return undefined;
  }

  const format =
    start.millisecond() || end.millisecond()
      ? 'HH:mm:ss.SSS'
      : start.second() || end.second()
        ? 'HH:mm:ss'
        : 'HH:mm';
  const startTime = formatDate({ date: start, locale, format });
  const endTime = formatDate({ date: end, locale, format });
  return `${name}, ${startTime} - ${endTime}`;
}

export const ResourcesDayView = factory<ResourcesDayViewFactory>((_props) => {
  const props = useProps('ResourcesDayView', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    attributes,
    vars,
    startTime,
    endTime,
    date,
    onDateChange,
    resources,
    intervalMinutes,
    minEventSize,
    slotLabelFormat,
    radius,
    startScrollTime,
    scrollAreaProps,
    locale,
    withCurrentTimeIndicator: _withCurrentTimeIndicator,
    withCurrentTimeBubble = true,
    getCurrentTime,
    __staticSelector,
    withHeader,
    onViewChange,
    previousControlProps,
    nextControlProps,
    todayControlProps,
    viewSelectProps,
    headerFormat,
    events,
    slotWidth,
    rowHeight,
    labels,
    highlightBusinessHours,
    businessHours,
    renderEventBody,
    renderEvent,
    renderResourceLabel,
    groups,
    renderGroupLabel,
    groupLabelWidth,
    withEventsDragAndDrop,
    onEventDrop,
    canDragEvent,
    eventDragInterval,
    onEventDragStart,
    onEventDragEnd,
    onTimeSlotClick,
    onEventClick,
    withInteractiveBackgroundEvents,
    withDragSlotSelect,
    onSlotDragEnd,
    mode,
    onExternalEventDrop,
    withEventResize,
    onEventResize,
    canResizeEvent,
    canDropEvent,
    canDropExternalEvent,
    canResizeEventTo,
    preventEventOverlap,
    onEventPlacementRejected,
    eventResizeInterval,
    recurrenceExpansionLimit,
    maxEventsPerTimeSlot: _maxEventsPerTimeSlot,
    moreEventsProps,
    ...others
  } = props;

  const maxEventsPerTimeSlot =
    _maxEventsPerTimeSlot !== undefined ? Math.max(1, _maxEventsPerTimeSlot) : undefined;
  const panel = useSchedulePanel(props, attributes?.resourcesDayViewRoot);

  const getStyles = useStyles<ResourcesDayViewFactory>({
    name: __staticSelector,
    classes,
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    vars,
    varsResolver,
    attributes,
    rootSelector: 'resourcesDayView',
  });

  const { resolvedClassNames, resolvedStyles } = useResolvedStylesApi<ResourcesDayViewFactory>({
    classNames,
    styles,
    props,
  });

  const stylesApiProps = {
    classNames: resolvedClassNames,
    styles: resolvedStyles,
    attributes,
    __staticSelector,
    radius,
  };

  const theme = useMantineTheme();
  const { dir } = useDirection();
  const [scrolled, setScrolled] = useState(false);
  const [scrolledX, setScrolledX] = useState(false);
  const ctx = useDatesContext();
  const slots = useMemo(
    () => getDayTimeIntervals({ startTime, endTime, intervalMinutes }),
    [startTime, endTime, intervalMinutes]
  );
  const { orderedResources, groupRanges, resourceGroupMap } = useMemo(
    () => getOrderedResources(resources, groups),
    [resources, groups]
  );
  const hasGroups = groupRanges.length > 0;

  type DropTargetSlot = { resourceId: string | number; slotIndex: number };

  const dragOffsetRef = useRef<{ offset: number; size: number }>({ offset: 0, size: 0 });

  const getExternalDropDateTime = useCallback(
    (target: DropTargetSlot) => {
      const slotDate = dayjs(date).format('YYYY-MM-DD');
      const slotTime = slots[target.slotIndex].startTime;
      const dropDateTime = `${slotDate} ${slotTime}`;

      if (eventDragInterval == null) {
        return dropDateTime;
      }

      const { start } = calculateDropTime({
        draggedEvent: { start: dropDateTime, end: dropDateTime } as ScheduleEventData,
        targetDate: slotDate,
        targetSlotTime: slotTime,
        intervalMinutes,
        dragIntervalMinutes: eventDragInterval,
        slotOffset: dragOffsetRef.current.offset,
        slotSize: dragOffsetRef.current.size,
        startTime,
        endTime,
      });

      return dayjs(start).format('YYYY-MM-DD HH:mm:ss');
    },
    [slots, date, eventDragInterval, intervalMinutes, startTime, endTime]
  );

  const handleExternalDrop = useCallback(
    (e: React.DragEvent, target: DropTargetSlot) => {
      if (!onExternalEventDrop) {
        return;
      }
      onExternalEventDrop({
        dataTransfer: e.dataTransfer,
        dropDateTime: getExternalDropDateTime(target),
        resourceId: target.resourceId,
      });
    },
    [onExternalEventDrop, getExternalDropDateTime]
  );

  const lastDropResourceId = useRef<string | number | undefined>(undefined);

  const getDropTimeForSlot = (target: DropTargetSlot, draggedEvent: ScheduleEventData) => {
    const slotTime = slots[target.slotIndex].startTime;
    return calculateDropTime({
      draggedEvent,
      targetDate: dayjs(date).format('YYYY-MM-DD'),
      targetSlotTime: slotTime,
      intervalMinutes,
      dragIntervalMinutes: eventDragInterval,
      slotOffset: eventDragInterval == null ? undefined : dragOffsetRef.current.offset,
      slotSize: eventDragInterval == null ? undefined : dragOffsetRef.current.size,
      startTime,
      endTime,
    });
  };

  const handleInternalEventDrop = useCallback(
    (data: {
      eventId: string | number;
      newStart: DateTimeStringValue;
      newEnd: DateTimeStringValue;
      event: ScheduleEventData;
    }) => {
      onEventDrop?.({ ...data, resourceId: lastDropResourceId.current });
    },
    [onEventDrop]
  );

  const expandedEvents = useMemo(
    () =>
      expandRecurringEvents({
        events,
        rangeStart: dayjs(date).startOf('day').toDate(),
        rangeEnd: dayjs(date).endOf('day').toDate(),
        expansionLimit: recurrenceExpansionLimit,
      }),
    [events, date, recurrenceExpansionLimit]
  );

  const dragDrop = useDragDropHandlers<DropTargetSlot>({
    enabled: withEventsDragAndDrop,
    mode,
    onEventDrop: handleInternalEventDrop,
    canDragEvent,
    onEventDragStart,
    onEventDragEnd,
    calculateDropTarget: (target: DropTargetSlot, draggedEvent: ScheduleEventData) => {
      lastDropResourceId.current = target.resourceId;
      return getDropTimeForSlot(target, draggedEvent);
    },
    onExternalDrop: onExternalEventDrop ? handleExternalDrop : undefined,
    events: expandedEvents,
    preventEventOverlap,
    canDropEvent,
    canDropExternalEvent,
    onEventPlacementRejected,
    getExternalDropDateTime,
    getTargetResourceId: (target) => target.resourceId,
  });

  const updateDragPreview = (target: DropTargetSlot) => {
    const draggedEvent = dragDrop.dragContextValue.draggedEvent;
    if (eventDragInterval == null || !draggedEvent) {
      return;
    }
    const { start, end } = getDropTimeForSlot(target, draggedEvent);
    const newStart = dayjs(start).format('YYYY-MM-DD HH:mm:ss');
    if (
      dragDrop.dragPreview?.start !== newStart ||
      dragDrop.dragPreview?.target.resourceId !== target.resourceId
    ) {
      dragDrop.setDragPreview({
        start: newStart,
        end: dayjs(end).format('YYYY-MM-DD HH:mm:ss'),
        target,
      });
    }
  };

  const suppressDropHighlight = eventDragInterval != null && dragDrop.dragContextValue.isDragging;

  const groupToResourceId = useMemo(() => getGroupToResourceIdMap(resources), [resources]);

  const slotDragSelect = useSlotDragSelect({
    enabled: withDragSlotSelect && mode !== 'static',
    onDragEnd: (startIndex, endIndex, group) => {
      if (!onSlotDragEnd) {
        return;
      }
      const slotDate = dayjs(date).format('YYYY-MM-DD');
      onSlotDragEnd({
        rangeStart: `${slotDate} ${slots[startIndex].startTime}`,
        rangeEnd: `${slotDate} ${slots[endIndex].endTime}`,
        resourceId: groupToResourceId.get(group) ?? group,
      });
    },
  });

  const eventResize = useHorizontalEventResize({
    enabled: withEventResize,
    mode,
    startTime,
    endTime,
    intervalMinutes,
    resizeIntervalMinutes: eventResizeInterval,
    onEventResize,
    canResizeEvent,
    events: expandedEvents,
    preventEventOverlap,
    canResizeEventTo,
    onEventPlacementRejected,
    withBackgroundEvents: withInteractiveBackgroundEvents,
  });

  const withDragHandlers = (withEventsDragAndDrop || !!onExternalEventDrop) && mode !== 'static';

  const handleTimeSlotClick = (
    resourceId: string | number,
    slotTime: string,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (!onTimeSlotClick) {
      return;
    }

    const slotDate = dayjs(date).format('YYYY-MM-DD');
    const slotIndex = slots.findIndex((s) => s.startTime === slotTime);
    if (slotIndex === -1) {
      return;
    }

    const slot = slots[slotIndex];
    onTimeSlotClick({
      slotStart: `${slotDate} ${slot.startTime}`,
      slotEnd: `${slotDate} ${slot.endTime}`,
      nativeEvent: e,
      resourceId,
    });
  };

  const dateStr = dayjs(date).format('YYYY-MM-DD');
  const resolvedLocale = ctx.getLocale(locale);
  const slotDateTimeLabels = useMemo(
    () => getSlotDateTimeLabels({ dates: [dateStr], slots, locale: resolvedLocale })[0],
    [dateStr, slots, resolvedLocale]
  );
  const slotLabels = useResourceSlotLabels({
    resources: orderedResources,
    prefix: getLabel('resourceSlot', labels),
    dateTimeLabels: slotDateTimeLabels,
  });
  const now = useNow(getCurrentTime);
  const isToday = dayjs(date).isSame(now, 'day');
  const withCurrentTimeIndicator = _withCurrentTimeIndicator ?? isToday;
  const timeIndicatorOffset = getCurrentTimePosition({ startTime, endTime, intervalMinutes, now });

  const resourceEvents = useMemo(
    () =>
      getResourcesDayViewEvents({
        date,
        events: expandedEvents,
        resources,
        startTime,
        endTime,
        intervalMinutes,
      }),
    [date, expandedEvents, resources, startTime, endTime, intervalMinutes]
  );

  const timeLabels = slots.map((interval) => {
    const intervalTime = getSlotLabelDate(date, interval.startTime);
    const label = formatDate({
      date: intervalTime,
      locale: ctx.getLocale(locale),
      format: slotLabelFormat,
    });

    const labelBusinessHours = getBusinessHoursState({
      time: interval.startTime,
      endTime: addMinutesToTime(interval.startTime, clampIntervalMinutes(intervalMinutes)),
      businessHours,
      highlightBusinessHours,
    });

    return (
      <Box
        key={interval.startTime}
        {...getStyles('resourcesDayViewTimeLabel')}
        mod={{ 'hour-start': interval.isHourStart, ...labelBusinessHours.mod }}
        __vars={labelBusinessHours.vars}
      >
        {label}
      </Box>
    );
  });

  const slotsRef: ResourcesGridControlsRef = useRef<HTMLButtonElement[][]>([]);
  const rowSlotsContainersRef = useRef<(HTMLDivElement | null)[]>([]);
  const viewportRef = useRef<HTMLDivElement>(null);
  const mergedViewportRef = useMergedRef(viewportRef, scrollAreaProps?.viewportRef);

  const firstSlotIndex = { resourceIndex: 0, slotIndex: 0 };

  const getStickyInlineSize = () =>
    viewportRef.current
      ?.querySelector(`.${classes.resourcesDayViewCorner}`)
      ?.getBoundingClientRect().width ?? 0;

  useIsomorphicEffect(() => {
    if (!startScrollTime || !viewportRef.current) {
      return;
    }

    const firstResourceSlots = slotsRef.current[0];
    if (!firstResourceSlots || firstResourceSlots.length === 0) {
      return;
    }

    const targetIndex = slots.findIndex((s) => s.startTime >= startScrollTime);
    if (targetIndex < 0) {
      return;
    }

    const targetSlot = firstResourceSlots[targetIndex];
    if (!targetSlot) {
      return;
    }

    scrollCellToInlineStart({
      viewport: viewportRef.current,
      cell: targetSlot,
      stickyInlineSize: getStickyInlineSize(),
    });
  }, []);

  const getSlotIndexFromDragPoint = useCallback(
    (event: React.DragEvent, resourceIndex: number) => {
      const daySlots = slotsRef.current[resourceIndex] ?? [];
      const index = getIndexFromDragPoint(daySlots, event.clientX);
      if (index !== null) {
        const rect = daySlots[index]?.getBoundingClientRect();
        if (rect) {
          const rawOffset = dir === 'rtl' ? rect.right - event.clientX : event.clientX - rect.left;
          dragOffsetRef.current = {
            offset: Math.max(0, Math.min(rect.width, rawOffset)),
            size: rect.width,
          };
        }
      }
      return index;
    },
    [dir]
  );

  const handleSlotKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    resourceIndex: number,
    slotIndex: number
  ) => {
    const focusedSlot = handleResourcesGridKeyDown({
      controlsRef: slotsRef,
      resourceIndex,
      slotIndex,
      event,
      dir,
    });
    scrollCellIntoInlineView({
      viewport: viewportRef.current,
      cell: focusedSlot,
      stickyInlineSize: getStickyInlineSize(),
    });
  };

  const interactiveBackgroundEvents = withInteractiveBackgroundEvents && mode !== 'static';
  const withEventDescription =
    mode !== 'static' &&
    !renderResourceLabel &&
    !renderEvent &&
    !renderEventBody &&
    !hasEventOverrides(theme.components.ScheduleEvent?.defaultProps, 'event') &&
    !hasEventOverrides(theme.components.UnstyledButton?.defaultProps, 'root');

  const rows = orderedResources.map((resource, resourceIndex) => {
    const renderBackgroundEvent = (event: DayPositionedEventData, allDay: boolean) => {
      const clippedEdges = getClippedEdges(event, dateStr);
      const isResizable =
        !allDay && !(clippedEdges.start && clippedEdges.end) && eventResize.isResizableEvent(event);
      const resizePosition = eventResize.getResizePosition(event.id);

      return (
        <ScheduleBackgroundEvent<'start' | 'end'>
          key={`bg-${event.id}`}
          event={event}
          renderEvent={renderEvent}
          renderEventBody={renderEventBody}
          interactive={interactiveBackgroundEvents}
          onEventClick={
            onEventClick
              ? (clickedEvent, e) => {
                  if (!eventResize.wasResizing()) {
                    onEventClick(clickedEvent, e);
                  }
                }
              : undefined
          }
          mod={{ 'continues-before': clippedEdges.start, 'continues-after': clippedEdges.end }}
          withResize={isResizable}
          isResizing={resizePosition !== null}
          activeResizeEdge={eventResize.resizingEdge}
          resizeAxis="horizontal"
          resizeHandleProps={getStyles('resourcesDayViewResizeHandle')}
          onResizeStart={
            isResizable
              ? (edge, e) => {
                  const container = rowSlotsContainersRef.current[resourceIndex];
                  if (container && !clippedEdges[edge]) {
                    eventResize.handleResizeStart({
                      event,
                      edge,
                      container,
                      originalLeft: event.position.top,
                      originalWidth: event.position.height,
                      eventDate: dateStr,
                      pointerEvent: e,
                    });
                  }
                }
              : undefined
          }
          {...getStyles('resourcesDayViewBackgroundEvent', {
            style: {
              insetInlineStart: `${resizePosition ? resizePosition.left : event.position.top}%`,
              width: `${resizePosition ? resizePosition.width : event.position.height}%`,
              top: 0,
              height: '100%',
            },
          })}
        />
      );
    };

    const backgroundEventNodes = [
      ...(resourceEvents.backgroundTimedEvents[resource.id] || []).map((event) =>
        renderBackgroundEvent(event, false)
      ),
      ...(resourceEvents.backgroundAllDayEvents[resource.id] || []).map((event) =>
        renderBackgroundEvent(event, true)
      ),
    ];

    const allRegularEvents = (resourceEvents.regularEvents[resource.id] || []).filter(
      (event) => !isAllDayEvent({ event, date })
    );

    const visibleRegularEvents =
      maxEventsPerTimeSlot !== undefined
        ? allRegularEvents.filter((event) => event.position.column < maxEventsPerTimeSlot)
        : allRegularEvents;

    const regularEvents = visibleRegularEvents.map((event) => {
      const isDraggable = dragDrop.isDraggableEvent(event);
      const isResizable = eventResize.isResizableEvent(event);
      const clippedEdges = getClippedEdges(event, dateStr);
      const resizePosition = eventResize.getResizePosition(event.id);
      const eventLeft = resizePosition ? resizePosition.left : event.position.top;
      const eventWidth = resizePosition ? resizePosition.width : event.position.height;

      const adjustPosition =
        maxEventsPerTimeSlot !== undefined && event.position.overlaps > maxEventsPerTimeSlot;

      const eventColors = isResizable
        ? theme.variantColorResolver({
            color: event.color || theme.primaryColor,
            theme,
            variant: event.variant || 'light',
            autoContrast: true,
          })
        : null;

      const isThisEventResizing = resizePosition !== null;
      const activeEdge =
        isThisEventResizing && eventResize.resizingEdge ? eventResize.resizingEdge : null;

      return (
        <Box
          key={event.id}
          {...getStyles('resourcesDayViewEventWrapper')}
          __vars={eventColors ? { '--event-color': eventColors.color } : undefined}
          data-resizing={isThisEventResizing || undefined}
          style={{
            ...getInlineTimeAxisEventStyle({
              start: eventLeft,
              span: eventWidth,
              minSize: minEventSize,
              trailingGap: 1,
            }),
            top: adjustPosition
              ? `calc((100% - 22px) * ${event.position.column} / ${maxEventsPerTimeSlot})`
              : `${event.position.offset}%`,
            height: adjustPosition
              ? `calc((100% - 22px) / ${maxEventsPerTimeSlot})`
              : `${event.position.width}%`,
          }}
        >
          <ScheduleEvent
            event={event}
            aria-description={
              withEventDescription
                ? getEventDescription(event, resource, dateStr, resolvedLocale)
                : undefined
            }
            autoSize
            nowrap
            draggable={isDraggable}
            isResizing={isThisEventResizing}
            mod={{ invalid: isThisEventResizing && !eventResize.resizeValid }}
            renderEventBody={renderEventBody}
            renderEvent={renderEvent}
            radius={radius}
            mode={mode}
            onClick={
              onEventClick
                ? (e) => {
                    if (!eventResize.wasResizing()) {
                      onEventClick(event, e);
                    }
                  }
                : undefined
            }
            style={{ width: '100%', height: '100%', paddingInline: 0 }}
          />
          {isResizable && mode !== 'static' && (
            <>
              {!clippedEdges.start && (
                <div
                  {...getStyles('resourcesDayViewResizeHandle')}
                  data-edge="start"
                  data-active={activeEdge === 'start' || undefined}
                  onPointerDown={(e) => {
                    const container = rowSlotsContainersRef.current[resourceIndex];
                    if (container) {
                      eventResize.handleResizeStart({
                        event,
                        edge: 'start',
                        container,
                        originalLeft: event.position.top,
                        originalWidth: event.position.height,
                        eventDate: dateStr,
                        pointerEvent: e,
                      });
                    }
                  }}
                />
              )}
              {!clippedEdges.end && (
                <div
                  {...getStyles('resourcesDayViewResizeHandle')}
                  data-edge="end"
                  data-active={activeEdge === 'end' || undefined}
                  onPointerDown={(e) => {
                    const container = rowSlotsContainersRef.current[resourceIndex];
                    if (container) {
                      eventResize.handleResizeStart({
                        event,
                        edge: 'end',
                        container,
                        originalLeft: event.position.top,
                        originalWidth: event.position.height,
                        eventDate: dateStr,
                        pointerEvent: e,
                      });
                    }
                  }}
                />
              )}
            </>
          )}
        </Box>
      );
    });

    const allDayEvents = resourceEvents.allDayEvents[resource.id] || [];

    const allDayEventNodes = allDayEvents.map((event, index) => (
      <Box
        key={`all-day-${event.id}`}
        {...getStyles('resourcesDayViewAllDayEvent', {
          style: {
            top: `calc(${index} * (var(--resources-day-view-all-day-height) + 2px) + 2px)`,
          },
        })}
      >
        <ScheduleEvent
          event={event}
          autoSize
          nowrap
          renderEventBody={renderEventBody}
          renderEvent={renderEvent}
          radius={radius}
          mode={mode}
          onClick={onEventClick ? (e) => onEventClick(event, e) : undefined}
          style={{ width: '100%', height: '100%' }}
        />
      </Box>
    ));

    const moreEventsForResource =
      maxEventsPerTimeSlot !== undefined
        ? getOverlapClusters(allRegularEvents)
            .filter((cluster) => cluster.some((e) => e.position.column >= maxEventsPerTimeSlot))
            .map((cluster) => {
              const hiddenCount = cluster.filter(
                (e) => e.position.column >= maxEventsPerTimeSlot
              ).length;
              const leftPercent = Math.min(...cluster.map((e) => e.position.top));
              const rightPercent = Math.max(
                ...cluster.map((e) => e.position.top + e.position.height)
              );

              return (
                <MoreEvents
                  key={`more-${cluster[0].id}`}
                  events={cluster}
                  moreEventsCount={hiddenCount}
                  mode={mode}
                  labels={labels}
                  renderEventBody={renderEventBody}
                  renderEvent={renderEvent}
                  onEventClick={onEventClick}
                  style={{
                    position: 'absolute',
                    insetInlineStart: `calc(${leftPercent}% + 1px)`,
                    width: `calc(${rightPercent - leftPercent}% - 2px)`,
                    bottom: 0,
                    height: '22px',
                    paddingInline: 4,
                    zIndex: 4,
                  }}
                  {...stylesApiProps}
                  {...moreEventsProps}
                />
              );
            })
        : [];

    return (
      <ResourcesDayViewRow
        key={resource.id}
        slotLabels={slotLabels.rows[resourceIndex]}
        resource={resource}
        intervalMinutes={intervalMinutes}
        resourceIndex={resourceIndex}
        slots={slots}
        getStyles={getStyles}
        highlightBusinessHours={highlightBusinessHours}
        businessHours={businessHours}
        withEventsDragAndDrop={withDragHandlers}
        mode={mode}
        slotsRef={slotsRef}
        firstSlotIndex={firstSlotIndex}
        onSlotKeyDown={handleSlotKeyDown}
        onSlotClick={handleTimeSlotClick}
        onRowSlotsDragOver={(event, resourceId, resIdx) => {
          const slotIndex = getSlotIndexFromDragPoint(event, resIdx);
          if (slotIndex !== null) {
            dragDrop.handleDragOver(event, { resourceId, slotIndex });
            updateDragPreview({ resourceId, slotIndex });
          }
        }}
        onRowSlotsDragLeave={dragDrop.handleDragLeave}
        onRowSlotsDrop={(event, resourceId, resIdx) => {
          const slotIndex = getSlotIndexFromDragPoint(event, resIdx);
          if (slotIndex !== null) {
            dragDrop.handleDrop(event, { resourceId, slotIndex });
          }
        }}
        dropTargetSlotIndex={
          !suppressDropHighlight && dragDrop.dropTarget?.resourceId === resource.id
            ? dragDrop.dropTarget.slotIndex
            : undefined
        }
        withDragSlotSelect={withDragSlotSelect}
        onSlotPointerDown={slotDragSelect.handleSlotPointerDown}
        isSlotDragSelected={slotDragSelect.isSlotSelected}
        rowSlotsContainerRef={(node) => {
          rowSlotsContainersRef.current[resourceIndex] = node;
        }}
        renderResourceLabel={renderResourceLabel}
        renderGroupLabel={renderGroupLabel}
        scrolledX={scrolledX}
        groupInfo={hasGroups ? resourceGroupMap[resourceIndex] : undefined}
        allDayCount={allDayEvents.length}
      >
        {backgroundEventNodes}
        {allDayEventNodes}
        {regularEvents}
        {moreEventsForResource}
        {dragDrop.dragPreview?.target.resourceId === resource.id &&
          dragDrop.dragContextValue.draggedEvent && (
            <Box
              mod={{ invalid: !dragDrop.dropValid }}
              {...getStyles('resourcesDayViewDragPreview', {
                style: (() => {
                  const { top, height } = getDayPosition({
                    event: {
                      ...dragDrop.dragContextValue.draggedEvent,
                      start: dragDrop.dragPreview.start,
                      end: dragDrop.dragPreview.end,
                    },
                    startTime,
                    endTime,
                    intervalMinutes,
                  });
                  return {
                    position: 'absolute',
                    insetBlockStart: 0,
                    insetBlockEnd: 0,
                    ...getInlineTimeAxisEventStyle({ start: top, span: height }),
                  };
                })(),
              })}
            />
          )}
      </ResourcesDayViewRow>
    );
  });

  const headerLabel = formatDate({
    date: dayjs(date),
    locale: ctx.getLocale(locale),
    format: headerFormat,
  });

  const content = (
    <Box
      {...getStyles('resourcesDayView')}
      mod={{
        static: mode === 'static',
        'slot-dragging': slotDragSelect.isDragging,
        'drop-invalid': dragDrop.dropTarget !== null && !dragDrop.dropValid,
        resizing: eventResize.isResizing,
        'event-interaction': eventResize.isResizing || dragDrop.dragContextValue.isDragging,
      }}
      {...others}
    >
      {withHeader && (
        <ScheduleHeaderBase
          panelTab={panel.tab}
          view="day"
          withDayNavigationLabel={
            mode === 'default' &&
            headerFormat === defaultProps.headerFormat &&
            dayjs(date).isValid()
          }
          navigationHandlers={{
            previous: () => toDateString(dayjs(date).subtract(1, 'day')),
            next: () => toDateString(dayjs(date).add(1, 'day')),
            today: () => toDateString(resolveNow(getCurrentTime)),
          }}
          control={{
            miw: 140,
            title: headerLabel,
          }}
          labels={labels}
          onDateChange={onDateChange}
          onViewChange={onViewChange}
          previousControlProps={previousControlProps}
          nextControlProps={nextControlProps}
          todayControlProps={todayControlProps}
          viewSelectProps={{ views: ['day', 'week', 'month'] as const, ...viewSelectProps }}
          stylesApiProps={stylesApiProps}
        />
      )}

      <Box {...getStyles('resourcesDayViewRoot')} {...panel.props}>
        <ScrollArea
          scrollbarSize={4}
          {...scrollAreaProps}
          {...getStyles('resourcesDayViewScrollArea', {
            className: scrollAreaProps?.className,
            style: scrollAreaProps?.style,
          })}
          onScrollPositionChange={(position) => {
            scrollAreaProps?.onScrollPositionChange?.(position);
            setScrolled(position.y !== 0);
            setScrolledX(position.x !== 0);
          }}
          viewportRef={mergedViewportRef}
        >
          <div {...getStyles('resourcesDayViewInner')}>
            <Box {...getStyles('resourcesDayViewTimeLabelsRow')} mod={{ scrolled }}>
              <div
                key="corner"
                {...getStyles('resourcesDayViewCorner')}
                style={
                  hasGroups
                    ? {
                        flexBasis:
                          'calc(var(--resources-day-view-resource-label-width) + var(--resources-day-view-group-label-width))',
                        minWidth:
                          'calc(var(--resources-day-view-resource-label-width) + var(--resources-day-view-group-label-width))',
                      }
                    : undefined
                }
              >
                {getLabel('resources', labels)}
              </div>
              {timeLabels}
            </Box>

            {rows}

            {withCurrentTimeIndicator && (
              <CurrentTimeIndicator
                __staticSelector={__staticSelector}
                {...getIndicatorStylesApiProps({
                  currentTimeIndicator: getStyles('resourcesDayViewCurrentTimeIndicator', {
                    style: {
                      '--indicator-left-offset': `calc(var(--resources-day-view-resource-label-width)${hasGroups ? ' + var(--resources-day-view-group-label-width)' : ''} + var(--resources-day-view-slot-width) * ${(slots.length * timeIndicatorOffset) / 100})`,
                    } as React.CSSProperties,
                  }),
                  currentTimeIndicatorLine: getStyles('resourcesDayViewCurrentTimeIndicatorLine'),
                  currentTimeIndicatorThumb: getStyles('resourcesDayViewCurrentTimeIndicatorThumb'),
                  currentTimeIndicatorTimeBubble: getStyles(
                    'resourcesDayViewCurrentTimeIndicatorTimeBubble'
                  ),
                })}
                currentTimeFormat={getCurrentTimeFormat(slotLabelFormat)}
                withTimeBubble={withCurrentTimeBubble}
                withThumb={!withCurrentTimeBubble}
                locale={locale}
                startTime={startTime}
                endTime={endTime}
                getCurrentTime={() => now.toDate()}
              />
            )}
          </div>
        </ScrollArea>
        {slotLabels.elements}
      </Box>
    </Box>
  );

  const dragContextValue = useMemo<DragContextValue>(
    () => dragDrop.dragContextValue,
    [dragDrop.dragContextValue]
  );

  if (withEventsDragAndDrop) {
    return <DragContext.Provider value={dragContextValue}>{content}</DragContext.Provider>;
  }

  return content;
});

ResourcesDayView.displayName = '@mantine/schedule/ResourcesDayView';
ResourcesDayView.classes = classes;
ResourcesDayView.varsResolver = varsResolver;
