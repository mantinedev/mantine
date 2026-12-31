import dayjs from 'dayjs';
import { useMantineStylesTransform, useMantineTheme } from '@mantine/core';
import type { AnyDateValue, DateLabelFormat, ScheduleEventData } from '../../types';
import { DayTimeInterval, formatDate, getSlotLabelGroups, SlotLabelGroup } from '../../utils';
import { getSlotLabelDate } from '../../utils/get-slot-label-date/get-slot-label-date';
import {
  canDescribeEvents,
  EventDescriptionOptions,
  hasEventOverrides,
} from './can-describe-events';

interface TimeGridOptions extends EventDescriptionOptions {
  date: AnyDateValue;
  slotLabelFormat: DateLabelFormat;
  events?: ScheduleEventData[];
}

const gridOverrides = [
  'tabIndex',
  'data-disabled',
  'hiddenFrom',
  'visibleFrom',
  'lightHidden',
  'darkHidden',
  'children',
  'dangerouslySetInnerHTML',
];

function hasGridOverrides(props?: object) {
  if (!props || typeof props === 'function') {
    return !!props;
  }

  const display = 'display' in props ? props.display : undefined;
  const style = 'style' in props ? (props.style as React.CSSProperties) : undefined;
  return (
    hasEventOverrides(props) ||
    gridOverrides.some((key) => key in props) ||
    display === 'none' ||
    (display !== null && typeof display === 'object' && Object.values(display).includes('none')) ||
    style?.display === 'none' ||
    style?.visibility === 'hidden'
  );
}

function getEventTime(value: Date | string, day: dayjs.Dayjs, format: string) {
  const date = dayjs(value);
  if (
    !date.isSame(day, 'day') ||
    date.millisecond() ||
    (date.second() && !format.includes('ss')) ||
    (date.minute() && !format.includes('mm')) ||
    (typeof value === 'string' && value !== date.format('YYYY-MM-DD HH:mm:ss'))
  ) {
    return undefined;
  }

  return date.format('HH:mm:ss');
}

export function useTimeGridLabels(
  options: TimeGridOptions,
  slots: DayTimeInterval[],
  locale: string,
  getGridProps: () => object[]
) {
  const theme = useMantineTheme();
  const stylesTransform = useMantineStylesTransform();
  const { date, slotLabelFormat: format } = options;
  const groups = getSlotLabelGroups(slots);
  const labels = new Map<string, string>();
  const uniqueLabels = new Set<string>();

  const getSlotLabel = ({ isLabelStart, startTime }: SlotLabelGroup) => {
    if (!isLabelStart) {
      return null;
    }

    return (
      labels.get(startTime) ??
      formatDate({ date: getSlotLabelDate(date, startTime), locale, format })
    );
  };

  if (
    options.events?.length &&
    typeof format === 'string' &&
    (/^HH?:mm(:ss)?$/.test(format) || /^hh?(:mm(:ss)?)? [Aa]$/.test(format)) &&
    !stylesTransform &&
    canDescribeEvents(options, theme, hasGridOverrides) &&
    !hasGridOverrides(options.attributes?.eventResizeHandle) &&
    !hasGridOverrides(
      theme.components.ScheduleEvent?.defaultProps?.attributes?.eventResizeHandle
    ) &&
    !getGridProps().some(hasGridOverrides)
  ) {
    for (const group of groups) {
      const label = getSlotLabel(group);
      if (label !== null) {
        labels.set(group.startTime, label);
        uniqueLabels.add(label.trim().toUpperCase());
      }
    }
  }

  const getEventDescription = (event: ScheduleEventData, eventDay: string) => {
    if (
      !labels.size ||
      labels.size !== uniqueLabels.size ||
      typeof format !== 'string' ||
      typeof event.title !== 'string' ||
      !event.title.trim()
    ) {
      return undefined;
    }

    const day = dayjs(eventDay).startOf('day');
    const lastInstant = day.add(1, 'day').subtract(1, 'millisecond');
    if (day.hour() || day.minute() || day.utcOffset() !== lastInstant.utcOffset()) {
      return undefined;
    }

    const start = getEventTime(event.start, day, format);
    const end = getEventTime(event.end, day, format);
    if (!start || !end || start >= end) {
      return undefined;
    }

    const from = labels.get(start);
    const to = labels.get(end);
    return from?.trim() && to?.trim() ? `${from} - ${to}` : undefined;
  };

  return { groups, getSlotLabel, getEventDescription };
}
