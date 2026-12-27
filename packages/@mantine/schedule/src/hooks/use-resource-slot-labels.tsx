import { useId } from 'react';
import type { ScheduleResourceData } from '../types';
import { getResourceSlotLabel } from '../utils/resources-view-utils/resources-view-utils';

interface UseResourceSlotLabelsInput {
  resources: ScheduleResourceData[];
  prefix: string | undefined;
  dateTimeLabels: string[];
}

export interface ResourceRowLabels {
  resourceLabelProps?: { id: string };
  getAriaLabel?: (slotIndex: number) => string;
  getAriaLabelledBy?: (slotIndex: number) => string;
}

export function useResourceSlotLabels({
  resources,
  prefix,
  dateTimeLabels,
}: UseResourceSlotLabelsInput) {
  const gridId = useId();
  const prefixId = `${gridId}-prefix`;
  const getSlotId = (index: number) => `${gridId}-slot-${index}`;

  const rows = resources.map<ResourceRowLabels>(({ label }, resourceIndex) => {
    if (typeof label === 'string' || typeof label === 'number') {
      return {
        getAriaLabel: (index) =>
          getResourceSlotLabel({
            prefix,
            resourceLabel: label,
            dateTimeLabel: dateTimeLabels[index],
          }),
      };
    }

    const resourceLabelId = `${gridId}-resource-${resourceIndex}`;
    const labelIds = prefix ? `${prefixId} ${resourceLabelId}` : resourceLabelId;
    return {
      resourceLabelProps: { id: resourceLabelId },
      getAriaLabelledBy: (index) => `${labelIds} ${getSlotId(index)}`,
    };
  });

  const elements = rows.some((row) => row.resourceLabelProps) ? (
    <>
      {prefix && (
        <span id={prefixId} hidden>
          {prefix}
        </span>
      )}
      {dateTimeLabels.map((label, index) => {
        const id = getSlotId(index);
        return (
          <span key={id} id={id} hidden>
            {label}
          </span>
        );
      })}
    </>
  ) : null;

  return { rows, elements };
}
