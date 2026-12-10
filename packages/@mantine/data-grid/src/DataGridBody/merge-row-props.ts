import type { DOMAttributes, EventHandler, HTMLAttributes, SyntheticEvent } from 'react';
import type { DataAttributes } from '@mantine/core';
import type { DataGridRowProps } from '../DataGrid.types';

export type RowElementProps = HTMLAttributes<HTMLElement> & DataAttributes;
type EventName = Extract<keyof DOMAttributes<HTMLElement>, `on${string}`>;
type RowHandlers = Partial<Record<EventName, EventHandler<SyntheticEvent<HTMLElement>>>>;

export function mergeRowProps(
  grid: RowElementProps,
  custom: DataGridRowProps | undefined,
  excludeExpandedPanel: boolean
): RowElementProps {
  if (!custom && !excludeExpandedPanel) {
    return grid;
  }

  const merged = { ...custom, ...grid };
  const handlers: RowHandlers = merged;
  const gridHandlers: RowHandlers = grid;
  const customHandlers: RowHandlers | undefined = custom;

  for (const key of Object.keys(merged)) {
    if (!key.startsWith('on')) {
      continue;
    }

    const name = key as EventName;
    const internal = gridHandlers[name];
    const external = customHandlers?.[name];
    if (excludeExpandedPanel && (external || internal)) {
      handlers[name] = (event) => {
        const panel =
          event.target instanceof Element && event.target.closest('[data-list-expanded]');
        if (!panel || !event.currentTarget.contains(panel)) {
          external?.(event);
          internal?.(event);
        }
      };
    } else if (external && internal) {
      handlers[name] = (event) => {
        external(event);
        internal(event);
      };
    } else if (external) {
      handlers[name] = external;
    }
  }

  return merged;
}
