import dayjs from 'dayjs';
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  Box,
  BoxProps,
  DataAttributes,
  ElementProps,
  factory,
  Factory,
  MantineRadius,
  ScrollArea,
  ScrollAreaProps,
  StylesApiProps,
  useDirection,
  useMantineStylesTransform,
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
  DayOfWeek,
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
  getWeekDays,
  handleResourcesGridKeyDown,
  isAllDayEvent,
  nextWeek,
  previousWeek,
  ResourcesGridControlsRef,
  toDateString,
} from '../../utils';
import { getClippedEdges } from '../../utils/clip-event-to-day/clip-event-to-day';
import { getSlotLabelDate } from '../../utils/get-slot-label-date/get-slot-label-date';
import { resolveNow } from '../../utils/resolve-now/resolve-now';
import {
  getInlineTimeAxisEventStyle,
  getResourceSlotLabel,
  getSlotDateTimeLabels,
  scrollCellIntoInlineView,
  scrollCellToInlineStart,
} from '../../utils/resources-view-utils/resources-view-utils';
import { CurrentTimeIndicator } from '../CurrentTimeIndicator/CurrentTimeIndicator';
import { getCurrentTimeFormat } from '../CurrentTimeIndicator/get-current-time-format';
import { getIndicatorStylesApiProps } from '../CurrentTimeIndicator/get-indicator-styles-api-props';
import { DragContext, DragContextValue } from '../DragContext/DragContext';
import { MoreEvents, MoreEventsProps, MoreEventsStylesNames } from '../MoreEvents/MoreEvents';
import type { ResourcesMonthViewProps } from '../ResourcesMonthView/ResourcesMonthView';
import { ScheduleBackgroundEvent } from '../ScheduleBackgroundEvent';
import { RenderEvent, RenderEventBody, ScheduleEvent } from '../ScheduleEvent/ScheduleEvent';
import { CombinedScheduleHeaderStylesNames } from '../ScheduleHeader/ScheduleHeader';
import { ScheduleHeaderBase } from '../ScheduleHeader/ScheduleHeaderBase';
import { useSchedulePanel } from '../ScheduleHeader/use-schedule-panel';
import { ViewSelectProps } from '../ScheduleHeader/ViewSelect/ViewSelect';
import { getWeekLabel } from '../WeekView/get-week-label/get-week-label';
import {
  getResourcesWeekViewEvents,
  ResourcesWeekViewAllDayBar,
} from './get-resources-week-view-events/get-resources-week-view-events';
import { ResourcesWeekDayGrid, resourcesWeekDayGridClasses } from './ResourcesWeekDayGrid';
import { resourcesWeekViewVarsResolver } from './ResourcesWeekView.vars';
import { ResourcesWeekViewRow } from './ResourcesWeekViewRow';
import classes from './ResourcesWeekView.module.css';

export type ResourcesWeekViewStylesNames =
  | 'resourcesWeekView'
  | 'resourcesWeekViewRoot'
  | 'resourcesWeekViewInner'
  | 'resourcesWeekViewHeaderRows'
  | 'resourcesWeekViewHeaderContent'
  | 'resourcesWeekViewDayLabelsRow'
  | 'resourcesWeekViewDayLabel'
  | 'resourcesWeekViewDayLabelWeekday'
  | 'resourcesWeekViewCell'
  | 'resourcesWeekViewTimeLabelsRow'
  | 'resourcesWeekViewScrollArea'
  | 'resourcesWeekViewCorner'
  | 'resourcesWeekViewTimeLabel'
  | 'resourcesWeekViewResourceLabel'
  | 'resourcesWeekViewRow'
  | 'resourcesWeekViewRowSlot'
  | 'resourcesWeekViewRowSlots'
  | 'resourcesWeekViewBackgroundEvent'
  | 'resourcesWeekViewAllDayEvent'
  | 'resourcesWeekViewCurrentTimeIndicator'
  | 'resourcesWeekViewCurrentTimeIndicatorLine'
  | 'resourcesWeekViewCurrentTimeIndicatorThumb'
  | 'resourcesWeekViewCurrentTimeIndicatorTimeBubble'
  | 'resourcesWeekViewEventWrapper'
  | 'resourcesWeekViewDragPreview'
  | 'resourcesWeekViewResizeHandle'
  | 'resourcesWeekViewGroupColumn'
  | 'resourcesWeekViewGroupColumnEmpty'
  | MoreEventsStylesNames
  | CombinedScheduleHeaderStylesNames;

export type ResourcesWeekViewCssVariables = {
  resourcesWeekView:
    | '--resources-week-view-radius'
    | '--resources-week-view-slot-width'
    | '--resources-week-view-day-width'
    | '--resources-week-view-row-height'
    | '--resources-week-view-group-label-width'
    | '--resources-week-view-business-hours-bg'
    | '--resources-week-view-non-business-hours-bg';
};

export interface ResourcesWeekViewProps
  extends BoxProps, StylesApiProps<ResourcesWeekViewFactory>, ElementProps<'div'> {
  __staticSelector?: string;
  /** Event layout: time slots or one cell per day @default 'time' @category appearance */
  layout?: 'time' | 'days';

  /** Width of each day column in `layout="days"` @default 120px @category appearance */
  dayWidth?: React.CSSProperties['width'];

  /** Date to scroll to on initial render in `layout="days"`, in `YYYY-MM-DD` format @category appearance */
  startScrollDate?: string;

  /** Returns props for each day cell in `layout="days"` @category appearance */
  getDayProps?: ResourcesMonthViewProps['getDayProps'];

  /** Content displayed in each day cell above its events in `layout="days"` @category appearance */
  renderDay?: ResourcesMonthViewProps['renderDay'];

  /** Called when a day cell is clicked in `layout="days"` @category behavior */
  onDayClick?: ResourcesMonthViewProps['onDayClick'];

  /** @category state */
  date: Date | string;
  /** @category state */
  onDateChange?: (value: DateStringValue) => void;
  /** @category appearance */
  resources: ScheduleResourceData[];
  /** @category appearance */
  startTime?: string;
  /** @category appearance */
  endTime?: string;
  /** Number of minutes for each interval in the week view. Must divide evenly into an hour (e.g. `15`, `30`) or be a whole number of hours (e.g. `120`, `240`) @default 60 @category appearance */
  intervalMinutes?: number;
  /** Minimum on-screen size of an event along the time axis, in px. Prevents very short events from collapsing. Larger values make brief events easier to see but extend them past their real start time. @default 1 @category appearance */
  minEventSize?: number;
  /** @category appearance */
  slotLabelFormat?: DateLabelFormat;
  /** @category appearance */
  radius?: MantineRadius;
  /** Date and time to scroll to on initial render, in `YYYY-MM-DD HH:mm:ss` format @category appearance */
  startScrollDateTime?: string;
  scrollAreaProps?: Partial<ScrollAreaProps> & DataAttributes;
  /** @category appearance */
  locale?: string;
  /** @category appearance */
  withCurrentTimeIndicator?: boolean;
  /** @category appearance */
  withCurrentTimeBubble?: boolean;

  /** A function to get the current time, called on every tick. Can be used to display the current time indicator in a different timezone. @default () => dayjs() @category appearance */
  getCurrentTime?: () => AnyDateValue;

  /** @category appearance */
  withHeader?: boolean;
  /** @category state */
  onViewChange?: (view: ScheduleViewLevel) => void;
  previousControlProps?: React.ComponentProps<'button'> & DataAttributes;
  nextControlProps?: React.ComponentProps<'button'> & DataAttributes;
  todayControlProps?: React.ComponentProps<'button'> & DataAttributes;
  viewSelectProps?: Partial<ViewSelectProps> & DataAttributes;
  /** @category appearance */
  weekLabelFormat?: DateLabelFormat;
  /** @category appearance */
  renderWeekLabel?: (params: {
    weekStart: DateStringValue;
    weekEnd: DateStringValue;
  }) => React.ReactNode;
  /** @category appearance */
  events?: ScheduleEventData[];
  /** @category appearance */
  slotWidth?: React.CSSProperties['width'];
  /** @category appearance */
  rowHeight?: React.CSSProperties['height'];
  /** @category appearance */
  labels?: ScheduleLabelsOverride;
  /** @category appearance */
  highlightBusinessHours?: boolean;
  /** @category appearance */
  businessHours?: [string, string];
  /** @category appearance */
  renderEventBody?: RenderEventBody;
  /** @category appearance */
  renderEvent?: RenderEvent;
  /** @category appearance */
  renderResourceLabel?: (resource: ScheduleResourceData) => React.ReactNode;

  /** List of resource groups to display as a column to the left of resource labels @category appearance */
  groups?: ScheduleResourceGroup[];

  /** Function to customize group label rendering @category appearance */
  renderGroupLabel?: (group: ScheduleResourceGroup) => React.ReactNode;

  /** Width of the group label column @default 80px @category appearance */
  groupLabelWidth?: React.CSSProperties['width'];

  /** @category behavior */
  withEventsDragAndDrop?: boolean;
  /** @category behavior */
  onEventDrop?: (data: {
    eventId: string | number;
    newStart: DateTimeStringValue;
    newEnd: DateTimeStringValue;
    event: ScheduleEventData;
    resourceId?: string | number;
  }) => void;
  /** @category behavior */
  canDragEvent?: (event: ScheduleEventData) => boolean;
  /** Snap step for moving events in the time layout, in minutes. Must divide evenly into an hour (e.g. `15`, `30`) or be a whole number of hours. When not set, `intervalMinutes` is used. @default intervalMinutes @category behavior */
  eventDragInterval?: number;
  /** @category behavior */
  onEventDragStart?: (event: ScheduleEventData) => void;
  /** @category behavior */
  onEventDragEnd?: () => void;
  /** Called when a time slot is clicked in `layout="time"` @category behavior */
  onTimeSlotClick?: (data: {
    slotStart: DateTimeStringValue;
    slotEnd: DateTimeStringValue;
    nativeEvent: React.MouseEvent<HTMLButtonElement>;
    resourceId?: string | number;
  }) => void;
  /** @category behavior */
  onEventClick?: (event: ScheduleEventData, e: React.MouseEvent<HTMLButtonElement>) => void;
  /** If set, background events (`display: 'background'`) can be clicked and trigger `onEventClick` in the time layout. Combined with `withEventResize`, timed background events can also be resized by dragging their edges. @default false @category behavior */
  withInteractiveBackgroundEvents?: boolean;
  /** @category behavior */
  withDragSlotSelect?: boolean;
  /** @category behavior */
  onSlotDragEnd?: (data: {
    rangeStart: DateTimeStringValue;
    rangeEnd: DateTimeStringValue;
    resourceId?: string | number;
  }) => void;
  /** @category behavior */
  mode?: ScheduleMode;
  /** @category behavior */
  onExternalEventDrop?: (data: {
    dataTransfer: DataTransfer;
    dropDateTime: DateTimeStringValue;
    resourceId?: string | number;
  }) => void;

  /** If true, events can be resized by dragging their left/right edges. In `layout="days"`, resizing snaps to whole days. @default false @category behavior */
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

  /** Snap step for resizing events in the time layout, in minutes. Must divide evenly into an hour (e.g. `15`, `30`) or be a whole number of hours. When not set, `intervalMinutes` is used. @default intervalMinutes @category behavior */
  eventResizeInterval?: number;

  recurrenceExpansionLimit?: number;

  /** Maximum number of events visible per time slot or day cell before "+more" indicator shows. Minimum value is 1; the days layout also limits this value to 10. @default 2 @category appearance */
  maxEventsPerTimeSlot?: number;

  /** Props passed down to `MoreEvents` component */
  moreEventsProps?: Partial<MoreEventsProps>;

  /** @category appearance */
  firstDayOfWeek?: DayOfWeek;
  /** @category appearance */
  weekendDays?: DayOfWeek[];
  /** @category appearance */
  withWeekendDays?: boolean;
  /** @category appearance */
  weekdayFormat?: DateLabelFormat;
  /** @category appearance */
  highlightToday?: boolean;
}

export type ResourcesWeekViewFactory = Factory<{
  props: ResourcesWeekViewProps;
  ref: HTMLDivElement;
  stylesNames: ResourcesWeekViewStylesNames;
  vars: ResourcesWeekViewCssVariables;
}>;

const defaultProps = {
  __staticSelector: 'ResourcesWeekView',
  layout: 'time',
  startTime: '00:00:00',
  endTime: '23:59:59',
  slotLabelFormat: 'HH:mm',
  intervalMinutes: 60,
  minEventSize: 1,
  withHeader: true,
  weekLabelFormat: 'MMM D',
  weekdayFormat: 'ddd D',
  highlightBusinessHours: false,
  businessHours: ['09:00:00', '17:00:00'],
  withEventsDragAndDrop: false,
  withEventResize: false,
  withDragSlotSelect: false,
  withWeekendDays: true,
  withCurrentTimeBubble: true,
  highlightToday: true,
  mode: 'default',
  maxEventsPerTimeSlot: 2,
  withInteractiveBackgroundEvents: false,
} satisfies Partial<ResourcesWeekViewProps>;

const descriptionOverrides = [
  'role',
  'tabIndex',
  'title',
  'disabled',
  'data-disabled',
  'hidden',
  'inert',
  'hiddenFrom',
  'visibleFrom',
  'lightHidden',
  'darkHidden',
  'component',
  'renderRoot',
  'renderEvent',
  'renderEventBody',
  'children',
  'dangerouslySetInnerHTML',
];

function hasDescriptionOverrides(props?: React.HTMLAttributes<HTMLElement> | (() => unknown)) {
  if (!props || typeof props === 'function') {
    return !!props;
  }

  const display = 'display' in props ? props.display : undefined;
  return (
    display === 'none' ||
    (display !== null && typeof display === 'object' && Object.values(display).includes('none')) ||
    props.style?.display === 'none' ||
    props.style?.visibility === 'hidden' ||
    Object.keys(props).some((key) => key.startsWith('aria-') || descriptionOverrides.includes(key))
  );
}

function matchesSlotTime(value: Date | string, expected: string) {
  return typeof value === 'string' ? value === expected : dayjs(expected).isSame(value);
}

function ResourcesWeekTimeGrid(
  props: ReturnType<typeof useProps<ResourcesWeekViewProps, typeof defaultProps>>
) {
  const {
    layout,
    dayWidth,
    startScrollDate,
    getDayProps,
    renderDay,
    onDayClick,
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
    startScrollDateTime,
    scrollAreaProps,
    locale,
    withCurrentTimeIndicator: _withCurrentTimeIndicator,
    withCurrentTimeBubble,
    getCurrentTime,
    __staticSelector,
    withHeader,
    onViewChange,
    previousControlProps,
    nextControlProps,
    todayControlProps,
    viewSelectProps,
    weekLabelFormat,
    renderWeekLabel,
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
    withEventResize,
    onEventResize,
    canResizeEvent,
    canDropEvent,
    canDropExternalEvent,
    canResizeEventTo,
    preventEventOverlap,
    onEventPlacementRejected,
    eventResizeInterval,
    onTimeSlotClick,
    onEventClick,
    withInteractiveBackgroundEvents,
    withDragSlotSelect,
    onSlotDragEnd,
    mode,
    onExternalEventDrop,
    recurrenceExpansionLimit,
    maxEventsPerTimeSlot: _maxEventsPerTimeSlot,
    moreEventsProps,
    firstDayOfWeek,
    weekendDays,
    withWeekendDays,
    weekdayFormat,
    highlightToday,
    ...others
  } = props;

  const maxEventsPerTimeSlot =
    _maxEventsPerTimeSlot !== undefined ? Math.max(1, _maxEventsPerTimeSlot) : undefined;
  const panel = useSchedulePanel(props, attributes?.resourcesWeekViewRoot);

  const getStyles = useStyles<ResourcesWeekViewFactory>({
    name: __staticSelector,
    classes,
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    vars,
    varsResolver: resourcesWeekViewVarsResolver,
    attributes,
    rootSelector: 'resourcesWeekView',
  });

  const { resolvedClassNames, resolvedStyles } = useResolvedStylesApi<ResourcesWeekViewFactory>({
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

  const weekdays = useMemo(
    () =>
      getWeekDays({
        week: date,
        withWeekendDays,
        weekendDays: ctx.getWeekendDays(weekendDays),
        firstDayOfWeek: ctx.getFirstDayOfWeek(firstDayOfWeek),
      }),
    [date, withWeekendDays, weekendDays, firstDayOfWeek, ctx]
  );

  const resolvedLocale = ctx.getLocale(locale);
  const slotDateTimeLabels = useMemo(
    () => getSlotDateTimeLabels({ dates: weekdays, slots, locale: resolvedLocale }).flat(),
    [weekdays, slots, resolvedLocale]
  );
  const slotLabels = useResourceSlotLabels({
    resources: orderedResources,
    prefix: getLabel('resourceSlot', labels),
    dateTimeLabels: slotDateTimeLabels,
  });

  const totalSlotsPerDay = slots.length;

  const now = useNow(getCurrentTime);
  const isToday = weekdays.some((day) => dayjs(day).isSame(now, 'day'));
  const withCurrentTimeIndicator = _withCurrentTimeIndicator ?? isToday;
  const timeIndicatorOffset = getCurrentTimePosition({ startTime, endTime, intervalMinutes, now });
  const todayDayIndex = weekdays.findIndex((day) => dayjs(day).isSame(now, 'day'));

  type DropTargetSlot = { resourceId: string | number; slotIndex: number };

  const dragOffsetRef = useRef<{ offset: number; size: number }>({ offset: 0, size: 0 });

  const getExternalDropDateTime = useCallback(
    (target: DropTargetSlot) => {
      const dayIndex = Math.floor(target.slotIndex / totalSlotsPerDay);
      const slotInDay = target.slotIndex % totalSlotsPerDay;
      const slotDay = weekdays[dayIndex];

      if (!slotDay) {
        return null;
      }

      const slotDate = dayjs(slotDay).format('YYYY-MM-DD');
      const slotTime = slots[slotInDay].startTime;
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
    [slots, weekdays, totalSlotsPerDay, eventDragInterval, intervalMinutes, startTime, endTime]
  );

  const handleExternalDrop = useCallback(
    (e: React.DragEvent, target: DropTargetSlot) => {
      if (!onExternalEventDrop) {
        return;
      }

      const dropDateTime = getExternalDropDateTime(target);

      if (dropDateTime === null) {
        return;
      }

      onExternalEventDrop({
        dataTransfer: e.dataTransfer,
        dropDateTime,
        resourceId: target.resourceId,
      });
    },
    [onExternalEventDrop, getExternalDropDateTime]
  );

  const lastDropResourceId = useRef<string | number | undefined>(undefined);

  const getDropTimeForSlot = (target: DropTargetSlot, draggedEvent: ScheduleEventData) => {
    const dayIndex = Math.floor(target.slotIndex / totalSlotsPerDay);
    const slotInDay = target.slotIndex % totalSlotsPerDay;
    const slotTime = slots[slotInDay].startTime;
    const targetDay = weekdays[dayIndex] || weekdays[0];
    return calculateDropTime({
      draggedEvent,
      targetDate: targetDay,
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
        rangeStart: dayjs(weekdays[0]).startOf('day').toDate(),
        rangeEnd: dayjs(weekdays[weekdays.length - 1])
          .endOf('day')
          .toDate(),
        expansionLimit: recurrenceExpansionLimit,
      }),
    [events, weekdays, recurrenceExpansionLimit]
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
      const startDayIndex = Math.floor(startIndex / totalSlotsPerDay);
      const startSlotInDay = startIndex % totalSlotsPerDay;
      const endDayIndex = Math.floor(endIndex / totalSlotsPerDay);
      const endSlotInDay = endIndex % totalSlotsPerDay;
      const startDay = weekdays[startDayIndex];
      const endDay = weekdays[endDayIndex];
      if (startDay && endDay) {
        onSlotDragEnd({
          rangeStart: `${dayjs(startDay).format('YYYY-MM-DD')} ${slots[startSlotInDay].startTime}`,
          rangeEnd: `${dayjs(endDay).format('YYYY-MM-DD')} ${slots[endSlotInDay].endTime}`,
          resourceId: groupToResourceId.get(group) ?? group,
        });
      }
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
    day: string,
    slotTime: string,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (!onTimeSlotClick) {
      return;
    }
    const slotIndex = slots.findIndex((s) => s.startTime === slotTime);
    if (slotIndex === -1) {
      return;
    }
    const slot = slots[slotIndex];
    const dayStr = dayjs(day).format('YYYY-MM-DD');
    onTimeSlotClick({
      slotStart: `${dayStr} ${slot.startTime}`,
      slotEnd: `${dayStr} ${slot.endTime}`,
      nativeEvent: e,
      resourceId,
    });
  };

  const weekViewEvents = useMemo(
    () =>
      getResourcesWeekViewEvents({
        events: expandedEvents,
        resources,
        weekdays,
        startTime,
        endTime,
        intervalMinutes,
      }),
    [expandedEvents, resources, weekdays, startTime, endTime, intervalMinutes]
  );

  const dayLabelTexts = weekdays.map((day) =>
    formatDate({ date: day, locale: resolvedLocale, format: weekdayFormat })
  );
  const dayLabels = weekdays.map((day, index) => {
    const d = dayjs(day);
    const today = d.isSame(now, 'day') && highlightToday;
    const weekend = ctx.getWeekendDays(weekendDays).includes(d.day() as DayOfWeek);

    return (
      <Box
        key={day}
        {...getStyles('resourcesWeekViewDayLabel')}
        mod={{ today, weekend }}
        style={{ width: `calc(var(--resources-week-view-slot-width) * ${totalSlotsPerDay})` }}
      >
        {dayLabelTexts[index]}
      </Box>
    );
  });

  const timeLabels = weekdays.flatMap((day) =>
    slots.map((interval) => {
      const intervalTime = getSlotLabelDate(day, interval.startTime);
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
          key={`${day}-${interval.startTime}`}
          {...getStyles('resourcesWeekViewTimeLabel')}
          mod={{ 'hour-start': interval.isHourStart, ...labelBusinessHours.mod }}
          __vars={labelBusinessHours.vars}
        >
          {label}
        </Box>
      );
    })
  );

  const slotsRef: ResourcesGridControlsRef = useRef<HTMLButtonElement[][]>([]);
  const rowSlotsContainersRef = useRef<(HTMLDivElement | null)[]>([]);
  const viewportRef = useRef<HTMLDivElement>(null);
  const mergedViewportRef = useMergedRef(viewportRef, scrollAreaProps?.viewportRef);

  const firstSlotIndex = { resourceIndex: 0, slotIndex: 0 };

  const getStickyInlineSize = () =>
    viewportRef.current
      ?.querySelector(`.${classes.resourcesWeekViewCorner}`)
      ?.getBoundingClientRect().width ?? 0;

  useIsomorphicEffect(() => {
    if (!startScrollDateTime || !viewportRef.current) {
      return;
    }
    const parsed = dayjs(startScrollDateTime);
    const targetDayStr = parsed.format('YYYY-MM-DD 00:00:00');
    const targetTime = parsed.format('HH:mm:ss');
    const dayIndex = weekdays.indexOf(targetDayStr);
    if (dayIndex < 0) {
      return;
    }
    const slotInDay = slots.findIndex((s) => s.startTime >= targetTime);
    if (slotInDay < 0) {
      return;
    }
    const flatIndex = dayIndex * totalSlotsPerDay + slotInDay;
    const firstResourceSlots = slotsRef.current[0];
    if (!firstResourceSlots || firstResourceSlots.length === 0) {
      return;
    }
    const targetSlot = firstResourceSlots[flatIndex];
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

  const dayWidthPercent = 100 / weekdays.length;

  const interactiveBackgroundEvents = withInteractiveBackgroundEvents && mode !== 'static';
  const stylesTransform = useMantineStylesTransform();
  const eventDefaults = theme.components.ScheduleEvent?.defaultProps;
  const buttonDefaults = theme.components.UnstyledButton?.defaultProps;
  const withEventDescriptions =
    mode !== 'static' &&
    !renderEvent &&
    !renderEventBody &&
    !stylesTransform &&
    totalSlotsPerDay > 0 &&
    weekdayFormat === defaultProps.weekdayFormat &&
    dayLabelTexts.every((label, index) => label.trim() && dayLabelTexts.indexOf(label) === index);

  const canDescribeEvent = (event: ScheduleEventData, resourceId: ScheduleResourceData['id']) =>
    withEventDescriptions &&
    event.resourceId === resourceId &&
    typeof event.title === 'string' &&
    event.title.trim().length > 0;

  const hasEventOverrides = (...selectors: ResourcesWeekViewStylesNames[]) =>
    [
      eventDefaults,
      eventDefaults?.attributes?.event,
      eventDefaults?.attributes?.event?.attributes?.root,
      eventDefaults?.attributes?.eventInner,
      eventDefaults?.withResize && eventDefaults.attributes?.eventResizeHandle,
      buttonDefaults,
      buttonDefaults?.attributes?.root,
      getStyles('resourcesWeekViewRow'),
      getStyles('resourcesWeekViewRowSlots'),
      ...selectors.map((selector) => getStyles(selector)),
      getStyles('resourcesWeekViewHeaderRows'),
      getStyles('resourcesWeekViewHeaderContent'),
      getStyles('resourcesWeekViewDayLabelsRow'),
      getStyles('resourcesWeekViewDayLabel'),
    ].some(hasDescriptionOverrides);

  let hasBarOverrides: boolean | undefined;
  const getBarDescription = (
    { event, startDayIndex, endDayIndex }: ResourcesWeekViewAllDayBar,
    resourceId: ScheduleResourceData['id']
  ) => {
    if (startDayIndex >= endDayIndex || !canDescribeEvent(event, resourceId)) {
      return undefined;
    }

    const firstDay = dayjs(weekdays[startDayIndex]);
    const lastDay = firstDay.add(endDayIndex - startDayIndex, 'day');
    const nextDay = lastDay.add(1, 'day');
    const end = dayjs(event.end);
    if (
      firstDay.hour() !== 0 ||
      !firstDay.isSame(event.start) ||
      !lastDay.isSame(weekdays[endDayIndex]) ||
      nextDay.hour() !== 0 ||
      (!end.isSame(nextDay) && !end.isSame(nextDay.subtract(1, 'second')))
    ) {
      return undefined;
    }

    hasBarOverrides ??= hasEventOverrides('resourcesWeekViewAllDayEvent');
    return hasBarOverrides
      ? undefined
      : `${dayLabelTexts[startDayIndex]} – ${dayLabelTexts[endDayIndex]}`;
  };

  let hasSlotOverrides: boolean | undefined;
  const getSlotDescription = (
    event: DayPositionedEventData,
    resource: ScheduleResourceData,
    dayIndex: number,
    eventDate: string
  ) => {
    const { label } = resource;
    if (
      !canDescribeEvent(event, resource.id) ||
      renderResourceLabel ||
      renderGroupLabel ||
      slotLabelFormat !== defaultProps.slotLabelFormat ||
      minEventSize !== defaultProps.minEventSize ||
      event.recurringEventId !== undefined ||
      eventResize.resizingEventId === event.id ||
      dragDrop.dragContextValue.draggedEventId === event.id ||
      (typeof label !== 'string' && typeof label !== 'number') ||
      (typeof label === 'string' ? !label.trim() : !Number.isFinite(label))
    ) {
      return undefined;
    }

    const slotIndex = Math.round((event.position.top * totalSlotsPerDay) / 100);
    const slot = slots[slotIndex];
    if (
      !slot ||
      slots[slotIndex + 1]?.startTime !== slot.endTime ||
      !slot.startTime.endsWith(':00') ||
      slot.endTime >= '24:00:00' ||
      !matchesSlotTime(event.start, `${eventDate} ${slot.startTime}`) ||
      !matchesSlotTime(event.end, `${eventDate} ${slot.endTime}`)
    ) {
      return undefined;
    }

    const midnight = dayjs(eventDate);
    const lastInstant = midnight.add(1, 'day').subtract(1, 'millisecond');
    if (
      midnight.hour() !== 0 ||
      midnight.minute() !== 0 ||
      midnight.utcOffset() !== lastInstant.utcOffset()
    ) {
      return undefined;
    }

    hasSlotOverrides ??= hasEventOverrides(
      'resourcesWeekViewEventWrapper',
      'resourcesWeekViewResourceLabel',
      'resourcesWeekViewTimeLabelsRow',
      'resourcesWeekViewTimeLabel',
      'resourcesWeekViewRowSlot'
    );
    return hasSlotOverrides
      ? undefined
      : getResourceSlotLabel({
          prefix: undefined,
          resourceLabel: label,
          dateTimeLabel: slotDateTimeLabels[dayIndex * totalSlotsPerDay + slotIndex],
        });
  };

  const rows = orderedResources.map((resource, resourceIndex) => {
    const eventNodes: React.ReactNode[] = [];
    const resourceAllDayBars = weekViewEvents.allDayBars[resource.id] ?? [];
    const maxAllDayCount = resourceAllDayBars.reduce((max, bar) => Math.max(max, bar.row + 1), 0);

    weekdays.forEach((day, dayIndex) => {
      const dayEvents = weekViewEvents.byDay[day];
      if (!dayEvents) {
        return;
      }

      const dayOffsetPercent = (dayIndex / weekdays.length) * 100;

      const pushBackgroundEvent = (event: DayPositionedEventData, allDay: boolean) => {
        const backgroundEventDate = dayjs(day).format('YYYY-MM-DD');
        const clippedEdges = getClippedEdges(event, day);
        const isResizable =
          !allDay &&
          !(clippedEdges.start && clippedEdges.end) &&
          eventResize.isResizableEvent(event);
        const resizePosition = eventResize.getResizePosition(event.id, backgroundEventDate);
        const effectiveLeft = resizePosition ? resizePosition.left : event.position.top;
        const effectiveWidth = resizePosition ? resizePosition.width : event.position.height;

        eventNodes.push(
          <ScheduleBackgroundEvent<'start' | 'end'>
            key={`bg-${event.id}-${day}`}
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
            withResize={isResizable}
            isResizing={resizePosition !== null}
            activeResizeEdge={eventResize.resizingEdge}
            resizeAxis="horizontal"
            resizeHandleProps={getStyles('resourcesWeekViewResizeHandle')}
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
                        eventDate: backgroundEventDate,
                        dayIndex,
                        dayCount: weekdays.length,
                        pointerEvent: e,
                      });
                    }
                  }
                : undefined
            }
            mod={{ 'continues-before': clippedEdges.start, 'continues-after': clippedEdges.end }}
            {...getStyles('resourcesWeekViewBackgroundEvent', {
              style: {
                insetInlineStart: `${dayOffsetPercent + (effectiveLeft / 100) * dayWidthPercent}%`,
                width: `${(effectiveWidth / 100) * dayWidthPercent}%`,
                top: 0,
                height: '100%',
              },
            })}
          />
        );
      };

      for (const event of dayEvents.backgroundTimedEvents[resource.id] || []) {
        pushBackgroundEvent(event, false);
      }

      for (const event of dayEvents.backgroundAllDayEvents[resource.id] || []) {
        pushBackgroundEvent(event, true);
      }

      const allRegularEvents = (dayEvents.regularEvents[resource.id] || []).filter(
        (event) => !isAllDayEvent({ event, date: day })
      );

      const visibleEvents =
        maxEventsPerTimeSlot !== undefined
          ? allRegularEvents.filter((event) => event.position.column < maxEventsPerTimeSlot)
          : allRegularEvents;

      for (const event of visibleEvents) {
        const isDraggable = dragDrop.isDraggableEvent(event);
        const isResizable = eventResize.isResizableEvent(event);
        const resizePosition = eventResize.getResizePosition(event.id);
        const isThisEventResizing = resizePosition !== null;
        const activeEdge =
          isThisEventResizing && eventResize.resizingEdge ? eventResize.resizingEdge : null;

        const effectiveTop = resizePosition ? resizePosition.left : event.position.top;
        const effectiveHeight = resizePosition ? resizePosition.width : event.position.height;
        const eventLeft = dayOffsetPercent + (effectiveTop / 100) * dayWidthPercent;
        const eventWidth = (effectiveHeight / 100) * dayWidthPercent;

        const eventColors = isResizable
          ? theme.variantColorResolver({
              color: event.color || theme.primaryColor,
              theme,
              variant: event.variant || 'light',
              autoContrast: true,
            })
          : null;

        const adjustPosition =
          maxEventsPerTimeSlot !== undefined && event.position.overlaps > maxEventsPerTimeSlot;

        const eventDate = dayjs(day).format('YYYY-MM-DD');

        eventNodes.push(
          <Box
            key={`${event.id}-${day}`}
            {...getStyles('resourcesWeekViewEventWrapper')}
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
              aria-description={getSlotDescription(event, resource, dayIndex, eventDate)}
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
                <div
                  {...getStyles('resourcesWeekViewResizeHandle')}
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
                        eventDate,
                        dayIndex,
                        dayCount: weekdays.length,
                        pointerEvent: e,
                      });
                    }
                  }}
                />
                <div
                  {...getStyles('resourcesWeekViewResizeHandle')}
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
                        eventDate,
                        dayIndex,
                        dayCount: weekdays.length,
                        pointerEvent: e,
                      });
                    }
                  }}
                />
              </>
            )}
          </Box>
        );
      }

      if (maxEventsPerTimeSlot !== undefined) {
        const clusters = getOverlapClusters(allRegularEvents);
        for (const cluster of clusters) {
          const hiddenCount = cluster.filter(
            (e) => e.position.column >= maxEventsPerTimeSlot
          ).length;

          if (hiddenCount > 0 && mode !== 'static') {
            const leftPercent =
              dayOffsetPercent +
              (Math.min(...cluster.map((e) => e.position.top)) / 100) * dayWidthPercent;
            const rightPercent =
              dayOffsetPercent +
              (Math.max(...cluster.map((e) => e.position.top + e.position.height)) / 100) *
                dayWidthPercent;

            eventNodes.push(
              <MoreEvents
                key={`more-${resource.id}-${day}-${cluster[0].id}`}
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
          }
        }
      }
    });

    const stickyLabelOffset = hasGroups
      ? 'calc(var(--resources-week-view-group-label-width) + var(--resources-week-view-resource-label-width) + 5px)'
      : 'calc(var(--resources-week-view-resource-label-width) + 5px)';

    resourceAllDayBars.forEach((bar) => {
      const leftPercent = bar.startDayIndex * dayWidthPercent;
      const widthPercent = (bar.endDayIndex - bar.startDayIndex + 1) * dayWidthPercent;

      eventNodes.push(
        <div
          key={`all-day-${bar.event.id}-${bar.startDayIndex}`}
          {...getStyles('resourcesWeekViewAllDayEvent', {
            style: {
              insetInlineStart: `calc(${leftPercent}% + 1px)`,
              width: `calc(${widthPercent}% - 2px)`,
              top: `calc(${bar.row} * (var(--resources-week-view-all-day-height) + 2px) + 2px)`,
            },
          })}
        >
          <ScheduleEvent
            event={bar.event}
            aria-description={getBarDescription(bar, resource.id)}
            autoSize
            nowrap
            renderEventBody={(barEvent) => (
              <span
                style={{
                  position: 'sticky',
                  insetInlineStart: stickyLabelOffset,
                  display: 'inline-block',
                  maxWidth: '100%',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {renderEventBody ? renderEventBody(barEvent) : barEvent.title}
              </span>
            )}
            renderEvent={renderEvent}
            radius={radius}
            mode={mode}
            onClick={onEventClick ? (e) => onEventClick(bar.event, e) : undefined}
            style={{ width: '100%', height: '100%', overflow: 'visible' }}
            styles={{
              eventInner: {
                display: 'block',
                overflow: 'visible',
                lineHeight: 'var(--resources-week-view-all-day-height)',
              },
            }}
          />
        </div>
      );
    });

    return (
      <ResourcesWeekViewRow
        key={resource.id}
        slotLabels={slotLabels.rows[resourceIndex]}
        resource={resource}
        intervalMinutes={intervalMinutes}
        resourceIndex={resourceIndex}
        weekdays={weekdays}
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
        allDayCount={maxAllDayCount}
      >
        {eventNodes}
        {dragDrop.dragPreview?.target.resourceId === resource.id &&
          dragDrop.dragContextValue.draggedEvent && (
            <Box
              mod={{ invalid: !dragDrop.dropValid }}
              {...getStyles('resourcesWeekViewDragPreview', {
                style: (() => {
                  const previewDayIndex = Math.floor(
                    dragDrop.dragPreview.target.slotIndex / totalSlotsPerDay
                  );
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
                  const dayOffsetPercent = (previewDayIndex / weekdays.length) * 100;
                  const eventLeft = dayOffsetPercent + (top / 100) * dayWidthPercent;
                  const eventWidth = (height / 100) * dayWidthPercent;
                  return {
                    position: 'absolute',
                    insetBlockStart: 0,
                    insetBlockEnd: 0,
                    ...getInlineTimeAxisEventStyle({ start: eventLeft, span: eventWidth }),
                  };
                })(),
              })}
            />
          )}
      </ResourcesWeekViewRow>
    );
  });

  const headerLabel = getWeekLabel({
    weekdays,
    locale: ctx.getLocale(locale),
    weekLabelFormat: weekLabelFormat!,
    renderWeekLabel,
  });

  const indicatorLeftPercent =
    todayDayIndex >= 0 ? ((todayDayIndex + timeIndicatorOffset / 100) / weekdays.length) * 100 : 0;

  const content = (
    <Box
      data-layout="time"
      {...getStyles('resourcesWeekView')}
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
          view="week"
          navigationHandlers={{
            previous: () => previousWeek(date, ctx.getFirstDayOfWeek(firstDayOfWeek)),
            next: () => nextWeek(date, ctx.getFirstDayOfWeek(firstDayOfWeek)),
            today: () => toDateString(resolveNow(getCurrentTime)),
          }}
          control={{
            miw: 180,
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

      <Box {...getStyles('resourcesWeekViewRoot')} {...panel.props}>
        <ScrollArea
          scrollbarSize={4}
          {...scrollAreaProps}
          {...getStyles('resourcesWeekViewScrollArea', {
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
          <div {...getStyles('resourcesWeekViewInner')}>
            <div {...getStyles('resourcesWeekViewHeaderRows')}>
              <div
                key="corner"
                {...getStyles('resourcesWeekViewCorner')}
                style={
                  hasGroups
                    ? {
                        flexBasis:
                          'calc(var(--resources-week-view-resource-label-width) + var(--resources-week-view-group-label-width))',
                        minWidth:
                          'calc(var(--resources-week-view-resource-label-width) + var(--resources-week-view-group-label-width))',
                      }
                    : undefined
                }
              >
                {getLabel('resources', labels)}
              </div>
              <div {...getStyles('resourcesWeekViewHeaderContent')}>
                <div {...getStyles('resourcesWeekViewDayLabelsRow')}>{dayLabels}</div>
                <Box {...getStyles('resourcesWeekViewTimeLabelsRow')} mod={{ scrolled }}>
                  {timeLabels}
                </Box>
              </div>
            </div>

            {rows}

            {withCurrentTimeIndicator && todayDayIndex >= 0 && (
              <CurrentTimeIndicator
                __staticSelector={__staticSelector}
                {...getIndicatorStylesApiProps({
                  currentTimeIndicator: getStyles('resourcesWeekViewCurrentTimeIndicator', {
                    style: {
                      '--indicator-left-offset': `calc(var(--resources-week-view-resource-label-width)${hasGroups ? ' + var(--resources-week-view-group-label-width)' : ''} + var(--resources-week-view-slot-width) * ${(weekdays.length * totalSlotsPerDay * indicatorLeftPercent) / 100})`,
                    } as React.CSSProperties,
                  }),
                  currentTimeIndicatorLine: getStyles('resourcesWeekViewCurrentTimeIndicatorLine'),
                  currentTimeIndicatorThumb: getStyles(
                    'resourcesWeekViewCurrentTimeIndicatorThumb'
                  ),
                  currentTimeIndicatorTimeBubble: getStyles(
                    'resourcesWeekViewCurrentTimeIndicatorTimeBubble'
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
}

export const ResourcesWeekView = factory<ResourcesWeekViewFactory>((_props) => {
  const props = useProps('ResourcesWeekView', defaultProps, _props);

  if (!dayjs(props.date).isValid()) {
    return null;
  }

  if (props.layout === 'days') {
    return <ResourcesWeekDayGrid {...props} />;
  }

  return <ResourcesWeekTimeGrid {...props} />;
});

ResourcesWeekView.displayName = '@mantine/schedule/ResourcesWeekView';
ResourcesWeekView.classes = { ...resourcesWeekDayGridClasses, ...classes };
ResourcesWeekView.varsResolver = resourcesWeekViewVarsResolver;
