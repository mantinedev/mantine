import { useEffect, useRef } from 'react';
import { ScrollArea, SimpleGrid } from '@mantine/core';
import { useMergedRef } from '@mantine/hooks';
import { isElementVisibleInScrollContainer } from '../TimeControlsList/TimeControlsList';
import { useTimePickerContext } from '../TimePicker.context';
import {
  TimePickerAmPmLabels,
  TimePickerFormat,
  TimePickerPresetGroup,
  TimePickerPresets,
} from '../TimePicker.types';
import { isSameTime } from '../utils/is-same-time/is-same-time';
import { TimePresetControl } from './TimePresetControl';
import { TimePresetGroup } from './TimePresetGroup';

interface TimePresetsProps {
  presets: TimePickerPresets;
  format: TimePickerFormat;
  amPmLabels: TimePickerAmPmLabels;
  value: string;
  withSeconds: boolean;
  opened: boolean;
  onChange: (value: string) => void;
}

export function TimePresets({
  presets,
  format,
  amPmLabels,
  withSeconds,
  value,
  opened,
  onChange,
}: TimePresetsProps) {
  const ctx = useTimePickerContext();
  const ref = useRef<HTMLDivElement>(null);
  const viewportRef = useMergedRef(ref, ctx.scrollAreaProps?.viewportRef);
  const hasPresets = presets.length > 0;

  useEffect(() => {
    if (opened && value !== '') {
      const scrollToValue = () => {
        const target = ref.current?.querySelector<HTMLButtonElement>('[data-value][data-active]');
        if (!isElementVisibleInScrollContainer(target, ref.current)) {
          target?.scrollIntoView({ block: 'nearest' });
        }
      };
      requestAnimationFrame(() => {
        scrollToValue();
        // With a transition, a dropdown that stays mounted is displayed one frame later
        requestAnimationFrame(scrollToValue);
      });
    }
  }, [value, opened, hasPresets]);

  if (!hasPresets) {
    return null;
  }

  if (typeof presets[0] === 'string') {
    const items = (presets as string[]).map((item) => (
      <TimePresetControl
        key={item}
        value={item}
        format={format}
        amPmLabels={amPmLabels}
        withSeconds={withSeconds}
        active={isSameTime({ time: item, compare: value, withSeconds })}
        onChange={onChange}
      />
    ));

    return (
      <ScrollArea.Autosize
        mah={ctx.maxDropdownContentHeight}
        type="never"
        {...ctx.getStyles('scrollarea')}
        {...ctx.scrollAreaProps}
        viewportRef={viewportRef}
      >
        <div {...ctx.getStyles('presetsRoot')}>
          <SimpleGrid cols={withSeconds ? 2 : 3} spacing={4}>
            {items}
          </SimpleGrid>
        </div>
      </ScrollArea.Autosize>
    );
  }

  const groups = (presets as TimePickerPresetGroup[]).map((group, index) => (
    <TimePresetGroup
      key={index}
      data={group}
      value={value}
      format={format}
      amPmLabels={amPmLabels}
      withSeconds={withSeconds}
      onChange={onChange}
    />
  ));

  return (
    <ScrollArea.Autosize
      mah={ctx.maxDropdownContentHeight}
      type="never"
      {...ctx.getStyles('scrollarea')}
      {...ctx.scrollAreaProps}
      viewportRef={viewportRef}
    >
      <div {...ctx.getStyles('presetsRoot')}>{groups}</div>
    </ScrollArea.Autosize>
  );
}

TimePresets.displayName = '@mantine/dates/TimePresets';
