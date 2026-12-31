import dayjs from 'dayjs';
import { useCallback, useId, useMemo, useRef } from 'react';
import {
  Box,
  BoxProps,
  createVarsResolver,
  CSSProperties,
  DataAttributes,
  ElementProps,
  Factory,
  getRadius,
  GetStylesApi,
  MantineRadius,
  rem,
  ScrollArea,
  ScrollAreaProps,
  StylesApiProps,
  StylesRecord,
  UnstyledButton,
  useMantineTheme,
  useDirection,
} from '@mantine/core';
import { useDatesContext } from '@mantine/dates';
import { useIsomorphicEffect, useMergedRef } from '@mantine/hooks';
import { useDayGridEventResize } from '../../hooks/use-day-grid-event-resize';
import { useDragDropHandlers } from '../../hooks/use-drag-drop-handlers';
import { useSlotDragSelect } from '../../hooks/use-slot-drag-select';
import { getLabel, ScheduleLabelsOverride } from '../../labels';
import {
  DateLabelFormat,
  DateStringValue,
  DateTimeStringValue,
  DayOfWeek,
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
  calculateMonthDropDate,
  expandRecurringEvents,
  formatDate,
  getGroupToResourceIdMap,
  getIndexFromDragPoint,
  getOrderedResources,
  toDateString,
} from '../../utils';
import { getDataAttributes } from '../../utils/get-data-attributes/get-data-attributes';
import { getEventEndDay, isEventOnDay } from '../../utils/get-event-end-day/get-event-end-day';
import { getLogicalArrowKey } from '../../utils/get-logical-arrow-key/get-logical-arrow-key';
import {
  scrollCellIntoInlineView,
  scrollCellToInlineStart,
} from '../../utils/resources-view-utils/resources-view-utils';
import { DragContext } from '../DragContext/DragContext';
import { MoreEventsBase, MoreEventsProps, MoreEventsStylesNames } from '../MoreEvents/MoreEvents';
import { RenderEvent, RenderEventBody, ScheduleEvent } from '../ScheduleEvent/ScheduleEvent';
import { MonthYearSelectProps } from '../ScheduleHeader/MonthYearSelect/MonthYearSelect';
import { CombinedScheduleHeaderStylesNames } from '../ScheduleHeader/ScheduleHeader';
import { ScheduleHeaderBase, ScheduleHeaderBaseProps } from '../ScheduleHeader/ScheduleHeaderBase';
import { useSchedulePanel } from '../ScheduleHeader/use-schedule-panel';
import { ViewSelectProps } from '../ScheduleHeader/ViewSelect/ViewSelect';

export type ResourcesMonthViewStylesNames =
  | 'resourcesMonthView'
  | 'resourcesMonthViewRoot'
  | 'resourcesMonthViewScrollArea'
  | 'resourcesMonthViewDayLabelsRow'
  | 'resourcesMonthViewCorner'
  | 'resourcesMonthViewDayLabel'
  | 'resourcesMonthViewDayLabelWeekday'
  | 'resourcesMonthViewDayLabelNumber'
  | 'resourcesMonthViewRow'
  | 'resourcesMonthViewResourceLabel'
  | 'resourcesMonthViewRowSlots'
  | 'resourcesMonthViewCell'
  | 'resourcesMonthViewEventWrapper'
  | 'resourcesMonthViewResizeHandle'
  | 'resourcesMonthViewInner'
  | 'resourcesMonthViewGroupColumn'
  | 'resourcesMonthViewGroupColumnEmpty'
  | MoreEventsStylesNames
  | CombinedScheduleHeaderStylesNames;

export type ResourcesMonthViewCssVariables = {
  resourcesMonthView:
    | '--resources-month-view-radius'
    | '--resources-month-view-day-width'
    | '--resources-month-view-row-height'
    | '--resources-month-view-group-label-width';
};

export interface ResourcesMonthViewProps
  extends BoxProps, StylesApiProps<ResourcesMonthViewFactory>, ElementProps<'div'> {
  __staticSelector?: string;

  /** Date to display, Date object or date string in `YYYY-MM-DD` format @category state */
  date: Date | string;

  /** Called with the new date value when a date is selected @category state */
  onDateChange?: (value: DateStringValue) => void;

  /** List of resources to display as rows @category appearance */
  resources: ScheduleResourceData[];

  /** Locale passed down to dayjs @category appearance */
  locale?: string;

  /** `dayjs` format for weekdays in day column headers @default 'ddd' @category appearance */
  weekdayFormat?: DateLabelFormat;

  /** Indices of weekend days @category appearance */
  weekendDays?: DayOfWeek[];

  /** If set to false, weekend days are hidden @default true @category appearance */
  withWeekendDays?: boolean;

  /** Date to scroll to on initial render, in `YYYY-MM-DD` format @category appearance */
  startScrollDate?: string;

  /** Returns props for each day cell based on its date and resource @category appearance */
  getDayProps?: (
    date: DateStringValue,
    resource: ScheduleResourceData
  ) => Omit<React.HTMLAttributes<HTMLElement>, 'children' | 'onClick'> &
    DataAttributes & { onClick?: React.MouseEventHandler<HTMLButtonElement> };

  /** Content displayed in each day cell above its events @category appearance */
  renderDay?: (date: DateStringValue, resource: ScheduleResourceData) => React.ReactNode;

  /** Called when a cell is clicked, includes resourceId @category behavior */
  onDayClick?: (data: {
    date: DateStringValue;
    nativeEvent: React.MouseEvent<HTMLButtonElement>;
    resourceId?: string | number;
  }) => void;

  /** If set, highlights the current day @default true @category appearance */
  highlightToday?: boolean;

  /** Key of `theme.radius` or any valid CSS value to set `border-radius` @default theme.defaultRadius @category appearance */
  radius?: MantineRadius;

  /** If set, the header is displayed @default true @category appearance */
  withHeader?: boolean;

  /** Props passed down to `MonthYearSelect` component */
  monthYearSelectProps?: Partial<MonthYearSelectProps>;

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

  /** Events to display @category appearance */
  events?: ScheduleEventData[];

  /** Width of each day column @default 80px @category appearance */
  dayWidth?: React.CSSProperties['width'];

  /** Height of each resource row @default 64px @category appearance */
  rowHeight?: React.CSSProperties['height'];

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

  /** Called when event is dropped, includes target resourceId @category behavior */
  onEventDrop?: (data: {
    eventId: string | number;
    newStart: DateTimeStringValue;
    newEnd: DateTimeStringValue;
    event: ScheduleEventData;
    resourceId?: string | number;
  }) => void;

  /** Function to determine if event can be dragged @category behavior */
  canDragEvent?: (event: ScheduleEventData) => boolean;

  /** Called when any event drag starts @category behavior */
  onEventDragStart?: (event: ScheduleEventData) => void;

  /** Called when any event drag ends @category behavior */
  onEventDragEnd?: () => void;

  /** If true, events can be resized by dragging their start and end edges, resizing snaps to whole days @default false @category behavior */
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

  /** Called when event is clicked @category behavior */
  onEventClick?: (event: ScheduleEventData, e: React.MouseEvent<HTMLButtonElement>) => void;

  /** If set, enables drag-to-select day ranges @default false @category behavior */
  withDragSlotSelect?: boolean;

  /** Called when a day range is selected by dragging, includes resourceId @category behavior */
  onSlotDragEnd?: (data: {
    rangeStart: DateTimeStringValue;
    rangeEnd: DateTimeStringValue;
    resourceId?: string | number;
  }) => void;

  /** Labels override for i18n @category appearance */
  labels?: ScheduleLabelsOverride;

  /** Interaction mode @default default @category behavior */
  mode?: ScheduleMode;

  /** Props passed down to `ScrollArea` component */
  scrollAreaProps?: Partial<ScrollAreaProps> & DataAttributes;

  /** Called when an external item is dropped @category behavior */
  onExternalEventDrop?: (data: {
    dataTransfer: DataTransfer;
    dropDateTime: DateTimeStringValue;
    resourceId?: string | number;
  }) => void;

  /** Maximum number of events visible per cell before "+more" indicator @default 2 @category appearance */
  maxEventsPerTimeSlot?: number;

  /** Props passed down to `MoreEvents` component */
  moreEventsProps?: Partial<MoreEventsProps>;

  /** Max number of generated recurring instances @default 2000 */
  recurrenceExpansionLimit?: number;
}

export type ResourcesMonthViewFactory = Factory<{
  props: ResourcesMonthViewProps;
  ref: HTMLDivElement;
  stylesNames: ResourcesMonthViewStylesNames;
  vars: ResourcesMonthViewCssVariables;
}>;

export const resourcesMonthViewVarsResolver = createVarsResolver<ResourcesMonthViewFactory>(
  (_theme, { radius, dayWidth, rowHeight, groupLabelWidth }) => ({
    resourcesMonthView: {
      '--resources-month-view-radius': radius ? getRadius(radius) : undefined,
      '--resources-month-view-day-width': rem(dayWidth),
      '--resources-month-view-row-height': rem(rowHeight),
      '--resources-month-view-group-label-width': rem(groupLabelWidth),
    },
  })
);

export const resourcesMonthViewDefaultProps = {
  __staticSelector: 'ResourcesMonthView',
  highlightToday: true,
  withHeader: true,
  weekdayFormat: 'ddd',
  withWeekendDays: true,
  withEventsDragAndDrop: false,
  withDragSlotSelect: false,
  withEventResize: false,
  mode: 'default',
} satisfies Partial<ResourcesMonthViewProps>;

function compareCellEvents(a: ScheduleEventData, b: ScheduleEventData): number {
  const aStart = dayjs(a.start);
  const bStart = dayjs(b.start);
  const aSpan = getEventEndDay(a).diff(aStart.startOf('day'), 'day');
  const bSpan = getEventEndDay(b).diff(bStart.startOf('day'), 'day');

  if (aSpan !== bSpan) {
    return bSpan - aSpan;
  }

  return aStart.valueOf() - bStart.valueOf();
}

function getFirstAvailableRow(usedRows: Set<number>, maxRows: number): number | null {
  for (let row = 0; row < maxRows; row += 1) {
    if (!usedRows.has(row)) {
      return row;
    }
  }

  return null;
}

function canDescribeDay(props: React.HTMLAttributes<HTMLElement>) {
  return (
    props['aria-describedby'] == null &&
    props['aria-description'] == null &&
    props.title == null &&
    !props.onClick &&
    !props.hidden &&
    !props.inert &&
    props['aria-hidden'] !== true &&
    props['aria-hidden'] !== 'true'
  );
}

const eventOverrides = [
  'id',
  'role',
  'tabIndex',
  'title',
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

function hasEventOverrides(props?: React.HTMLAttributes<HTMLElement> | (() => unknown)) {
  if (!props || typeof props === 'function') {
    return !!props;
  }

  const display = 'display' in props ? props.display : undefined;
  return (
    display === 'none' ||
    (display !== null && typeof display === 'object' && Object.values(display).includes('none')) ||
    props.style?.display === 'none' ||
    props.style?.visibility === 'hidden' ||
    Object.keys(props).some((key) => key.startsWith('aria-') || eventOverrides.includes(key))
  );
}

interface ResourcesMonthViewCellLayout {
  hiddenCount: number;
  segments: ResourcesMonthViewSegment[];
  continuations: ResourcesMonthViewSegment[];
}

interface ResourcesMonthViewSegment {
  event: ScheduleEventData;
  startDay: string;
  span: number;
  row: number;
  clipStart: boolean;
  clipEnd: boolean;
  hanging: 'start' | 'end' | 'both' | 'none';

  /** True when any day the segment covers shows a "+N more" indicator (those days compress rows) */
  hiddenInSpan: boolean;
}

interface ResourcesDayGridProps extends Omit<ResourcesMonthViewProps, 'classNames' | 'styles'> {
  classNames?: StylesRecord<ResourcesMonthViewStylesNames, string | undefined>;
  styles?: StylesRecord<ResourcesMonthViewStylesNames, CSSProperties>;
  ref?: React.Ref<HTMLDivElement>;
  __days?: string[];
  __range?: { start: string; end: string };
  __header?: Pick<ScheduleHeaderBaseProps, 'view' | 'navigationHandlers' | 'control'>;
  __getStyles: GetStylesApi<ResourcesMonthViewFactory>;
  __today?: string;
  __singleDayLabel?: boolean;
}

export function ResourcesDayGrid(props: ResourcesDayGridProps) {
  const {
    ref,
    __days,
    __range,
    __header,
    __getStyles: getStyles,
    __today,
    __singleDayLabel,
    classNames,
    className,
    style,
    styles,
    unstyled,
    attributes,
    vars,
    mod,
    date,
    onDateChange,
    resources,
    locale,
    weekdayFormat = 'ddd',
    weekendDays,
    withWeekendDays,
    startScrollDate,
    __staticSelector = 'ResourcesMonthView',
    getDayProps,
    renderDay,
    onDayClick,
    highlightToday,
    radius,
    withHeader,
    monthYearSelectProps,
    onViewChange,
    todayControlProps,
    nextControlProps,
    previousControlProps,
    viewSelectProps,
    events,
    dayWidth,
    rowHeight,
    renderResourceLabel,
    groups,
    renderGroupLabel,
    groupLabelWidth,
    renderEventBody,
    renderEvent,
    withEventsDragAndDrop = false,
    onEventDrop,
    canDragEvent,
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
    onEventClick,
    withDragSlotSelect,
    onSlotDragEnd,
    labels,
    mode = 'default',
    scrollAreaProps,
    onExternalEventDrop,
    maxEventsPerTimeSlot: _maxEventsPerTimeSlot,
    moreEventsProps,
    recurrenceExpansionLimit,
    ...others
  } = props;

  const maxEventsPerTimeSlot = Math.min(10, Math.max(1, _maxEventsPerTimeSlot ?? 2));

  const { dir } = useDirection();
  const gridId = useId();
  const isStatic = mode === 'static';
  const gridRootProps = getStyles('resourcesMonthViewRoot');
  const panel = useSchedulePanel(props, gridRootProps);

  const stylesApiProps = {
    classNames,
    styles,
    attributes,
    __staticSelector,
    radius,
  };

  const theme = useMantineTheme();
  const ctx = useDatesContext();
  const resolvedWeekendDays = ctx.getWeekendDays(weekendDays);
  const { orderedResources, groupRanges, resourceGroupMap } = useMemo(
    () => getOrderedResources(resources, groups),
    [resources, groups]
  );
  const hasGroups = groupRanges.length > 0;

  const monthDays = useMemo(() => {
    if (__days) {
      return __days;
    }

    const start = dayjs(date).startOf('month');
    const daysCount = start.endOf('month').date();
    const weekendDayList = ctx.getWeekendDays(weekendDays);
    const days: string[] = [];
    for (let d = 1; d <= daysCount; d++) {
      const day = start.date(d);
      if (!withWeekendDays && weekendDayList.includes(day.day() as DayOfWeek)) {
        continue;
      }
      days.push(day.format('YYYY-MM-DD'));
    }
    return days;
  }, [date, withWeekendDays, weekendDays, ctx, __days]);

  const viewportRef = useRef<HTMLDivElement>(null);
  const mergedViewportRef = useMergedRef(viewportRef, scrollAreaProps?.viewportRef);
  const dayLabelRefs = useRef<(HTMLDivElement | null)[]>([]);

  const resourceLabelRef = useRef<HTMLDivElement>(null);
  const getStickyInlineSize = () => resourceLabelRef.current?.getBoundingClientRect().width ?? 0;

  const scrollToDay = useCallback(
    (targetDate: string) => {
      if (!viewportRef.current) {
        return;
      }
      const targetIndex = monthDays.indexOf(targetDate);
      if (targetIndex < 0) {
        return;
      }
      const targetLabel = dayLabelRefs.current[targetIndex];
      if (!targetLabel) {
        return;
      }
      scrollCellToInlineStart({
        viewport: viewportRef.current,
        cell: targetLabel,
        stickyInlineSize: resourceLabelRef.current?.getBoundingClientRect().width ?? 0,
      });
    },
    [monthDays]
  );

  useIsomorphicEffect(() => {
    if (startScrollDate) {
      scrollToDay(startScrollDate);
    }
  }, []);

  const pendingScrollDateRef = useRef<string | null>(null);

  useIsomorphicEffect(() => {
    if (pendingScrollDateRef.current) {
      scrollToDay(pendingScrollDateRef.current);
      pendingScrollDateRef.current = null;
    }
  }, [scrollToDay]);

  const expandedEvents = useMemo(
    () =>
      expandRecurringEvents({
        events,
        rangeStart: dayjs(__range?.start ?? dayjs(date).startOf('month'))
          .startOf('day')
          .toDate(),
        rangeEnd: dayjs(__range?.end ?? dayjs(date).endOf('month'))
          .endOf('day')
          .toDate(),
        expansionLimit: recurrenceExpansionLimit,
      }),
    [events, date, recurrenceExpansionLimit, __range?.start, __range?.end]
  );

  const monthDaySet = useMemo(() => new Set(monthDays), [monthDays]);
  const resolvedLocale = ctx.getLocale(locale);
  const monthDayLabels = useMemo(
    () =>
      monthDays.map((day) =>
        formatDate({ date: day, locale: resolvedLocale, format: 'MMMM D, YYYY' })
      ),
    [monthDays, resolvedLocale]
  );

  const eventResize = useDayGridEventResize({
    enabled: withEventResize,
    mode,
    onEventResize,
    canResizeEvent,
    events: expandedEvents,
    preventEventOverlap,
    canResizeEventTo,
    onEventPlacementRejected,
  });

  const { resizingEventId, previewStart, previewEnd } = eventResize;

  const layoutEvents = useMemo(() => {
    if (resizingEventId === null || previewStart === null || previewEnd === null) {
      return expandedEvents;
    }

    return expandedEvents.map((event) =>
      event.id === resizingEventId ? { ...event, start: previewStart, end: previewEnd } : event
    );
  }, [expandedEvents, resizingEventId, previewStart, previewEnd]);

  const { eventsByResourceAndDay, eventLayoutByResource } = useMemo(() => {
    const eventsByResourceAndDay: Record<string | number, Record<string, ScheduleEventData[]>> = {};
    for (const resource of resources) {
      eventsByResourceAndDay[resource.id] = {};
      for (const day of monthDays) {
        eventsByResourceAndDay[resource.id][day] = [];
      }
    }

    if (layoutEvents) {
      for (const event of layoutEvents) {
        if (event.resourceId === undefined || !(event.resourceId in eventsByResourceAndDay)) {
          continue;
        }

        for (const day of monthDays) {
          if (isEventOnDay(event, day)) {
            eventsByResourceAndDay[event.resourceId][day].push(event);
          }
        }
      }
    }

    const eventLayoutByResource: Record<
      string | number,
      Record<string, ResourcesMonthViewCellLayout>
    > = {};
    const monthRangeStart = dayjs(monthDays[0]).startOf('day');
    const monthEndExclusive = dayjs(monthDays[monthDays.length - 1])
      .add(1, 'day')
      .startOf('day');

    for (const resource of resources) {
      const byDay: Record<string, ResourcesMonthViewCellLayout> = {};
      const lastRow = new Map<string | number, number>();
      const rowByEventDay = new Map<string | number, Map<number, number>>();
      const overlapByEvent = new Map<
        string | number,
        { event: ScheduleEventData; days: number[] }
      >();

      monthDays.forEach((day, dayIndex) => {
        const dayEvents = eventsByResourceAndDay[resource.id][day];
        dayEvents.sort(compareCellEvents);

        for (const event of dayEvents) {
          const overlap = overlapByEvent.get(event.id);
          if (overlap) {
            overlap.days.push(dayIndex);
          } else {
            overlapByEvent.set(event.id, { event, days: [dayIndex] });
          }
        }

        const usedRows = new Set<number>();
        let hiddenCount = 0;

        for (const event of dayEvents) {
          let row: number | null | undefined = lastRow.get(event.id);

          if (row === undefined || row >= maxEventsPerTimeSlot || usedRows.has(row)) {
            row = getFirstAvailableRow(usedRows, maxEventsPerTimeSlot);
          }

          if (row === null) {
            hiddenCount += 1;
            continue;
          }

          usedRows.add(row);
          if (!rowByEventDay.has(event.id)) {
            rowByEventDay.set(event.id, new Map());
          }
          rowByEventDay.get(event.id)!.set(dayIndex, row);
          lastRow.set(event.id, row);
        }

        byDay[day] = { hiddenCount, segments: [], continuations: [] };
      });

      for (const { event, days } of overlapByEvent.values()) {
        const firstOverlap = days[0];
        const lastOverlap = days[days.length - 1];
        const rows = rowByEventDay.get(event.id);
        const extendsBefore = dayjs(event.start).isBefore(monthRangeStart);
        const extendsAfter = dayjs(event.end).isAfter(monthEndExclusive);
        let run: { startDayIndex: number; endDayIndex: number; row: number } | null = null;

        const flushRun = () => {
          if (!run) {
            return;
          }
          const clipStart = run.startDayIndex > firstOverlap;
          const clipEnd = run.endDayIndex < lastOverlap;
          const hangStart = !clipStart && extendsBefore;
          const hangEnd = !clipEnd && extendsAfter;
          let hiddenInSpan = false;
          for (let dayIndex = run.startDayIndex; dayIndex <= run.endDayIndex; dayIndex += 1) {
            if ((byDay[monthDays[dayIndex]]?.hiddenCount ?? 0) > 0) {
              hiddenInSpan = true;
              break;
            }
          }
          const segment: ResourcesMonthViewSegment = {
            event,
            startDay: monthDays[run.startDayIndex],
            span: run.endDayIndex - run.startDayIndex + 1,
            row: run.row,
            clipStart,
            clipEnd,
            hanging: hangStart && hangEnd ? 'both' : hangStart ? 'start' : hangEnd ? 'end' : 'none',
            hiddenInSpan,
          };
          byDay[segment.startDay].segments.push(segment);
          for (let i = run.startDayIndex + 1; i <= run.endDayIndex; i += 1) {
            byDay[monthDays[i]].continuations[run.row] = segment;
          }
          run = null;
        };

        for (let dayIndex = firstOverlap; dayIndex <= lastOverlap; dayIndex += 1) {
          const row = rows?.get(dayIndex);

          if (row === undefined) {
            flushRun();
            continue;
          }

          if (run && run.row === row && run.endDayIndex === dayIndex - 1) {
            run.endDayIndex = dayIndex;
          } else {
            flushRun();
            run = { startDayIndex: dayIndex, endDayIndex: dayIndex, row };
          }
        }

        flushRun();
      }

      eventLayoutByResource[resource.id] = byDay;
    }

    return { eventsByResourceAndDay, eventLayoutByResource };
  }, [resources, monthDays, layoutEvents, maxEventsPerTimeSlot]);

  type DropTargetCell = { day: string; resourceId: string | number };

  const getExternalDropDateTime = useCallback(
    (target: DropTargetCell) => `${dayjs(target.day).format('YYYY-MM-DD')} 00:00:00`,
    []
  );

  const handleExternalDrop = useCallback(
    (e: React.DragEvent, target: DropTargetCell) => {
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

  const dragDrop = useDragDropHandlers<DropTargetCell>({
    enabled: withEventsDragAndDrop,
    mode,
    onEventDrop: (data) => {
      onEventDrop?.({ ...data, resourceId: lastDropResourceId.current });
    },
    canDragEvent,
    onEventDragStart,
    onEventDragEnd,
    calculateDropTarget: (target: DropTargetCell, draggedEvent: ScheduleEventData) => {
      lastDropResourceId.current = target.resourceId;
      return calculateMonthDropDate({ draggedEvent, targetDay: target.day });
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

  const lastDropResourceId = useRef<string | number | undefined>(undefined);

  const withDragHandlers = (withEventsDragAndDrop || !!onExternalEventDrop) && mode !== 'static';

  const groupToResourceId = useMemo(() => getGroupToResourceIdMap(resources), [resources]);

  const slotDragSelect = useSlotDragSelect({
    enabled: withDragSlotSelect && mode !== 'static',
    onDragEnd: (startIndex, endIndex, group) => {
      if (!onSlotDragEnd) {
        return;
      }
      const startDay = monthDays[startIndex];
      const endDay = monthDays[endIndex];
      if (startDay && endDay) {
        onSlotDragEnd({
          rangeStart: dayjs(startDay).startOf('day').format('YYYY-MM-DD HH:mm:ss'),
          rangeEnd: dayjs(endDay).endOf('day').format('YYYY-MM-DD HH:mm:ss'),
          resourceId: groupToResourceId.get(group) ?? group,
        });
      }
    },
  });

  const dayLabels = monthDays.map((day, dayIndex) => {
    const d = dayjs(day);
    const weekend = resolvedWeekendDays.includes(d.day() as DayOfWeek);
    const today = d.isSame(dayjs(__today), 'day') && highlightToday;

    return (
      <Box
        key={day}
        {...getStyles('resourcesMonthViewDayLabel')}
        role="columnheader"
        id={`${gridId}-day-${day}`}
        data-date={day}
        mod={{ weekend, today }}
        ref={(node) => {
          dayLabelRefs.current[dayIndex] = node;
        }}
      >
        <span {...getStyles('resourcesMonthViewDayLabelWeekday')}>
          {formatDate({ date: d, locale: ctx.getLocale(locale), format: weekdayFormat })}
        </span>
        {!__singleDayLabel && (
          <span {...getStyles('resourcesMonthViewDayLabelNumber')}>{d.date()}</span>
        )}
      </Box>
    );
  });

  const cellsRef = useRef<HTMLElement[][]>([]);

  const getDayIndexFromDragPoint = useCallback((event: React.DragEvent, resourceIndex: number) => {
    return getIndexFromDragPoint(cellsRef.current[resourceIndex] ?? [], event.clientX);
  }, []);

  const handleCellKeyDown = (
    event: React.KeyboardEvent<HTMLElement>,
    resourceIndex: number,
    dayIndex: number
  ) => {
    const key = getLogicalArrowKey(event.key, dir);
    let nextResourceIndex = resourceIndex;
    let nextDayIndex = dayIndex;

    if (key === 'ArrowRight') {
      nextDayIndex = Math.min(dayIndex + 1, monthDays.length - 1);
    } else if (key === 'ArrowLeft') {
      nextDayIndex = Math.max(dayIndex - 1, 0);
    } else if (key === 'ArrowDown') {
      nextResourceIndex = Math.min(resourceIndex + 1, resources.length - 1);
    } else if (key === 'ArrowUp') {
      nextResourceIndex = Math.max(resourceIndex - 1, 0);
    } else {
      return;
    }

    event.preventDefault();
    const nextCell = cellsRef.current[nextResourceIndex]?.[nextDayIndex];
    nextCell?.focus();
    scrollCellIntoInlineView({
      viewport: viewportRef.current,
      cell: nextCell,
      stickyInlineSize: getStickyInlineSize(),
    });
  };

  const eventDefaults = theme.components.ScheduleEvent?.defaultProps;
  const buttonDefaults = theme.components.UnstyledButton?.defaultProps;
  const withContinuations =
    !isStatic &&
    !onDayClick &&
    !renderEvent &&
    !renderEventBody &&
    ![
      eventDefaults,
      eventDefaults?.attributes?.event,
      eventDefaults?.attributes?.eventInner,
      eventDefaults?.withResize && eventDefaults.attributes?.eventResizeHandle,
      buttonDefaults,
      buttonDefaults?.attributes?.root,
      getStyles('resourcesMonthViewEventWrapper'),
      withEventResize ? getStyles('resourcesMonthViewResizeHandle') : undefined,
    ].some(hasEventOverrides);

  const getEventWrapperId = (
    { event, span, startDay, row }: ResourcesMonthViewSegment,
    resourceIndex: number
  ) =>
    withContinuations &&
    span > 1 &&
    event.resourceId === orderedResources[resourceIndex].id &&
    typeof event.title === 'string' &&
    event.title.trim()
      ? `${gridId}-resource-${resourceIndex}-${startDay}-event-${row}`
      : undefined;

  const renderEventNode = (segment: ResourcesMonthViewSegment, resourceIndex: number) => {
    const { event, hanging, clipStart, clipEnd, hiddenInSpan, span, row } = segment;
    const wrapperId = getEventWrapperId(segment, resourceIndex);
    const isResizable = eventResize.isResizableEvent(event);
    const isThisEventResizing = eventResize.resizingEventId === event.id;
    const eventArea = renderDay ? 'var(--resources-month-view-row-height)' : '100%';
    const availableHeight = hiddenInSpan ? `(${eventArea} - 18px)` : eventArea;
    const height = `${availableHeight} / ${maxEventsPerTimeSlot}`;
    const top = renderDay ? `100% - ${eventArea} + ` : '';
    const lastDay = getEventEndDay(event).format('YYYY-MM-DD');

    const showStartHandle =
      !clipStart &&
      hanging !== 'start' &&
      hanging !== 'both' &&
      monthDaySet.has(dayjs(event.start).format('YYYY-MM-DD'));
    const showEndHandle =
      !clipEnd && hanging !== 'end' && hanging !== 'both' && monthDaySet.has(lastDay);

    const eventColors = isResizable
      ? theme.variantColorResolver({
          color: event.color || theme.primaryColor,
          theme,
          variant: event.variant || 'light',
          autoContrast: true,
        })
      : null;

    const getHandleProps = (edge: 'start' | 'end') => ({
      ...getStyles('resourcesMonthViewResizeHandle'),
      'data-edge': edge,
      'data-active': (isThisEventResizing && eventResize.resizingEdge === edge) || undefined,
      onPointerDown: (e: React.PointerEvent) =>
        eventResize.handleResizeStart({
          event,
          edge,
          cells: cellsRef.current[resourceIndex] ?? [],
          days: monthDays,
          pointerEvent: e,
        }),
    });

    return (
      <Box
        key={event.id}
        {...(wrapperId && { id: wrapperId })}
        {...getStyles('resourcesMonthViewEventWrapper', {
          style: {
            position: 'absolute',
            zIndex: 3,
            top: `calc(${top}${height} * ${row} + 1px)`,
            insetInlineStart: 1,
            width: `calc(${span * 100}% - 2px)`,
            height: `calc(${height} - 2px)`,
          },
        })}
        __vars={eventColors ? { '--event-color': eventColors.color } : undefined}
        data-resizing={isThisEventResizing || undefined}
      >
        <ScheduleEvent
          event={event}
          nowrap
          autoSize
          size="sm"
          hanging={hanging}
          mod={{
            'clip-start': clipStart,
            'clip-end': clipEnd,
            invalid: isThisEventResizing && !eventResize.resizeValid,
          }}
          draggable={dragDrop.isDraggableEvent(event)}
          isResizing={isThisEventResizing}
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
          style={{ width: '100%', height: '100%' }}
        />
        {isResizable && showStartHandle && <div {...getHandleProps('start')} />}
        {isResizable && showEndHandle && <div {...getHandleProps('end')} />}
      </Box>
    );
  };

  const rows = orderedResources.map((resource, resourceIndex) => {
    if (!cellsRef.current[resourceIndex]) {
      cellsRef.current[resourceIndex] = [];
    }

    cellsRef.current[resourceIndex].length = monthDays.length;

    const slotGroup = String(resource.id);
    const dropTarget = dragDrop.dropTarget;

    const resourceLabelId = `${gridId}-resource-${resourceIndex}`;
    const hasTextLabel = typeof resource.label === 'string' || typeof resource.label === 'number';

    const cells = monthDays.map((day, dayIndex) => {
      const d = dayjs(day);
      const weekend = resolvedWeekendDays.includes(d.day() as DayOfWeek);
      const isDropTarget =
        dropTarget !== null &&
        typeof dropTarget === 'object' &&
        'day' in dropTarget &&
        (dropTarget as DropTargetCell).day === day &&
        (dropTarget as DropTargetCell).resourceId === resource.id;
      const isDragSelected = slotDragSelect.isSlotSelected(dayIndex, slotGroup);
      const dayEvents = eventsByResourceAndDay[resource.id][day];
      const { hiddenCount, segments, continuations } = eventLayoutByResource[resource.id][day];
      const isFirstCell = resourceIndex === 0 && dayIndex === 0;
      const { onClick, onKeyDown, onPointerDown, onDragOver, ...dayProps } =
        getDayProps?.(day, resource) || {};
      const clickable = !isStatic && !!(onDayClick || onClick);
      const contentId = `${resourceLabelId}-${day}`;
      const hasEvents = segments.length > 0 || hiddenCount > 0;
      const eventsId = !clickable && hasEvents ? `${contentId}-events` : undefined;
      const dayContent = renderDay?.(day, resource);
      const descriptionKey =
        clickable &&
        dayProps['aria-describedby'] == null &&
        (typeof dayContent === 'string' || typeof dayContent === 'number')
          ? dayContent
          : undefined;
      const content =
        dayContent != null && typeof dayContent !== 'boolean' ? (
          <span key={descriptionKey} id={contentId} data-day-content>
            {dayContent}
          </span>
        ) : null;
      const cellStyles = getStyles('resourcesMonthViewCell', {
        className: clickable
          ? [UnstyledButton.classes.root, dayProps.className].filter(Boolean).join(' ')
          : dayProps.className,
        style: dayProps.style,
        focusable: !isStatic,
      });
      let describedBy = dayProps['aria-describedby'] ?? (content ? contentId : undefined);
      if (
        withContinuations &&
        !clickable &&
        continuations.length > 0 &&
        canDescribeDay(dayProps) &&
        canDescribeDay(cellStyles)
      ) {
        const ids = continuations.map((segment) => getEventWrapperId(segment, resourceIndex));
        describedBy = [describedBy, ...ids].filter(Boolean).join(' ') || undefined;
      }

      const cellProps = {
        ...dayProps,
        ...cellStyles,
        ref: (node: HTMLElement | null) => {
          if (node) {
            cellsRef.current[resourceIndex][dayIndex] = node;
          }
        },
        'aria-label':
          dayProps['aria-label'] ??
          (hasTextLabel ? `${resource.label} ${monthDayLabels[dayIndex]}` : undefined),
        'aria-labelledby':
          dayProps['aria-labelledby'] ??
          (!dayProps['aria-label'] && !hasTextLabel
            ? `${resourceLabelId} ${gridId}-day-${day}`
            : undefined),
        'aria-describedby': describedBy,
        'data-date': day,
        'data-drag-slot-index': withDragSlotSelect && !isStatic ? dayIndex : undefined,
        'data-drag-slot-group': withDragSlotSelect && !isStatic ? slotGroup : undefined,
        ...getDataAttributes({
          weekend,
          clickable,
          'with-events': dayEvents.length > 0,
          last: dayIndex === monthDays.length - 1,
          'drop-target': isDropTarget,
          'drag-selected': isDragSelected,
          static: isStatic,
        }),
        tabIndex: isStatic ? undefined : isFirstCell ? 0 : -1,
        onKeyDown: isStatic
          ? undefined
          : (event: React.KeyboardEvent<HTMLElement>) => {
              if (event.target === event.currentTarget) {
                onKeyDown?.(event);
                if (!event.defaultPrevented) {
                  handleCellKeyDown(event, resourceIndex, dayIndex);
                }
              }
            },
        onPointerDown:
          isStatic || (!onPointerDown && !withDragSlotSelect)
            ? undefined
            : (event: React.PointerEvent<HTMLElement>) => {
                onPointerDown?.(event);
                if (withDragSlotSelect && !event.defaultPrevented) {
                  slotDragSelect.handleSlotPointerDown(event, dayIndex, slotGroup);
                }
              },
        onDragOver:
          isStatic || (!onDragOver && !withDragHandlers)
            ? undefined
            : (event: React.DragEvent<HTMLElement>) => {
                onDragOver?.(event);
                if (withDragHandlers) {
                  event.preventDefault();
                }
              },
      };

      return (
        <div key={day} data-day-slot role={clickable ? 'gridcell' : 'presentation'}>
          {clickable ? (
            <button
              {...cellProps}
              type="button"
              onClick={(event) => {
                onDayClick?.({ date: day, nativeEvent: event, resourceId: resource.id });
                onClick?.(event);
              }}
            >
              {content}
            </button>
          ) : (
            <div {...cellProps} role={isStatic ? 'cell' : 'gridcell'} aria-owns={eventsId}>
              {content}
            </div>
          )}
          {hasEvents && (
            <div id={eventsId}>
              {segments.map((segment) => renderEventNode(segment, resourceIndex))}
              {hiddenCount > 0 && (
                <MoreEventsBase
                  __resourceContext={
                    __header?.view === 'week' && !isStatic
                      ? {
                          id: `${contentId}-more-context`,
                          labelId: hasTextLabel ? undefined : resourceLabelId,
                          text: hasTextLabel
                            ? `${resource.label} ${monthDayLabels[dayIndex]}`
                            : monthDayLabels[dayIndex],
                        }
                      : undefined
                  }
                  events={dayEvents}
                  moreEventsCount={hiddenCount}
                  mode={mode}
                  labels={labels}
                  renderEventBody={renderEventBody}
                  renderEvent={renderEvent}
                  onEventClick={onEventClick}
                  style={{
                    position: 'absolute',
                    bottom: 1,
                    insetInlineStart: 1,
                    width: 'calc(100% - 2px)',
                    height: 18,
                    zIndex: 4,
                  }}
                  {...stylesApiProps}
                  {...moreEventsProps}
                />
              )}
            </div>
          )}
        </div>
      );
    });

    const groupInfo = hasGroups ? resourceGroupMap[resourceIndex] : undefined;
    const isGroupStart = groupInfo?.position === 'first' || groupInfo?.position === 'only';

    const groupCell =
      groupInfo !== undefined ? (
        groupInfo !== null ? (
          <Box
            {...getStyles('resourcesMonthViewGroupColumn')}
            role={isGroupStart ? 'rowheader' : undefined}
            aria-rowspan={isGroupStart ? groupInfo.count : undefined}
            aria-hidden={!isGroupStart || undefined}
            mod={{ 'group-position': groupInfo.position }}
          >
            {isGroupStart && (
              <span
                style={
                  groupInfo.count > 1
                    ? {
                        transform: `translateY(calc((${groupInfo.count - 1} * (var(--resources-month-view-row-height) + 1px)) / 2))`,
                      }
                    : undefined
                }
              >
                {renderGroupLabel ? renderGroupLabel(groupInfo.group) : groupInfo.group.label}
              </span>
            )}
          </Box>
        ) : (
          <Box {...getStyles('resourcesMonthViewGroupColumnEmpty')} role="rowheader" />
        )
      ) : null;

    return (
      <div key={resource.id} {...getStyles('resourcesMonthViewRow')} role="row">
        {groupCell}
        <div
          {...getStyles('resourcesMonthViewResourceLabel')}
          role="rowheader"
          id={resourceLabelId}
          data-has-groups={hasGroups || undefined}
        >
          {renderResourceLabel ? renderResourceLabel(resource) : resource.label}
        </div>
        <div
          {...getStyles('resourcesMonthViewRowSlots')}
          role="presentation"
          onDragOver={
            withDragHandlers
              ? (e) => {
                  const dayIndex = getDayIndexFromDragPoint(e, resourceIndex);
                  if (dayIndex !== null && monthDays[dayIndex]) {
                    dragDrop.handleDragOver(e, {
                      day: monthDays[dayIndex],
                      resourceId: resource.id,
                    });
                  }
                }
              : undefined
          }
          onDragLeave={withDragHandlers ? dragDrop.handleDragLeave : undefined}
          onDrop={
            withDragHandlers
              ? (e) => {
                  const dayIndex = getDayIndexFromDragPoint(e, resourceIndex);
                  if (dayIndex !== null && monthDays[dayIndex]) {
                    dragDrop.handleDrop(e, {
                      day: monthDays[dayIndex],
                      resourceId: resource.id,
                    });
                  }
                }
              : undefined
          }
        >
          {cells}
        </div>
      </div>
    );
  });

  const content = (
    <Box
      ref={ref}
      mod={[
        {
          static: mode === 'static',
          'slot-dragging': slotDragSelect.isDragging,
          'drop-invalid': dragDrop.dropTarget !== null && !dragDrop.dropValid,
          'event-interaction': eventResize.isResizing || dragDrop.dragContextValue.isDragging,
          resizing: eventResize.isResizing,
        },
        mod,
      ]}
      {...getStyles('resourcesMonthView')}
      {...others}
    >
      {withHeader && (
        <ScheduleHeaderBase
          panelTab={panel.tab}
          view="month"
          navigationHandlers={{
            previous: () => toDateString(dayjs(date).subtract(1, 'month').startOf('month')),
            next: () => toDateString(dayjs(date).add(1, 'month').startOf('month')),
            today: () => {
              const todayDate = dayjs().format('YYYY-MM-DD');
              if (monthDays.includes(todayDate)) {
                scrollToDay(todayDate);
              } else {
                pendingScrollDateRef.current = todayDate;
              }
              return toDateString(dayjs());
            },
          }}
          control={{
            monthYearSelect: {
              locale,
              yearValue: dayjs(date).get('year'),
              monthValue: dayjs(date).get('month'),
              onYearChange: (year) =>
                onDateChange?.(toDateString(dayjs(date).set('year', year).startOf('month'))),
              onMonthChange: (month) =>
                onDateChange?.(toDateString(dayjs(date).set('month', month).startOf('month'))),
              ...monthYearSelectProps,
            },
          }}
          {...__header}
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

      <Box {...gridRootProps} {...panel.props}>
        <ScrollArea
          scrollbars="x"
          scrollbarSize={4}
          {...scrollAreaProps}
          {...getStyles('resourcesMonthViewScrollArea', {
            className: scrollAreaProps?.className,
            style: scrollAreaProps?.style,
          })}
          viewportRef={mergedViewportRef}
        >
          <div
            {...getStyles('resourcesMonthViewInner')}
            role={isStatic ? 'table' : 'grid'}
            aria-label={getLabel('resources', labels)}
          >
            <div {...getStyles('resourcesMonthViewDayLabelsRow')} role="row">
              <div
                key="corner"
                {...getStyles('resourcesMonthViewCorner')}
                role="columnheader"
                aria-colspan={hasGroups ? 2 : undefined}
                ref={resourceLabelRef}
                style={
                  hasGroups
                    ? {
                        flexBasis:
                          'calc(var(--resources-month-view-resource-label-width) + var(--resources-month-view-group-label-width))',
                        minWidth:
                          'calc(var(--resources-month-view-resource-label-width) + var(--resources-month-view-group-label-width))',
                      }
                    : undefined
                }
              >
                {getLabel('resources', labels)}
              </div>
              {dayLabels}
            </div>

            {rows}
          </div>
        </ScrollArea>
      </Box>
    </Box>
  );

  if (withEventsDragAndDrop) {
    return <DragContext.Provider value={dragDrop.dragContextValue}>{content}</DragContext.Provider>;
  }

  return content;
}
