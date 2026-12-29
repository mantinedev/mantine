import { DateTimePicker } from '@mantine/dates';
import { getSharedDateTimePickerDemos } from '../_shared/get-shared-date-time-picker-demos';
import { getPickerInputIconDemo } from '../_shared/picker-input-icon.demo';
import { getPickerInputColumnsDemo } from '../_shared/picker-navigation.demo';

export const {
  singleRange,
  presetsRange,
  defaultDate,
  controlledDate,
  minMax,
  defaultLevel,
  maxLevel,
  controlProps,
  excludeDate,
  hideOutsideDates,
  hideWeekdays,
  weekendDays,
  firstDayOfWeek,
  labelFormat,
  listFormat,
  withWeekNumbers,
  renderDay,
  headerControlsOrder,
  locale,
} = getSharedDateTimePickerDemos(DateTimePicker, 'Pick date and time');

export const numberOfColumns = getPickerInputColumnsDemo(DateTimePicker, 'Pick date and time');
export const icon = getPickerInputIconDemo(DateTimePicker);

export { usage } from './DateTimePicker.demo.usage';
export { withSeconds } from './DateTimePicker.demo.withSeconds';
export { dropdownType } from './DateTimePicker.demo.dropdownType';
export { applyOnSubmit } from './DateTimePicker.demo.applyOnSubmit';
export { configurator } from './DateTimePicker.demo.configurator';
export { clearable } from './DateTimePicker.demo.clearable';
export { clearSectionMode } from './DateTimePicker.demo.clearSectionMode';
export { format } from './DateTimePicker.demo.format';
export { formatFunction } from './DateTimePicker.demo.formatFunction';
export { disabled } from './DateTimePicker.demo.disabled';
export { timePickerProps } from './DateTimePicker.demo.timePickerProps';
export { presets } from './DateTimePicker.demo.presets';
export { range } from './DateTimePicker.demo.range';
export { nativeLevelSelect } from './DateTimePicker.demo.nativeLevelSelect';
export { controller } from './DateTimePicker.demo.controller';
export { validationStates } from './DateTimePicker.demo.validationStates';
