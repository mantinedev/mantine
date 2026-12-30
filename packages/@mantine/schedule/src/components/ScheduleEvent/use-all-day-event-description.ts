import { useMantineTheme } from '@mantine/core';
import type { ScheduleEventData, ScheduleMode } from '../../types';
import { isAllDayEvent } from '../../utils';
import type { RenderEvent, RenderEventBody } from './ScheduleEvent';

interface AllDayEventOptions {
  mode?: ScheduleMode;
  renderEvent?: RenderEvent;
  renderEventBody?: RenderEventBody;
  attributes?: Record<string, object | undefined>;
}

const eventOverrides = [
  'title',
  'role',
  'disabled',
  'hidden',
  'inert',
  'component',
  'renderRoot',
  'renderEvent',
  'renderEventBody',
];

function hasEventOverrides(props?: object) {
  return (
    typeof props === 'function' ||
    (props &&
      Object.keys(props).some((key) => key.startsWith('aria-') || eventOverrides.includes(key)))
  );
}

export function useAllDayEventDescription(
  { mode, renderEvent, renderEventBody, attributes }: AllDayEventOptions,
  label: string
) {
  const theme = useMantineTheme();
  const eventDefaults = theme.components.ScheduleEvent?.defaultProps;
  const buttonDefaults = theme.components.UnstyledButton?.defaultProps;
  const canDescribe =
    mode !== 'static' &&
    !renderEvent &&
    !renderEventBody &&
    typeof label === 'string' &&
    !!label.trim() &&
    !(attributes?.event && 'attributes' in attributes.event) &&
    !eventDefaults?.attributes?.event?.attributes &&
    ![
      attributes?.event,
      attributes?.eventInner,
      eventDefaults,
      eventDefaults?.attributes?.event,
      eventDefaults?.attributes?.eventInner,
      buttonDefaults,
      buttonDefaults?.attributes?.root,
    ].some(hasEventOverrides);

  return (event: ScheduleEventData) =>
    canDescribe &&
    typeof event.title === 'string' &&
    event.title.trim() &&
    isAllDayEvent({ event, date: event.start })
      ? label
      : undefined;
}
