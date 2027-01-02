import { useMantineTheme } from '@mantine/core';
import type { ScheduleEventData } from '../../types';
import { isAllDayEvent } from '../../utils';
import { canDescribeEvents, EventDescriptionOptions } from './can-describe-events';

export function useAllDayEventDescription(options: EventDescriptionOptions, label: string) {
  const theme = useMantineTheme();
  const canDescribe =
    typeof label === 'string' && !!label.trim() && canDescribeEvents(options, theme);

  return (event: ScheduleEventData) =>
    canDescribe &&
    typeof event.title === 'string' &&
    event.title.trim() &&
    isAllDayEvent({ event, date: event.start })
      ? label
      : undefined;
}
