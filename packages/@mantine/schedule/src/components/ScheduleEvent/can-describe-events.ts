import type { MantineTheme } from '@mantine/core';
import type { ScheduleMode } from '../../types';
import type { RenderEvent, RenderEventBody } from './ScheduleEvent';

export interface EventDescriptionOptions {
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

export function hasEventOverrides(props?: object) {
  return (
    typeof props === 'function' ||
    (!!props &&
      Object.keys(props).some((key) => key.startsWith('aria-') || eventOverrides.includes(key)))
  );
}

export function canDescribeEvents(
  { mode, renderEvent, renderEventBody, attributes }: EventDescriptionOptions,
  theme: MantineTheme,
  hasOverrides = hasEventOverrides
) {
  const eventDefaults = theme.components.ScheduleEvent?.defaultProps;
  const buttonDefaults = theme.components.UnstyledButton?.defaultProps;
  return (
    mode !== 'static' &&
    !renderEvent &&
    !renderEventBody &&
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
    ].some(hasOverrides)
  );
}
