import { useEffect, useRef } from 'react';
import { ScrollArea } from '@mantine/core';
import { useTimePickerContext } from '../TimePicker.context';
import { TimeControl } from './TimeControl';
import { ControlGroup, TimeControlGroup } from './TimeControlGroup';

function isElementVisibleInScrollContainer(
  element: HTMLElement | null | undefined,
  container: HTMLElement | null | undefined
) {
  if (!element || !container) {
    return false;
  }

  const elementRect = element.getBoundingClientRect();
  const containerRect = container.getBoundingClientRect();

  // Check if element is within container's visible bounds
  const isVisible =
    elementRect.top >= containerRect.top &&
    elementRect.bottom <= containerRect.bottom &&
    elementRect.left >= containerRect.left &&
    elementRect.right <= containerRect.right;

  return isVisible;
}

function getValuesRange(min: number, max: number, step: number) {
  const range = [];
  for (let i = min; i <= max; i += step) {
    range.push(i);
  }
  return range;
}

interface TimeControlsListProps {
  group: ControlGroup | null;
  min: number;
  max: number;
  step: number;
  value: number | null;
  onSelect: (value: number) => void;
  isDisabled?: (value: number) => boolean;
  reversed: boolean | undefined;
}

export function TimeControlsList({
  group,
  min,
  max,
  step,
  value,
  onSelect,
  isDisabled,
  reversed,
}: TimeControlsListProps) {
  const ctx = useTimePickerContext();
  const ref = useRef<HTMLDivElement>(null);
  const range = getValuesRange(min, max, step);
  const controls = (reversed ? range.reverse() : range).map((control) => (
    <TimeControl
      key={control}
      value={control}
      active={value === control}
      disabled={isDisabled?.(control)}
      onSelect={onSelect}
    />
  ));

  useEffect(() => {
    if (value !== null) {
      const scrollToValue = () => {
        const target = ref.current?.querySelector<HTMLButtonElement>(`[data-value="${value}"]`);
        if (!isElementVisibleInScrollContainer(target, ref.current)) {
          target?.scrollIntoView({ block: 'nearest' });
        }
      };
      requestAnimationFrame(scrollToValue);
    }
  }, [value]);

  return (
    <ScrollArea
      h={ctx.maxDropdownContentHeight}
      type="never"
      viewportRef={ref}
      {...ctx.getStyles('scrollarea')}
      {...ctx.scrollAreaProps}
      viewportProps={{ tabIndex: -1, ...ctx.scrollAreaProps?.viewportProps }}
    >
      <TimeControlGroup group={group}>{controls}</TimeControlGroup>
    </ScrollArea>
  );
}

TimeControlsList.displayName = '@mantine/dates/TimeControlsList';
