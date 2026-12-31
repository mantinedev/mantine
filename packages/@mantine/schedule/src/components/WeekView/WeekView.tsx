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
  ScrollAreaAutosizeProps,
  StylesApiProps,
  UnstyledButton,
  useDirection,
  useProps,
  useResolvedStylesApi,
  useStyles,
} from '@mantine/core';
import { useDatesContext } from '@mantine/dates';
import { useIsomorphicEffect, useMergedRef } from '@mantine/hooks';
import { useAutoScrollOnDrag } from '../../hooks/use-auto-scroll-on-drag';
import { useDragDropHandlers } from '../../hooks/use-drag-drop-handlers';
import { useDragState } from '../../hooks/use-drag-state';
import { useEventResize } from '../../hooks/use-event-resize';
import { useSlotDragSelect } from '../../hooks/use-slot-drag-select';
import { getLabel, ScheduleLabelsOverride } from '../../labels';
import {
  AnyDateValue,
  DateLabelFormat,
  DateStringValue,
  DateTimeStringValue,
  DayOfWeek,
  PreventEventOverlap,
  ScheduleCanDropEventData,
  ScheduleCanDropExternalEventData,
  ScheduleCanResizeEventToData,
  ScheduleEventData,
  ScheduleEventOverlapMode,
  ScheduleEventPlacementRejectedData,
  ScheduleMode,
  ScheduleViewLevel,
} from '../../types';
import {
  BusinessHoursValue,
  calculateDropTime,
  calculateMonthDropDate,
  clampIntervalMinutes,
  expandRecurringEvents,
  formatDate,
  getBusinessHoursState,
  getDayPosition,
  getDayTimeIntervals,
  getTimeAxisEventStyle,
  getWeekDays,
  getWeekNumber,
  isAllDayEvent,
  nextWeek,
  previousWeek,
  toDateString,
} from '../../utils';
import { getClippedEdges } from '../../utils/clip-event-to-day/clip-event-to-day';
import { getLogicalArrowKey } from '../../utils/get-logical-arrow-key/get-logical-arrow-key';
import { resolveNow } from '../../utils/resolve-now/resolve-now';
import { AgendaView, AgendaViewStylesNames } from '../AgendaView/AgendaView';
import {
  CurrentTimeIndicator,
  CurrentTimeIndicatorStylesNames,
} from '../CurrentTimeIndicator/CurrentTimeIndicator';
import { getCurrentTimeFormat } from '../CurrentTimeIndicator/get-current-time-format';
import { DragContext, DragContextValue } from '../DragContext/DragContext';
import { ScheduleBackgroundEvent } from '../ScheduleBackgroundEvent';
import { RenderEvent, RenderEventBody, ScheduleEvent } from '../ScheduleEvent/ScheduleEvent';
import { useAllDayEventDescription } from '../ScheduleEvent/use-all-day-event-description';
import { useTimeGridLabels } from '../ScheduleEvent/use-time-grid-labels';
import { CombinedScheduleHeaderStylesNames } from '../ScheduleHeader/ScheduleHeader';
import { ScheduleHeaderBase } from '../ScheduleHeader/ScheduleHeaderBase';
import { useSchedulePanel } from '../ScheduleHeader/use-schedule-panel';
import { ViewSelectProps } from '../ScheduleHeader/ViewSelect/ViewSelect';
import { getWeekLabel } from './get-week-label/get-week-label';
import { getWeekViewEvents } from './get-week-view-events/get-week-view-events';
import { handleWeekViewKeyDown, WeekViewControlsRef } from './handle-week-view-key-down';
import { WeekViewDay } from './WeekViewDay';
import classes from './WeekView.module.css';

export type WeekViewStylesNames =
  | 'weekView'
  | 'weekViewRoot'
  | 'weekViewHeader'
  | 'weekViewInner'
  | 'weekViewAllDaySlotsEvents'
  | 'weekViewAllDaySlots'
  | 'weekViewAllDaySlotsList'
  | 'weekViewAllDaySlot'
  | 'weekViewAllDaySlotsLabel'
  | 'weekViewScrollArea'
  | 'weekViewCorner'
  | 'weekViewSlotLabels'
  | 'weekViewSlotLabel'
  | 'weekViewDayLabel'
  | 'weekViewDayWeekday'
  | 'weekViewDay'
  | 'weekViewDayNumber'
  | 'weekViewDaySlot'
  | 'weekViewDaySlots'
  | 'weekViewWeekLabel'
  | 'weekViewWeekNumber'
  | 'weekViewBackgroundEvent'
  | 'weekViewBackgroundEventResizeHandle'
  | 'weekViewDragPreview'
  | CurrentTimeIndicatorStylesNames
  | CombinedScheduleHeaderStylesNames
  | AgendaViewStylesNames;

export type WeekViewCssVariables = {
  weekView:
    | '--week-view-radius'
    | '--week-view-slot-height'
    | '--week-view-all-day-slots-height'
    | '--week-view-business-hours-bg'
    | '--week-view-non-business-hours-bg';
};

export interface WeekViewProps
  extends BoxProps, StylesApiProps<WeekViewFactory>, ElementProps<'div'> {
  __staticSelector?: string;

  /** Week to display, Date object or date string in `YYYY-MM-DD` format @category state */
  date: Date | string;

  /** Called with the new date value when a date is selected @category state */
  onDateChange?: (value: DateStringValue) => void;

  /** Start time for the day view, in `HH:mm:ss` format @default 00:00:00 @category appearance */
  startTime?: string;

  /** End time for the day view, in `HH:mm:ss` format @default 23:59:59 @category appearance */
  endTime?: string;

  /** Number of minutes for each interval in the day view. Must divide evenly into an hour (e.g. `15`, `30`) or be a whole number of hours (e.g. `120`, `240`) @default 60 @category appearance */
  intervalMinutes?: number;

  /** If set, grid lines are displayed for intervals smaller than one hour, for example 15 and 30 minutes intervals @default true @category appearance */
  withSubHourGridLines?: boolean;

  /** Dayjs format for slot labels or a callback function that returns formatted value @default HH:mm @category appearance */
  slotLabelFormat?: DateLabelFormat;

  /** Interval between time labels in minutes. Must be a multiple of `intervalMinutes` that divides evenly into an hour (e.g. `15`, `30`) or is a whole number of hours. Values that do not satisfy these rules are rounded up to the nearest valid value, `60` is used for invalid values. @default 60 @category appearance */
  slotLabelInterval?: number;

  /** Number 0-6, where 0 – Sunday and 6 – Saturday. @default 1 – Monday @category appearance */
  firstDayOfWeek?: DayOfWeek;

  /** `dayjs` format for weekdays names. @default 'ddd' @category appearance */
  weekdayFormat?: DateLabelFormat;

  /** Indices of weekend days, 0-6, where 0 is Sunday and 6 is Saturday. The default value is defined by `DatesProvider`. @category appearance */
  weekendDays?: DayOfWeek[];

  /** If set to false, weekend days are hidden @default true @category appearance */
  withWeekendDays?: boolean;

  /** Determines how events that overlap in time are laid out: `columns` splits the available width between them, `cascade` indents each event and stacks it over the previous one @default 'columns' @category appearance */
  eventOverlapMode?: ScheduleEventOverlapMode;

  /** Time in ms the pointer must rest on an event before it is raised above the events covering it, only used with `eventOverlapMode="cascade"` @default 600 @category behavior */
  eventOverlapRaiseDelay?: number;

  /** If set to true, highlights today in the weekday row @default true @category appearance */
  highlightToday?: boolean;

  /** Key of `theme.radius` or any valid CSS value to set `border-radius` @default theme.defaultRadius @category appearance */
  radius?: MantineRadius;

  /** Props passed down to the `ScrollArea.Autosize` component */
  scrollAreaProps?: ScrollAreaAutosizeProps & DataAttributes;

  /** Locale passed down to dayjs, overrides value defined on `DatesProvider` @category appearance */
  locale?: string;

  /** If set, the week number is displayed at the top left corner @default true @category appearance */
  withWeekNumber?: boolean;

  /** If set, displays a line indicating the current time @default true @category appearance */
  withCurrentTimeIndicator?: boolean;

  /** If set, the time indicator displays the current time in the bubble @default true @category appearance */
  withCurrentTimeBubble?: boolean;

  /** If set, displays the current time indicator on the same day of week even when viewing a different week @default false @category appearance */
  forceCurrentTimeIndicator?: boolean;

  /** A function to get the current time, called on every tick. Can be used to display the current time indicator in a different timezone. @default () => dayjs() @category appearance */
  getCurrentTime?: () => AnyDateValue;

  /** If set, displays all-day slots at the top of the view @default true @category appearance */
  withAllDaySlots?: boolean;

  /** If set, the header is displayed @default true @category appearance */
  withHeader?: boolean;

  /** Called when view level select button is clicked @category state */
  onViewChange?: (view: ScheduleViewLevel) => void;

  /** Props passed to previous week control */
  previousControlProps?: React.ComponentProps<'button'> & DataAttributes;

  /** Props passed to next week control */
  nextControlProps?: React.ComponentProps<'button'> & DataAttributes;

  /** Props passed to today control */
  todayControlProps?: React.ComponentProps<'button'> & DataAttributes;

  /** Props passed to view level select */
  viewSelectProps?: Partial<ViewSelectProps> & DataAttributes;

  /** Format for week label, the year is appended unless the format includes it @default 'MMM D' @category appearance */
  weekLabelFormat?: DateLabelFormat;

  /** List of events to display in the week view @category appearance */
  events?: ScheduleEventData[];

  /** Height of 1hr slot @default 64px @category appearance */
  slotHeight?: React.CSSProperties['height'];

  /** Height of all-day slot @default 48px @category appearance */
  allDaySlotHeight?: React.CSSProperties['height'];

  /** Labels override @category appearance */
  labels?: ScheduleLabelsOverride;

  /** If set to true, highlights business hours with white background @default false @category appearance */
  highlightBusinessHours?: boolean;

  /** Business hours range in `HH:mm:ss` format shared across all days, or a per-day record keyed by day of the week (`0` – Sunday, `6` – Saturday) for day-specific ranges. Set a day to `null` to mark it as fully outside business hours. @default ['09:00:00', '17:00:00'] @category appearance */
  businessHours?: BusinessHoursValue;

  /** Function to customize event body, `event` object is passed as first argument @category appearance */
  renderEventBody?: RenderEventBody;

  /** Function to fully customize event rendering, receives all props that would be passed to the root element including children @category appearance */
  renderEvent?: RenderEvent;

  /** If true, events can be dragged and dropped @default false @category behavior */
  withEventsDragAndDrop?: boolean;

  /** Called when event is dropped at new time @category behavior */
  onEventDrop?: (data: {
    eventId: string | number;
    newStart: DateTimeStringValue;
    newEnd: DateTimeStringValue;
    event: ScheduleEventData;
  }) => void;

  /** Function to determine if event can be dragged @category behavior */
  canDragEvent?: (event: ScheduleEventData) => boolean;

  /** Snap step for moving events by drag and drop, in minutes. Must divide evenly into an hour (e.g. `15`, `30`) or be a whole number of hours. When not set, `intervalMinutes` is used. @default intervalMinutes @category behavior */
  eventDragInterval?: number;

  /** Called when any event drag starts @category behavior */
  onEventDragStart?: (event: ScheduleEventData) => void;

  /** Called when any event drag ends @category behavior */
  onEventDragEnd?: () => void;

  /** Called when time slot is clicked @category behavior */
  onTimeSlotClick?: (data: {
    slotStart: DateTimeStringValue;
    slotEnd: DateTimeStringValue;
    nativeEvent: React.MouseEvent<HTMLButtonElement>;
  }) => void;

  /** Called when all-day slot is clicked @category behavior */
  onAllDaySlotClick?: (day: DateStringValue, event: React.MouseEvent<HTMLButtonElement>) => void;

  /** Called when event is clicked @category behavior */
  onEventClick?: (event: ScheduleEventData, e: React.MouseEvent<HTMLButtonElement>) => void;

  /** If set, background events (`display: 'background'`) can be clicked and trigger `onEventClick`. Combined with `withEventResize`, timed background events can also be resized by dragging their edges. @default false @category behavior */
  withInteractiveBackgroundEvents?: boolean;

  /** If set, enables drag-to-select time slot ranges @default false @category behavior */
  withDragSlotSelect?: boolean;

  /** Called when a time slot range is selected by dragging @category behavior */
  onSlotDragEnd?: (rangeStart: DateTimeStringValue, rangeEnd: DateTimeStringValue) => void;

  /** Interaction mode: 'default' allows all interactions, 'static' disables event interactions @default default @category behavior */
  mode?: ScheduleMode;

  /** Time to scroll to on initial render, in `HH:mm:ss` format @category appearance */
  startScrollTime?: string;

  /** Function to customize week label in the header @category appearance */
  renderWeekLabel?: (params: {
    weekStart: DateStringValue;
    weekEnd: DateStringValue;
  }) => React.ReactNode;

  /** Called when an external item is dropped onto the schedule. Receives the `DataTransfer` object and the drop target datetime. @category behavior */
  onExternalEventDrop?: (dataTransfer: DataTransfer, dropDateTime: DateTimeStringValue) => void;

  /** If true, events can be resized by dragging their edges @default false @category behavior */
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

  /** Function to get additional props for each time slot. Receives slot start and end datetime strings. Returned props are spread onto the slot element. Event handlers returned by this function are composed with internal handlers (e.g. onClick) rather than overriding them. */
  getTimeSlotProps?: (data: {
    start: DateTimeStringValue;
    end: DateTimeStringValue;
  }) => Record<string, any> | undefined;

  /** If set, displays an Agenda button in the header that opens an agenda list view @default false @category appearance */
  withAgenda?: boolean;

  /** Format of event start and end time in the agenda displayed with `withAgenda` @default 'HH:mm' @category appearance */
  eventTimeFormat?: DateLabelFormat;
}

export type WeekViewFactory = Factory<{
  props: WeekViewProps;
  ref: HTMLDivElement;
  stylesNames: WeekViewStylesNames;
  vars: WeekViewCssVariables;
}>;

const defaultProps = {
  __staticSelector: 'WeekView',
  withWeekendDays: true,
  withCurrentTimeIndicator: true,
  startTime: '00:00:00',
  endTime: '23:59:59',
  slotLabelFormat: 'HH:mm',
  slotLabelInterval: 60,
  intervalMinutes: 60,
  withSubHourGridLines: true,
  weekdayFormat: 'ddd',
  withWeekNumber: true,
  withCurrentTimeBubble: true,
  withAllDaySlots: true,
  withHeader: true,
  weekLabelFormat: 'MMM D',
  highlightBusinessHours: false,
  businessHours: ['09:00:00', '17:00:00'],
  withEventsDragAndDrop: false,
  withDragSlotSelect: false,
  withEventResize: false,
  mode: 'default',
  withInteractiveBackgroundEvents: false,
  eventOverlapMode: 'columns',
  eventOverlapRaiseDelay: 600,
  highlightToday: true,
} satisfies Partial<WeekViewProps>;

const varsResolver = createVarsResolver<WeekViewFactory>(
  (_theme, { radius, allDaySlotHeight, slotHeight }) => ({
    weekView: {
      '--week-view-radius': radius !== undefined ? getRadius(radius) : undefined,
      '--week-view-all-day-slots-height': rem(allDaySlotHeight),
      '--week-view-slot-height': rem(slotHeight),
      '--week-view-business-hours-bg': undefined,
      '--week-view-non-business-hours-bg': undefined,
    },
  })
);

function WeekTimeGrid(props: ReturnType<typeof useProps<WeekViewProps, typeof defaultProps>>) {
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
    intervalMinutes,
    withSubHourGridLines,
    slotLabelFormat,
    slotLabelInterval,
    withWeekendDays,
    eventOverlapMode,
    eventOverlapRaiseDelay,
    weekendDays,
    firstDayOfWeek,
    weekdayFormat,
    radius,
    highlightToday,
    withCurrentTimeIndicator,
    forceCurrentTimeIndicator,
    getCurrentTime,
    scrollAreaProps,
    locale,
    withWeekNumber,
    withCurrentTimeBubble,
    withAllDaySlots,
    __staticSelector,
    withHeader,
    onViewChange,
    previousControlProps,
    nextControlProps,
    todayControlProps,
    viewSelectProps,
    weekLabelFormat,
    events,
    allDaySlotHeight,
    slotHeight,
    labels,
    highlightBusinessHours,
    businessHours,
    renderEventBody,
    renderEvent,
    withEventsDragAndDrop,
    onEventDrop,
    canDragEvent,
    eventDragInterval,
    onEventDragStart,
    onEventDragEnd,
    onTimeSlotClick,
    onAllDaySlotClick,
    onEventClick,
    withInteractiveBackgroundEvents,
    withDragSlotSelect,
    onSlotDragEnd,
    mode,
    startScrollTime,
    renderWeekLabel,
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
    getTimeSlotProps,
    withAgenda,
    eventTimeFormat,
    ...others
  } = props;

  const [agendaOpen, setAgendaOpen] = useState(false);
  const panel = useSchedulePanel(props, attributes?.weekViewRoot, agendaOpen);

  const { dir } = useDirection();

  const getStyles = useStyles<WeekViewFactory>({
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
    rootSelector: 'weekView',
  });

  const { resolvedClassNames, resolvedStyles } = useResolvedStylesApi<WeekViewFactory>({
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

  const [scrolled, setScrolled] = useState(false);
  const ctx = useDatesContext();
  const slots = getDayTimeIntervals({
    startTime,
    endTime,
    intervalMinutes,
    labelIntervalMinutes: slotLabelInterval,
  });

  const weekdays = getWeekDays({
    week: date,
    withWeekendDays,
    weekendDays: ctx.getWeekendDays(weekendDays),
    firstDayOfWeek: ctx.getFirstDayOfWeek(firstDayOfWeek),
  });

  const weekStartDay = dayjs(weekdays[0]).format('YYYY-MM-DD');
  const weekEndDay = dayjs(weekdays[weekdays.length - 1]).format('YYYY-MM-DD');
  const expandedEvents = useMemo(
    () =>
      expandRecurringEvents({
        events,
        rangeStart: dayjs(weekStartDay).startOf('day').toDate(),
        rangeEnd: dayjs(weekEndDay).endOf('day').toDate(),
        expansionLimit: recurrenceExpansionLimit,
      }),
    [events, weekStartDay, weekEndDay, recurrenceExpansionLimit]
  );
  const viewportRef = useRef<HTMLDivElement>(null);

  useAutoScrollOnDrag({
    viewportRef,
    enabled: (withEventsDragAndDrop || !!onExternalEventDrop) && mode !== 'static',
  });

  type DropTargetSlot = { day: string; slotIndex: number };

  const dragOffsetRef = useRef<{ offset: number; size: number }>({ offset: 0, size: 0 });

  const getDropTimeForSlot = (target: DropTargetSlot, draggedEvent: ScheduleEventData) => {
    const slotTime = slots[target.slotIndex].startTime;
    return calculateDropTime({
      draggedEvent,
      targetDate: target.day,
      targetSlotTime: slotTime,
      intervalMinutes,
      dragIntervalMinutes: eventDragInterval,
      slotOffset: eventDragInterval == null ? undefined : dragOffsetRef.current.offset,
      slotSize: eventDragInterval == null ? undefined : dragOffsetRef.current.size,
      startTime,
      endTime,
    });
  };

  const getExternalDropDateTime = useCallback(
    (target: DropTargetSlot) => {
      const slotDate = dayjs(target.day).format('YYYY-MM-DD');
      const slotTime = slots[target.slotIndex].startTime;
      const slotStart = `${slotDate} ${slotTime}`;

      if (eventDragInterval == null) {
        return slotStart;
      }

      const { start } = calculateDropTime({
        draggedEvent: { start: slotStart, end: slotStart } as ScheduleEventData,
        targetDate: target.day,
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
    [slots, eventDragInterval, intervalMinutes, startTime, endTime]
  );

  const handleExternalDrop = useCallback(
    (e: React.DragEvent, target: DropTargetSlot) => {
      if (!onExternalEventDrop) {
        return;
      }
      onExternalEventDrop(e.dataTransfer, getExternalDropDateTime(target));
    },
    [onExternalEventDrop, getExternalDropDateTime]
  );

  const getExternalAllDayDropDateTime = useCallback(
    (day: string) => `${dayjs(day).format('YYYY-MM-DD')} 00:00:00`,
    []
  );

  const handleExternalAllDayDrop = useCallback(
    (e: React.DragEvent, day: string) => {
      if (!onExternalEventDrop) {
        return;
      }
      onExternalEventDrop(e.dataTransfer, getExternalAllDayDropDateTime(day));
    },
    [onExternalEventDrop, getExternalAllDayDropDateTime]
  );

  const sharedDragState = useDragState();

  const dragDrop = useDragDropHandlers<DropTargetSlot>({
    enabled: withEventsDragAndDrop,
    mode,
    onEventDrop,
    canDragEvent,
    onEventDragStart,
    onEventDragEnd,
    calculateDropTarget: getDropTimeForSlot,
    onExternalDrop: onExternalEventDrop ? handleExternalDrop : undefined,
    events: expandedEvents,
    preventEventOverlap,
    canDropEvent,
    canDropExternalEvent,
    onEventPlacementRejected,
    getExternalDropDateTime,
    dragState: sharedDragState,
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
      dragDrop.dragPreview?.target.day !== target.day
    ) {
      dragDrop.setDragPreview({
        start: newStart,
        end: dayjs(end).format('YYYY-MM-DD HH:mm:ss'),
        target,
      });
    }
  };

  const suppressDropHighlight = eventDragInterval != null && dragDrop.dragContextValue.isDragging;

  const allDayDragDrop = useDragDropHandlers<string>({
    enabled: withEventsDragAndDrop,
    mode,
    onEventDrop,
    canDragEvent,
    onEventDragStart,
    onEventDragEnd,
    calculateDropTarget: (targetDay: string, draggedEvent: ScheduleEventData) =>
      calculateMonthDropDate({ draggedEvent, targetDay }),
    onExternalDrop: onExternalEventDrop ? handleExternalAllDayDrop : undefined,
    events: expandedEvents,
    preventEventOverlap,
    canDropEvent,
    canDropExternalEvent,
    onEventPlacementRejected,
    getExternalDropDateTime: getExternalAllDayDropDateTime,
    dragState: sharedDragState,
  });

  const slotDragSelect = useSlotDragSelect({
    enabled: withDragSlotSelect && mode !== 'static',
    onDragEnd: (startIndex, endIndex, group) => {
      if (!onSlotDragEnd) {
        return;
      }
      const slotDate = dayjs(group).format('YYYY-MM-DD');
      onSlotDragEnd(
        `${slotDate} ${slots[startIndex].startTime}`,
        `${slotDate} ${slots[endIndex].endTime}`
      );
    },
  });

  const eventResize = useEventResize({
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
    day: string,
    slotTime: string,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (!onTimeSlotClick) {
      return;
    }

    const slotDate = dayjs(day).format('YYYY-MM-DD');
    const slotIndex = slots.findIndex((s) => s.startTime === slotTime);
    if (slotIndex === -1) {
      return;
    }

    const slot = slots[slotIndex];
    onTimeSlotClick({
      slotStart: `${slotDate} ${slot.startTime}`,
      slotEnd: `${slotDate} ${slot.endTime}`,
      nativeEvent: e,
    });
  };

  const weekEvents = getWeekViewEvents({
    date,
    events: expandedEvents,
    startTime,
    endTime,
    intervalMinutes,
    firstDayOfWeek: ctx.getFirstDayOfWeek(firstDayOfWeek),
    weekendDays: ctx.getWeekendDays(weekendDays),
    withWeekendDays,
    eventOverlapMode,
  });

  const timeGrid = useTimeGridLabels(props, slots, ctx.getLocale(locale), () => [
    getStyles('weekViewSlotLabels'),
    getStyles('weekViewSlotLabel'),
    getStyles('weekViewDay'),
    getStyles('weekViewDaySlots'),
  ]);
  const timeValues = timeGrid.groups.map((group) => {
    const label = timeGrid.getSlotLabel(group);
    const labelBusinessHours = getBusinessHoursState({
      time: group.startTime,
      endTime: group.endTime,
      businessHours,
      highlightBusinessHours,
    });

    return (
      <Box
        {...getStyles('weekViewSlotLabel')}
        key={group.startTime}
        mod={{
          'hour-start': group.isHourStart,
          'sub-hour': !group.isHourStart,
          ...labelBusinessHours.mod,
        }}
        __vars={{
          ...labelBusinessHours.vars,
          '--slot-label-size': `${(group.slotsCount * clampIntervalMinutes(intervalMinutes)) / 60}`,
        }}
      >
        {label}
      </Box>
    );
  });

  const slotsRef: WeekViewControlsRef = useRef<HTMLButtonElement[][]>([]);
  const allDaySlotsRef = useRef<HTMLButtonElement[]>([]);
  const weekdaysRef = useRef<HTMLButtonElement[]>([]);
  const daySlotsContainersRef = useRef<(HTMLDivElement | null)[]>([]);
  const mergedViewportRef = useMergedRef(viewportRef, scrollAreaProps?.viewportRef);

  const slotPropsByDay = weekdays.map((day) => {
    if (!getTimeSlotProps || agendaOpen) {
      return undefined;
    }

    const dayGroup = dayjs(day).format('YYYY-MM-DD');
    return slots.map((slot) =>
      getTimeSlotProps({
        start: `${dayGroup} ${slot.startTime}`,
        end: `${dayGroup} ${slot.endTime}`,
      })
    );
  });
  const firstSlotIndices = slotPropsByDay.map((slotProps) =>
    slots.findIndex((_, index) => !slotProps?.[index]?.disabled)
  );
  const firstDayIndex = firstSlotIndices.findIndex((index) => index !== -1);

  useIsomorphicEffect(() => {
    if (!startScrollTime || !viewportRef.current) {
      return;
    }

    const firstDaySlots = slotsRef.current[0];
    if (!firstDaySlots || firstDaySlots.length === 0) {
      return;
    }

    const targetIndex = slots.findIndex((s) => s.startTime >= startScrollTime);
    if (targetIndex < 0) {
      return;
    }

    const targetSlot = firstDaySlots[targetIndex];
    if (!targetSlot) {
      return;
    }

    const slotRect = targetSlot.getBoundingClientRect();
    const viewportRect = viewportRef.current.getBoundingClientRect();
    const headerEl = viewportRef.current.querySelector(`.${classes.weekViewHeader}`);
    const headerHeight = headerEl ? headerEl.getBoundingClientRect().height : 0;
    viewportRef.current.scrollTo({
      left: 0,
      top: slotRect.top - viewportRect.top + viewportRef.current.scrollTop - headerHeight,
    });
  }, []);

  const getSlotIndexFromDragPoint = useCallback((event: React.DragEvent, dayIndex: number) => {
    const daySlots = slotsRef.current[dayIndex] ?? [];
    const slotIndex = daySlots.findIndex((slotNode) => {
      if (!slotNode) {
        return false;
      }

      const rect = slotNode.getBoundingClientRect();
      return event.clientY >= rect.top && event.clientY <= rect.bottom;
    });

    if (slotIndex >= 0) {
      const rect = daySlots[slotIndex]!.getBoundingClientRect();
      dragOffsetRef.current = { offset: event.clientY - rect.top, size: rect.height };
      return slotIndex;
    }

    const firstSlot = daySlots[0];
    const lastSlot = daySlots[daySlots.length - 1];

    if (!firstSlot || !lastSlot) {
      return null;
    }

    const firstRect = firstSlot.getBoundingClientRect();
    const lastRect = lastSlot.getBoundingClientRect();

    if (event.clientY < firstRect.top) {
      dragOffsetRef.current = { offset: 0, size: firstRect.height };
      return 0;
    }

    if (event.clientY > lastRect.bottom) {
      dragOffsetRef.current = { offset: lastRect.height, size: lastRect.height };
      return daySlots.length - 1;
    }

    return null;
  }, []);

  const handleSlotKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    dayIndex: number,
    slotIndex: number
  ) => {
    handleWeekViewKeyDown({
      controlsRef: slotsRef,
      dayIndex,
      slotIndex,
      event,
      dir,
    });
  };

  const handleAllDaySlotKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    dayIndex: number
  ) => {
    const direction = getLogicalArrowKey(event.key, dir);
    if (direction === 'ArrowRight' && dayIndex < weekdays.length - 1) {
      event.preventDefault();
      allDaySlotsRef.current[dayIndex + 1]?.focus();
    } else if (direction === 'ArrowLeft' && dayIndex > 0) {
      event.preventDefault();
      allDaySlotsRef.current[dayIndex - 1]?.focus();
    } else if (direction === 'ArrowDown') {
      event.preventDefault();
      const slotIndex = firstSlotIndices[dayIndex];
      if (slotIndex !== -1) {
        slotsRef.current[dayIndex]?.[slotIndex]?.focus();
      }
    }
  };

  const handleWeekdayKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    dayIndex: number
  ) => {
    const direction = getLogicalArrowKey(event.key, dir);
    if (direction === 'ArrowRight' && dayIndex < weekdays.length - 1) {
      event.preventDefault();
      weekdaysRef.current[dayIndex + 1]?.focus();
    } else if (direction === 'ArrowLeft' && dayIndex > 0) {
      event.preventDefault();
      weekdaysRef.current[dayIndex - 1]?.focus();
    }
  };

  const now = resolveNow(getCurrentTime);

  const isHighlightedToday = (day: Date | string) =>
    !!highlightToday && dayjs(day).isSame(now, 'day');

  const currentWeekdayIndex = withCurrentTimeIndicator
    ? forceCurrentTimeIndicator
      ? weekdays.findIndex((day) => dayjs(day).day() === now.day())
      : weekdays.findIndex((day) => dayjs(day).isSame(now, 'date'))
    : -1;

  const weekdaysLabels = weekdays.map((day, dayIndex) => (
    <UnstyledButton
      {...getStyles('weekViewDayLabel')}
      data-schedule-view="day"
      data-schedule-entry={dayIndex === 0 || undefined}
      key={day}
      ref={(node) => {
        weekdaysRef.current[dayIndex] = node!;
      }}
      mod={{
        today: isHighlightedToday(day),
        weekend: ctx.getWeekendDays(weekendDays).includes(dayjs(day).day() as DayOfWeek),
        static: mode === 'static',
      }}
      tabIndex={mode === 'static' ? -1 : dayIndex === 0 ? 0 : -1}
      onKeyDown={mode === 'static' ? undefined : (event) => handleWeekdayKeyDown(event, dayIndex)}
      onClick={
        mode === 'static'
          ? undefined
          : () => {
              onViewChange?.('day');
              onDateChange?.(toDateString(day));
            }
      }
    >
      <Box {...getStyles('weekViewDayWeekday')} key="weekday">
        {formatDate({ locale: ctx.getLocale(locale), date: day, format: weekdayFormat })}
      </Box>
      <div {...getStyles('weekViewDayNumber')} key="date">
        {dayjs(day).date()}
      </div>
    </UnstyledButton>
  ));

  const interactiveBackgroundEvents = withInteractiveBackgroundEvents && mode !== 'static';

  const days = weekdays.map((day, dayIndex) => {
    const allBgEvents = weekEvents.backgroundEvents[day] || [];

    const backgroundEventNodes = allBgEvents
      .filter((event) => !event.position.allDay)
      .map((event) => {
        const eventDate = dayjs(day).format('YYYY-MM-DD');
        const clippedEdges = getClippedEdges(event, day);
        const isResizable =
          !(clippedEdges.start && clippedEdges.end) && eventResize.isResizableEvent(event);
        const resizePosition = eventResize.getResizePosition(event.id, eventDate);

        return (
          <ScheduleBackgroundEvent<'top' | 'bottom'>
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
            resizeHandleProps={getStyles('weekViewBackgroundEventResizeHandle')}
            onResizeStart={
              isResizable
                ? (edge, e) => {
                    const container = daySlotsContainersRef.current[dayIndex];
                    const clippedEdge = edge === 'top' ? clippedEdges.start : clippedEdges.end;
                    if (container && !clippedEdge) {
                      eventResize.handleResizeStart({
                        event,
                        edge,
                        container,
                        originalTop: event.position.top,
                        originalHeight: event.position.height,
                        eventDate,
                        pointerEvent: e,
                      });
                    }
                  }
                : undefined
            }
            {...getStyles('weekViewBackgroundEvent', {
              style: {
                top: `${resizePosition ? resizePosition.top : event.position.top}%`,
                height: `${resizePosition ? resizePosition.height : event.position.height}%`,
                width: '100%',
              },
            })}
          />
        );
      });

    const dayEvents = (weekEvents.regularEvents[day] || []).map((event) => {
      const eventIsAllDay = isAllDayEvent({ event, date: day });
      const isDraggable = !eventIsAllDay && dragDrop.isDraggableEvent(event);
      const isResizable = !eventIsAllDay && eventResize.isResizableEvent(event);
      const resizePosition = eventResize.getResizePosition(event.id);
      const eventTop = resizePosition ? resizePosition.top : event.position.top;
      const eventHeight = resizePosition ? resizePosition.height : event.position.height;

      return (
        <ScheduleEvent
          key={event.id}
          event={event}
          aria-description={resizePosition ? undefined : timeGrid.getEventDescription(event, day)}
          autoSize
          hanging={event.position.hanging}
          draggable={isDraggable}
          withResize={isResizable}
          isResizing={resizePosition !== null}
          onResizeStart={
            isResizable
              ? (edge, e) => {
                  const container = daySlotsContainersRef.current[dayIndex];
                  if (container) {
                    eventResize.handleResizeStart({
                      event,
                      edge,
                      container,
                      originalTop: event.position.top,
                      originalHeight: event.position.height,
                      eventDate: dayjs(day).format('YYYY-MM-DD'),
                      pointerEvent: e,
                    });
                  }
                }
              : undefined
          }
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
          mod={{
            cascade: eventOverlapMode === 'cascade',
            invalid: resizePosition !== null && !eventResize.resizeValid,
          }}
          style={{
            position: 'absolute',
            ...getTimeAxisEventStyle({
              start: eventTop,
              span: eventHeight,
              axis: 'vertical',
              leadingGap: 1,
            }),
            insetInline: `${event.position.offset}%`,
            width: `${event.position.width}%`,
            '--event-z-index': event.position.column + 3,
            '--event-z-index-raised': event.position.overlaps + 3,
          }}
        />
      );
    });

    return (
      <WeekViewDay
        key={day}
        day={day}
        today={isHighlightedToday(day)}
        dayIndex={dayIndex}
        slots={slots}
        intervalMinutes={intervalMinutes}
        getStyles={getStyles}
        weekendDays={weekendDays}
        highlightBusinessHours={highlightBusinessHours}
        businessHours={businessHours}
        labels={labels}
        withEventsDragAndDrop={withDragHandlers}
        mode={mode}
        slotsRef={slotsRef}
        firstSlotIndex={firstSlotIndices[dayIndex]}
        withTabStop={dayIndex === firstDayIndex}
        onSlotKeyDown={handleSlotKeyDown}
        onSlotClick={handleTimeSlotClick}
        onFirstSlotArrowUp={
          withAllDaySlots
            ? (dayIdx) => {
                allDaySlotsRef.current[dayIdx]?.focus();
              }
            : undefined
        }
        onDaySlotsDragOver={(event, dayStr, dayIdx) => {
          const slotIndex = getSlotIndexFromDragPoint(event, dayIdx);
          if (slotIndex !== null) {
            dragDrop.handleDragOver(event, { day: dayStr, slotIndex });
            updateDragPreview({ day: dayStr, slotIndex });
          }
        }}
        onDaySlotsDragLeave={dragDrop.handleDragLeave}
        onDaySlotsDrop={(event, dayStr, dayIdx) => {
          const slotIndex = getSlotIndexFromDragPoint(event, dayIdx);
          if (slotIndex !== null) {
            dragDrop.handleDrop(event, { day: dayStr, slotIndex });
          }
        }}
        dropTargetSlotIndex={
          !suppressDropHighlight && dragDrop.dropTarget?.day === day
            ? dragDrop.dropTarget.slotIndex
            : undefined
        }
        withDragSlotSelect={withDragSlotSelect}
        onSlotPointerDown={slotDragSelect.handleSlotPointerDown}
        isSlotDragSelected={slotDragSelect.isSlotSelected}
        daySlotsContainerRef={(node) => {
          daySlotsContainersRef.current[dayIndex] = node;
        }}
        slotProps={slotPropsByDay[dayIndex]}
      >
        {backgroundEventNodes}
        {dayEvents}
        {dragDrop.dragPreview?.target.day === day && dragDrop.dragContextValue.draggedEvent && (
          <Box
            mod={{ invalid: !dragDrop.dropValid }}
            {...getStyles('weekViewDragPreview', {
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
                  insetInlineStart: 0,
                  insetInlineEnd: 0,
                  top: `${top}%`,
                  height: `${height}%`,
                };
              })(),
            })}
          />
        )}
      </WeekViewDay>
    );
  });

  const allDayLabel = getLabel('allDay', labels);
  const getAllDayEventDescription = useAllDayEventDescription(props, allDayLabel);
  const allDaySlots = weekdays.map((day, dayIndex) => (
    <UnstyledButton
      aria-label={`${allDayLabel} ${dayjs(day).format('YYYY-MM-DD')}`}
      key={day}
      ref={(node) => {
        allDaySlotsRef.current[dayIndex] = node!;
      }}
      tabIndex={mode === 'static' ? -1 : dayIndex === 0 ? 0 : -1}
      onKeyDown={
        mode === 'static' ? undefined : (event) => handleAllDaySlotKeyDown(event, dayIndex)
      }
      onClick={
        mode === 'static' || !onAllDaySlotClick
          ? undefined
          : (e) => onAllDaySlotClick(dayjs(day).format('YYYY-MM-DD'), e)
      }
      onDragOver={withDragHandlers ? (e) => allDayDragDrop.handleDragOver(e, day) : undefined}
      onDragLeave={withDragHandlers ? allDayDragDrop.handleDragLeave : undefined}
      onDrop={withDragHandlers ? (e) => allDayDragDrop.handleDrop(e, day) : undefined}
      {...getStyles('weekViewDaySlot')}
      mod={{ 'drop-target': allDayDragDrop.isDropTarget(day), static: mode === 'static' }}
    />
  ));

  const allDayEvents = weekEvents.allDayEvents.map((event) => (
    <ScheduleEvent
      key={event.id}
      event={event}
      aria-description={getAllDayEventDescription(event)}
      autoSize
      nowrap
      hanging={event.position.hanging}
      draggable={allDayDragDrop.isDraggableEvent(event)}
      renderEventBody={renderEventBody}
      renderEvent={renderEvent}
      mode={mode}
      onClick={onEventClick ? (e) => onEventClick(event, e) : undefined}
      style={{
        position: 'absolute',
        zIndex: 2,
        top: `calc(${event.position.row * 50}% + 1px)`,
        insetInline: `calc(${event.position.offset}% + 1px)`,
        width: `calc(${event.position.width}% - 1px)`,
        height: 'calc(50% - 2px)',
        maxHeight: 'calc(50% - 2px)',
      }}
    />
  ));

  const allDayBackgroundEventNodes = weekdays.flatMap((day, dayIndex) => {
    const allDayBgEvents = (weekEvents.backgroundEvents[day] || []).filter(
      (event) => event.position.allDay
    );
    const dayWidth = 100 / weekdays.length;
    const dayOffset = dayIndex * dayWidth;

    return allDayBgEvents.map((event) => (
      <ScheduleBackgroundEvent
        key={`bg-allday-${event.id}-${day}`}
        event={event}
        renderEvent={renderEvent}
        renderEventBody={renderEventBody}
        interactive={interactiveBackgroundEvents}
        onEventClick={onEventClick}
        {...getStyles('weekViewBackgroundEvent', {
          style: {
            top: 0,
            height: '100%',
            insetInline: `${dayOffset}%`,
            width: `${dayWidth}%`,
          },
        })}
      />
    ));
  });

  // Extra rows show on hover = total rows - 2 visible rows (starts from 0, so -1)
  const extraRows = Math.max(...weekEvents.allDayEvents.map((event) => event.position.row), 1) - 1;

  const content = (
    <Box
      {...getStyles('weekView')}
      mod={{
        static: mode === 'static',
        'slot-dragging': slotDragSelect.isDragging,
        'drop-invalid':
          (dragDrop.dropTarget !== null && !dragDrop.dropValid) ||
          (allDayDragDrop.dropTarget !== null && !allDayDragDrop.dropValid),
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
            miw: 140,
            title: getWeekLabel({
              weekdays,
              locale: ctx.getLocale(locale),
              weekLabelFormat,
              renderWeekLabel,
            }),
          }}
          labels={labels}
          onDateChange={onDateChange}
          onViewChange={onViewChange}
          previousControlProps={previousControlProps}
          nextControlProps={nextControlProps}
          todayControlProps={todayControlProps}
          viewSelectProps={viewSelectProps}
          stylesApiProps={stylesApiProps}
          onAgendaClick={withAgenda ? () => setAgendaOpen((v) => !v) : undefined}
          agendaActive={agendaOpen}
        />
      )}

      {agendaOpen && (
        <AgendaView
          {...panel.props}
          rangeStart={weekStartDay}
          rangeEnd={weekEndDay}
          events={events}
          locale={locale}
          labels={labels}
          mode={mode}
          onEventClick={onEventClick}
          recurrenceExpansionLimit={recurrenceExpansionLimit}
          eventTimeFormat={eventTimeFormat}
          {...stylesApiProps}
        />
      )}

      {!agendaOpen && (
        <Box
          {...getStyles('weekViewRoot')}
          {...panel.props}
          __vars={{
            '--event-raise-delay': `${eventOverlapRaiseDelay}ms`,
            '--indicator-offset-index':
              currentWeekdayIndex === -1 ? undefined : `${currentWeekdayIndex + 1}`,
            '--number-of-days': withWeekendDays
              ? '7'
              : `${7 - ctx.getWeekendDays(weekendDays).length}`,
          }}
          mod={{
            'with-weekends': withWeekendDays,
            'hide-sub-hour-grid-lines': !withSubHourGridLines,
            'event-interaction': eventResize.isResizing || dragDrop.dragContextValue.isDragging,
          }}
        >
          <ScrollArea.Autosize
            scrollbarSize={4}
            {...scrollAreaProps}
            {...getStyles('weekViewScrollArea', {
              className: scrollAreaProps?.className,
              style: scrollAreaProps?.style,
            })}
            onScrollPositionChange={(position) => {
              scrollAreaProps?.onScrollPositionChange?.(position);
              setScrolled(position.y !== 0);
            }}
            viewportRef={mergedViewportRef}
          >
            <Box {...getStyles('weekViewHeader')} mod={{ scrolled }}>
              <div {...getStyles('weekViewCorner')} key="corner">
                {withWeekNumber && (
                  <>
                    <div {...getStyles('weekViewWeekLabel')}>{getLabel('week', labels)}</div>
                    <div {...getStyles('weekViewWeekNumber')}>{getWeekNumber(date)}</div>
                  </>
                )}
              </div>

              {weekdaysLabels}
            </Box>

            {withAllDaySlots && (
              <div {...getStyles('weekViewAllDaySlots')}>
                <div {...getStyles('weekViewAllDaySlotsLabel')}>{allDayLabel}</div>
                <div {...getStyles('weekViewAllDaySlotsList')}>
                  {allDayBackgroundEventNodes}
                  <Box
                    {...getStyles('weekViewAllDaySlotsEvents')}
                    __vars={{ '--extra-rows': `${extraRows}` }}
                  >
                    {allDayEvents}
                  </Box>
                  {allDaySlots}
                </div>
              </div>
            )}

            <div {...getStyles('weekViewInner')}>
              <div {...getStyles('weekViewSlotLabels')}>{timeValues}</div>

              {withCurrentTimeIndicator && currentWeekdayIndex !== -1 && (
                <CurrentTimeIndicator
                  startOffset="calc(100% - (100% / var(--number-of-days)) * (var(--number-of-days) - var(--indicator-offset-index) + 1) + ((var(--number-of-days) - var(--indicator-offset-index) + 1) * var(--indicator-labels-offset)))"
                  endOffset="calc((100% / var(--number-of-days)) * (var(--number-of-days) - var(--indicator-offset-index)) - (var(--number-of-days) - var(--indicator-offset-index)) * var(--indicator-labels-offset))"
                  timeBubbleStartOffset="calc(var(--week-view-slots-label-width) - var(--time-bubble-width))"
                  currentTimeFormat={getCurrentTimeFormat(slotLabelFormat)}
                  withTimeBubble={withCurrentTimeBubble}
                  withThumb={withCurrentTimeBubble ? currentWeekdayIndex !== 0 : true}
                  locale={locale}
                  startTime={startTime}
                  endTime={endTime}
                  intervalMinutes={intervalMinutes}
                  getCurrentTime={getCurrentTime}
                  {...stylesApiProps}
                />
              )}
              {days}
            </div>
          </ScrollArea.Autosize>
        </Box>
      )}
    </Box>
  );

  const mergedDragContextValue = useMemo<DragContextValue>(
    () => ({
      ...dragDrop.dragContextValue,
      onDragEnd: () => {
        dragDrop.handleDragEnd();
        allDayDragDrop.handleDragEnd();
      },
    }),
    [dragDrop.dragContextValue, dragDrop.handleDragEnd, allDayDragDrop.handleDragEnd]
  );

  if (withEventsDragAndDrop) {
    return <DragContext.Provider value={mergedDragContextValue}>{content}</DragContext.Provider>;
  }

  return content;
}

export const WeekView = factory<WeekViewFactory>((_props) => {
  const props = useProps('WeekView', defaultProps, _props);
  return dayjs(props.date).isValid() ? <WeekTimeGrid {...props} /> : null;
});

WeekView.displayName = '@mantine/schedule/WeekView';
WeekView.classes = classes;
WeekView.varsResolver = varsResolver;

export namespace WeekView {
  export type Props = WeekViewProps;
  export type Factory = WeekViewFactory;
  export type StylesNames = WeekViewStylesNames;
  export type CssVariables = WeekViewCssVariables;
}
