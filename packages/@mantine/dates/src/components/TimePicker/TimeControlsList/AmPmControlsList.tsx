import { AmPm, AmPmLabels } from '../utils/convert-hours/convert-hours';
import { TimeControl } from './TimeControl';
import { ControlGroup, TimeControlGroup } from './TimeControlGroup';

interface AmPmControlsListProps {
  group: ControlGroup | null;
  value: AmPm | null;
  onSelect: (value: AmPm) => void;
  isDisabled?: (value: AmPm) => boolean;
  labels: AmPmLabels;
}

export function AmPmControlsList({
  group,
  labels,
  value,
  onSelect,
  isDisabled,
}: AmPmControlsListProps) {
  const controls = (['am', 'pm'] as const).map((amPm) => (
    <TimeControl
      key={amPm}
      value={labels[amPm]}
      active={value === amPm}
      disabled={isDisabled?.(amPm)}
      onSelect={() => onSelect(amPm)}
    />
  ));

  return <TimeControlGroup group={group}>{controls}</TimeControlGroup>;
}

AmPmControlsList.displayName = '@mantine/dates/AmPmControlsList';
